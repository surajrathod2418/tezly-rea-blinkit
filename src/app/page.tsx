import { BlockRenderer } from "@/components/blocks";
import { LocationGate } from "@/components/location-gate";
import { getLocation } from "@/lib/catalog";
import { homeLayout } from "@/lib/layouts";
import { currentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const loc = await getLocation();
  if (!loc?.storeId) return <LocationGate />;
  const user = await currentUser().catch(() => null);
  const layout = await homeLayout(loc.storeId, loc.etaMinutes, user?.id ?? null);
  return <BlockRenderer blocks={layout.blocks} />;
}
