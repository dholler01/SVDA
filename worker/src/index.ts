import { DEFAULT_NOTIF, applySkips, candidates, localParts, type Kind, type NotifSettings, type PauseRange, type RoutineDay } from './notify'
import { sendEmptyPush } from './vapid'

export interface Env {
  DB: D1Database
  ASSETS: Fetcher
  APP_TOKEN: string          // secreto: clave de acceso
  VAPID_PUBLIC: string       // secreto/variable: clave pública VAPID
  VAPID_PRIVATE_JWK: string  // secreto: clave privada VAPID (JWK en JSON)
  CONTACT: string
  TZ_OFFSET_MIN?: string
  ALLOWED_ORIGINS?: string   // opcional, solo para desarrollo (ej. http://localhost:5173)
}

const STORES = new Set(['foods', 'meals', 'water', 'junk', 'routines', 'workouts', 'body', 'settings'])
const MAX_BODY = 1_500_000
const json = (data: unknown, status = 200, extra: HeadersInit = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra } })

function safeEqual(a: string, b: string) {
  const ea = new TextEncoder().encode(a), eb = new TextEncoder().encode(b)
  let d = ea.length ^ eb.length
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) d |= (ea[i] ?? 0) ^ (eb[i] ?? 0)
  return d === 0
}
function authed(req: Request, env: Env) {
  if (!env.APP_TOKEN || env.APP_TOKEN.length < 16) return false // sin token fuerte configurado, todo cerrado
  const h = req.headers.get('Authorization') ?? ''
  return h.startsWith('Bearer ') && safeEqual(h.slice(7), env.APP_TOKEN)
}
function cors(req: Request, env: Env): HeadersInit {
  const o = req.headers.get('Origin')
  const ok = o && (env.ALLOWED_ORIGINS ?? '').split(',').map(s => s.trim()).filter(Boolean).includes(o)
  return ok ? { 'Access-Control-Allow-Origin': o!, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', Vary: 'Origin' } : {}
}

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url)
    const c = cors(req, env)
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req)
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: c })
    try {
      if (url.pathname === '/api/ping') return json({ ok: true, auth: authed(req, env) }, 200, c)
      if (!authed(req, env)) return json({ error: 'no autorizado' }, 401, c)
      const res = await route(req, url, env, ctx)
      Object.entries(c).forEach(([k, v]) => res.headers.set(k, v as string))
      return res
    } catch (e) {
      console.error('error', e instanceof Error ? e.message : e)
      return json({ error: 'error interno' }, 500, c)
    }
  },
  async scheduled(_e: ScheduledController, env: Env, ctx: ExecutionContext) { ctx.waitUntil(runReminders(env)) },
}

async function route(req: Request, url: URL, env: Env, _ctx: ExecutionContext): Promise<Response> {
  const p = url.pathname
  if (p === '/api/sync' && req.method === 'POST') return sync(req, env)
  if (p === '/api/push/key' && req.method === 'GET') return json({ publicKey: env.VAPID_PUBLIC })
  if (p === '/api/push/subscribe' && req.method === 'POST') {
    const b = (await req.json()) as { subscription?: { endpoint?: string } }
    const ep = b.subscription?.endpoint
    if (!ep || !ep.startsWith('https://') || ep.length > 1000) return json({ error: 'suscripción inválida' }, 400)
    await env.DB.prepare('INSERT OR REPLACE INTO push_subs (endpoint, created_at) VALUES (?, ?)').bind(ep, Date.now()).run()
    return json({ ok: true })
  }
  if (p === '/api/push/unsubscribe' && req.method === 'POST') {
    const b = (await req.json()) as { endpoint?: string }
    if (b.endpoint) await env.DB.prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(b.endpoint).run()
    return json({ ok: true })
  }
  if (p === '/api/notify/pending' && req.method === 'GET') {
    const row = await env.DB.prepare('SELECT title, body, url, kind_k FROM (SELECT title, body, url, kind AS kind_k, sent_at FROM sent_log WHERE sent_at > ? ORDER BY sent_at DESC LIMIT 1)').bind(Date.now() - 30 * 60000).first<{ title: string; body: string; url: string; kind_k: string }>()
    return row ? json({ title: row.title, body: row.body, url: row.url, tag: 'svda-' + row.kind_k }) : json({})
  }
  if (p === '/api/notify/test' && req.method === 'POST') {
    const n = await pushAll(env, { title: 'Prueba', body: 'Si ves esto, las notificaciones funcionan.', url: '/#hoy', kind: 'test' })
    return json({ sent: n })
  }
  if (p.startsWith('/api/off/')) return offProxy(req, url, env)
  return json({ error: 'no existe' }, 404)
}

// ---------- Sync ----------
interface Change { store: string; id: string; updatedAt: number; data: Record<string, unknown> }
async function sync(req: Request, env: Env) {
  const text = await req.text()
  if (text.length > MAX_BODY) return json({ error: 'demasiado grande' }, 413)
  const body = JSON.parse(text) as { since?: number; changes?: Change[] }
  const since = Number(body.since) || 0
  const changes = Array.isArray(body.changes) ? body.changes : []
  const stmts: D1PreparedStatement[] = []
  for (const c of changes) {
    if (!STORES.has(c.store) || typeof c.id !== 'string' || c.id.length > 100 || !Number.isFinite(c.updatedAt)) continue
    const data = JSON.stringify(c.data ?? {})
    if (data.length > 200_000) continue
    stmts.push(env.DB.prepare(
      `INSERT INTO docs (store, id, updated_at, deleted, data, seq) VALUES (?1, ?2, ?3, ?4, ?5, (SELECT COALESCE(MAX(seq), 0) + 1 FROM docs))
       ON CONFLICT(store, id) DO UPDATE SET updated_at = excluded.updated_at, deleted = excluded.deleted, data = excluded.data, seq = excluded.seq
       WHERE excluded.updated_at > docs.updated_at`).bind(c.store, c.id, c.updatedAt, c.data?.deleted ? 1 : 0, data))
  }
  for (let i = 0; i < stmts.length; i += 50) await env.DB.batch(stmts.slice(i, i + 50))
  const LIMIT = 2000
  const rows = await env.DB.prepare('SELECT store, id, updated_at, data, seq FROM docs WHERE seq > ? ORDER BY seq ASC LIMIT ?').bind(since, LIMIT + 1).all<{ store: string; id: string; updated_at: number; data: string; seq: number }>()
  const list = rows.results.slice(0, LIMIT)
  const seq = list.length ? list[list.length - 1].seq : since
  return json({ seq, more: rows.results.length > LIMIT, changes: list.map(r => ({ store: r.store, id: r.id, updatedAt: r.updated_at, data: JSON.parse(r.data) })) })
}

// ---------- Open Food Facts (proxy con User-Agent propio + caché) ----------
let searchStamps: number[] = []
async function offProxy(req: Request, url: URL, env: Env): Promise<Response> {
  const ua = `SVDA/0.1 (app personal de seguimiento; ${env.CONTACT || 'sin contacto'})`
  const fields = 'code,product_name,product_name_es,generic_name,brands,nutriments,serving_size,serving_quantity'
  let target: string
  const m = url.pathname.match(/^\/api\/off\/product\/(\d{8,14})$/)
  if (m) target = `https://world.openfoodfacts.org/api/v2/product/${m[1]}.json?fields=${fields}`
  else if (url.pathname === '/api/off/search') {
    const q = (url.searchParams.get('q') ?? '').trim().slice(0, 80)
    if (q.length < 3) return json({ products: [] })
    const now = Date.now(); searchStamps = searchStamps.filter(t => now - t < 60000)
    if (searchStamps.length >= 8) return json({ error: 'límite de búsquedas, esperá un minuto' }, 429)
    // Search-a-licious: la búsqueda de texto oficial (cgi/search.pl ahora exige cuenta)
    target = `https://search.openfoodfacts.org/search?q=${encodeURIComponent(q)}&page_size=15&fields=code,product_name,brands,nutriments,serving_size,serving_quantity`
    searchStamps.push(now)
  } else return json({ error: 'no existe' }, 404)
  const cache = (caches as unknown as { default: Cache }).default
  const key = new Request(target)
  const hit = await cache.match(key)
  if (hit) return new Response(hit.body, { status: 200, headers: { 'Content-Type': 'application/json' } })
  const r = await fetch(target, { headers: { 'User-Agent': ua, Accept: 'application/json' } })
  if (!r.ok) return json({ error: 'Open Food Facts respondió ' + r.status }, 502)
  const body = await r.text()
  await cache.put(key, new Response(body, { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=604800' } }))
  return new Response(body, { headers: { 'Content-Type': 'application/json' } })
}

// ---------- Recordatorios ----------
async function doc<T>(env: Env, store: string, id: string): Promise<T | null> {
  const r = await env.DB.prepare('SELECT data, deleted FROM docs WHERE store = ? AND id = ?').bind(store, id).first<{ data: string; deleted: number }>()
  if (!r || r.deleted) return null
  return (JSON.parse(r.data) as { value?: T; days?: unknown }).value as T ?? (JSON.parse(r.data) as T)
}

async function pushAll(env: Env, m: { title: string; body: string; url: string; kind: string }): Promise<number> {
  const subs = await env.DB.prepare('SELECT endpoint FROM push_subs').all<{ endpoint: string }>()
  if (!subs.results.length || !env.VAPID_PRIVATE_JWK || !env.VAPID_PUBLIC) return 0
  const jwk = JSON.parse(env.VAPID_PRIVATE_JWK) as JsonWebKey
  const now = Date.now()
  const { date } = localParts(now, Number(env.TZ_OFFSET_MIN ?? -240))
  if (m.kind !== 'test') await env.DB.prepare('INSERT OR REPLACE INTO sent_log (day, kind, sent_at, title, body, url) VALUES (?, ?, ?, ?, ?, ?)').bind(date, m.kind, now, m.title, m.body, m.url).run()
  else await env.DB.prepare('INSERT OR REPLACE INTO sent_log (day, kind, sent_at, title, body, url) VALUES (?, ?, ?, ?, ?, ?)').bind(date, 'test', now, m.title, m.body, m.url).run()
  let ok = 0
  for (const s of subs.results) {
    let st = 0
    try { st = await sendEmptyPush(s.endpoint, jwk, env.VAPID_PUBLIC, env.CONTACT.startsWith('mailto:') || env.CONTACT.startsWith('https:') ? env.CONTACT : `mailto:${env.CONTACT}`) } catch { /* sin red hacia ese servicio push: seguir con el resto */ }
    if (st === 404 || st === 410) await env.DB.prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(s.endpoint).run()
    else if (st >= 200 && st < 300) ok++
  }
  return ok
}

export async function runReminders(env: Env, nowMs = Date.now()) {
  const tz = Number(env.TZ_OFFSET_MIN ?? -240)
  const subs = await env.DB.prepare('SELECT COUNT(*) AS n FROM push_subs').first<{ n: number }>()
  if (!subs?.n) return
  const { date } = localParts(nowMs, tz)
  const sent = await env.DB.prepare("SELECT kind FROM sent_log WHERE day = ? AND kind != 'test'").bind(date).all<{ kind: Kind }>()
  const settings = { ...DEFAULT_NOTIF, ...((await doc<NotifSettings>(env, 'settings', 'notif')) ?? {}) }
  const pauses = (await doc<PauseRange[]>(env, 'settings', 'pauseRanges')) ?? []
  const routine = await env.DB.prepare("SELECT data FROM docs WHERE store='routines' AND id='main' AND deleted=0").first<{ data: string }>()
  const routineDays = routine ? ((JSON.parse(routine.data) as { days?: RoutineDay[] }).days ?? []) : []
  let msgs = candidates({ nowMs, tzOffsetMin: tz, settings, pauses, routineDays, sentToday: sent.results.map(r => r.kind) })
  if (!msgs.length) return
  const q = async (sql: string) => (await env.DB.prepare(sql).bind(date).first<{ v: number | null }>())?.v ?? 0
  const goal = (await doc<number>(env, 'settings', 'waterGoal')) ?? 2000
  msgs = applySkips(msgs, {
    workoutDone: (await q("SELECT COUNT(*) AS v FROM docs WHERE store='workouts' AND deleted=0 AND json_extract(data,'$.date') = ? AND json_extract(data,'$.endedAt') IS NOT NULL")) > 0,
    waterReached: (await q("SELECT SUM(json_extract(data,'$.ml')) AS v FROM docs WHERE store='water' AND deleted=0 AND json_extract(data,'$.date') = ?")) >= goal,
    mealsToday: await q("SELECT COUNT(*) AS v FROM docs WHERE store='meals' AND deleted=0 AND json_extract(data,'$.date') = ?"),
  })
  for (const m of msgs) await pushAll(env, m)
}
