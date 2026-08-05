import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase, isSupabaseReady, updateProfile, deleteReview, uploadAvatar, uploadBanner } from '../services/supabase'
import { restaurants as mockRestaurants } from '../data/restaurants'
import { reviews as mockReviews } from '../data/reviews'
import { users as mockUsers } from '../data/users'
import './ProfilePage.css'

// ─── Icons ────────────────────────────────────────────────────────────────────

function StarIcon({ filled, size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24"
      fill={filled ? 'var(--color-accent)' : 'none'}
      stroke={filled ? 'var(--color-accent)' : 'var(--color-border)'}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  )
}

function Stars({ rating, size = 14 }) {
  return (
    <div style={{ display: 'flex', gap: '2px' }}>
      {[1,2,3,4,5].map(i => <StarIcon key={i} filled={i <= Math.round(rating)} size={size} />)}
    </div>
  )
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  )
}

function ListIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  )
}

function CardIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="7" rx="1" />
      <rect x="3" y="14" width="18" height="7" rx="1" />
    </svg>
  )
}

function ImageIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = dateStr.includes('T') ? new Date(dateStr) : new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// ─── Shared delete button for rant cards ─────────────────────────────────────

function DeleteButton({ rantId, onDelete, confirm, setConfirm }) {
  const [busy, setBusy] = useState(false)

  async function handleDelete(e) {
    e.preventDefault()
    setBusy(true)
    if (isSupabaseReady()) await deleteReview(rantId)
    onDelete(rantId)
  }

  if (busy) return (
    <span style={{ position: 'absolute', bottom: 12, right: 12,
      fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--color-text-secondary)' }}>
      Deleting…
    </span>
  )

  if (confirm) return (
    <div style={{ position: 'absolute', bottom: 10, right: 10,
      display: 'flex', alignItems: 'center', gap: 4,
      background: 'var(--color-bg-elevated)', borderRadius: 'var(--radius-sm)',
      padding: '4px 8px', border: '1px solid var(--color-border)' }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px',
        color: 'var(--color-text-secondary)' }}>Delete?</span>
      <button onClick={handleDelete}
        style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700,
          color: 'var(--color-destructive)', background: 'none', border: 'none',
          cursor: 'pointer', padding: '0 4px' }}>Yes</button>
      <button onClick={e => { e.preventDefault(); setConfirm(false) }}
        style={{ fontFamily: 'var(--font-mono)', fontSize: '10px',
          color: 'var(--color-text-secondary)', background: 'none', border: 'none',
          cursor: 'pointer', padding: '0 4px' }}>No</button>
    </div>
  )

  return (
    <button
      onClick={e => { e.preventDefault(); setConfirm(true) }}
      title="Delete rant"
      style={{ position: 'absolute', bottom: 10, right: 10,
        fontFamily: 'var(--font-mono)', fontSize: '10px',
        color: 'var(--color-text-secondary)', background: 'none', border: 'none',
        cursor: 'pointer', opacity: 0.5, padding: '2px 6px',
        borderRadius: 'var(--radius-sm)' }}
      onMouseEnter={e => e.currentTarget.style.opacity = '1'}
      onMouseLeave={e => e.currentTarget.style.opacity = '0.5'}
    >
      Delete
    </button>
  )
}

// ─── Rant card views ──────────────────────────────────────────────────────────

function RantCardCompact({ rant, restaurant, onDelete }) {
  const slug  = restaurant?.slug
  const name  = restaurant?.name  || rant.restaurants?.name  || 'Unknown'
  const date  = formatDate(rant.created_at || rant.date)
  const [confirmDelete, setConfirmDelete] = useState(false)

  return (
    <div style={{ position: 'relative' }}>
      <Link to={`/restaurant/${slug}`} className="rant-card-compact">
        <div className="rant-card-compact__left">
          <span className="rant-card-compact__restaurant">{name}</span>
          <span className="rant-card-compact__title">{rant.title}</span>
          <span className="rant-card-compact__date">{date}</span>
        </div>
        <div className="rant-card-compact__right">
          <div className="rant-card-compact__stars"><Stars rating={rant.rating} size={13} /></div>
          <span className="rant-card-compact__arrow"><ArrowIcon /></span>
        </div>
      </Link>
      {onDelete && (
        <DeleteButton rantId={rant.id} onDelete={onDelete}
          confirm={confirmDelete} setConfirm={setConfirmDelete} />
      )}
    </div>
  )
}

function RantCardExcerpt({ rant, restaurant, onDelete }) {
  const slug  = restaurant?.slug
  const name  = restaurant?.name  || rant.restaurants?.name  || 'Unknown'
  const date  = formatDate(rant.created_at || rant.date)
  const [confirmDelete, setConfirmDelete] = useState(false)

  return (
    <div style={{ position: 'relative' }}>
      <Link to={`/restaurant/${slug}`} className="rant-card-excerpt">
        <div className="rant-card-excerpt__top">
          <div>
            <div className="rant-card-excerpt__restaurant">{name}</div>
            <div className="rant-card-excerpt__title">{rant.title}</div>
          </div>
          <div className="rant-card-excerpt__stars"><Stars rating={rant.rating} size={14} /></div>
        </div>
        <p className="rant-card-excerpt__body">{rant.body}</p>
        <div className="rant-card-excerpt__footer">
          <span className="rant-card-excerpt__date">{date}</span>
          <span className="rant-card-excerpt__helpful">
            {rant.helpful_count ?? rant.helpfulCount ?? 0} found this helpful
          </span>
        </div>
      </Link>
      {onDelete && (
        <DeleteButton rantId={rant.id} onDelete={onDelete}
          confirm={confirmDelete} setConfirm={setConfirmDelete} />
      )}
    </div>
  )
}

function RantCardFull({ rant, restaurant, onDelete }) {
  const slug       = restaurant?.slug
  const name       = restaurant?.name       || rant.restaurants?.name       || 'Unknown'
  const coverImage = restaurant?.cover_image || restaurant?.coverImage ||
                     rant.restaurants?.cover_image || null
  const cuisine    = restaurant?.cuisine    || rant.restaurants?.cuisine    || ''
  const [confirmDelete, setConfirmDelete] = useState(false)

  return (
    <div style={{ position: 'relative' }}>
      <Link to={`/restaurant/${slug}`} className="rant-card-full">
        {coverImage && (
          <div className="rant-card-full__image-wrapper">
            <img src={coverImage} alt={name} className="rant-card-full__image" loading="lazy" />
            <div className="rant-card-full__image-overlay">
              <span className="rant-card-full__image-label">{cuisine}</span>
            </div>
          </div>
        )}
        <div className="rant-card-full__body">
          <div className="rant-card-full__restaurant">{name}</div>
          <div className="rant-card-full__top">
            <h3 className="rant-card-full__title">{rant.title}</h3>
            <div className="rant-card-full__stars"><Stars rating={rant.rating} size={15} /></div>
          </div>
          <div className="rant-card-full__date">{formatDate(rant.created_at || rant.date)}</div>
        </div>
      </Link>
      {onDelete && (
        <DeleteButton rantId={rant.id} onDelete={onDelete}
          confirm={confirmDelete} setConfirm={setConfirmDelete} />
      )}
    </div>
  )
}

const VIEW_MODES = [
  { key: 'compact', label: 'Compact', Icon: ListIcon  },
  { key: 'excerpt', label: 'Excerpt', Icon: CardIcon  },
  { key: 'full',    label: 'Full',    Icon: ImageIcon },
]

// ─── ProfilePage ──────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const { user, profile, isLoggedIn, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const { userId: urlUserId } = useParams()

  const [viewMode,      setViewMode]      = useState('excerpt')
  const [userRants,     setUserRants]     = useState([])
  const [viewedProfile, setViewedProfile] = useState(null)
  const [loading,       setLoading]       = useState(true)
  const [editing,       setEditing]       = useState(false)
  const [editForm,      setEditForm]      = useState({ username: '', bio: '' })
  const [editSaving,    setEditSaving]    = useState(false)
  const [editError,     setEditError]     = useState(null)
  const [avatarFile,    setAvatarFile]    = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [bannerFile,    setBannerFile]    = useState(null)
  const [bannerPreview, setBannerPreview] = useState(null)
  const usernameRef = useRef(null)

  // Are we viewing our own profile or someone else's?
  const isOwnProfile = !urlUserId || urlUserId === user?.id
  const targetUserId = urlUserId || user?.id

  useEffect(() => {
    // Wait for auth to resolve before deciding whether to redirect
    if (authLoading) return
    if (!targetUserId) {
      navigate('/app')
      return
    }

    let cancelled = false

    async function load() {
      setLoading(true)
      try {
        if (isSupabaseReady()) {
          // Load the profile we're viewing
          const { data: prof } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', targetUserId)
            .single()

          if (!cancelled && prof) {
            setViewedProfile(prof)
          }

          // Load their rants
          const { data: revs } = await supabase
            .from('reviews')
            .select('*, restaurants(id, name, slug, cuisine, cover_image)')
            .eq('user_id', targetUserId)
            .order('created_at', { ascending: false })

          if (!cancelled) {
            setUserRants(revs || [])
          }
        } else {
          // Mock data fallback — use u4 as default
          const mockUser = mockUsers.find(u => u.id === (urlUserId || 'u4')) || mockUsers[3]
          if (!cancelled) {
            setViewedProfile({
              id:           mockUser.id,
              username:     mockUser.name,
              bio:          mockUser.bio,
              avatar_url:   mockUser.avatar,
              verified:     mockUser.verified,
              points:       mockUser.points,
              account_type: 'consumer',
              created_at:   mockUser.joinDate,
            })
            setUserRants(
              mockReviews
                .filter(r => r.userId === mockUser.id)
                .sort((a, b) => new Date(b.date) - new Date(a.date))
            )
          }
        }
      } catch (err) {
        console.error('ProfilePage load error:', err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [targetUserId, urlUserId, navigate, authLoading])

  if (loading) {
    return (
      <div style={{ padding: 'var(--space-16)', textAlign: 'center',
        fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)',
        color: 'var(--color-text-secondary)' }}>
        Loading profile…
      </div>
    )
  }

  // Use the viewed profile, falling back to the auth profile for own page
  const displayProfile = viewedProfile || (isOwnProfile ? profile : null)

  if (!displayProfile) {
    return (
      <div style={{ padding: 'var(--space-16)', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)',
          marginBottom: 'var(--space-4)' }}>Profile not found.</h2>
        <button onClick={() => navigate('/app')}
          style={{ color: 'var(--color-accent)', fontFamily: 'var(--font-mono)',
            background: 'none', border: 'none', cursor: 'pointer' }}>
          ← Back to listings
        </button>
      </div>
    )
  }

  const displayName  = displayProfile.username   || user?.email?.split('@')[0] || 'User'
  const avatarUrl    = displayProfile.avatar_url || null
  const bannerUrl    = displayProfile.banner_url || null
  const isVerified   = displayProfile.verified   || false
  const points       = displayProfile.points     || 0
  const bio          = displayProfile.bio        || null
  const joinYear     = displayProfile.created_at
    ? new Date(displayProfile.created_at).getFullYear()
    : new Date().getFullYear()

  return (
    <>
      {/* Banner */}
      <div className={`profile-banner${!bannerUrl ? ' profile-banner--default' : ''}`}>
        {bannerUrl && (
          <>
            <img src={bannerUrl} alt="Profile banner" className="profile-banner__image" />
            <div className="profile-banner__overlay" />
          </>
        )}
      </div>

      {/* Header */}
      <div className="profile-header">
        <div className="profile-header__avatar-row">
          <div className="profile-header__avatar-wrapper">
            {avatarUrl
              ? <img src={avatarUrl} alt={displayName} className="profile-header__avatar" />
              : <div className="profile-header__avatar"
                  style={{ background: 'var(--color-bg-elevated)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    fontSize: '2rem', fontWeight: 900, color: 'var(--color-text-secondary)',
                    fontFamily: 'var(--font-display)' }}>
                  {displayName[0]?.toUpperCase()}
                </div>
            }
            {isVerified && (
              <>
                <div className="profile-header__verified-ring" />
                <div className="profile-header__verified-dot"><CheckIcon /></div>
              </>
            )}
          </div>
          {isOwnProfile && (
            <div className="profile-header__actions">
              <button
                className="profile-header__edit-btn"
                onClick={() => {
                  setEditForm({ username: displayName, bio: bio || '' })
                  setEditError(null)
                  setEditing(true)
                  setTimeout(() => usernameRef.current?.focus(), 50)
                }}
              >
                Edit profile
              </button>
            </div>
          )}
        </div>

        <div className="profile-header__identity">
          {editing ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', maxWidth: '480px' }}>

              {/* Avatar upload */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <label style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                  Profile photo
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <div style={{ width: 56, height: 56, borderRadius: '50%', overflow: 'hidden', background: 'var(--color-bg-elevated)', border: '2px solid var(--color-border)', flexShrink: 0 }}>
                    {(avatarPreview || avatarUrl) && (
                      <img src={avatarPreview || avatarUrl} alt="Avatar preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    )}
                  </div>
                  <label style={{ cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-accent)', letterSpacing: '0.04em' }}>
                    Choose photo
                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => {
                      const f = e.target.files?.[0]
                      if (!f) return
                      setAvatarFile(f)
                      setAvatarPreview(URL.createObjectURL(f))
                    }} />
                  </label>
                </div>
              </div>

              {/* Banner upload */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <label style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                  Cover image
                </label>
                <div style={{ width: '100%', height: 80, borderRadius: 'var(--radius-md)', overflow: 'hidden', background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', position: 'relative' }}>
                  {(bannerPreview || bannerUrl) && (
                    <img src={bannerPreview || bannerUrl} alt="Banner preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  )}
                  <label style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: 'rgba(0,0,0,0.4)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: '#fff', letterSpacing: '0.04em' }}>
                    Choose cover image
                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => {
                      const f = e.target.files?.[0]
                      if (!f) return
                      setBannerFile(f)
                      setBannerPreview(URL.createObjectURL(f))
                    }} />
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <label style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                  Username
                </label>
                <input
                  ref={usernameRef}
                  type="text"
                  value={editForm.username}
                  maxLength={32}
                  onChange={e => setEditForm(f => ({ ...f, username: e.target.value }))}
                  style={{ height: '40px', background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '0 var(--space-3)', color: 'var(--color-text-primary)', fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', outline: 'none' }}
                  onFocus={e => e.target.style.borderColor = 'var(--color-accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <label style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                  Bio
                </label>
                <textarea
                  value={editForm.bio}
                  maxLength={200}
                  rows={3}
                  onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))}
                  placeholder="Tell people a little about yourself…"
                  style={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 'var(--space-2) var(--space-3)', color: 'var(--color-text-primary)', fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', outline: 'none', resize: 'vertical' }}
                  onFocus={e => e.target.style.borderColor = 'var(--color-accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
                />
              </div>
              {editError && (
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: '#ff6b6b' }}>{editError}</span>
              )}
              <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                <button
                  disabled={editSaving || !editForm.username.trim()}
                  onClick={async () => {
                    if (!user?.id) return
                    setEditSaving(true)
                    setEditError(null)
                    const updates = { username: editForm.username.trim(), bio: editForm.bio.trim() }
                    if (isSupabaseReady()) {
                      if (avatarFile) {
                        const { url, error } = await uploadAvatar(user.id, avatarFile)
                        if (error) { setEditError('Avatar upload failed: ' + error.message); setEditSaving(false); return }
                        updates.avatar_url = url
                      }
                      if (bannerFile) {
                        const { url, error } = await uploadBanner(user.id, bannerFile)
                        if (error) { setEditError('Cover upload failed: ' + error.message); setEditSaving(false); return }
                        updates.banner_url = url
                      }
                      const { error } = await updateProfile(user.id, updates)
                      if (error) { setEditError(error.message); setEditSaving(false); return }
                    }
                    setViewedProfile(p => ({ ...p, ...updates }))
                    setAvatarFile(null)
                    setBannerFile(null)
                    setEditSaving(false)
                    setEditing(false)
                  }}
                  style={{ height: '36px', padding: '0 var(--space-5)', background: 'var(--color-accent)', color: 'var(--color-text-inverse)', fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', fontWeight: 700, border: 'none', borderRadius: '999px', cursor: editSaving ? 'not-allowed' : 'pointer', opacity: editSaving ? 0.7 : 1 }}
                >
                  {editSaving ? 'Saving…' : 'Save'}
                </button>
                <button
                  onClick={() => setEditing(false)}
                  style={{ height: '36px', padding: '0 var(--space-5)', background: 'transparent', color: 'var(--color-text-secondary)', fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', border: '1px solid var(--color-border)', borderRadius: '999px', cursor: 'pointer' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="profile-header__username">
                {displayName}
                <span className="profile-header__ranter-badge">RANTER</span>
                {isVerified && <span className="profile-header__verified-badge">Verified</span>}
              </div>
              <p className={`profile-header__bio${!bio ? ' profile-header__bio--empty' : ''}`}>
                {bio || 'No bio yet.'}
              </p>
            </>
          )}
        </div>

        <div className="profile-stats">
          <div className="profile-stats__item">
            <span className="profile-stats__value">{userRants.length}</span>
            <span className="profile-stats__label">Rants</span>
          </div>
          {isVerified && (
            <div className="profile-stats__item">
              <span className="profile-stats__value profile-stats__value--accent">
                {points.toLocaleString()}
              </span>
              <span className="profile-stats__label">Points</span>
            </div>
          )}
          <div className="profile-stats__item">
            <span className="profile-stats__value">{isVerified ? 'Verified' : 'Unverified'}</span>
            <span className="profile-stats__label">Status</span>
          </div>
          <div className="profile-stats__item">
            <span className="profile-stats__value">{joinYear}</span>
            <span className="profile-stats__label">Member since</span>
          </div>
        </div>
      </div>

      {/* Feed */}
      <div className="profile-feed">
        <div className="profile-feed__toolbar">
          <h2 className="profile-feed__title">
            Rants
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)',
              color: 'var(--color-text-secondary)', fontWeight: 400, marginLeft: 'var(--space-3)' }}>
              {userRants.length}
            </span>
          </h2>
          <div className="profile-feed__controls">
            <div className="view-toggle" role="group" aria-label="Feed view style">
              {VIEW_MODES.map(({ key, label, Icon }) => (
                <button key={key} title={label}
                  className={`view-toggle__btn${viewMode === key ? ' view-toggle__btn--active' : ''}`}
                  onClick={() => setViewMode(key)} aria-pressed={viewMode === key}>
                  <Icon />
                </button>
              ))}
            </div>
          </div>
        </div>

        {userRants.length === 0 ? (
          <div className="profile-feed__empty">No rants yet.</div>
        ) : (
          <div key={viewMode}>
            {userRants.map((rant, i) => {
              // Handle both Supabase nested shape and mock data shape
              const restaurant = rant.restaurants
                || mockRestaurants.find(r => r.id === rant.restaurantId)
                || null

              const handleDelete = isOwnProfile
                ? id => setUserRants(prev => prev.filter(r => r.id !== id))
                : undefined

              return (
                <div key={rant.id} style={{ animationDelay: `${i * 0.05}s` }}>
                  {viewMode === 'compact' && <RantCardCompact rant={rant} restaurant={restaurant} onDelete={handleDelete} />}
                  {viewMode === 'excerpt' && <RantCardExcerpt rant={rant} restaurant={restaurant} onDelete={handleDelete} />}
                  {viewMode === 'full'    && <RantCardFull    rant={rant} restaurant={restaurant} onDelete={handleDelete} />}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}