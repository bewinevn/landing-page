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

  // Trang lấy từ cache sau khi hết đợt ưu đãi: bỏ combo của đợt đó, giữ combo bán lâu dài.
  optionsWrap.querySelectorAll<HTMLButtonElement>("[data-combo-deal]").forEach((b) => {
    const end = b.dataset.promoEnd;
    if (end && Date.now() >= Date.parse(end)) b.remove();
  });
  if (!optionsWrap.querySelector("[data-combo-deal]")) {
    optionsWrap.remove();
    qtySection.remove();
    oldPriceEl?.remove();
    return;
  }

  const comboBtns = optionsWrap.querySelectorAll<HTMLButtonElement>("[data-combo-deal]");
  const qtyBtns = qtySection.querySelectorAll<HTMLButtonElement>("[data-combo-deal-qty]");
  const contentsEl = document.getElementById("combo-deal-contents");
  const noteEl = document.getElementById("combo-deal-note");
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
    if (oldPriceEl) {
      // Combo có thể không có giá gạch ngang (data-old-price rỗng).
      const old = parseInt(btn.dataset.oldPrice ?? "", 10);
      if (old > 0) oldPriceEl.textContent = `${formatVnd(old)} ₫`;
      oldPriceEl.hidden = !(old > 0);
    }
    if (contentsEl) contentsEl.textContent = btn.dataset.contents ?? "";
    if (noteEl) noteEl.textContent = btn.dataset.note ?? "";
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

  // Mua lẻ Petite Sirah / Cabernet Sauvignon 6 / 12 / 24 lon: cũng giảm 10% (45k/lon).
  const singleSlugs: string[] = JSON.parse(optionsWrap.dataset.singleSlugs ?? "[]");
  const singleQtys: number[] = JSON.parse(optionsWrap.dataset.singleQtys ?? "[]");
  const singleUnitPrice = parseInt(optionsWrap.dataset.singleUnitPrice ?? "0", 10);
  const qtyOptions = document.querySelectorAll<HTMLButtonElement>("[data-qty-option]");

  function singleDiscount(): { wine: HTMLButtonElement; qty: number; listPrice: number } | null {
    if (selected || !singleUnitPrice) return null;
    const wine = Array.from(wineOptions).find((b) => b.dataset.selected === "true");
    const qtyBtn = Array.from(qtyOptions).find((b) => b.dataset.selected === "true");
    if (!wine || !qtyBtn || wine.disabled || qtyBtn.disabled) return null;
    const qty = parseInt(qtyBtn.dataset.qty ?? "0", 10);
    const listPrice = parseInt(wine.dataset.unitPrice ?? "0", 10);
    if (!singleSlugs.includes(wine.dataset.productSlug ?? "") || !singleQtys.includes(qty)) return null;
    if (singleUnitPrice >= listPrice) return null;
    return { wine, qty, listPrice };
  }

  // Chạy sau khi bộ chọn lẻ đã vẽ tổng tiền, rồi ghi đè bằng giá đã giảm.
  function renderSingle() {
    const d = singleDiscount();
    if (!d) return;
    totalEl!.innerHTML =
      `${formatVnd(singleUnitPrice * d.qty)} ₫ ` +
      `<s class="ml-1 text-base font-normal text-[#999]">${formatVnd(d.listPrice * d.qty)} ₫</s> ` +
      `<span class="ml-1 text-sm">-10%</span>`;
  }
  wineOptions.forEach((btn) => btn.addEventListener("click", () => setTimeout(renderSingle, 0)));
  qtyOptions.forEach((btn) => btn.addEventListener("click", () => setTimeout(renderSingle, 0)));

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
      if (!selected) {
        const d = singleDiscount();
        if (!d || checkoutBtn.disabled) return;
        event.stopImmediatePropagation();
        setCart([{ productId: d.wine.dataset.productId!, quantity: d.qty, unitPriceOverrideVnd: singleUnitPrice }]);
        window.location.href = "/checkout";
        return;
      }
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
    setTimeout(() => (selected ? render() : renderSingle()), 0);
  });

  // Link sẵn tới combo: /products?combo=mix-vang-do (hoặc petite-sirah, cabernet-sauvignon).
  const wanted = new URLSearchParams(window.location.search).get("combo");
  // Không có link sẵn thì mở với combo mặc định (combo Đủ Vị), dù khách vào từ đâu.
  const byKey = (key: string | null | undefined) =>
    Array.from(comboBtns).find((b) => !b.disabled && b.dataset.comboKey === key);
  const target = byKey(wanted) ?? byKey(optionsWrap.dataset.defaultCombo);
  if (target) setTimeout(() => selectCombo(target), 0);

  // Tải trước ảnh combo để đổi ảnh không phải chờ.
  window.addEventListener("load", () => {
    setTimeout(() => comboBtns.forEach((b) => b.dataset.productImage && (new Image().src = b.dataset.productImage)), 300);
  });
}

init();
document.addEventListener("astro:page-load", init);
