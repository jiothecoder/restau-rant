import { useEffect, useRef, useState } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { callEdgeFunction } from '../services/supabase'
import AuthModal from '../components/ui/AuthModal'
import { ClaimSuccess } from './ClaimPage'
import './ClaimPage.css'

// Landing page for the emailed claim link: /claim-verify?token=...
export default function ClaimVerifyPage() {
  const [params]   = useSearchParams()
  const navigate   = useNavigate()
  const token      = params.get('token')
  const { isLoggedIn, loading: authLoading, refreshProfile } = useAuth()

  const [status,   setStatus]   = useState('working')   // working | done | error
  const [error,    setError]    = useState('')
  const [claimed,  setClaimed]  = useState(null)
  const [showAuth, setShowAuth] = useState(false)

  const started = useRef(false)

  useEffect(() => {
    if (authLoading || !isLoggedIn || started.current) return
    started.current = true
    if (!token) { setStatus('error'); setError('This link is missing its token.'); return }

    ;(async () => {
      const { data, error: fnError } = await callEdgeFunction('verify-claim', { token })
      if (fnError) { setStatus('error'); setError(fnError.message); return }
      setClaimed(data.restaurant)
      setStatus('done')
      refreshProfile?.()
    })()
  }, [authLoading, isLoggedIn, token]) // eslint-disable-line react-hooks/exhaustive-deps

  if (authLoading) {
    return <div className="claim-page"><div style={{ padding: 'var(--space-16)', textAlign: 'center' }}>Loading…</div></div>
  }

  if (!isLoggedIn) {
    return (
      <div className="claim-page">
        <div className="claim-page__main">
          <div className="claim-panel">
            <h2 className="claim-panel__title">Sign in to finish claiming.</h2>
            <p className="claim-panel__body">
              Sign in with the same restaurant account you used to start the claim, then this page will complete it.
            </p>
            <div className="claim-actions">
              <button className="claim-btn claim-btn--primary" onClick={() => setShowAuth(true)}>Sign in</button>
            </div>
          </div>
          {showAuth && <AuthModal initialMode="signin" onClose={() => setShowAuth(false)} />}
        </div>
      </div>
    )
  }

  return (
    <div className="claim-page">
      <div className="claim-page__main">
        {status === 'working' && (
          <div className="claim-panel"><h2 className="claim-panel__title">Verifying your claim…</h2></div>
        )}
        {status === 'error' && (
          <div className="claim-panel">
            <h2 className="claim-panel__title">We couldn't verify that link.</h2>
            <p className="claim-panel__body">{error}</p>
            <div className="claim-actions">
              <button className="claim-btn" onClick={() => navigate('/')}>← Back to listings</button>
              <a className="claim-btn" href="mailto:hello@restau-rant.com" style={{ textDecoration: 'none' }}>Contact support</a>
            </div>
          </div>
        )}
        {status === 'done' && claimed && <ClaimSuccess restaurant={claimed} />}
      </div>
    </div>
  )
}
