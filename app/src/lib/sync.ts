import { db, setSyncHook } from './db'
import { SYNC_STORES } from './types'

// Sync simple, último cambio gana por registro (updatedAt). Las fotos nunca salen del celular.
interface Change { store: string; id: string; updatedAt: number; data: Record<string, unknown> }
export interface SyncResult { ok: boolean; msg: string }

async function creds() {
  const url = ((await db.kv.get('serverUrl'))?.value as string | undefined) ?? ''
  const token = (await db.kv.get('serverToken'))?.value as string | undefined
  return { url: url.replace(/\/$/, ''), token }
}
export async function hasServer() { const c = await creds(); return !!(c.url && c.token) }

let running = false
export async function syncNow(): Promise<SyncResult> {
  if (running) return { ok: true, msg: 'Ya sincronizando' }
  const { url, token } = await creds()
  if (!url || !token) return { ok: false, msg: 'Falta conectar el servidor' }
  if (!navigator.onLine) return { ok: false, msg: 'Sin internet: se sincroniza cuando vuelva' }
  running = true
  try {
    let since = ((await db.kv.get('syncSeq'))?.value as number) ?? 0
    const lastPushed = ((await db.kv.get('lastPushed'))?.value as number) ?? 0
    const changes: Change[] = []
    let maxTs = lastPushed
    for (const s of SYNC_STORES) {
      const rows = await (db as never as Record<string, { where: (k: string) => { above: (n: number) => { toArray: () => Promise<{ id: string; updatedAt: number }[]> } } }>)[s].where('updatedAt').above(lastPushed).toArray()
      for (const r of rows) { changes.push({ store: s, id: r.id, updatedAt: r.updatedAt, data: r as never }); maxTs = Math.max(maxTs, r.updatedAt) }
    }
    // solo hay "updatedAt" índice en esas tablas; los ajustes de servidor no se envían
    const filtered = changes
    let applied = 0
    let toSend = filtered
    for (let page = 0; page < 20; page++) {
    const res = await fetch(`${url}/api/sync`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ since, changes: toSend }) })
    if (res.status === 401) return { ok: false, msg: 'Token incorrecto' }
    if (!res.ok) return { ok: false, msg: `Error del servidor (${res.status})` }
    const j = (await res.json()) as { seq: number; more?: boolean; changes: Change[] }
    toSend = []
    for (const c of j.changes) {
      const t = (db as never as Record<string, { get: (id: string) => Promise<{ updatedAt: number } | undefined>; put: (r: unknown) => Promise<unknown> }>)[c.store]
      if (!t || !(SYNC_STORES as readonly string[]).includes(c.store)) continue
      const local = await t.get(c.id)
      if (!local || local.updatedAt < c.updatedAt) { await t.put(c.data); applied++ }
    }
    since = j.seq
    await db.kv.put({ key: 'syncSeq', value: j.seq })
    if (!j.more) break
    }
    await db.kv.put({ key: 'lastPushed', value: maxTs })
    await db.kv.put({ key: 'lastSyncAt', value: Date.now() })
    return { ok: true, msg: `Sincronizado (${filtered.length} enviados, ${applied} recibidos)` }
  } catch (e) {
    return { ok: false, msg: 'No pude sincronizar: ' + (e instanceof Error ? e.message : 'error') }
  } finally { running = false }
}

let timer: number | undefined
export function initSync() {
  setSyncHook(() => { window.clearTimeout(timer); timer = window.setTimeout(() => { syncNow() }, 2500) })
  window.addEventListener('online', () => syncNow())
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncNow() })
  syncNow()
}
