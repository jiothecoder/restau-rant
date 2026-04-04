import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Navbar.css'

// ─── Icons (inline SVG — no dependency needed) ───────────────────────────────

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  )
}

function BellIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  )
}

function ProfileIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

function ReviewsIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  )
}

function DashboardIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  )
}

function SignOutIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}

// ─── Auth states for dev toggle ───────────────────────────────────────────────
// 'logged-out' | 'consumer' | 'business'

const MOCK_CONSUMER = {
  type: 'consumer',
  name: 'Simone R.',
  avatar: 'https://i.pravatar.cc/150?img=47',
  verified: true,
  points: 2100,
}

const MOCK_BUSINESS = {
  type: 'business',
  name: 'Kin & Fire',
  avatar: 'https://i.pravatar.cc/150?img=12',
  verified: true,
  points: null,
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // DEV ONLY: cycle through auth states to preview all three navbar states
  const [authState, setAuthState] = useState('logged-out') // 'logged-out' | 'consumer' | 'business'

  const dropdownRef = useRef(null)
  const navigate = useNavigate()

  const user = authState === 'consumer'
    ? MOCK_CONSUMER
    : authState === 'business'
      ? MOCK_BUSINESS
      : null

  // Scroll listener — triggers blur/darken effect
  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 8)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleSearchSubmit(e) {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  function handleSignOut() {
    setDropdownOpen(false)
    setAuthState('logged-out')
  }

  // DEV: cycle auth states for previewing
  function cycleAuthState() {
    setAuthState(prev =>
      prev === 'logged-out' ? 'consumer'
      : prev === 'consumer' ? 'business'
      : 'logged-out'
    )
    setDropdownOpen(false)
  }

  return (
    <nav className={`navbar${scrolled ? ' navbar--scrolled' : ''}`} role="navigation">
      <div className="navbar__inner">

        {/* ── Left: Wordmark ── */}
        <Link to="/" className="navbar__wordmark" aria-label="Restau-RANT home">
          <span className="navbar__wordmark-restau">Restau</span>
          <span className="navbar__wordmark-dash">-</span>
          <span className="navbar__wordmark-rant">RANT</span>
        </Link>

        {/* ── Center: Search ── */}
        <div className="navbar__search">
          <form className="navbar__search-form" onSubmit={handleSearchSubmit} role="search">
            <span className="navbar__search-icon" aria-hidden="true">
              <SearchIcon />
            </span>
            <input
              className="navbar__search-input"
              type="search"
              placeholder="Search restaurants, cuisines, cities..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              aria-label="Search restaurants"
            />
          </form>
        </div>

        {/* ── Right: Auth Actions ── */}
        <div className="navbar__actions">

          {/* DEV toggle — remove before production */}
          <button
            onClick={cycleAuthState}
            style={{
              fontSize: '10px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--color-text-secondary)',
              border: '1px dashed var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '2px 6px',
              cursor: 'pointer',
              background: 'transparent',
            }}
            title="DEV: cycle auth state"
          >
            [{authState}]
          </button>

          {/* Logged out */}
          {!user && (
            <>
              <button className="navbar__btn navbar__btn--ghost">Log in</button>
              <button className="navbar__btn navbar__btn--accent">Sign up</button>
            </>
          )}

          {/* Logged in (consumer or business) */}
          {user && (
            <div className="navbar__user">
              <button className="navbar__bell" aria-label="Notifications">
                <BellIcon />
                <span className="navbar__bell-dot" aria-hidden="true" />
              </button>

              <div className="navbar__dropdown-wrapper" ref={dropdownRef}>
                <button
                  className="navbar__avatar-btn"
                  onClick={() => setDropdownOpen(prev => !prev)}
                  aria-expanded={dropdownOpen}
                  aria-haspopup="true"
                  aria-label="User menu"
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className={`navbar__avatar${user.verified ? ' navbar__avatar--verified' : ''}`}
                  />
                </button>

                {/* Dropdown */}
                <div
                  className={`navbar__dropdown${dropdownOpen ? ' navbar__dropdown--open' : ''}`}
                  role="menu"
                >
                  {/* Header */}
                  <div className="navbar__dropdown-header">
                    <div className="navbar__dropdown-name">
                      {user.name}
                      {user.verified && (
                        <span className="navbar__dropdown-verified-badge">Verified</span>
                      )}
                    </div>
                    {user.type === 'consumer' && (
                      <div className="navbar__dropdown-points">
                        <span>{user.points.toLocaleString()} pts</span> · Verified reviewer
                      </div>
                    )}
                    {user.type === 'business' && (
                      <div className="navbar__dropdown-points">
                        Business account
                      </div>
                    )}
                  </div>

                  {/* Items */}
                  <div className="navbar__dropdown-items" role="none">
                    {user.type === 'consumer' && (
                      <>
                        <Link
                          to="/profile"
                          className="navbar__dropdown-item"
                          role="menuitem"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <ProfileIcon /> Profile
                        </Link>
                        <Link
                          to="/my-reviews"
                          className="navbar__dropdown-item"
                          role="menuitem"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <ReviewsIcon /> My Reviews
                        </Link>
                      </>
                    )}

                    {user.type === 'business' && (
                      <>
                        <Link
                          to="/dashboard"
                          className="navbar__dropdown-item navbar__dropdown-item--dashboard"
                          role="menuitem"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <DashboardIcon /> Dashboard
                        </Link>
                        <Link
                          to="/profile"
                          className="navbar__dropdown-item"
                          role="menuitem"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <ProfileIcon /> Restaurant Profile
                        </Link>
                      </>
                    )}

                    <div className="navbar__dropdown-divider" role="separator" />

                    <button
                      className="navbar__dropdown-item navbar__dropdown-item--danger"
                      role="menuitem"
                      onClick={handleSignOut}
                    >
                      <SignOutIcon /> Sign out
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </nav>
  )
}
