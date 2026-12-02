import { trackPixel, type PixelContent } from "./meta-pixel";

declare global {
  interface Window {
    __BEWINE_PIXEL_PURCHASE__?: { reference: string; value: number; contents: PixelContent[] };
  }
}

// Sends the Meta Purchase event once per order, when the customer lands on
// the order page right after checkout. Revisiting or refreshing the page
// doesn't count the order again (remembered per browser, and Meta also
// de-duplicates on the event ID, which is the order reference).
function sendPurchase(): void {
  const order = window.__BEWINE_PIXEL_PURCHASE__;
  if (!order) return;
  const storageKey = `bewine_pixel_purchase_${order.reference}`;
  try {
    if (localStorage.getItem(storageKey)) return;
  } catch {
    // blocked storage: fall through, Meta's event ID dedup still applies
  }
  trackPixel(
    "Purchase",
    {
      value: order.value,
      order_id: order.reference,
      content_ids: order.contents.map((c) => c.id),
      contents: order.contents,
      num_items: order.contents.reduce((sum, c) => sum + c.quantity, 0),
    },
    `web_purchase_${order.reference}`,
  );
  try {
    localStorage.setItem(storageKey, String(Date.now()));
  } catch {
    // ignore
  }
}

// fbq is loaded by an inline script in <head>; it queues calls until the
// library arrives, so it's always defined by the time this module runs.
sendPurchase();
