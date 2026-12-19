import { useEffect, useState } from 'react'
import { IconSparkles, IconWarning } from '../components/ui/Icons'
import { useNavigate } from 'react-router-dom'
import { supabase, isSupabaseReady } from '../services/supabase'

// ─── This page handles the redirect after a user clicks their
//     confirmation email. Supabase appends tokens to the URL hash —
//     the client picks them up automatically via detectSessionInUrl.
// ─────────────────────────────────────────────────────────────────

export default function AuthCallbackPage() {
  const navigate = useNavigate()
  const [status, setStatus] = useState('confirming') // 'confirming' | 'success' | 'confirmed' | 'error'
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!isSupabaseReady()) {
      // No Supabase — just redirect home
      navigate('/app')
      return
    }

    // Supabase processes the URL hash automatically.
    // We just need to listen for the resulting auth event.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          setStatus('success')
          // Redirect after a short pause so user sees the confirmation
          setTimeout(() => {
            const accountType = session.user?.user_metadata?.account_type
            navigate(accountType === 'business' ? '/dashboard' : '/app')
          }, 2000)
        } else if (event === 'PASSWORD_RECOVERY') {
          // Handle password reset flow
          navigate('/auth/reset')
        }
      }
    )

    // Also check if there's already a session (page refresh case)
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        setStatus('error')
        setErrorMsg(error.message)
        return
      }
      if (session) {
        setStatus('success')
        setTimeout(() => {
          const accountType = session.user?.user_metadata?.account_type
          navigate(accountType === 'business' ? '/dashboard' : '/app')
        }, 2000)
      }
    })

    // If the link was opened in a different browser than the one that signed up, there is no
    // session to pick up. The email is still confirmed, so tell the user to sign in.
    const fallback = setTimeout(() => {
      setStatus(prev => (prev === 'confirming' ? 'confirmed' : prev))
    }, 4000)

    return () => { subscription.unsubscribe(); clearTimeout(fallback) }
  }, [navigate])

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--color-bg-base)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'var(--space-8)',
    }}>
      <div style={{
        background: 'var(--color-bg-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-xl)',
        padding: 'var(--space-12) var(--space-10)',
        maxWidth: '420px',
        width: '100%',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 'var(--space-4)',
      }}>

        {/* Wordmark */}
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'var(--text-xl)', letterSpacing: '-0.02em', marginBottom: 'var(--space-2)' }}>
          Restau<span style={{ color: 'var(--color-accent)' }}>-</span>RANT
        </div>

        {status === 'confirming' && (
          <>
            <div style={{ fontSize: '2.5rem' }}>⏳</div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'var(--text-2xl)', letterSpacing: '-0.02em', color: 'var(--color-text-primary)' }}>
              Confirming your account…
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', letterSpacing: '0.06em' }}>
              Just a moment
            </div>
          </>
        )}

        {status === 'success' && (
          <>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.2)', color: 'var(--color-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)' }}><IconSparkles size={28} /></div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'var(--text-2xl)', letterSpacing: '-0.02em', color: 'var(--color-text-primary)' }}>
              You're confirmed.
            </div>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 'var(--line-height-loose)' }}>
              Welcome to Restau-RANT. Taking you in now…
            </div>
            <div style={{
              width: '100%',
              height: '3px',
              background: 'var(--color-bg-elevated)',
              borderRadius: '999px',
              overflow: 'hidden',
              marginTop: 'var(--space-2)',
            }}>
              <div style={{
                height: '100%',
                background: 'var(--color-accent)',
                borderRadius: '999px',
                animation: 'progressBar 2s ease forwards',
              }} />
            </div>
          </>
        )}

        {status === 'confirmed' && (
          <>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'var(--text-2xl)', letterSpacing: '-0.02em', color: 'var(--color-text-primary)' }}>
              Email confirmed.
            </div>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 'var(--line-height-loose)' }}>
              Open the Restau-RANT app (or the website) and sign in with your email and password.
            </div>
            <button
              onClick={() => navigate('/')}
              style={{
                height: '40px', padding: '0 var(--space-6)',
                background: 'var(--color-accent)', color: 'var(--color-text-inverse)',
                border: 'none', borderRadius: '999px',
                fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Continue to Restau-RANT
            </button>
          </>
        )}

        {status === 'error' && (
          <>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', color: 'var(--color-destructive)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconWarning size={28} /></div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'var(--text-2xl)', letterSpacing: '-0.02em', color: 'var(--color-text-primary)' }}>
              Something went wrong.
            </div>
            <div style={{
              background: 'rgba(248,113,113,0.08)',
              border: '1px solid rgba(248,113,113,0.25)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-3) var(--space-4)',
              fontSize: 'var(--text-sm)',
              color: 'var(--color-destructive)',
            }}>
              {errorMsg || 'The confirmation link may have expired. Please try signing up again.'}
            </div>
            <button
              onClick={() => navigate('/')}
              style={{
                height: '40px', padding: '0 var(--space-6)',
                background: 'var(--color-accent)', color: 'var(--color-text-inverse)',
                border: 'none', borderRadius: '999px',
                fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Back to home
            </button>
          </>
        )}
      </div>

      <style>{`
        @keyframes popIn {
          from { transform: scale(0); opacity: 0; }
          to   { transform: scale(1); opacity: 1; }
        }
        @keyframes progressBar {
          from { width: 0%; }
          to   { width: 100%; }
        }
      `}</style>
    </div>
  )
}
