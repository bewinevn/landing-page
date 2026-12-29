// Các loại vang còn ít hàng: không bán lẻ, chỉ bán trong combo.
// Muốn bán lẻ lại loại nào thì xóa slug đó khỏi danh sách.
export const COMBO_ONLY_SLUGS = ['zinfandel', 'sauvignon-blanc'];

export function isComboOnly(slug: string): boolean {
  return COMBO_ONLY_SLUGS.includes(slug);
}
