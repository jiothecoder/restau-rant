import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { CORS, json, sha256Hex } from '../_shared/claim.ts'

const SUPABASE_URL         = Deno.env.get('SUPABASE_URL')!
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return json({ error: 'Please sign in to finish claiming.' }, 401)

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)
    const { data: { user }, error: userErr } = await admin.auth.getUser(authHeader.replace('Bearer ', ''))
    if (userErr || !user) return json({ error: 'Please sign in to finish claiming.' }, 401)

    const { token } = await req.json()
    if (!token) return json({ error: 'Missing token.' }, 400)

    const { data: row } = await admin
      .from('claim_verifications').select('*').eq('token_hash', await sha256Hex(String(token))).maybeSingle()

    if (!row || row.used_at)                        return json({ error: 'This link is invalid or has already been used.' }, 400)
    if (new Date(row.expires_at) < new Date())      return json({ error: 'This link has expired. Start the claim again to get a new one.' }, 400)
    if (row.user_id !== user.id)                    return json({ error: 'Sign in with the account you used to start this claim.' }, 403)

    // Claim atomically: only succeeds if still unclaimed
    const { data: claimed, error: claimErr } = await admin
      .from('restaurants')
      .update({
        claimed:     true,
        claimed_by:  user.id,
        claimed_at:  new Date().toISOString(),
        claim_email: row.email,
      })
      .eq('id', row.restaurant_id)
      .eq('claimed', false)
      .select('id, name, slug')
      .maybeSingle()

    if (claimErr) throw claimErr
    if (!claimed) return json({ error: 'This listing has already been claimed.' }, 409)

    await admin.from('claim_verifications').update({ used_at: new Date().toISOString() }).eq('id', row.id)

    await admin.from('notifications').insert({
      user_id: user.id,
      type:    'listing_claimed',
      title:   `You claimed ${claimed.name}`,
      body:    'Your dashboard is ready.',
      link:    '/dashboard',
    })

    return json({ ok: true, restaurant: claimed })
  } catch (err) {
    console.error('verify-claim error:', err)
    return json({ error: 'Something went wrong. Please try again.' }, 500)
  }
})
