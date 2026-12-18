-- 2026-12-18: add Merlot (ML) as a new wine, same setup as Cabernet Sauvignon:
-- 50,000 VND/can, "có hàng" badge (is_coming_soon = true), tasting notes.
-- Stock enters only through restock_product: 2500 cans into the DTM warehouse.
insert into products (
  slug, abbreviation, name_vn, name_en, type_vn, type_en,
  description_vn, description_en, alcohol_content, price_vnd,
  image_url, stock_quantity, is_active, is_coming_soon,
  is_promo, promo_label_vn, promo_label_en, promo_price_vnd
) values (
  'merlot', 'ML', 'merlot', 'merlot',
  'vang đỏ', 'red wine',
  E'Vang đỏ, 13.5%\nMâm xôi đen, mận, chocolate',
  E'Red wine, 13.5%\nBlackberry, plum, chocolate',
  13.5, 50000,
  '/images/products/merlot.png', 0, true, true,
  false, null, null, null
)
on conflict (slug) do nothing;

select restock_product(
  (select id from products where slug = 'merlot'),
  (select id from warehouses where code = 'DTM'),
  2500
);
