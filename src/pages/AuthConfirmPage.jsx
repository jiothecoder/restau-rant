import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase, isSupabaseReady } from '../services/supabase'

// Email links point here (not straight at Supabase) so that mail scanners that pre-open
// links can't use up the one-time token. The token is only spent when the person taps
// the button. verifyOtp also works in any browser, unlike PKCE links.
const COPY = {
  signup:    { title: 'Confirm your email',   body: 'Tap below to finish creating your Restau-RANT account.', cta: 'Confirm my email' },
  email:     { title: 'Confirm your email',   body: 'Tap below to finish creating your Restau-RANT account.', cta: 'Confirm my email' },
  magiclink: { title: 'Sign in',              body: 'Tap below to sign in to Restau-RANT.',                    cta: 'Sign me in' },
  recovery:  { title: 'Reset your password',  body: 'Tap below to choose a new password.',                     cta: 'Continue' },
  invite:    { title: 'Accept your invite',   body: 'Tap below to join Restau-RANT.',                          cta: 'Continue' },
}

export default function AuthConfirmPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const tokenHash = params.get('token_hash')
  const type = params.get('type') || 'signup'
  const copy = COPY[type] || COPY.signup
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function confirm() {
    if (!isSupabaseReady() || !tokenHash) return
    setBusy(true); setError('')
    const { data, error: err } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
    if (err) {
      setBusy(false)
      setError(/expired|invalid/i.test(err.message)
        ? 'This link has expired or was already used. Request a new one, or use the 6-digit code from the email.'
        : err.message)
      return
    }
    if (type === 'recovery') { navigate('/auth/reset'); return }
    const accountType = data?.user?.user_metadata?.account_type
    navigate(accountType === 'business' ? '/dashboard' : '/app')
  }

  const card = {
    background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-xl)', padding: 'var(--space-10)', maxWidth: 420, width: '100%',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)', textAlign: 'center',
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg-base)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: 'var(--space-8)' }}>
      <div style={card}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'var(--text-xl)', letterSpacing: '-0.02em' }}>
          Restau<span style={{ color: 'var(--color-accent)' }}>-</span>RANT
        </div>
        {!tokenHash ? (
          <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
            This link is missing its token. Please use the link from your email, or request a new one.
          </div>
        ) : (
          <>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'var(--text-2xl)', letterSpacing: '-0.02em', color: 'var(--color-text-primary)' }}>
              {copy.title}
            </div>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.6 }}>{copy.body}</div>
            {error && (
              <div style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.25)',
                borderRadius: 'var(--radius-md)', padding: 'var(--space-3) var(--space-4)',
                fontSize: 'var(--text-sm)', color: 'var(--color-destructive)' }}>{error}</div>
            )}
            <button onClick={confirm} disabled={busy}
              style={{ height: 44, padding: '0 var(--space-8)', background: 'var(--color-accent)',
                color: 'var(--color-text-inverse)', border: 'none', borderRadius: 999,
                fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', fontWeight: 700,
                cursor: busy ? 'default' : 'pointer', opacity: busy ? 0.6 : 1 }}>
              {busy ? 'One moment…' : copy.cta}
            </button>
          </>
        )}
        <button onClick={() => navigate('/')}
          style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)',
            fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', cursor: 'pointer' }}>
          Back to home
        </button>
      </div>
    </div>
  )
}
