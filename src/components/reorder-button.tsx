"use client";
import { useState } from "react";
import { useApp, useCart } from "./providers";

interface ReorderLine {
  variantId: number;
  qty: number;
  name: string;
  price: number;
  emoji: string;
  unit: string;
}

export function ReorderButton({ orderId, className = "" }: { orderId: number; className?: string }) {
  const { location, openPanel } = useApp();
  const cart = useCart();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function reorder() {
    setMessage(null);
    if (!location?.storeId) {
      setMessage("Choose a delivery location first.");
      openPanel("location");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`/api/orders/${orderId}/reorder`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not reorder this order.");

      cart.addLines(data.lines as ReorderLine[]);
      const added = (data.lines as ReorderLine[]).reduce((sum, line) => sum + line.qty, 0);
      const unavailable = data.unavailable as { name: string; qty: number }[];
      const notes = [
        unavailable.length ? `${unavailable.length} item(s) unavailable at this store.` : "",
        data.capped ? `${data.capped} item quantity(ies) reduced to current stock.` : "",
      ].filter(Boolean);
      setMessage(added ? `Added ${added} item(s) to your cart. ${notes.join(" ")}` : `No items from that order are available here. ${notes.join(" ")}`);
      if (added) openPanel("cart");
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button disabled={busy} onClick={reorder} className={`${className} disabled:opacity-60`}>
        {busy ? "Checking availability…" : "Reorder"}
      </button>
      {message && <p role="status" className="text-xs text-zinc-600">{message}</p>}
    </div>
  );
}
