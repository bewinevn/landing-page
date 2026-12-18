// Nối mục "Combo ưu đãi" vào bộ chọn trên /products.
// product-configurator.ts vẫn lo phần mua lẻ; script này chỉ nắm quyền
// khi khách đang chọn một combo, và trả lại khi khách bấm một loại vang.
import { setCart, type CartLine } from "./cart-client";

interface ComboLine {
  productId: string;
  cans: number;
  unitPriceVnd: number;
}

function formatVnd(amount: number): string {
  return amount.toLocaleString("vi-VN");
}

function init() {
  const optionsWrap = document.getElementById("combo-deals-options");
  const qtySection = document.getElementById("combo-deal-qty-section");
  if (!optionsWrap || !qtySection) return;
  // init() chạy lúc tải trang và lại ở astro:page-load; chỉ gắn một lần.
  if (optionsWrap.dataset.init === "true") return;
  optionsWrap.dataset.init = "true";

  const oldPriceEl = document.getElementById("combo-deal-old-price");

  // Trang lấy từ cache sau khi hết đợt ưu đãi: bỏ hẳn mục combo.
  const promoEnd = optionsWrap.dataset.promoEnd;
  if (promoEnd && Date.now() >= Date.parse(promoEnd)) {
    optionsWrap.remove();
    qtySection.remove();
    oldPriceEl?.remove();
    return;
  }

  const comboBtns = optionsWrap.querySelectorAll<HTMLButtonElement>("[data-combo-deal]");
  const qtyBtns = qtySection.querySelectorAll<HTMLButtonElement>("[data-combo-deal-qty]");
  const contentsEl = document.getElementById("combo-deal-contents");
  const wineOptions = document.querySelectorAll<HTMLButtonElement>("[data-wine-option]");
  const canQtySection = document.getElementById("can-qty-section");
  const imageEl = document.getElementById("configurator-image") as HTMLImageElement | null;
  const imageFrameEl = document.getElementById("configurator-image-frame");
  const imageTextureEl = document.getElementById("configurator-image-texture");
  const titleEl = document.getElementById("configurator-title");
  const unitPriceEl = document.getElementById("configurator-unit-price");
  const unitSuffixEl = document.getElementById("configurator-unit-suffix");
  const totalEl = document.getElementById("configurator-total");
  const checkoutBtn = document.getElementById("configurator-checkout") as HTMLButtonElement | null;
  if (!totalEl || !checkoutBtn) return;

  let selected: HTMLButtonElement | null = null;
  let selectedQty = 1;

  function unitPrice(): number {
    return parseInt(selected?.dataset.unitPrice ?? "0", 10);
  }
  function maxCombos(): number {
    return parseInt(selected?.dataset.availableQty ?? "0", 10);
  }

  function render() {
    if (!selected) return;
    if (selectedQty > maxCombos()) selectedQty = Math.max(1, maxCombos());
    qtyBtns.forEach((btn) => {
      const qty = parseInt(btn.dataset.qty ?? "0", 10);
      btn.dataset.selected = qty === selectedQty ? "true" : "false";
      btn.disabled = qty > maxCombos();
    });
    totalEl!.textContent = `${formatVnd(unitPrice() * selectedQty)} ₫`;
    checkoutBtn!.disabled = selectedQty < 1 || selectedQty > maxCombos();
  }

  function selectCombo(btn: HTMLButtonElement) {
    if (btn.disabled) return;
    selected = btn;
    comboBtns.forEach((b) => (b.dataset.selected = b === btn ? "true" : "false"));
    wineOptions.forEach((o) => (o.dataset.selected = "false"));
    if (canQtySection) canQtySection.style.display = "none";
    qtySection!.hidden = false;
    if (oldPriceEl) oldPriceEl.hidden = false;
    if (contentsEl) contentsEl.textContent = btn.dataset.contents ?? "";
    if (imageEl) imageEl.src = btn.dataset.productImage ?? "";
    // Ảnh combo là ảnh banner, không phải ảnh lon: cho tràn khung.
    imageFrameEl?.classList.remove("p-6");
    imageTextureEl?.classList.add("invisible");
    if (titleEl) titleEl.textContent = btn.dataset.productName ?? "";
    if (unitPriceEl) unitPriceEl.textContent = formatVnd(unitPrice());
    if (unitSuffixEl) unitSuffixEl.textContent = btn.dataset.unitSuffix ?? "";
    render();
  }

  function leaveCombo() {
    if (!selected) return;
    selected = null;
    comboBtns.forEach((b) => (b.dataset.selected = "false"));
    if (canQtySection) canQtySection.style.display = "";
    qtySection!.hidden = true;
    if (oldPriceEl) oldPriceEl.hidden = true;
    imageFrameEl?.classList.add("p-6");
    imageTextureEl?.classList.remove("invisible");
  }

  comboBtns.forEach((btn) => btn.addEventListener("click", () => selectCombo(btn)));

  // Bấm một loại vang lẻ: trả quyền cho bộ chọn cũ, nó tự vẽ lại ảnh, giá, số lượng.
  wineOptions.forEach((btn) => btn.addEventListener("click", leaveCombo, { capture: true }));

  qtyBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      selectedQty = parseInt(btn.dataset.qty ?? "1", 10);
      render();
    });
  });

  // Đang chọn combo: "mua ngay" bỏ các lon của combo vào giỏ với giá combo.
  checkoutBtn.addEventListener(
    "click",
    (event) => {
      if (!selected) return;
      event.stopImmediatePropagation();
      const lines: ComboLine[] = JSON.parse(selected.dataset.lines ?? "[]");
      if (selectedQty < 1 || selectedQty > maxCombos() || lines.length === 0) return;
      const cartLines: CartLine[] = lines.map((l) => ({
        productId: l.productId,
        quantity: l.cans * selectedQty,
        unitPriceOverrideVnd: l.unitPriceVnd,
      }));
      setCart(cartLines);
      window.location.href = "/checkout";
    },
    { capture: true },
  );

  // Bộ chọn lẻ vẽ lại tổng tiền ở astro:page-load; đặt lại tổng của combo.
  document.addEventListener("astro:page-load", () => {
    if (selected) setTimeout(render, 0);
  });

  // Link sẵn tới combo: /products?combo=mix-vang-do (hoặc petite-sirah, cabernet-sauvignon).
  const wanted = new URLSearchParams(window.location.search).get("combo");
  const target = Array.from(comboBtns).find((b) => b.dataset.comboKey === wanted);
  if (target) setTimeout(() => selectCombo(target), 0);

  // Tải trước ảnh combo để đổi ảnh không phải chờ.
  window.addEventListener("load", () => {
    setTimeout(() => comboBtns.forEach((b) => b.dataset.productImage && (new Image().src = b.dataset.productImage)), 300);
  });
}

init();
document.addEventListener("astro:page-load", init);
