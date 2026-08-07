// Vercel serverless function — serves index.html with injected OG tags for
// restaurant pages, so bots (Facebook, Slack, iMessage, etc.) that don't
// execute JavaScript see the correct title, description, and cover photo.

function escHtml(str = '') {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export default async function handler(req, res) {
  const slug = req.query.slug

  if (!slug) {
    res.redirect(302, '/')
    return
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY

  // Derive the origin so this works in preview deployments too
  const proto  = req.headers['x-forwarded-proto'] || 'https'
  const host   = req.headers['x-forwarded-host']  || req.headers.host
  const origin = `${proto}://${host}`

  // Fetch restaurant data + static HTML shell in parallel
  const [rows, htmlRes] = await Promise.all([
    fetch(
      `${supabaseUrl}/rest/v1/restaurants?slug=eq.${encodeURIComponent(slug)}&select=name,cover_image,cuisine,neighborhood,kitchen_description&limit=1`,
      { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, Accept: 'application/json' } }
    ).then(r => r.ok ? r.json() : []).catch(() => []),
    fetch(`${origin}/index.html`),
  ])

  const indexHtml = htmlRes.ok ? await htmlRes.text() : null

  // If we can't get the shell, fall back to a redirect
  if (!indexHtml) {
    res.redirect(302, `/restaurant/${slug}`)
    return
  }

  // If no restaurant found, return normal index.html so React can show the 404
  const restaurant = rows[0] ?? null
  if (!restaurant) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'public, s-maxage=60')
    res.send(indexHtml)
    return
  }

  // Build the OG values
  const title = [
    restaurant.name,
    [
      restaurant.cuisine,
      restaurant.neighborhood ? `in ${restaurant.neighborhood}` : null,
      'Minneapolis',
    ].filter(Boolean).join(' '),
    'Restau-RANT',
  ].join(' — ')

  const raw = restaurant.kitchen_description || ''
  const description = raw
    ? `${raw.slice(0, 155).trimEnd()}${raw.length > 155 ? '…' : ''} Read honest reviews on Restau-RANT.`
    : `${restaurant.name} is a ${restaurant.cuisine} restaurant in ${restaurant.neighborhood || 'Minneapolis'}. Read honest reviews on Restau-RANT.`

  const image   = restaurant.cover_image || `${origin}/og-image.svg`
  const pageUrl = `${origin}/restaurant/${slug}`

  const inject = `
    <title>${escHtml(title)}</title>
    <meta name="description" content="${escHtml(description)}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${escHtml(pageUrl)}" />
    <meta property="og:title" content="${escHtml(title)}" />
    <meta property="og:description" content="${escHtml(description)}" />
    <meta property="og:image" content="${escHtml(image)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${escHtml(pageUrl)}" />
    <meta name="twitter:title" content="${escHtml(title)}" />
    <meta name="twitter:description" content="${escHtml(description)}" />
    <meta name="twitter:image" content="${escHtml(image)}" />`.trim()

  // Strip generic tags from the shell HTML, inject restaurant-specific ones
  let html = indexHtml
    .replace(/<title>[^<]*<\/title>/gi, '')
    .replace(/<meta\s+name="description"[^>]*>/gi, '')
    .replace(/<meta\s+property="og:[^"]*"[^>]*>/gi, '')
    .replace(/<meta\s+name="twitter:[^"]*"[^>]*>/gi, '')
    .replace('</head>', `  ${inject}\n  </head>`)

  res
    .setHeader('Content-Type', 'text/html; charset=utf-8')
    .setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600')
    .send(html)
}
