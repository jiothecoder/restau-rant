// Vercel Edge Middleware — injects dynamic OG tags for restaurant pages
// so bots and link-unfurlers (Facebook, Slack, iMessage, etc.) see the
// correct title, description, and cover photo without executing JavaScript.

export const config = {
  matcher: '/restaurant/:slug*',
}

function escHtml(str = '') {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export default async function middleware(req) {
  const url  = new URL(req.url)
  const slug = url.pathname.split('/restaurant/')[1]?.split('/')[0]
  if (!slug) return

  const supabaseUrl = process.env.VITE_SUPABASE_URL
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY

  // Fetch restaurant + static HTML shell in parallel
  const [rows, htmlRes] = await Promise.all([
    fetch(
      `${supabaseUrl}/rest/v1/restaurants?slug=eq.${encodeURIComponent(slug)}&select=name,cover_image,cuisine,neighborhood,kitchen_description&limit=1`,
      { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, Accept: 'application/json' } }
    ).then(r => r.ok ? r.json() : []).catch(() => []),
    fetch(`${url.origin}/index.html`),
  ])

  const restaurant = rows[0] ?? null

  // No restaurant found — let the SPA handle the 404
  if (!restaurant || !htmlRes.ok) return

  const title = [
    restaurant.name,
    [restaurant.cuisine, restaurant.neighborhood ? `in ${restaurant.neighborhood}` : null, 'Minneapolis'].filter(Boolean).join(' '),
    'Restau-RANT',
  ].join(' — ')

  const raw = restaurant.kitchen_description || ''
  const description = raw
    ? `${raw.slice(0, 155).trimEnd()}${raw.length > 155 ? '…' : ''} Read honest reviews on Restau-RANT.`
    : `${restaurant.name} is a ${restaurant.cuisine} restaurant in ${restaurant.neighborhood || 'Minneapolis'}. Read honest reviews on Restau-RANT.`

  const image = restaurant.cover_image || `${url.origin}/og-image.svg`

  const inject = `
    <title>${escHtml(title)}</title>
    <meta name="description" content="${escHtml(description)}" />
    <meta property="og:title" content="${escHtml(title)}" />
    <meta property="og:description" content="${escHtml(description)}" />
    <meta property="og:image" content="${escHtml(image)}" />
    <meta property="og:url" content="${escHtml(url.href)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escHtml(title)}" />
    <meta name="twitter:description" content="${escHtml(description)}" />
    <meta name="twitter:image" content="${escHtml(image)}" />`.trim()

  // Strip existing title + OG tags from the shell, inject fresh ones
  let html = await htmlRes.text()
  html = html
    .replace(/<title>[^<]*<\/title>/gi, '')
    .replace(/<meta\s+name="description"[^>]*>/gi, '')
    .replace(/<meta\s+property="og:[^"]*"[^>]*>/gi, '')
    .replace(/<meta\s+name="twitter:[^"]*"[^>]*>/gi, '')
    .replace('</head>', `${inject}\n  </head>`)

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type':  'text/html; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
    },
  })
}
