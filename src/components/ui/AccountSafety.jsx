import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getProfilesByIds, deleteMyAccount, signOut } from '../../services/supabase'
import './SafetyMenu.css'

/** Own-profile section: manage blocked users + delete account (App Store 1.2 / 5.1.1(v)). */
export default function AccountSafety() {
  const { blockedIds, unblockUser } = useAuth()
  const navigate = useNavigate()
  const [blocked, setBlocked] = useState([])
  const [open,    setOpen]    = useState(false)
  const [typed,   setTyped]   = useState('')
  const [busy,    setBusy]    = useState(false)
  const [error,   setError]   = useState('')

  useEffect(() => {
    let off = false
    getProfilesByIds(blockedIds).then(({ data }) => { if (!off) setBlocked(data || []) })
    return () => { off = true }
  }, [blockedIds])

  async function handleDelete() {
    setBusy(true); setError('')
    const { error: err } = await deleteMyAccount()
    if (err) {
      setBusy(false)
      setError(String(err.message || '').includes('cancel_subscription_first')
        ? 'You have an active subscription. Email hello@restau-rant.com and we will cancel it and delete your account.'
        : 'Could not delete your account. Please try again or email hello@restau-rant.com.')
      return
    }
    await signOut()
    navigate('/')
  }

  const label = { fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.08em',
    textTransform: 'uppercase', color: 'var(--color-text-secondary)' }

  return (
    <section style={{ margin: 'var(--space-12) 0 var(--space-8)', padding: 'var(--space-6)',
      border: '1px solid var(--color-border)', borderRadius: 'var(--radius-xl)',
      display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <span style={label}>Blocked users</span>
        {blocked.length === 0 ? (
          <span style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
            You haven't blocked anyone.
          </span>
        ) : blocked.map(b => (
          <div key={b.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)' }}>
              {b.username}
            </span>
            <button type="button" className="safety-menu__btn" onClick={() => unblockUser(b.id)}>Unblock</button>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <span style={label}>Delete account</span>
        <span style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
          Permanently deletes your account, rants, points and profile. This cannot be undone.
        </span>
        <div>
          <button type="button" className="safety-modal__primary safety-modal__primary--danger"
            onClick={() => { setOpen(true); setTyped(''); setError('') }}>
            Delete my account
          </button>
        </div>
      </div>

      {open && (
        <div className="safety-overlay" onClick={() => !busy && setOpen(false)}>
          <div className="safety-modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
            <h3 className="safety-modal__title">Delete your account?</h3>
            <p className="safety-modal__text">
              All your rants, points and tier progress will be permanently removed. Type <strong>DELETE</strong> to confirm.
            </p>
            <input className="safety-modal__details" style={{ height: 40 }} value={typed}
              onChange={e => setTyped(e.target.value)} autoCapitalize="characters" autoComplete="off" />
            {error && <p className="safety-modal__error">{error}</p>}
            <div className="safety-modal__actions">
              <button type="button" className="safety-modal__cancel" disabled={busy} onClick={() => setOpen(false)}>Cancel</button>
              <button type="button" className="safety-modal__primary safety-modal__primary--danger"
                disabled={busy || typed.trim() !== 'DELETE'} onClick={handleDelete}>
                {busy ? 'Deleting…' : 'Delete forever'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
