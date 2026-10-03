import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// ── helpers (inlined so this file can be pasted into the Supabase dashboard) ──
// Shared helpers for the claim-verification edge functions.

const CORS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  })
}

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('')
}

const TWO_PART_SUFFIXES = new Set(['co.uk', 'org.uk', 'com.au', 'co.nz', 'co.jp', 'com.br', 'co.in'])

// "https://www.Kin-and-Fire.com/menu" -> "kin-and-fire.com"
function siteHost(website: string): string {
  return website
    .toLowerCase()
    .trim()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .split(':')[0]
}

// Registrable domain: "order.kinandfire.com" -> "kinandfire.com", "x.co.uk" stays "x.co.uk"
function rootDomain(website: string): string {
  const labels = siteHost(website).split('.')
  const lastTwo = labels.slice(-2).join('.')
  const take = TWO_PART_SUFFIXES.has(lastTwo) ? 3 : 2
  return labels.slice(-take).join('.')
}

// The email's domain must be the restaurant's domain or a subdomain of it.
function emailMatchesWebsite(email: string, website: string): boolean {
  const at = email.lastIndexOf('@')
  if (at < 1) return false
  const emailHost = email.slice(at + 1).toLowerCase().trim()
  const root = rootDomain(website)
  if (!root.includes('.') || TWO_PART_SUFFIXES.has(root)) return false
  return emailHost === root || emailHost.endsWith('.' + root)
}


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
