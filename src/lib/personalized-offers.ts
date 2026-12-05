import "server-only";
import { categoryProducts } from "./catalog";
import { supabaseAdmin } from "./supabase/server";
import type { ProductCard } from "./types";

interface PurchasedLine {
  qty: number;
  variants: { product_id: number; products: { category_id: number } };
}

/** Finds discounted in-stock products from the shopper's most purchased categories. */
export async function personalizedOffers(storeId: number, userId: string): Promise<{ products: ProductCard[]; basedOn: string[] }> {
  const admin = supabaseAdmin();
  const { data: orders, error: orderError } = await admin
    .from("orders")
    .select("id")
    .eq("user_id", userId)
    .neq("status", "cancelled")
    .order("placed_at", { ascending: false })
    .limit(50);
  if (orderError || !orders?.length) return { products: [], basedOn: [] };

  const { data: lines, error: lineError } = await admin
    .from("order_lines")
    .select("qty,variants!inner(product_id,products!inner(category_id))")
    .in("order_id", orders.map((order) => order.id));
  if (lineError || !lines?.length) return { products: [], basedOn: [] };

  const categoryCounts = new Map<number, number>();
  const productCounts = new Map<number, number>();
  for (const row of lines as unknown as PurchasedLine[]) {
    const categoryId = row.variants.products.category_id;
    const productId = row.variants.product_id;
    categoryCounts.set(categoryId, (categoryCounts.get(categoryId) ?? 0) + row.qty);
    productCounts.set(productId, (productCounts.get(productId) ?? 0) + row.qty);
  }

  const topCategories = [...categoryCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  if (topCategories.length === 0) return { products: [], basedOn: [] };

  const categoryIds = topCategories.map(([id]) => id);
  const [categoryRows, categoryCards] = await Promise.all([
    admin.from("categories").select("id,name").in("id", categoryIds),
    Promise.all(categoryIds.map((id) => categoryProducts(storeId, id))),
  ]);
  const categoryNames = new Map((categoryRows.data ?? []).map((row) => [row.id, row.name]));
  const best = new Map<number, ProductCard>();
  for (const cards of categoryCards) {
    for (const card of cards) {
      if (card.stock <= 0 || card.price >= card.mrp) continue;
      const previous = best.get(card.productId);
      if (!previous || card.price < previous.price) best.set(card.productId, card);
    }
  }

  const products = [...best.values()]
    .sort((a, b) => {
      const affinityA = (categoryCounts.get(a.categoryId) ?? 0) * 10 + (productCounts.get(a.productId) ?? 0) * 20;
      const affinityB = (categoryCounts.get(b.categoryId) ?? 0) * 10 + (productCounts.get(b.productId) ?? 0) * 20;
      const discountA = (a.mrp - a.price) / a.mrp;
      const discountB = (b.mrp - b.price) / b.mrp;
      return affinityB - affinityA || discountB - discountA || a.name.localeCompare(b.name);
    })
    .slice(0, 8);

  return { products, basedOn: topCategories.map(([id]) => categoryNames.get(id)).filter((name): name is string => Boolean(name)) };
}
