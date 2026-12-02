// Christmas snow effect (hiệu ứng tuyết Noel).
// Công tắc: đổi SNOW_ENABLED thành false để tắt tuyết ngay.
// Tuyết cũng tự tắt sau SNOW_END (giờ Việt Nam).
export const SNOW_ENABLED = true;
export const SNOW_END = '2027-01-02T00:00:00+07:00'; // hết ngày 01/01/2027

export function isSnowActive(now: Date = new Date()): boolean {
  return SNOW_ENABLED && now.getTime() < Date.parse(SNOW_END);
}
