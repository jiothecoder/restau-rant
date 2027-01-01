// Serves crawlable HTML (unique title/description/canonical + static content) for the
// public marketing pages. Routed from vercel.json: /for-foodies, /for-restaurants, /tiers,
// /support, /delete-account  →  /api/page?p=<name>

import { SITE, esc, renderPage, send, getIndexHtml } from './_seo.js'

const PAGES = {
  'for-foodies': {
    path: '/for-foodies',
    title: 'For Foodies — Honest Minneapolis Restaurant Reviews | Restau-RANT',
    description: 'Write honest rants and raves about Minneapolis restaurants, earn points and climb the tiers. No paid placements, no algorithm games.',
    h1: 'Restau-RANT for foodies',
    body: '<p>Restau-RANT is where Minneapolis diners write honest reviews. Rant about the bad, rave about the great, earn points for every review, and level up from Blabber to Yapper and beyond.</p><p>No paid placements and no pay-to-play rankings — just real takes on North Loop, Northeast, Uptown, Eat Street and beyond.</p>',
  },
  'for-restaurants': {
    path: '/for-restaurants',
    title: 'For Restaurants — Claim Your Minneapolis Listing | Restau-RANT',
    description: 'Claim your restaurant on Restau-RANT, respond to diners, update your hours and photos, and see how guests talk about you.',
    h1: 'Restau-RANT for restaurants',
    body: '<p>Claim your free listing to update hours, photos and your kitchen story, and respond to diner reviews. Reviews can never be bought or removed by paying.</p>',
  },
  tiers: {
    path: '/tiers',
    title: 'Diner Tiers & Points — How Restau-RANT Rewards Reviewers',
    description: 'See how points and tiers work on Restau-RANT — earn points for honest reviews and photos and unlock new diner tiers.',
    h1: 'Diner tiers and points',
    body: '<p>Every honest review earns points. Collect enough and you move up through the diner tiers, from Blabber to Yapper and beyond.</p>',
  },
  support: {
    path: '/support',
    title: 'Support & Contact — Restau-RANT',
    description: 'Get help with Restau-RANT: account questions, reporting content, restaurant claims and contacting support@restau-rant.com.',
    h1: 'Restau-RANT support',
    body: '<p>Need help? Email <a href="mailto:support@restau-rant.com">support@restau-rant.com</a>. You can report a review or user from the menu on any review.</p>',
  },
  'delete-account': {
    path: '/delete-account',
    title: 'Delete Your Account — Restau-RANT',
    description: 'How to permanently delete your Restau-RANT account and data.',
    h1: 'Delete your account',
    body: '<p>Sign in and choose Delete account from your profile settings, or email <a href="mailto:support@restau-rant.com">support@restau-rant.com</a>.</p>',
  },
}

export default function handler(req, res) {
  if (!getIndexHtml()) { res.status(500).send('Internal error'); return }
  const p = PAGES[req.query.p]
  if (!p) { res.redirect(302, '/'); return }
  const canonical = `${SITE}${p.path}`
  const html = renderPage({
    title: p.title,
    description: p.description,
    canonical,
    jsonLd: [{
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Restau-RANT', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: p.h1, item: canonical },
      ],
    }],
    bodyHtml: `<nav><a href="/">Restau-RANT</a></nav><h1>${esc(p.h1)}</h1>${p.body}<p><a href="/">Browse Minneapolis restaurants</a></p>`,
  })
  send(res, 200, html, 'public, s-maxage=3600, stale-while-revalidate=86400')
}
