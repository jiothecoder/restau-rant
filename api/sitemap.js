// Vercel serverless function — serves a live XML sitemap.
// Queries Supabase for all restaurant slugs so new listings appear automatically.

export default async function handler(req, res) {
  const supabaseUrl = process.env.VITE_SUPABASE_URL
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY
  const baseUrl     = 'https://restau-rant.com'

  // Fetch all restaurant slugs + last-modified date
  let restaurants = []
  try {
    const r = await fetch(
      `${supabaseUrl}/rest/v1/restaurants?select=slug,updated_at&slug=neq.restau-rant-test-kitchen&order=updated_at.desc`,
      {
        headers: {
          'apikey':        supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
          'Accept':        'application/json',
        },
      }
    )
    if (r.ok) restaurants = await r.json()
  } catch {
    // Fail gracefully — return sitemap without restaurant pages
  }

  const today = new Date().toISOString().split('T')[0]

  const staticPages = [
    { url: '/',               changefreq: 'daily',   priority: '1.0', lastmod: today },
    { url: '/for-foodies',   changefreq: 'monthly',  priority: '0.7', lastmod: today },
    { url: '/for-restaurants', changefreq: 'monthly', priority: '0.7', lastmod: today },
    { url: '/tiers',          changefreq: 'monthly', priority: '0.6', lastmod: today },
    { url: '/delete-account', changefreq: 'yearly',  priority: '0.2', lastmod: today },
    { url: '/support',        changefreq: 'monthly', priority: '0.4', lastmod: today },
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticPages.map(p => `  <url>
    <loc>${baseUrl}${p.url}</loc>
    <lastmod>${p.lastmod}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`).join('\n')}
${restaurants.map(r => `  <url>
    <loc>${baseUrl}/restaurant/${r.slug}</loc>
    <lastmod>${r.updated_at ? r.updated_at.split('T')[0] : today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`).join('\n')}
</urlset>`

  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400')
  res.status(200).send(xml)
}
