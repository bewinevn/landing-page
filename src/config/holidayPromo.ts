// Ưu đãi "Vang mới sẵn sàng - rộn ràng lễ hội", 18-19/12/2026 (giờ Việt Nam).
// Popup (trang chủ) và thanh thông báo (mọi trang) chỉ hiện trong khoảng này,
// tự tắt từ 20/12 00:00. Đổi HOLIDAY_PROMO_ENABLED thành false để tắt ngay.
export const HOLIDAY_PROMO_ENABLED = true;
export const HOLIDAY_PROMO_START = '2026-12-18T00:00:00+07:00';
export const HOLIDAY_PROMO_END = '2026-12-20T00:00:00+07:00'; // hết ngày 19/12

export function isHolidayPromoActive(now: Date = new Date()): boolean {
  const t = now.getTime();
  return HOLIDAY_PROMO_ENABLED && t >= Date.parse(HOLIDAY_PROMO_START) && t < Date.parse(HOLIDAY_PROMO_END);
}

export const HOLIDAY_PROMO_LINK = '/products';

export const HOLIDAY_PROMO_TEXT = {
  vn: {
    bar: [
      'Vang mới sẵn sàng - rộn ràng lễ hội',
      'Ưu đãi 10% combo 06 vang đỏ: 300k > 270k',
      'Thời gian áp dụng: 18-19/12',
      'Không áp dụng cho vang đỏ Merlot mới ra mắt',
    ],
    popupAlt: 'be-wine: Vang mới sẵn sàng, rộn ràng lễ hội. Ưu đãi 10% combo 06 vang đỏ, 300k còn 270k, áp dụng 18-19/12. Không áp dụng cho vang đỏ Merlot mới ra mắt.',
    close: 'Đóng',
  },
  en: {
    bar: [
      'New wines, festive times',
      '10% off 6-can red wine combos: 300k > 270k',
      'Valid 18-19/12',
      'Not valid for the new Merlot',
    ],
    popupAlt: 'be-wine: 10% off 6-can red wine combos, 300k down to 270k, valid 18-19/12. Not valid for the new Merlot.',
    close: 'Close',
  },
};

export function holidayPromoText(lang: string) {
  return lang === 'en' ? HOLIDAY_PROMO_TEXT.en : HOLIDAY_PROMO_TEXT.vn;
}
