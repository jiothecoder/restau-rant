import { Link } from 'react-router-dom'
import { useSEO } from '../hooks/useSEO'
import { useAuth } from '../context/AuthContext'
import { TIERS, POINT_VALUES, getTier } from '../lib/tiers'
import TierBadge, { TierProgress } from '../components/ui/TierBadge'
import './TiersPage.css'

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function requirement(tier) {
  if (tier.min === 0) return 'Everyone starts here'
  const pts = `${tier.min.toLocaleString()} points`
  return tier.minReviews > 0 ? `${pts} and ${tier.minReviews} reviews` : pts
}

export default function TiersPage() {
  useSEO({
    title: 'Tiers & Points | Restau-RANT',
    description: 'Write reviews, earn points, and climb from Mumbler to RANTER. See every tier and how to earn points on Restau-RANT.',
  })

  const { isLoggedIn, isBusiness, points, reviewCount } = useAuth()
  const showMine   = isLoggedIn && !isBusiness
  const currentIdx = TIERS.indexOf(getTier(points, reviewCount))

  return (
    <div className="tiers-page">
      <header className="tiers-hero">
        <div className="tiers-hero__eyebrow">The ladder</div>
        <h1 className="tiers-hero__title">Talk your way to the top.</h1>
        <p className="tiers-hero__sub">
          Every honest rant earns points. Longer reviews, photos and first looks at
          unreviewed spots earn more. Climb five tiers, from Mumbler to RANTER.
        </p>
      </header>

      {showMine && <TierProgress points={points} reviewCount={reviewCount} />}

      <section aria-labelledby="tiers-ladder">
        <h2 id="tiers-ladder" className="tiers-section__title">The five tiers</h2>
        <ol className="tiers-ladder">
          {TIERS.map((tier, i) => {
            const state = !showMine ? 'open' : i < currentIdx ? 'reached' : i === currentIdx ? 'current' : 'locked'
            return (
              <li key={tier.key} className={`tiers-step tiers-step--${state}`} style={{ '--tier-color': tier.color, '--tier-rgb': tier.rgb }}>
                <div className="tiers-step__marker" aria-hidden="true">
                  {state === 'reached' ? <CheckIcon /> : i + 1}
                </div>
                <div className="tiers-step__card">
                  <div className="tiers-step__head">
                    <TierBadge points={tier.min} reviewCount={tier.minReviews} />
                    {state === 'current' && <span className="tiers-step__here">You are here</span>}
                  </div>
                  <p className="tiers-step__blurb">{tier.blurb}</p>
                  <div className="tiers-step__req">{requirement(tier)}</div>
                  {tier.approxReviews > 0 && (
                    <div className="tiers-step__hint">About {tier.approxReviews} solid reviews</div>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      <section aria-labelledby="tiers-points">
        <h2 id="tiers-points" className="tiers-section__title">How to earn points</h2>
        <ul className="tiers-points">
          {POINT_VALUES.map(row => (
            <li key={row.label} className="tiers-points__row">
              <span>{row.label}</span>
              <span className="tiers-points__pts">{row.pts}</span>
            </li>
          ))}
        </ul>
        <p className="tiers-fineprint">
          Points are awarded automatically. Only your first five reviews in any 24 hours
          earn points. If you delete a review, its points come off. Reviews under 20
          characters still post but don't earn points.
        </p>
      </section>

      <div className="tiers-cta">
        <Link to="/" className="tiers-cta__btn">Find a restaurant to rant about</Link>
      </div>
    </div>
  )
}
