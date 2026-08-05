import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { crypto } from 'https://deno.land/std@0.168.0/crypto/mod.ts'

const STRIPE_WEBHOOK_SECRET = Deno.env.get('STRIPE_WEBHOOK_SECRET')!
const SUPABASE_URL          = Deno.env.get('SUPABASE_URL')!
const SUPABASE_SERVICE_KEY  = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

// ── Stripe signature verification ─────────────────────────────────────────────

async function verifyStripeSignature(payload: string, header: string, secret: string): Promise<boolean> {
  const parts     = Object.fromEntries(header.split(',').map(p => p.split('=')))
  const timestamp = parts['t']
  const signature = parts['v1']
  if (!timestamp || !signature) return false

  const signed  = `${timestamp}.${payload}`
  const key     = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const mac     = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signed))
  const hex     = Array.from(new Uint8Array(mac)).map(b => b.toString(16).padStart(2, '0')).join('')
  return hex === signature
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getUserId(obj: Record<string, unknown>): string | null {
  return (obj?.metadata as Record<string, string>)?.supabase_user_id ?? null
}

// ── Handler ───────────────────────────────────────────────────────────────────

serve(async (req) => {
  const payload   = await req.text()
  const sigHeader = req.headers.get('stripe-signature') ?? ''

  const valid = await verifyStripeSignature(payload, sigHeader, STRIPE_WEBHOOK_SECRET)
  if (!valid) return new Response('Invalid signature', { status: 400 })

  const event = JSON.parse(payload)
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

  try {
    switch (event.type) {

      case 'checkout.session.completed': {
        const session      = event.data.object
        const customerId   = session.customer
        const subscriptionId = session.subscription
        const userId       = getUserId(session) ?? await getUserByCustomer(customerId, supabase)
        if (!userId) break

        await supabase.from('profiles').update({
          pro:                    true,
          stripe_customer_id:     customerId,
          stripe_subscription_id: subscriptionId,
        }).eq('id', userId)
        break
      }

      case 'customer.subscription.deleted': {
        const sub    = event.data.object
        const userId = getUserId(sub) ?? await getUserByCustomer(sub.customer, supabase)
        if (!userId) break

        await supabase.from('profiles').update({
          pro:                    false,
          stripe_subscription_id: null,
        }).eq('id', userId)
        break
      }

      case 'customer.subscription.updated': {
        const sub    = event.data.object
        const active = ['active', 'trialing'].includes(sub.status)
        const userId = getUserId(sub) ?? await getUserByCustomer(sub.customer, supabase)
        if (!userId) break

        await supabase.from('profiles').update({ pro: active }).eq('id', userId)
        break
      }

      case 'invoice.payment_failed': {
        // Optional: could email the owner — for now just let subscription.updated handle it
        break
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('Webhook error:', err)
    return new Response('Webhook handler error', { status: 500 })
  }
})

async function getUserByCustomer(customerId: string, supabase: ReturnType<typeof createClient>): Promise<string | null> {
  const { data } = await supabase
    .from('profiles')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single()
  return data?.id ?? null
}
