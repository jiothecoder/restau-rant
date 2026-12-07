import { useState } from 'react'
import { Link } from 'react-router-dom'
import { joinWaitlist, isSupabaseReady } from '../services/supabase'
import { useSEO } from '../hooks/useSEO'
import '../styles/coming-soon.css'

// ─── Shared nav ───────────────────────────────────────────────────────────────

export function CSNav({ ctaLabel = 'Join waitlist', ctaHref = '#waitlist' }) {
  return (
    <nav className="cs-nav">
      <Link to="/" className="cs-nav__wordmark">
        <span className="cs-nav__wordmark-restau">Restau</span>
        <span className="cs-nav__wordmark-dash">-</span>
        <span className="cs-nav__wordmark-rant">RANT</span>
      </Link>
      <a href={ctaHref} className="cs-nav__cta">{ctaLabel}</a>
    </nav>
  )
}

// ─── Shared footer ────────────────────────────────────────────────────────────

export function CSFooter() {
  return (
    <footer className="cs-footer">
      <span className="cs-footer__copy">
        © 2025 Restau<span>-</span>RANT · Minneapolis, MN · All rights reserved
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-5)' }}>
        <a
          href="/legal/restau-rant-privacy-policy.pdf"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            color: 'var(--color-text-secondary)',
            textDecoration: 'none',
            letterSpacing: '0.04em',
            transition: 'color 150ms ease',
          }}
          onMouseOver={e => e.target.style.color = 'var(--color-accent)'}
          onMouseOut={e => e.target.style.color = 'var(--color-text-secondary)'}
        >
          Privacy Policy ↗
        </a>
        <a
          href="/legal/restau-rant-terms-of-use.pdf"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            color: 'var(--color-text-secondary)',
            textDecoration: 'none',
            letterSpacing: '0.04em',
            transition: 'color 150ms ease',
          }}
          onMouseOver={e => e.target.style.color = 'var(--color-accent)'}
          onMouseOut={e => e.target.style.color = 'var(--color-text-secondary)'}
        >
          Terms of Use ↗
        </a>
      </div>
    </footer>
  )
}

// ─── Waitlist form ────────────────────────────────────────────────────────────

function WaitlistForm({ defaultType = 'foodie' }) {
  const [type,    setType]    = useState(defaultType)
  const [email,   setEmail]   = useState('')
  const [done,    setDone]    = useState(false)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email.trim() || !email.includes('@')) return
    setError('')
    setLoading(true)
    try {
      if (!isSupabaseReady()) {
        setError('Sign-up is temporarily unavailable. Email hello@restau-rant.com to join the list.')
        return
      }
      const { error: dbErr, duplicate } = await joinWaitlist(email.trim(), type)
      if (dbErr) {
        console.error('Waitlist insert error:', dbErr)
        const isProd = ['restau-rant.com', 'www.restau-rant.com'].includes(window.location.hostname)
        setError(isProd
          ? 'Something went wrong. Please try again or email hello@restau-rant.com.'
          : `Error: ${dbErr.message} (code: ${dbErr.code})`
        )
        return
      }
      if (duplicate) {
        setError('That email is already on the list!')
        return
      }
      setDone(true)
    } catch (err) {
      console.error('Waitlist error:', err)
      setError('Something went wrong. Please try again or email hello@restau-rant.com.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="cs-waitlist-section" id="waitlist">
      {/* Toggle: foodie vs restaurant */}
      <div className="cs-waitlist-toggle">
        <button
          className={`cs-waitlist-toggle__btn${type === 'foodie' ? ' cs-waitlist-toggle__btn--active' : ''}`}
          onClick={() => setType('foodie')}
        >
          I'm a foodie
        </button>
        <button
          className={`cs-waitlist-toggle__btn${type === 'restaurant' ? ' cs-waitlist-toggle__btn--active' : ''}`}
          onClick={() => setType('restaurant')}
        >
          I own a restaurant
        </button>
      </div>

      {!done ? (
        <>
          <form className="cs-waitlist" onSubmit={handleSubmit}>
            <input
              type="email"
              className="cs-waitlist__input"
              placeholder={type === 'foodie' ? 'your@email.com' : 'you@yourrestaurant.com'}
              value={email}
              onChange={e => { setEmail(e.target.value); setError('') }}
              aria-label="Email address"
            />
            <button
              type="submit"
              className="cs-waitlist__btn"
              disabled={loading || !email.trim()}
            >
              {loading ? 'Adding...' : 'Notify me'}
            </button>
          </form>
          {error && (
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: '11px',
              color: 'var(--color-destructive)', marginTop: 'var(--space-2)',
            }}>
              {error}
            </div>
          )}
        </>
      ) : (
        <div className="cs-waitlist__success">
          ✓ You're on the list — we'll be in touch soon.
        </div>
      )}

      <span style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        color: 'var(--color-text-secondary)',
        opacity: 0.6,
        letterSpacing: '0.06em',
      }}>
        No spam. Just a heads up when we launch in Minneapolis.
      </span>
    </div>
  )
}

// ─── ComingSoonPage ───────────────────────────────────────────────────────────

export default function ComingSoonPage() {
  useSEO({
    title:       'Restau-RANT — Honest Restaurant Reviews for Minneapolis',
    description: 'Real reviews from real Minneapolis diners. No algorithms, no paid placements — just honest takes on restaurants across North Loop, Northeast, Uptown, and Eat Street. Join the waitlist.',
  })

  return (
    <div className="cs-page">
      <CSNav ctaLabel="Join waitlist" ctaHref="#waitlist" />

      {/* ── Hero ── */}
      <section className="cs-hero" aria-label="Coming soon hero">
        <div className="cs-hero__content">

          <div className="cs-hero__badge cs-animate">
            <span className="cs-hero__badge-dot" aria-hidden="true" />
            Launching in Minneapolis
          </div>

          <h1 className="cs-h1 cs-animate cs-animate--delay-1">
            Real reviews.<br />
            <em>Real restaurants.</em>
          </h1>

          <p className="cs-hero__sub cs-animate cs-animate--delay-2">
            Restau-RANT is a <strong>community-driven restaurant review platform</strong> built
            for Minneapolis diners and the local restaurants they love. No algorithms pushing
            paid ads. No fake five-star floods. Just honest reviews from people who actually eat out —
            and tools for restaurant owners who care about their reputation.
          </p>

          {/* Audience CTAs */}
          <div className="cs-split cs-animate cs-animate--delay-3">
            <Link to="/for-foodies" className="cs-split-btn cs-split-btn--foodie">
              <span className="cs-split-btn__icon" style={{display:"inline-flex"}}><IconUtensils size={18}/></span>
              <span className="cs-split-btn__label">I'm a foodie</span>
              <span className="cs-split-btn__sub">Find your next great meal</span>
            </Link>
            <Link to="/for-restaurants" className="cs-split-btn cs-split-btn--restaurant">
              <span className="cs-split-btn__icon" style={{display:"inline-flex"}}><IconStore size={18}/></span>
              <span className="cs-split-btn__label">I own a restaurant</span>
              <span className="cs-split-btn__sub">Take control of your presence</span>
            </Link>
          </div>

          {/* Waitlist */}
          <div className="cs-animate cs-animate--delay-4">
            <WaitlistForm />
            <p style={{
              marginTop: 'var(--space-4)',
              fontFamily: 'var(--font-mono)',
              fontSize: '12px',
              color: 'var(--color-text-secondary)',
            }}>
              Already curious?{' '}
              <Link
                to="/app"
                style={{ color: 'var(--color-accent)', textDecoration: 'none' }}
              >
                Preview the experience →
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* ── Social proof / stats ── */}
      <div className="cs-section--dark">
        <div className="cs-section cs-section--tight" style={{ textAlign: 'center' }}>
          <p style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'var(--text-xs)',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'var(--color-text-secondary)',
            marginBottom: 'var(--space-8)',
          }}>
            Built differently
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 'var(--space-8)',
            maxWidth: '600px',
            margin: '0 auto',
          }}>
            {[
              { value: '100%', label: 'Ad-free reviews' },
              { value: 'RANTER', label: 'Verified reviewer status' },
              { value: 'Free', label: 'For restaurants to claim' },
            ].map(stat => (
              <div key={stat.label} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-2xl)',
                  fontWeight: 'var(--font-weight-medium)',
                  color: 'var(--color-accent)',
                }}>
                  {stat.value}
                </span>
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--color-text-secondary)',
                }}>
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Why Minneapolis ── */}
      <section className="cs-section" aria-label="About">
        <div style={{ maxWidth: '640px', margin: '0 auto', textAlign: 'center' }}>
          <div className="cs-eyebrow" style={{ justifyContent: 'center' }}>
            <span className="cs-eyebrow__line" aria-hidden="true" />
            Why Minneapolis
          </div>
          <h2 className="cs-h2" style={{ marginBottom: 'var(--space-6)' }}>
            The Twin Cities dining scene<br />deserves <em>better tools.</em>
          </h2>
          <p className="cs-body" style={{ margin: '0 auto', textAlign: 'center' }}>
            Minneapolis has one of the most exciting independent restaurant scenes in the country.
            From Northeast to Uptown, Eat Street to North Loop — the food is world-class
            and the stories behind these restaurants deserve to be told properly.
            Restau-RANT is built to surface the best of it, verified review by review.
          </p>
        </div>
      </section>

      <CSFooter />
    </div>
  )
}
