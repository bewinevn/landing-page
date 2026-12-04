-- 2026-12-04: Cabernet Sauvignon shows the "có hàng" badge (like SB/ZL)
-- instead of "best seller", and gets its tasting notes.
update products set
  is_coming_soon = true,
  description_vn = E'Vang đỏ, 13.5%\nAnh đào, mận, chocolate, gỗ sồi',
  description_en = E'Red wine, 13.5%\nCherry, plum, chocolate, oak'
where slug = 'cabernet-sauvignon';
