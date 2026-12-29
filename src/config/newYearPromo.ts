// Ưu đãi Năm Mới "Năm Mới Tưng Bừng - Khui Vang Khởi Sắc", 29/12/2026 - 02/01/2027 (giờ Việt Nam).
// Popup (trang chủ) và thanh thông báo (mọi trang) chỉ hiện trong khoảng này,
// tự tắt từ 03/01 00:00. Đổi NEW_YEAR_PROMO_ENABLED thành false để tắt ngay.
// Hai combo Năm Mới nằm trong mục "Combo ưu đãi" trên /products (src/config/comboDeals.ts).
export const NEW_YEAR_PROMO_ENABLED = true;
export const NEW_YEAR_PROMO_START = '2026-12-29T00:00:00+07:00';
export const NEW_YEAR_PROMO_END = '2027-01-03T00:00:00+07:00'; // hết ngày 02/01/2027

export function isNewYearPromoActive(now: Date = new Date()): boolean {
  const t = now.getTime();
  return NEW_YEAR_PROMO_ENABLED && t >= Date.parse(NEW_YEAR_PROMO_START) && t < Date.parse(NEW_YEAR_PROMO_END);
}

export const NEW_YEAR_PROMO_LINK = '/products';

export const NEW_YEAR_PROMO_TEXT = {
  vn: {
    bar: [
      'Năm Mới Tưng Bừng - Khui Vang Khởi Sắc',
      'Ưu đãi 02 combo Năm Mới: combo Vang Đỏ Mừng Năm Mới 300k > 250k',
      'Thời gian áp dụng: 29/12 - 02/01',
    ],
    popupAlt: 'be-wine: Năm Mới Tưng Bừng, Khui Vang Khởi Sắc. Ưu đãi 02 combo Năm Mới, áp dụng 29/12/2026 - 02/01/2027.',
    close: 'Đóng',
  },
  en: {
    bar: [
      'Happy New Year from be-wine',
      '2 New Year combos: red wine combo 300k > 250k',
      'Valid 29/12 - 02/01',
    ],
    popupAlt: 'be-wine: 2 New Year combos, valid 29/12/2026 - 02/01/2027.',
    close: 'Close',
  },
};

export function newYearPromoText(lang: string) {
  return lang === 'en' ? NEW_YEAR_PROMO_TEXT.en : NEW_YEAR_PROMO_TEXT.vn;
}
