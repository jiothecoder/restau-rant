// Shared helpers for the SEO serverless functions (og-page.js, page.js).
// Files starting with "_" are not exposed as endpoints by Vercel.
//
// Restau-RANT is a client-rendered React app, so the HTML a crawler first receives is an
// empty shell. These helpers take the built index.html and inject, per URL: a unique
// <title>, description, canonical, robots, Open Graph tags, JSON-LD structured data and a
// plain-HTML copy of the page's main content (which React replaces once it loads).

import fs   from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const SITE = 'https://restau-rant.com'

let INDEX_HTML = null
export function getIndexHtml() {
  if (INDEX_HTML) return INDEX_HTML
  try {
    INDEX_HTML = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf-8')
  } catch {
    INDEX_HTML = ''
  }
  return INDEX_HTML
}

export function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

// JSON inside <script> must not be able to close the tag.
function jsonLdScript(obj) {
  return `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`
}

export function supabaseHeaders() {
  const key = process.env.VITE_SUPABASE_ANON_KEY
  return { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' }
}

export async function sb(pathAndQuery) {
  const url = process.env.VITE_SUPABASE_URL
  try {
    const r = await fetch(`${url}/rest/v1/${pathAndQuery}`, { headers: supabaseHeaders() })
    return r.ok ? await r.json() : []
  } catch {
    return []
  }
}

export function renderPage({ title, description, canonical, image, robots = 'index, follow', jsonLd = [], bodyHtml = '', ogType = 'website' }) {
  const html = getIndexHtml()
  if (!html) return ''

  const img = image || `${SITE}/og-image.svg`
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="robots" content="${esc(robots)}" />`,
    `<link rel="canonical" href="${esc(canonical)}" />`,
    `<meta property="og:type" content="${esc(ogType)}" />`,
    `<meta property="og:site_name" content="Restau-RANT" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:image" content="${esc(img)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(img)}" />`,
    ...jsonLd.map(jsonLdScript),
  ].join('\n    ')

  const root = `<div id="root"><!--seo-start--><div id="seo-content" style="max-width:760px;margin:0 auto;padding:96px 24px 48px;font-family:system-ui,sans-serif;line-height:1.6">${bodyHtml}</div><!--seo-end--></div>`

  return html
    .replace(/<title>[^<]*<\/title>/gi, '')
    .replace(/<meta\s+name="description"[^>]*>/gi, '')
    .replace(/<meta\s+name="robots"[^>]*>/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>/gi, '')
    .replace(/<meta\s+property="og:[^"]*"[^>]*>/gi, '')
    .replace(/<meta\s+name="twitter:[^"]*"[^>]*>/gi, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace(/<div id="root">(?:<!--seo-start-->[\s\S]*?<!--seo-end-->)?<\/div>/, () => root)
}

export function send(res, status, html, cache = 'public, s-maxage=300, stale-while-revalidate=3600') {
  res
    .status(status)
    .setHeader('Content-Type', 'text/html; charset=utf-8')
    .setHeader('Cache-Control', cache)
    .send(html)
}
