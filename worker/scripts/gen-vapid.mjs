// Genera las claves VAPID. Uso:  npm run vapid
// Imprime los comandos para guardarlas como SECRETOS de Cloudflare (nunca en el código ni en GitHub).
import { webcrypto as c } from 'node:crypto'
const b64u = b => Buffer.from(b).toString('base64url')
const kp = await c.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])
const pub = new Uint8Array(await c.subtle.exportKey('raw', kp.publicKey))
const jwk = await c.subtle.exportKey('jwk', kp.privateKey)
console.log('\nClave pública (VAPID_PUBLIC):\n' + b64u(pub))
console.log('\nClave privada (VAPID_PRIVATE_JWK):\n' + JSON.stringify(jwk))
console.log('\nGuardalas así (te va a pedir pegar el valor):\n  npx wrangler secret put VAPID_PUBLIC\n  npx wrangler secret put VAPID_PRIVATE_JWK\n')
