import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useSEO } from '../hooks/useSEO'
import { supabase, isSupabaseReady, claimRestaurant } from '../services/supabase'
import AuthModal from '../components/ui/AuthModal'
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

function StepVerify({ restaurant, onNext, onError }) {
  const [email,     setEmail]     = useState('')
  const [error,     setError]     = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [loading,   setLoading]   = useState(false)

  function handleSendLink() {
    setError('')
    if (!email.trim()) { setError('Please enter your work email address.'); return }
    if (!email.includes('@')) { setError('Please enter a valid email address.'); return }
    if (restaurant.website && !validateEmailDomain(email, restaurant.website)) {
      setError(`Your email domain doesn't match ${restaurant.website}. Please use an email address from your restaurant's domain.`)
      return
    }
    setEmailSent(true)
  }

  async function handleComplete() {
    setLoading(true)
    await onNext()
    setLoading(false)
  }

  return (
    <div className="claim-panel">
      <div>
        <p className="claim-panel__eyebrow">Step 2 of 2</p>
        <h2 className="claim-panel__title">Verify your email</h2>
      </div>
      <p className="claim-panel__body">
        Enter a work email address
        {restaurant.website ? <> at <strong>{restaurant.website}</strong></> : null}.
        We'll send a confirmation link to verify you're authorized to manage this listing.
      </p>

      {!emailSent && (
        <div className="claim-field">
          <label className="claim-field__label" htmlFor="claim-email">Work email address</label>
          <input
            id="claim-email"
            type="email"
            className={`claim-field__input${error ? ' claim-field__input--error' : ''}`}
            placeholder={restaurant.website ? `you@${restaurant.website}` : 'you@yourrestaurant.com'}
            value={email}
            onChange={e => { setEmail(e.target.value); setError('') }}
            onKeyDown={e => e.key === 'Enter' && handleSendLink()}
            autoFocus
          />
          {error
            ? <span className="claim-field__error">{error}</span>
            : restaurant.website && <span className="claim-field__hint">Must match your restaurant's domain ({restaurant.website})</span>
          }
        </div>
      )}

      {emailSent && (
        <div className="claim-email-sent">
          <span className="claim-email-sent__icon">📬</span>
          <p className="claim-email-sent__text">
            Confirmation link sent to <strong>{email}</strong>. Check your inbox and click
            the link to verify ownership.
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
          <button
            className="claim-btn claim-btn--primary"
            onClick={handleComplete}
            disabled={!confirmed || loading}
          >
            {loading ? 'Claiming…' : 'Complete claim →'}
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
  const name         = restaurant.name
  const cuisine      = restaurant.cuisine
  const neighborhood = restaurant.neighborhood
  const city         = restaurant.city
  const state        = restaurant.state
  const coverImage   = restaurant.coverImage || restaurant.cover_image
  const ratings      = (restaurant.reviews || []).map(r => r.rating)
  const totalReviews = ratings.length || restaurant.stats?.totalReviews || 0
  const avgRating    = ratings.length
    ? ratings.reduce((s, r) => s + r, 0) / ratings.length
    : (restaurant.stats?.averageRating || 0)
  const monthlyViews = restaurant.stats?.monthlyViews ?? restaurant.monthly_views ?? 0

  return (
    <div className="claim-restaurant-card">
      <div className="claim-restaurant-card__image-wrapper">
        {coverImage && <img src={coverImage} alt={name} className="claim-restaurant-card__image" />}
        <div className="claim-restaurant-card__image-overlay">
          <h1 className="claim-restaurant-card__name">{name}</h1>
        </div>
      </div>
      <div className="claim-restaurant-card__body">
        <div className="claim-restaurant-card__meta">
          <span>{cuisine}</span>
          {(neighborhood || city) && (
            <>
              <span className="claim-restaurant-card__meta-dot" aria-hidden="true" />
              <span>{neighborhood || city}{state ? `, ${state}` : ''}</span>
            </>
          )}
        </div>
        <div className="claim-restaurant-card__stats">
          <div className="claim-restaurant-card__stat">
            <span className="claim-restaurant-card__stat-value">{avgRating > 0 ? avgRating.toFixed(1) : '—'}</span>
            <span className="claim-restaurant-card__stat-label">Avg rating</span>
          </div>
          <div className="claim-restaurant-card__stat">
            <span className="claim-restaurant-card__stat-value">{totalReviews}</span>
            <span className="claim-restaurant-card__stat-label">Rants</span>
          </div>
          <div className="claim-restaurant-card__stat">
            <span className="claim-restaurant-card__stat-value">{monthlyViews.toLocaleString()}</span>
            <span className="claim-restaurant-card__stat-label">Monthly views</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── ClaimPage ────────────────────────────────────────────────────────────────

export default function ClaimPage() {
  const { slug }   = useParams()
  const navigate   = useNavigate()
  const { user, isLoggedIn, loading: authLoading } = useAuth()

  const [stepIndex,  setStepIndex]  = useState(0)
  const [restaurant, setRestaurant] = useState(null)
  const [pageLoading, setPageLoading] = useState(true)
  const [claimError, setClaimError] = useState(null)
  const [showAuth,   setShowAuth]   = useState(false)

  useSEO({
    title: restaurant
      ? `Claim ${restaurant.name} — Restau-RANT Minneapolis`
      : 'Claim Your Listing — Restau-RANT',
    description: restaurant
      ? `Is ${restaurant.name} your restaurant? Claim your free listing on Restau-RANT to respond to reviews and manage your presence with Minneapolis diners.`
      : 'Claim your free Minneapolis restaurant listing on Restau-RANT. Respond to reviews, tell your story, and reach real diners.',
  })

  // Load restaurant from Supabase
  useEffect(() => {
    async function load() {
      setPageLoading(true)
      if (isSupabaseReady()) {
        const { data, error } = await supabase
          .from('restaurants')
          .select('*, reviews(rating)')
          .eq('slug', slug)
          .single()
        setRestaurant(data && !error ? data : null)
      }
      setPageLoading(false)
    }
    load()
  }, [slug])

  async function handleClaim() {
    if (!user || !restaurant?.id) return
    setClaimError(null)
    if (isSupabaseReady()) {
      const { error } = await claimRestaurant(restaurant.id, user.id)
      if (error) { setClaimError(error.message); return }
    }
    setStepIndex(2)
  }

  // Show auth modal prompt if not logged in when they try to proceed
  if (!authLoading && !isLoggedIn) {
    return (
      <div className="claim-page">
        <div className="claim-page__main">
          {restaurant && <RestaurantCard restaurant={restaurant} />}
          <div className="claim-panel">
            <div className="claim-panel__icon" style={{ fontSize: '2rem', marginBottom: 'var(--space-4)' }}>🔐</div>
            <h2 className="claim-panel__title">Sign in to claim this listing.</h2>
            <p className="claim-panel__body">
              You need a Restau-RANT restaurant account to claim and manage a listing.
            </p>
            <div className="claim-actions">
              <button className="claim-btn claim-btn--primary" onClick={() => setShowAuth(true)}>
                Sign up or log in
              </button>
            </div>
          </div>
          {showAuth && <AuthModal initialMode="signup" onClose={() => setShowAuth(false)} />}
        </div>
      </div>
    )
  }

  if (pageLoading || authLoading) {
    return (
      <div className="claim-page">
        <div style={{ padding: 'var(--space-16)', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
          Loading…
        </div>
      </div>
    )
  }

  if (!restaurant) {
    return (
      <div className="claim-page">
        <div className="claim-not-found">
          <h2 className="claim-not-found__title">Restaurant not found.</h2>
          <button className="claim-not-found__back" onClick={() => navigate('/app')}>← Back to listings</button>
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
        {!isDone && stepIndex === 0 && (
          <StepConfirm restaurant={restaurant} onNext={() => setStepIndex(1)} />
        )}
        {!isDone && stepIndex === 1 && (
          <>
            <StepVerify restaurant={restaurant} onNext={handleClaim} />
            {claimError && (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: '#ff6b6b', marginTop: 'var(--space-3)' }}>
                Error: {claimError}
              </div>
            )}
          </>
        )}
        {isDone && <ClaimSuccess restaurant={restaurant} />}
      </div>
    </div>
  )
}
