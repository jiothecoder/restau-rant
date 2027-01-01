// Vercel serverless function for /restaurant/:slug.
// Serves the built index.html with per-restaurant <title>, description, canonical,
// Open Graph tags, JSON-LD (Restaurant + AggregateRating/Review + Breadcrumb) and a
// crawlable plain-HTML copy of the page content. React replaces the static copy on load.

import { SITE, esc, sb, renderPage, send, getIndexHtml } from './_seo.js'

const DAYS = [['mon','Monday'],['tue','Tuesday'],['wed','Wednesday'],['thu','Thursday'],['fri','Friday'],['sat','Saturday'],['sun','Sunday']]

export default async function handler(req, res) {
  const slug = req.query.slug
  if (!slug) { res.redirect(302, '/'); return }

  if (!getIndexHtml()) { res.status(500).send('Internal error'); return }

  const rows = await sb(
    `restaurants?slug=eq.${encodeURIComponent(slug)}&select=id,name,slug,cuisine,neighborhood,city,state,address,phone,website,hours,price_range,cover_image,tags,kitchen_description,updated_at&limit=1`
  )
  const r = rows[0]

  // Unknown slug → real 404 (noindex) so Google doesn't index soft-404s
  if (!r) {
    const html = renderPage({
      title: 'Restaurant not found — Restau-RANT',
      description: 'This restaurant could not be found on Restau-RANT.',
      canonical: `${SITE}/`,
      robots: 'noindex, follow',
      bodyHtml: '<h1>Restaurant not found</h1><p><a href="/">Browse Minneapolis restaurants</a></p>',
    })
    send(res, 404, html, 'public, s-maxage=60')
    return
  }

  const isDemo = r.slug === 'restau-rant-test-kitchen' || (r.tags || []).includes('demo')
  const city   = r.city || 'Minneapolis'

  const [reviews, others] = await Promise.all([
    sb(`reviews?restaurant_id=eq.${r.id}&select=rating,title,body,created_at&order=created_at.desc&limit=10`),
    r.neighborhood
      ? sb(`restaurants?neighborhood=eq.${encodeURIComponent(r.neighborhood)}&slug=neq.${encodeURIComponent(r.slug)}&select=name,slug,cuisine&limit=8`)
      : Promise.resolve([]),
  ])
  const allRatings = await sb(`reviews?restaurant_id=eq.${r.id}&select=rating`)
  const count = allRatings.length
  const avg   = count ? allRatings.reduce((s, x) => s + x.rating, 0) / count : 0

  const canonical = `${SITE}/restaurant/${r.slug}`
  const place = [r.cuisine, r.neighborhood ? `in ${r.neighborhood}` : null, city].filter(Boolean).join(' ')
  const title = `${r.name} — ${place} | Restau-RANT`

  const raw = (r.kitchen_description || '').trim()
  const description = raw
    ? `${raw.slice(0, 150).trimEnd()}${raw.length > 150 ? '…' : ''} Read honest reviews on Restau-RANT.`
    : `${r.name} is a ${r.cuisine || 'local'} restaurant in ${r.neighborhood || city}${count ? `, rated ${avg.toFixed(1)}/5 from ${count} review${count === 1 ? '' : 's'}` : ''}. Read honest diner reviews on Restau-RANT.`

  // ── Structured data ──
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: r.name,
    url: canonical,
    servesCuisine: r.cuisine || undefined,
    image: r.cover_image || undefined,
    telephone: r.phone || undefined,
    priceRange: r.price_range ? '$'.repeat(r.price_range) : undefined,
    description: raw || undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: r.address || undefined,
      addressLocality: city,
      addressRegion: r.state || 'MN',
      addressCountry: 'US',
    },
  }
  if (r.website) ld.sameAs = [`https://${String(r.website).replace(/^https?:\/\//, '')}`]
  if (count) {
    ld.aggregateRating = { '@type': 'AggregateRating', ratingValue: avg.toFixed(1), reviewCount: count, bestRating: 5, worstRating: 1 }
    ld.review = reviews.slice(0, 5).map(v => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: 'Restau-RANT diner' },
      datePublished: v.created_at?.split('T')[0],
      name: v.title,
      reviewBody: v.body,
      reviewRating: { '@type': 'Rating', ratingValue: v.rating, bestRating: 5, worstRating: 1 },
    }))
  }
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Restau-RANT', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: r.name, item: canonical },
    ],
  }

  // ── Static body ──
  const hoursHtml = r.hours
    ? `<h2>Hours</h2><ul>${DAYS.filter(([k]) => r.hours[k]).map(([k, n]) => `<li>${n}: ${esc(r.hours[k])}</li>`).join('')}</ul>`
    : ''
  const reviewsHtml = reviews.length
    ? `<h2>Diner reviews</h2>${reviews.map(v => `<article><h3>${esc(v.title)} — ${v.rating}/5</h3><p>${esc(v.body)}</p></article>`).join('')}`
    : '<h2>Diner reviews</h2><p>No reviews yet. Be the first to write an honest review of this restaurant.</p>'
  const othersHtml = others.length
    ? `<h2>More restaurants in ${esc(r.neighborhood)}</h2><ul>${others.map(o => `<li><a href="/restaurant/${esc(o.slug)}">${esc(o.name)}</a>${o.cuisine ? ` — ${esc(o.cuisine)}` : ''}</li>`).join('')}</ul>`
    : ''

  const bodyHtml = `
    <nav><a href="/">Restau-RANT</a> › ${esc(r.name)}</nav>
    <h1>${esc(r.name)}</h1>
    <p>${esc(place)}${count ? ` · ${avg.toFixed(1)}/5 from ${count} review${count === 1 ? '' : 's'}` : ''}</p>
    ${raw ? `<p>${esc(raw)}</p>` : ''}
    ${r.address ? `<p>Address: ${esc(r.address)}</p>` : ''}
    ${r.phone ? `<p>Phone: ${esc(r.phone)}</p>` : ''}
    ${hoursHtml}
    ${reviewsHtml}
    ${othersHtml}
    <p><a href="/">Browse all Minneapolis restaurants on Restau-RANT</a></p>`

  const html = renderPage({
    title, description, canonical,
    image: r.cover_image,
    robots: isDemo ? 'noindex, follow' : 'index, follow',
    ogType: 'restaurant.restaurant',
    jsonLd: [ld, breadcrumb],
    bodyHtml,
  })
  send(res, 200, html)
}
