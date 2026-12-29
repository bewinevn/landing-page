// Mục "Combo ưu đãi" trên /products (dưới hàng "loại rượu").
// Chỉ hiện trong đợt ưu đãi 18-19/12/2026 (giờ Việt Nam), tự ẩn từ 20/12 00:00.
// Đổi COMBO_DEALS_ENABLED thành false để tắt ngay; đổi COMBO_DEALS_END để kéo dài.
// Giá combo được tính thật trong giỏ: mỗi lon trong combo ghi giá unitPriceVnd
// (6 x 45k = 270k), giống cách combo Black Friday đã làm.
export const COMBO_DEALS_ENABLED = true;
export const COMBO_DEALS_START = '2026-12-18T00:00:00+07:00';
export const COMBO_DEALS_END = '2026-12-20T00:00:00+07:00'; // hết ngày 19/12

export function isComboDealsActive(now: Date = new Date()): boolean {
  const t = now.getTime();
  return COMBO_DEALS_ENABLED && t >= Date.parse(COMBO_DEALS_START) && t < Date.parse(COMBO_DEALS_END);
}

export const COMBO_DEAL_PRICE_VND = 270_000;
export const COMBO_DEAL_OLD_PRICE_VND = 300_000;
export const COMBO_DEAL_QTY_OPTIONS = [1, 2, 3, 4];
// Freeship từ 2 combo (12 lon), như các gói lẻ từ 12 lon.
export const COMBO_DEAL_FREESHIP_FROM = 2;

export interface ComboDeal {
  key: string;
  name: { vn: string; en: string };
  image: string;
  contents: { vn: string; en: string };
  lines: { slug: string; cans: number; unitPriceVnd: number }[];
  // Giá riêng của combo (mặc định COMBO_DEAL_PRICE_VND / COMBO_DEAL_OLD_PRICE_VND).
  // oldPriceVnd = null: không hiện giá gạch ngang. Tổng các dòng lines phải bằng priceVnd.
  priceVnd?: number;
  oldPriceVnd?: number | null;
}

export const COMBO_DEALS: ComboDeal[] = [
  {
    key: 'mix-vang-do',
    name: { vn: 'Combo Mix Vang Đỏ', en: 'Red Wine Mix Combo' },
    image: '/images/products/combo-mix-vang-do-v2.jpg',
    contents: {
      vn: 'Mỗi combo: 2 Merlot + 2 Cabernet Sauvignon + 2 Petite Sirah.',
      en: 'Each combo: 2 Merlot + 2 Cabernet Sauvignon + 2 Petite Sirah.',
    },
    lines: [
      { slug: 'merlot', cans: 2, unitPriceVnd: 45_000 },
      { slug: 'cabernet-sauvignon', cans: 2, unitPriceVnd: 45_000 },
      { slug: 'petite-sirah', cans: 2, unitPriceVnd: 45_000 },
    ],
  },
  {
    key: 'petite-sirah',
    name: { vn: 'Combo Petite Sirah', en: 'Petite Sirah Combo' },
    image: '/images/products/combo-petite-sirah.jpg',
    contents: { vn: 'Mỗi combo: 6 lon Petite Sirah.', en: 'Each combo: 6 cans of Petite Sirah.' },
    lines: [{ slug: 'petite-sirah', cans: 6, unitPriceVnd: 45_000 }],
  },
  {
    key: 'cabernet-sauvignon',
    name: { vn: 'Combo Cabernet Sauvignon', en: 'Cabernet Sauvignon Combo' },
    image: '/images/products/combo-cabernet-sauvignon.jpg',
    contents: { vn: 'Mỗi combo: 6 lon Cabernet Sauvignon.', en: 'Each combo: 6 cans of Cabernet Sauvignon.' },
    lines: [{ slug: 'cabernet-sauvignon', cans: 6, unitPriceVnd: 45_000 }],
  },
];

// Mua lẻ Petite Sirah hoặc Cabernet Sauvignon với số lượng 6 / 12 / 24 lon trong đợt này cũng
// được giảm 10%: 45k/lon thay vì 50k (6 lon = 270k, 12 = 540k, 24 = 1.080k).
export const SINGLE_DISCOUNT_SLUGS = ['petite-sirah', 'cabernet-sauvignon'];
export const SINGLE_DISCOUNT_QTYS = [6, 12, 24];
export const SINGLE_DISCOUNT_UNIT_PRICE_VND = 45_000;

// Các đợt combo theo thời gian (giờ Việt Nam). Mục "Combo ưu đãi" hiện combo của
// đợt đang chạy; ngoài các đợt thì ẩn. Thêm đợt mới = thêm một phần tử vào đây.
export interface ComboCampaign {
  start: string;
  end: string;
  combos: ComboDeal[];
  note: { vn: string; en: string };
  // Giảm giá khi mua lẻ Petite Sirah / Cabernet Sauvignon 6/12/24 lon (chỉ đợt 18-19/12).
  singleDiscount: boolean;
}

// Noel 23-25/12/2026: "Giáng sinh an lành - Khui vang trọn vị", 2 combo 300k > 270k.
export const NOEL_COMBO_DEALS: ComboDeal[] = [
  {
    key: 'noel-ron-rang',
    name: { vn: 'Combo Noel Rộn Ràng', en: 'Festive Noel Combo' },
    image: '/images/products/combo-noel-ron-rang-v2.jpg',
    contents: {
      vn: 'Nhẹ nhàng say sưa. Mỗi combo: 2 Sauvignon Blanc + 4 Petite Sirah.',
      en: 'Light and lively. Each combo: 2 Sauvignon Blanc + 4 Petite Sirah.',
    },
    lines: [
      { slug: 'sauvignon-blanc', cans: 2, unitPriceVnd: 45_000 },
      { slug: 'petite-sirah', cans: 4, unitPriceVnd: 45_000 },
    ],
  },
  {
    key: 'noel-am-ap',
    name: { vn: 'Combo Noel Ấm Áp', en: 'Cozy Noel Combo' },
    image: '/images/products/combo-noel-am-ap-v2.jpg',
    contents: {
      vn: 'Mulled wine ấm lòng. Mỗi combo: 2 Cabernet Sauvignon + 2 Petite Sirah + 2 Merlot.',
      en: 'Warm mulled wine. Each combo: 2 Cabernet Sauvignon + 2 Petite Sirah + 2 Merlot.',
    },
    lines: [
      { slug: 'cabernet-sauvignon', cans: 2, unitPriceVnd: 45_000 },
      { slug: 'petite-sirah', cans: 2, unitPriceVnd: 45_000 },
      { slug: 'merlot', cans: 2, unitPriceVnd: 45_000 },
    ],
  },
];

// Năm Mới 29/12/2026 - 02/01/2027: "Năm Mới Tưng Bừng - Khui Vang Khởi Sắc".
export const NEW_YEAR_COMBO_DEALS: ComboDeal[] = [
  {
    key: 'nam-moi-vang-do',
    name: { vn: 'Combo Vang Đỏ Mừng Năm Mới', en: 'New Year Red Wine Combo' },
    image: '/images/products/combo-nam-moi-vang-do.jpg',
    contents: {
      vn: 'Mỗi combo: 3 Merlot + 3 Cabernet Sauvignon.',
      en: 'Each combo: 3 Merlot + 3 Cabernet Sauvignon.',
    },
    // 250k không chia đều cho 6 lon: 3 x 42k + 2 x 41k + 1 x 42k = 250k.
    lines: [
      { slug: 'merlot', cans: 3, unitPriceVnd: 42_000 },
      { slug: 'cabernet-sauvignon', cans: 2, unitPriceVnd: 41_000 },
      { slug: 'cabernet-sauvignon', cans: 1, unitPriceVnd: 42_000 },
    ],
    priceVnd: 250_000,
    oldPriceVnd: 300_000,
  },
];

// Combo bán lâu dài, không theo đợt: luôn đứng đầu mục "Combo ưu đãi", và combo đầu tiên
// còn hàng được chọn sẵn khi mở /products (Lam, 29/12/2026: giữ combo Đủ Vị sau 02/01).
export const ALWAYS_COMBO_DEALS: ComboDeal[] = [
  {
    key: 'nam-moi-du-vi',
    name: { vn: 'Combo Đủ Vị Vang Bừng Sắc', en: 'All-Flavors Combo' },
    image: '/images/products/combo-nam-moi-du-vi.jpg',
    contents: {
      vn: 'Mỗi combo: 1 Sauvignon Blanc + 1 Zinfandel + 1 Cabernet Sauvignon + 2 Petite Sirah + 1 Merlot.',
      en: 'Each combo: 1 Sauvignon Blanc + 1 Zinfandel + 1 Cabernet Sauvignon + 2 Petite Sirah + 1 Merlot.',
    },
    lines: [
      { slug: 'sauvignon-blanc', cans: 1, unitPriceVnd: 50_000 },
      { slug: 'zinfandel', cans: 1, unitPriceVnd: 50_000 },
      { slug: 'cabernet-sauvignon', cans: 1, unitPriceVnd: 50_000 },
      { slug: 'petite-sirah', cans: 2, unitPriceVnd: 50_000 },
      { slug: 'merlot', cans: 1, unitPriceVnd: 50_000 },
    ],
    priceVnd: 300_000,
    oldPriceVnd: null,
  },
];

/** Số combo (tối đa mức chọn cao nhất) mà tồn kho đủ cho; cộng dồn khi một loại vang có ở nhiều dòng. */
export function maxCombosFor(deal: ComboDeal, products: { slug: string; availableQty: number }[]): number {
  const cansBySlug = new Map<string, number>();
  for (const l of deal.lines) cansBySlug.set(l.slug, (cansBySlug.get(l.slug) ?? 0) + l.cans);
  return Math.min(
    Math.max(...COMBO_DEAL_QTY_OPTIONS),
    ...[...cansBySlug].map(([slug, cans]) =>
      Math.floor((products.find((p) => p.slug === slug)?.availableQty ?? 0) / cans),
    ),
  );
}

/** Combo được chọn sẵn khi mở /products; null thì trang mở với loại vang lẻ như trước. */
export function defaultCombo(products: { slug: string; availableQty: number }[]): ComboDeal | null {
  if (!COMBO_DEALS_ENABLED) return null;
  return ALWAYS_COMBO_DEALS.find((c) => maxCombosFor(c, products) > 0) ?? null;
}

export const COMBO_CAMPAIGNS: ComboCampaign[] = [
  {
    start: COMBO_DEALS_START,
    end: COMBO_DEALS_END,
    combos: COMBO_DEALS,
    note: { vn: 'Ưu đãi 18-19/12: 300k > 270k mỗi combo 6 lon.', en: '18-19/12 offer: 300k > 270k per 6-can combo.' },
    singleDiscount: true,
  },
  {
    start: '2026-12-21T00:00:00+07:00', // Lam cho chạy sớm từ tối 21/12
    end: '2026-12-26T00:00:00+07:00', // hết ngày 25/12
    combos: NOEL_COMBO_DEALS,
    note: {
      vn: 'Giáng sinh an lành - Khui vang trọn vị. Ưu đãi 23-25/12: 300k > 270k mỗi combo 6 lon.',
      en: 'Merry Christmas! 23-25/12 offer: 300k > 270k per 6-can combo.',
    },
    singleDiscount: false,
  },
  {
    start: '2026-12-29T00:00:00+07:00',
    end: '2027-01-03T00:00:00+07:00', // hết ngày 02/01/2027
    combos: NEW_YEAR_COMBO_DEALS,
    note: {
      vn: 'Năm Mới Tưng Bừng - Khui Vang Khởi Sắc. Ưu đãi 29/12 - 02/01.',
      en: 'Happy New Year! Offer valid 29/12 - 02/01.',
    },
    singleDiscount: false,
  },
];

export function activeComboCampaign(now: Date = new Date()): ComboCampaign | null {
  if (!COMBO_DEALS_ENABLED) return null;
  const t = now.getTime();
  return COMBO_CAMPAIGNS.find((c) => t >= Date.parse(c.start) && t < Date.parse(c.end)) ?? null;
}

export const COMBO_DEALS_TEXT = {
  vn: {
    label: 'combo ưu đãi',
    unitSuffix: '/ combo',
    comboUnit: 'combo',
    freeShip: 'freeship',
    note: 'Ưu đãi 18-19/12: 300k > 270k mỗi combo 6 lon.',
  },
  en: {
    label: 'discount combo',
    unitSuffix: '/ combo',
    comboUnit: 'combo',
    freeShip: 'free shipping',
    note: '18-19/12 offer: 300k > 270k per 6-can combo.',
  },
};
