import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { users } from '../data/users'
import { restaurants } from '../data/restaurants'
import { useAuth } from '../context/AuthContext'
import { supabase, isSupabaseReady } from '../services/supabase'
import { useNavigate } from 'react-router-dom'
import { reviews } from '../data/reviews' // fallback only
import './ProfilePage.css'

function StarIcon({ filled, size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24"
      fill={filled ? 'var(--color-accent)' : 'none'}
      stroke={filled ? 'var(--color-accent)' : 'var(--color-border)'}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  )
}

function Stars({ rating, size = 14 }) {
  return (
    <div style={{ display: 'flex', gap: '2px' }}>
      {[1,2,3,4,5].map(i => (
        <StarIcon key={i} filled={i <= Math.round(rating)} size={size} />
      ))}
    </div>
  )
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  )
}

function ListIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  )
}

function CardIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="7" rx="1" />
      <rect x="3" y="14" width="18" height="7" rx="1" />
    </svg>
  )
}

function ImageIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  )
}

function formatDate(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  })
}

function RantCardCompact({ rant, restaurant }) {
  return (
    <Link to={`/restaurant/${restaurant.slug}`} className="rant-card-compact">
      <div className="rant-card-compact__left">
        <span className="rant-card-compact__restaurant">{restaurant.name}</span>
        <span className="rant-card-compact__title">{rant.title}</span>
        <span className="rant-card-compact__date">{formatDate(rant.date)}</span>
      </div>
      <div className="rant-card-compact__right">
        <div className="rant-card-compact__stars">
          <Stars rating={rant.rating} size={13} />
        </div>
        <span className="rant-card-compact__arrow"><ArrowIcon /></span>
      </div>
    </Link>
  )
}

function RantCardExcerpt({ rant, restaurant }) {
  return (
    <Link to={`/restaurant/${restaurant.slug}`} className="rant-card-excerpt">
      <div className="rant-card-excerpt__top">
        <div>
          <div className="rant-card-excerpt__restaurant">{restaurant.name}</div>
          <div className="rant-card-excerpt__title">{rant.title}</div>
        </div>
        <div className="rant-card-excerpt__stars">
          <Stars rating={rant.rating} size={14} />
        </div>
      </div>
      <p className="rant-card-excerpt__body">{rant.body}</p>
      <div className="rant-card-excerpt__footer">
        <span className="rant-card-excerpt__date">{formatDate(rant.date)}</span>
        <span className="rant-card-excerpt__helpful">{rant.helpfulCount} found this helpful</span>
      </div>
    </Link>
  )
}

function RantCardFull({ rant, restaurant }) {
  return (
    <Link to={`/restaurant/${restaurant.slug}`} className="rant-card-full">
      <div className="rant-card-full__image-wrapper">
        <img src={restaurant.coverImage} alt={restaurant.name} className="rant-card-full__image" loading="lazy" />
        <div className="rant-card-full__image-overlay">
          <span className="rant-card-full__image-label">{restaurant.cuisine}</span>
        </div>
      </div>
      <div className="rant-card-full__body">
        <div className="rant-card-full__restaurant">{restaurant.name}</div>
        <div className="rant-card-full__top">
          <h3 className="rant-card-full__title">{rant.title}</h3>
          <div className="rant-card-full__stars">
            <Stars rating={rant.rating} size={15} />
          </div>
        </div>
        <div className="rant-card-full__date">{formatDate(rant.date)}</div>
      </div>
    </Link>
  )
}

const VIEW_MODES = [
  { key: 'compact', label: 'Compact', Icon: ListIcon  },
  { key: 'excerpt', label: 'Excerpt', Icon: CardIcon  },
  { key: 'full',    label: 'Full',    Icon: ImageIcon },
]

const PROFILE_USER_ID = 'u4'

const BANNER_IMAGES = {
  u1: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1400&q=80',
  u2: 'https://images.unsplash.com/photo-1424847651672-bf20a4b0982b?w=1400&q=80',
  u4: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1400&q=80',
}

export default function ProfilePage() {
  const { user, profile, isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const [viewMode,    setViewMode]    = useState('excerpt')
  const [userRants,   setUserRants]   = useState([])
  const [rantRestaurants, setRantRestaurants] = useState({})
  const [loading,     setLoading]     = useState(true)

  useEffect(() => {
    if (!isLoggedIn) { navigate('/app'); return }

    async function load() {
      setLoading(true)
      if (isSupabaseReady()) {
        const { data: revs } = await supabase
          .from('reviews')
          .select(`*, restaurants(id, name, slug, cuisine, cover_image)`)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
        setUserRants(revs || [])
      } else {
        // Mock data fallback
        const mock = reviews.filter(r => r.userId === 'u4')
          .sort((a, b) => new Date(b.date) - new Date(a.date))
        setUserRants(mock)
      }
      setLoading(false)
    }
    load()
  }, [user, isLoggedIn, navigate])

  if (loading) return (
    <div style={{ padding: 'var(--space-16)', textAlign: 'center',
      fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)',
      color: 'var(--color-text-secondary)' }}>
      Loading profile…
    </div>
  )

  // Use real profile data
  const displayName  = profile?.username   || user?.email?.split('@')[0] || 'User'
  const avatarUrl    = profile?.avatar_url || null
  const bannerUrl    = profile?.banner_url || null
  const isVerified   = profile?.verified   || false
  const points       = profile?.points     || 0
  const joinYear     = new Date(user?.created_at || Date.now()).getFullYear()
  const reviewCount  = userRants.length
  const bio          = profile?.bio        || null
  return (
    <>
      <div className={`profile-banner${!bannerUrl ? ' profile-banner--default' : ''}`}>
        {bannerUrl && (
          <>
            <img src={bannerUrl} alt="Profile banner" className="profile-banner__image" />
            <div className="profile-banner__overlay" />
          </>
        )}
      </div>

      <div className="profile-header">
        <div className="profile-header__avatar-row">
          <div className="profile-header__avatar-wrapper">
            <img src={avatarUrl} alt={displayName} className="profile-header__avatar" />
            {isVerified && (
              <>
                <div className="profile-header__verified-ring" />
                <div className="profile-header__verified-dot"><CheckIcon /></div>
              </>
            )}
          </div>
          <div className="profile-header__actions">
            <button className="profile-header__edit-btn">Edit profile</button>
          </div>
        </div>

        <div className="profile-header__identity">
          <div className="profile-header__username">
            {displayName}
            <span className="profile-header__ranter-badge">RANTER</span>
            {isVerified && <span className="profile-header__verified-badge">Verified</span>}
          </div>
          <p className={`profile-header__bio${!bio ? ' profile-header__bio--empty' : ''}`}>
            {bio || 'No bio yet.'}
          </p>
        </div>

        <div className="profile-stats">
          <div className="profile-stats__item">
            <span className="profile-stats__value">{reviewCount}</span>
            <span className="profile-stats__label">Rants</span>
          </div>
          {isVerified && (
            <div className="profile-stats__item">
              <span className="profile-stats__value profile-stats__value--accent">
                {points.toLocaleString()}
              </span>
              <span className="profile-stats__label">Points</span>
            </div>
          )}
          <div className="profile-stats__item">
            <span className="profile-stats__value">{isVerified ? 'Verified' : 'Unverified'}</span>
            <span className="profile-stats__label">Status</span>
          </div>
          <div className="profile-stats__item">
            <span className="profile-stats__value">{joinYear}</span>
            <span className="profile-stats__label">Member since</span>
          </div>
        </div>
      </div>

      <div className="profile-feed">
        <div className="profile-feed__toolbar">
          <h2 className="profile-feed__title">
            Rants
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', fontWeight: 400, marginLeft: 'var(--space-3)' }}>
              {userRants.length}
            </span>
          </h2>
          <div className="profile-feed__controls">
            <div className="view-toggle" role="group" aria-label="Feed view style">
              {VIEW_MODES.map(({ key, label, Icon }) => (
                <button
                  key={key}
                  className={`view-toggle__btn${viewMode === key ? ' view-toggle__btn--active' : ''}`}
                  onClick={() => setViewMode(key)}
                  aria-pressed={viewMode === key}
                  title={label}
                >
                  <Icon />
                </button>
              ))}
            </div>
          </div>
        </div>

        {userRants.length === 0 ? (
          <div className="profile-feed__empty">No rants yet.</div>
        ) : (
          <div key={viewMode}>
            {userRants.map((rant, i) => {
              const restaurant = rant.restaurants || restaurants.find(r => r.id === rant.restaurantId)
              if (!restaurant) return null
              return (
                <div key={rant.id} style={{ animationDelay: `${i * 0.05}s` }}>
                  {viewMode === 'compact' && <RantCardCompact rant={rant} restaurant={restaurant} />}
                  {viewMode === 'excerpt' && <RantCardExcerpt rant={rant} restaurant={restaurant} />}
                  {viewMode === 'full'    && <RantCardFull    rant={rant} restaurant={restaurant} />}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}