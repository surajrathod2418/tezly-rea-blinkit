import { getLocation, priceCartAt } from "@/lib/catalog";
import { fail, ok } from "@/lib/http";
import { currentUser, supabaseAdmin } from "@/lib/supabase/server";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return fail(401, "Please log in to reorder.");

  const orderId = Number((await params).id);
  if (!Number.isSafeInteger(orderId) || orderId <= 0) return fail(400, "Invalid order id.");

  const admin = supabaseAdmin();
  const { data: order, error } = await admin
    .from("orders")
    .select("id,order_lines(variant_id,qty,name,unit_label,emoji)")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) return fail(500, "Could not load this order.");
  if (!order) return fail(404, "Order not found.");

  const location = await getLocation();
  if (!location?.storeId) return fail(409, "Choose a delivery location before reordering.");

  const originalLines = order.order_lines as { variant_id: number; qty: number; name: string; unit_label: string; emoji: string }[];
  const priced = await priceCartAt(location.storeId, originalLines.map((line) => ({ variantId: line.variant_id, qty: line.qty })));
  const availableIds = new Set(priced.bill.lines.map((line) => line.variantId));
  const unavailable = originalLines.filter((line) => !availableIds.has(line.variant_id)).map((line) => ({ name: line.name, qty: line.qty }));

  return ok({
    lines: priced.bill.lines.map((line) => ({
      variantId: line.variantId,
      qty: line.qty,
      name: line.name,
      price: line.unitPrice,
      emoji: line.emoji,
      unit: line.unit,
    })),
    unavailable,
    capped: priced.outcomes.filter((outcome) => outcome.status === "capped").length,
  });
}
