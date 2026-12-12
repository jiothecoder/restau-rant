// Ranter tiers and point values.
// Keep POINT_VALUES in sync with supabase/migrations/20261212_points_and_tiers.sql,
// which is the source of truth: the database awards the points, this file only
// decides how to display them.

export const TIERS = [
  { key: 'mumbler', approxReviews: 0,    name: 'Mumbler',    min: 0,    minReviews: 0,   color: '#a8957f', rgb: '168, 149, 127', blurb: 'Just getting started.' },
  { key: 'yapper', approxReviews: 6,     name: 'Yapper',     min: 250,  minReviews: 0,   color: '#e8a64a', rgb: '232, 166, 74', blurb: 'Opinions are forming.' },
  { key: 'blabber', approxReviews: 25,    name: 'Blabber',    min: 1000, minReviews: 0,   color: '#f97316', rgb: '249, 115, 22', blurb: 'People know your name at the counter.' },
  { key: 'jabber-jaw', approxReviews: 75, name: 'Jabber Jaw', min: 3000, minReviews: 0,   color: '#ef4b25', rgb: '239, 75, 37', blurb: 'Nothing goes unreviewed.' },
  { key: 'ranter', approxReviews: 200,     name: 'RANTER',     min: 8000, minReviews: 100, color: '#fbbf24', rgb: '251, 191, 36', blurb: 'The loudest voice in town.' },
]

export const POINT_VALUES = [
  { label: 'Review (20+ characters)',          pts: '10' },
  { label: 'Standard review (100+ characters)', pts: '15' },
  { label: 'Detailed review (500+ characters)', pts: '30' },
  { label: 'Photo (up to 3 per review)',       pts: '+5 each' },
  { label: 'All four sub-ratings',             pts: '+5' },
  { label: 'First rant at a restaurant',       pts: '+15' },
  { label: 'First rant in a new neighborhood', pts: '+10' },
  { label: 'Helpful vote (up to 10 per review)', pts: '+2 each' },
  { label: 'Verify your phone (once)',         pts: '+25' },
  { label: 'Add an avatar and bio (once)',     pts: '+10' },
]

// Breakdown labels for a row from the review_points table.
export const BREAKDOWN_LABELS = [
  { field: 'content_pts',    label: 'Review' },
  { field: 'photo_pts',      label: 'Photos' },
  { field: 'rating_pts',     label: 'Sub-ratings' },
  { field: 'first_rant_pts', label: 'First rant here' },
  { field: 'explorer_pts',   label: 'New neighborhood' },
]

function meets(tier, points, reviewCount) {
  return points >= tier.min && reviewCount >= tier.minReviews
}

// Highest tier whose points AND review requirements are both met.
export function getTier(points = 0, reviewCount = 0) {
  let current = TIERS[0]
  for (const t of TIERS) if (meets(t, points, reviewCount)) current = t
  return current
}

// Everything a progress bar needs.
export function getTierProgress(points = 0, reviewCount = 0) {
  const tier = getTier(points, reviewCount)
  const idx  = TIERS.indexOf(tier)
  const next = TIERS[idx + 1] || null

  if (!next) return { tier, next: null, pct: 100, pointsToNext: 0, reviewsToNext: 0 }

  const span = next.min - tier.min
  const pct  = Math.max(0, Math.min(100, Math.round(((points - tier.min) / span) * 100)))
  return {
    tier,
    next,
    pct,
    pointsToNext:  Math.max(0, next.min - points),
    reviewsToNext: Math.max(0, next.minReviews - reviewCount),
  }
}
