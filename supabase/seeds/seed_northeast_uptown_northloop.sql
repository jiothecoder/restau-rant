-- ─────────────────────────────────────────────────────────────────────────────
-- Seed: Northeast Minneapolis, Uptown / Lyn-Lake, North Loop / Warehouse District
-- 24 restaurants. Run in Supabase → SQL Editor → New Query.
-- Safe to re-run: rows whose slug already exists are skipped.
-- ─────────────────────────────────────────────────────────────────────────────

insert into public.restaurants
  (name, slug, cuisine, neighborhood, city, state, address, phone, website,
   price_range, cover_image, tags, hours, kitchen_description)
values

-- ── Northeast Minneapolis ──────────────────────────────────────────────────

(
  'Hai Hai', 'hai-hai',
  'Southeast Asian', 'Northeast', 'Minneapolis', 'MN',
  '2121 University Ave NE, Minneapolis, MN 55418',
  '(612) 405-3038', 'https://haihaimpls.com',
  2,
  'https://images.unsplash.com/photo-1559847844-5315695dadae?w=800&q=80',
  ARRAY['southeast-asian','vietnamese','outdoor-seating','date-night','cocktails'],
  '{"mon":"Closed","tue":"4pm–10pm","wed":"4pm–10pm","thu":"4pm–10pm","fri":"4pm–11pm","sat":"11am–11pm","sun":"11am–9pm"}'::jsonb,
  'Christina Nguyen''s vibrant ode to Southeast Asian street food — think bánh mì, noodle bowls, and tropical cocktails in a lush, plant-filled space that feels like a Hanoi alley crossed with a Minneapolis summer.'
),

(
  'Brasa Premium Rotisserie', 'brasa-premium-rotisserie-ne',
  'Caribbean / Southern', 'Northeast', 'Minneapolis', 'MN',
  '600 E Hennepin Ave, Minneapolis, MN 55414',
  '(612) 379-3030', 'https://brasa.us',
  2,
  'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&q=80',
  ARRAY['caribbean','southern','rotisserie','casual','family-friendly','gluten-free-options'],
  '{"mon":"11am–9pm","tue":"11am–9pm","wed":"11am–9pm","thu":"11am–9pm","fri":"11am–10pm","sat":"11am–10pm","sun":"11am–9pm"}'::jsonb,
  'Alex Roberts'' counter-service gem built on slow-roasted meats and Caribbean-Southern sides. The pulled pork and coconut yams have been a Northeast staple for 15+ years.'
),

(
  'El Norteño', 'el-norteno',
  'Mexican', 'Northeast', 'Minneapolis', 'MN',
  '1517 NE Central Ave, Minneapolis, MN 55413',
  '(612) 789-3285', null,
  1,
  'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80',
  ARRAY['mexican','tacos','cheap-eats','cash-only','neighborhood-gem'],
  '{"mon":"8am–9pm","tue":"8am–9pm","wed":"8am–9pm","thu":"8am–9pm","fri":"8am–10pm","sat":"8am–10pm","sun":"8am–8pm"}'::jsonb,
  'No-frills taqueria on Central Ave doing the real thing: hand-pressed tortillas, birria on weekends, and al pastor that packs out the counter by noon. Cash is king.'
),

(
  'Young Joni', 'young-joni',
  'Pizza / American', 'Northeast', 'Minneapolis', 'MN',
  '165 13th Ave NE, Minneapolis, MN 55413',
  '(612) 345-5719', 'https://youngjoni.com',
  2,
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
  ARRAY['pizza','wood-fired','cocktails','date-night','late-night','outdoor-seating'],
  '{"mon":"Closed","tue":"4:30pm–10pm","wed":"4:30pm–10pm","thu":"4:30pm–10pm","fri":"4:30pm–11pm","sat":"4:30pm–11pm","sun":"4:30pm–9pm"}'::jsonb,
  'Ann Kim''s wood-fired temple earns its James Beard nominations one char-blistered pie at a time. The Korean BBQ pizza is divisive in the best possible way.'
),

(
  'Chimborazo', 'chimborazo',
  'Ecuadorian', 'Northeast', 'Minneapolis', 'MN',
  '2851 Central Ave NE, Minneapolis, MN 55418',
  '(612) 788-1328', null,
  1,
  'https://images.unsplash.com/photo-1544025162-d76538b2a938?w=800&q=80',
  ARRAY['ecuadorian','latin-american','cheap-eats','neighborhood-gem','family-owned'],
  '{"mon":"Closed","tue":"11am–8pm","wed":"11am–8pm","thu":"11am–8pm","fri":"11am–9pm","sat":"11am–9pm","sun":"11am–7pm"}'::jsonb,
  'Hole-in-the-wall Ecuadorian kitchen that''s been feeding Northeast for decades. Seco de pollo and llapingachos are the move; bring cash and patience because the portions are enormous.'
),

(
  'Dangerous Man Brewing Co.', 'dangerous-man-brewing',
  'American / Pub', 'Northeast', 'Minneapolis', 'MN',
  '1300 2nd St NE, Minneapolis, MN 55413',
  '(612) 236-4087', 'https://dangerousmanbrewing.com',
  2,
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
  ARRAY['brewery','pub-food','outdoor-seating','casual','late-night','happy-hour'],
  '{"mon":"Closed","tue":"3pm–10pm","wed":"3pm–10pm","thu":"3pm–10pm","fri":"3pm–11pm","sat":"12pm–11pm","sun":"12pm–9pm"}'::jsonb,
  'Northeast''s original craft brewery taproom, now with a solid food program to match. Pretzels, burgers, and rotating seasonal beers in a no-pretense warehouse space.'
),

(
  'Kramarczuk''s Sausage Co.', 'kramarczuks-sausage-co',
  'Eastern European / Deli', 'Northeast', 'Minneapolis', 'MN',
  '215 E Hennepin Ave, Minneapolis, MN 55414',
  '(612) 379-3018', 'https://kramarczuks.com',
  1,
  'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=800&q=80',
  ARRAY['eastern-european','deli','sausage','historic','lunch','cheap-eats'],
  '{"mon":"8am–6pm","tue":"8am–6pm","wed":"8am–6pm","thu":"8am–6pm","fri":"8am–7pm","sat":"8am–6pm","sun":"Closed"}'::jsonb,
  'Open since 1954, this Ukrainian deli is Northeast''s soul food. House-smoked kielbasa, borscht, and pierogi from recipes that crossed the Atlantic unchanged.'
),

(
  'Stray Dog', 'stray-dog-ne',
  'American / Bar', 'Northeast', 'Minneapolis', 'MN',
  '2581 7th St NE, Minneapolis, MN 55418',
  '(612) 886-5545', null,
  1,
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
  ARRAY['bar','burgers','cheap-eats','late-night','neighborhood-gem'],
  '{"mon":"11am–2am","tue":"11am–2am","wed":"11am–2am","thu":"11am–2am","fri":"11am–2am","sat":"11am–2am","sun":"11am–2am"}'::jsonb,
  'Dive bar burger joint where the patties are hand-formed, the buns are toasted, and nobody cares what you''re wearing. Opens late, prices stay honest.'
),

-- ── Uptown / Lyn-Lake ─────────────────────────────────────────────────────

(
  'Burch Steak & Pizza Bar', 'burch-steak-and-pizza-bar',
  'Steakhouse / Italian', 'Uptown', 'Minneapolis', 'MN',
  '1933 Colfax Ave S, Minneapolis, 55403',
  '(612) 843-6300', 'https://burchrestaurant.com',
  3,
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
  ARRAY['steakhouse','pizza','date-night','cocktails','upscale','wood-fired'],
  '{"mon":"Closed","tue":"5pm–10pm","wed":"5pm–10pm","thu":"5pm–10pm","fri":"5pm–11pm","sat":"5pm–11pm","sun":"5pm–9pm"}'::jsonb,
  'Isaac Becker''s dual-threat: proper dry-aged steaks downstairs, blistered Neapolitan pizzas upstairs. The two menus make zero sense together and somehow it works perfectly.'
),

(
  'Namaste Café', 'namaste-cafe-uptown',
  'Indian / Nepali', 'Uptown', 'Minneapolis', 'MN',
  '1955 W Lake St, Minneapolis, MN 55408',
  '(612) 823-1255', 'https://namastecafeuptown.com',
  1,
  'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&q=80',
  ARRAY['indian','nepali','vegetarian-friendly','cheap-eats','lunch','family-owned'],
  '{"mon":"11am–9:30pm","tue":"11am–9:30pm","wed":"11am–9:30pm","thu":"11am–9:30pm","fri":"11am–10pm","sat":"11am–10pm","sun":"11am–9pm"}'::jsonb,
  'The momo dumplings alone justify the trip. Family-run Nepali-Indian kitchen that''s been feeding Uptown on a student budget since 2003. The thali is a full meal for under $15.'
),

(
  'Harriet Brewing', 'harriet-brewing',
  'American / Pub', 'Lyndale', 'Minneapolis', 'MN',
  '3036 Minnehaha Ave, Minneapolis, MN 55406',
  '(612) 243-3738', 'https://harrietbrewing.com',
  2,
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
  ARRAY['brewery','casual','outdoor-seating','happy-hour','late-night'],
  '{"mon":"Closed","tue":"4pm–10pm","wed":"4pm–10pm","thu":"4pm–10pm","fri":"3pm–11pm","sat":"12pm–11pm","sun":"12pm–8pm"}'::jsonb,
  'Award-winning small-batch brewery with a rotating tap list that skews adventurous. Food trucks park outside on weekends; inside is all warm wood and stacked kegs.'
),

(
  'Smack Shack', 'smack-shack',
  'Seafood / American', 'Uptown', 'Minneapolis', 'MN',
  '1414 W Lake St, Minneapolis, MN 55408',
  '(612) 354-2447', 'https://smack-shack.com',
  3,
  'https://images.unsplash.com/photo-1559847844-5315695dadae?w=800&q=80',
  ARRAY['seafood','lobster','outdoor-seating','date-night','late-night','cocktails'],
  '{"mon":"Closed","tue":"4pm–10pm","wed":"4pm–10pm","thu":"4pm–10pm","fri":"11:30am–11pm","sat":"11:30am–11pm","sun":"11:30am–9pm"}'::jsonb,
  'Landlocked Minneapolis''s best answer to a coastal seafood shack. The 1.5 lb lobster roll with drawn butter is an event. Lively bar scene keeps it packed on weekends.'
),

(
  'Rinata', 'rinata-uptown',
  'Italian', 'Uptown', 'Minneapolis', 'MN',
  '2301 W 50th St, Minneapolis, MN 55410',
  '(612) 353-4635', 'https://rinatampls.com',
  3,
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
  ARRAY['italian','pasta','date-night','wine-bar','upscale','romantic'],
  '{"mon":"Closed","tue":"5pm–9pm","wed":"5pm–9pm","thu":"5pm–9pm","fri":"5pm–10pm","sat":"5pm–10pm","sun":"5pm–9pm"}'::jsonb,
  'Intimate Italian focused on handmade pasta and a deep Italian wine list. Neighborhood staple that''s been quietly excellent without chasing trends for a decade.'
),

(
  'Blackbird Cafe', 'blackbird-cafe-uptown',
  'American / Brunch', 'Uptown', 'Minneapolis', 'MN',
  '3800 Nicollet Ave, Minneapolis, MN 55409',
  '(612) 823-4790', 'https://blackbirdmpls.com',
  2,
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
  ARRAY['brunch','american','vegetarian-friendly','casual','neighborhood-gem','outdoor-seating'],
  '{"mon":"8am–3pm","tue":"8am–3pm","wed":"8am–3pm","thu":"8am–3pm","fri":"8am–9pm","sat":"8am–9pm","sun":"8am–3pm"}'::jsonb,
  'The neighborhood cafe that earns loyalty. Excellent eggs benny, house-made granola, strong pour-over. Weekend brunch lines form for a reason — go early or go on a weekday.'
),

-- ── North Loop / Warehouse District ─────────────────────────────────────────

(
  'Bar La Grassa', 'bar-la-grassa',
  'Italian', 'North Loop', 'Minneapolis', 'MN',
  '800 N Washington Ave, Minneapolis, MN 55401',
  '(612) 333-3837', 'https://barlagrassa.com',
  3,
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
  ARRAY['italian','pasta','cocktails','date-night','upscale','north-loop'],
  '{"mon":"Closed","tue":"5pm–10pm","wed":"5pm–10pm","thu":"5pm–10pm","fri":"5pm–11pm","sat":"5pm–11pm","sun":"5pm–9pm"}'::jsonb,
  'Isaac Becker''s other masterpiece — rich, indulgent Italian where every dish runs through brown butter and house-cured something. The lobster bruschetta is the dish that launched a thousand Instagram posts.'
),

(
  'The Bachelor Farmer', 'the-bachelor-farmer',
  'New American / Nordic', 'North Loop', 'Minneapolis', 'MN',
  '50 N 2nd Ave, Minneapolis, MN 55401',
  '(612) 206-3920', 'https://thebachelorfarmer.com',
  3,
  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80',
  ARRAY['new-american','nordic','farm-to-table','date-night','upscale','seasonal'],
  '{"mon":"Closed","tue":"5pm–9pm","wed":"5pm–9pm","thu":"5pm–9pm","fri":"5pm–10pm","sat":"5pm–10pm","sun":"Closed"}'::jsonb,
  'Scandinavian-inflected farm-to-table that helped put Minneapolis''s food scene on the national map. Tight seasonal menu, converted warehouse space, and a sister cocktail bar next door.'
),

(
  'Spoon and Stable', 'spoon-and-stable',
  'New American', 'North Loop', 'Minneapolis', 'MN',
  '211 N 1st St, Minneapolis, MN 55401',
  '(612) 224-9850', 'https://spoonandstable.com',
  4,
  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80',
  ARRAY['new-american','fine-dining','james-beard','date-night','special-occasion','cocktails'],
  '{"mon":"Closed","tue":"5pm–9:30pm","wed":"5pm–9:30pm","thu":"5pm–9:30pm","fri":"5pm–10:30pm","sat":"5pm–10:30pm","sun":"Closed"}'::jsonb,
  'Gavin Kaysen''s James Beard Award-winning flagship in a stunning converted stable. The tasting menu is Minneapolis''s best answer to a Michelin-starred experience. Reserve weeks ahead.'
),

(
  'Zen Box Izakaya', 'zen-box-izakaya',
  'Japanese', 'North Loop', 'Minneapolis', 'MN',
  '602 Washington Ave N, Minneapolis, MN 55401',
  '(612) 332-3936', 'https://zenboxizakaya.com',
  2,
  'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800&q=80',
  ARRAY['japanese','izakaya','ramen','cocktails','late-night','date-night'],
  '{"mon":"Closed","tue":"5pm–10pm","wed":"5pm–10pm","thu":"5pm–10pm","fri":"5pm–11pm","sat":"5pm–11pm","sun":"5pm–9pm"}'::jsonb,
  'The ramen is the draw — tonkotsu that''s been simmering since morning — but the izakaya plates and Japanese whisky list are what keep regulars coming back long after the bowl is empty.'
),

(
  'Tanpopo Noodle Shop', 'tanpopo-noodle-shop',
  'Japanese', 'North Loop', 'Minneapolis', 'MN',
  '310 1st Ave N, Minneapolis, MN 55401',
  '(612) 333-3360', 'https://tanpoponoodleshop.com',
  2,
  'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800&q=80',
  ARRAY['japanese','ramen','soba','lunch','casual','vegetarian-friendly'],
  '{"mon":"11am–9pm","tue":"11am–9pm","wed":"11am–9pm","thu":"11am–9pm","fri":"11am–9pm","sat":"11am–9pm","sun":"Closed"}'::jsonb,
  'Simple, focused Japanese noodle shop doing ramen and soba the right way — clean broths, hand-cut noodles, restrained garnish. The miso ramen is a cold-weather necessity.'
),

(
  'Butcher & the Boar', 'butcher-and-the-boar',
  'American / Steakhouse', 'North Loop', 'Minneapolis', 'MN',
  '1121 Hennepin Ave, Minneapolis, MN 55403',
  '(612) 238-8888', 'https://butcherandtheboar.com',
  3,
  'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=800&q=80',
  ARRAY['steakhouse','bbq','whiskey','outdoor-seating','date-night','late-night'],
  '{"mon":"Closed","tue":"4pm–10pm","wed":"4pm–10pm","thu":"4pm–10pm","fri":"4pm–11pm","sat":"11:30am–11pm","sun":"11:30am–9pm"}'::jsonb,
  'Meat-forward American brasserie with one of the best whiskey lists in the state and a covered outdoor patio that hosts year-round. The house sausages and smoked meats are made in-house daily.'
),

(
  'Borough', 'borough-north-loop',
  'New American', 'North Loop', 'Minneapolis', 'MN',
  '730 N Washington Ave, Minneapolis, MN 55401',
  '(612) 354-3135', 'https://boroughmpls.com',
  3,
  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80',
  ARRAY['new-american','brunch','cocktails','date-night','outdoor-seating','seasonal'],
  '{"mon":"Closed","tue":"5pm–10pm","wed":"5pm–10pm","thu":"5pm–10pm","fri":"5pm–11pm","sat":"10am–11pm","sun":"10am–3pm"}'::jsonb,
  'Corner anchor of the North Loop with a killer weekend brunch and an equally sharp dinner program. The rotating cocktail menu is inventive without being annoying about it.'
),

(
  'Manny''s Steakhouse', 'mannys-steakhouse-downtown',
  'Steakhouse', 'Downtown', 'Minneapolis', 'MN',
  '825 Marquette Ave, Minneapolis, MN 55402',
  '(612) 339-9900', 'https://mannyssteakhouse.com',
  4,
  'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=800&q=80',
  ARRAY['steakhouse','fine-dining','special-occasion','historic','business-dining','downtown'],
  '{"mon":"11am–10pm","tue":"11am–10pm","wed":"11am–10pm","thu":"11am–10pm","fri":"11am–11pm","sat":"5pm–11pm","sun":"Closed"}'::jsonb,
  'The city''s power-lunch institution since 1988. Tableside service, dry-aged prime cuts, and portions that justify the tab. Where deals get done and anniversaries get celebrated.'
),

(
  'Hell''s Kitchen', 'hells-kitchen-downtown',
  'American / Brunch', 'Downtown', 'Minneapolis', 'MN',
  '80 S 9th St, Minneapolis, MN 55402',
  '(612) 332-4700', 'https://hellskitcheninc.com',
  2,
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
  ARRAY['brunch','american','breakfast','downtown','casual','late-night'],
  '{"mon":"7am–10pm","tue":"7am–10pm","wed":"7am–10pm","thu":"7am–10pm","fri":"7am–11pm","sat":"8am–11pm","sun":"8am–10pm"}'::jsonb,
  'Underground downtown staple serving breakfast all day. Famous for the mahogany-smoked bacon and the lemon-ricotta hotcakes. The bloody mary bar on weekends is a full-contact sport.'
)

on conflict (slug) do nothing;

-- ─────────────────────────────────────────────────────────────────────────────
-- Verify:
-- select name, neighborhood, cuisine, price_range from public.restaurants
-- where neighborhood in ('Northeast','Uptown','North Loop','Lyndale','Downtown')
-- order by neighborhood, name;
-- ─────────────────────────────────────────────────────────────────────────────
