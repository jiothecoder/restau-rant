import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase, getProfile, isSupabaseReady } from '../services/supabase'

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext(null)

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }) {
  const [session, setSession]   = useState(null)
  const [profile, setProfile]   = useState(null)
  const [loading, setLoading]   = useState(true)

  // Fetch the profile row for a given user ID
  const fetchProfile = useCallback(async (userId) => {
    const { data, error } = await getProfile(userId)
    if (!error && data) setProfile(data)
    else setProfile(null)
  }, [])

  useEffect(() => {
    if (!isSupabaseReady()) {
      // Running without Supabase — stay in unauthenticated state
      setLoading(false)
      return
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session?.user) fetchProfile(session.user.id)
      else setLoading(false)
    })

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session)
        if (session?.user) {
          await fetchProfile(session.user.id)
        } else {
          setProfile(null)
        }
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [fetchProfile])

  // Re-fetch profile after it loads (covers the initial load race condition)
  useEffect(() => {
    if (session?.user && !profile) {
      fetchProfile(session.user.id).finally(() => setLoading(false))
    }
  }, [session, profile, fetchProfile])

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
  const unreadCount    = 0 // TODO: wire to notifications query

  // ── Refresh profile (call after updates) ──────────────────────────────────
  const refreshProfile = useCallback(() => {
    if (user) return fetchProfile(user.id)
  }, [user, fetchProfile])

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
    unreadCount,

    // Actions
    refreshProfile,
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