import { db } from './db'
import type { Food } from './types'
import { uid } from './dates'

// Open Food Facts: respetar límites (100 lecturas/min, 10 búsquedas/min). Búsqueda solo al tocar "Buscar".
// El navegador no puede fijar User-Agent, así que si hay servidor propio las consultas pasan por él (que sí lo fija).
export const OFF_ATTRIBUTION = 'Datos de Open Food Facts (ODbL). Pueden ser incompletos.'
const TTL = 1000 * 60 * 60 * 24 * 30
const searchTimes: number[] = []

export interface OffProduct { barcode: string; name: string; brand?: string; per100: { protein: number; kcal?: number }; serving?: string; servingG?: number }

async function base() {
  const server = ((await db.kv.get('serverUrl'))?.value as string | undefined) ?? ''
  return server ? `${server.replace(/\/$/, '')}/api/off` : ''
}
async function authHeaders(): Promise<Record<string, string>> {
  const t = (await db.kv.get('serverToken'))?.value as string | undefined
  return t ? { Authorization: `Bearer ${t}` } : {}
}

const brandOf = (b: unknown): string | undefined => {
  const first = Array.isArray(b) ? String(b[0] ?? '') : typeof b === 'string' ? b.split(',')[0] : ''
  return first.replace(/^[a-z]{2}:/i, '').trim() || undefined
}

export function normalize(p: Record<string, any>): OffProduct | null { // eslint-disable-line @typescript-eslint/no-explicit-any
  const n = p.nutriments ?? {}
  const prot = n.proteins_100g
  const name = p.product_name_es || p.product_name || p.generic_name
  if (!name) return null
  const kcal = n['energy-kcal_100g']
  return {
    barcode: String(p.code ?? p._id ?? ''), name: String(name), brand: brandOf(p.brands),
    per100: { protein: typeof prot === 'number' ? prot : parseFloat(prot) || 0, kcal: typeof kcal === 'number' ? kcal : undefined },
    serving: p.serving_size, servingG: typeof p.serving_quantity === 'number' ? p.serving_quantity : parseFloat(p.serving_quantity) || undefined,
  }
}

async function cached<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const hit = await db.offCache.get(key)
  if (hit && Date.now() - hit.ts < TTL) return hit.data as T
  try {
    const data = await fetcher()
    await db.offCache.put({ key, data, ts: Date.now() })
    return data
  } catch (e) {
    if (hit) return hit.data as T // sin internet: devolver lo viejo
    throw e
  }
}

export async function byBarcode(code: string): Promise<OffProduct | null> {
  const clean = code.replace(/\D/g, '')
  if (clean.length < 8) return null
  return cached('bc:' + clean, async () => {
    const b = await base()
    const url = b ? `${b}/product/${clean}` : `https://world.openfoodfacts.org/api/v2/product/${clean}.json?fields=code,product_name,product_name_es,generic_name,brands,nutriments,serving_size,serving_quantity`
    const r = await fetch(url, { headers: b ? await authHeaders() : {} })
    if (!r.ok) throw new Error('OFF ' + r.status)
    const j = await r.json()
    return j.status === 0 || !j.product ? null : normalize({ ...j.product, code: clean })
  })
}

export async function search(q: string): Promise<OffProduct[]> {
  const term = q.trim().toLowerCase()
  if (term.length < 3) return []
  const now = Date.now()
  while (searchTimes.length && now - searchTimes[0] > 60000) searchTimes.shift()
  const hit = await db.offCache.get('q:' + term)
  if (hit && now - hit.ts < TTL) return hit.data as OffProduct[]
  if (searchTimes.length >= 8) throw new Error('Esperá un momento antes de buscar de nuevo (límite de Open Food Facts).')
  searchTimes.push(now)
  return cached('q:' + term, async () => {
    const b = await base()
    // La búsqueda vieja (cgi/search.pl) hoy pide cuenta; se usa Search-a-licious, la API de búsqueda oficial.
    const url = b ? `${b}/search?q=${encodeURIComponent(term)}` : `https://search.openfoodfacts.org/search?q=${encodeURIComponent(term)}&page_size=15&fields=code,product_name,brands,nutriments,serving_size,serving_quantity`
    const r = await fetch(url, { headers: b ? await authHeaders() : {} })
    if (!r.ok) throw new Error('OFF ' + r.status)
    const j = await r.json()
    return ((j.hits ?? j.products ?? []) as Record<string, any>[]).map(normalize).filter(Boolean) as OffProduct[] // eslint-disable-line @typescript-eslint/no-explicit-any
  })
}

export const offToFood = (p: OffProduct, grams: number): Food => ({
  id: uid(), name: p.brand ? `${p.name} (${p.brand})` : p.name, protein: Math.round(p.per100.protein * grams) / 100, kcal: p.per100.kcal ? Math.round(p.per100.kcal * grams / 100) : undefined,
  unit: `${grams} g`, favorite: 0, source: 'off', barcode: p.barcode, per100: p.per100, updatedAt: Date.now(),
})
