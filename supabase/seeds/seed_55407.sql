-- ─────────────────────────────────────────────────────────────────────────────
-- Seed: zip 55407 (Phillips / Midtown Global Market / east Lake Street)
-- 23 restaurants. Run in Supabase → SQL Editor → New Query.
-- Safe to re-run: rows whose slug already exists are skipped.
-- Listings start unclaimed; phone/website are left NULL where not confirmed.
-- ─────────────────────────────────────────────────────────────────────────────

insert into public.restaurants
  (name, slug, cuisine, neighborhood, city, state, address, phone, website)
values
  ('Sanag Restaurant', 'sanag-restaurant', 'Somali', 'Phillips', 'Minneapolis', 'MN', '1201 E Lake St, Minneapolis, MN 55407', null, 'https://sanagmn.com'),
  ('Quruxlow Restaurant', 'quruxlow-restaurant', 'Somali', 'Phillips', 'Minneapolis', 'MN', '1414 E Lake St, Minneapolis, MN 55407', '(612) 722-1480', 'https://quruxlowrestaurantmn.com'),
  ('Hufan Restaurant & Cafe', 'hufan-restaurant-and-cafe', 'Middle Eastern', 'Phillips', 'Minneapolis', 'MN', '1304 E Lake St, Minneapolis, MN 55407', '(612) 871-4181', null),
  ('Taqueria Los Ocampo', 'taqueria-los-ocampo', 'Mexican', 'Phillips', 'Minneapolis', 'MN', '801 E Lake St, Minneapolis, MN 55407', null, 'https://taquerialosocampo.com'),
  ('Marsu Pizzeria + Taqueria', 'marsu-pizzeria-and-taqueria', 'Pizza / Mexican', 'Phillips', 'Minneapolis', 'MN', '1509 E Lake St, Minneapolis, MN 55407', null, 'https://marsupizzeriataqueria.com'),
  ('Pineda Tacos Plus', 'pineda-tacos-plus', 'Mexican', 'Powderhorn', 'Minneapolis', 'MN', '2130 E Lake St, Minneapolis, MN 55407', '(612) 722-3580', null),
  ('Mama Safia''s Kitchen', 'mama-safias-kitchen', 'Somali', 'Phillips', 'Minneapolis', 'MN', '720 E Lake St, Minneapolis, MN 55407', null, 'https://mamasafiakitchen.com'),
  ('Panaderia San Miguel', 'panaderia-san-miguel', 'Mexican Bakery', 'Phillips', 'Minneapolis', 'MN', '1623 E Lake St, Minneapolis, MN 55407', '(612) 721-8682', 'https://panaderiasanmiguelmn.com'),
  ('Pizza Luna', 'pizza-luna', 'Italian / Pizza', 'Phillips', 'Minneapolis', 'MN', '920 E Lake St, Minneapolis, MN 55407', null, 'https://pizzalunamn.com'),
  ('Manny''s Tortas', 'mannys-tortas', 'Mexican', 'Phillips', 'Minneapolis', 'MN', '920 E Lake St, Minneapolis, MN 55407', '(612) 870-3930', 'https://mannystortas.com'),
  ('Intown Sushi', 'intown-sushi', 'Japanese', 'Phillips', 'Minneapolis', 'MN', '920 E Lake St, Minneapolis, MN 55407', '(612) 354-2706', null),
  ('Momo Dosa', 'momo-dosa', 'Indian / Nepali', 'Phillips', 'Minneapolis', 'MN', '920 E Lake St, Minneapolis, MN 55407', '(612) 886-1681', null),
  ('Salsa a la Salsa', 'salsa-a-la-salsa', 'Mexican', 'Phillips', 'Minneapolis', 'MN', '920 E Lake St, Minneapolis, MN 55407', '(612) 872-4140', null),
  ('Irie Jamaican Express', 'irie-jamaican-express', 'Caribbean', 'Phillips', 'Minneapolis', 'MN', '920 E Lake St, Suite 152, Minneapolis, MN 55407', '(612) 760-0589', null),
  ('The Kitchen by Baked Brand', 'the-kitchen-by-baked-brand', 'Comfort Food', 'Phillips', 'Minneapolis', 'MN', '920 E Lake St, Minneapolis, MN 55407', '(612) 964-6932', null),
  ('Sabbai Cuisine', 'sabbai-cuisine', 'Cambodian / Thai', 'Phillips', 'Minneapolis', 'MN', '920 E Lake St, Minneapolis, MN 55407', '(612) 477-7916', null),
  ('Andy''s Garage', 'andys-garage', 'American / Mexican', 'Phillips', 'Minneapolis', 'MN', '920 E Lake St, Minneapolis, MN 55407', '(612) 886-2602', null),
  ('Trio Plant-Based', 'trio-plant-based', 'Vegan Soul Food', 'Phillips', 'Minneapolis', 'MN', '920 E Lake St, Minneapolis, MN 55407', null, null),
  ('Rollin Nolen''s BBQ', 'rollin-nolens-bbq', 'Barbecue', 'Phillips', 'Minneapolis', 'MN', '920 E Lake St, Minneapolis, MN 55407', null, null),
  ('El Taco Torro', 'el-taco-torro', 'Mexican', 'Phillips', 'Minneapolis', 'MN', '920 E Lake St, Minneapolis, MN 55407', null, null),
  ('Pham''s Rice Bowl', 'phams-rice-bowl', 'Vietnamese', 'Phillips', 'Minneapolis', 'MN', '920 E Lake St, Minneapolis, MN 55407', null, null),
  ('7 Spices', '7-spices', 'Somali', 'Phillips', 'Minneapolis', 'MN', '920 E Lake St, Minneapolis, MN 55407', null, null),
  ('Savoro Deli & Oasis Market', 'savoro-deli-and-oasis-market', 'Mediterranean / Halal', 'Phillips', 'Minneapolis', 'MN', '920 E Lake St, Minneapolis, MN 55407', null, null)
on conflict (slug) do nothing;

-- Check what landed:
-- select name, slug, phone, website from public.restaurants where address like '%55407%' order by name;
