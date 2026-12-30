import { db } from './db'
import { SYNC_STORES } from './types'

export interface Backup { app: 'svda'; version: 1; exportedAt: string; data: Record<string, unknown[]>; photos?: { id: string; date: string; note?: string; dataUrl: string }[] }

const blobToDataUrl = (b: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = rej; r.readAsDataURL(b) })
const dataUrlToBlob = async (u: string) => (await fetch(u)).blob()

export async function buildBackup(withPhotos: boolean): Promise<Backup> {
  const data: Record<string, unknown[]> = {}
  for (const s of SYNC_STORES) data[s] = await (db as never as Record<string, { toArray: () => Promise<unknown[]> }>)[s].toArray()
  const b: Backup = { app: 'svda', version: 1, exportedAt: new Date().toISOString(), data }
  if (withPhotos) {
    const ph = await db.photos.toArray()
    b.photos = await Promise.all(ph.map(async p => ({ id: p.id, date: p.date, note: p.note, dataUrl: await blobToDataUrl(p.blob) })))
  }
  return b
}

export function validateBackup(x: unknown): x is Backup {
  const b = x as Backup
  return !!b && b.app === 'svda' && b.version === 1 && typeof b.data === 'object' && b.data !== null
}

/** Importa mezclando: por cada registro gana el más nuevo (updatedAt). */
export async function importBackup(b: Backup): Promise<number> {
  let n = 0
  for (const s of SYNC_STORES) {
    const rows = (b.data[s] ?? []) as { id: string; updatedAt: number }[]
    const t = (db as never as Record<string, { get: (id: string) => Promise<{ updatedAt: number } | undefined>; put: (r: unknown) => Promise<unknown> }>)[s]
    for (const r of rows) {
      if (!r || typeof r.id !== 'string') continue
      const local = await t.get(r.id)
      if (!local || local.updatedAt < r.updatedAt) { await t.put({ ...r, updatedAt: r.updatedAt || Date.now() }); n++ }
    }
  }
  for (const p of b.photos ?? []) if (!(await db.photos.get(p.id))) { await db.photos.put({ id: p.id, date: p.date, note: p.note, blob: await dataUrlToBlob(p.dataUrl) }); n++ }
  return n
}

export function downloadJson(b: Backup) {
  if (import.meta.env.VITE_ARTIFACT) { // en la versión web embebida no se permiten descargas: se copia al portapapeles
    navigator.clipboard?.writeText(JSON.stringify(b)).catch(() => {})
    return
  }
  const url = URL.createObjectURL(new Blob([JSON.stringify(b)], { type: 'application/json' }))
  const a = document.createElement('a'); a.href = url; a.download = `svda-respaldo-${b.exportedAt.slice(0, 10)}.json`; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
