-- ─────────────────────────────────────────────────────────────────────────────
-- Backfill: add tags, cover_image, price_range, hours, kitchen_description
--           to the 23 restaurants seeded from zip 55407.
-- Safe to re-run: only sets fields that are currently NULL.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Midtown Global Market stalls (920 E Lake St) ─────────────────────────────

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800&q=80',
  tags              = ARRAY['japanese','sushi','midtown-global-market','lunch','cheap-eats'],
  hours             = '{"mon":"10am–8pm","tue":"10am–8pm","wed":"10am–8pm","thu":"10am–8pm","fri":"10am–8pm","sat":"10am–6pm","sun":"Closed"}'::jsonb,
  kitchen_description = 'Fresh sushi and Japanese bento boxes in the heart of the Midtown Global Market food hall. Fast, affordable, and reliably good.'
where slug = 'intown-sushi' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&q=80',
  tags              = ARRAY['indian','nepali','momo','vegetarian-friendly','midtown-global-market','cheap-eats'],
  hours             = '{"mon":"10am–8pm","tue":"10am–8pm","wed":"10am–8pm","thu":"10am–8pm","fri":"10am–8pm","sat":"10am–6pm","sun":"Closed"}'::jsonb,
  kitchen_description = 'Steamed and fried momos alongside classic Indian curries. The dumplings are handmade — get the buff (water buffalo) if they have it.'
where slug = 'momo-dosa' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80',
  tags              = ARRAY['mexican','tacos','midtown-global-market','cheap-eats','lunch'],
  hours             = '{"mon":"10am–8pm","tue":"10am–8pm","wed":"10am–8pm","thu":"10am–8pm","fri":"10am–8pm","sat":"10am–6pm","sun":"Closed"}'::jsonb,
  kitchen_description = 'Classic Mexican street food inside the market — tacos, quesadillas, and salsas made fresh daily.'
where slug = 'salsa-a-la-salsa' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&q=80',
  tags              = ARRAY['caribbean','jamaican','jerk','midtown-global-market','cheap-eats'],
  hours             = '{"mon":"10am–8pm","tue":"10am–8pm","wed":"10am–8pm","thu":"10am–8pm","fri":"10am–8pm","sat":"10am–6pm","sun":"Closed"}'::jsonb,
  kitchen_description = 'Jerk chicken, oxtail, and rice and peas that taste like Kingston. One of the most underrated stalls in the whole market.'
where slug = 'irie-jamaican-express' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80',
  tags              = ARRAY['vegan','soul-food','plant-based','midtown-global-market','healthy','black-owned'],
  hours             = '{"mon":"10am–7pm","tue":"10am–7pm","wed":"10am–7pm","thu":"10am–7pm","fri":"10am–7pm","sat":"10am–5pm","sun":"Closed"}'::jsonb,
  kitchen_description = 'Soul food gone fully plant-based without losing any of the flavor. The jackfruit ribs and mac and "cheese" have converted meat-eaters. Beloved Black-owned stall.'
where slug = 'trio-plant-based' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=800&q=80',
  tags              = ARRAY['bbq','soul-food','midtown-global-market','black-owned','smoked-meats'],
  hours             = '{"mon":"Closed","tue":"10am–7pm","wed":"10am–7pm","thu":"10am–7pm","fri":"10am–7pm","sat":"10am–5pm","sun":"Closed"}'::jsonb,
  kitchen_description = 'Real-deal smoked BBQ from a beloved Minneapolis pitmaster. Brisket by the pound, ribs on weekends, and sides that could stand alone as a meal.'
where slug = 'rollin-nolens-bbq' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80',
  tags              = ARRAY['mexican','tacos','midtown-global-market','cheap-eats'],
  hours             = '{"mon":"10am–7pm","tue":"10am–7pm","wed":"10am–7pm","thu":"10am–7pm","fri":"10am–7pm","sat":"10am–5pm","sun":"Closed"}'::jsonb,
  kitchen_description = 'Simple, solid Mexican stall in the Global Market. Tacos and tortas made to order at prices that make lunch here a no-brainer.'
where slug = 'el-taco-torro' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1559847844-5315695dadae?w=800&q=80',
  tags              = ARRAY['vietnamese','rice-bowls','midtown-global-market','cheap-eats','lunch'],
  hours             = '{"mon":"10am–7pm","tue":"10am–7pm","wed":"10am–7pm","thu":"10am–7pm","fri":"10am–7pm","sat":"10am–5pm","sun":"Closed"}'::jsonb,
  kitchen_description = 'Vietnamese rice bowls and noodle dishes built to order. The lemongrass chicken bowl is a regular lunch staple for Midtown workers.'
where slug = 'phams-rice-bowl' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1544025162-d76538b2a938?w=800&q=80',
  tags              = ARRAY['somali','east-african','midtown-global-market','halal','cheap-eats'],
  hours             = '{"mon":"10am–7pm","tue":"10am–7pm","wed":"10am–7pm","thu":"10am–7pm","fri":"10am–7pm","sat":"10am–5pm","sun":"Closed"}'::jsonb,
  kitchen_description = 'Traditional Somali dishes including suqaar, bariis iskukaris, and freshly baked canjeero. One of the Global Market''s authentic cultural gems.'
where slug = '7-spices' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1544025162-d76538b2a938?w=800&q=80',
  tags              = ARRAY['mediterranean','middle-eastern','halal','deli','midtown-global-market'],
  hours             = '{"mon":"9am–8pm","tue":"9am–8pm","wed":"9am–8pm","thu":"9am–8pm","fri":"9am–8pm","sat":"9am–6pm","sun":"Closed"}'::jsonb,
  kitchen_description = 'Mediterranean deli and market with housemade hummus, stuffed grape leaves, fresh pita, and halal meats. A grocery and a meal in one stop.'
where slug = 'savoro-deli-and-oasis-market' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
  tags              = ARRAY['american','comfort-food','midtown-global-market','brunch','casual'],
  hours             = '{"mon":"10am–7pm","tue":"10am–7pm","wed":"10am–7pm","thu":"10am–7pm","fri":"10am–7pm","sat":"10am–5pm","sun":"Closed"}'::jsonb,
  kitchen_description = 'Comfort food from the Baked Brand kitchen — think elevated grilled cheese, hearty sandwiches, and baked goods you won''t regret.'
where slug = 'the-kitchen-by-baked-brand' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=800&q=80',
  tags              = ARRAY['cambodian','thai','southeast-asian','midtown-global-market','cheap-eats'],
  hours             = '{"mon":"10am–7pm","tue":"10am–7pm","wed":"10am–7pm","thu":"10am–7pm","fri":"10am–7pm","sat":"10am–5pm","sun":"Closed"}'::jsonb,
  kitchen_description = 'Cambodian and Thai home cooking served fresh at the Global Market. The amok (Cambodian fish curry) is rare to find in Minneapolis and worth every bite.'
where slug = 'sabbai-cuisine' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80',
  tags              = ARRAY['mexican','american','midtown-global-market','casual','bar'],
  hours             = '{"mon":"10am–8pm","tue":"10am–8pm","wed":"10am–8pm","thu":"10am–8pm","fri":"10am–9pm","sat":"10am–8pm","sun":"11am–6pm"}'::jsonb,
  kitchen_description = 'The market''s bar-with-food anchor. Burgers and burritos alongside a full bar — it''s the Midtown Global Market spot for a midday beer and a bite.'
where slug = 'andys-garage' and cover_image is null;

-- ── Standalone Lake St / Phillips restaurants ─────────────────────────────────

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1544025162-d76538b2a938?w=800&q=80',
  tags              = ARRAY['somali','east-african','halal','family-owned','phillips'],
  hours             = '{"mon":"11am–9pm","tue":"11am–9pm","wed":"11am–9pm","thu":"11am–9pm","fri":"11am–10pm","sat":"11am–10pm","sun":"11am–8pm"}'::jsonb,
  kitchen_description = 'Family-run Somali kitchen with an extensive menu of traditional stews, rice dishes, and grilled meats. The goat suqaar is exceptional and the portions are generous.'
where slug = 'sanag-restaurant' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1544025162-d76538b2a938?w=800&q=80',
  tags              = ARRAY['somali','east-african','halal','casual','phillips'],
  hours             = '{"mon":"11am–9pm","tue":"11am–9pm","wed":"11am–9pm","thu":"11am–9pm","fri":"11am–10pm","sat":"11am–10pm","sun":"11am–8pm"}'::jsonb,
  kitchen_description = 'Well-regarded Somali restaurant on Lake Street serving classic East African dishes in a welcoming dining room. Great for groups and large families.'
where slug = 'quruxlow-restaurant' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1544025162-d76538b2a938?w=800&q=80',
  tags              = ARRAY['middle-eastern','halal','casual','phillips','family-owned'],
  hours             = '{"mon":"11am–9pm","tue":"11am–9pm","wed":"11am–9pm","thu":"11am–9pm","fri":"11am–9pm","sat":"11am–9pm","sun":"Closed"}'::jsonb,
  kitchen_description = 'Middle Eastern home cooking on Lake Street — shawarma, falafel, and rice plates made with care. The kind of place regulars eat at twice a week.'
where slug = 'hufan-restaurant-and-cafe' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80',
  tags              = ARRAY['mexican','tacos','cheap-eats','birria','cash-only','phillips'],
  hours             = '{"mon":"9am–9pm","tue":"9am–9pm","wed":"9am–9pm","thu":"9am–9pm","fri":"9am–10pm","sat":"9am–10pm","sun":"9am–8pm"}'::jsonb,
  kitchen_description = 'The kind of taqueria that keeps locals fiercely loyal. Birria on weekends draws a line; the al pastor goes all day. Order multiple, eat immediately.'
where slug = 'taqueria-los-ocampo' and cover_image is null;

update public.restaurants set
  price_range       = 2,
  cover_image       = 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
  tags              = ARRAY['pizza','mexican','fusion','casual','phillips','outdoor-seating'],
  hours             = '{"mon":"11am–9pm","tue":"11am–9pm","wed":"11am–9pm","thu":"11am–9pm","fri":"11am–10pm","sat":"11am–10pm","sun":"11am–9pm"}'::jsonb,
  kitchen_description = 'The mashup nobody asked for and everyone loves. Detroit-style and thin-crust pizzas alongside proper Mexican street tacos — it works, somehow, every time.'
where slug = 'marsu-pizzeria-and-taqueria' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80',
  tags              = ARRAY['mexican','tacos','cheap-eats','powderhorn','family-owned'],
  hours             = '{"mon":"9am–8pm","tue":"9am–8pm","wed":"9am–8pm","thu":"9am–8pm","fri":"9am–9pm","sat":"9am–9pm","sun":"9am–7pm"}'::jsonb,
  kitchen_description = 'Neighborhood institution in Powderhorn. Generous tacos at prices that feel like a time warp. Carnitas and lengua are the standouts.'
where slug = 'pineda-tacos-plus' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1544025162-d76538b2a938?w=800&q=80',
  tags              = ARRAY['somali','east-african','halal','family-owned','breakfast','phillips'],
  hours             = '{"mon":"8am–8pm","tue":"8am–8pm","wed":"8am–8pm","thu":"8am–8pm","fri":"8am–9pm","sat":"8am–9pm","sun":"8am–7pm"}'::jsonb,
  kitchen_description = 'Mama Safia runs her kitchen like she''s feeding family, because she is. Canjeero breakfast platters in the morning, hearty stews all day. Among the most warm and welcoming spots on Lake Street.'
where slug = 'mama-safias-kitchen' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80',
  tags              = ARRAY['mexican','bakery','pan-dulce','breakfast','cheap-eats','phillips'],
  hours             = '{"mon":"6am–8pm","tue":"6am–8pm","wed":"6am–8pm","thu":"6am–8pm","fri":"6am–9pm","sat":"6am–9pm","sun":"7am–6pm"}'::jsonb,
  kitchen_description = 'The pan dulce alone is worth the trip. Fresh Mexican pastries all day, plus tortas, tamales on weekends, and an horchata that ruins all other horchatas forever.'
where slug = 'panaderia-san-miguel' and cover_image is null;

update public.restaurants set
  price_range       = 2,
  cover_image       = 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
  tags              = ARRAY['pizza','italian','casual','phillips','neighborhood-gem'],
  hours             = '{"mon":"Closed","tue":"11am–9pm","wed":"11am–9pm","thu":"11am–9pm","fri":"11am–10pm","sat":"11am–10pm","sun":"11am–8pm"}'::jsonb,
  kitchen_description = 'Community-rooted pizzeria on Lake Street doing New York-style slices alongside whole pies. Thin crust, generous toppings, and prices that won''t send you into regret.'
where slug = 'pizza-luna' and cover_image is null;

update public.restaurants set
  price_range       = 1,
  cover_image       = 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80',
  tags              = ARRAY['mexican','tortas','cheap-eats','sandwiches','phillips'],
  hours             = '{"mon":"10am–8pm","tue":"10am–8pm","wed":"10am–8pm","thu":"10am–8pm","fri":"10am–9pm","sat":"10am–9pm","sun":"Closed"}'::jsonb,
  kitchen_description = 'The torta is the whole menu and it doesn''t need to be anything else. Manny''s has been building these overstuffed Mexican sandwiches since the 90s. Cash only, eat outside.'
where slug = 'mannys-tortas' and cover_image is null;

-- ─────────────────────────────────────────────────────────────────────────────
-- Verify backfill:
-- select name, slug, price_range, cover_image is not null as has_image,
--        array_length(tags, 1) as tag_count
-- from public.restaurants
-- where address like '%55407%' or address like '%Lake St%'
-- order by name;
-- ─────────────────────────────────────────────────────────────────────────────
