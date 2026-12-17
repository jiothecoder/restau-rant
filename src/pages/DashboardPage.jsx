import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useUpgrade } from '../hooks/useUpgrade'
import { isNativeApp } from '../lib/platform'
import { useSEO } from '../hooks/useSEO'
import {
  getRestaurantByOwner,
  getReviewsByRestaurant,
  getRestaurantViewsLast30Days,
  respondToReview,
  isSupabaseReady,
  supabase,
} from '../services/supabase'
import { IconChartBar, IconMessageSquare, IconEdit, IconTrendingUp, IconMicroscope, IconLock, IconStore, IconMapPin, IconCheck } from '../components/ui/Icons'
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

function responseOf(review) {
  const rr = Array.isArray(review.review_responses) ? review.review_responses[0] : review.review_responses
  return rr?.body || review.response || null
}

// "+12%" / "-8%" vs previous period; null when there is nothing to compare against
function pctChange(cur, prev) {
  if (!prev) return null
  const pct = Math.round(((cur - prev) / prev) * 100)
  return { text: `${pct >= 0 ? '+' : ''}${pct}% vs prev 30d`, up: pct >= 0 }
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAY_KEYS = [
  { key: 'mon', label: 'Mon' }, { key: 'tue', label: 'Tue' }, { key: 'wed', label: 'Wed' },
  { key: 'thu', label: 'Thu' }, { key: 'fri', label: 'Fri' }, { key: 'sat', label: 'Sat' }, { key: 'sun', label: 'Sun' },
]

function hourLabel(h) {
  const suffix = h >= 12 ? 'pm' : 'am'
  return `${h % 12 === 0 ? 12 : h % 12}${suffix}`
}

// ─── Nav items ────────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { key: 'overview',   label: 'Overview',      icon: 'chart', pro: false },
  { key: 'reviews',    label: 'Reviews',        icon: 'message', pro: false },
  { key: 'listing',    label: 'Listing Info',   icon: 'edit', pro: false },
  { key: 'analytics',  label: 'Analytics',      icon: 'trending', pro: true  },
  { key: 'insights',   label: 'Insights',       icon: 'micro', pro: true  },
]

// ─── Review Card ──────────────────────────────────────────────────────────────

export function ReviewCard({ review, onResponded }) {
  const [responding, setResponding]   = useState(false)
  const [response,   setResponse]     = useState('')
  const [saving,     setSaving]       = useState(false)
  const [respError, setRespError]     = useState('')
  const [savedResp,  setSavedResp]    = useState(responseOf(review))
  const { user } = useAuth()

  async function handleSubmit() {
    if (!response.trim()) return
    setRespError('')
    setSaving(true)
    if (isSupabaseReady() && user) {
      const { error } = await respondToReview(review.id, user.id, response.trim())
      if (error) { setSaving(false); setRespError('Could not save response: ' + error.message); return }
    }
    setSaving(false)
    setSavedResp(response.trim())
    setResponding(false)
    onResponded?.(review.id, response.trim())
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
              {verified && <span className="dashboard-review__ranter" style={{ marginLeft: '6px' }}>Verified</span>}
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
          <button className="dashboard-review__respond-btn" style={{ marginTop: 'var(--space-2)' }}
            onClick={() => { setResponse(savedResp); setResponding(true) }}>
            Edit response
          </button>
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
          {respError && (
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: '#ff6b6b', marginTop: 'var(--space-2)' }}>{respError}</div>
          )}
          <div className="dashboard-review__respond-actions">
            <button className="dashboard-review__respond-cancel" onClick={() => setResponding(false)}>
              Cancel
            </button>
            <button
              className="dashboard-review__respond-submit"
              onClick={handleSubmit}
              disabled={!response.trim() || saving}
            >
              {saving ? 'Saving…' : 'Post response'}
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
        <div className="dashboard-locked-panel__icon" style={{display:"flex",justifyContent:"center",color:"var(--color-text-secondary)"}}><IconLock size={24}/></div>
        <div className="dashboard-locked-panel__title">{title}</div>
        <div className="dashboard-locked-panel__body">{isNativeApp ? 'This is a Pro feature.' : body}</div>
        {!isNativeApp && (
          <button
            className="dashboard-locked-panel__btn"
            onClick={onUpgrade}
            disabled={upgrading}
          >
            {upgrading ? 'Redirecting…' : 'Upgrade to Pro'}
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Pro: Analytics tab ───────────────────────────────────────────────────────

function BarRow({ label, value, max, suffix = '' }) {
  return (
    <div className="dashboard-breakdown__row">
      <span className="dashboard-breakdown__label" style={{ width: '44px' }}>{label}</span>
      <div className="dashboard-breakdown__track">
        <div className="dashboard-breakdown__fill" style={{ width: `${max > 0 ? Math.round((value / max) * 100) : 0}%` }} />
      </div>
      <span className="dashboard-breakdown__count" style={{ width: '56px' }}>{value}{suffix}</span>
    </div>
  )
}

export function AnalyticsTab({ viewsData, viewRows, prevViews, reviews }) {
  const total   = viewsData.reduce((s, v) => s + v, 0)
  const maxDay  = Math.max(...viewsData, 1)
  const bestIdx = viewsData.indexOf(Math.max(...viewsData))
  const bestDate = new Date()
  bestDate.setDate(bestDate.getDate() - (29 - bestIdx))
  const change = pctChange(total, prevViews)

  const byWeekday = Array(7).fill(0)
  const byHour    = Array(24).fill(0)
  viewRows.forEach(v => {
    const d = new Date(v.viewed_at)
    byWeekday[d.getDay()]++
    byHour[d.getHours()]++
  })
  const maxWeekday = Math.max(...byWeekday, 1)
  const topHours = byHour.map((c, h) => ({ h, c })).filter(x => x.c > 0).sort((a, b) => b.c - a.c).slice(0, 3)

  // Average rating for each of the last 8 weeks
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const end = new Date(); end.setDate(end.getDate() - (7 * (7 - i)))
    const start = new Date(end); start.setDate(start.getDate() - 7)
    const inWeek = reviews.filter(r => { const t = new Date(r.created_at); return t > start && t <= end })
    return { label: `${end.getMonth() + 1}/${end.getDate()}`, count: inWeek.length,
             avg: inWeek.length ? inWeek.reduce((s, r) => s + r.rating, 0) / inWeek.length : null }
  })

  return (
    <>
      <div className="dashboard-stats">
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__label">Views (30 days)</div>
          <div className="dashboard-stat-card__value">{total.toLocaleString()}</div>
          {change && <span className={`dashboard-stat-card__change dashboard-stat-card__change--${change.up ? 'up' : 'neutral'}`}>{change.text}</span>}
        </div>
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__label">Avg per day</div>
          <div className="dashboard-stat-card__value">{(total / 30).toFixed(1)}</div>
        </div>
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__label">Best day</div>
          <div className="dashboard-stat-card__value">{total ? Math.max(...viewsData) : '—'}</div>
          {total > 0 && <span className="dashboard-stat-card__change dashboard-stat-card__change--neutral">
            {bestDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>}
        </div>
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__label">Peak time</div>
          <div className="dashboard-stat-card__value" style={{ fontSize: 'var(--text-xl)' }}>
            {topHours[0] ? hourLabel(topHours[0].h) : '—'}
          </div>
        </div>
      </div>

      <div className="dashboard-grid dashboard-grid--full">
        <div className="dashboard-panel">
          <div className="dashboard-panel__header"><span className="dashboard-panel__title">Daily views — last 30 days</span></div>
          <div className="dashboard-chart">
            {viewsData.map((v, i) => (
              <div key={i} className="dashboard-chart__bar-wrap">
                <div className="dashboard-chart__bar"
                  style={{ height: `${(v / maxDay) * 100}%`, background: `rgba(249, 115, 22, ${0.25 + (i / viewsData.length) * 0.75})` }}
                  title={`${v} views`} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="dashboard-panel">
          <div className="dashboard-panel__header"><span className="dashboard-panel__title">Views by day of week</span></div>
          <div className="dashboard-breakdown">
            {[1, 2, 3, 4, 5, 6, 0].map(d => <BarRow key={d} label={WEEKDAYS[d]} value={byWeekday[d]} max={maxWeekday} />)}
          </div>
          {topHours.length > 0 && (
            <p style={{ marginTop: 'var(--space-4)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
              Busiest hours: {topHours.map(t => `${hourLabel(t.h)} (${t.c})`).join(' · ')}
            </p>
          )}
        </div>
        <div className="dashboard-panel">
          <div className="dashboard-panel__header"><span className="dashboard-panel__title">Weekly rating trend</span></div>
          <div className="dashboard-breakdown">
            {weeks.map(w => (
              <div key={w.label} className="dashboard-breakdown__row">
                <span className="dashboard-breakdown__label" style={{ width: '44px' }}>{w.label}</span>
                <div className="dashboard-breakdown__track">
                  <div className="dashboard-breakdown__fill" style={{ width: `${w.avg ? (w.avg / 5) * 100 : 0}%` }} />
                </div>
                <span className="dashboard-breakdown__count" style={{ width: '56px' }}>{w.avg ? w.avg.toFixed(1) : '—'}</span>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 'var(--space-4)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
            Average rating of rants posted each week.
          </p>
        </div>
      </div>
    </>
  )
}

// ─── Pro: Insights tab ────────────────────────────────────────────────────────

export function InsightsTab({ reviews, onResponded }) {
  const responded   = reviews.filter(r => responseOf(r)).length
  const responseRate = reviews.length ? Math.round((responded / reviews.length) * 100) : 0
  const verifiedShare = reviews.length ? Math.round((reviews.filter(r => r.profiles?.verified).length / reviews.length) * 100) : 0

  const categories = [
    { key: 'food_rating', label: 'Food' }, { key: 'service_rating', label: 'Service' },
    { key: 'ambiance_rating', label: 'Ambiance' }, { key: 'value_rating', label: 'Value' },
  ].map(c => {
    const vals = reviews.map(r => r[c.key]).filter(Boolean)
    return { ...c, avg: vals.length ? vals.reduce((s, v) => s + v, 0) / vals.length : null, n: vals.length }
  })

  const needsReply = reviews.filter(r => r.rating <= 3 && !responseOf(r)).slice(0, 5)
  const topHelpful = [...reviews].filter(r => r.helpful_count > 0).sort((a, b) => b.helpful_count - a.helpful_count).slice(0, 3)

  return (
    <>
      <div className="dashboard-stats">
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__label">Response rate</div>
          <div className="dashboard-stat-card__value">{responseRate}%</div>
          <span className="dashboard-stat-card__change dashboard-stat-card__change--neutral">{responded} of {reviews.length} replied</span>
        </div>
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__label">RANTER reviews</div>
          <div className="dashboard-stat-card__value">{verifiedShare}%</div>
          <span className="dashboard-stat-card__change dashboard-stat-card__change--neutral">from reviewers</span>
        </div>
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__label">Helpful votes</div>
          <div className="dashboard-stat-card__value">{reviews.reduce((s, r) => s + (r.helpful_count || 0), 0)}</div>
        </div>
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__label">Need a reply</div>
          <div className="dashboard-stat-card__value">{needsReply.length}</div>
          <span className="dashboard-stat-card__change dashboard-stat-card__change--neutral">3★ and under</span>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="dashboard-panel">
          <div className="dashboard-panel__header"><span className="dashboard-panel__title">What diners rate</span></div>
          {categories.every(c => c.avg === null)
            ? <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>No category ratings yet.</p>
            : (
              <div className="dashboard-breakdown">
                {categories.map(c => (
                  <div key={c.key} className="dashboard-breakdown__row">
                    <span className="dashboard-breakdown__label" style={{ width: '72px' }}>{c.label}</span>
                    <div className="dashboard-breakdown__track">
                      <div className="dashboard-breakdown__fill" style={{ width: `${c.avg ? (c.avg / 5) * 100 : 0}%` }} />
                    </div>
                    <span className="dashboard-breakdown__count" style={{ width: '40px' }}>{c.avg ? c.avg.toFixed(1) : '—'}</span>
                  </div>
                ))}
              </div>
            )}
        </div>
        <div className="dashboard-panel">
          <div className="dashboard-panel__header"><span className="dashboard-panel__title">Most helpful rants</span></div>
          {topHelpful.length === 0
            ? <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>No helpful votes yet.</p>
            : topHelpful.map(r => (
              <div key={r.id} style={{ padding: 'var(--space-3) 0', borderBottom: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)' }}>{r.title}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                  {r.helpful_count} helpful · {r.rating}★
                </div>
              </div>
            ))}
        </div>
      </div>

      {needsReply.length > 0 && (
        <div className="dashboard-panel">
          <div className="dashboard-panel__header"><span className="dashboard-panel__title">Worth a reply</span></div>
          {needsReply.map(r => <ReviewCard key={r.id} review={r} onResponded={onResponded} />)}
        </div>
      )}
    </>
  )
}

// ─── DashboardPage ────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user, profile, isLoggedIn, isBusiness, isPro, loading, refreshProfile } = useAuth()
  const navigate      = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { startUpgrade, loading: upgrading } = useUpgrade()

  useSEO({
    title:       'Restaurant Dashboard — Restau-RANT',
    description: 'Manage your Minneapolis restaurant listing, respond to reviews, and track your performance on Restau-RANT.',
  })

  const [activeTab,    setActiveTab]    = useState('overview')
  const [restaurant,   setRestaurant]   = useState(null)
  const [reviews,      setReviews]      = useState([])
  const [viewsData,    setViewsData]    = useState([])
  const [viewRows,     setViewRows]     = useState([])
  const [prevViews,    setPrevViews]    = useState(0)
  const [dataLoading,  setDataLoading]  = useState(true)
  const [listingForm,  setListingForm]  = useState(null)
  const [listingSaving, setListingSaving] = useState(false)
  const [listingSaved,  setListingSaved]  = useState(false)
  const [listingError,  setListingError]  = useState('')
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
        const { data: rest } = await getRestaurantByOwner(user.id)
        if (rest) {
          setRestaurant(rest)
          setListingForm({
            name: rest.name || '', cuisine: rest.cuisine || '', address: rest.address || '',
            phone: rest.phone || '', website: rest.website || '',
            description: rest.kitchen_description || '', hours: rest.hours || {},
          })
          const { data: revs }  = await getReviewsByRestaurant(rest.id)
          const { data: views } = await getRestaurantViewsLast30Days(rest.id, 60)
          const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000
          const all    = views || []
          const recent = all.filter(v => new Date(v.viewed_at).getTime() >= cutoff)
          setReviews(revs || [])
          setViewRows(recent)
          setPrevViews(all.length - recent.length)
          setViewsData(buildViewsChartData(recent))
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

  const handleResponded = (reviewId, body) =>
    setReviews(rs => rs.map(r => r.id === reviewId ? { ...r, review_responses: { body } } : r))

  const helpfulVotes = useMemo(() => reviews.reduce((s, r) => s + (r.helpful_count || 0), 0), [reviews])
  const recentRants  = useMemo(() => {
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000
    return reviews.filter(r => new Date(r.created_at).getTime() >= cutoff).length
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
            <div className="dashboard-empty__icon" style={{display:"flex",justifyContent:"center",color:"var(--color-text-secondary)"}}><IconStore size={28}/></div>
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
            <div className="dashboard-empty__icon" style={{display:"flex",justifyContent:"center",color:"var(--color-text-secondary)"}}><IconMapPin size={28}/></div>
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
          background: 'var(--color-accent)', color: 'var(--color-text-inverse)',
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
          <div className="dashboard-sidebar__restaurant-meta">{isPro ? 'Pro account' : 'Free account'}</div>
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
              <span style={{ marginLeft: 'auto', fontSize: '9px', fontFamily: 'var(--font-mono)', background: 'rgba(249,115,22,0.1)', color: 'var(--color-accent)', padding: '1px 6px', borderRadius: '999px', letterSpacing: '0.06em' }}>
                PRO
              </span>
            )}
          </button>
        ))}

        {!isPro && !isNativeApp && (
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
              style={{ marginTop: 'var(--space-2)', background: 'transparent', border: '1px solid rgba(249,115,22,0.3)', color: 'var(--color-accent)' }}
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
                ? <span className="dashboard-header__verified-badge"><IconCheck size={11} />&nbsp;Verified</span>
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
                {pctChange(monthlyViews, prevViews) && (
                  <span className={`dashboard-stat-card__change dashboard-stat-card__change--${pctChange(monthlyViews, prevViews).up ? 'up' : 'neutral'}`}>
                    {pctChange(monthlyViews, prevViews).text}
                  </span>
                )}
              </div>
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-card__label">Total Rants</div>
                <div className="dashboard-stat-card__value">{reviews.length}</div>
                <span className="dashboard-stat-card__change dashboard-stat-card__change--neutral">{recentRants} in last 30 days</span>
              </div>
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-card__label">Avg Rating</div>
                <div className="dashboard-stat-card__value">{avgRating}</div>
                <span className="dashboard-stat-card__change dashboard-stat-card__change--neutral">{reviews.length} rating{reviews.length === 1 ? '' : 's'}</span>
              </div>
              {isPro ? (
                <div className="dashboard-stat-card">
                  <div className="dashboard-stat-card__label">Helpful Votes</div>
                  <div className="dashboard-stat-card__value">{helpfulVotes}</div>
                </div>
              ) : (
                <div className="dashboard-stat-card dashboard-stat-card--locked">
                  <div className="dashboard-stat-card__label">Helpful Votes</div>
                  <div className="dashboard-stat-card__value" style={{ filter: 'blur(6px)' }}>9,999</div>
                  <div className="dashboard-stat-card__lock">
                    <span className="dashboard-stat-card__lock-icon" style={{display:"inline-flex",verticalAlign:"middle"}}><IconLock size={12}/></span>
                    <span className="dashboard-stat-card__lock-label">Pro feature</span>
                  </div>
                </div>
              )}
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
                          background: `rgba(249, 115, 22, ${0.25 + (i / viewsData.length) * 0.75})`,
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
                  <ReviewCard key={review.id} review={review} onResponded={handleResponded} />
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

              {/* Customer Insights teaser (free) / summary (Pro) */}
              {isPro ? (
                <div className="dashboard-panel">
                  <div className="dashboard-panel__header"><span className="dashboard-panel__title">Pro Insights</span></div>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-4)' }}>
                    Traffic patterns, rating trends, and reviews that need a reply.
                  </p>
                  <button className="dashboard-locked-panel__btn" onClick={() => setActiveTab('analytics')}>Open Analytics →</button>
                </div>
              ) : (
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
              )}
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
              : reviews.map(review => <ReviewCard key={review.id} review={review} onResponded={handleResponded} />)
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <label style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                  Your story (shown in From the Kitchen)
                </label>
                <textarea
                  value={listingForm.description}
                  onChange={e => setListingForm(f => ({ ...f, description: e.target.value }))}
                  rows={4}
                  style={{
                    background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)',
                    padding: 'var(--space-3)', color: 'var(--color-text-primary)', fontFamily: 'var(--font-body)',
                    fontSize: 'var(--text-sm)', outline: 'none', resize: 'vertical',
                  }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <label style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                  Hours (type "Closed" for days off)
                </label>
                {DAY_KEYS.map(d => (
                  <div key={d.key} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                    <span style={{ width: '40px', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>{d.label}</span>
                    <input
                      type="text"
                      placeholder="11am – 9pm"
                      value={listingForm.hours[d.key] || ''}
                      onChange={e => setListingForm(f => ({ ...f, hours: { ...f.hours, [d.key]: e.target.value } }))}
                      style={{
                        flex: 1, height: '36px', background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)', padding: '0 var(--space-3)', color: 'var(--color-text-primary)',
                        fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', outline: 'none',
                      }}
                    />
                  </div>
                ))}
              </div>
              <div style={{ paddingTop: 'var(--space-2)', display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                <button
                  disabled={listingSaving}
                  onClick={async () => {
                    if (!restaurant?.id || !isSupabaseReady()) return
                    setListingSaving(true)
                    setListingSaved(false)
                    setListingError('')
                    const { error } = await supabase
                      .from('restaurants')
                      .update({
                        name:    listingForm.name.trim(),
                        cuisine: listingForm.cuisine.trim(),
                        address: listingForm.address.trim(),
                        phone:   listingForm.phone.trim(),
                        website: listingForm.website.trim(),
                        kitchen_description: listingForm.description.trim() || null,
                        hours:   listingForm.hours,
                      })
                      .eq('id', restaurant.id)
                    setListingSaving(false)
                    if (!error) setListingSaved(true)
                    else setListingError('Error saving: ' + error.message)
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
                {listingError && (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: '#ff6b6b' }}>{listingError}</span>
                )}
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

        {/* ── Pro tabs ── */}
        {activeTab === 'analytics' && isPro && (
          <AnalyticsTab viewsData={viewsData} viewRows={viewRows} prevViews={prevViews} reviews={reviews} />
        )}
        {activeTab === 'insights' && isPro && (
          <InsightsTab reviews={reviews} onResponded={handleResponded} />
        )}

        {/* ── Pro tabs (locked) ── */}
        {(activeTab === 'analytics' || activeTab === 'insights') && !isPro && (
          <div className="dashboard-grid dashboard-grid--full">
            <LockedPanel
              title={activeTab === 'analytics' ? 'Full Analytics' : 'Customer Insights'}
              body={activeTab === 'analytics'
                ? 'Upgrade to Pro to see traffic trends, busiest days and hours, month-over-month growth, and your weekly rating trend.'
                : 'Upgrade to Pro to see your response rate, category ratings, your most helpful rants, and the reviews that need a reply.'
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