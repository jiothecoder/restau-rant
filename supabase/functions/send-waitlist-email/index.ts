import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'

// ── CORS ──────────────────────────────────────────────────────────────────────

const CORS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// ── Email templates ───────────────────────────────────────────────────────────

const WORDMARK = `
  <table cellpadding="0" cellspacing="0" border="0" style="margin-bottom:32px;">
    <tr>
      <td style="font-family:'Syne',Arial,sans-serif;font-size:22px;font-weight:900;
                 letter-spacing:-0.02em;color:#f0f0f0;">
        Restau<span style="color:#e8ff47;">-</span>RANT
      </td>
    </tr>
  </table>
`

function wrapper(body: string): string {
  return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN"
  "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Restau-RANT</title>
  <link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;900&family=Inter:wght@400;700&display=swap" rel="stylesheet" type="text/css" />
  <style type="text/css">
    body { margin:0; padding:0; background-color:#0e0e0e; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
    table { border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt; }
    img { border:0; height:auto; line-height:100%; outline:none; text-decoration:none; }
    a { color:#e8ff47; text-decoration:none; }
    .btn:hover { opacity:0.9 !important; }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#0e0e0e;">
  <!-- Outer wrapper -->
  <table width="100%" cellpadding="0" cellspacing="0" border="0"
         style="background-color:#0e0e0e;">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <!-- Email card -->
        <table width="100%" cellpadding="0" cellspacing="0" border="0"
               style="max-width:560px;background-color:#1a1a1a;
                      border:1px solid #2e2e2e;border-radius:16px;overflow:hidden;">
          <!-- Header strip -->
          <tr>
            <td style="background-color:#0e0e0e;padding:28px 36px 24px;">
              ${WORDMARK}
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:36px 36px 0;">
              ${body}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:32px 36px 36px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td style="border-top:1px solid #2e2e2e;padding-top:24px;
                             font-family:'Inter',Arial,sans-serif;font-size:12px;
                             color:#9a9a9a;line-height:1.6;">
                    You're receiving this because you joined the Restau-RANT waitlist.
                    Minneapolis, MN ·
                    <a href="https://restau-rant.com" style="color:#9a9a9a;">restau-rant.com</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

function foodieTemplate(): string {
  const body = `
    <!-- Eyebrow -->
    <p style="margin:0 0 12px;font-family:'Inter',Arial,sans-serif;font-size:11px;
              font-weight:700;letter-spacing:0.1em;text-transform:uppercase;
              color:#9a9a9a;">
      You're on the list
    </p>

    <!-- Headline -->
    <h1 style="margin:0 0 16px;font-family:'Syne',Arial,sans-serif;font-size:36px;
               font-weight:900;letter-spacing:-0.03em;color:#f0f0f0;line-height:1.1;">
      Your rant<br/>starts here.
    </h1>

    <!-- Subtext -->
    <p style="margin:0 0 28px;font-family:'Inter',Arial,sans-serif;font-size:16px;
              color:#9a9a9a;line-height:1.65;">
      We're building the no-nonsense review app for Minneapolis diners. No gaming the algorithm, no paid placements — just honest takes from people who actually eat out.
    </p>

    <!-- What's coming -->
    <table cellpadding="0" cellspacing="0" border="0" width="100%"
           style="background-color:#242424;border-radius:12px;margin-bottom:28px;">
      <tr>
        <td style="padding:24px 24px 8px;">
          <p style="margin:0 0 16px;font-family:'Inter',Arial,sans-serif;font-size:11px;
                    font-weight:700;letter-spacing:0.1em;text-transform:uppercase;
                    color:#9a9a9a;">What to expect</p>
        </td>
      </tr>
      <tr>
        <td style="padding:0 24px 8px;">
          <table cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="padding-bottom:12px;vertical-align:top;padding-right:12px;
                         font-size:18px;line-height:1;">🔥</td>
              <td style="padding-bottom:12px;">
                <p style="margin:0;font-family:'Inter',Arial,sans-serif;font-size:14px;
                          color:#f0f0f0;font-weight:700;line-height:1.4;">Write real rants</p>
                <p style="margin:2px 0 0;font-family:'Inter',Arial,sans-serif;font-size:13px;
                          color:#9a9a9a;line-height:1.5;">Star ratings, photos, and the full breakdown — food, service, ambiance, value.</p>
              </td>
            </tr>
            <tr>
              <td style="padding-bottom:12px;vertical-align:top;padding-right:12px;
                         font-size:18px;line-height:1;">✓</td>
              <td style="padding-bottom:12px;">
                <p style="margin:0;font-family:'Inter',Arial,sans-serif;font-size:14px;
                          color:#f0f0f0;font-weight:700;line-height:1.4;">Get RANTER status</p>
                <p style="margin:2px 0 0;font-family:'Inter',Arial,sans-serif;font-size:13px;
                          color:#9a9a9a;line-height:1.5;">Verify your account, earn points, and build a profile other diners actually trust.</p>
              </td>
            </tr>
            <tr>
              <td style="padding-bottom:20px;vertical-align:top;padding-right:12px;
                         font-size:18px;line-height:1;">📍</td>
              <td style="padding-bottom:20px;">
                <p style="margin:0;font-family:'Inter',Arial,sans-serif;font-size:14px;
                          color:#f0f0f0;font-weight:700;line-height:1.4;">Minneapolis first</p>
                <p style="margin:2px 0 0;font-family:'Inter',Arial,sans-serif;font-size:13px;
                          color:#9a9a9a;line-height:1.5;">We're starting local, doing it right, then expanding from there.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- CTA -->
    <table cellpadding="0" cellspacing="0" border="0" style="margin-bottom:36px;">
      <tr>
        <td style="border-radius:999px;background-color:#e8ff47;">
          <a href="https://restau-rant.com" class="btn"
             style="display:inline-block;padding:14px 32px;font-family:'Inter',Arial,sans-serif;
                    font-size:15px;font-weight:700;color:#0e0e0e;text-decoration:none;
                    letter-spacing:-0.01em;">
            Visit Restau-RANT →
          </a>
        </td>
      </tr>
    </table>
  `
  return wrapper(body)
}

function restaurantTemplate(): string {
  const body = `
    <!-- Eyebrow -->
    <p style="margin:0 0 12px;font-family:'Inter',Arial,sans-serif;font-size:11px;
              font-weight:700;letter-spacing:0.1em;text-transform:uppercase;
              color:#9a9a9a;">
      You're on the list
    </p>

    <!-- Headline -->
    <h1 style="margin:0 0 16px;font-family:'Syne',Arial,sans-serif;font-size:36px;
               font-weight:900;letter-spacing:-0.03em;color:#f0f0f0;line-height:1.1;">
      Your restaurant<br/>belongs here.
    </h1>

    <!-- Subtext -->
    <p style="margin:0 0 28px;font-family:'Inter',Arial,sans-serif;font-size:16px;
              color:#9a9a9a;line-height:1.65;">
      Restau-RANT is where Minneapolis diners come to be honest. We're giving restaurants the tools to own their presence, respond to reviews, and show the city what makes their spot worth the rant.
    </p>

    <!-- What's coming -->
    <table cellpadding="0" cellspacing="0" border="0" width="100%"
           style="background-color:#242424;border-radius:12px;margin-bottom:28px;">
      <tr>
        <td style="padding:24px 24px 8px;">
          <p style="margin:0 0 16px;font-family:'Inter',Arial,sans-serif;font-size:11px;
                    font-weight:700;letter-spacing:0.1em;text-transform:uppercase;
                    color:#9a9a9a;">What you get</p>
        </td>
      </tr>
      <tr>
        <td style="padding:0 24px 8px;">
          <table cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="padding-bottom:12px;vertical-align:top;padding-right:12px;
                         font-size:18px;line-height:1;">🏷️</td>
              <td style="padding-bottom:12px;">
                <p style="margin:0;font-family:'Inter',Arial,sans-serif;font-size:14px;
                          color:#f0f0f0;font-weight:700;line-height:1.4;">Claim your listing</p>
                <p style="margin:2px 0 0;font-family:'Inter',Arial,sans-serif;font-size:13px;
                          color:#9a9a9a;line-height:1.5;">Free to claim. Add your story, photos, and hours so diners know what to expect.</p>
              </td>
            </tr>
            <tr>
              <td style="padding-bottom:12px;vertical-align:top;padding-right:12px;
                         font-size:18px;line-height:1;">💬</td>
              <td style="padding-bottom:12px;">
                <p style="margin:0;font-family:'Inter',Arial,sans-serif;font-size:14px;
                          color:#f0f0f0;font-weight:700;line-height:1.4;">Respond to rants</p>
                <p style="margin:2px 0 0;font-family:'Inter',Arial,sans-serif;font-size:13px;
                          color:#9a9a9a;line-height:1.5;">Reply to reviews directly. Show customers you're listening — good rants and bad ones.</p>
              </td>
            </tr>
            <tr>
              <td style="padding-bottom:20px;vertical-align:top;padding-right:12px;
                         font-size:18px;line-height:1;">📊</td>
              <td style="padding-bottom:20px;">
                <p style="margin:0;font-family:'Inter',Arial,sans-serif;font-size:14px;
                          color:#f0f0f0;font-weight:700;line-height:1.4;">Your own dashboard</p>
                <p style="margin:2px 0 0;font-family:'Inter',Arial,sans-serif;font-size:13px;
                          color:#9a9a9a;line-height:1.5;">Track ratings, manage your listing info, and see how diners are finding you.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- CTA -->
    <table cellpadding="0" cellspacing="0" border="0" style="margin-bottom:36px;">
      <tr>
        <td style="border-radius:999px;background-color:#e8ff47;">
          <a href="https://restau-rant.com" class="btn"
             style="display:inline-block;padding:14px 32px;font-family:'Inter',Arial,sans-serif;
                    font-size:15px;font-weight:700;color:#0e0e0e;text-decoration:none;
                    letter-spacing:-0.01em;">
            Visit Restau-RANT →
          </a>
        </td>
      </tr>
    </table>
  `
  return wrapper(body)
}

// ── Handler ───────────────────────────────────────────────────────────────────

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS })
  }

  try {
    const { email, type } = await req.json()

    if (!email || !type) {
      return new Response(JSON.stringify({ error: 'Missing email or type' }), {
        status: 400,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      })
    }

    const apiKey = Deno.env.get('RESEND_API_KEY')
    if (!apiKey) {
      console.error('RESEND_API_KEY secret is not set')
      return new Response(JSON.stringify({ error: 'Email service not configured' }), {
        status: 500,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      })
    }

    const html    = type === 'restaurant' ? restaurantTemplate() : foodieTemplate()
    const subject = type === 'restaurant'
      ? "Your restaurant belongs on Restau-RANT 🔥"
      : "You made the Restau-RANT waitlist 🔥"

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type':  'application/json',
      },
      body: JSON.stringify({
        from:    'Restau-RANT <hello@restau-rant.com>',
        to:      [email],
        subject,
        html,
      }),
    })

    const data = await res.json()

    if (!res.ok) {
      console.error('Resend error:', data)
      return new Response(JSON.stringify({ error: data }), {
        status: res.status,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ ok: true, id: data.id }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('send-waitlist-email error:', err)
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...CORS, 'Content-Type': 'application/json' },
    })
  }
})
