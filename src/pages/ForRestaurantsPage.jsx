import { Link } from 'react-router-dom'
import { useSEO } from '../hooks/useSEO'
import '../styles/coming-soon.css'
import { isNativeApp } from '../lib/platform'

// ─── Mockup: Dashboard free snippet ───────────────────────────────────────────

function MockDashboard() {
  return (
    <div className="cs-mockup-wrapper">
      <div className="cs-mockup-chrome">
        <div className="cs-mockup-chrome__dot" />
        <div className="cs-mockup-chrome__dot" />
        <div className="cs-mockup-chrome__dot" />
        <div className="cs-mockup-chrome__bar">
          <span className="cs-mockup-chrome__url">restau-rant.com/dashboard</span>
        </div>
      </div>

      <div style={{ padding: 'var(--space-4)', background: 'var(--color-bg-base)' }}>
        {/* Dashboard header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-4)' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--color-accent)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '4px' }}>
              Dashboard
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '18px', color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>
              Kin & Fire
            </div>
          </div>
          <div style={{
            padding: '4px 10px',
            background: 'var(--color-verified)',
            color: 'var(--color-text-inverse)',
            borderRadius: '999px',
            fontSize: '9px',
            fontFamily: 'var(--font-mono)',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            alignSelf: 'flex-start',
          }}>
            Verified
          </div>
        </div>

        {/* Stat row */}
        <div className="cs-mock-stat-bar" style={{ marginBottom: 'var(--space-4)' }}>
          {[
            { v: '4.8',    l: 'Avg rating'    },
            { v: '512',    l: 'Total rants'   },
            { v: '7,810',  l: 'Monthly views' },
          ].map(s => (
            <div key={s.l} className="cs-mock-stat">
              <span className="cs-mock-stat__value">{s.v}</span>
              <span className="cs-mock-stat__label">{s.l}</span>
            </div>
          ))}
        </div>

        {/* Rating breakdown */}
        <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-3)' }}>
            Rating breakdown
          </div>
          {[
            { star: 5, count: 390, pct: 76 },
            { star: 4, count: 88,  pct: 17 },
            { star: 3, count: 24,  pct: 5  },
            { star: 2, count: 6,   pct: 1  },
            { star: 1, count: 4,   pct: 1  },
          ].map(row => (
            <div key={row.star} className="cs-mock-bar-row">
              <span className="cs-mock-bar-label">{row.star}</span>
              <div className="cs-mock-bar-track">
                <div className="cs-mock-bar-fill" style={{ width: `${row.pct}%` }} />
              </div>
              <span className="cs-mock-bar-count">{row.count}</span>
            </div>
          ))}
        </div>

        {/* Recent review to respond to */}
        <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 'var(--space-3)' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-2)' }}>
            Recent rant
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <img src="https://i.pravatar.cc/150?img=33" alt="" style={{ width: '24px', height: '24px', borderRadius: '999px', objectFit: 'cover' }} />
            <span style={{ fontSize: '11px', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--color-text-primary)' }}>
              Daniel K.
            </span>
            <span className="cs-mock-ranter-badge">RANTER</span>
          </div>
          <div style={{ fontSize: '10px', color: 'var(--color-text-secondary)', lineHeight: 1.5, marginBottom: 'var(--space-2)' }}>
            "Kin & Fire changed my standards for Korean food..."
          </div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '4px',
            height: '24px', padding: '0 10px',
            background: 'var(--color-accent)', borderRadius: '999px',
            fontSize: '9px', fontFamily: 'var(--font-body)', fontWeight: 700,
            color: 'var(--color-text-inverse)', cursor: 'pointer',
          }}>
            Respond →
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Mockup: Claim flow ────────────────────────────────────────────────────────

function MockClaimFlow() {
  return (
    <div className="cs-mockup-wrapper">
      <div className="cs-mockup-chrome">
        <div className="cs-mockup-chrome__dot" />
        <div className="cs-mockup-chrome__dot" />
        <div className="cs-mockup-chrome__dot" />
        <div className="cs-mockup-chrome__bar">
          <span className="cs-mockup-chrome__url">restau-rant.com/claim/maison-noir</span>
        </div>
      </div>

      <div style={{ background: 'var(--color-bg-base)', padding: 'var(--space-4)' }}>
        {/* Restaurant card */}
        <div style={{ position: 'relative', marginBottom: 'var(--space-4)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
          <img
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=60"
            alt=""
            style={{ width: '100%', height: '80px', objectFit: 'cover', display: 'block' }}
          />
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to bottom, transparent 20%, rgba(14,14,14,0.9) 100%)',
            display: 'flex', alignItems: 'flex-end', padding: 'var(--space-2)',
          }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '14px', color: 'var(--color-text-primary)' }}>
              Maison Noir
            </span>
          </div>
        </div>

        {/* Progress */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: 'var(--space-4)' }}>
          {['Confirm', 'Verify', 'Complete'].map((step, i) => (
            <div key={step} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {i > 0 && <div style={{ width: '20px', height: '1px', background: i <= 1 ? 'var(--color-verified)' : 'var(--color-border)' }} />}
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{
                  width: '20px', height: '20px', borderRadius: '999px',
                  background: i < 1 ? 'var(--color-verified)' : i === 1 ? 'var(--color-accent)' : 'transparent',
                  border: `1px solid ${i < 1 ? 'var(--color-verified)' : i === 1 ? 'var(--color-accent)' : 'var(--color-border)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '9px', fontFamily: 'var(--font-mono)',
                  color: i < 2 ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
                }}>
                  {i < 1 ? '✓' : i + 1}
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', letterSpacing: '0.06em', textTransform: 'uppercase', color: i === 1 ? 'var(--color-text-primary)' : 'var(--color-text-secondary)' }}>
                  {step}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Step 2 panel */}
        <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 'var(--space-4)' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--color-accent)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '6px' }}>
            Step 2 of 2
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '14px', color: 'var(--color-text-primary)', marginBottom: 'var(--space-3)' }}>
            Verify your email
          </div>
          <div style={{ fontSize: '10px', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-3)', lineHeight: 1.5 }}>
            Enter a work email at <span style={{ color: 'var(--color-accent)' }}>maisonnoir.com</span> to verify ownership.
          </div>
          <div style={{ height: '32px', background: 'var(--color-bg-elevated)', border: '1px solid var(--color-accent)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', padding: '0 10px', marginBottom: 'var(--space-3)' }}>
            <span style={{ fontSize: '10px', color: 'var(--color-text-secondary)', fontFamily: 'var(--font-body)' }}>manager@maisonnoir.com</span>
          </div>
          <div style={{
            height: '28px', background: 'var(--color-accent)',
            borderRadius: '999px', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '10px',
            fontFamily: 'var(--font-body)', fontWeight: 700,
            color: 'var(--color-text-inverse)',
          }}>
            Send verification link →
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Mockup: From the Kitchen ─────────────────────────────────────────────────

function MockKitchen() {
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

      <div style={{ background: 'var(--color-bg-base)', padding: 'var(--space-4)' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--color-border)', marginBottom: 'var(--space-4)' }}>
          {['Rants', 'From the Kitchen', 'Gallery'].map((tab, i) => (
            <div key={tab} style={{
              padding: '8px 12px',
              fontFamily: 'var(--font-mono)', fontSize: '9px',
              letterSpacing: '0.08em', textTransform: 'uppercase',
              color: i === 1 ? 'var(--color-accent)' : 'var(--color-text-secondary)',
              borderBottom: i === 1 ? '2px solid var(--color-accent)' : '2px solid transparent',
              marginBottom: '-1px',
            }}>
              {tab}
            </div>
          ))}
        </div>

        {/* Description block */}
        <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 'var(--space-4)', marginBottom: 'var(--space-3)' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--color-accent)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>
            From the kitchen
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', lineHeight: 1.7, fontStyle: 'italic' }}>
            <span style={{ color: 'var(--color-accent)', fontSize: '2rem', lineHeight: 0, verticalAlign: '-0.8rem', marginRight: '4px', opacity: 0.6 }}>"</span>
            Kin & Fire started as a popup in a parking lot in 2020. Four years later we have a full kitchen, a Michelin Bib Gourmand, and the same banchan recipe our head chef's grandmother made in Busan...
          </div>
        </div>

        {/* Photo grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)' }}>
          <img src="https://images.unsplash.com/photo-1498654896293-37aacf113fd9?w=300&q=60" alt="" style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', borderRadius: 'var(--radius-sm)', gridColumn: '1/-1' }} />
          <img src="https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=300&q=60" alt="" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
          <img src="https://images.unsplash.com/photo-1590301157890-4810ed352733?w=300&q=60" alt="" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
        </div>
      </div>
    </div>
  )
}

// ─── ForRestaurantsPage ───────────────────────────────────────────────────────

export default function ForRestaurantsPage() {
  useSEO({
    title:       'For Restaurant Owners — Restau-RANT Minneapolis',
    description: 'Claim your free Minneapolis restaurant listing, respond to reviews, and reach diners who value honest recommendations. Built for Twin Cities restaurants.',
  })

  return (
    <div className="cs-page">

      {/* ── Hero ── */}
      <section className="cs-feature-hero">
        <div className="cs-feature-hero__text cs-animate">
          <Link to="/" className="cs-btn cs-btn--ghost">← Browse restaurants</Link>
          <div className="cs-eyebrow">
            <span className="cs-eyebrow__line" aria-hidden="true" />
            For restaurants
          </div>
          <h1 className="cs-h1">
            Your restaurant.<br /><em>Your story.</em><br />Your data.
          </h1>
          <p className="cs-body">
            Minneapolis diners are already talking about your restaurant.
            Restau-RANT gives you the tools to <strong>own that conversation</strong> —
            respond to reviews, keep your listing accurate, post your own content,
            and understand your audience. Free to claim. No credit card required.
          </p>
          <div className="cs-cta-row">
            <Link to="/" className="cs-btn cs-btn--accent">
              Find your listing →
            </Link>
            <Link to="/restaurant/submit" className="cs-btn cs-btn--ghost">
              Add your restaurant
            </Link>
          </div>
        </div>
        <div className="cs-feature-hero__mockup cs-animate cs-animate--delay-2">
          <div className="cs-mockup-glow" aria-hidden="true" />
          <MockDashboard />
        </div>
      </section>

      <hr className="cs-divider" />

      {/* ── Feature row 1: Claiming ── */}
      <div className="cs-feature-row cs-feature-row--flip">
        <div className="cs-feature-row__text cs-animate">
          <div className="cs-eyebrow">
            <span className="cs-eyebrow__line" aria-hidden="true" />
            Claim your listing
          </div>
          <h2 className="cs-h2">Verify once.<br /><em>Control forever.</em></h2>
          <p className="cs-body">
            Your restaurant is likely already listed on Restau-RANT — added by a diner
            who visited. Claiming it takes minutes: verify with a work email at your
            restaurant's domain, and the listing is yours to manage. No gatekeeping,
            no waiting for approval.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
            {[
              'Find your listing and click "Claim this listing"',
              'Verify with a work email at your restaurant\'s domain',
              'Restau-RANT staff confirms and issues your verified badge',
              'You\'re live — free dashboard unlocked immediately',
            ].map((item, i) => (
              <div key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                <span style={{
                  width: '22px', height: '22px', flexShrink: 0,
                  background: 'var(--color-accent)', borderRadius: '999px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-mono)', fontSize: '10px',
                  fontWeight: 700, color: 'var(--color-text-inverse)', marginTop: '1px',
                }}>
                  {i + 1}
                </span>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{item}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="cs-feature-row__mockup cs-animate cs-animate--delay-1">
          <div className="cs-mockup-glow" aria-hidden="true" />
          <MockClaimFlow />
        </div>
      </div>

      <hr className="cs-divider" />

      {/* ── Feature row 2: From the Kitchen ── */}
      <div className="cs-feature-row">
        <div className="cs-feature-row__text cs-animate">
          <div className="cs-eyebrow">
            <span className="cs-eyebrow__line" aria-hidden="true" />
            From the Kitchen
          </div>
          <h2 className="cs-h2">Tell your story<br /><em>your way.</em></h2>
          <p className="cs-body">
            Every claimed restaurant gets a dedicated <strong>"From the Kitchen"</strong> tab
            on their listing — a space to share your story, post your own photos, and
            speak directly to diners before they even read a review. It's your voice,
            on your listing, for free.
          </p>
        </div>
        <div className="cs-feature-row__mockup cs-animate cs-animate--delay-1">
          <div className="cs-mockup-glow" aria-hidden="true" />
          <MockKitchen />
        </div>
      </div>

      <hr className="cs-divider" />

      {/* ── Feature cards (web only: no pricing inside the iOS app) ── */}
      {!isNativeApp && (
      <div className="cs-section">
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-10)' }}>
          <h2 className="cs-h2">Free vs <em>Pro.</em></h2>
          <p className="cs-body" style={{ textAlign: 'center', margin: 'var(--space-4) auto 0' }}>
            Claiming your listing is always free. Pro unlocks the full marketing suite.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
          {/* Free */}
          <div style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-xl)', padding: 'var(--space-8)' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-2)' }}>
              Free — always
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'var(--text-3xl)', color: 'var(--color-text-primary)', letterSpacing: '-0.03em', marginBottom: 'var(--space-6)' }}>
              $0
            </div>
            {[
              'Claim and verify your listing',
              'Basic analytics — rating, review count, views',
              'Respond to reviews',
              'From the Kitchen tab — story + photos',
              'Update hours, contact info, description',
              'Claimed badge on your listing',
            ].map(item => (
              <div key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                  stroke="var(--color-verified)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '2px' }}>
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>{item}</span>
              </div>
            ))}
          </div>

          {/* Pro */}
          <div style={{ background: 'rgba(249,115,22,0.04)', border: '1px solid rgba(249,115,22,0.25)', borderRadius: 'var(--radius-xl)', padding: 'var(--space-8)' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-accent)', marginBottom: 'var(--space-2)' }}>
              Pro
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'var(--text-3xl)', color: 'var(--color-text-primary)', letterSpacing: '-0.03em', marginBottom: '4px' }}>
              $50<span style={{ fontSize: 'var(--text-lg)', fontWeight: 400 }}>/mo</span>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-6)' }}>
              or $500/yr — save 2 months
            </div>
            {[
              'Everything in Free',
              'Full analytics dashboard — trends, traffic sources, peak hours',
              'Verified badge — staff-confirmed listing',
              'Promoted placement in search results',
              'Customer insights — cuisine preferences, visit frequency',
              'Priority support',
            ].map(item => (
              <div key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                  stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '2px' }}>
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      )}

      {/* ── CTA ── */}
      <div className="cs-section--dark">
        <div className="cs-section cs-section--tight" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-6)' }}>
          <h2 className="cs-h2">Your listing is waiting.<br /><em>Claim it free.</em></h2>
          <p className="cs-body" style={{ textAlign: 'center', margin: '0 auto' }}>
            Minneapolis diners are already finding you on Restau-RANT. Claim your listing
            and take control — respond to reviews, tell your story, and see who's showing up.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link to="/" className="cs-btn cs-btn--accent">Find your listing →</Link>
            <Link to="/restaurant/submit" className="cs-btn cs-btn--ghost">Add your restaurant</Link>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--color-text-secondary)', opacity: 0.6, letterSpacing: '0.06em' }}>
            Free to claim · No credit card required
          </span>
        </div>
      </div>

    </div>
  )
}
