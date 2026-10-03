// Shared helpers for the claim-verification edge functions.

export const CORS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  })
}

export async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

export function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('')
}

const TWO_PART_SUFFIXES = new Set(['co.uk', 'org.uk', 'com.au', 'co.nz', 'co.jp', 'com.br', 'co.in'])

// "https://www.Kin-and-Fire.com/menu" -> "kin-and-fire.com"
export function siteHost(website: string): string {
  return website
    .toLowerCase()
    .trim()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .split(':')[0]
}

// Registrable domain: "order.kinandfire.com" -> "kinandfire.com", "x.co.uk" stays "x.co.uk"
export function rootDomain(website: string): string {
  const labels = siteHost(website).split('.')
  const lastTwo = labels.slice(-2).join('.')
  const take = TWO_PART_SUFFIXES.has(lastTwo) ? 3 : 2
  return labels.slice(-take).join('.')
}

// The email's domain must be the restaurant's domain or a subdomain of it.
export function emailMatchesWebsite(email: string, website: string): boolean {
  const at = email.lastIndexOf('@')
  if (at < 1) return false
  const emailHost = email.slice(at + 1).toLowerCase().trim()
  const root = rootDomain(website)
  if (!root.includes('.') || TWO_PART_SUFFIXES.has(root)) return false
  return emailHost === root || emailHost.endsWith('.' + root)
}
