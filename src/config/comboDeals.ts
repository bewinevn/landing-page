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
}

export const COMBO_DEALS: ComboDeal[] = [
  {
    key: 'mix-vang-do',
    name: { vn: 'combo mix vang đỏ', en: 'red wine mix combo' },
    image: '/images/products/combo-mix-vang-do.jpg',
    contents: {
      vn: 'Mỗi combo: 2 Petite Sirah + 2 Cabernet Sauvignon + 2 Zinfandel.',
      en: 'Each combo: 2 Petite Sirah + 2 Cabernet Sauvignon + 2 Zinfandel.',
    },
    lines: [
      { slug: 'petite-sirah', cans: 2, unitPriceVnd: 45_000 },
      { slug: 'cabernet-sauvignon', cans: 2, unitPriceVnd: 45_000 },
      { slug: 'zinfandel', cans: 2, unitPriceVnd: 45_000 },
    ],
  },
  {
    key: 'petite-sirah',
    name: { vn: 'combo petite sirah', en: 'petite sirah combo' },
    image: '/images/products/combo-petite-sirah.jpg',
    contents: { vn: 'Mỗi combo: 6 lon Petite Sirah.', en: 'Each combo: 6 cans of Petite Sirah.' },
    lines: [{ slug: 'petite-sirah', cans: 6, unitPriceVnd: 45_000 }],
  },
  {
    key: 'cabernet-sauvignon',
    name: { vn: 'combo cabernet sauvignon', en: 'cabernet sauvignon combo' },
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

export const COMBO_DEALS_TEXT = {
  vn: {
    label: 'combo ưu đãi',
    unitSuffix: '/ combo',
    comboUnit: 'combo',
    freeShip: 'freeship',
    note: 'Ưu đãi 18-19/12: 300k > 270k mỗi combo 6 lon. Không áp dụng cho Merlot.',
  },
  en: {
    label: 'discount combo',
    unitSuffix: '/ combo',
    comboUnit: 'combo',
    freeShip: 'free shipping',
    note: '18-19/12 offer: 300k > 270k per 6-can combo. Not valid for Merlot.',
  },
};
