-- Cuisine-matched random cover photos for ALL unclaimed restaurants NOT covered by
-- randomize_cover_images.sql (i.e. ones added before/outside the seed files).
-- Photo IDs come from live Unsplash search pages (free for commercial use).
-- Re-running reshuffles them. Claimed listings are untouched.

with pools(k, urls) as (values
  ('mexican', array['https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?w=800&q=80','https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80','https://images.unsplash.com/photo-1613514785940-daed07799d9b?w=800&q=80','https://images.unsplash.com/photo-1545093149-618ce3bcf49d?w=800&q=80','https://images.unsplash.com/photo-1683062332605-4e1209d75346?w=800&q=80','https://images.unsplash.com/photo-1760322328049-91bb196d41d9?w=800&q=80','https://images.unsplash.com/photo-1768716575089-7ba787da9afb?w=800&q=80']),
  ('japanese', array['https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800&q=80','https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&q=80','https://images.unsplash.com/photo-1553621042-f6e147245754?w=800&q=80','https://images.unsplash.com/photo-1563612116625-3012372fccce?w=800&q=80','https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=800&q=80','https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=800&q=80','https://images.unsplash.com/photo-1770164520620-a5612325635b?w=800&q=80']),
  ('meat', array['https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80','https://images.unsplash.com/photo-1508615263227-c5d58c1e5821?w=800&q=80','https://images.unsplash.com/photo-1614119068601-483274e9dcb7?w=800&q=80','https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=800&q=80','https://images.unsplash.com/photo-1558030089-02acba3c214e?w=800&q=80','https://images.unsplash.com/photo-1588168333986-5078d3ae3976?w=800&q=80','https://images.unsplash.com/photo-1600891964092-4316c288032e?w=800&q=80','https://images.unsplash.com/photo-1546964124-0cce460f38ef?w=800&q=80','https://images.unsplash.com/photo-1565299715199-866c917206bb?w=800&q=80','https://images.unsplash.com/photo-1723893905879-0e309c2a8e06?w=800&q=80','https://images.unsplash.com/photo-1761138785048-9dae4abb0a0c?w=800&q=80']),
  ('italian', array['https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&q=80','https://images.unsplash.com/photo-1611270629569-8b357cb88da9?w=800&q=80','https://images.unsplash.com/photo-1556761223-4c4282c73f77?w=800&q=80','https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=800&q=80','https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=800&q=80','https://images.unsplash.com/photo-1600803907087-f56d462fd26b?w=800&q=80','https://images.unsplash.com/photo-1551892374-ecf8754cf8b0?w=800&q=80','https://images.unsplash.com/photo-1608219992759-8d74ed8d76eb?w=800&q=80','https://images.unsplash.com/photo-1764705309243-c47cbc9792e4?w=800&q=80','https://images.unsplash.com/photo-1767065604217-7522256a3ff7?w=800&q=80','https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80']),
  ('curry', array['https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&q=80','https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&q=80','https://images.unsplash.com/photo-1767114915989-c6ab3c8fc42e?w=800&q=80','https://images.unsplash.com/photo-1596797038530-2c107229654b?w=800&q=80','https://images.unsplash.com/photo-1567529854338-fc097b962123?w=800&q=80','https://images.unsplash.com/photo-1764304733301-3a9f335f0c67?w=800&q=80','https://images.unsplash.com/photo-1708782344490-9026aaa5eec7?w=800&q=80','https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80']),
  ('asian', array['https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80','https://images.unsplash.com/photo-1618449840665-9ed506d73a34?w=800&q=80','https://images.unsplash.com/photo-1627366422957-3efa9c6df0fc?w=800&q=80','https://images.unsplash.com/photo-1631452180539-96aca7d48617?w=800&q=80']),
  ('brunch', array['https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?w=800&q=80','https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=800&q=80','https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800&q=80','https://images.unsplash.com/photo-1621523132966-19f711d565d1?w=800&q=80','https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=800&q=80','https://images.unsplash.com/photo-1759216279330-c5a83a0a1ebe?w=800&q=80']),
  ('pub', array['https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80','https://images.unsplash.com/photo-1502998070258-dc1338445ac2?w=800&q=80','https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=800&q=80','https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=800&q=80']),
  ('vegan', array['https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80','https://images.unsplash.com/photo-1623428187969-5da2dcea5ebf?w=800&q=80','https://images.unsplash.com/photo-1547496502-affa22d38842?w=800&q=80','https://images.unsplash.com/photo-1598449426314-8b02525e8733?w=800&q=80','https://images.unsplash.com/photo-1567575990843-105a1c70d76e?w=800&q=80','https://images.unsplash.com/photo-1623428187442-b633f414aedc?w=800&q=80']),
  ('fine', array['https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80','https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&q=80','https://images.unsplash.com/photo-1574484284002-952d92456975?w=800&q=80','https://images.unsplash.com/photo-1778855400007-37cbd89592ef?w=800&q=80','https://images.unsplash.com/photo-1784923000569-d258530c4f9b?w=800&q=80','https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=800&q=80'])
),
targets as (
  select r.id,
    case
      when lower(coalesce(r.cuisine,'') || ' ' || array_to_string(coalesce(r.tags,'{}'),' ')) ~ 'vegan|plant' then 'vegan'
      when lower(coalesce(r.cuisine,'') || ' ' || array_to_string(coalesce(r.tags,'{}'),' ')) ~ 'japan|sushi|ramen' then 'japanese'
      when lower(coalesce(r.cuisine,'') || ' ' || array_to_string(coalesce(r.tags,'{}'),' ')) ~ 'mexic|taco|latin' then 'mexican'
      when lower(coalesce(r.cuisine,'') || ' ' || array_to_string(coalesce(r.tags,'{}'),' ')) ~ 'steak|barbecue|bbq|deli|sausage|burger' then 'meat'
      when lower(coalesce(r.cuisine,'') || ' ' || array_to_string(coalesce(r.tags,'{}'),' ')) ~ 'ital|pizza|pasta' then 'italian'
      when lower(coalesce(r.cuisine,'') || ' ' || array_to_string(coalesce(r.tags,'{}'),' ')) ~ 'indian|nepal|somali|middle east|mediterr|halal|caribbean|ecuador|african|ethiop' then 'curry'
      when lower(coalesce(r.cuisine,'') || ' ' || array_to_string(coalesce(r.tags,'{}'),' ')) ~ 'asian|vietnam|thai|cambod|chinese|korean|hmong|laotian' then 'asian'
      when lower(coalesce(r.cuisine,'') || ' ' || array_to_string(coalesce(r.tags,'{}'),' ')) ~ 'brunch|bakery|cafe|coffee|breakfast|comfort' then 'brunch'
      when lower(coalesce(r.cuisine,'') || ' ' || array_to_string(coalesce(r.tags,'{}'),' ')) ~ 'pub|bar|american' then 'pub'
      else 'fine'
    end as k
  from public.restaurants r
  where r.claimed = false
    and r.slug not in ('sanag-restaurant','quruxlow-restaurant','hufan-restaurant-and-cafe','taqueria-los-ocampo','marsu-pizzeria-and-taqueria','pineda-tacos-plus','mama-safias-kitchen','panaderia-san-miguel','pizza-luna','mannys-tortas','intown-sushi','momo-dosa','salsa-a-la-salsa','irie-jamaican-express','the-kitchen-by-baked-brand','sabbai-cuisine','andys-garage','trio-plant-based','rollin-nolens-bbq','el-taco-torro','phams-rice-bowl','7-spices','savoro-deli-and-oasis-market','hai-hai','brasa-premium-rotisserie-ne','el-norteno','young-joni','chimborazo','dangerous-man-brewing','kramarczuks-sausage-co','stray-dog-ne','burch-steak-and-pizza-bar','namaste-cafe-uptown','harriet-brewing','smack-shack','rinata-uptown','blackbird-cafe-uptown','bar-la-grassa','the-bachelor-farmer','spoon-and-stable','zen-box-izakaya','tanpopo-noodle-shop','butcher-and-the-boar','borough-north-loop','mannys-steakhouse-downtown','hells-kitchen-downtown')
)
update public.restaurants r
set cover_image = p.urls[1 + floor(random() * array_length(p.urls, 1))::int]
from targets t join pools p on p.k = t.k
where r.id = t.id;

-- Check:
-- select name, cuisine, cover_image from public.restaurants where claimed = false order by name;
