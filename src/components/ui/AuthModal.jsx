import { useState, useEffect } from 'react'
import { signIn, signUp, resetPassword, verifyEmailCode, setNewPassword, isSupabaseReady } from '../../services/supabase'
import './AuthModal.css'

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

function IconUtensils({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3z" />
      <path d="M21 15v7" />
    </svg>
  )
}

function IconStore({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <path d="M3 7h18" />
      <path d="M5 7 7 3h10l2 4" />
      <rect x="3" y="7" width="18" height="14" rx="1" />
      <path d="M12 7v14" />
      <path d="M3 14h18" />
    </svg>
  )
}

function IconMail({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  )
}

function IconCheck({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  )
}

// ─── Modes: 'signin' | 'signup' | 'reset' ────────────────────────────────────

export default function AuthModal({ onClose, initialMode = 'signin' }) {
  const [mode,         setMode]         = useState(initialMode)
  const [accountType,  setAccountType]  = useState('consumer')
  const [email,        setEmail]        = useState('')
  const [password,     setPassword]     = useState('')
  const [username,     setUsername]     = useState('')
  const [agreed,       setAgreed]       = useState(false)
  const [error,        setError]        = useState('')
  const [loading,      setLoading]      = useState(false)
  const [success,      setSuccess]      = useState(false)
  const [successMsg,   setSuccessMsg]   = useState('')
  const [code,         setCode]         = useState('')
  const [newPassword,  setNewPasswordInput] = useState('')
  const [codeBusy,     setCodeBusy]     = useState(false)
  const [codeError,    setCodeError]    = useState('')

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
    setError(''); setEmail(''); setPassword(''); setUsername(''); setAgreed(false); setSuccess(false); setCode(''); setNewPasswordInput(''); setCodeError('')
  }

  function switchMode(m) { clearForm(); setMode(m) }

  async function handleSignIn(e) {
    e.preventDefault()
    if (!isSupabaseReady()) { setError('Supabase is not configured yet. Add your credentials to .env.local to enable auth.'); return }
    setError(''); setLoading(true)
    const { error } = await signIn({ email, password })
    setLoading(false)
    if (error) setError(friendlyError(error.message)); else onClose()
  }

  async function handleSignUp(e) {
    e.preventDefault()
    if (!isSupabaseReady()) { setError('Supabase is not configured yet. Add your credentials to .env.local to enable auth.'); return }
    if (!agreed) { setError('Please agree to the Terms of Use to continue.'); return }
    if (!username.trim()) { setError('Username is required.'); return }
    if (username.length < 3) { setError('Username must be at least 3 characters.'); return }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return }
    setError(''); setLoading(true)
    const { error } = await signUp({ email, password, username: username.trim(), accountType })
    setLoading(false)
    if (error) setError(friendlyError(error.message))
    else { setSuccess(true); setSuccessMsg(`We emailed ${email} a confirmation link and a 6-digit code.`) }
  }

  async function handleReset(e) {
    e.preventDefault()
    if (!isSupabaseReady()) { setError('Supabase is not configured yet.'); return }
    setError(''); setLoading(true)
    const { error } = await resetPassword(email)
    setLoading(false)
    if (error) setError(friendlyError(error.message))
    else { setSuccess(true); setSuccessMsg(`We emailed ${email} a password reset link and a 6-digit code.`) }
  }

  async function handleCode(e) {
    e.preventDefault()
    setCodeError('')
    if (mode === 'reset' && newPassword.length < 8) { setCodeError('New password must be at least 8 characters.'); return }
    setCodeBusy(true)
    const type = mode === 'reset' ? 'recovery' : 'signup'
    const { error: vErr } = await verifyEmailCode({ email, token: code, type })
    if (vErr) {
      setCodeBusy(false)
      setCodeError(/expired|invalid/i.test(vErr.message) ? 'That code is wrong or has expired. Check it and try again.' : vErr.message)
      return
    }
    if (mode === 'reset') {
      const { error: pErr } = await setNewPassword(newPassword)
      if (pErr) { setCodeBusy(false); setCodeError(pErr.message); return }
    }
    setCodeBusy(false)
    onClose()
  }

  function friendlyError(msg) {
    if (msg.includes('Invalid login'))       return 'Email or password is incorrect.'
    if (msg.includes('Email not confirmed'))  return 'Please confirm your email before signing in.'
    if (msg.includes('already registered'))  return 'An account with this email already exists.'
    if (msg.includes('Password should be'))  return 'Password must be at least 8 characters.'
    return msg
  }

  if (success) {
    return (
      <div className="auth-overlay" onClick={onClose}>
        <div className="auth-modal" onClick={e => e.stopPropagation()}>
          <div className="auth-modal__header">
            <span className="auth-modal__wordmark">
              Restau<span className="auth-modal__wordmark-dash">-</span>RANT
            </span>
            <button className="auth-modal__close" onClick={onClose} aria-label="Close">
              <IconX size={14} />
            </button>
          </div>
          <div className="auth-modal__body">
            <div className="auth-success">
              <div className="auth-success__icon">
                {mode === 'reset' ? <IconMail size={36} /> : <IconCheck size={36} />}
              </div>
              <div className="auth-success__title">
                {mode === 'reset' ? 'Check your inbox' : 'Almost there!'}
              </div>
              <div className="auth-success__sub">{successMsg}</div>
              <form onSubmit={handleCode} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
                <div className="auth-success__sub">Or enter the 6-digit code from the email:</div>
                <input className="auth-field__input" inputMode="numeric" autoComplete="one-time-code"
                  maxLength={8} placeholder="123456" value={code}
                  onChange={e => setCode(e.target.value.replace(/\s/g, ''))}
                  style={{ textAlign: 'center', letterSpacing: '0.3em', fontSize: '20px' }} />
                {mode === 'reset' && (
                  <input type="password" className="auth-field__input" placeholder="New password (8+ characters)"
                    value={newPassword} onChange={e => setNewPasswordInput(e.target.value)} />
                )}
                {codeError && <div className="auth-error">{codeError}</div>}
                <button type="submit" className="auth-submit" disabled={codeBusy || code.length < 6}>
                  {codeBusy ? 'Checking…' : mode === 'reset' ? 'Set new password' : 'Confirm and sign in'}
                </button>
              </form>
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

        <div className="auth-modal__header">
          <span className="auth-modal__wordmark">
            Restau<span className="auth-modal__wordmark-dash">-</span>RANT
          </span>
          <button className="auth-modal__close" onClick={onClose} aria-label="Close">
            <IconX size={14} />
          </button>
        </div>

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

        <div className="auth-modal__body">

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
                  <input type="email" className="auth-field__input" placeholder="you@email.com"
                    value={email} onChange={e => setEmail(e.target.value)} required autoFocus />
                </div>
                <div className="auth-field">
                  <label className="auth-field__label">Password</label>
                  <input type="password" className="auth-field__input" placeholder="••••••••"
                    value={password} onChange={e => setPassword(e.target.value)} required />
                </div>
                <button type="submit" className="auth-submit" disabled={loading || !email || !password}>
                  {loading ? 'Signing in…' : 'Sign in'}
                </button>
              </form>
            </>
          )}

          {mode === 'signup' && (
            <>
              <div>
                <div className="auth-modal__title">Join Restau-RANT.</div>
                <div className="auth-modal__subtitle">Create your account and start ranting.</div>
              </div>
              {error && <div className="auth-error">{error}</div>}
              <form onSubmit={handleSignUp} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <div className="auth-field">
                  <label className="auth-field__label">I am a</label>
                  <div className="auth-account-type">
                    <button type="button"
                      className={`auth-account-type__btn${accountType === 'consumer' ? ' auth-account-type__btn--active' : ''}`}
                      onClick={() => setAccountType('consumer')}
                    >
                      <span className="auth-account-type__icon"><IconUtensils size={18} /></span>
                      <span className="auth-account-type__label">Foodie</span>
                      <span className="auth-account-type__sub">Write reviews, earn RANTER status</span>
                    </button>
                    <button type="button"
                      className={`auth-account-type__btn${accountType === 'business' ? ' auth-account-type__btn--active' : ''}`}
                      onClick={() => setAccountType('business')}
                    >
                      <span className="auth-account-type__icon"><IconStore size={18} /></span>
                      <span className="auth-account-type__label">Restaurant</span>
                      <span className="auth-account-type__sub">Claim listing, access dashboard</span>
                    </button>
                  </div>
                </div>
                <div className="auth-field">
                  <label className="auth-field__label">Username</label>
                  <input type="text" className="auth-field__input" placeholder="yourcoolname"
                    value={username} onChange={e => setUsername(e.target.value.replace(/\s/g, ''))}
                    required autoFocus />
                </div>
                <div className="auth-field">
                  <label className="auth-field__label">Email</label>
                  <input type="email" className="auth-field__input" placeholder="you@email.com"
                    value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
                <div className="auth-field">
                  <label className="auth-field__label">Password</label>
                  <input type="password" className="auth-field__input" placeholder="8+ characters"
                    value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
                </div>
                <label style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-start', fontFamily: 'var(--font-body)', fontSize: '12px', lineHeight: 1.4, color: 'var(--color-text-secondary)' }}>
                  <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} style={{ marginTop: 2 }} />
                  <span>
                    I agree to the{' '}
                    <a href="/legal/restau-rant-terms-of-use.pdf" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-accent)' }}>Terms of Use</a>
                    {' '}and{' '}
                    <a href="/legal/restau-rant-privacy-policy.pdf" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-accent)' }}>Privacy Policy</a>.
                    There is no tolerance for objectionable content or abusive users. Content is reviewed and violators are removed.
                  </span>
                </label>
                <button type="submit" className="auth-submit" disabled={loading || !agreed || !email || !password || !username}>
                  {loading ? 'Creating account…' : 'Create account'}
                </button>
              </form>
            </>
          )}

          {mode === 'reset' && (
            <>
              <div>
                <div className="auth-modal__title">Reset password.</div>
                <div className="auth-modal__subtitle">Enter your email and we'll send a reset link.</div>
              </div>
              {error && <div className="auth-error">{error}</div>}
              <form onSubmit={handleReset} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <div className="auth-field">
                  <label className="auth-field__label">Email</label>
                  <input type="email" className="auth-field__input" placeholder="you@email.com"
                    value={email} onChange={e => setEmail(e.target.value)} required autoFocus />
                </div>
                <button type="submit" className="auth-submit" disabled={loading || !email}>
                  {loading ? 'Sending…' : 'Send reset link'}
                </button>
              </form>
            </>
          )}
        </div>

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
        </div>
      </div>
    </div>
  )
}
