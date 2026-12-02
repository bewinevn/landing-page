/**
 * Thin wrapper around the Meta pixel (loaded by src/components/MetaPixel.astro).
 * Never throws: an ad blocker or a failed script load must not break the shop.
 */

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export interface PixelContent {
  id: string;
  quantity: number;
  item_price?: number;
}

// Some page scripts initialise twice on first load (once directly, once on
// astro:page-load), so the same event can be requested twice in a row.
// Drop an identical event fired again within a second.
let lastKey = "";
let lastAt = 0;

export function trackPixel(
  event: "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase",
  params: {
    value?: number;
    content_ids?: string[];
    contents?: PixelContent[];
    content_name?: string;
    num_items?: number;
    order_id?: string;
  },
  eventId?: string,
): void {
  try {
    if (typeof window.fbq !== "function") return;
    const payload = { currency: "VND", content_type: "product", ...params };
    const key = event + JSON.stringify(payload);
    const now = Date.now();
    if (key === lastKey && now - lastAt < 1000) return;
    lastKey = key;
    lastAt = now;
    if (eventId) window.fbq("track", event, payload, { eventID: eventId });
    else window.fbq("track", event, payload);
  } catch {
    // tracking must never break the page
  }
}
