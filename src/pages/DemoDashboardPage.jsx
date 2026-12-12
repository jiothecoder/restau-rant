import { useState, useMemo } from 'react'
import { IconChartBar, IconMessageSquare, IconEdit, IconTrendingUp, IconMicroscope, IconLock, IconStore, IconMapPin, IconCheck } from '../components/ui/Icons'
import './DashboardPage.css'

// ─── Demo data ────────────────────────────────────────────────────────────────

const RESTAURANT = {
  name:     'Nordeast Kitchen',
  cuisine:  'American',
  address:  '2103 Central Ave NE, Minneapolis, MN 55418',
  phone:    '(612) 555-0147',
  website:  'nordeaskitchen.com',
  verified: true,
}

const REVIEWS = [
  {
    id: '1',
    rating: 5,
    title: 'Best brunch spot in Northeast',
    body: 'Came here on a Saturday morning and the wait was absolutely worth it. Eggs benedict was perfectly executed and the bloody mary had real complexity to it. Staff was genuinely friendly — not just going through the motions.',
    created_at: '2026-06-28T00:00:00',
    profiles: { username: 'hungrylocal_mpls', verified: true, avatar_url: null },
    response: "Thank you so much — Saturday brunch is our favorite shift. Hope to see you again soon!",
  },
  {
    id: '2',
    rating: 4,
    title: 'Solid neighborhood spot',
    body: 'Third time here. Consistency is what keeps me coming back. The burger is legitimately one of the best in the neighborhood and the fries are always crispy. Docked a star because the wait time was longer than usual.',
    created_at: '2026-06-20T00:00:00',
    profiles: { username: 'NE_foodie', verified: false, avatar_url: null },
    response: null,
  },
  {
    id: '3',
    rating: 5,
    title: 'Hidden gem on Central Ave',
    body: 'Finally tried this place after walking past it for a year. Why did I wait so long? The roasted chicken was flawless and the seasonal sides were actually creative. This is what neighborhood dining should look like.',
    created_at: '2026-06-14T00:00:00',
    profiles: { username: 'mpls_table', verified: true, avatar_url: null },
    response: null,
  },
  {
    id: '4',
    rating: 3,
    title: 'Good food, slow service',
    body: 'The food is genuinely great but we waited 25 minutes for our drinks on a Tuesday night. Not a deal breaker but worth knowing. Will come back because the short rib is exceptional.',
    created_at: '2026-06-08T00:00:00',
    profiles: { username: 'twincitiesdiner', verified: false, avatar_url: null },
    response: null,
  },
  {
    id: '5',
    rating: 5,
    title: 'Our new regular spot',
    body: 'We live three blocks away and have been here six times in two months. The menu rotates enough to keep it interesting and the staff remembers us now. That kind of neighborhood connection is rare.',
    created_at: '2026-05-30T00:00:00',
    profiles: { username: 'northeast_resident', verified: true, avatar_url: null },
    response: "Six visits — that means the world to us. See you soon, neighbor.",
  },
  {
    id: '6',
    rating: 4,
    title: 'Great for groups',
    body: 'Brought a party of eight for a birthday dinner. They accommodated us without issue, food came out together, and the noise level was just right — loud enough to feel lively, quiet enough to have a conversation.',
    created_at: '2026-05-18T00:00:00',
    profiles: { username: 'rantermike', verified: true, avatar_url: null },
    response: null,
  },
]

// 30-day sparkline — realistic diner traffic curve
const VIEWS_DATA = [
  42, 38, 55, 61, 47, 39, 88, 94, 71, 58,
  52, 49, 63, 77, 85, 91, 68, 54, 50, 47,
  82, 98, 103, 89, 74, 67, 71, 110, 118, 122,
]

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

// ─── Nav ──────────────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { key: 'overview',  label: 'Overview',    icon: 'chart', pro: false },
  { key: 'reviews',   label: 'Reviews',     icon: 'message', pro: false },
  { key: 'listing',   label: 'Listing Info', icon: 'edit', pro: false },
  { key: 'analytics', label: 'Analytics',   icon: 'trending', pro: true  },
  { key: 'insights',  label: 'Insights',    icon: 'micro', pro: true  },
]

// ─── Review Card ──────────────────────────────────────────────────────────────

function ReviewCard({ review }) {
  const [responding, setResponding] = useState(false)
  const [response,   setResponse]   = useState('')
  const [savedResp,  setSavedResp]  = useState(review.response || null)

  const username = review.profiles?.username || 'Anonymous'
  const verified = review.profiles?.verified || false
  const date     = new Date(review.created_at).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  })

  return (
    <div className="dashboard-review">
      <div className="dashboard-review__header">
        <div className="dashboard-review__user">
          <div className="dashboard-review__avatar" style={{
            background: 'var(--color-bg-elevated)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '12px', color: 'var(--color-text-secondary)',
          }}>
            {username[0]?.toUpperCase()}
          </div>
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

      {savedResp && !responding && (
        <div className="dashboard-review__response">
          <div className="dashboard-review__response-label">Your response</div>
          <div className="dashboard-review__response-text">{savedResp}</div>
        </div>
      )}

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
              onClick={() => { setSavedResp(response.trim()); setResponding(false) }}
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

function LockedPanel({ title, body, fakeContent }) {
  return (
    <div className="dashboard-locked-panel">
      <div className="dashboard-locked-panel__blur-content">{fakeContent}</div>
      <div className="dashboard-locked-panel__overlay">
        <div className="dashboard-locked-panel__icon" style={{display:"flex",justifyContent:"center",color:"var(--color-text-secondary)"}}><IconLock size={24}/></div>
        <div className="dashboard-locked-panel__title">{title}</div>
        <div className="dashboard-locked-panel__body">{body}</div>
        <button className="dashboard-locked-panel__btn">Upgrade to Pro</button>
      </div>
    </div>
  )
}

// ─── DemoDashboardPage ────────────────────────────────────────────────────────

export default function DemoDashboardPage() {
  const [activeTab,   setActiveTab]   = useState('overview')
  const [listingForm, setListingForm] = useState({ ...RESTAURANT })
  const [listingSaved, setListingSaved] = useState(false)

  const avgRating = useMemo(() => {
    const sum = REVIEWS.reduce((s, r) => s + r.rating, 0)
    return (sum / REVIEWS.length).toFixed(1)
  }, [])

  const ratingBreakdown = useMemo(() => {
    const b = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    REVIEWS.forEach(r => { b[r.rating] = (b[r.rating] || 0) + 1 })
    return b
  }, [])

  const monthlyViews = VIEWS_DATA.reduce((s, v) => s + v, 0)
  const maxViews     = Math.max(...VIEWS_DATA)

  return (
    <div className="dashboard">

      {/* ── Sidebar ── */}
      <aside className="dashboard-sidebar">
        <div className="dashboard-sidebar__restaurant">
          <div className="dashboard-sidebar__restaurant-name">{RESTAURANT.name}</div>
          <div className="dashboard-sidebar__restaurant-meta">Business account · Demo</div>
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

        <div className="dashboard-sidebar__upgrade">
          <div className="dashboard-sidebar__upgrade-title">⚡ Upgrade to Pro</div>
          <div className="dashboard-sidebar__upgrade-body">
            Unlock advanced analytics, customer insights, and promoted placement.
          </div>
          <button className="dashboard-sidebar__upgrade-btn">Upgrade</button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="dashboard-main">

        <div className="dashboard-header">
          <div className="dashboard-header__left">
            <div className="dashboard-header__eyebrow">Dashboard · Overview</div>
            <div className="dashboard-header__title">
              {RESTAURANT.name}
              <span className="dashboard-header__verified-badge"><IconCheck size={11} />&nbsp;Verified</span>
            </div>
          </div>
          <div className="dashboard-header__date-range">Last 30 days</div>
        </div>

        {/* ── Overview ── */}
        {activeTab === 'overview' && (
          <>
            <div className="dashboard-stats">
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-card__label">Monthly Views</div>
                <div className="dashboard-stat-card__value">{monthlyViews.toLocaleString()}</div>
                <span className="dashboard-stat-card__change dashboard-stat-card__change--up">+18.3% vs last mo</span>
              </div>
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-card__label">Total Rants</div>
                <div className="dashboard-stat-card__value">{REVIEWS.length}</div>
                <span className="dashboard-stat-card__change dashboard-stat-card__change--up">+2 this month</span>
              </div>
              <div className="dashboard-stat-card">
                <div className="dashboard-stat-card__label">Avg Rating</div>
                <div className="dashboard-stat-card__value">{avgRating}</div>
                <span className="dashboard-stat-card__change dashboard-stat-card__change--up">+0.1 vs last mo</span>
              </div>
              <div className="dashboard-stat-card dashboard-stat-card--locked">
                <div className="dashboard-stat-card__label">Helpful Votes</div>
                <div className="dashboard-stat-card__value" style={{ filter: 'blur(6px)' }}>9,999</div>
                <div className="dashboard-stat-card__lock">
                  <span className="dashboard-stat-card__lock-icon" style={{display:"inline-flex",verticalAlign:"middle"}}><IconLock size={12}/></span>
                  <span className="dashboard-stat-card__lock-label">Pro feature</span>
                </div>
              </div>
            </div>

            <div className="dashboard-grid">
              <div className="dashboard-panel">
                <div className="dashboard-panel__header">
                  <span className="dashboard-panel__title">Page Views — Last 30 days</span>
                </div>
                <div className="dashboard-chart">
                  {VIEWS_DATA.map((v, i) => (
                    <div key={i} className="dashboard-chart__bar-wrap">
                      <div
                        className={`dashboard-chart__bar${i === VIEWS_DATA.length - 1 ? ' dashboard-chart__bar--today' : ''}`}
                        style={{
                          height: `${(v / maxViews) * 100}%`,
                          background: `rgba(249, 115, 22, ${0.25 + (i / VIEWS_DATA.length) * 0.75})`,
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

              <div className="dashboard-panel">
                <div className="dashboard-panel__header">
                  <span className="dashboard-panel__title">Ratings</span>
                </div>
                <div className="dashboard-rating-score">{avgRating}</div>
                <div className="dashboard-rating-total">{REVIEWS.length} total rants</div>
                <div className="dashboard-breakdown">
                  {[5, 4, 3, 2, 1].map(star => {
                    const count = ratingBreakdown[star] || 0
                    const pct   = Math.round((count / REVIEWS.length) * 100)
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

            <div className="dashboard-grid">
              <div className="dashboard-panel">
                <div className="dashboard-panel__header">
                  <span className="dashboard-panel__title">Most Recent Rants</span>
                  <span className="dashboard-panel__count">{REVIEWS.length} total</span>
                </div>
                {REVIEWS.slice(0, 3).map(review => (
                  <ReviewCard key={review.id} review={review} />
                ))}
                <button
                  onClick={() => setActiveTab('reviews')}
                  style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-accent)', background: 'none', border: 'none', cursor: 'pointer', marginTop: 'var(--space-2)' }}
                >
                  View all {REVIEWS.length} rants →
                </button>
              </div>

              <LockedPanel
                title="Customer Insights"
                body="Upgrade to Pro to see who's visiting, when they come, and what they search."
                fakeContent={
                  <div>
                    <div className="dashboard-panel__header">
                      <span className="dashboard-panel__title">Customer Insights</span>
                    </div>
                    {[
                      ['Repeat visitors',        '71%'],
                      ['Avg visit frequency',    '2.1x / mo'],
                      ['Peak day',               'Saturday'],
                      ['Top search term',        'brunch northeast mpls'],
                      ['Conversion from search', '38%'],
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

        {/* ── Reviews ── */}
        {activeTab === 'reviews' && (
          <div className="dashboard-panel">
            <div className="dashboard-panel__header">
              <span className="dashboard-panel__title">All Rants</span>
              <span className="dashboard-panel__count">{REVIEWS.length} total</span>
            </div>
            {REVIEWS.map(review => <ReviewCard key={review.id} review={review} />)}
          </div>
        )}

        {/* ── Listing Info ── */}
        {activeTab === 'listing' && (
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
                    onChange={e => { setListingForm(f => ({ ...f, [key]: e.target.value })); setListingSaved(false) }}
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
                  onClick={() => setListingSaved(true)}
                  style={{
                    height: '40px', padding: '0 var(--space-6)',
                    background: 'var(--color-accent)', color: 'var(--color-text-inverse)',
                    fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', fontWeight: 700,
                    border: 'none', borderRadius: '999px', cursor: 'pointer',
                  }}
                >
                  Save changes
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
        {(activeTab === 'analytics' || activeTab === 'insights') && (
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
            />
          </div>
        )}

      </main>
    </div>
  )
}
