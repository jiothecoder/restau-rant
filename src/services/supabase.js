import { createClient } from '@supabase/supabase-js'

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL
const supabaseKey  = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    '[Restau-RANT] Supabase env vars missing. ' +
    'URL: ' + supabaseUrl +
    ' KEY: ' + (supabaseKey ? 'present' : 'missing')
  )
}

// Warn clearly in dev if env vars are missing
if (!supabaseUrl || !supabaseKey) {
  console.warn(
    '[Restau-RANT] Supabase env vars missing. ' +
    'Copy .env.example to .env.local and fill in your project credentials. ' +
    'The app will run on mock data until Supabase is configured.'
  )
}

// Detect native Capacitor environment
const isNative = typeof window !== 'undefined' &&
  (window.Capacitor?.isNativePlatform?.() || window.Capacitor?.platform !== 'web')

export const supabase = (supabaseUrl && supabaseKey)
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession:     true,
        autoRefreshToken:   true,
        // On native, auth tokens come back via deep link, not URL hash
        detectSessionInUrl: !isNative,
        flowType:           'pkce',
      },
      global: {
        headers: {
          'apikey': supabaseKey,
        },
      },
    })
  : null

// ── Helper: is Supabase configured? ──────────────────────────────────────────
export const isSupabaseReady = () => !!supabase


// ── Auth helpers ──────────────────────────────────────────────────────────────

export async function signUp({ email, password, username, accountType = 'consumer' }) {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  return supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username, account_type: accountType },
      emailRedirectTo: `${import.meta.env.VITE_APP_URL ?? window.location.origin}/auth/callback`,
    },
  })
}

export async function signIn({ email, password }) {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  return supabase.auth.signInWithPassword({ email, password })
}

export async function signOut() {
  if (!supabase) return
  try {
    await supabase.auth.signOut({ scope: 'local' })
  } catch (err) {
    console.warn('Sign out error (safe to ignore):', err.message)
  }
}

// Verify the 6-digit code from a confirmation or recovery email. Works in any browser or
// in the app (email links often open in a different browser than the one that signed up).
export async function verifyEmailCode({ email, token, type }) {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  return supabase.auth.verifyOtp({ email, token: token.trim(), type })
}

export async function setNewPassword(password) {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  return supabase.auth.updateUser({ password })
}

export async function resetPassword(email) {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  return supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${import.meta.env.VITE_APP_URL ?? window.location.origin}/auth/reset`,
  })
}


// ── Profile helpers ───────────────────────────────────────────────────────────

export async function getProfile(userId) {
  if (!supabase) return { data: null, error: null }
  return supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
}

export async function updateProfile(userId, updates) {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  return supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()
}


// ── Restaurant helpers ────────────────────────────────────────────────────────

export async function getRestaurants({ city } = {}) {
  if (!supabaseUrl || !supabaseKey) return { data: null, error: null }

  // Fetch only review rating+body — no nested profiles join (avoids RLS failures for anon users)
  const params = new URLSearchParams({ select: '*,reviews(rating,body,created_at)' })
  if (city) params.set('city', `ilike.*${city}*`)

  const res = await fetch(`${supabaseUrl}/rest/v1/restaurants?${params}`, {
    headers: {
      'apikey':        supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`,
      'Accept':        'application/json',
    },
  })

  if (!res.ok) return { data: null, error: { message: `HTTP ${res.status}` } }
  const data = await res.json()

  // If city filter returned nothing, fall back to all restaurants
  if (city && data.length === 0) {
    const fallback = await fetch(
      `${supabaseUrl}/rest/v1/restaurants?select=*,reviews(rating,body,created_at)`,
      { headers: { 'apikey': supabaseKey, 'Authorization': `Bearer ${supabaseKey}`, 'Accept': 'application/json' } }
    )
    if (fallback.ok) return { data: await fallback.json(), error: null }
  }

  return { data, error: null }
}

export async function getRestaurantBySlug(slug) {
  if (!supabaseUrl || !supabaseKey) return { data: null, error: null }
  const res = await fetch(
    `${supabaseUrl}/rest/v1/restaurants?slug=eq.${encodeURIComponent(slug)}&select=*&limit=1`,
    {
      headers: {
        'apikey':        supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Accept':        'application/json',
      },
    }
  )
  if (!res.ok) return { data: null, error: { message: `HTTP ${res.status}` } }
  const rows = await res.json()
  return { data: rows[0] ?? null, error: rows[0] ? null : { message: 'Not found' } }
}

export async function getRestaurantByOwner(userId) {
  if (!supabase) return { data: null, error: null }
  return supabase
    .from('restaurants')
    .select('*')
    .eq('claimed_by', userId)
    .order('claimed_at', { ascending: true })
    .limit(1)
    .maybeSingle()
}

// Claiming is verified server-side (emailed link) — see the send-claim-verification
// and verify-claim edge functions. Direct client updates to ownership fields are blocked
// by a database trigger.
export async function callEdgeFunction(name, body) {
  if (!supabase) return { data: null, error: { message: 'Supabase not configured' } }
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return { data: null, error: { message: 'Please sign in first.' } }
  try {
    const res = await fetch(`${supabaseUrl}/functions/v1/${name}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'apikey':        supabaseKey,
        'Content-Type':  'application/json',
      },
      body: JSON.stringify(body),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || data.error) {
      return { data: null, error: { message: data.error || `HTTP ${res.status}`, code: data.code } }
    }
    return { data, error: null }
  } catch (err) {
    return { data: null, error: { message: err.message } }
  }
}


// ── Review helpers ────────────────────────────────────────────────────────────

export async function getReviewsByRestaurant(restaurantId) {
  if (!supabase) return { data: null, error: null }
  return supabase
    .from('reviews')
    .select(`
      *,
      profiles(id, username, avatar_url, verified, points, review_count),
      review_responses(body, created_at)
    `)
    .eq('restaurant_id', restaurantId)
    .order('created_at', { ascending: false })
}

export async function getReviewsByUser(userId) {
  if (!supabase) return { data: null, error: null }
  return supabase
    .from('reviews')
    .select(`
      *,
      restaurants(id, name, slug, cuisine, cover_image)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
}

export async function createReview(review) {
  if (!supabase || !supabaseUrl || !supabaseKey) return { error: { message: 'Supabase not configured' } }

  // Refresh the session first — prevents silent failures when the user
  // has been on the page long enough for the JWT to go stale
  const { data: { session } } = await supabase.auth.getSession()
  const token = session?.access_token ?? supabaseKey

  const res = await fetch(`${supabaseUrl}/rest/v1/reviews`, {
    method: 'POST',
    headers: {
      'apikey':        supabaseKey,
      'Authorization': `Bearer ${token}`,
      'Content-Type':  'application/json',
      'Prefer':        'return=representation',
    },
    body: JSON.stringify(review),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    return { data: null, error: { message: err.message || `HTTP ${res.status}` } }
  }

  const rows = await res.json()
  return { data: rows[0] ?? null, error: null }
}

// Points earned by one of the signed-in user's own reviews (read-only table).
export async function getReviewPoints(reviewId) {
  if (!supabase) return { data: null, error: null }
  return supabase
    .from('review_points')
    .select('content_pts, photo_pts, rating_pts, first_rant_pts, explorer_pts, helpful_pts, total_pts, capped')
    .eq('review_id', reviewId)
    .maybeSingle()
}

export async function deleteReview(reviewId) {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  return supabase
    .from('reviews')
    .delete()
    .eq('id', reviewId)
}

export async function markHelpful(reviewId, userId) {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  return supabase
    .from('review_helpful')
    .insert({ review_id: reviewId, user_id: userId })
}

export async function unmarkHelpful(reviewId, userId) {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  return supabase
    .from('review_helpful')
    .delete()
    .match({ review_id: reviewId, user_id: userId })
}


// ── Review response helpers ───────────────────────────────────────────────────

export async function respondToReview(reviewId, userId, body) {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  return supabase
    .from('review_responses')
    .upsert({ review_id: reviewId, user_id: userId, body })
    .select()
    .single()
}

export async function getResponseForReview(reviewId) {
  if (!supabase) return { data: null, error: null }
  return supabase
    .from('review_responses')
    .select('*')
    .eq('review_id', reviewId)
    .single()
}


// ── Dashboard analytics helpers ───────────────────────────────────────────────

export async function getRestaurantViewsLast30Days(restaurantId, days = 30) {
  if (!supabase) return { data: null, error: null }
  const since = new Date()
  since.setDate(since.getDate() - days)
  return supabase
    .from('restaurant_views')
    .select('viewed_at')
    .eq('restaurant_id', restaurantId)
    .gte('viewed_at', since.toISOString())
    .order('viewed_at', { ascending: true })
}

export async function logRestaurantView(restaurantId, viewerCity = null) {
  if (!supabase) return
  return supabase
    .from('restaurant_views')
    .insert({ restaurant_id: restaurantId, viewer_city: viewerCity })
}


// ── Waitlist helper ───────────────────────────────────────────────────────────
// Use raw fetch instead of the Supabase client to bypass the Web Locks auth
// mechanism — this is an anonymous insert that doesn't need session management.

export async function joinWaitlist(email, type) {
  if (!supabaseUrl || !supabaseKey) return { error: { message: 'Supabase not configured' } }

  const res = await fetch(`${supabaseUrl}/rest/v1/waitlist`, {
    method:  'POST',
    headers: {
      'apikey':       supabaseKey,
      'Content-Type': 'application/json',
      'Prefer':       'return=minimal',
    },
    body: JSON.stringify({ email, type }),
  })

  // 409 = already signed up — surface it so the UI can show the right message
  if (res.status === 409) {
    return { error: null, duplicate: true }
  }

  if (res.ok) {
    // Only send confirmation email for new signups
    fetch(`${supabaseUrl}/functions/v1/send-waitlist-email`, {
      method:  'POST',
      headers: {
        'apikey':        supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type':  'application/json',
      },
      body: JSON.stringify({ email, type }),
    }).catch(err => console.warn('Waitlist email error:', err))
    return { error: null, duplicate: false }
  }

  const data = await res.json().catch(() => ({}))
  return { error: { message: data.message || `HTTP ${res.status}`, code: data.code || String(res.status) } }
}


// ── Notification helpers ──────────────────────────────────────────────────────

export async function getNotifications(userId) {
  if (!supabase) return { data: [], error: null }
  return supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(20)
}

export async function markNotificationsRead(userId) {
  if (!supabase) return
  return supabase
    .from('notifications')
    .update({ read: true })
    .eq('user_id', userId)
    .eq('read', false)
}


// ── File upload helpers ───────────────────────────────────────────────────────

export async function uploadAvatar(userId, file) {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  const ext  = file.name.split('.').pop()
  const path = `${userId}/avatar.${ext}`
  const { error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true })
  if (error) return { error }
  const { data } = supabase.storage.from('avatars').getPublicUrl(path)
  return { url: data.publicUrl }
}

export async function uploadBanner(userId, file) {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  const ext  = file.name.split('.').pop()
  const path = `${userId}/banner.${ext}`
  const { error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true })
  if (error) return { error }
  const { data } = supabase.storage.from('avatars').getPublicUrl(path)
  return { url: data.publicUrl }
}

export async function uploadReviewPhoto(userId, file, index) {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  const ext  = file.name.split('.').pop()
  const path = `${userId}/${Date.now()}-${index}.${ext}`
  const { error } = await supabase.storage.from('review-photos').upload(path, file)
  if (error) return { error }
  const { data } = supabase.storage.from('review-photos').getPublicUrl(path)
  return { url: data.publicUrl }
}

// ── Safety: reports, blocks, account deletion (App Store guideline 1.2 / 5.1.1) ──

export async function reportContent({ reporterId, reviewId = null, reportedUserId = null, reason, details = '' }) {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  return supabase.from('content_reports').insert({
    reporter_id:      reporterId,
    review_id:        reviewId,
    reported_user_id: reportedUserId,
    reason,
    details:          details.trim() || null,
  })
}

export async function getMyBlocks(userId) {
  if (!supabase) return { data: [], error: null }
  return supabase.from('user_blocks').select('blocked_id').eq('blocker_id', userId)
}

export async function blockUser(blockerId, blockedId) {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  return supabase.from('user_blocks').upsert({ blocker_id: blockerId, blocked_id: blockedId })
}

export async function unblockUser(blockerId, blockedId) {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  return supabase.from('user_blocks').delete().eq('blocker_id', blockerId).eq('blocked_id', blockedId)
}

export async function getProfilesByIds(ids) {
  if (!supabase || !ids.length) return { data: [], error: null }
  return supabase.from('profiles').select('id, username, avatar_url').in('id', ids)
}

export async function deleteMyAccount() {
  if (!supabase) return { error: { message: 'Supabase not configured' } }
  return supabase.rpc('delete_my_account')
}
