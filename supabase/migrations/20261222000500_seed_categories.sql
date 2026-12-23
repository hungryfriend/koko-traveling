-- 5. Deterministic initial event category set (docs/DATA-MODEL.md).
-- UI labels come from the i18n dictionaries; these rows are the data model.
-- No sample events, stories, videos or owner user are seeded.

insert into public.event_categories (slug, name_en, name_zh, sort_order, is_active)
values
  ('culture', 'Culture', '文化', 10, true),
  ('music', 'Music', '音乐', 20, true),
  ('food-drink', 'Food & Drink', '美食与饮品', 30, true),
  ('art', 'Art', '艺术', 40, true),
  ('nature', 'Nature', '自然', 50, true),
  ('sports', 'Sports', '体育', 60, true),
  ('community', 'Community', '社区', 70, true),
  ('family', 'Family', '亲子', 80, true),
  ('nightlife', 'Nightlife', '夜生活', 90, true),
  ('markets-shopping', 'Markets & Shopping', '市集与购物', 100, true),
  ('other', 'Other', '其他', 110, true)
on conflict (slug) do update
set name_en = excluded.name_en,
    name_zh = excluded.name_zh,
    sort_order = excluded.sort_order,
    is_active = excluded.is_active;
