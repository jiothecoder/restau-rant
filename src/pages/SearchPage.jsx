import { useState, useEffect, useMemo } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { getRestaurants } from '../services/supabase'
import { useSEO } from '../hooks/useSEO'
import './SearchPage.css'
import { IconSearch } from '../components/ui/Icons'

// ─── Normalize Supabase row → component shape ─────────────────────────────────

function normalizeRestaurant(r) {
  const ratings       = (r.reviews || []).map(rv => rv.rating)
  const totalReviews  = ratings.length
  const averageRating = totalReviews > 0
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

// ─── Constants ────────────────────────────────────────────────────────────────

const PRICE_OPTIONS = [
  { value: 1, label: '$'    },
  { value: 2, label: '$$'   },
  { value: 3, label: '$$$'  },
  { value: 4, label: '$$$$' },
]

const SORT_OPTIONS = [
  { value: 'rating',     label: 'Top Rated'       },
  { value: 'reviews',    label: 'Most Reviewed'   },
  { value: 'price-asc',  label: 'Price: Low–High' },
  { value: 'price-desc', label: 'Price: High–Low' },
]

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80'

// ─── Components ───────────────────────────────────────────────────────────────

function PriceDisplay({ range }) {
  return (
    <span>
      {'$'.repeat(range)}
      <span style={{ opacity: 0.3 }}>{'$'.repeat(4 - range)}</span>
    </span>
  )
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  )
}

function FilterSidebar({ filters, setFilters, cuisines }) {
  function toggleCuisine(cuisine) {
    setFilters(f => ({
      ...f,
      cuisines: f.cuisines.includes(cuisine)
        ? f.cuisines.filter(c => c !== cuisine)
        : [...f.cuisines, cuisine],
    }))
  }

  function togglePrice(price) {
    setFilters(f => ({
      ...f,
      prices: f.prices.includes(price)
        ? f.prices.filter(p => p !== price)
        : [...f.prices, price],
    }))
  }

  const hasActiveFilters =
    filters.cuisines.length > 0 ||
    filters.prices.length > 0 ||
    filters.city.trim().length > 0

  return (
    <aside className="filter-sidebar">
      <div className="filter-sidebar__header">
        <span className="filter-sidebar__title">Filters</span>
        {hasActiveFilters && (
          <button className="filter-sidebar__clear" onClick={() => setFilters({ cuisines: [], prices: [], city: '' })}>
            Clear all
          </button>
        )}
      </div>

      {cuisines.length > 0 && (
        <div className="filter-card">
          <span className="filter-card__label">Cuisine</span>
          <div className="filter-pills">
            {cuisines.map(cuisine => (
              <button
                key={cuisine}
                className={`filter-pill${filters.cuisines.includes(cuisine) ? ' filter-pill--active' : ''}`}
                onClick={() => toggleCuisine(cuisine)}
              >
                {cuisine}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="filter-card">
        <span className="filter-card__label">Neighborhood</span>
        <input
          type="text"
          className="filter-city-input"
          placeholder="e.g. Northeast, Uptown…"
          value={filters.city}
          onChange={e => setFilters(f => ({ ...f, city: e.target.value }))}
        />
      </div>

      <div className="filter-card">
        <span className="filter-card__label">Price range</span>
        <div className="filter-price">
          {PRICE_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              className={`filter-price__btn${filters.prices.includes(value) ? ' filter-price__btn--active' : ''}`}
              onClick={() => togglePrice(value)}
              aria-pressed={filters.prices.includes(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </aside>
  )
}

function ResultCard({ restaurant }) {
  const { name, slug, cuisine, neighborhood, city, state, coverImage, priceRange, tags, verified, claimed, stats } = restaurant

  return (
    <Link to={`/restaurant/${slug}`} className="result-card">
      <div className="result-card__image-wrapper">
        <img
          src={coverImage || PLACEHOLDER_IMAGE}
          alt={name}
          className="result-card__image img-fade"
          loading="lazy"
          onLoad={e => e.currentTarget.classList.add('img-fade--loaded')}
        />
        <div className="result-card__price"><PriceDisplay range={priceRange} /></div>
      </div>
      <div className="result-card__body">
        <div>
          <div className="result-card__top">
            <h3 className="result-card__name">{name}</h3>
            <div className="result-card__rating">
              {stats.totalReviews > 0 ? (
                <>
                  <span className="result-card__rating-score">{stats.averageRating.toFixed(1)}</span>
                  <span className="result-card__rating-count">{stats.totalReviews.toLocaleString()} rants</span>
                </>
              ) : (
                <span className="result-card__rating-count">No reviews yet</span>
              )}
            </div>
          </div>
          <div className="result-card__meta">
            <span>{cuisine}</span>
            {neighborhood && (
              <>
                <span className="result-card__meta-dot" aria-hidden="true" />
                <span>{neighborhood}</span>
              </>
            )}
            <span className="result-card__meta-dot" aria-hidden="true" />
            <span>{city}, {state}</span>
          </div>
        </div>
        <div className="result-card__bottom">
          <div className="result-card__tags">
            {(tags || []).slice(0, 3).map(tag => (
              <span key={tag} className="result-card__tag">{tag}</span>
            ))}
          </div>
          <div className="result-card__badges">
            {verified && <span className="result-card__badge result-card__badge--verified">Verified</span>}
            {!claimed && <span className="result-card__badge result-card__badge--unclaimed">Unclaimed</span>}
          </div>
        </div>
      </div>
    </Link>
  )
}

// ─── Skeleton Result Card ─────────────────────────────────────────────────────

function SkeletonResultCard() {
  return (
    <div className="result-card--skeleton" aria-hidden="true">
      <div className="sk-image skeleton" />
      <div className="sk-body">
        <div className="sk-name skeleton" />
        <div className="sk-meta skeleton" />
        <div className="sk-tags skeleton" />
      </div>
    </div>
  )
}

// ─── SearchPage ───────────────────────────────────────────────────────────────

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryFromUrl = searchParams.get('q') || ''

  useSEO({
    title: queryFromUrl
      ? `"${queryFromUrl}" — Minneapolis Restaurant Search | Restau-RANT`
      : 'Search Minneapolis Restaurants | Restau-RANT',
    description: 'Search Minneapolis restaurants by name, cuisine, neighborhood, or vibe. Real reviews from real diners — no ads, no fluff.',
  })
  const [inputValue, setInputValue] = useState(queryFromUrl)
  const [sort, setSort]             = useState('rating')
  const [filters, setFilters]       = useState({ cuisines: [], prices: [], city: '' })
  const [allRestaurants, setAllRestaurants] = useState([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => { setInputValue(queryFromUrl) }, [queryFromUrl])

  // Load all restaurants once on mount
  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      const { data, error } = await getRestaurants()
      if (!cancelled && !error && data) {
        setAllRestaurants(data.map(normalizeRestaurant))
      }
      if (!cancelled) setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [])

  // Derive cuisine list from real data
  const cuisines = useMemo(
    () => [...new Set(allRestaurants.map(r => r.cuisine).filter(Boolean))].sort(),
    [allRestaurants]
  )

  const results = useMemo(() => {
    if (!queryFromUrl.trim()) return []
    const q = queryFromUrl.toLowerCase().trim()
    return allRestaurants.filter(r => {
      const textMatch =
        r.name?.toLowerCase().includes(q) ||
        r.cuisine?.toLowerCase().includes(q) ||
        r.neighborhood?.toLowerCase().includes(q) ||
        r.city?.toLowerCase().includes(q) ||
        (r.tags || []).some(t => t.toLowerCase().includes(q))
      if (!textMatch) return false
      if (filters.cuisines.length > 0 && !filters.cuisines.includes(r.cuisine)) return false
      if (filters.prices.length > 0 && !filters.prices.includes(r.priceRange)) return false
      if (filters.city.trim()) {
        const cityQ = filters.city.toLowerCase().trim()
        if (
          !r.city?.toLowerCase().includes(cityQ) &&
          !r.neighborhood?.toLowerCase().includes(cityQ)
        ) return false
      }
      return true
    })
  }, [queryFromUrl, filters, allRestaurants])

  const sorted = useMemo(() => {
    const list = [...results]
    switch (sort) {
      case 'rating':     return list.sort((a, b) => b.stats.averageRating - a.stats.averageRating)
      case 'reviews':    return list.sort((a, b) => b.stats.totalReviews - a.stats.totalReviews)
      case 'price-asc':  return list.sort((a, b) => a.priceRange - b.priceRange)
      case 'price-desc': return list.sort((a, b) => b.priceRange - a.priceRange)
      default:           return list
    }
  }, [results, sort])

  function handleSearch(e) {
    e.preventDefault()
    if (inputValue.trim()) setSearchParams({ q: inputValue.trim() })
  }

  const hasQuery = queryFromUrl.trim().length > 0

  return (
    <div className="search-page">
      {hasQuery && (
        <div className="search-page__header">
          <div className="search-page__eyebrow">
            <span className="search-page__eyebrow-line" aria-hidden="true" />
            <span className="search-page__eyebrow-text">Search results</span>
          </div>
          <h1 className="search-page__headline">
            Results for <span className="search-page__headline-query">"{queryFromUrl}"</span>
          </h1>
          {!loading && (
            <p className="search-page__meta">
              <span>{sorted.length}</span> {sorted.length === 1 ? 'restaurant' : 'restaurants'} found
            </p>
          )}
        </div>
      )}

      <form className="search-page__bar" onSubmit={handleSearch} role="search">
        <div className="search-page__input-wrapper">
          <span className="search-page__input-icon" aria-hidden="true"><SearchIcon /></span>
          <input
            type="search"
            className="search-page__input"
            placeholder="Search restaurants, cuisines, neighborhoods..."
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            aria-label="Search restaurants"
            autoFocus={!hasQuery}
          />
        </div>
        <button type="submit" className="search-page__search-btn">Search</button>
      </form>

      {!hasQuery && (
        <div className="search-prompt">
          <div className="search-prompt__icon"><IconSearch size={32} /></div>
          <h2 className="search-prompt__title">What are you looking for?</h2>
          <p className="search-prompt__sub">Search by restaurant name, cuisine, or neighborhood.</p>
        </div>
      )}

      {hasQuery && (
        <div className="search-page__body">
          <FilterSidebar filters={filters} setFilters={setFilters} cuisines={cuisines} />
          <div className="search-results">
            <div className="search-results__toolbar">
              <span className="search-results__count">
                {loading ? '…' : <><span>{sorted.length}</span> {sorted.length === 1 ? 'result' : 'results'}</>}
              </span>
              <div className="search-results__sort">
                <span className="search-results__sort-label">Sort</span>
                <select className="search-results__sort-select" value={sort} onChange={e => setSort(e.target.value)}>
                  {SORT_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => <SkeletonResultCard key={i} />)
            ) : sorted.length === 0 ? (
              <div className="search-empty">
                <h2 className="search-empty__title">No results found.</h2>
                <p className="search-empty__sub">Nothing matched <strong>"{queryFromUrl}"</strong> with your current filters.</p>
              </div>
            ) : (
              sorted.map(restaurant => <ResultCard key={restaurant.id} restaurant={restaurant} />)
            )}
          </div>
        </div>
      )}
    </div>
  )
}
