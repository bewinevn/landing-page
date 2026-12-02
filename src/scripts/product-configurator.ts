import { setCart, type CartLine } from "./cart-client";
import { trackPixel } from "./meta-pixel";

function formatVnd(amount: number): string {
  return amount.toLocaleString("vi-VN");
}

function init() {
  const wineOptions = document.querySelectorAll<HTMLButtonElement>("[data-wine-option]");
  const qtyOptions = document.querySelectorAll<HTMLButtonElement>("[data-qty-option]");
  const imageEl = document.getElementById("configurator-image") as HTMLImageElement | null;
  const titleEl = document.getElementById("configurator-title");
  const unitPriceEl = document.getElementById("configurator-unit-price");
  const unitSuffixEl = document.getElementById("configurator-unit-suffix");
  const totalEl = document.getElementById("configurator-total");
  const checkoutBtn = document.getElementById("configurator-checkout") as HTMLButtonElement | null;
  if (!totalEl || !checkoutBtn) return;

  let selectedWine = Array.from(wineOptions).find((b) => b.dataset.selected === "true") ?? wineOptions[0];
  let selectedQty = parseInt(
    Array.from(qtyOptions).find((b) => b.dataset.selected === "true")?.dataset.qty ?? "3",
    10
  );

  function currentUnitPrice(): number {
    return parseInt(selectedWine?.dataset.unitPrice ?? "0", 10);
  }

  function currentAvailableQty(): number {
    return parseInt(selectedWine?.dataset.availableQty ?? "0", 10);
  }

  function render() {
    const total = currentUnitPrice() * selectedQty;
    totalEl!.textContent = `${formatVnd(total)} ₫`;

    qtyOptions.forEach((btn) => {
      const qty = parseInt(btn.dataset.qty ?? "0", 10);
      btn.dataset.selected = qty === selectedQty ? "true" : "false";
      btn.disabled = qty > currentAvailableQty();
    });

    checkoutBtn!.disabled = !selectedWine || selectedQty < 1 || selectedQty > currentAvailableQty();
  }

  function trackViewContent() {
    if (!selectedWine?.dataset.productId) return;
    trackPixel("ViewContent", {
      content_ids: [selectedWine.dataset.productId],
      content_name: selectedWine.dataset.productName,
      value: currentUnitPrice(),
    });
  }

  function selectWine(btn: HTMLButtonElement) {
    const changed = btn !== selectedWine;
    selectedWine = btn;
    wineOptions.forEach((o) => (o.dataset.selected = o === btn ? "true" : "false"));
    if (imageEl) imageEl.src = btn.dataset.productImage ?? "";
    if (titleEl) titleEl.textContent = btn.dataset.productName ?? "";
    if (unitPriceEl) unitPriceEl.textContent = formatVnd(currentUnitPrice());
    if (unitSuffixEl) unitSuffixEl.textContent = btn.dataset.unitSuffix ?? "";
    render();
    if (changed) trackViewContent();
  }

  function selectQty(btn: HTMLButtonElement) {
    if (btn.disabled) return;
    selectedQty = parseInt(btn.dataset.qty ?? "3", 10);
    render();
  }

  wineOptions.forEach((btn) => {
    if (btn.disabled) return;
    btn.addEventListener("click", () => selectWine(btn));
  });

  qtyOptions.forEach((btn) => {
    btn.addEventListener("click", () => selectQty(btn));
  });

  checkoutBtn.addEventListener("click", () => {
    if (!selectedWine) return;

    const productId = selectedWine.dataset.productId!;
    const lines: CartLine[] = [{ productId, quantity: selectedQty }];

    setCart(lines);
    trackPixel("AddToCart", {
      content_ids: [productId],
      content_name: selectedWine.dataset.productName,
      contents: [{ id: productId, quantity: selectedQty, item_price: currentUnitPrice() }],
      num_items: selectedQty,
      value: currentUnitPrice() * selectedQty,
    });
    window.location.href = "/checkout";
  });

  render();
  trackViewContent();
}

// Warm the browser cache with every option's image so switching wine type
// doesn't wait on a download.
window.addEventListener("load", () => {
  setTimeout(() => {
    document.querySelectorAll<HTMLElement>("[data-wine-option]").forEach((b) => {
      const src = b.dataset.productImage;
      if (src) new Image().src = src;
    });
  }, 300);
});

init();
document.addEventListener("astro:page-load", init);
