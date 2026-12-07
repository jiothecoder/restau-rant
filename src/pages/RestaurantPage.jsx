import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase, isSupabaseReady, logRestaurantView, markHelpful, unmarkHelpful, deleteReview } from '../services/supabase'
import { useAuth } from '../context/AuthContext'
import { useSEO } from '../hooks/useSEO'
import WriteRantModal from '../components/ui/WriteRantModal'
import AuthModal from '../components/ui/AuthModal'
import './RestaurantPage.css'
import { IconX, IconUtensils } from '../components/ui/Icons'

// ─── Icons ────────────────────────────────────────────────────────────────────

function StarIcon({ filled, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24"
      fill={filled ? 'var(--color-accent)' : 'none'}
      stroke={filled ? 'var(--color-accent)' : 'var(--color-border)'}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  )
}

function Stars({ rating, size = 16 }) {
  return (
    <div style={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map(i => (
        <StarIcon key={i} filled={i <= Math.round(rating)} size={size} />
      ))}
    </div>
  )
}

function MapPinIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.77a16 16 0 0 0 6.29 6.29l1.65-1.65a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7a2 2 0 0 1 1.72 2.02z" />
    </svg>
  )
}

function GlobeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

function ThumbsUpIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z" />
      <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
    </svg>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function PriceDisplay({ range }) {
  return (
    <span>
      {'$'.repeat(range)}
      <span style={{ opacity: 0.3 }}>{'$'.repeat(4 - range)}</span>
    </span>
  )
}

const DAY_KEYS   = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const DAY_LABELS = { sun: 'Sun', mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat' }

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = dateStr.includes('T') ? new Date(dateStr) : new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// ─── Lightbox ─────────────────────────────────────────────────────────────────

function Lightbox({ src, onClose }) {
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div className="lightbox" onClick={onClose} role="dialog" aria-modal="true">
      <img src={src} alt="Expanded photo" className="lightbox__image"
        onClick={e => e.stopPropagation()} />
      <button className="lightbox__close" onClick={onClose} aria-label="Close"><IconX size={16} /></button>
    </div>
  )
}

// ─── Review Card ──────────────────────────────────────────────────────────────

function ReviewCard({ review, onPhotoClick, onDelete }) {
  const { user } = useAuth()

  // Handle both Supabase shape and mock data shape
  const userId       = review.user_id       || review.userId
  const userName     = review.profiles?.username   || review.userName    || 'Anonymous'
  const userAvatar   = review.profiles?.avatar_url || review.userAvatar  || null
  const userVerified = review.profiles?.verified   || review.userVerified || false
  const userPoints   = review.profiles?.points     || review.userPoints  || 0
  const rating       = review.rating
  const title        = review.title
  const body         = review.body
  const photos       = review.photos || []
  const displayDate  = formatDate(review.created_at || review.date)

  const [helpful,      setHelpful]      = useState(false)
  const [helpfulCount, setHelpfulCount] = useState(review.helpful_count ?? review.helpfulCount ?? 0)
  const [helpfulBusy,  setHelpfulBusy]  = useState(false)
  const [deleteState,  setDeleteState]  = useState(null) // null | 'confirm' | 'busy'

  const isOwnReview = user?.id && user.id === userId

  async function handleDelete() {
    setDeleteState('busy')
    if (isSupabaseReady()) await deleteReview(review.id)
    onDelete?.(review.id)
  }

  async function toggleHelpful() {
    if (!user || helpfulBusy) return
    setHelpfulBusy(true)
    if (helpful) {
      setHelpful(false)
      setHelpfulCount(c => Math.max(0, c - 1))
      if (isSupabaseReady()) await unmarkHelpful(review.id, user.id)
    } else {
      setHelpful(true)
      setHelpfulCount(c => c + 1)
      if (isSupabaseReady()) await markHelpful(review.id, user.id)
    }
    setHelpfulBusy(false)
  }

  // Handle both Supabase column names and mock data names
  const subRatings = {
    food:     review.food_rating     ?? review.ratings?.food     ?? 0,
    service:  review.service_rating  ?? review.ratings?.service  ?? 0,
    ambiance: review.ambiance_rating ?? review.ratings?.ambiance ?? 0,
    value:    review.value_rating    ?? review.ratings?.value    ?? 0,
  }

  return (
    <article className="review-card">
      <div className="review-card__header">
        <div className="review-card__user">
          {userAvatar
            ? <img src={userAvatar} alt={userName}
                className={`review-card__avatar${userVerified ? ' review-card__avatar--verified' : ''}`} />
            : <div className={`review-card__avatar${userVerified ? ' review-card__avatar--verified' : ''}`}
                style={{ background: 'var(--color-bg-elevated)', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '14px', fontWeight: 700,
                  color: 'var(--color-text-secondary)', fontFamily: 'var(--font-display)' }}>
                {userName[0]?.toUpperCase()}
              </div>
          }
          <div className="review-card__user-info">
            <div className="review-card__user-name">
              {userName}
              {userVerified && <span className="review-card__verified-badge">Verified</span>}
              <span className="review-card__ranter-badge">RANTER</span>
            </div>
            {userVerified && (
              <div className="review-card__user-points">
                <span>{userPoints.toLocaleString()} pts</span>
              </div>
            )}
            <Link
              to={`/profile/${userId}`}
              className="review-card__profile-link"
              onClick={e => e.stopPropagation()}
            >
              View profile →
            </Link>
          </div>
        </div>
        <div className="review-card__right">
          <div className="review-card__stars"><Stars rating={rating} size={14} /></div>
          <span className="review-card__date">{displayDate}</span>
        </div>
      </div>

      <h3 className="review-card__title">{title}</h3>
      <p className="review-card__body">{body}</p>

      {photos.length > 0 && (
        <div className={`review-card__photos${photos.length === 1 ? ' review-card__photos--single' : ''}`}>
          {photos.map((src, i) => (
            <div key={i} className="review-card__photo-wrapper"
              onClick={() => onPhotoClick(src)} role="button" tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && onPhotoClick(src)}>
              <img src={src} alt={`Review photo ${i + 1}`} className="review-card__photo" loading="lazy" />
            </div>
          ))}
        </div>
      )}

      <div className="review-card__sub-ratings">
        {Object.entries(subRatings).map(([key, val]) => (
          <div key={key} className="review-card__sub-rating">
            <span className="review-card__sub-rating-label">{key}</span>
            <div className="review-card__sub-rating-stars">
              <Stars rating={val} size={10} />
            </div>
          </div>
        ))}
      </div>

      <div className="review-card__footer">
        <button
          className={`review-card__helpful${helpful ? ' review-card__helpful--active' : ''}`}
          onClick={toggleHelpful}
          disabled={!user || helpfulBusy}
          title={!user ? 'Sign in to mark as helpful' : helpful ? 'Remove helpful vote' : 'Mark as helpful'}
          style={{ opacity: !user ? 0.5 : 1 }}
        >
          <ThumbsUpIcon /> Helpful · {helpfulCount}
        </button>

        {isOwnReview && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginLeft: 'auto' }}>
            {deleteState === 'confirm' ? (
              <>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px',
                  color: 'var(--color-text-secondary)' }}>Delete this rant?</span>
                <button onClick={handleDelete}
                  style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700,
                    color: 'var(--color-destructive)', background: 'none', border: 'none',
                    cursor: 'pointer', padding: '2px 6px' }}>
                  Yes
                </button>
                <button onClick={() => setDeleteState(null)}
                  style={{ fontFamily: 'var(--font-mono)', fontSize: '11px',
                    color: 'var(--color-text-secondary)', background: 'none', border: 'none',
                    cursor: 'pointer', padding: '2px 6px' }}>
                  Cancel
                </button>
              </>
            ) : deleteState === 'busy' ? (
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px',
                color: 'var(--color-text-secondary)' }}>Deleting…</span>
            ) : (
              <button onClick={() => setDeleteState('confirm')}
                title="Delete rant"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '11px',
                  color: 'var(--color-text-secondary)', background: 'none', border: 'none',
                  cursor: 'pointer', padding: '2px 4px', opacity: 0.6 }}
                onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                onMouseLeave={e => e.currentTarget.style.opacity = '0.6'}
              >
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

function InfoSidebar({ restaurant }) {
  const { address, phone, website, hours, stats, claimed } = restaurant
  const todayKey = DAY_KEYS[new Date().getDay()]

  // Handle both Supabase shape and mock shape for stats
  const totalReviews   = stats?.totalReviews   || restaurant.review_count    || 0
  const averageRating  = stats?.averageRating  || restaurant.average_rating  || 0
  const monthlyViews   = stats?.monthlyViews   || restaurant.monthly_views   || 0
  const ratingBreakdown = stats?.ratingBreakdown || {}

  return (
    <aside className="sidebar">
      <div className="sidebar-card">
        <p className="sidebar-card__title">Info</p>
        {address && (
          <div className="sidebar-info-row">
            <span className="sidebar-info-row__icon"><MapPinIcon /></span>
            <span className="sidebar-info-row__content">{address}</span>
          </div>
        )}
        {phone && (
          <div className="sidebar-info-row">
            <span className="sidebar-info-row__icon"><PhoneIcon /></span>
            <span className="sidebar-info-row__content">
              <a href={`tel:${phone}`}>{phone}</a>
            </span>
          </div>
        )}
        {website && (
          <div className="sidebar-info-row">
            <span className="sidebar-info-row__icon"><GlobeIcon /></span>
            <span className="sidebar-info-row__content">
              <a href={`https://${website}`} target="_blank" rel="noopener noreferrer">{website}</a>
            </span>
          </div>
        )}
        {hours && (
          <div className="sidebar-info-row">
            <span className="sidebar-info-row__icon" style={{ marginTop: 4 }}><ClockIcon /></span>
            <div className="sidebar-hours">
              {DAY_KEYS.map(day => (
                <div key={day} className="sidebar-hours__row">
                  <span className={`sidebar-hours__day${day === todayKey ? ' sidebar-hours__day--today' : ''}`}>
                    {DAY_LABELS[day]}
                  </span>
                  <span className={`sidebar-hours__time${day === todayKey ? ' sidebar-hours__time--today' : ''}`}>
                    {hours[day] || '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {(totalReviews > 0 || monthlyViews > 0) && (
        <div className="sidebar-card">
          <p className="sidebar-card__title">Ratings</p>
          <div className="rating-breakdown">
            {[5, 4, 3, 2, 1].map(star => {
              const count = ratingBreakdown[star] || 0
              const pct   = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0
              return (
                <div key={star} className="rating-breakdown__row">
                  <span className="rating-breakdown__label">{star}</span>
                  <div className="rating-breakdown__bar-track">
                    <div className="rating-breakdown__bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="rating-breakdown__count">{count}</span>
                </div>
              )
            })}
          </div>
          {monthlyViews > 0 && (
            <div className="sidebar-stat">
              <span className="sidebar-stat__number">{monthlyViews.toLocaleString()}</span>
              <span className="sidebar-stat__label">monthly views</span>
            </div>
          )}
        </div>
      )}

      {!claimed && (
        <div className="claim-card">
          <p className="claim-card__eyebrow">For business owners</p>
          <h3 className="claim-card__title">Is this your restaurant?</h3>
          <p className="claim-card__body">
            <strong>{totalReviews} {totalReviews === 1 ? 'RANTer' : 'RANTers'}</strong> {totalReviews === 1 ? 'has' : 'have'} reviewed this listing.
            Claim it to respond to reviews and unlock your <strong>free dashboard</strong>.
          </p>
          <Link to={`/claim/${restaurant.slug}`} className="claim-card__btn"
            style={{ display: 'block', textAlign: 'center', textDecoration: 'none', lineHeight: '40px' }}>
            Claim this listing
          </Link>
          <p className="claim-card__fine-print">Free to claim · No credit card required</p>
        </div>
      )}
    </aside>
  )
}

// ─── Tab components ───────────────────────────────────────────────────────────

const GALLERY_SORTS = [
  { key: 'date',    label: 'By Date'        },
  { key: 'ranter',  label: 'RANTERs First'  },
  { key: 'kitchen', label: 'Kitchen First'  },
]

function RantsTab({ restaurant, restaurantReviews, onPhotoClick, onWriteRant, onDeleteReview }) {
  return (
    <div className="restaurant-page">
      <div className="reviews-col">
        <div className="reviews-col__header">
          <h2 className="reviews-col__title">Rants ({restaurantReviews.length})</h2>
          <button className="reviews-col__write-btn" onClick={onWriteRant}>Write a rant</button>
        </div>
        {restaurantReviews.length === 0 ? (
          <div style={{ padding: 'var(--space-12)', textAlign: 'center',
            color: 'var(--color-text-secondary)', fontFamily: 'var(--font-mono)',
            fontSize: 'var(--text-sm)', border: '1px dashed var(--color-border)',
            borderRadius: 'var(--radius-lg)' }}>
            No rants yet. Be the first.
          </div>
        ) : (
          <div>
            {restaurantReviews.map(review => (
              <ReviewCard key={review.id} review={review} onPhotoClick={onPhotoClick}
                onDelete={onDeleteReview} />
            ))}
          </div>
        )}
      </div>
      <InfoSidebar restaurant={restaurant} />
    </div>
  )
}

function KitchenTab({ restaurant, onPhotoClick }) {
  const claimed         = restaurant.claimed
  const description     = restaurant.kitchen_description || restaurant.kitchenContent?.description
  const kitchenPhotos   = restaurant.kitchen_photos      || restaurant.kitchenContent?.photos || []
  const stats           = restaurant.stats || {}
  const totalReviews    = stats.totalReviews  || 0
  const monthlyViews    = stats.monthlyViews  || 0
  const averageRating   = stats.averageRating || 0

  if (!claimed || !description) {
    return (
      <div className="restaurant-page">
        <div className="kitchen-claim">
          <div className="kitchen-claim__icon"><IconUtensils size={28} /></div>
          <h2 className="kitchen-claim__title">{restaurant.name} hasn't claimed this listing yet.</h2>
          <p className="kitchen-claim__body">
            This page is where restaurant owners share their story and photos.
            <strong>{totalReviews} {totalReviews === 1 ? 'RANTer' : 'RANTers'}</strong> {totalReviews === 1 ? 'has' : 'have'} already reviewed this spot.
          </p>
          <div className="kitchen-claim__stats">
            <div className="kitchen-claim__stat">
              <span className="kitchen-claim__stat-number">{totalReviews}</span>
              <span className="kitchen-claim__stat-label">Rants</span>
            </div>
            <div className="kitchen-claim__stat">
              <span className="kitchen-claim__stat-number">{monthlyViews.toLocaleString()}</span>
              <span className="kitchen-claim__stat-label">Monthly views</span>
            </div>
            <div className="kitchen-claim__stat">
              <span className="kitchen-claim__stat-number">{averageRating > 0 ? averageRating.toFixed(1) : '—'}</span>
              <span className="kitchen-claim__stat-label">Avg rating</span>
            </div>
          </div>
          <Link to={`/claim/${restaurant.slug}`} className="kitchen-claim__btn"
            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center',
              justifyContent: 'center', height: '44px', padding: '0 var(--space-8)' }}>
            Claim this listing — it's free
          </Link>
          <p className="kitchen-claim__fine-print">No credit card required</p>
        </div>
        <InfoSidebar restaurant={restaurant} />
      </div>
    )
  }

  return (
    <div className="restaurant-page">
      <div className="kitchen-content">
        <div className="kitchen-content__description-block">
          <p className="kitchen-content__eyebrow">From the kitchen</p>
          <p className="kitchen-content__description">{description}</p>
        </div>
        {kitchenPhotos.length > 0 && (
          <div className="kitchen-content__photos-section">
            <h3 className="kitchen-content__photos-title">Our Photos</h3>
            <div className="kitchen-content__photo-grid">
              {kitchenPhotos.map((src, i) => (
                <div key={i} className="kitchen-content__photo-wrapper"
                  onClick={() => onPhotoClick(src)} role="button" tabIndex={0}
                  onKeyDown={e => e.key === 'Enter' && onPhotoClick(src)}>
                  <img src={src} alt={`Restaurant photo ${i + 1}`}
                    className="kitchen-content__photo" loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <InfoSidebar restaurant={restaurant} />
    </div>
  )
}

function GalleryTab({ restaurant, restaurantReviews, onPhotoClick }) {
  const [sort, setSort] = useState('date')

  const allPhotos = [
    ...restaurantReviews.flatMap(review =>
      (review.photos || []).map(src => ({
        src, source: 'ranter', date: review.created_at || review.date,
        points: review.profiles?.points || review.userPoints || 0,
        userName: review.profiles?.username || review.userName,
      }))
    ),
    ...(restaurant.kitchen_photos || restaurant.kitchenContent?.photos || []).map(src => ({
      src, source: 'kitchen', date: '2024-01-01', points: 0, userName: restaurant.name,
    })),
  ]

  const sorted = [...allPhotos].sort((a, b) => {
    if (sort === 'date')    return new Date(b.date) - new Date(a.date)
    if (sort === 'ranter')  return a.source === 'ranter'  ? -1 : 1
    if (sort === 'kitchen') return a.source === 'kitchen' ? -1 : 1
    return 0
  })

  return (
    <div className="gallery-tab">
      <div className="gallery-tab__toolbar">
        <h2 className="gallery-tab__title">
          All Photos
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)',
            color: 'var(--color-text-secondary)', fontWeight: 400, marginLeft: 'var(--space-3)' }}>
            {sorted.length}
          </span>
        </h2>
        <div className="gallery-tab__sort">
          <span className="gallery-tab__sort-label">Sort</span>
          {GALLERY_SORTS.map(opt => (
            <button key={opt.key}
              className={`gallery-tab__sort-btn${sort === opt.key ? ' gallery-tab__sort-btn--active' : ''}`}
              onClick={() => setSort(opt.key)}>
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      {sorted.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 'var(--space-16)',
          color: 'var(--color-text-secondary)', fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-sm)', border: '1px dashed var(--color-border)',
          borderRadius: 'var(--radius-lg)' }}>
          No photos yet.
        </div>
      ) : (
        <div className="gallery-grid">
          {sorted.map((photo, i) => (
            <div key={i} className="gallery-item" onClick={() => onPhotoClick(photo.src)}
              role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && onPhotoClick(photo.src)}>
              <img src={photo.src} alt={`Photo by ${photo.userName}`}
                className="gallery-item__image" loading="lazy" />
              <div className="gallery-item__overlay">
                <div className="gallery-item__meta">
                  <span className={`gallery-item__source gallery-item__source--${photo.source}`}>
                    {photo.source === 'ranter' ? 'RANTER' : 'Kitchen'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── RestaurantPage ───────────────────────────────────────────────────────────

const TABS = [
  { key: 'rants',   label: 'Rants'            },
  { key: 'kitchen', label: 'From the Kitchen' },
  { key: 'gallery', label: 'Gallery'          },
]

export default function RestaurantPage() {
  const { slug }     = useParams()
  const navigate     = useNavigate()
  const { isLoggedIn, user, displayName, avatarUrl } = useAuth()

  const [activeTab,         setActiveTab]         = useState('rants')
  const [lightboxSrc,       setLightboxSrc]       = useState(null)
  const [showRantModal,     setShowRantModal]     = useState(false)
  const [showAuthModal,     setShowAuthModal]     = useState(false)
  const [restaurant,        setRestaurant]        = useState(null)
  const [restaurantReviews, setRestaurantReviews] = useState([])
  const [loading,           setLoading]           = useState(true)

  // ── Dynamic SEO ──────────────────────────────────────────────────────────────
  const seoTitle = restaurant
    ? `${restaurant.name} — ${restaurant.cuisine} in ${restaurant.neighborhood || restaurant.city}, Minneapolis | Restau-RANT`
    : 'Restaurant | Restau-RANT'

  const seoDescription = (() => {
    if (!restaurant) return null
    const desc = restaurant.kitchen_description
    const rating = restaurantReviews.length
      ? (restaurantReviews.reduce((s, r) => s + r.rating, 0) / restaurantReviews.length).toFixed(1)
      : null
    const reviewLine = restaurantReviews.length
      ? `Rated ${rating}★ across ${restaurantReviews.length} ${restaurantReviews.length === 1 ? 'review' : 'reviews'}.`
      : null
    const base = desc
      ? `${desc.slice(0, 120).trimEnd()}${desc.length > 120 ? '…' : ''}`
      : `${restaurant.name} is a ${restaurant.cuisine} restaurant in ${restaurant.neighborhood || restaurant.city}, Minneapolis.`
    return [base, reviewLine, 'Read honest reviews on Restau-RANT.'].filter(Boolean).join(' ')
  })()

  useSEO({
    title:       seoTitle,
    description: seoDescription,
    image:       restaurant?.cover_image || restaurant?.coverImage || undefined,
  })

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      // Safety valve — never stay stuck loading forever
      const safetyTimer = setTimeout(() => {
        if (!cancelled) setLoading(false)
      }, 10000)
      try {
        if (isSupabaseReady()) {
          const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
          const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
          const headers     = { 'apikey': supabaseKey, 'Authorization': `Bearer ${supabaseKey}`, 'Accept': 'application/json' }

          const restRes = await fetch(
            `${supabaseUrl}/rest/v1/restaurants?slug=eq.${encodeURIComponent(slug)}&select=*&limit=1`,
            { headers }
          )
          const restRows = restRes.ok ? await restRes.json() : []
          const rest = restRows[0] ?? null

          if (!cancelled) {
            if (rest) {
              setRestaurant(rest)

              const revRes = await fetch(
                `${supabaseUrl}/rest/v1/reviews?restaurant_id=eq.${rest.id}&select=*,profiles!user_id(id,username,avatar_url,verified,points)&order=created_at.desc`,
                { headers }
              )
              const revs = revRes.ok ? await revRes.json() : []
              if (!cancelled) setRestaurantReviews(revs)
              logRestaurantView(rest.id)
            } else {
              if (!cancelled) setRestaurant(null)
            }
          }
        }
      } catch (err) {
        console.error('RestaurantPage load error:', err)
        if (!cancelled) setRestaurant(null)
      } finally {
        clearTimeout(safetyTimer)
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [slug])

  if (loading) {
    return (
      <div style={{ padding: 'var(--space-16)', textAlign: 'center',
        fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)',
        color: 'var(--color-text-secondary)' }}>
        Loading…
      </div>
    )
  }

  if (!restaurant) {
    return (
      <div style={{ padding: 'var(--space-16) var(--space-8)', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)',
          marginBottom: 'var(--space-4)' }}>Restaurant not found.</h2>
        <button onClick={() => navigate('/app')}
          style={{ color: 'var(--color-accent)', fontFamily: 'var(--font-mono)',
            background: 'none', border: 'none', cursor: 'pointer' }}>
          ← Back to listings
        </button>
      </div>
    )
  }

  const {
    name, cuisine, neighborhood, state,
    cover_image, coverImage,
    price_range, priceRange,
    tags = [], verified, claimed, stats = {},
  } = restaurant

  const heroImage  = cover_image  || coverImage
  const heroPrice  = price_range  || priceRange  || 2
  const totalReviews  = restaurantReviews.length || stats.totalReviews  || 0
  const averageRating = restaurantReviews.length
    ? (restaurantReviews.reduce((s, r) => s + r.rating, 0) / restaurantReviews.length)
    : (stats.averageRating || 0)
  const ratingBreakdown = restaurantReviews.reduce((acc, r) => {
    acc[r.rating] = (acc[r.rating] || 0) + 1
    return acc
  }, {})

  // Augment the restaurant object with live-computed stats so all child
  // components (InfoSidebar, KitchenTab, etc.) get the correct counts
  const restaurantWithStats = {
    ...restaurant,
    stats: { ...stats, totalReviews, averageRating, ratingBreakdown },
  }

  const photoCount = restaurantReviews.reduce((acc, r) => acc + (r.photos?.length || 0), 0)
    + (restaurant.kitchen_photos?.length || restaurant.kitchenContent?.photos?.length || 0)

  const tabCounts = { rants: restaurantReviews.length, kitchen: null, gallery: photoCount }

  return (
    <>
      {/* Hero */}
      <div className="restaurant-hero">
        {heroImage && <img src={heroImage} alt={name} className="restaurant-hero__image" />}
        <div className="restaurant-hero__overlay" />
        <div className="restaurant-hero__content">
          {tags.length > 0 && (
            <div className="restaurant-hero__tags">
              {tags.map(tag => <span key={tag} className="restaurant-hero__tag">{tag}</span>)}
            </div>
          )}
          <h1 className="restaurant-hero__name">{name}</h1>
          <div className="restaurant-hero__meta">
            <span className="restaurant-hero__cuisine">{cuisine}</span>
            {neighborhood && (
              <>
                <span className="restaurant-hero__dot" aria-hidden="true" />
                <span className="restaurant-hero__neighborhood">{neighborhood}{state ? `, ${state}` : ''}</span>
              </>
            )}
          </div>
          <div className="restaurant-hero__rating-row">
            <div className="restaurant-hero__score">
              <span className="restaurant-hero__score-number">
                {averageRating > 0 ? averageRating.toFixed(1) : '—'}
              </span>
              <span className="restaurant-hero__score-count">
                ({totalReviews.toLocaleString()} rants)
              </span>
            </div>
            <div className="restaurant-hero__stars">
              <Stars rating={averageRating} size={18} />
            </div>
            <span className="restaurant-hero__price"><PriceDisplay range={heroPrice} /></span>
            {verified && <span className="restaurant-hero__badge restaurant-hero__badge--verified">Verified</span>}
            {claimed && !verified && <span className="restaurant-hero__badge restaurant-hero__badge--claimed">Claimed</span>}
            {!claimed && <span className="restaurant-hero__badge restaurant-hero__badge--unclaimed">Unclaimed</span>}
          </div>
        </div>
      </div>

      {/* ── Unclaimed notice ── */}
      {!claimed && (
        <div className="unclaimed-notice">
          <div className="unclaimed-notice__left">
            <span className="unclaimed-notice__icon">⚠</span>
            <span className="unclaimed-notice__text">
              This listing hasn't been verified by the business owner. Some information may be inaccurate.
            </span>
          </div>
          <Link to={`/claim/${restaurant.slug}`} className="unclaimed-notice__cta">
            Is this your restaurant? Claim it free →
          </Link>
        </div>
      )}

      {/* Tab bar */}
      <div className="tab-bar" role="tablist">
        <div className="tab-bar__inner">
          {TABS.map(tab => (
            <button key={tab.key} role="tab"
              aria-selected={activeTab === tab.key}
              className={`tab-bar__tab${activeTab === tab.key ? ' tab-bar__tab--active' : ''}`}
              onClick={() => setActiveTab(tab.key)}>
              {tab.label}
              {tabCounts[tab.key] !== null && (
                <span className="tab-bar__tab-count">{tabCounts[tab.key]}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab panels */}
      {activeTab === 'rants' && (
        <RantsTab
          restaurant={restaurantWithStats}
          restaurantReviews={restaurantReviews}
          onPhotoClick={setLightboxSrc}
          onWriteRant={() => isLoggedIn ? setShowRantModal(true) : setShowAuthModal(true)}
          onDeleteReview={id => setRestaurantReviews(prev => prev.filter(r => r.id !== id))}
        />
      )}
      {activeTab === 'kitchen' && (
        <KitchenTab restaurant={restaurantWithStats} onPhotoClick={setLightboxSrc} />
      )}
      {activeTab === 'gallery' && (
        <GalleryTab
          restaurant={restaurantWithStats}
          restaurantReviews={restaurantReviews}
          onPhotoClick={setLightboxSrc}
        />
      )}

      {/* Lightbox */}
      {lightboxSrc && <Lightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />}

      {/* Write rant modal */}
      {showRantModal && (
        <WriteRantModal
          restaurant={restaurant}
          onClose={() => setShowRantModal(false)}
          onSuccess={newReview => {
            // Supabase insert response doesn't include the profiles join,
            // so stitch in the current user's data so ReviewCard renders correctly
            const enriched = {
              ...newReview,
              profiles: {
                id:         user?.id,
                username:   displayName,
                avatar_url: avatarUrl,
                verified:   false,
                points:     0,
              },
            }
            setRestaurantReviews(prev => [enriched, ...prev])
          }}
        />
      )}

      {/* Auth modal — shown when unauthenticated user tries to write a rant */}
      {showAuthModal && (
        <AuthModal
          initialMode="signin"
          onClose={() => setShowAuthModal(false)}
        />
      )}
    </>
  )
}