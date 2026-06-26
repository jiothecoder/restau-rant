import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { restaurants } from '../data/restaurants'
import { useSEO } from '../hooks/useSEO'
import './HomePage.css'

// ─── Sort options ─────────────────────────────────────────────────────────────

const SORT_OPTIONS = [
  { key: 'rating',        label: 'Top Rated' },
  { key: 'reviews',       label: 'Most Reviewed' },
  { key: 'price-asc',     label: 'Price: Low–High' },
  { key: 'price-desc',    label: 'Price: High–Low' },
]

function sortRestaurants(list, sortKey) {
  const sorted = [...list]
  switch (sortKey) {
    case 'rating':
      return sorted.sort((a, b) => b.stats.averageRating - a.stats.averageRating)
    case 'reviews':
      return sorted.sort((a, b) => b.stats.totalReviews - a.stats.totalReviews)
    case 'price-asc':
      return sorted.sort((a, b) => a.priceRange - b.priceRange)
    case 'price-desc':
      return sorted.sort((a, b) => b.priceRange - a.priceRange)
    default:
      return sorted
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function priceString(range) {
  return '$'.repeat(range) + '<span style="opacity:0.3">' + '$'.repeat(4 - range) + '</span>'
}

function PriceDisplay({ range }) {
  return (
    <span>
      {'$'.repeat(range)}
      <span style={{ opacity: 0.3 }}>{'$'.repeat(4 - range)}</span>
    </span>
  )
}

// ─── Icons ───────────────────────────────────────────────────────────────────

function LocationIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}

// ─── Restaurant Card ──────────────────────────────────────────────────────────

function RestaurantCard({ restaurant }) {
  const { name, slug, cuisine, neighborhood, city, state,
          coverImage, priceRange, tags, verified, claimed, stats } = restaurant

  return (
    <Link to={`/restaurant/${slug}`} className="restaurant-card">
      {/* Image */}
      <div className="restaurant-card__image-wrapper">
        <img
          src={coverImage}
          alt={name}
          className="restaurant-card__image"
          loading="lazy"
        />

        {/* Price — top left */}
        <div className="restaurant-card__price">
          <PriceDisplay range={priceRange} />
        </div>

        {/* Badges — top right */}
        <div className="restaurant-card__badges">
          {verified && (
            <span className="restaurant-card__badge restaurant-card__badge--verified">
              Verified
            </span>
          )}
          {claimed && !verified && (
            <span className="restaurant-card__badge restaurant-card__badge--claimed">
              Claimed
            </span>
          )}
        </div>
      </div>

      {/* Info panel */}
      <div className="restaurant-card__body">
        <div className="restaurant-card__top-row">
          <h3 className="restaurant-card__name">{name}</h3>
          <div className="restaurant-card__rating">
            <span className="restaurant-card__rating-score">
              {stats.averageRating.toFixed(1)}
            </span>
            <span className="restaurant-card__rating-count">
              {stats.totalReviews.toLocaleString()} reviews
            </span>
          </div>
        </div>

        <div className="restaurant-card__meta">
          <span className="restaurant-card__cuisine">{cuisine}</span>
          <span className="restaurant-card__meta-dot" aria-hidden="true" />
          <span className="restaurant-card__location">
            {neighborhood}, {state}
          </span>
        </div>

        {tags.length > 0 && (
          <div className="restaurant-card__tags">
            {tags.map(tag => (
              <span key={tag} className="restaurant-card__tag">{tag}</span>
            ))}
          </div>
        )}
      </div>

      {/* Unclaimed nudge — only for restaurants that haven't claimed yet */}
      {!claimed && (
        <div className="restaurant-card__unclaimed">
          <span className="restaurant-card__unclaimed-text">
            Owner not verified
          </span>
          <button
            className="restaurant-card__unclaimed-cta"
            onClick={e => {
              e.preventDefault()   // don't trigger the Link navigation
              e.stopPropagation()
              // TODO: open claim flow
            }}
          >
            Claim listing →
          </button>
        </div>
      )}
    </Link>
  )
}

// ─── Location hook ────────────────────────────────────────────────────────────

const DEFAULT_CITY = 'Minneapolis'

function useCity() {
  const [city, setCity]       = useState(DEFAULT_CITY)
  const [status, setStatus]   = useState('idle') // 'idle' | 'detecting' | 'found' | 'denied'

  useEffect(() => {
    if (!navigator.geolocation) return

    setStatus('detecting')

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords
          // Open reverse-geocoding via a free API — no key required
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          )
          const data = await res.json()
          const detectedCity =
            data.address?.city ||
            data.address?.town ||
            data.address?.village ||
            DEFAULT_CITY

          setCity(detectedCity)
          setStatus('found')
        } catch {
          setCity(DEFAULT_CITY)
          setStatus('found')
        }
      },
      () => {
        // Permission denied or unavailable
        setStatus('denied')
      },
      { timeout: 6000 }
    )
  }, [])

  return { city, status, retry: () => setStatus('idle') }
}

// ─── HomePage ─────────────────────────────────────────────────────────────────

export default function HomePage() {
  useSEO({
    title:       'Discover Minneapolis Restaurants — Restau-RANT',
    description: 'Find your next great meal in Minneapolis. Community-driven reviews across Northeast, North Loop, Uptown, Eat Street, and beyond. No ads, no fluff.',
  })

  const [activeSort, setActiveSort] = useState('rating')
  const { city, status } = useCity()

  const sortedRestaurants = sortRestaurants(restaurants, activeSort)
  const isDetecting = status === 'detecting'
  const isDenied    = status === 'denied'

  return (
    <>
      {/* ── Hero ── */}
      <section className="hero" aria-label="Page hero">

        {/* Eyebrow label */}
        <div className="hero__eyebrow">
          <span className="hero__eyebrow-line" aria-hidden="true" />
          <span className="hero__eyebrow-text">
            Restaurant Reviews
            {isDetecting && (
              <span className="hero__location-status"> · Locating you…</span>
            )}
          </span>
        </div>

        {/* Headline */}
        <h1 className="hero__headline">
          The best tables<br />
          in{' '}
          <span className={`hero__headline-city${isDetecting ? ' hero__headline-city--loading' : ''}`}>
            {isDetecting ? '\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0' : city}
          </span>
          .
        </h1>

        {/* Sub-headline */}
        <p className="hero__sub">
          Real reviews from <strong>verified diners</strong>. No algorithms,
          no ads — just the restaurants worth your time.
        </p>

        {/* Location re-prompt if denied */}
        {isDenied && (
          <button
            className="hero__location-prompt"
            onClick={() => window.location.reload()}
          >
            <LocationIcon />
            Use my location instead
          </button>
        )}

      </section>

      {/* ── Sort Bar ── */}
      <div className="sort-bar" role="toolbar" aria-label="Sort restaurants">
        <div className="sort-bar__left">
          <span className="sort-bar__label">Sort</span>
          <div className="sort-bar__options">
            {SORT_OPTIONS.map(opt => (
              <button
                key={opt.key}
                className={`sort-bar__btn${activeSort === opt.key ? ' sort-bar__btn--active' : ''}`}
                onClick={() => setActiveSort(opt.key)}
                aria-pressed={activeSort === opt.key}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <span className="sort-bar__count">
          <span>{sortedRestaurants.length}</span> restaurants
        </span>
      </div>

      {/* ── Restaurant Grid ── */}
      <section
        className="restaurant-grid"
        aria-label="Restaurant listings"
      >
        {sortedRestaurants.map(restaurant => (
          <RestaurantCard key={restaurant.id} restaurant={restaurant} />
        ))}
      </section>
    </>
  )
}
