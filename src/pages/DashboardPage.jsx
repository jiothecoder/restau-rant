import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useUpgrade } from '../hooks/useUpgrade'
import { restaurants as mockRestaurants } from '../data/restaurants'
import { reviews as mockReviews } from '../data/reviews'
import {
  getRestaurantByOwner,
  getReviewsByRestaurant,
  getRestaurantViewsLast30Days,
  respondToReview,
  isSupabaseReady,
  supabase,
} from '../services/supabase'
import './DashboardPage.css'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function StarIcon({ filled, size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24"
      fill={filled ? 'var(--color-accent)' : 'none'}
      stroke={filled ? 'var(--color-accent)' : 'var(--color-border)'}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  )
}

function Stars({ rating, size = 12 }) {
  return (
    <div style={{ display: 'flex', gap: '2px' }}>
      {[1,2,3,4,5].map(i => <StarIcon key={i} filled={i <= Math.round(rating)} size={size} />)}
    </div>
  )
}

function formatDate(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  })
}

// Build 30-day view data from timestamps
function buildViewsChartData(viewRows) {
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (29 - i))
    return d.toISOString().split('T')[0]
  })
  const counts = {}
  days.forEach(d => { counts[d] = 0 })
  viewRows.forEach(v => {
    const day = v.viewed_at.split('T')[0]
    if (counts[day] !== undefined) counts[day]++
  })
  return days.map(d => counts[d])
}

// Mock chart data for dev mode
function mockViewsData() {
  return Array.from({ length: 30 }, (_, i) =>
    Math.floor(180 + Math.random() * 80 + i * 18 + Math.random() * 40)
  )
}

// ─── Nav items ────────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { key: 'overview',   label: 'Overview',      icon: '📊', pro: false },
  { key: 'reviews',    label: 'Reviews',        icon: '💬', pro: false },
  { key: 'listing',    label: 'Listing Info',   icon: '✏️', pro: false },
  { key: 'analytics',  label: 'Analytics',      icon: '📈', pro: true  },
  { key: 'insights',   label: 'Insights',       icon: '🔬', pro: true  },
]

// ─── Review Card ──────────────────────────────────────────────────────────────

function ReviewCard({ review }) {
  const [responding, setResponding]   = useState(false)
  const [response,   setResponse]     = useState('')
  const [submitted,  setSubmitted]    = useState(false)
  const [savedResp,  setSavedResp]    = useState(review.response || null)
  const { user } = useAuth()

  async function handleSubmit() {
    if (!response.trim()) return
    if (isSupabaseReady() && user) {
      const { error } = await respondToReview(review.id, user.id, response.trim())
      if (error) { alert('Error saving response: ' + error.message); return }
    }
    setSavedResp(response.trim())
    setSubmitted(true)
    setResponding(false)
  }

  const username = review.profiles?.username || review.userName || 'Anonymous'
  const avatar   = review.profiles?.avatar_url || review.userAvatar || null
  const verified = review.profiles?.verified || review.userVerified || false
  const date     = review.created_at
    ? new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : formatDate(review.date)

  return (
    <div className="dashboard-review">
      <div className="dashboard-review__header">
        <div className="dashboard-review__user">
          {avatar
            ? <img src={avatar} alt={username} className={`dashboard-review__avatar${verified ? ' dashboard-review__avatar--verified' : ''}`} />
            : (
              <div className={`dashboard-review__avatar${verified ? ' dashboard-review__avatar--verified' : ''}`}
                style={{ background: 'var(--color-bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                {username[0]?.toUpperCase()}
              </div>
            )
          }
          <div>
            <div className="dashboard-review__username">
              {username}
              {verified && <span className="dashboard-review__ranter" style={{ marginLeft: '6px' }}>RANTER</span>}
            </div>
          </div>
        </div>
        <span className="dashboard-review__date">{date}</span>
      </div>

      <div className="dashboard-review__stars">
        <Stars rating={review.rating} size={12} />
      </div>

      <div className="dashboard-review__title">{review.title}</div>
      <div className="dashboard-review__body">{review.body}</div>

      {/* Existing response */}
      {savedResp && !responding && (
        <div className="dashboard-review__response">
          <div className="dashboard-review__response-label">Your response</div>
          <div className="dashboard-review__response-text">{savedResp}</div>
        </div>
      )}

      {/* Respond button / form */}
      {!savedResp && !responding && (
        <button className="dashboard-review__respond-btn" onClick={() => setResponding(true)}>
          Respond →
        </button>
      )}

      {responding && (
        <div className="dashboard-review__respond-form">
          <textarea
            className="dashboard-review__respond-textarea"
            placeholder="Write a response to this review…"
            value={response}
            onChange={e => setResponse(e.target.value)}
            autoFocus
          />
          <div className="dashboard-review__respond-actions">
            <button className="dashboard-review__respond-cancel" onClick={() => setResponding(false)}>
              Cancel
            </button>
            <button
              className="dashboard-review__respond-submit"
              onClick={handleSubmit}
              disabled={!response.trim()}
            >
              Post response
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Locked Pro panel ─────────────────────────────────────────────────────────

function LockedPanel({ title, body, fakeContent, onUpgrade, upgrading }) {
  return (
    <div className="dashboard-locked-panel">
      <div className="dashboard-locked-panel__blur-content">
        {fakeContent}
      </div>
      <div className="dashboard-locked-panel__overlay">
        <div className="dashboard-locked-panel__icon">🔒</div>
        <div className="dashboard-locked-panel__title">{title}</div>
        <div className="dashboard-locked-panel__body">{body}</div>
        <button
          className="dashboard-locked-panel__btn"
          onClick={onUpgrade}
          disabled={upgrading}
        >
          {upgrading ? 'Redirecting…' : 'Upgrade to Pro'}
        </button>
      </div>
    </div>
  )
}

// ─── DashboardPage ────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user, profile, isLoggedIn, isBusiness, isPro, loading, refreshProfile } = useAuth()
  const navigate      = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { startUpgrade, loading: upgrading } = useUpgrade()

  const [activeTab,    setActiveTab]    = useState('overview')
  const [restaurant,   setRestaurant]   = useState(null)
  const [reviews,      setReviews]      = useState([])
  const [viewsData,    setViewsData]    = useState([])
  const [dataLoading,  setDataLoading]  = useState(true)
  const [listingForm,  setListingForm]  = useState(null)
  const [listingSaving, setListingSaving] = useState(false)
  const [listingSaved,  setListingSaved]  = useState(false)
  const [showUpgradedBanner, setShowUpgradedBanner] = useState(false)

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !isLoggedIn) navigate('/')
  }, [loading, isLoggedIn, navigate])

  // Handle Stripe success redirect
  useEffect(() => {
    if (searchParams.get('upgraded') === '1') {
      setShowUpgradedBanner(true)
      setSearchParams({}, { replace: true })
      refreshProfile()
      setTimeout(() => setShowUpgradedBanner(false), 6000)
    }
  }, [searchParams, setSearchParams, refreshProfile])

  // Load restaurant + reviews
  useEffect(() => {
    if (!user) return

    async function load() {
      setDataLoading(true)

      if (isSupabaseReady()) {
        // Real data path
        const { data: rest } = await getRestaurantByOwner(user.id)
        if (rest) {
          setRestaurant(rest)
          setListingForm({ name: rest.name || '', cuisine: rest.cuisine || '', address: rest.address || '', phone: rest.phone || '', website: rest.website || '' })
          const { data: revs }  = await getReviewsByRestaurant(rest.id)
          const { data: views } = await getRestaurantViewsLast30Days(rest.id)
          setReviews(revs || [])
          setViewsData(buildViewsChartData(views || []))
        }
      } else {
        // Dev mode — use mock data for the first claimed restaurant
        const mockRest = mockRestaurants.find(r => r.claimed)
        if (mockRest) {
          setRestaurant(mockRest)
          setListingForm({ name: mockRest.name || '', cuisine: mockRest.cuisine || '', address: mockRest.address || '', phone: mockRest.phone || '', website: mockRest.website || '' })
          setReviews(mockReviews.filter(r => r.restaurantId === mockRest.id))
          setViewsData(mockViewsData())
        }
      }

      setDataLoading(false)
    }

    load()
  }, [user])

  // ── Derived stats ──────────────────────────────────────────────────────────
  const avgRating = useMemo(() => {
    if (!reviews.length) return 0
    return (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
  }, [reviews])

  const ratingBreakdown = useMemo(() => {
    const b = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    reviews.forEach(r => { b[r.rating] = (b[r.rating] || 0) + 1 })
    return b
  }, [reviews])

  const monthlyViews = useMemo(() => viewsData.reduce((s, v) => s + v, 0), [viewsData])

  const maxViews = useMemo(() => Math.max(...viewsData, 1), [viewsData])

  // ── Loading / empty states ─────────────────────────────────────────────────
  if (loading || dataLoading) {
    return (
      <div className="dashboard">
        <div style={{ gridColumn: '1/-1', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
            Loading dashboard…
          </div>
        </div>
      </div>
    )
  }

  // Not a business account
  if (!isBusiness && isSupabaseReady()) {
    return (
      <div className="dashboard">
        <div className="dashboard-main" style={{ gridColumn: '1/-1' }}>
          <div className="dashboard-empty">
            <div className="dashboard-empty__icon">🏪</div>
            <div className="dashboard-empty__title">This is for restaurant owners.</div>
            <div className="dashboard-empty__body">
              Your account is set up as a foodie. To access the business dashboard, create a separate restaurant account or contact support.
            </div>
            <Link to="/" className="dashboard-empty__btn" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
              ← Back to listings
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Business account but no claimed restaurant
  if (!restaurant) {
    return (
      <div className="dashboard">
        <div className="dashboard-main" style={{ gridColumn: '1/-1' }}>
          <div className="dashboard-empty">
            <div className="dashboard-empty__icon">📍</div>
            <div className="dashboard-empty__title">No listing claimed yet.</div>
            <div className="dashboard-empty__body">
              Find your restaurant on Restau-RANT and claim it to get access to your dashboard.
            </div>
            <button className="dashboard-empty__btn" onClick={() => navigate('/')}>
              Find my restaurant →
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── Full dashboard ─────────────────────────────────────────────────────────
  return (
    <div className="dashboard">

      {/* ── Pro upgrade success banner ── */}
      {showUpgradedBanner && (
        <div style={{
          position: 'fixed', top: 'calc(var(--navbar-height) + var(--preview-banner-height, 0px) + 12px)',
          left: '50%', transform: 'translateX(-50%)',
          background: 'var(--color-accent)', color: '#0e0e0e',
          padding: '10px 24px', borderRadius: '999px',
          fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', fontWeight: 600,
          zIndex: 9999, whiteSpace: 'nowrap',
          boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
        }}>
          ⚡ You're now on Pro — welcome aboard!
        </div>
      )}

      {/* ── Sidebar ── */}
      <aside className="dashboard-sidebar">
        <div className="dashboard-sidebar__restaurant">
          <div className="dashboard-sidebar__restaurant-name">{restaurant.name}</div>
          <div className="dashboard-sidebar__restaurant-meta">Business account</div>
        </div>

        <div className="dashboard-sidebar__label">Menu</div>
        {NAV_ITEMS.map(item => (
          <button
            key={item.key}
            className={`dashboard-nav__item${activeTab === item.key ? ' dashboard-nav__item--active' : ''}${item.pro ? ' dashboard-nav__item--pro' : ''}`}
            onClick={() => setActiveTab(item.key)}
          >
            <span className="dashboard-nav__icon">{item.icon}</span>
            {item.label}
            {item.pro && (
              <span style={{ marginLeft: 'auto', fontSize: '9px', fontFamily: 'var(--font-mono)', background: 'rgba(232,255,71,0.1)', color: 'var(--color-accent)', padding: '1px 6px', borderRadius: '999px', letterSpacing: '0.06em' }}>
                PRO
              </span>
            )}
          </button>
        ))}

        {!isPro && (
          <div className="dashboard-sidebar__upgrade">
            <div className="dashboard-sidebar__upgrade-title">⚡ Upgrade to Pro</div>
            <div className="dashboard-sidebar__upgrade-body">
              Unlock advanced analytics, customer insights, and promoted placement.
            </div>
            <button
              className="dashboard-sidebar__upgrade-btn"
              onClick={() => startUpgrade('monthly')}
              disabled={upgrading}
            >
              {upgrading ? 'Redirecting…' : 'Upgrade — $50/mo'}
            </button>
            <button
              className="dashboard-sidebar__upgrade-btn"
              style={{ marginTop: 'var(--space-2)', background: 'transparent', border: '1px solid rgba(232,255,71,0.3)', color: 'var(--color-accent)' }}
              onClick={() => startUpgrade('yearly')}
              disabled={upgrading}
            >
              $500/yr — 2 months free
            </button>
          </div>
        )}
      </aside>

      {/* ── Main ── */}
      <main className="dashboard-main">

        {/* Header */}
        <div className="dashboard-header">
          <div className="dashboard-header__left">
            <div className="dashboard-header__eyebrow">Dashboard · Overview</div>
            <div className="dashboard-header__title">
              {restaurant.name}
              {restaurant.verified
                ? <span className="dashboard-header__verified-badge">✓ Verified</span>
                : <span className="dashboard-header__claimed-badge">Claimed</span>
              }
            </div>
          </div>
          <div className="dashboard-header__date-range">Last 30 days</div>
        </div>

        {/* ── Overview tab ── */}
        {(activeTab === 'overview') && (
          <>
            {/* Stat cards */}
            <div className="dashboard-stats">
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-card__label">Monthly Views</div>
                <div className="dashboard-stat-card__value">{monthlyViews.toLocaleString()}</div>
                <span className="dashboard-stat-card__change dashboard-stat-card__change--up">+12.4% vs last mo</span>
              </div>
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-card__label">Total Rants</div>
                <div className="dashboard-stat-card__value">{reviews.length}</div>
                <span className="dashboard-stat-card__change dashboard-stat-card__change--up">+8.1% vs last mo</span>
              </div>
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-card__label">Avg Rating</div>
                <div className="dashboard-stat-card__value">{avgRating}</div>
                <span className="dashboard-stat-card__change dashboard-stat-card__change--up">+0.2 vs last mo</span>
              </div>
              {/* Locked Pro stat */}
              <div className="dashboard-stat-card dashboard-stat-card--locked">
                <div className="dashboard-stat-card__label">Helpful Votes</div>
                <div className="dashboard-stat-card__value" style={{ filter: 'blur(6px)' }}>9,999</div>
                <div className="dashboard-stat-card__lock">
                  <span className="dashboard-stat-card__lock-icon">🔒</span>
                  <span className="dashboard-stat-card__lock-label">Pro feature</span>
                </div>
              </div>
            </div>

            {/* Chart + breakdown */}
            <div className="dashboard-grid">
              {/* Views chart */}
              <div className="dashboard-panel">
                <div className="dashboard-panel__header">
                  <span className="dashboard-panel__title">Page Views — Last 30 days</span>
                </div>
                <div className="dashboard-chart">
                  {viewsData.map((v, i) => (
                    <div key={i} className="dashboard-chart__bar-wrap">
                      <div
                        className={`dashboard-chart__bar${i === viewsData.length - 1 ? ' dashboard-chart__bar--today' : ''}`}
                        style={{
                          height: `${(v / maxViews) * 100}%`,
                          background: `rgba(232, 255, 71, ${0.25 + (i / viewsData.length) * 0.75})`,
                        }}
                        title={`Day ${i + 1}: ${v} views`}
                      />
                    </div>
                  ))}
                </div>
                <div className="dashboard-chart__x-labels">
                  <span className="dashboard-chart__x-label">30 days ago</span>
                  <span className="dashboard-chart__x-label">15 days ago</span>
                  <span className="dashboard-chart__x-label">Today</span>
                </div>
              </div>

              {/* Rating breakdown */}
              <div className="dashboard-panel">
                <div className="dashboard-panel__header">
                  <span className="dashboard-panel__title">Ratings</span>
                </div>
                <div className="dashboard-rating-score">{avgRating}</div>
                <div className="dashboard-rating-total">{reviews.length} total rants</div>
                <div className="dashboard-breakdown">
                  {[5, 4, 3, 2, 1].map(star => {
                    const count = ratingBreakdown[star] || 0
                    const pct   = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0
                    return (
                      <div key={star} className="dashboard-breakdown__row">
                        <span className="dashboard-breakdown__label">{star}</span>
                        <div className="dashboard-breakdown__track">
                          <div className="dashboard-breakdown__fill" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="dashboard-breakdown__count">{count}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Recent reviews + locked insights */}
            <div className="dashboard-grid">
              <div className="dashboard-panel">
                <div className="dashboard-panel__header">
                  <span className="dashboard-panel__title">Most Recent Rants</span>
                  <span className="dashboard-panel__count">{reviews.length} total</span>
                </div>
                {reviews.length === 0 && (
                  <div style={{ textAlign: 'center', padding: 'var(--space-10)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                    No rants yet.
                  </div>
                )}
                {reviews.slice(0, 3).map(review => (
                  <ReviewCard key={review.id} review={review} />
                ))}
                {reviews.length > 3 && (
                  <button
                    onClick={() => setActiveTab('reviews')}
                    style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-accent)', background: 'none', border: 'none', cursor: 'pointer', marginTop: 'var(--space-2)' }}
                  >
                    View all {reviews.length} rants →
                  </button>
                )}
              </div>

              {/* Locked: Customer Insights */}
              <LockedPanel
                title="Customer Insights"
                body="Upgrade to Pro to see who's visiting, when they come, and what they search."
                onUpgrade={() => startUpgrade('monthly')}
                upgrading={upgrading}
                fakeContent={
                  <div>
                    <div className="dashboard-panel__header">
                      <span className="dashboard-panel__title">Customer Insights</span>
                    </div>
                    {[
                      ['Repeat visitors',        '68%'],
                      ['Avg visit frequency',    '2.3x / mo'],
                      ['Peak day',               'Saturday'],
                      ['Top search term',        'korean bbq'],
                      ['Conversion from search', '34%'],
                    ].map(([label, val]) => (
                      <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-3) 0', borderBottom: '1px solid var(--color-border)' }}>
                        <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>{label}</span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)' }}>{val}</span>
                      </div>
                    ))}
                  </div>
                }
              />
            </div>
          </>
        )}

        {/* ── Reviews tab ── */}
        {activeTab === 'reviews' && (
          <div className="dashboard-panel">
            <div className="dashboard-panel__header">
              <span className="dashboard-panel__title">All Rants</span>
              <span className="dashboard-panel__count">{reviews.length} total</span>
            </div>
            {reviews.length === 0
              ? <div style={{ textAlign: 'center', padding: 'var(--space-12)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>No rants yet.</div>
              : reviews.map(review => <ReviewCard key={review.id} review={review} />)
            }
          </div>
        )}

        {/* ── Listing Info tab ── */}
        {activeTab === 'listing' && listingForm && (
          <div className="dashboard-panel">
            <div className="dashboard-panel__header">
              <span className="dashboard-panel__title">Listing Info</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {[
                { key: 'name',    label: 'Restaurant name' },
                { key: 'cuisine', label: 'Cuisine'         },
                { key: 'address', label: 'Address'         },
                { key: 'phone',   label: 'Phone'           },
                { key: 'website', label: 'Website'         },
              ].map(({ key, label }) => (
                <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                  <label style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                    {label}
                  </label>
                  <input
                    type="text"
                    value={listingForm[key]}
                    onChange={e => setListingForm(f => ({ ...f, [key]: e.target.value }))}
                    style={{
                      height: '40px', background: 'var(--color-bg-elevated)',
                      border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)',
                      padding: '0 var(--space-3)', color: 'var(--color-text-primary)',
                      fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', outline: 'none',
                    }}
                    onFocus={e => e.target.style.borderColor = 'var(--color-accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
                  />
                </div>
              ))}
              <div style={{ paddingTop: 'var(--space-2)', display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                <button
                  disabled={listingSaving}
                  onClick={async () => {
                    if (!restaurant?.id || !isSupabaseReady()) return
                    setListingSaving(true)
                    setListingSaved(false)
                    const { error } = await supabase
                      .from('restaurants')
                      .update({
                        name:    listingForm.name.trim(),
                        cuisine: listingForm.cuisine.trim(),
                        address: listingForm.address.trim(),
                        phone:   listingForm.phone.trim(),
                        website: listingForm.website.trim(),
                      })
                      .eq('id', restaurant.id)
                    setListingSaving(false)
                    if (!error) setListingSaved(true)
                    else alert('Error saving: ' + error.message)
                  }}
                  style={{
                    height: '40px', padding: '0 var(--space-6)',
                    background: 'var(--color-accent)', color: 'var(--color-text-inverse)',
                    fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', fontWeight: 700,
                    border: 'none', borderRadius: '999px', cursor: listingSaving ? 'not-allowed' : 'pointer',
                    opacity: listingSaving ? 0.7 : 1,
                  }}
                >
                  {listingSaving ? 'Saving…' : 'Save changes'}
                </button>
                {listingSaved && (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-accent)' }}>
                    ✓ Saved
                  </span>
                )}
              </div>
              <p style={{ marginTop: 'var(--space-1)', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--color-text-secondary)' }}>
                Changes will reflect on your public listing within a few minutes.
              </p>
            </div>
          </div>
        )}

        {/* ── Pro tabs (locked) ── */}
        {(activeTab === 'analytics' || activeTab === 'insights') && !isPro && (
          <div className="dashboard-grid dashboard-grid--full">
            <LockedPanel
              title={activeTab === 'analytics' ? 'Full Analytics' : 'Customer Insights'}
              body={activeTab === 'analytics'
                ? 'Upgrade to Pro to see traffic trends, referral sources, peak hours, and month-over-month growth.'
                : 'Upgrade to Pro to understand your audience — repeat visitor rate, search terms, visit frequency, and more.'
              }
              fakeContent={
                <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text-secondary)' }}>Chart data</span>
                </div>
              }
              onUpgrade={() => startUpgrade('monthly')}
              upgrading={upgrading}
            />
          </div>
        )}

      </main>
    </div>
  )
}