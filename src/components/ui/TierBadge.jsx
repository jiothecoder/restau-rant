import { Link } from 'react-router-dom'
import { getTier, getTierProgress } from '../../lib/tiers'
import './TierBadge.css'

// Small speech bubble; the number of "lines" grows with the tier.
function BubbleIcon({ lines = 1, size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z" />
      {lines >= 1 && <line x1="8.5" y1="10" x2="15.5" y2="10" />}
      {lines >= 2 && <line x1="8.5" y1="13.5" x2="13" y2="13.5" />}
    </svg>
  )
}

const TIER_LINES = { mumbler: 0, yapper: 1, blabber: 1, 'jabber-jaw': 2, ranter: 2 }

// <TierBadge points={...} reviewCount={...} size="sm|md" />
export default function TierBadge({ points = 0, reviewCount = 0, size = 'md', className = '' }) {
  const tier = getTier(points, reviewCount)
  return (
    <span
      className={`tier-badge tier-badge--${size} tier-badge--${tier.key} ${className}`.trim()}
      style={{ '--tier-color': tier.color, '--tier-rgb': tier.rgb }}
      title={`${tier.name}: ${tier.blurb}`}
    >
      <BubbleIcon lines={TIER_LINES[tier.key]} size={size === 'sm' ? 10 : 12} />
      {tier.name}
    </span>
  )
}

// Progress toward the next tier, for profile pages.
export function TierProgress({ points = 0, reviewCount = 0 }) {
  const { tier, next, pct, pointsToNext, reviewsToNext } = getTierProgress(points, reviewCount)

  let caption
  if (!next) {
    caption = 'Top tier. Nobody out-talks you.'
  } else if (pointsToNext === 0 && reviewsToNext > 0) {
    caption = `${reviewsToNext} more ${reviewsToNext === 1 ? 'review' : 'reviews'} to reach ${next.name}`
  } else {
    caption = `${pointsToNext.toLocaleString()} pts to ${next.name}`
    if (reviewsToNext > 0) caption += ` and ${reviewsToNext} more ${reviewsToNext === 1 ? 'review' : 'reviews'}`
  }

  return (
    <div className="tier-progress" style={{ '--tier-color': tier.color, '--tier-rgb': tier.rgb }}>
      <div className="tier-progress__head">
        <TierBadge points={points} reviewCount={reviewCount} />
        {next && <span className="tier-progress__next">{next.name}</span>}
      </div>
      <div className="tier-progress__track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="tier-progress__fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="tier-progress__caption">{caption}</div>
      <Link to="/tiers" className="tier-progress__link">How tiers and points work</Link>
    </div>
  )
}
