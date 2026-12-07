import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useSEO } from '../hooks/useSEO'
import { supabase, isSupabaseReady } from '../services/supabase'
import AuthModal from '../components/ui/AuthModal'
import './RestaurantSubmitPage.css'
import { IconSparkles, IconChartBar, IconUtensils, IconShieldLock } from '../components/ui/Icons'

// ─── Constants ────────────────────────────────────────────────────────────────

const STEPS = [
  { key: 'basics',      label: 'Basics'      },
  { key: 'hours',       label: 'Hours'       },
  { key: 'description', label: 'Description' },
]

const DAYS = [
  { key: 'mon', label: 'Monday'    },
  { key: 'tue', label: 'Tuesday'   },
  { key: 'wed', label: 'Wednesday' },
  { key: 'thu', label: 'Thursday'  },
  { key: 'fri', label: 'Friday'    },
  { key: 'sat', label: 'Saturday'  },
  { key: 'sun', label: 'Sunday'    },
]

const CUISINES = [
  'American', 'Barbecue', 'Breakfast', 'Burgers', 'Chinese', 'Coffee & Cafe',
  'French', 'Greek', 'Indian', 'Italian', 'Japanese', 'Korean', 'Mediterranean',
  'Mexican', 'Middle Eastern', 'Pizza', 'Seafood', 'Somali', 'Sushi',
  'Thai', 'Vietnamese', 'Other',
]

const PRICE_RANGES = [
  { value: 1, label: '$',    desc: 'Under $15 per person'  },
  { value: 2, label: '$$',   desc: '$15–$30 per person'    },
  { value: 3, label: '$$$',  desc: '$30–$60 per person'    },
  { value: 4, label: '$$$$', desc: 'Over $60 per person'   },
]

// Twin Cities metro — only cities we accept submissions for
const TWIN_CITIES_CITIES = new Set([
  'minneapolis', 'st. paul', 'saint paul', 'st paul',
  'bloomington', 'plymouth', 'brooklyn park', 'maple grove',
  'woodbury', 'burnsville', 'eagan', 'eden prairie',
  'coon rapids', 'blaine', 'lakeville', 'minnetonka',
  'apple valley', 'edina', 'st. louis park', 'saint louis park',
  'st louis park', 'maplewood', 'roseville', 'richfield',
  'brooklyn center', 'columbia heights', 'fridley', 'crystal',
  'new hope', 'golden valley', 'robbinsdale', 'south st. paul',
  'south saint paul', 'west st. paul', 'west saint paul',
  'mendota heights', 'inver grove heights', 'cottage grove',
  'hastings', 'stillwater', 'shakopee', 'chaska', 'chanhassen',
  'prior lake', 'savage', 'north st. paul', 'rosemount',
  'farmington', 'andover', 'champlin', 'anoka', 'elk river',
  'rogers', 'osseo', 'deephaven', 'wayzata', 'excelsior',
  'spring lake park', 'columbia heights', 'new brighton',
  'shoreview', 'arden hills', 'white bear lake', 'vadnais heights',
  'little canada', 'north oaks', 'gem lake', 'mahtomedi',
])

function isInTwinCities(city) {
  return TWIN_CITIES_CITIES.has(city.toLowerCase().trim())
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function slugify(name) {
  return name.toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

function CheckSmall() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

// ─── Step 1: Basic Info ───────────────────────────────────────────────────────

function StepBasics({ form, setForm }) {
  return (
    <div className="submit-panel">
      <h2 className="submit-panel__title">Tell us about your restaurant.</h2>

      <div className="submit-field">
        <label className="submit-field__label">
          Restaurant name <span className="submit-field__required">*</span>
        </label>
        <input
          type="text"
          className="submit-field__input"
          placeholder="e.g. Maison Noir"
          value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          autoFocus
        />
      </div>

      <div className="submit-field-row">
        <div className="submit-field">
          <label className="submit-field__label">
            Cuisine type <span className="submit-field__required">*</span>
          </label>
          <select
            className="submit-field__select"
            value={form.cuisine}
            onChange={e => setForm(f => ({ ...f, cuisine: e.target.value }))}
          >
            <option value="">Select cuisine…</option>
            {CUISINES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="submit-field">
          <label className="submit-field__label">
            Price range <span className="submit-field__required">*</span>
          </label>
          <div style={{ display: 'flex', gap: 'var(--space-2)', height: '44px' }}>
            {PRICE_RANGES.map(p => (
              <button
                key={p.value}
                type="button"
                title={p.desc}
                onClick={() => setForm(f => ({ ...f, priceRange: p.value }))}
                style={{
                  flex: 1,
                  height: '44px',
                  borderRadius: 'var(--radius-md)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-xs)',
                  border: `1px solid ${form.priceRange === p.value ? 'var(--color-accent)' : 'var(--color-border)'}`,
                  background: form.priceRange === p.value ? 'var(--color-accent)' : 'var(--color-bg-elevated)',
                  color: form.priceRange === p.value ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="submit-field">
        <label className="submit-field__label">
          Street address <span className="submit-field__required">*</span>
        </label>
        <input
          type="text"
          className="submit-field__input"
          placeholder="e.g. 123 Main Street NE"
          value={form.address}
          onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
        />
      </div>

      <div className="submit-field-row">
        <div className="submit-field">
          <label className="submit-field__label">
            City <span className="submit-field__required">*</span>
          </label>
          <input
            type="text"
            className="submit-field__input"
            placeholder="Minneapolis"
            value={form.city}
            onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
          />
        </div>
        <div className="submit-field">
          <label className="submit-field__label">Neighborhood</label>
          <input
            type="text"
            className="submit-field__input"
            placeholder="e.g. Northeast, Uptown…"
            value={form.neighborhood}
            onChange={e => setForm(f => ({ ...f, neighborhood: e.target.value }))}
          />
        </div>
      </div>

      <div className="submit-field-row">
        <div className="submit-field">
          <label className="submit-field__label">Phone number</label>
          <input
            type="tel"
            className="submit-field__input"
            placeholder="(612) 555-0000"
            value={form.phone}
            onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
          />
        </div>
        <div className="submit-field">
          <label className="submit-field__label">Website</label>
          <input
            type="text"
            className="submit-field__input"
            placeholder="yourrestaurant.com"
            value={form.website}
            onChange={e => setForm(f => ({ ...f, website: e.target.value.replace(/^https?:\/\//, '') }))}
          />
        </div>
      </div>
    </div>
  )
}

// ─── Step 2: Hours ────────────────────────────────────────────────────────────

function StepHours({ form, setForm }) {
  return (
    <div className="submit-panel">
      <h2 className="submit-panel__title">What are your hours?</h2>

      <div className="submit-hours">
        {DAYS.map(day => (
          <div key={day.key} className="submit-hours__row">
            <span className="submit-hours__day">{day.label}</span>
            <input
              type="text"
              className="submit-hours__input"
              placeholder="e.g. 11:00 AM – 10:00 PM  or  Closed"
              value={form.hours[day.key] || ''}
              onChange={e => setForm(f => ({
                ...f,
                hours: { ...f.hours, [day.key]: e.target.value }
              }))}
            />
          </div>
        ))}
      </div>

      <p className="submit-field__hint">
        Type "Closed" for days you're not open. You can update hours anytime from your dashboard.
      </p>
    </div>
  )
}

// ─── Step 3: Description ──────────────────────────────────────────────────────

function StepDescription({ form, setForm }) {
  const charLimit = 800

  return (
    <div className="submit-panel">
      <h2 className="submit-panel__title">Tell your story.</h2>

      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 'var(--line-height-loose)', marginTop: 'calc(var(--space-2) * -1)' }}>
        This appears in the "From the Kitchen" tab on your listing. Tell diners who you are, what drives your food, and why they should visit.
      </p>

      <div className="submit-field">
        <label className="submit-field__label">
          About your restaurant
        </label>
        <textarea
          className="submit-field__textarea"
          placeholder="e.g. We opened in 2018 with one idea: serve the food we grew up eating, the way we remembered it. Everything is made from scratch…"
          rows={7}
          maxLength={charLimit}
          value={form.description}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
        />
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: form.description.length > charLimit * 0.85 ? 'var(--color-warning)' : 'var(--color-text-secondary)', textAlign: 'right' }}>
          {form.description.length} / {charLimit}
        </div>
      </div>

      <div style={{
        padding: 'var(--space-4)',
        background: 'rgba(232, 255, 71, 0.04)',
        border: '1px solid rgba(232, 255, 71, 0.15)',
        borderRadius: 'var(--radius-md)',
      }}>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--color-accent)', marginBottom: 'var(--space-2)' }}>
          What happens next
        </p>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 'var(--line-height-loose)' }}>
          Your restaurant will be live on Restau-RANT immediately. Our team will review your listing and issue a <strong style={{ color: 'var(--color-text-primary)', fontWeight: 500 }}>Verified badge</strong> within 3–5 business days. You'll get access to your free dashboard right away.
        </p>
      </div>
    </div>
  )
}

// ─── Success ──────────────────────────────────────────────────────────────────

function SubmitSuccess({ restaurantName, navigate }) {
  return (
    <div className="submit-success">
      <div className="submit-success__icon" style={{width:64,height:64,borderRadius:"50%",background:"rgba(249,115,22,0.08)",border:"1px solid rgba(249,115,22,0.2)",color:"var(--color-accent)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto"}}><IconSparkles size={28}/></div>
      <div className="submit-success__title">
        <span>{restaurantName}</span> is live.
      </div>
      <div className="submit-success__sub">
        Your listing is on Restau-RANT. Our team will review it and issue your verified badge within 3–5 business days.
      </div>
      <div className="submit-success__badge">
        ✓ Listing submitted
      </div>
      <div className="submit-success__next">
        <button
          className="submit-success__cta submit-success__cta--primary"
          onClick={() => navigate('/dashboard')}
        >
          <span className="submit-success__cta-icon" style={{display:"flex",color:"var(--color-accent)"}}><IconChartBar size={18}/></span>
          <span className="submit-success__cta-label">View your dashboard</span>
          <span className="submit-success__cta-sub">Stats, review responses, listing control</span>
        </button>
        <button
          className="submit-success__cta submit-success__cta--secondary"
          onClick={() => navigate('/app')}
          style={{ border: '1px solid var(--color-border)' }}
        >
          <span className="submit-success__cta-icon" style={{display:"flex",color:"var(--color-accent)"}}><IconUtensils size={18}/></span>
          <span className="submit-success__cta-label">Browse the app</span>
          <span className="submit-success__cta-sub">See how your listing looks to diners</span>
        </button>
      </div>
    </div>
  )
}

// ─── RestaurantSubmitPage ─────────────────────────────────────────────────────

const INITIAL_FORM = {
  name:        '',
  cuisine:     '',
  priceRange:  2,
  address:     '',
  city:        'Minneapolis',
  neighborhood:'',
  phone:       '',
  website:     '',
  hours: {
    mon: '', tue: '', wed: '', thu: '',
    fri: '', sat: '', sun: '',
  },
  description: '',
}

export default function RestaurantSubmitPage() {
  const { isLoggedIn, user, isBusiness } = useAuth()
  const navigate = useNavigate()

  const [stepIndex,  setStepIndex]  = useState(0)
  const [form,       setForm]       = useState(INITIAL_FORM)
  const [error,      setError]      = useState('')
  const [loading,    setLoading]    = useState(false)
  const [submitted,  setSubmitted]  = useState(false)
  const [showAuth,   setShowAuth]   = useState(false)

  useSEO({
    title:       'Add Your Minneapolis Restaurant — Restau-RANT',
    description: 'List your Minneapolis restaurant on Restau-RANT for free. Get discovered by real local diners who value honest, ad-free reviews.',
  })

  const currentStep = STEPS[stepIndex]

  function canAdvance() {
    if (currentStep.key === 'basics') {
      return form.name.trim() && form.cuisine && form.priceRange && form.address.trim() && form.city.trim()
    }
    return true // Hours and description are optional
  }

  function handleNext() {
    if (currentStep.key === 'basics' && form.city.trim() && !isInTwinCities(form.city)) {
      setError("Restau-RANT is currently limited to the Twin Cities metro area. We're not able to accept listings outside Minneapolis/St. Paul and surrounding suburbs yet.")
      return
    }
    if (stepIndex < STEPS.length - 1) {
      setStepIndex(i => i + 1)
      setError('')
    } else {
      handleSubmit()
    }
  }

  async function handleSubmit() {
    setError('')
    setLoading(true)

    try {
      const restaurantData = {
        name:               form.name.trim(),
        slug:               slugify(form.name.trim()),
        cuisine:            form.cuisine,
        price_range:        form.priceRange,
        address:            form.address.trim(),
        city:               form.city.trim(),
        state:              'MN',
        neighborhood:       form.neighborhood.trim() || null,
        phone:              form.phone.trim() || null,
        website:            form.website.trim() || null,
        hours:              form.hours,
        kitchen_description: form.description.trim() || null,
        claimed:            true,
        claimed_by:         user?.id || null,
        claimed_at:         new Date().toISOString(),
      }

      if (isSupabaseReady() && user) {
        const { error: dbError } = await supabase
          .from('restaurants')
          .insert(restaurantData)

        if (dbError) {
          if (dbError.message.includes('duplicate') || dbError.message.includes('unique')) {
            setError('A restaurant with this name already exists. Try searching for it and claiming the existing listing.')
          } else {
            setError('Error saving your restaurant: ' + dbError.message)
          }
          setLoading(false)
          return
        }
      }
      // Dev mode or success — show confirmation
      setSubmitted(true)
    } catch (err) {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ── Auth gate ──────────────────────────────────────────────────────────────
  if (!isLoggedIn) {
    return (
      <div className="submit-page">
        <button className="submit-page__back" onClick={() => navigate(-1)}>← Back</button>
        <div className="submit-auth-gate">
          <div className="submit-auth-gate__icon" style={{display:"flex",color:"var(--color-text-secondary)",justifyContent:"center"}}><IconShieldLock size={28}/></div>
          <div className="submit-auth-gate__title">Sign in to submit a restaurant.</div>
          <div className="submit-auth-gate__body">
            You need a Restau-RANT restaurant account to add and manage a listing.
          </div>
          <button
            className="submit-btn submit-btn--primary"
            onClick={() => setShowAuth(true)}
          >
            Sign up or log in
          </button>
        </div>
        {showAuth && <AuthModal initialMode="signup" onClose={() => setShowAuth(false)} />}
      </div>
    )
  }

  // ── Success ────────────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="submit-page">
        <SubmitSuccess restaurantName={form.name} navigate={navigate} />
      </div>
    )
  }

  return (
    <div className="submit-page">
      <button className="submit-page__back" onClick={() => navigate(-1)}>← Back</button>

      {/* Header */}
      <div className="submit-page__eyebrow">
        <span className="submit-page__eyebrow-line" aria-hidden="true" />
        New restaurant listing
      </div>
      <h1 className="submit-page__title">
        Add your restaurant<br />to Restau-RANT.
      </h1>
      <p className="submit-page__subtitle">
        Your listing goes live immediately. <strong>Free forever</strong> — no credit card, no catch.
        You'll get access to your dashboard as soon as you submit.
      </p>

      {/* Progress */}
      <div className="submit-progress">
        {STEPS.map((step, i) => {
          const isDone   = i < stepIndex
          const isActive = i === stepIndex
          return (
            <div key={step.key} className={`submit-progress__step${isActive ? ' submit-progress__step--active' : ''}`}
              style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              {i > 0 && (
                <div className={`submit-progress__line${isDone ? ' submit-progress__line--done' : ''}`} />
              )}
              <div className={`submit-progress__dot${isActive ? ' submit-progress__dot--active' : ''}${isDone ? ' submit-progress__dot--done' : ''}`}>
                {isDone ? <CheckSmall /> : i + 1}
              </div>
              <span className="submit-progress__label">{step.label}</span>
            </div>
          )
        })}
      </div>

      {/* Step panels */}
      {currentStep.key === 'basics' && (
        <StepBasics form={form} setForm={setForm} />
      )}
      {currentStep.key === 'hours' && (
        <StepHours form={form} setForm={setForm} />
      )}
      {currentStep.key === 'description' && (
        <StepDescription form={form} setForm={setForm} />
      )}

      {/* Error */}
      {error && (
        <div className="submit-error" style={{ marginTop: 'var(--space-4)' }}>{error}</div>
      )}

      {/* Actions */}
      <div className="submit-actions" style={{ marginTop: 'var(--space-5)' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
          Step {stepIndex + 1} of {STEPS.length}
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          {stepIndex > 0 && (
            <button className="submit-btn submit-btn--ghost" onClick={() => setStepIndex(i => i - 1)}>
              Back
            </button>
          )}
          <button
            className="submit-btn submit-btn--primary"
            onClick={handleNext}
            disabled={!canAdvance() || loading}
          >
            {loading
              ? 'Submitting…'
              : stepIndex === STEPS.length - 1
                ? 'Submit listing →'
                : 'Continue →'
            }
          </button>
        </div>
      </div>
    </div>
  )
}
