import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { restaurants } from '../data/restaurants'
import './ClaimPage.css'

const STEPS = [
  { key: 'confirm', label: 'Confirm'  },
  { key: 'verify',  label: 'Verify'   },
  { key: 'done',    label: 'Complete' },
]

const VALUE_PROPS = [
  { icon: '📊', label: 'Free analytics dashboard',    sub: 'See who\'s viewing your listing, review trends, and rating breakdowns.' },
  { icon: '💬', label: 'Respond to RANTs',            sub: 'Engage directly with reviewers and show you care.' },
  { icon: '📸', label: 'Add your own content',        sub: 'Post photos and your restaurant\'s story in the From the Kitchen tab.' },
  { icon: '✏️', label: 'Control your listing info',   sub: 'Keep your hours, contact details, and description accurate.' },
]

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function CheckSmallIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function validateEmailDomain(email, website) {
  if (!email.includes('@')) return false
  const emailDomain = email.split('@')[1]?.toLowerCase().trim()
  if (!emailDomain) return false
  const siteDomain = website.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0].trim()
  const siteRoot = siteDomain.split('.').slice(-2).join('.')
  return emailDomain === siteDomain || emailDomain.endsWith(siteRoot)
}

function ClaimProgress({ stepIndex }) {
  return (
    <div className="claim-progress">
      {STEPS.map((step, i) => {
        const isDone   = i < stepIndex
        const isActive = i === stepIndex
        return (
          <div key={step.key} className={`claim-progress__step${isActive ? ' claim-progress__step--active' : ''}`}>
            {i > 0 && (
              <div className={`claim-progress__connector${isDone || isActive ? ' claim-progress__connector--done' : ''}`} />
            )}
            <div className={`claim-progress__dot${isActive ? ' claim-progress__dot--active' : ''}${isDone ? ' claim-progress__dot--done' : ''}`}>
              {isDone ? <CheckSmallIcon /> : i + 1}
            </div>
            <span className="claim-progress__label">{step.label}</span>
          </div>
        )
      })}
    </div>
  )
}

function StepConfirm({ restaurant, onNext }) {
  return (
    <div className="claim-panel">
      <div>
        <p className="claim-panel__eyebrow">Step 1 of 2</p>
        <h2 className="claim-panel__title">Is this your restaurant?</h2>
      </div>
      <p className="claim-panel__body">
        Claiming <strong>{restaurant.name}</strong> gives you free access to your listing
        dashboard. You'll be able to respond to reviews, update your info, and post photos
        — at no cost.
      </p>
      <div className="claim-props">
        {VALUE_PROPS.map(prop => (
          <div key={prop.label} className="claim-prop">
            <span className="claim-prop__icon">{prop.icon}</span>
            <div className="claim-prop__text">
              <span className="claim-prop__label">{prop.label}</span>
              <span className="claim-prop__sub">{prop.sub}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="claim-actions" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
        <button className="claim-btn claim-btn--primary" onClick={onNext}>
          Yes, this is my restaurant →
        </button>
        <Link
          to="/restaurant/submit"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'var(--text-xs)',
            color: 'var(--color-text-secondary)',
            textDecoration: 'none',
            letterSpacing: '0.04em',
            transition: 'color var(--transition-fast)',
          }}
          onMouseOver={e => e.target.style.color = 'var(--color-accent)'}
          onMouseOut={e => e.target.style.color = 'var(--color-text-secondary)'}
        >
          My restaurant isn't listed yet →
        </Link>
      </div>
    </div>
  )
}

function StepVerify({ restaurant, onNext }) {
  const [email,     setEmail]     = useState('')
  const [error,     setError]     = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const [confirmed, setConfirmed] = useState(false)

  function handleSendLink() {
    setError('')
    if (!email.trim()) { setError('Please enter your work email address.'); return }
    if (!email.includes('@')) { setError('Please enter a valid email address.'); return }
    if (!validateEmailDomain(email, restaurant.website)) {
      setError(`Your email domain doesn't match ${restaurant.website}. Please use an email address from your restaurant's domain.`)
      return
    }
    setEmailSent(true)
  }

  return (
    <div className="claim-panel">
      <div>
        <p className="claim-panel__eyebrow">Step 2 of 2</p>
        <h2 className="claim-panel__title">Verify your email</h2>
      </div>
      <p className="claim-panel__body">
        Enter a work email address at <strong>{restaurant.website}</strong>. We'll send a
        confirmation link to verify you're authorized to manage this listing.
      </p>

      {!emailSent && (
        <div className="claim-field">
          <label className="claim-field__label" htmlFor="claim-email">Work email address</label>
          <input
            id="claim-email"
            type="email"
            className={`claim-field__input${error ? ' claim-field__input--error' : ''}`}
            placeholder={`you@${restaurant.website}`}
            value={email}
            onChange={e => { setEmail(e.target.value); setError('') }}
            onKeyDown={e => e.key === 'Enter' && handleSendLink()}
            autoFocus
          />
          {error
            ? <span className="claim-field__error">{error}</span>
            : <span className="claim-field__hint">Must match your restaurant's domain ({restaurant.website})</span>
          }
        </div>
      )}

      {emailSent && (
        <div className="claim-email-sent">
          <span className="claim-email-sent__icon">📬</span>
          <p className="claim-email-sent__text">
            Confirmation link sent to <strong>{email}</strong>. Check your inbox and click
            the link to verify ownership.
            <br /><br />
            <em style={{ opacity: 0.7, fontSize: 'var(--text-xs)' }}>
              DEV MODE: In production this would require clicking the link. Use the checkbox
              below to simulate confirmation.
            </em>
          </p>
        </div>
      )}

      {emailSent && (
        <div
          className="claim-checkbox-row"
          onClick={() => setConfirmed(c => !c)}
          role="checkbox"
          aria-checked={confirmed}
          tabIndex={0}
          onKeyDown={e => e.key === 'Enter' && setConfirmed(c => !c)}
        >
          <div className={`claim-checkbox-row__box${confirmed ? ' claim-checkbox-row__box--checked' : ''}`}>
            {confirmed && <CheckIcon />}
          </div>
          <span className="claim-checkbox-row__label">
            I confirm I am an <strong>authorized representative</strong> of {restaurant.name} and
            have clicked the verification link sent to <strong>{email}</strong>.
          </span>
        </div>
      )}

      <div className="claim-actions">
        {!emailSent ? (
          <button className="claim-btn claim-btn--primary" onClick={handleSendLink} disabled={!email.trim()}>
            Send verification link →
          </button>
        ) : (
          <button className="claim-btn claim-btn--primary" onClick={onNext} disabled={!confirmed}>
            Complete claim →
          </button>
        )}
      </div>
    </div>
  )
}

function ClaimSuccess({ restaurant }) {
  const navigate = useNavigate()

  return (
    <div className="claim-success">
      <div className="claim-success__icon">🎉</div>
      <h2 className="claim-success__title">
        <span>{restaurant.name}</span> is yours.
      </h2>
      <p className="claim-success__sub">
        Your listing is now claimed. Restau-RANT staff will review and verify your
        business shortly — you'll receive an email when your verified badge is live.
      </p>
      <div className="claim-success__badge">
        <CheckIcon /> Claimed
      </div>
      <div className="claim-success__next">
        <button className="claim-next-card claim-next-card--primary" onClick={() => navigate('/dashboard')}>
          <span className="claim-next-card__icon">📊</span>
          <span className="claim-next-card__label">View your dashboard</span>
          <span className="claim-next-card__sub">See your stats, respond to reviews, and manage your listing — free.</span>
        </button>
        <button className="claim-next-card claim-next-card--secondary" onClick={() => navigate('/dashboard/upgrade')}>
          <span className="claim-next-card__icon">⚡</span>
          <span className="claim-next-card__label">Upgrade to Pro</span>
          <span className="claim-next-card__sub">Unlock promoted placement, detailed insights, and customer analytics.</span>
        </button>
      </div>
      <Link
        to={`/restaurant/${restaurant.slug}`}
        style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', textDecoration: 'none', marginTop: 'var(--space-2)', transition: 'color var(--transition-fast)' }}
        onMouseOver={e => e.target.style.color = 'var(--color-accent)'}
        onMouseOut={e => e.target.style.color = 'var(--color-text-secondary)'}
      >
        ← Back to {restaurant.name}
      </Link>
    </div>
  )
}

function ClaimLocked({ restaurant }) {
  const navigate = useNavigate()
  return (
    <div className="claim-locked">
      <div className="claim-locked__icon">🔒</div>
      <h2 className="claim-locked__title">This listing is already claimed.</h2>
      <p className="claim-locked__body">
        <strong>{restaurant.name}</strong> has already been claimed by an authorized
        representative. If you believe this is an error or you are the rightful owner,
        please contact us.
      </p>
      <a href="mailto:support@restau-rant.com" className="claim-locked__contact">
        Contact support →
      </a>
      <button className="claim-locked__back" onClick={() => navigate(`/restaurant/${restaurant.slug}`)}>
        ← Back to {restaurant.name}
      </button>
    </div>
  )
}

function RestaurantCard({ restaurant }) {
  const { name, cuisine, neighborhood, city, state, coverImage, stats } = restaurant
  return (
    <div className="claim-restaurant-card">
      <div className="claim-restaurant-card__image-wrapper">
        <img src={coverImage} alt={name} className="claim-restaurant-card__image" />
        <div className="claim-restaurant-card__image-overlay">
          <h1 className="claim-restaurant-card__name">{name}</h1>
        </div>
      </div>
      <div className="claim-restaurant-card__body">
        <div className="claim-restaurant-card__meta">
          <span>{cuisine}</span>
          <span className="claim-restaurant-card__meta-dot" aria-hidden="true" />
          <span>{neighborhood}, {city}, {state}</span>
        </div>
        <div className="claim-restaurant-card__stats">
          <div className="claim-restaurant-card__stat">
            <span className="claim-restaurant-card__stat-value">{stats.averageRating.toFixed(1)}</span>
            <span className="claim-restaurant-card__stat-label">Avg rating</span>
          </div>
          <div className="claim-restaurant-card__stat">
            <span className="claim-restaurant-card__stat-value">{stats.totalReviews}</span>
            <span className="claim-restaurant-card__stat-label">Rants</span>
          </div>
          <div className="claim-restaurant-card__stat">
            <span className="claim-restaurant-card__stat-value">{stats.monthlyViews.toLocaleString()}</span>
            <span className="claim-restaurant-card__stat-label">Monthly views</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ClaimPage() {
  const { slug }   = useParams()
  const navigate   = useNavigate()
  const [stepIndex, setStepIndex] = useState(0)

  const restaurant = restaurants.find(r => r.slug === slug)

  if (!restaurant) {
    return (
      <div className="claim-page">
        <div className="claim-not-found">
          <h2 className="claim-not-found__title">Restaurant not found.</h2>
          <button className="claim-not-found__back" onClick={() => navigate('/')}>← Back to listings</button>
        </div>
      </div>
    )
  }

  if (restaurant.claimed) {
    return (
      <div className="claim-page">
        <div className="claim-page__main">
          <RestaurantCard restaurant={restaurant} />
          <ClaimLocked restaurant={restaurant} />
        </div>
      </div>
    )
  }

  const isDone = stepIndex >= STEPS.length

  return (
    <div className="claim-page">
      <div className="claim-page__main">
        <RestaurantCard restaurant={restaurant} />
        {!isDone && <ClaimProgress stepIndex={stepIndex} />}
        {!isDone && stepIndex === 0 && <StepConfirm restaurant={restaurant} onNext={() => setStepIndex(1)} />}
        {!isDone && stepIndex === 1 && <StepVerify  restaurant={restaurant} onNext={() => setStepIndex(2)} />}
        {isDone  && <ClaimSuccess restaurant={restaurant} />}
      </div>
    </div>
  )
}
