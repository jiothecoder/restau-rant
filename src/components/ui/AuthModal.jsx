import { useState, useEffect } from 'react'
import { signIn, signUp, resetPassword, isSupabaseReady } from '../../services/supabase'
import './AuthModal.css'

// ─── Modes: 'signin' | 'signup' | 'reset' ────────────────────────────────────

export default function AuthModal({ onClose, initialMode = 'signin' }) {
  const [mode,         setMode]         = useState(initialMode)
  const [accountType,  setAccountType]  = useState('consumer')
  const [email,        setEmail]        = useState('')
  const [password,     setPassword]     = useState('')
  const [username,     setUsername]     = useState('')
  const [error,        setError]        = useState('')
  const [loading,      setLoading]      = useState(false)
  const [success,      setSuccess]      = useState(false)
  const [successMsg,   setSuccessMsg]   = useState('')

  // Close on Escape
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handler)
      document.body.style.overflow = ''
    }
  }, [onClose])

  function clearForm() {
    setError('')
    setEmail('')
    setPassword('')
    setUsername('')
    setSuccess(false)
  }

  function switchMode(m) {
    clearForm()
    setMode(m)
  }

  // ── Sign in ──────────────────────────────────────────────────────────────
  async function handleSignIn(e) {
    e.preventDefault()
    if (!isSupabaseReady()) {
      setError('Supabase is not configured yet. Add your credentials to .env.local to enable auth.')
      return
    }
    setError('')
    setLoading(true)
    const { error } = await signIn({ email, password })
    setLoading(false)
    if (error) {
      setError(friendlyError(error.message))
    } else {
      onClose()
    }
  }

  // ── Sign up ──────────────────────────────────────────────────────────────
  async function handleSignUp(e) {
    e.preventDefault()
    if (!isSupabaseReady()) {
      setError('Supabase is not configured yet. Add your credentials to .env.local to enable auth.')
      return
    }
    if (!username.trim()) { setError('Username is required.'); return }
    if (username.length < 3) { setError('Username must be at least 3 characters.'); return }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return }
    setError('')
    setLoading(true)
    const { error } = await signUp({ email, password, username: username.trim(), accountType })
    setLoading(false)
    if (error) {
      setError(friendlyError(error.message))
    } else {
      setSuccess(true)
      setSuccessMsg(`Check ${email} for a confirmation link, then come back and sign in.`)
    }
  }

  // ── Password reset ───────────────────────────────────────────────────────
  async function handleReset(e) {
    e.preventDefault()
    if (!isSupabaseReady()) {
      setError('Supabase is not configured yet.')
      return
    }
    setError('')
    setLoading(true)
    const { error } = await resetPassword(email)
    setLoading(false)
    if (error) {
      setError(friendlyError(error.message))
    } else {
      setSuccess(true)
      setSuccessMsg(`Password reset link sent to ${email}.`)
    }
  }

  // ── Error messaging ───────────────────────────────────────────────────────
  function friendlyError(msg) {
    if (msg.includes('Invalid login'))    return 'Email or password is incorrect.'
    if (msg.includes('Email not confirmed')) return 'Please confirm your email before signing in.'
    if (msg.includes('already registered')) return 'An account with this email already exists.'
    if (msg.includes('Password should be')) return 'Password must be at least 8 characters.'
    return msg
  }

  // ── Render success state ──────────────────────────────────────────────────
  if (success) {
    return (
      <div className="auth-overlay" onClick={onClose}>
        <div className="auth-modal" onClick={e => e.stopPropagation()}>
          <div className="auth-modal__header">
            <span className="auth-modal__wordmark">
              Restau<span className="auth-modal__wordmark-dash">-</span>RANT
            </span>
            <button className="auth-modal__close" onClick={onClose} aria-label="Close">✕</button>
          </div>
          <div className="auth-modal__body">
            <div className="auth-success">
              <div className="auth-success__icon">✉️</div>
              <div className="auth-success__title">
                {mode === 'reset' ? 'Check your inbox' : 'Almost there!'}
              </div>
              <div className="auth-success__sub">{successMsg}</div>
            </div>
          </div>
          <div className="auth-modal__footer">
            <button className="auth-modal__link" onClick={onClose}>Done</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="auth-modal__header">
          <span className="auth-modal__wordmark">
            Restau<span className="auth-modal__wordmark-dash">-</span>RANT
          </span>
          <button className="auth-modal__close" onClick={onClose} aria-label="Close">✕</button>
        </div>

        {/* Tabs — only for signin/signup */}
        {mode !== 'reset' && (
          <div className="auth-modal__tabs">
            <button
              className={`auth-modal__tab${mode === 'signin' ? ' auth-modal__tab--active' : ''}`}
              onClick={() => switchMode('signin')}
            >
              Sign in
            </button>
            <button
              className={`auth-modal__tab${mode === 'signup' ? ' auth-modal__tab--active' : ''}`}
              onClick={() => switchMode('signup')}
            >
              Sign up
            </button>
          </div>
        )}

        {/* Body */}
        <div className="auth-modal__body">

          {/* ── Sign in ── */}
          {mode === 'signin' && (
            <>
              <div>
                <div className="auth-modal__title">Welcome back.</div>
                <div className="auth-modal__subtitle">Sign in to your Restau-RANT account.</div>
              </div>
              {error && <div className="auth-error">{error}</div>}
              <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <div className="auth-field">
                  <label className="auth-field__label">Email</label>
                  <input
                    type="email"
                    className="auth-field__input"
                    placeholder="you@email.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                <div className="auth-field">
                  <label className="auth-field__label">Password</label>
                  <input
                    type="password"
                    className="auth-field__input"
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="auth-submit"
                  disabled={loading || !email || !password}
                >
                  {loading ? 'Signing in…' : 'Sign in'}
                </button>
              </form>
            </>
          )}

          {/* ── Sign up ── */}
          {mode === 'signup' && (
            <>
              <div>
                <div className="auth-modal__title">Join Restau-RANT.</div>
                <div className="auth-modal__subtitle">Create your account and start ranting.</div>
              </div>
              {error && <div className="auth-error">{error}</div>}
              <form onSubmit={handleSignUp} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {/* Account type */}
                <div className="auth-field">
                  <label className="auth-field__label">I am a</label>
                  <div className="auth-account-type">
                    <button
                      type="button"
                      className={`auth-account-type__btn${accountType === 'consumer' ? ' auth-account-type__btn--active' : ''}`}
                      onClick={() => setAccountType('consumer')}
                    >
                      <span className="auth-account-type__icon">🍽️</span>
                      <span className="auth-account-type__label">Foodie</span>
                      <span className="auth-account-type__sub">Write reviews, earn RANTER status</span>
                    </button>
                    <button
                      type="button"
                      className={`auth-account-type__btn${accountType === 'business' ? ' auth-account-type__btn--active' : ''}`}
                      onClick={() => setAccountType('business')}
                    >
                      <span className="auth-account-type__icon">🏪</span>
                      <span className="auth-account-type__label">Restaurant</span>
                      <span className="auth-account-type__sub">Claim listing, access dashboard</span>
                    </button>
                  </div>
                </div>

                <div className="auth-field">
                  <label className="auth-field__label">Username</label>
                  <input
                    type="text"
                    className="auth-field__input"
                    placeholder="yourcoolname"
                    value={username}
                    onChange={e => setUsername(e.target.value.replace(/\s/g, ''))}
                    required
                    autoFocus
                  />
                </div>
                <div className="auth-field">
                  <label className="auth-field__label">Email</label>
                  <input
                    type="email"
                    className="auth-field__input"
                    placeholder="you@email.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="auth-field">
                  <label className="auth-field__label">Password</label>
                  <input
                    type="password"
                    className="auth-field__input"
                    placeholder="8+ characters"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    minLength={8}
                  />
                </div>
                <button
                  type="submit"
                  className="auth-submit"
                  disabled={loading || !email || !password || !username}
                >
                  {loading ? 'Creating account…' : 'Create account'}
                </button>
              </form>
            </>
          )}

          {/* ── Password reset ── */}
          {mode === 'reset' && (
            <>
              <div>
                <div className="auth-modal__title">Reset password.</div>
                <div className="auth-modal__subtitle">
                  Enter your email and we'll send a reset link.
                </div>
              </div>
              {error && <div className="auth-error">{error}</div>}
              <form onSubmit={handleReset} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <div className="auth-field">
                  <label className="auth-field__label">Email</label>
                  <input
                    type="email"
                    className="auth-field__input"
                    placeholder="you@email.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                <button
                  type="submit"
                  className="auth-submit"
                  disabled={loading || !email}
                >
                  {loading ? 'Sending…' : 'Send reset link'}
                </button>
              </form>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="auth-modal__footer">
          <div className="auth-modal__divider" />
          {mode === 'signin' && (
            <button className="auth-modal__link" onClick={() => switchMode('reset')}>
              Forgot password?
            </button>
          )}
          {mode === 'reset' && (
            <button className="auth-modal__link" onClick={() => switchMode('signin')}>
              ← Back to sign in
            </button>
          )}
          {mode === 'signup' && (
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--color-text-secondary)', textAlign: 'center', lineHeight: 1.5 }}>
              By signing up you agree to our{' '}
              <a href="/legal/restau-rant-terms-of-use.pdf" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-accent)' }}>
                Terms of Use
              </a>{' '}
              and{' '}
              <a href="/legal/restau-rant-privacy-policy.pdf" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-accent)' }}>
                Privacy Policy
              </a>.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}