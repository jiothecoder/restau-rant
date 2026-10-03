import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import nodemailer from 'npm:nodemailer@6'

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
const APP_URL              = Deno.env.get('APP_URL') ?? 'https://restau-rant.com'

const TOKEN_TTL_HOURS = 24
const MAX_REQUESTS_PER_HOUR = 5

function emailHtml(restaurantName: string, link: string) {
  return `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#0e0e0e;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0e0e0e;"><tr><td align="center" style="padding:40px 16px;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#1a1a1a;border:1px solid #2e2e2e;border-radius:16px;">
      <tr><td style="padding:28px 36px 8px;font-family:Arial,sans-serif;font-size:22px;font-weight:900;color:#f0f0f0;">
        Restau<span style="color:#e8ff47;">-</span>RANT</td></tr>
      <tr><td style="padding:24px 36px 0;font-family:Arial,sans-serif;color:#f0f0f0;">
        <h1 style="margin:0 0 16px;font-size:24px;line-height:1.2;">Confirm you manage ${restaurantName}</h1>
        <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#cfcfcf;">
          Click below while signed in to Restau-RANT to finish claiming your listing.
          This link expires in ${TOKEN_TTL_HOURS} hours.</p>
        <p style="margin:0 0 32px;"><a href="${link}" style="display:inline-block;padding:14px 32px;background:#e8ff47;color:#0e0e0e;font-weight:700;font-size:15px;border-radius:999px;text-decoration:none;">Verify &amp; claim →</a></p>
        <p style="margin:0 0 36px;font-size:12px;line-height:1.6;color:#9a9a9a;">
          If you didn't request this, you can ignore this email — nothing will change.</p>
      </td></tr>
    </table></td></tr></table></body></html>`
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return json({ error: 'Unauthorized' }, 401)

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)
    const { data: { user }, error: userErr } = await admin.auth.getUser(authHeader.replace('Bearer ', ''))
    if (userErr || !user) return json({ error: 'Unauthorized' }, 401)

    const { restaurantId, email } = await req.json()
    if (!restaurantId || !email) return json({ error: 'Missing restaurant or email.' }, 400)
    const cleanEmail = String(email).trim().toLowerCase()

    // Must be a business account
    const { data: profile } = await admin.from('profiles').select('account_type').eq('id', user.id).single()
    if (profile?.account_type !== 'business') {
      return json({ error: 'You need a restaurant (business) account to claim a listing.' }, 403)
    }

    // Restaurant must exist, be unclaimed, and have a website to match against
    const { data: restaurant } = await admin
      .from('restaurants').select('id, name, website, claimed').eq('id', restaurantId).single()
    if (!restaurant) return json({ error: 'Restaurant not found.' }, 404)
    if (restaurant.claimed) return json({ error: 'This listing has already been claimed.' }, 409)
    if (!restaurant.website) {
      return json({
        error: "We don't have a website on file for this listing, so we can't verify by email. " +
               'Email hello@restau-rant.com and we will verify you manually.',
        code: 'manual_review',
      }, 422)
    }
    if (!emailMatchesWebsite(cleanEmail, restaurant.website)) {
      return json({ error: `That email doesn't match ${restaurant.website}. Use an address at your restaurant's own domain.` }, 422)
    }

    // Rate limit
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString()
    const { count } = await admin
      .from('claim_verifications').select('id', { count: 'exact', head: true })
      .eq('user_id', user.id).gte('created_at', since)
    if ((count ?? 0) >= MAX_REQUESTS_PER_HOUR) {
      return json({ error: 'Too many attempts. Please try again in an hour.' }, 429)
    }

    const token = randomToken()
    const { error: insErr } = await admin.from('claim_verifications').insert({
      restaurant_id: restaurant.id,
      user_id:       user.id,
      email:         cleanEmail,
      token_hash:    await sha256Hex(token),
      expires_at:    new Date(Date.now() + TOKEN_TTL_HOURS * 3600 * 1000).toISOString(),
    })
    if (insErr) throw insErr

    const link = `${APP_URL}/claim-verify?token=${token}`
    const transporter = nodemailer.createTransport({
      host: Deno.env.get('ZOHO_SMTP_HOST') ?? 'smtppro.zoho.com',
      port: 465,
      secure: true,
      auth: { user: Deno.env.get('ZOHO_SMTP_USER'), pass: Deno.env.get('ZOHO_SMTP_PASS') },
    })
    await transporter.sendMail({
      from:    '"Restau-RANT" <hello@restau-rant.com>',
      to:      cleanEmail,
      subject: `Confirm you manage ${restaurant.name} on Restau-RANT`,
      html:    emailHtml(restaurant.name, link),
    })

    return json({ ok: true })
  } catch (err) {
    console.error('send-claim-verification error:', err)
    return json({ error: 'Something went wrong. Please try again.' }, 500)
  }
})
