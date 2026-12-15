import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase, getProfile, isSupabaseReady, getMyBlocks, blockUser as dbBlock, unblockUser as dbUnblock } from '../services/supabase'

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext(null)

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }) {
  const [session, setSession]   = useState(null)
  const [profile, setProfile]   = useState(null)
  const [loading, setLoading]   = useState(true)
  const [blockedIds, setBlockedIds] = useState([])

  // Fetch the profile row for a given user ID
  const fetchProfile = useCallback(async (userId) => {
    const { data, error } = await getProfile(userId)
    if (!error && data) setProfile(data)
    else setProfile(null)
  }, [])

  useEffect(() => {
    if (!isSupabaseReady()) {
      setLoading(false)
      return
    }

    let didSetLoading = false
    function finish() {
      if (!didSetLoading) { didSetLoading = true; setLoading(false) }
    }

    // Listen for auth state changes first so we don't miss INITIAL_SESSION
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session)
        if (session?.user) {
          await fetchProfile(session.user.id)
          getMyBlocks(session.user.id)
            .then(({ data }) => setBlockedIds((data || []).map(b => b.blocked_id)))
            .catch(() => {})
        } else {
          setProfile(null)
          setBlockedIds([])
        }
        finish()
      }
    )

    // Also get the current session in case onAuthStateChange already fired
    supabase.auth.getSession().then(({ data: { session } }) => {
      // onAuthStateChange will handle the state; this is just a safety fallback
      if (!session?.user) {
        setSession(null)
        finish()
      }
    }).catch(finish)

    return () => subscription.unsubscribe()
  }, [fetchProfile])

  // ── Derived state ──────────────────────────────────────────────────────────
  const user           = session?.user ?? null
  const isLoggedIn     = !!user
  const isVerified     = profile?.verified ?? false
  const isBusiness     = profile?.account_type === 'business'
  const isConsumer     = profile?.account_type === 'consumer'
  const isPro          = profile?.pro ?? false
  const displayName    = profile?.username ?? user?.email?.split('@')[0] ?? 'User'
  const avatarUrl      = profile?.avatar_url ?? null
  const points         = profile?.points ?? 0
  const reviewCount    = profile?.review_count ?? 0
  const unreadCount    = 0 // TODO: wire to notifications query

  // ── Refresh profile (call after updates) ──────────────────────────────────
  const refreshProfile = useCallback(() => {
    if (user) return fetchProfile(user.id)
  }, [user, fetchProfile])

  // ── Blocking ───────────────────────────────────────────────────────────────
  const blockUser = useCallback(async (id) => {
    if (!user) return { error: { message: 'Sign in first' } }
    const res = await dbBlock(user.id, id)
    if (!res.error) setBlockedIds(prev => prev.includes(id) ? prev : [...prev, id])
    return res
  }, [user])

  const unblockUser = useCallback(async (id) => {
    if (!user) return { error: { message: 'Sign in first' } }
    const res = await dbUnblock(user.id, id)
    if (!res.error) setBlockedIds(prev => prev.filter(x => x !== id))
    return res
  }, [user])

  const value = {
    // Raw
    session,
    user,
    profile,
    loading,

    // Derived
    isLoggedIn,
    isVerified,
    isBusiness,
    isConsumer,
    isPro,
    displayName,
    avatarUrl,
    points,
    reviewCount,
    unreadCount,

    // Actions
    refreshProfile,
    blockedIds,
    blockUser,
    unblockUser,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}