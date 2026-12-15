import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { reportContent } from '../../services/supabase'
import './SafetyMenu.css'

const REASONS = [
  { key: 'spam',       label: 'Spam or fake review' },
  { key: 'harassment', label: 'Harassment or bullying' },
  { key: 'hate',       label: 'Hate speech' },
  { key: 'sexual',     label: 'Sexual or inappropriate content' },
  { key: 'violence',   label: 'Violence or threats' },
  { key: 'false_info', label: 'False or misleading' },
  { key: 'other',      label: 'Something else' },
]

/**
 * Report + Block controls for another user's content (App Store guideline 1.2).
 * Pass reviewId to report a specific rant, or omit it to report the user.
 * Renders nothing when logged out or when targeting yourself.
 */
export default function SafetyMenu({ reviewId = null, targetUserId, targetName = 'this user', onBlocked, showBlock = true }) {
  const { user, blockUser } = useAuth()
  const [modal,   setModal]   = useState(null) // null | 'report' | 'block'
  const [reason,  setReason]  = useState('')
  const [details, setDetails] = useState('')
  const [busy,    setBusy]    = useState(false)
  const [done,    setDone]    = useState('')
  const [error,   setError]   = useState('')

  if (!user || !targetUserId || user.id === targetUserId) return null

  function close() { setModal(null); setReason(''); setDetails(''); setError(''); setDone('') }

  async function submitReport() {
    if (!reason) { setError('Pick a reason.'); return }
    setBusy(true); setError('')
    const { error: err } = await reportContent({
      reporterId: user.id, reviewId, reportedUserId: targetUserId, reason, details,
    })
    setBusy(false)
    // 23505 = already reported this rant; treat as success
    if (err && err.code !== '23505') { setError('Could not send report. Try again.'); return }
    setDone('Thanks. Our team reviews every report and removes content that breaks the rules, typically within 24 hours.')
  }

  async function confirmBlock() {
    setBusy(true); setError('')
    const { error: err } = await blockUser(targetUserId)
    setBusy(false)
    if (err) { setError('Could not block. Try again.'); return }
    close()
    onBlocked?.(targetUserId)
  }

  return (
    <>
      <span className="safety-menu">
        <button type="button" className="safety-menu__btn" onClick={() => setModal('report')}>Report</button>
        {showBlock && (
          <button type="button" className="safety-menu__btn" onClick={() => setModal('block')}>Block</button>
        )}
      </span>

      {modal && (
        <div className="safety-overlay" onClick={close}>
          <div className="safety-modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
            {modal === 'report' && !done && (
              <>
                <h3 className="safety-modal__title">{reviewId ? 'Report this rant' : `Report ${targetName}`}</h3>
                <div className="safety-modal__reasons">
                  {REASONS.map(r => (
                    <label key={r.key} className="safety-modal__reason">
                      <input type="radio" name="report-reason" checked={reason === r.key}
                        onChange={() => setReason(r.key)} />
                      {r.label}
                    </label>
                  ))}
                </div>
                <textarea className="safety-modal__details" rows={3} maxLength={1000}
                  placeholder="Anything else we should know? (optional)"
                  value={details} onChange={e => setDetails(e.target.value)} />
                {error && <p className="safety-modal__error">{error}</p>}
                <div className="safety-modal__actions">
                  <button type="button" className="safety-modal__cancel" onClick={close}>Cancel</button>
                  <button type="button" className="safety-modal__primary" disabled={busy} onClick={submitReport}>
                    {busy ? 'Sending…' : 'Send report'}
                  </button>
                </div>
              </>
            )}

            {modal === 'report' && done && (
              <>
                <h3 className="safety-modal__title">Report sent</h3>
                <p className="safety-modal__text">{done}</p>
                <div className="safety-modal__actions">
                  <button type="button" className="safety-modal__primary" onClick={close}>Done</button>
                </div>
              </>
            )}

            {modal === 'block' && (
              <>
                <h3 className="safety-modal__title">Block {targetName}?</h3>
                <p className="safety-modal__text">
                  You won't see their rants anywhere in the app. You can unblock them any time
                  from your profile.
                </p>
                {error && <p className="safety-modal__error">{error}</p>}
                <div className="safety-modal__actions">
                  <button type="button" className="safety-modal__cancel" onClick={close}>Cancel</button>
                  <button type="button" className="safety-modal__primary safety-modal__primary--danger"
                    disabled={busy} onClick={confirmBlock}>
                    {busy ? 'Blocking…' : 'Block'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
