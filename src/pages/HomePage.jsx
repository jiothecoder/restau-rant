import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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
  const reviews      = r.reviews || []
  const ratings      = reviews.map(rv => rv.rating)
  const totalReviews = ratings.length
  const averageRating = totalReviews > 0
    ? ratings.reduce((sum, n) => sum + n, 0) / totalReviews
    : 0
  // Pick the highest-rated review with a body for the card snippet (no profile join on this query)
  const topReview = reviews
    .filter(rv => rv.body && rv.body.trim().length > 10)
    .sort((a, b) => b.rating - a.rating)[0] || null
  if (topReview) topReview.profiles = null  // profiles not fetched on list query
  return {
    ...r,
    priceRange:  r.price_range  ?? r.priceRange  ?? 0,
    coverImage:  r.cover_image  ?? r.coverImage  ?? null,
    tags:        r.tags         ?? [],
    stats: { averageRating, totalReviews, topReview },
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

// ─── Skeleton Card ────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="restaurant-card--skeleton" aria-hidden="true">
      <div className="sk-image skeleton" />
      <div className="sk-body">
        <div className="sk-name skeleton" />
        <div className="sk-meta skeleton" />
        <div className="sk-snippet skeleton" />
        <div className="sk-snippet-2 skeleton" />
      </div>
    </div>
  )
}

// ─── Restaurant Card ──────────────────────────────────────────────────────────

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80'

function ReviewerAvatar({ username, avatarUrl, size = 20 }) {
  const initials = username ? username.slice(0, 2).toUpperCase() : '??'
  if (avatarUrl) {
    return <img src={avatarUrl} alt={username} className="rc-avatar rc-avatar--img" style={{ width: size, height: size }} />
  }
  return (
    <span className="rc-avatar" style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {initials}
    </span>
  )
}

function RestaurantCard({ restaurant }) {
  const navigate = useNavigate()
  const { name, slug, cuisine, neighborhood, state,
          coverImage, priceRange, verified, claimed, stats } = restaurant

  const hasReviews = stats.totalReviews > 0
  const topReview  = stats.topReview || null
  const snippet = topReview?.body
    ? topReview.body.length > 110 ? topReview.body.slice(0, 110).trimEnd() + '\u2026' : topReview.body
    : null
  const reviewer = topReview?.profiles

  return (
    <Link to={`/restaurant/${slug}`} className="restaurant-card">

      {/* Cover photo */}
      <div className="restaurant-card__image-wrapper">
        <img
          src={coverImage || PLACEHOLDER_IMAGE}
          alt={name}
          className="restaurant-card__image img-fade"
          loading="lazy"
          onLoad={e => e.currentTarget.classList.add('img-fade--loaded')}
        />
        {verified && (
          <span className="restaurant-card__badge restaurant-card__badge--verified">Verified</span>
        )}
      </div>

      {/* Body */}
      <div className="restaurant-card__body">

        {/* Name + rating */}
        <div className="restaurant-card__top-row">
          <h3 className="restaurant-card__name">{name}</h3>
          {hasReviews && (
            <div className="restaurant-card__rating">
              <span className="restaurant-card__rating-score">{stats.averageRating.toFixed(1)}</span>
              <span className="restaurant-card__rating-star" aria-hidden="true">★</span>
            </div>
          )}
        </div>

        {/* Cuisine · Neighborhood · Price */}
        <div className="restaurant-card__meta">
          <span className="restaurant-card__cuisine">{cuisine}</span>
          <span className="restaurant-card__meta-dot" aria-hidden="true" />
          <span className="restaurant-card__location">{neighborhood}, {state}</span>
          {priceRange > 0 && (
            <>
              <span className="restaurant-card__meta-dot" aria-hidden="true" />
              <span className="restaurant-card__price"><PriceDisplay range={priceRange} /></span>
            </>
          )}
        </div>

        {/* Review snippet */}
        {snippet ? (
          <p className="restaurant-card__snippet">{'\u201c'}{snippet}{'\u201d'}</p>
        ) : !hasReviews ? (
          <p className="restaurant-card__no-reviews">Be the first to rant {'\u2192'}</p>
        ) : null}

        {/* Reviewer */}
        {reviewer && (
          <div className="restaurant-card__reviewer">
            <ReviewerAvatar username={reviewer.username} avatarUrl={reviewer.avatar_url} size={20} />
            <span className="restaurant-card__reviewer-name">@{reviewer.username}</span>
            {reviewer.verified && <span className="restaurant-card__reviewer-badge" title="Verified diner">✓</span>}
            <span className="restaurant-card__rant-count">
              {stats.totalReviews} {stats.totalReviews === 1 ? 'rant' : 'rants'}
            </span>
          </div>
        )}

        {/* Unclaimed nudge */}
        {!claimed && (
          <div className="restaurant-card__unclaimed">
            <span className="restaurant-card__unclaimed-text">Owner not verified</span>
            <button
              className="restaurant-card__unclaimed-cta"
              onClick={e => { e.preventDefault(); e.stopPropagation(); navigate(`/claim/${slug}`) }}
            >
              Claim listing {'\u2192'}
            </button>
          </div>
        )}

      </div>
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
          Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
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
