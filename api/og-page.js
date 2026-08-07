// Vercel serverless function — serves the built index.html with injected OG
// tags for restaurant pages so bots (Facebook, Slack, iMessage, etc.) that
// don't execute JavaScript see the correct title, description, and cover photo.

import fs   from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Read once at cold start; cached across warm invocations
let INDEX_HTML = null
function getIndexHtml() {
  if (INDEX_HTML) return INDEX_HTML
  try {
    INDEX_HTML = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf-8')
  } catch {
    INDEX_HTML = ''
  }
  return INDEX_HTML
}

function escHtml(str = '') {
  return String(str)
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

  const proto  = req.headers['x-forwarded-proto'] || 'https'
  const host   = req.headers['x-forwarded-host']  || req.headers.host
  const origin = `${proto}://${host}`

  // Fetch restaurant data from Supabase
  let restaurant = null
  try {
    const r = await fetch(
      `${supabaseUrl}/rest/v1/restaurants?slug=eq.${encodeURIComponent(slug)}&select=name,cover_image,cuisine,neighborhood,kitchen_description&limit=1`,
      { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, Accept: 'application/json' } }
    )
    if (r.ok) {
      const rows = await r.json()
      restaurant = rows[0] ?? null
    }
  } catch { /* serve unmodified shell below */ }

  const indexHtml = getIndexHtml()

  // If shell missing entirely, something is very wrong — bail
  if (!indexHtml) {
    res.status(500).send('Internal error')
    return
  }

  // No restaurant found — serve normal shell so React can render the 404
  if (!restaurant) {
    res
      .setHeader('Content-Type', 'text/html; charset=utf-8')
      .setHeader('Cache-Control', 'public, s-maxage=60')
      .send(indexHtml)
    return
  }

  // Build OG values
  const title = [
    restaurant.name,
    [
      restaurant.cuisine,
      restaurant.neighborhood ? `in ${restaurant.neighborhood}` : null,
      'Minneapolis',
    ].filter(Boolean).join(' '),
    'Restau-RANT',
  ].join(' — ')

  const raw = (restaurant.kitchen_description || '').trim()
  const description = raw
    ? `${raw.slice(0, 155).trimEnd()}${raw.length > 155 ? '…' : ''} Read honest reviews on Restau-RANT.`
    : `${restaurant.name} is a ${restaurant.cuisine} restaurant in ${restaurant.neighborhood || 'Minneapolis'}. Read honest reviews on Restau-RANT.`

  const image   = restaurant.cover_image || `${origin}/og-image.svg`
  const pageUrl = `${origin}/restaurant/${slug}`

  const inject = [
    `<title>${escHtml(title)}</title>`,
    `<meta name="description" content="${escHtml(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${escHtml(pageUrl)}" />`,
    `<meta property="og:title" content="${escHtml(title)}" />`,
    `<meta property="og:description" content="${escHtml(description)}" />`,
    `<meta property="og:image" content="${escHtml(image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:url" content="${escHtml(pageUrl)}" />`,
    `<meta name="twitter:title" content="${escHtml(title)}" />`,
    `<meta name="twitter:description" content="${escHtml(description)}" />`,
    `<meta name="twitter:image" content="${escHtml(image)}" />`,
  ].join('\n    ')

  // Strip generic tags, inject restaurant-specific ones before </head>
  const html = indexHtml
    .replace(/<title>[^<]*<\/title>/gi, '')
    .replace(/<meta\s+name="description"[^>]*>/gi, '')
    .replace(/<meta\s+property="og:[^"]*"[^>]*>/gi, '')
    .replace(/<meta\s+name="twitter:[^"]*"[^>]*>/gi, '')
    .replace('</head>', `    ${inject}\n  </head>`)

  res
    .setHeader('Content-Type', 'text/html; charset=utf-8')
    .setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600')
    .send(html)
}
