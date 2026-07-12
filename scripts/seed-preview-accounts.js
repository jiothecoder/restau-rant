/**
 * seed-preview-accounts.js
 *
 * Creates 5 verified RANTER preview accounts for influencer hand-off.
 *
 * Usage:
 *   1. Paste your service role key below (Supabase → Settings → API → service_role)
 *   2. node scripts/seed-preview-accounts.js
 *   3. Delete or blank out the key when done
 */

import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL      = 'https://wtvukmfcawhkdwmnzwyu.supabase.co'
const SERVICE_ROLE_KEY  = 'PASTE_SERVICE_ROLE_KEY_HERE'
const SHARED_PASSWORD   = 'RantMpls26!'   // change if you want, tell influencers this

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

const ACCOUNTS = [
  { email: 'insider@restau-rant.com',      username: 'mpls_insider',       points: 512 },
  { email: 'northeast@restau-rant.com',    username: 'northeast_table',    points: 387 },
  { email: 'northloop@restau-rant.com',    username: 'northloop_eats',     points: 430 },
  { email: 'eatstreet@restau-rant.com',    username: 'eatstreet_local',    points: 298 },
  { email: 'uptown@restau-rant.com',       username: 'uptown_hungry',      points: 341 },
]

async function run() {
  if (SERVICE_ROLE_KEY === 'PASTE_SERVICE_ROLE_KEY_HERE') {
    console.error('❌  Paste your service role key before running.')
    process.exit(1)
  }

  console.log('Creating preview accounts…\n')

  for (const acct of ACCOUNTS) {
    // 1. Create auth user (email pre-confirmed so they can log in immediately)
    const { data, error: authErr } = await supabase.auth.admin.createUser({
      email:            acct.email,
      password:         SHARED_PASSWORD,
      email_confirm:    true,
    })

    if (authErr) {
      console.error(`✗  ${acct.email}: ${authErr.message}`)
      continue
    }

    const userId = data.user.id

    // 2. Stamp the profile (trigger should have created the row already)
    const { error: profErr } = await supabase
      .from('profiles')
      .update({
        username:     acct.username,
        verified:     true,
        points:       acct.points,
        account_type: 'foodie',
      })
      .eq('id', userId)

    if (profErr) {
      console.error(`✗  profile for ${acct.email}: ${profErr.message}`)
    } else {
      console.log(`✓  ${acct.username.padEnd(20)} ${acct.email}`)
    }
  }

  console.log(`\nPassword for all accounts: ${SHARED_PASSWORD}`)
  console.log('Login at: https://restau-rant.com/app')
}

run()
