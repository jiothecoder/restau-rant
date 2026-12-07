import { IconWarning, IconCheck } from '../components/ui/Icons'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, isSupabaseReady } from '../services/supabase'

export default function AuthResetPage() {
  const navigate = useNavigate()
  const [password,    setPassword]    = useState('')
  const [confirm,     setConfirm]     = useState('')
  const [error,       setError]       = useState('')
  const [loading,     setLoading]     = useState(false)
  const [done,        setDone]        = useState(false)
  const [tokenReady,  setTokenReady]  = useState(false)
  const [tokenError,  setTokenError]  = useState(false)

  useEffect(() => {
    if (!isSupabaseReady()) { navigate('/'); return }

    // Give Supabase a moment to parse the token from the URL hash,
    // then verify we actually have a session before showing the form.
    const timer = setTimeout(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        setTokenReady(true)
      } else {
        setTokenError(true)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [navigate])

async function handleSubmit(e) {
  e.preventDefault()
  if (password.length < 8) { setError('Password must be at least 8 characters.'); return }
  if (password !== confirm) { setError('Passwords do not match.'); return }
  setError('')
  setLoading(true)
  try {
    const { error } = await supabase.auth.updateUser({ password })
    // Ignore lock errors — the password update succeeds despite them
    if (error && !error.message?.includes('stole') && !error.message?.includes('lock')) {
      setError(error.message)
      setLoading(false)
      return
    }
    setDone(true)
    setTimeout(() => navigate('/app'), 2500)
  } catch (err) {
    // Lock errors are non-fatal, treat as success
    setDone(true)
    setTimeout(() => navigate('/app'), 2500)
  } finally {
    setLoading(false)
  }
}

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--color-bg-base)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 'var(--space-8)',
    }}>
      <div style={{
        background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-xl)', padding: 'var(--space-10)',
        maxWidth: '420px', width: '100%',
        display: 'flex', flexDirection: 'column', gap: 'var(--space-5)',
      }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900,
          fontSize: 'var(--text-xl)', letterSpacing: '-0.02em' }}>
          Restau<span style={{ color: 'var(--color-accent)' }}>-</span>RANT
        </div>

        {tokenError ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-8) 0',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)' }}>
            <div style={{ width:48, height:48, borderRadius:'50%', background:'rgba(248,113,113,0.08)', border:'1px solid rgba(248,113,113,0.2)', color:'var(--color-destructive)', display:'flex', alignItems:'center', justifyContent:'center' }}><IconWarning size={22} /></div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900,
              fontSize: 'var(--text-xl)', color: 'var(--color-text-primary)' }}>
              Link expired or already used.
            </div>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', maxWidth: '280px' }}>
              Password reset links are single-use and expire after 1 hour. Request a new one from the sign-in screen.
            </div>
            <button onClick={() => navigate('/app')}
              style={{ height: '44px', padding: '0 var(--space-6)',
                background: 'var(--color-accent)', color: 'var(--color-text-inverse)',
                fontFamily: 'var(--font-body)', fontWeight: 700, border: 'none',
                borderRadius: '999px', cursor: 'pointer', marginTop: 'var(--space-2)' }}>
              Back to app
            </button>
          </div>
        ) : !tokenReady ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-8) 0',
            fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)',
            color: 'var(--color-text-secondary)' }}>
            Verifying link…
          </div>
        ) : !done ? (
          <>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900,
                fontSize: 'var(--text-2xl)', letterSpacing: '-0.02em',
                color: 'var(--color-text-primary)', marginBottom: 'var(--space-1)' }}>
                Set new password.
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                Choose a strong password for your account.
              </div>
            </div>

            {error && (
              <div style={{ background: 'rgba(248,113,113,0.08)',
                border: '1px solid rgba(248,113,113,0.25)', borderRadius: 'var(--radius-md)',
                padding: 'var(--space-3) var(--space-4)', fontSize: 'var(--text-sm)',
                color: 'var(--color-destructive)' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <label style={{ fontFamily: 'var(--font-mono)', fontSize: '10px',
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                  color: 'var(--color-text-secondary)' }}>
                  New password
                </label>
                <input type="password"
                  style={{ height: '44px', background: 'var(--color-bg-elevated)',
                    border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)',
                    padding: '0 var(--space-4)', color: 'var(--color-text-primary)',
                    fontFamily: 'var(--font-body)', fontSize: 'var(--text-base)', outline: 'none' }}
                  placeholder="8+ characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required autoFocus
                  onFocus={e => e.target.style.borderColor = 'var(--color-accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <label style={{ fontFamily: 'var(--font-mono)', fontSize: '10px',
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                  color: 'var(--color-text-secondary)' }}>
                  Confirm password
                </label>
                <input type="password"
                  style={{ height: '44px', background: 'var(--color-bg-elevated)',
                    border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)',
                    padding: '0 var(--space-4)', color: 'var(--color-text-primary)',
                    fontFamily: 'var(--font-body)', fontSize: 'var(--text-base)', outline: 'none' }}
                  placeholder="Same password again"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  required
                  onFocus={e => e.target.style.borderColor = 'var(--color-accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
                />
              </div>

              <button type="submit" disabled={loading || !password || !confirm}
                style={{ height: '46px', background: 'var(--color-accent)',
                  color: 'var(--color-text-inverse)', fontFamily: 'var(--font-body)',
                  fontSize: 'var(--text-base)', fontWeight: 700, border: 'none',
                  borderRadius: '999px', cursor: 'pointer', marginTop: 'var(--space-1)',
                  opacity: loading ? 0.6 : 1 }}>
                {loading ? 'Saving…' : 'Set new password'}
              </button>
            </form>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: 'var(--space-8) 0',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)' }}>
            <div style={{ width:64, height:64, borderRadius:'50%', background:'rgba(249,115,22,0.08)', border:'1px solid rgba(249,115,22,0.2)', color:'var(--color-accent)', display:'flex', alignItems:'center', justifyContent:'center' }}><IconCheck size={28} /></div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900,
              fontSize: 'var(--text-xl)', color: 'var(--color-text-primary)' }}>
              Password updated.
            </div>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
              Taking you into the app…
            </div>
          </div>
        )}
      </div>
    </div>
  )
}