import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getRestaurants } from '../services/supabase'
import { useSEO } from '../hooks/useSEO'
import './HomePage.css'

// ─── Sort options ─────────────────────────────────────────────────────────────

const SORT_OPTIONS = [
  { key: 'rating',        label: 'Top Rated' },
  { key: 'reviews',       label: 'Most Reviewed' },
  { key: 'price-asc',     label: 'Price: Low–High' },
  { key: 'price-desc',    label: 'Price: High–Low' },
]

function normalizeRestaurant(r) {
  const ratings     = (r.reviews || []).map(rv => rv.rating)
  const totalReviews   = ratings.length
  const averageRating  = totalReviews > 0
    ? ratings.reduce((sum, n) => sum + n, 0) / totalReviews
    : 0
  return {
    ...r,
    priceRange:  r.price_range  ?? r.priceRange  ?? 0,
    coverImage:  r.cover_image  ?? r.coverImage  ?? null,
    tags:        r.tags         ?? [],
    stats: { averageRating, totalReviews },
  }
}

function sortRestaurants(list, sortKey) {
  const sorted = [...list]
  switch (sortKey) {
    case 'rating':
      return sorted.sort((a, b) => b.stats.averageRating - a.stats.averageRating)
    case 'reviews':
      return sorted.sort((a, b) => b.stats.totalReviews - a.stats.totalReviews)
    case 'price-asc':
      return sorted.sort((a, b) => (a.priceRange || 0) - (b.priceRange || 0))
    case 'price-desc':
      return sorted.sort((a, b) => (b.priceRange || 0) - (a.priceRange || 0))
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

// ─── Restaurant Card ──────────────────────────────────────────────────────────

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80'

function RestaurantCard({ restaurant }) {
  const { name, slug, cuisine, neighborhood, city, state,
          coverImage, priceRange, tags, verified, claimed, stats } = restaurant

  const hasReviews = stats.totalReviews > 0

  return (
    <Link to={`/restaurant/${slug}`} className="restaurant-card">
      {/* Image */}
      <div className="restaurant-card__image-wrapper">
        <img
          src={coverImage || PLACEHOLDER_IMAGE}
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
            {hasReviews ? (
              <>
                <span className="restaurant-card__rating-score">
                  {stats.averageRating.toFixed(1)}
                </span>
                <span className="restaurant-card__rating-count">
                  {stats.totalReviews.toLocaleString()} {stats.totalReviews === 1 ? 'review' : 'reviews'}
                </span>
              </>
            ) : (
              <span className="restaurant-card__rating-count restaurant-card__rating-count--empty">
                Be the first to rant
              </span>
            )}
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

// ─── HomePage ─────────────────────────────────────────────────────────────────

export default function HomePage() {
  useSEO({
    title:       'Minneapolis Restaurant Reviews — Restau-RANT',
    description: 'Honest restaurant reviews from real Minneapolis diners. No ads, no paid placement — just the best tables in the Twin Cities, ranked by people who actually eat out.',
  })

  const [activeSort, setActiveSort]     = useState('rating')
  const [restaurants, setRestaurants]   = useState([])
  const [loading, setLoading]           = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      const { data, error } = await getRestaurants()
      if (!cancelled && !error && data) {
        setRestaurants(data.map(normalizeRestaurant))
      }
      if (!cancelled) setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [])

  const sortedRestaurants = sortRestaurants(restaurants, activeSort)

  return (
    <>
      {/* ── Hero ── */}
      <section className="hero" aria-label="Page hero">

        {/* Eyebrow label */}
        <div className="hero__eyebrow">
          <span className="hero__eyebrow-line" aria-hidden="true" />
          <span className="hero__eyebrow-text">Restaurant Reviews</span>
        </div>

        {/* Headline */}
        <h1 className="hero__headline">
          The best tables<br />
          in{' '}
          <span className="hero__headline-city">Minneapolis</span>
          .
        </h1>

        {/* Sub-headline */}
        <p className="hero__sub">
          Real reviews from <strong>verified diners</strong>. No algorithms,
          no ads — just the restaurants worth your time.
        </p>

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
          {loading ? '…' : <><span>{sortedRestaurants.length}</span> restaurants</>}
        </span>
      </div>

      {/* ── Restaurant Grid ── */}
      <section
        className="restaurant-grid"
        aria-label="Restaurant listings"
      >
        {loading ? (
          <p className="restaurant-grid__empty">Loading…</p>
        ) : sortedRestaurants.length === 0 ? (
          <p className="restaurant-grid__empty">No restaurants found yet. <a href="/restaurant/submit">Add one!</a></p>
        ) : (
          sortedRestaurants.map(restaurant => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))
        )}
      </section>
    </>
  )
}
