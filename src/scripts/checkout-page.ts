import { clearCart, getCart } from "./cart-client";
import { trackPixel } from "./meta-pixel";

declare global {
  interface Window {
    __BEWINE_LOCALE__?: "vn" | "en";
    __BEWINE_I18N__?: { submitting: string; submit: string; gift: string };
  }
}

interface ApiProduct {
  id: string;
  name: string;
  effectivePriceVnd: number;
  imageUrl: string | null;
}

// Kept in sync with COD_FEE_VND in src/modules/orders/domain/order.service.ts —
// the server is the source of truth for what's actually charged, this is
// only used to preview the total before submitting.
const COD_FEE_VND = 5000;

let subtotalVnd = 0;

const DELIVERY_INFO_KEY = "bewine_delivery_info_v1";

interface SavedDeliveryInfo {
  fullName: string;
  phone: string;
  addressLine: string;
  note: string;
}

// Per-browser convenience only (no login/membership system): remembers the
// last delivery info so returning customers on the same device don't have
// to retype it. Never sent anywhere but this device's own checkout form.
function prefillDeliveryInfo(): void {
  const form = document.getElementById("checkout-form") as HTMLFormElement | null;
  if (!form) return;
  try {
    const raw = localStorage.getItem(DELIVERY_INFO_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw) as Partial<SavedDeliveryInfo>;
    if (saved.fullName) (form.elements.namedItem("fullName") as HTMLInputElement).value = saved.fullName;
    if (saved.phone) (form.elements.namedItem("phone") as HTMLInputElement).value = saved.phone;
    if (saved.addressLine) (form.elements.namedItem("addressLine") as HTMLInputElement).value = saved.addressLine;
    if (saved.note) (form.elements.namedItem("note") as HTMLTextAreaElement).value = saved.note;
  } catch {
    // corrupt/blocked storage — just skip prefill
  }
}

function saveDeliveryInfo(info: SavedDeliveryInfo): void {
  try {
    localStorage.setItem(DELIVERY_INFO_KEY, JSON.stringify(info));
  } catch {
    // private-browsing/blocked storage — prefill just won't work next time
  }
}

function formatVnd(amount: number): string {
  return `${amount.toLocaleString("vi-VN")} ₫`;
}

async function fetchProducts(): Promise<ApiProduct[]> {
  const locale = window.__BEWINE_LOCALE__ ?? "vn";
  const res = await fetch(`/api/products?locale=${locale}`);
  const data = await res.json();
  return data.products as ApiProduct[];
}

async function renderSummary(): Promise<void> {
  const cart = getCart();
  const linesEl = document.getElementById("checkout-summary-lines")!;
  const giftLabel = window.__BEWINE_I18N__?.gift ?? "gift";

  if (cart.length === 0) {
    window.location.href = "/cart";
    return;
  }

  const products = await fetchProducts();
  const byId = new Map(products.map((p) => [p.id, p]));

  linesEl.innerHTML = "";
  subtotalVnd = 0;
  const pixelContents: { id: string; quantity: number; item_price: number }[] = [];
  for (const line of cart) {
    const product = byId.get(line.productId);
    if (!product) continue;
    const unitPrice = line.isGift ? 0 : (line.unitPriceOverrideVnd ?? product.effectivePriceVnd);
    const isFreeLine = line.isGift || unitPrice === 0;
    const lineTotal = unitPrice * line.quantity;
    subtotalVnd += lineTotal;
    pixelContents.push({ id: product.id, quantity: line.quantity, item_price: unitPrice });
    const row = document.createElement("div");
    row.className = "flex justify-between text-sm";
    row.innerHTML = `
      <span class="text-[#666] capitalize">${product.name} &times; ${line.quantity}${isFreeLine ? ` <span class="text-xs text-[#A71E22]">(${giftLabel})</span>` : ""}</span>
      <span class="font-medium text-[#A71E22]">${formatVnd(lineTotal)}</span>
    `;
    linesEl.appendChild(row);
  }
  updateTotal();
  trackPixel("InitiateCheckout", {
    content_ids: pixelContents.map((c) => c.id),
    contents: pixelContents,
    num_items: pixelContents.reduce((sum, c) => sum + c.quantity, 0),
    value: subtotalVnd,
  });
}

// COD is the only payment method offered — no picker to read anymore.
function updateTotal(): void {
  const totalEl = document.getElementById("checkout-total")!;
  const codFeeRow = document.getElementById("checkout-cod-fee-row")!;
  const codFeeEl = document.getElementById("checkout-cod-fee")!;

  codFeeRow.style.display = "flex";
  codFeeEl.textContent = formatVnd(COD_FEE_VND);
  totalEl.textContent = formatVnd(subtotalVnd + COD_FEE_VND);
}

// Cities outside the 3 we actually deliver to don't go through checkout —
// picking "other" shows a contact-us note and blocks submission instead.
function bindCitySelect(): void {
  const citySelect = document.getElementById("checkout-city") as HTMLSelectElement | null;
  const otherNote = document.getElementById("checkout-city-other-note");
  const submitBtn = document.getElementById("checkout-submit") as HTMLButtonElement | null;
  if (!citySelect || !otherNote || !submitBtn) return;

  function update() {
    const isOther = citySelect!.value === "other";
    otherNote!.hidden = !isOther;
    submitBtn!.disabled = isOther;
  }
  citySelect.addEventListener("change", update);
  update();
}

function bindForm(): void {
  const form = document.getElementById("checkout-form") as HTMLFormElement;
  const submitBtn = document.getElementById("checkout-submit") as HTMLButtonElement;
  const errorEl = document.getElementById("checkout-error")!;
  const i18n = window.__BEWINE_I18N__ ?? { submitting: "...", submit: "Submit", gift: "gift" };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorEl.hidden = true;

    const formData = new FormData(form);
    if (formData.get("city") === "other") return;

    submitBtn.disabled = true;
    submitBtn.textContent = i18n.submitting;

    const cart = getCart();
    const fullName = String(formData.get("fullName") ?? "");
    const phone = String(formData.get("phone") ?? "");
    const addressLine = String(formData.get("addressLine") ?? "");
    const note = String(formData.get("note") ?? "");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            fullName,
            phone,
            addressLine,
            city: formData.get("city"),
            note: note || undefined,
          },
          items: cart.map((l) => ({
            productId: l.productId,
            quantity: l.quantity,
            isGift: l.isGift ?? false,
            unitPriceOverrideVnd: l.unitPriceOverrideVnd,
          })),
          locale: window.__BEWINE_LOCALE__ ?? "vn",
          paymentMethod: "cod",
        }),
      });

      if (!res.ok) {
        throw new Error("checkout_failed");
      }

      const data = await res.json();
      saveDeliveryInfo({ fullName, phone, addressLine, note });
      clearCart();
      window.location.href = `/orders/${data.orderReference}`;
    } catch {
      errorEl.hidden = false;
      submitBtn.disabled = false;
      submitBtn.textContent = i18n.submit;
    }
  });
}

prefillDeliveryInfo();
renderSummary();
bindCitySelect();
bindForm();
