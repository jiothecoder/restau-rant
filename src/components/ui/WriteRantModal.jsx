import { useState, useEffect, useRef } from 'react'
import { createReview, uploadReviewPhoto, getReviewPoints, isSupabaseReady } from '../../services/supabase'
import { useAuth } from '../../context/AuthContext'
import { getTier, BREAKDOWN_LABELS } from '../../lib/tiers'
import TierBadge from './TierBadge'
import './WriteRantModal.css'

// ─── SVG Icons ────────────────────────────────────────────────────────────────

function IconX({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function IconCamera({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  )
}

function IconFlame({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 3z" />
    </svg>
  )
}


// ─── Constants ────────────────────────────────────────────────────────────────

const STEPS = [
  { key: 'rate',    label: 'Rate'    },
  { key: 'write',   label: 'Write'   },
  { key: 'photos',  label: 'Photos'  },
  { key: 'confirm', label: 'Confirm' },
]

const SUB_RATING_KEYS = ['food', 'service', 'ambiance', 'value']

const OVERALL_LABELS = {
  0: '',
  1: 'Terrible',
  2: 'Bad',
  3: 'OK',
  4: 'Good',
  5: 'Excellent',
}

const TITLE_MAX  = 80
const BODY_MAX   = 1200
const PHOTO_MAX  = 6

// ─── Star Input ───────────────────────────────────────────────────────────────

function StarInput({ value, onChange, size = 32 }) {
  const [hovered, setHovered] = useState(0)
  const display = hovered || value

  return (
    <div className="star-input">
      {[1, 2, 3, 4, 5].map(i => (
        <button
          key={i}
          type="button"
          className="star-input__star"
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(i)}
          aria-label={`Rate ${i} star${i > 1 ? 's' : ''}`}
        >
          <svg width={size} height={size} viewBox="0 0 24 24"
            fill={i <= display ? 'var(--color-accent)' : 'none'}
            stroke={i <= display ? 'var(--color-accent)' : 'var(--color-border)'}
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            style={{ transition: 'fill 0.1s ease, stroke 0.1s ease' }}
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </button>
      ))}
      {value > 0 && (
        <span className="star-input__label">{OVERALL_LABELS[value]}</span>
      )}
    </div>
  )
}

// Small star input for sub-ratings
function StarInputSmall({ value, onChange }) {
  const [hovered, setHovered] = useState(0)
  const display = hovered || value

  return (
    <div style={{ display: 'flex', gap: '3px' }}>
      {[1, 2, 3, 4, 5].map(i => (
        <button
          key={i}
          type="button"
          className="star-input__star"
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(i)}
          aria-label={`Rate ${i}`}
        >
          <svg width={18} height={18} viewBox="0 0 24 24"
            fill={i <= display ? 'var(--color-accent)' : 'none'}
            stroke={i <= display ? 'var(--color-accent)' : 'var(--color-border)'}
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            style={{ transition: 'fill 0.1s ease, stroke 0.1s ease' }}
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </button>
      ))}
    </div>
  )
}

// ─── Step 1: Rate ─────────────────────────────────────────────────────────────

function StepRate({ form, setForm }) {
  function setSubRating(key, val) {
    setForm(f => ({ ...f, subRatings: { ...f.subRatings, [key]: val } }))
  }

  return (
    <div className="rant-modal__step-panel">
      {/* Overall */}
      <div>
        <span className="rant-modal__field-label">Overall rating</span>
        <StarInput
          value={form.overallRating}
          onChange={val => setForm(f => ({ ...f, overallRating: val }))}
          size={36}
        />
      </div>

      {/* Sub-ratings */}
      <div>
        <span className="rant-modal__field-label">Break it down</span>
        <div className="sub-ratings-grid">
          {SUB_RATING_KEYS.map(key => (
            <div key={key} className="sub-rating-field">
              <span className="sub-rating-field__label">{key}</span>
              <StarInputSmall
                value={form.subRatings[key]}
                onChange={val => setSubRating(key, val)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Step 2: Write ────────────────────────────────────────────────────────────

function StepWrite({ form, setForm }) {
  const bodyLength = form.body.length
  const bodyWarn   = bodyLength > BODY_MAX * 0.85

  return (
    <div className="rant-modal__step-panel">
      {/* Title */}
      <div>
        <span className="rant-modal__field-label">Give it a title</span>
        <input
          type="text"
          className="rant-modal__input rant-modal__input--title"
          placeholder="Summarise your experience in one line..."
          value={form.title}
          maxLength={TITLE_MAX}
          onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
        />
        <div className="rant-modal__char-count">
          {form.title.length} / {TITLE_MAX}
        </div>
      </div>

      {/* Body */}
      <div>
        <span className="rant-modal__field-label">The full rant</span>
        <textarea
          className="rant-modal__input"
          placeholder="What did you eat? How was the service? Would you go back? Don't hold back."
          rows={7}
          value={form.body}
          maxLength={BODY_MAX}
          onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
        />
        <div className={`rant-modal__char-count${bodyWarn ? ' rant-modal__char-count--warn' : ''}`}>
          {bodyLength} / {BODY_MAX}
        </div>
      </div>
    </div>
  )
}

// ─── Step 3: Photos ───────────────────────────────────────────────────────────

function StepPhotos({ form, setForm }) {
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef(null)

  function handleFiles(files) {
    const remaining = PHOTO_MAX - form.photos.length
    const toAdd = Array.from(files).slice(0, remaining)

    toAdd.forEach(file => {
      if (!file.type.startsWith('image/')) return
      const url = URL.createObjectURL(file)
      setForm(f => ({
        ...f,
        photos: [...f.photos, { url, file }],
      }))
    })
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragOver(false)
    handleFiles(e.dataTransfer.files)
  }

  function removePhoto(index) {
    setForm(f => ({
      ...f,
      photos: f.photos.filter((_, i) => i !== index),
    }))
  }

  return (
    <div className="rant-modal__step-panel">
      <span className="rant-modal__field-label">
        Add photos ({form.photos.length}/{PHOTO_MAX})
      </span>

      {form.photos.length < PHOTO_MAX && (
        <div
          className={`photo-upload-zone${dragOver ? ' photo-upload-zone--dragover' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          aria-label="Upload photos"
          onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
        >
          <div className="photo-upload-zone__icon"><IconCamera size={28} /></div>
          <p className="photo-upload-zone__label">
            <strong>Click to upload</strong> or drag and drop
          </p>
          <p className="photo-upload-zone__sub">
            JPG, PNG, WEBP · Up to {PHOTO_MAX} photos
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: 'none' }}
            onChange={e => handleFiles(e.target.files)}
          />
        </div>
      )}

      {form.photos.length > 0 && (
        <div className="photo-previews">
          {form.photos.map((photo, i) => (
            <div key={i} className="photo-preview">
              <img
                src={photo.url}
                alt={`Upload ${i + 1}`}
                className="photo-preview__image"
              />
              <button
                className="photo-preview__remove"
                onClick={() => removePhoto(i)}
                aria-label="Remove photo"
                type="button"
              >
                <IconX size={10} />
              </button>
            </div>
          ))}
        </div>
      )}

      {form.photos.length === 0 && (
        <p style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-xs)',
          color: 'var(--color-text-secondary)',
          textAlign: 'center',
          marginTop: 'var(--space-2)',
        }}>
          Photos are optional but increase helpfulness by 3×
        </p>
      )}
    </div>
  )
}

// ─── Step 4: Confirm ──────────────────────────────────────────────────────────

function StepConfirm({ form, restaurant }) {
  return (
    <div className="rant-modal__step-panel">
      <span className="rant-modal__field-label">Review your rant</span>

      {/* Overall + stars summary */}
      <div className="rant-confirm__rating-summary">
        <span className="rant-confirm__overall">{form.overallRating}.0</span>
        <div style={{ display: 'flex', gap: '3px' }}>
          {[1,2,3,4,5].map(i => (
            <svg key={i} width="18" height="18" viewBox="0 0 24 24"
              fill={i <= form.overallRating ? 'var(--color-accent)' : 'none'}
              stroke={i <= form.overallRating ? 'var(--color-accent)' : 'var(--color-border)'}
              strokeWidth="2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          ))}
        </div>
        <span style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-sm)',
          color: 'var(--color-text-secondary)',
          marginLeft: 'auto',
        }}>
          {OVERALL_LABELS[form.overallRating]}
        </span>
      </div>

      {/* Sub-ratings summary */}
      <div className="rant-confirm__sub-summary">
        {SUB_RATING_KEYS.map(key => (
          <div key={key} className="rant-confirm__sub-item">
            <span className="rant-confirm__sub-label">{key}</span>
            <span className="rant-confirm__sub-score">
              {form.subRatings[key] > 0 ? `${form.subRatings[key]}/5` : '—'}
            </span>
          </div>
        ))}
      </div>

      {/* Written content preview */}
      <div className="rant-confirm__text-preview">
        <div className="rant-confirm__text-title">{form.title || '(No title)'}</div>
        <div className="rant-confirm__text-body">{form.body || '(No body text)'}</div>
      </div>

      {/* Photo count */}
      <div className="rant-confirm__photo-count">
        <span>{form.photos.length}</span> photo{form.photos.length !== 1 ? 's' : ''} attached
      </div>
    </div>
  )
}

// ─── WriteRantModal ───────────────────────────────────────────────────────────

const INITIAL_FORM = {
  overallRating: 0,
  subRatings: { food: 0, service: 0, ambiance: 0, value: 0 },
  title: '',
  body: '',
  photos: [],
}

export default function WriteRantModal({ restaurant, onClose, onSuccess }) {
  const { user, points, reviewCount, refreshProfile } = useAuth()
  const [earned, setEarned]   = useState(null)   // row from review_points
  const [levelUp, setLevelUp] = useState(null)   // new tier, if this rant caused one
  const [stepIndex, setStepIndex] = useState(0)
  const [form, setForm]           = useState(INITIAL_FORM)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState(null)

  const currentStep = STEPS[stepIndex]

  // Close on Escape
  useEffect(() => {
    const handleKey = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  // Prevent body scroll while open
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  // Validation per step
  function canAdvance() {
    if (currentStep.key === 'rate')    return form.overallRating > 0
    if (currentStep.key === 'write')   return form.title.trim().length > 0 && form.body.trim().length > 0
    if (currentStep.key === 'photos')  return true // optional
    if (currentStep.key === 'confirm') return true
    return false
  }

  async function handleSubmit() {
    setLoading(true)
    setError(null)
    try {
      // Upload photos first (if any)
      let photoUrls = []
      if (user && isSupabaseReady() && form.photos.length > 0) {
        const uploads = await Promise.all(
          form.photos.map((p, i) => uploadReviewPhoto(user.id, p.file, i))
        )
        photoUrls = uploads
          .filter(u => u.url)
          .map(u => u.url)
      }

      const restaurantId = restaurant.id
      const review = {
        restaurant_id:    restaurantId,
        user_id:          user?.id ?? null,
        rating:           form.overallRating,
        food_rating:      form.subRatings.food,
        service_rating:   form.subRatings.service,
        ambiance_rating:  form.subRatings.ambiance,
        value_rating:     form.subRatings.value,
        title:            form.title.trim(),
        body:             form.body.trim(),
        photos:           photoUrls,
        helpful_count:    0,
      }

      if (isSupabaseReady()) {
        const { data: newReview, error: dbErr } = await createReview(review)
        if (dbErr) throw new Error(
          String(dbErr.message || '').includes('content_not_allowed')
            ? 'Your rant contains language that is not allowed on Restau-RANT. Please edit it and try again.'
            : dbErr.message
        )
        if (newReview && onSuccess) onSuccess(newReview)

        // The database awards points in the same transaction; read the breakdown back
        if (newReview?.id) {
          const { data: pts } = await getReviewPoints(newReview.id)
          if (pts) {
            setEarned(pts)
            const before = getTier(points, reviewCount)
            const after  = getTier(points + pts.total_pts, reviewCount + 1)
            if (after.key !== before.key) setLevelUp({ points: points + pts.total_pts, reviewCount: reviewCount + 1 })
          }
          refreshProfile?.()
        }
      }

      setSubmitted(true)
    } catch (err) {
      console.error('Submit rant error:', err)
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleNext() {
    if (stepIndex < STEPS.length - 1) {
      setStepIndex(i => i + 1)
    } else {
      handleSubmit()
    }
  }

  function handleBack() {
    setStepIndex(i => i - 1)
  }

  function CheckSmall() {
    return (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    )
  }

  return (
    <div
      className="rant-modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Write a rant"
    >
      <div className="rant-modal" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="rant-modal__header">
          <div className="rant-modal__header-left">
            <span className="rant-modal__eyebrow">
              {restaurant.name}
            </span>
            <span className="rant-modal__title">
              {submitted ? 'Rant submitted!' : 'Write a Rant'}
            </span>
          </div>
          <button
            className="rant-modal__close"
            onClick={onClose}
            aria-label="Close"
          >
            <IconX size={14} />
          </button>
        </div>

        {/* Progress — hidden on success */}
        {!submitted && (
          <div className="rant-modal__progress">
            {STEPS.map((step, i) => {
              const isDone   = i < stepIndex
              const isActive = i === stepIndex
              return (
                <div
                  key={step.key}
                  className={`rant-modal__step${isActive ? ' rant-modal__step--active' : ''}`}
                >
                  {i > 0 && (
                    <div className={`rant-modal__step-connector${isDone || isActive ? ' rant-modal__step-connector--done' : ''}`} />
                  )}
                  <div className={`rant-modal__step-dot${isActive ? ' rant-modal__step-dot--active' : ''}${isDone ? ' rant-modal__step-dot--done' : ''}`}>
                    {isDone ? <CheckSmall /> : i + 1}
                  </div>
                  <span className="rant-modal__step-label">{step.label}</span>
                </div>
              )
            })}
          </div>
        )}

        {/* Body */}
        <div className="rant-modal__body">
          {/* Restaurant context pill — on all steps */}
          {!submitted && (
            <div className="rant-modal__restaurant-context">
              <img
                src={restaurant.coverImage || restaurant.cover_image}
                alt={restaurant.name}
                className="rant-modal__restaurant-img"
              />
              <div>
                <div className="rant-modal__restaurant-name">{restaurant.name}</div>
                <div className="rant-modal__restaurant-meta">
                  {restaurant.cuisine} · {restaurant.neighborhood || restaurant.city}, {restaurant.state}
                </div>
              </div>
            </div>
          )}

          {/* Error banner */}
          {error && (
            <div style={{
              background: 'rgba(255,60,60,0.12)',
              border: '1px solid rgba(255,60,60,0.3)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-3) var(--space-4)',
              fontFamily: 'var(--font-mono)',
              fontSize: 'var(--text-xs)',
              color: '#ff6b6b',
              marginBottom: 'var(--space-4)',
            }}>
              {error}
            </div>
          )}

          {/* Step panels */}
          {!submitted && currentStep.key === 'rate' && (
            <StepRate form={form} setForm={setForm} />
          )}
          {!submitted && currentStep.key === 'write' && (
            <StepWrite form={form} setForm={setForm} />
          )}
          {!submitted && currentStep.key === 'photos' && (
            <StepPhotos form={form} setForm={setForm} />
          )}
          {!submitted && currentStep.key === 'confirm' && (
            <StepConfirm form={form} restaurant={restaurant} />
          )}

          {/* Success */}
          {submitted && (
            <div className="rant-modal__success">
              <div className="rant-modal__success-icon"><IconFlame size={36} /></div>
              <div className="rant-modal__success-title">Rant dropped.</div>
              <div className="rant-modal__success-sub">
                Your review of <strong>{restaurant.name}</strong> is live.
                Other RANTERs will see it immediately.
              </div>
              {earned && !earned.capped && earned.total_pts > 0 && (
                <>
                  <div className="rant-modal__success-points">+{earned.total_pts} pts</div>
                  <ul className="rant-modal__points-list">
                    {BREAKDOWN_LABELS.filter(b => earned[b.field] > 0).map(b => (
                      <li key={b.field}><span>{b.label}</span><span>+{earned[b.field]}</span></li>
                    ))}
                  </ul>
                </>
              )}
              {earned && earned.capped && (
                <div className="rant-modal__points-note">
                  You've hit today's points limit. Your rant is live and points start again tomorrow.
                </div>
              )}
              {earned && !earned.capped && earned.total_pts === 0 && (
                <div className="rant-modal__points-note">
                  Rants of 20+ characters earn points.
                </div>
              )}
              {levelUp && (
                <div className="rant-modal__levelup">
                  You're now a <TierBadge points={levelUp.points} reviewCount={levelUp.reviewCount} />
                </div>
              )}
              <button
                className="rant-modal__btn rant-modal__btn--primary"
                onClick={onClose}
                style={{ marginTop: 'var(--space-4)' }}
              >
                Done
              </button>
            </div>
          )}
        </div>

        {/* Footer — hidden on success */}
        {!submitted && (
          <div className="rant-modal__footer">
            <span className="rant-modal__footer-left">
              Step {stepIndex + 1} of {STEPS.length}
            </span>
            <div className="rant-modal__footer-right">
              {stepIndex > 0 && (
                <button
                  className="rant-modal__btn rant-modal__btn--ghost"
                  onClick={handleBack}
                >
                  Back
                </button>
              )}
                <button
                  className="rant-modal__btn rant-modal__btn--primary"
                  onClick={handleNext}
                  disabled={!canAdvance() || loading}
                >
                  {loading ? 'Submitting…' : stepIndex === STEPS.length - 1 ? 'Submit rant' : 'Continue →'}
                </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}