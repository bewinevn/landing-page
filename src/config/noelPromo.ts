// Ưu đãi Noel "Giáng sinh an lành - Khui vang trọn vị", 23-25/12/2026 (giờ Việt Nam).
// Popup (trang chủ) và thanh thông báo (mọi trang) chỉ hiện trong khoảng này,
// tự tắt từ 26/12 00:00. Đổi NOEL_PROMO_ENABLED thành false để tắt ngay.
// Hai combo Noel nằm trong mục "Combo ưu đãi" trên /products (src/config/comboDeals.ts).
export const NOEL_PROMO_ENABLED = true;
export const NOEL_PROMO_START = '2026-12-21T00:00:00+07:00'; // Lam cho chạy sớm từ tối 21/12
export const NOEL_PROMO_END = '2026-12-26T00:00:00+07:00'; // hết ngày 25/12

export function isNoelPromoActive(now: Date = new Date()): boolean {
  const t = now.getTime();
  return NOEL_PROMO_ENABLED && t >= Date.parse(NOEL_PROMO_START) && t < Date.parse(NOEL_PROMO_END);
}

export const NOEL_PROMO_LINK = '/products';

export const NOEL_PROMO_TEXT = {
  vn: {
    bar: [
      'Giáng sinh an lành - Khui vang trọn vị',
      'Ưu đãi 10% cho 02 combo Giáng Sinh: 300k > 270k',
      'Thời gian áp dụng: 23-25/12',
    ],
    popupAlt: 'be-wine: Giáng sinh an lành, khui vang trọn vị. Ưu đãi 10% cho 02 combo Giáng Sinh, 300k còn 270k, áp dụng 23-25/12.',
    close: 'Đóng',
  },
  en: {
    bar: [
      'Merry Christmas, open a can of joy',
      '10% off 2 Christmas combos: 300k > 270k',
      'Valid 23-25/12',
    ],
    popupAlt: 'be-wine: 10% off 2 Christmas combos, 300k down to 270k, valid 23-25/12.',
    close: 'Close',
  },
};

export function noelPromoText(lang: string) {
  return lang === 'en' ? NOEL_PROMO_TEXT.en : NOEL_PROMO_TEXT.vn;
}
