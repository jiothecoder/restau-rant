import { Link } from 'react-router-dom'
import { useSEO } from '../hooks/useSEO'
import '../styles/coming-soon.css'

// ─── Mockup: Homepage restaurant grid ─────────────────────────────────────────

function MockHomepage() {
  const cards = [
    { name: 'Maison Noir', cuisine: 'French Bistro', rating: '4.6', reviews: '284', img: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', tags: ['Date Night', 'Wine Bar'], verified: true },
    { name: 'Kin & Fire',  cuisine: 'Modern Korean', rating: '4.8', reviews: '512', img: 'https://images.unsplash.com/photo-1498654896293-37aacf113fd9?w=600&q=80', tags: ['Lunch Special', 'BYOB'], verified: true },
    { name: 'Brass Tacks', cuisine: 'Craft Burgers', rating: '4.1', reviews: '638', img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80', tags: ['Late Night', 'Happy Hour'], verified: false },
  ]

  return (
    <div className="cs-mockup-wrapper">
      <div className="cs-mockup-chrome">
        <div className="cs-mockup-chrome__dot" />
        <div className="cs-mockup-chrome__dot" />
        <div className="cs-mockup-chrome__dot" />
        <div className="cs-mockup-chrome__bar">
          <span className="cs-mockup-chrome__url">restau-rant.com</span>
        </div>
      </div>

      <div style={{ padding: 'var(--space-4)', background: 'var(--color-bg-base)' }}>
        {/* Mini hero */}
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 900,
            fontSize: 'clamp(1.2rem, 3vw, 1.8rem)',
            letterSpacing: '-0.03em',
            color: 'var(--color-text-primary)',
            lineHeight: 1,
          }}>
            The best tables in <span style={{ color: 'var(--color-accent)' }}>Minneapolis</span>.
          </div>
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            color: 'var(--color-text-secondary)',
            marginTop: 'var(--space-2)',
            letterSpacing: '0.04em',
          }}>
            Minneapolis · 5 restaurants nearby
          </div>
        </div>

        {/* Sort pills */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: 'var(--space-3)' }}>
          {['Top Rated', 'Most Reviewed', 'Price'].map((pill, i) => (
            <div key={pill} style={{
              padding: '3px 10px',
              borderRadius: '999px',
              fontSize: '10px',
              fontFamily: 'var(--font-mono)',
              background: i === 0 ? 'var(--color-accent)' : 'var(--color-bg-surface)',
              color: i === 0 ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
              border: `1px solid ${i === 0 ? 'var(--color-accent)' : 'var(--color-border)'}`,
            }}>
              {pill}
            </div>
          ))}
        </div>

        {/* Cards grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-3)' }}>
          {cards.map(card => (
            <div key={card.name} className="cs-mock-card">
              <div style={{ position: 'relative' }}>
                <img src={card.img} alt={card.name} className="cs-mock-card__img" />
                {card.verified && (
                  <span style={{
                    position: 'absolute', top: '6px', right: '6px',
                    background: 'var(--color-verified)', color: 'var(--color-text-inverse)',
                    fontSize: '8px', fontFamily: 'var(--font-mono)',
                    padding: '1px 6px', borderRadius: '999px',
                    textTransform: 'uppercase', letterSpacing: '0.06em',
                  }}>Verified</span>
                )}
              </div>
              <div className="cs-mock-card__body">
                <div className="cs-mock-card__row">
                  <span className="cs-mock-card__name">{card.name}</span>
                  <span className="cs-mock-card__rating">{card.rating}</span>
                </div>
                <div className="cs-mock-card__meta">{card.cuisine}</div>
                <div className="cs-mock-tags">
                  {card.tags.map(t => <span key={t} className="cs-mock-tag">{t}</span>)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Mockup: RANTER profile ────────────────────────────────────────────────────

function MockRanterProfile() {
  return (
    <div className="cs-mockup-wrapper">
      <div className="cs-mockup-chrome">
        <div className="cs-mockup-chrome__dot" />
        <div className="cs-mockup-chrome__dot" />
        <div className="cs-mockup-chrome__dot" />
        <div className="cs-mockup-chrome__bar">
          <span className="cs-mockup-chrome__url">restau-rant.com/profile/simoner</span>
        </div>
      </div>

      <div style={{ background: 'var(--color-bg-base)' }}>
        {/* Banner */}
        <div style={{
          height: '80px',
          background: 'linear-gradient(135deg, #141414, #1e1e1e)',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <img
            src="https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=40"
            alt=""
            style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.5 }}
          />
        </div>

        <div style={{ padding: 'var(--space-3) var(--space-4)' }}>
          {/* Avatar row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '-28px', marginBottom: 'var(--space-3)' }}>
            <div style={{ position: 'relative' }}>
              <img
                src="https://i.pravatar.cc/150?img=47"
                alt="Simone R."
                style={{
                  width: '56px', height: '56px',
                  borderRadius: '999px',
                  border: '3px solid var(--color-bg-base)',
                  objectFit: 'cover',
                  outline: '2px solid var(--color-verified)',
                  outlineOffset: '2px',
                }}
              />
            </div>
            <div style={{
              height: '28px', padding: '0 12px',
              border: '1px solid var(--color-border)',
              borderRadius: '999px',
              fontSize: '11px',
              fontFamily: 'var(--font-body)',
              color: 'var(--color-text-secondary)',
              display: 'flex', alignItems: 'center',
              alignSelf: 'flex-end',
            }}>
              Edit profile
            </div>
          </div>

          {/* Name + badges */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{
              fontFamily: 'var(--font-display)', fontWeight: 900,
              fontSize: 'var(--text-lg)', color: 'var(--color-text-primary)',
              letterSpacing: '-0.02em',
            }}>
              Simone R.
            </span>
            <span className="cs-mock-ranter-badge">BLABBER</span>
            <span style={{
              fontSize: '9px', fontFamily: 'var(--font-mono)',
              color: 'var(--color-text-inverse)', background: 'var(--color-verified)',
              padding: '1px 6px', borderRadius: '999px',
              letterSpacing: '0.06em', textTransform: 'uppercase',
            }}>Verified</span>
          </div>

          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-3)' }}>
            SF food writer. Waterfront tables and natural wine.
          </div>

          {/* Stats */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
            borderTop: '1px solid var(--color-border)',
            borderBottom: '1px solid var(--color-border)',
            padding: 'var(--space-3) 0', marginBottom: 'var(--space-4)',
          }}>
            {[
              { v: '71',    l: 'Rants'   },
              { v: '2,100', l: 'Points', accent: true },
              { v: 'Verified', l: 'Status'  },
              { v: '2022',  l: 'Member'  },
            ].map(s => (
              <div key={s.l} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: '13px',
                  fontWeight: 500, color: s.accent ? 'var(--color-accent)' : 'var(--color-text-primary)',
                }}>
                  {s.v}
                </span>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: '8px',
                  letterSpacing: '0.1em', textTransform: 'uppercase',
                  color: 'var(--color-text-secondary)',
                }}>
                  {s.l}
                </span>
              </div>
            ))}
          </div>

          {/* Rant preview */}
          <div style={{
            background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)', padding: 'var(--space-3)',
          }}>
            <div style={{ fontSize: '9px', fontFamily: 'var(--font-mono)', color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>
              Foghorn · San Francisco
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '12px', color: 'var(--color-text-primary)', marginBottom: '4px' }}>
              Waterfront dining done right — mostly
            </div>
            <div style={{ fontSize: '10px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              Foghorn has a view you can't beat and the clam chowder in a sourdough bowl is the real deal...
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Mockup: Review card ──────────────────────────────────────────────────────

function MockReviewCard() {
  return (
    <div className="cs-mockup-wrapper">
      <div className="cs-mockup-chrome">
        <div className="cs-mockup-chrome__dot" />
        <div className="cs-mockup-chrome__dot" />
        <div className="cs-mockup-chrome__dot" />
        <div className="cs-mockup-chrome__bar">
          <span className="cs-mockup-chrome__url">restau-rant.com/restaurant/kin-and-fire</span>
        </div>
      </div>

      <div style={{ padding: 'var(--space-4)', background: 'var(--color-bg-base)' }}>
        {/* Tab bar */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--color-border)', marginBottom: 'var(--space-4)', gap: 'var(--space-1)' }}>
          {['Rants', 'From the Kitchen', 'Gallery'].map((tab, i) => (
            <div key={tab} style={{
              padding: '8px 12px',
              fontFamily: 'var(--font-mono)', fontSize: '9px',
              letterSpacing: '0.08em', textTransform: 'uppercase',
              color: i === 0 ? 'var(--color-accent)' : 'var(--color-text-secondary)',
              borderBottom: i === 0 ? '2px solid var(--color-accent)' : '2px solid transparent',
              marginBottom: '-1px',
              cursor: 'pointer',
            }}>
              {tab} {i === 0 && <span style={{ background: 'rgba(249,115,22,0.15)', color: 'var(--color-accent)', borderRadius: '999px', padding: '0 4px', fontSize: '8px' }}>3</span>}
            </div>
          ))}
        </div>

        {/* Review card */}
        <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-3)' }}>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <img src="https://i.pravatar.cc/150?img=33" alt="" style={{ width: '36px', height: '36px', borderRadius: '999px', border: '2px solid var(--color-border)', objectFit: 'cover' }} />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '12px', color: 'var(--color-text-primary)' }}>Daniel K.</span>
                  <span className="cs-mock-ranter-badge">YAPPER</span>
                </div>
                <div style={{ fontSize: '9px', color: 'var(--color-text-secondary)', fontFamily: 'var(--font-mono)' }}>View profile →</div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', gap: '2px' }}>
                {[1,2,3,4,5].map(i => (
                  <svg key={i} width="10" height="10" viewBox="0 0 24 24"
                    fill="var(--color-accent)" stroke="var(--color-accent)" strokeWidth="2">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </div>
              <div style={{ fontSize: '9px', fontFamily: 'var(--font-mono)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>Nov 1, 2024</div>
            </div>
          </div>

          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '13px', color: 'var(--color-text-primary)', marginBottom: '6px' }}>
            Kin & Fire changed my standards for Korean food
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
            I've eaten in Koreatown my whole life and Kin & Fire is doing something genuinely different. The galbi jjim is braised low and slow...
          </div>

          {/* Sub ratings */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '6px', marginTop: 'var(--space-3)', padding: 'var(--space-2)', background: 'var(--color-bg-elevated)', borderRadius: 'var(--radius-sm)' }}>
            {['Food','Service','Ambiance','Value'].map(label => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '8px', fontFamily: 'var(--font-mono)', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '1px', marginTop: '2px' }}>
                  {[1,2,3,4,5].map(i => (
                    <svg key={i} width="7" height="7" viewBox="0 0 24 24"
                      fill="var(--color-accent)" stroke="var(--color-accent)" strokeWidth="2">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── ForFoodiesPage ───────────────────────────────────────────────────────────

export default function ForFoodiesPage() {
  useSEO({
    title:       'For Foodies — Restau-RANT Minneapolis',
    description: 'Discover the best restaurants in Minneapolis through honest, ad-free reviews from real diners. No paid placement. Just honest takes.',
  })

  return (
    <div className="cs-page">

      {/* ── Hero ── */}
      <section className="cs-feature-hero">
        <div className="cs-feature-hero__text cs-animate">
          <Link to="/" className="cs-btn cs-btn--ghost">← Browse restaurants</Link>
          <div className="cs-eyebrow">
            <span className="cs-eyebrow__line" aria-hidden="true" />
            For foodies
          </div>
          <h1 className="cs-h1">
            Find your next<br /><em>great meal</em><br />in Minneapolis.
          </h1>
          <p className="cs-body">
            Restau-RANT surfaces the best restaurants in the Twin Cities through
            <strong> honest, ad-free reviews</strong> from real diners.
            No paid placement. No star manipulation. Just the honest word from
            people who eat out as much as you do.
          </p>
          <div className="cs-cta-row">
            <Link to="/" className="cs-btn cs-btn--accent">
              Browse restaurants →
            </Link>
            <Link to="/restaurant/submit" className="cs-btn cs-btn--ghost">
              Add a restaurant
            </Link>
          </div>
        </div>
        <div className="cs-feature-hero__mockup cs-animate cs-animate--delay-2">
          <div className="cs-mockup-glow" aria-hidden="true" />
          <MockHomepage />
        </div>
      </section>

      <hr className="cs-divider" />

      {/* ── Feature row 1: RANTER system ── */}
      <div className="cs-feature-row cs-feature-row--flip">
        <div className="cs-feature-row__text cs-animate">
          <div className="cs-eyebrow">
            <span className="cs-eyebrow__line" aria-hidden="true" />
            The RANTER system
          </div>
          <h2 className="cs-h2">Reviews from people<br />who <em>actually go out.</em></h2>
          <p className="cs-body">
            Every rant earns points. Detailed reviews, photos and helpful votes earn
            more, and as your points grow you climb five tiers — from <strong>Mumbler</strong> to
            <strong> Yapper</strong>, <strong>Blabber</strong>, <strong>Jabber Jaw</strong> and,
            finally, <strong>RANTER</strong>. It's a simple trust system: the more you
            contribute, the more your voice is heard. No bots. No sock puppets.
            No one-star bombs from a competitor's burner account.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
            {[
              'Earn points for every rant, photo and helpful vote',
              'Climb five tiers, from Mumbler to RANTER',
              'Complete your profile with a photo and bio for bonus points',
              'Build a public profile that shows your food taste',
            ].map(item => (
              <div key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                <span style={{
                  width: '18px', height: '18px',
                  background: 'rgba(249,115,22,0.12)',
                  border: '1px solid rgba(249,115,22,0.25)',
                  borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, marginTop: '2px',
                }}>
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none"
                    stroke="var(--color-accent)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{item}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="cs-feature-row__mockup cs-animate cs-animate--delay-1">
          <div className="cs-mockup-glow" aria-hidden="true" />
          <MockRanterProfile />
        </div>
      </div>

      <hr className="cs-divider" />

      {/* ── Feature row 2: Reviews ── */}
      <div className="cs-feature-row">
        <div className="cs-feature-row__text cs-animate">
          <div className="cs-eyebrow">
            <span className="cs-eyebrow__line" aria-hidden="true" />
            Real rants
          </div>
          <h2 className="cs-h2">Reviews with<br /><em>actual opinions.</em></h2>
          <p className="cs-body">
            Every rant on Restau-RANT includes an overall rating, sub-scores for
            food, service, ambiance, and value, and a written take that doesn't
            pull punches. The best reviews bubble up. The helpful count keeps
            quality visible at a glance.
          </p>
        </div>
        <div className="cs-feature-row__mockup cs-animate cs-animate--delay-1">
          <div className="cs-mockup-glow" aria-hidden="true" />
          <MockReviewCard />
        </div>
      </div>

      <hr className="cs-divider" />

      {/* ── Feature cards ── */}
      <div className="cs-section">
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-10)' }}>
          <h2 className="cs-h2">Everything you need to<br /><em>eat well in Minneapolis.</em></h2>
        </div>
        <div className="cs-feature-grid">
          {[
            { icon: 'pin', title: 'Location-aware discovery', body: 'Open the app and instantly see what\'s around you. Sorted by rating, price, cuisine — your call.' },
            { icon: 'search', title: 'Powerful search', body: 'Search by restaurant name, cuisine type, neighborhood, or vibe. Filter by price and city to narrow it down.' },
            { icon: 'camera', title: 'Real photos from real visits', body: 'Photos attached to rants — not stock shots from the restaurant\'s PR team. See what the food actually looks like.' },
            { icon: 'chart', title: 'No ads, ever', body: 'Restau-RANT doesn\'t sell ad space. No restaurant can pay to appear higher in results or suppress bad reviews.' },
            { icon: '⭐', title: 'Sub-rating breakdowns', body: 'Every review breaks down food, service, ambiance, and value separately. Know exactly what you\'re walking into.' },
            { icon: 'edit', title: 'Your full rant history', body: 'Every restaurant you\'ve reviewed, searchable and shareable. Your taste in one place.' },
          ].map(f => (
            <div key={f.title} className="cs-feature-card">
              <div className="cs-feature-card__icon">{f.icon}</div>
              <div className="cs-feature-card__title">{f.title}</div>
              <div className="cs-feature-card__body">{f.body}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── CTA ── */}
      <div className="cs-section--dark">
        <div className="cs-section cs-section--tight" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-6)' }}>
          <h2 className="cs-h2">Ready to eat better<br />in <em>Minneapolis?</em></h2>
          <p className="cs-body" style={{ textAlign: 'center', margin: '0 auto' }}>
            We're live. Browse real reviews from real diners — no ads, no algorithms, no fluff.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link to="/" className="cs-btn cs-btn--accent">Browse restaurants →</Link>
            <Link to="/restaurant/submit" className="cs-btn cs-btn--ghost">Add a restaurant</Link>
          </div>
        </div>
      </div>

    </div>
  )
}
