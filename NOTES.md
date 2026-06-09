# Restau-RANT — Launch Checklist

Everything that must happen before (and after) flipping the domain to production.

---

## 1. Supabase — Auth Settings

In the Supabase dashboard → **Authentication → URL Configuration**:

- **Site URL** → `https://restau-rant.com`
- **Redirect URLs** — add all of:
  - `https://restau-rant.com/auth/callback`
  - `https://restau-rant.com/auth/reset`
  - `https://www.restau-rant.com/auth/callback`
  - `https://www.restau-rant.com/auth/reset`
  - Keep the Vercel preview URL (`https://*.vercel.app/**`) for staging

---

## 2. Supabase — SMTP (Zoho Mail)

Already configured. Settings for reference:
- Host: `smtppro.zoho.com`, Port: `465`, SSL: enabled
- From: `hello@restau-rant.com`
- Credentials: Zoho app password (not your account password)

Email templates to customise (Auth → Email Templates):
- **Confirm signup** — update the button URL/text to match branding
- **Reset password** — update to use the `/auth/reset` redirect URL
- **Magic link** — update if you add magic-link sign-in later

---

## 3. Vercel — Environment Variables

In Vercel → Project → **Settings → Environment Variables**:

| Variable | Value |
|---|---|
| `VITE_SUPABASE_URL` | your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | your Supabase anon key |
| `VITE_APP_URL` | `https://restau-rant.com` |

After changing env vars, trigger a new deployment (or redeploy the latest).

---

## 4. Vercel — Custom Domain

In Vercel → Project → **Settings → Domains**:
1. Add `restau-rant.com`
2. Add `www.restau-rant.com`
3. Set `restau-rant.com` as the primary (www redirects to apex, or vice versa — your call)

Vercel will show you the DNS records to add. Use the values below.

---

## 5. Squarespace DNS

In Squarespace → **Domains → DNS Settings** for `restau-rant.com`:

### Domain → Vercel
| Type | Host | Value |
|---|---|---|
| A | `@` | `76.76.21.21` |
| CNAME | `www` | `cname.vercel-dns.com` |

### Email (Zoho) — SPF / DKIM
These are required for Supabase auth emails to land in inboxes (not spam).

Add whatever Zoho provided when you set up the domain. Typical records:
| Type | Host | Value |
|---|---|---|
| TXT | `@` | `v=spf1 include:zoho.com ~all` |
| TXT | `zmail._domainkey` | *(the DKIM value from Zoho)* |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:hello@restau-rant.com` |

> DNS changes can take up to 24 hours to fully propagate, but usually < 30 min.

---

## 6. Supabase — Database (one-time SQL)

Run the following in **SQL Editor → New Query** if you haven't already:

```sql
-- If you ran schema.sql in full, this is already applied.
-- Otherwise run just this function:
select increment_points('some-user-uuid', 0); -- smoke test it exists
```

The `increment_points` RPC is defined in `supabase/schema.sql`. If the function doesn't exist yet, run the RPC block from that file.

---

## 7. Post-launch smoke test checklist

After DNS has propagated and the domain is live:

- [ ] `https://restau-rant.com` loads the coming-soon page
- [ ] Sign up creates a new user in Supabase Auth + `profiles` row
- [ ] Confirmation email arrives from `hello@restau-rant.com` (check spam)
- [ ] Magic link / email confirm redirects to `/auth/callback` correctly
- [ ] "Forgot password" flow: email arrives, link opens `/auth/reset`, password saves
- [ ] Log in with new account reaches `/app`
- [ ] Search finds a restaurant (test with one seeded row)
- [ ] Restaurant page loads, Write Rant modal opens and saves to DB
- [ ] Helpful vote toggles without errors in console
- [ ] Profile page shows username, edit saves
- [ ] Business account: Dashboard tab loads, Listing Info saves to DB
- [ ] Claim flow completes and sets `claimed_by` on the restaurant row
- [ ] Sign out lands back on `/`

---

## 8. Optional / nice-to-have before launch

- [ ] Seed a handful of real Minneapolis restaurants with photos
- [ ] Branded HTML email templates (Supabase Auth → Email Templates)
- [ ] SMS verification for RANTER badge (Twilio or similar — not wired yet)
- [ ] `og:image` + `og:description` meta tags on RestaurantPage for social sharing
- [ ] Favicon / PWA manifest update with final branding
