// "Tự xếp hộp 6 lon" (build-your-own 6-can box) on /products.
// Customers drag (or tap) cans into a 6-slot box; when it is full the box
// goes to checkout with every can discounted by BOX6_DISCOUNT_PERCENT.
// Turn the section off with BOX6_ENABLED = false.
export const BOX6_ENABLED = true;

// Number of slots in the box (2 columns x 3 rows).
export const BOX6_SLOTS = 6;

// Discount on every can in a full box, in percent (0 = no discount).
// Each can's price becomes its listed price minus this, rounded to 1.000đ.
export const BOX6_DISCOUNT_PERCENT = 10;

export function box6CanPriceVnd(listedPriceVnd: number): number {
  const discounted = listedPriceVnd * (1 - BOX6_DISCOUNT_PERCENT / 100);
  return Math.round(discounted / 1000) * 1000;
}

export const BOX6_TEXT = {
  vn: {
    eyebrow: "mới",
    title: "tự xếp hộp 6 lon",
    subtitle:
      "Kéo lon vào hộp, hoặc chạm vào lon để thêm. Đủ 6 lon được giảm {pct}%.",
    count: "{n}/6 lon",
    full: "Hộp đã đủ 6 lon!",
    tapToRemove: "Chạm vào lon trong hộp để bỏ ra.",
    reset: "xếp lại",
    buy: "mua hộp này",
    needMore: "thêm {n} lon nữa",
    soldOut: "hết hàng",
    dropHere: "thả vào đây",
  },
  en: {
    eyebrow: "new",
    title: "build your 6-can box",
    subtitle:
      "Drag cans into the box, or tap a can to add it. A full box of 6 gets {pct}% off.",
    count: "{n}/6 cans",
    full: "Your box is full!",
    tapToRemove: "Tap a can in the box to take it out.",
    reset: "start over",
    buy: "buy this box",
    needMore: "add {n} more",
    soldOut: "sold out",
    dropHere: "drop here",
  },
};

export function box6Text(lang: string) {
  return lang === "en" ? BOX6_TEXT.en : BOX6_TEXT.vn;
}
