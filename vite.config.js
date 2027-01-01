import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Injects a crawlable list of restaurant links into the homepage shell at build time,
// so Googlebot sees real content + internal links before any JavaScript runs.
function seoHomepage(env) {
  return {
    name: 'seo-homepage',
    async transformIndexHtml(html) {
      let links = ''
      try {
        const res = await fetch(
          `${env.VITE_SUPABASE_URL}/rest/v1/restaurants?select=name,slug,cuisine,neighborhood&slug=neq.restau-rant-test-kitchen&order=name.asc&limit=500`,
          { headers: { apikey: env.VITE_SUPABASE_ANON_KEY, Authorization: `Bearer ${env.VITE_SUPABASE_ANON_KEY}` } }
        )
        if (res.ok) {
          const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
          const rows = await res.json()
          links = rows.map(r =>
            `<li><a href="/restaurant/${esc(r.slug)}">${esc(r.name)}</a>${r.cuisine ? ` — ${esc(r.cuisine)}` : ''}${r.neighborhood ? `, ${esc(r.neighborhood)}` : ''}</li>`
          ).join('')
        }
      } catch { /* build still succeeds without the list */ }

      const content = `<div id="root"><!--seo-start--><div id="seo-content" style="max-width:760px;margin:0 auto;padding:96px 24px 48px;font-family:system-ui,sans-serif;line-height:1.6"><h1>Honest restaurant reviews for Minneapolis</h1><p>Real reviews from real Minneapolis diners. No algorithms, no paid placements — just honest takes on restaurants across North Loop, Northeast, Uptown, and Eat Street.</p>${links ? `<h2>Minneapolis restaurants</h2><ul>${links}</ul>` : ''}<p><a href="/for-foodies">For foodies</a> · <a href="/for-restaurants">For restaurants</a> · <a href="/tiers">Tiers</a> · <a href="/support">Support</a></p></div><!--seo-end--></div>`
      return html.replace('<div id="root"></div>', content)
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') }
  return { plugins: [react(), seoHomepage(env)] }
})
