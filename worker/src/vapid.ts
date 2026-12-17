// VAPID (RFC 8292) con WebCrypto. Push sin payload: no hace falta cifrar nada.
const enc = new TextEncoder()
export const b64u = (buf: ArrayBuffer | Uint8Array) => {
  const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf)
  let s = ''; u.forEach(b => (s += String.fromCharCode(b)))
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
export const fromB64u = (s: string) => { const p = '='.repeat((4 - (s.length % 4)) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)) }

export async function signJwt(privateJwk: JsonWebKey, aud: string, subject: string, nowSec = Math.floor(Date.now() / 1000)) {
  const key = await crypto.subtle.importKey('jwk', privateJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  const head = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })))
  const body = b64u(enc.encode(JSON.stringify({ aud, exp: nowSec + 12 * 3600, sub: subject })))
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(`${head}.${body}`))
  return `${head}.${body}.${b64u(sig)}`
}

export async function vapidHeaders(endpoint: string, privateJwk: JsonWebKey, publicKeyB64u: string, subject: string) {
  const aud = new URL(endpoint).origin
  const jwt = await signJwt(privateJwk, aud, subject)
  return { Authorization: `vapid t=${jwt}, k=${publicKeyB64u}`, TTL: '3600', Urgency: 'normal', 'Content-Length': '0' }
}

export async function sendEmptyPush(endpoint: string, privateJwk: JsonWebKey, publicKey: string, subject: string): Promise<number> {
  const r = await fetch(endpoint, { method: 'POST', headers: await vapidHeaders(endpoint, privateJwk, publicKey, subject) })
  return r.status
}
