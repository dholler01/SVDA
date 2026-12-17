import { db, put, remove, setSetting } from './db'
import { addDays, dateKey, uid } from './dates'
import type { Food, Meal, Slot } from './types'
import type { PauseRange } from './logic'
import { SEED_FOODS } from '../data/defaults'

export function defaultSlot(h = new Date().getHours()): Slot {
  if (h < 10) return 'desayuno'
  if (h < 15) return 'almuerzo'
  if (h < 19) return 'merienda'
  if (h < 23) return 'cena'
  return 'extras'
}

export async function addMeal(m: { slot?: Slot; name: string; protein: number; kcal?: number; qty?: string; foodId?: string; date?: string }) {
  const id = uid()
  await put(db.meals, { id, date: m.date ?? dateKey(), slot: m.slot ?? defaultSlot(), name: m.name, protein: m.protein, kcal: m.kcal, qty: m.qty ?? '', foodId: m.foodId, ts: Date.now() } as Meal)
  return id
}
export const addFoodAsMeal = (f: Food, slot?: Slot, portions = 1, date?: string) =>
  addMeal({ date, slot, name: f.name, protein: Math.round(f.protein * portions * 10) / 10, kcal: f.kcal ? Math.round(f.kcal * portions) : undefined, qty: portions === 1 ? f.unit : `${portions} × ${f.unit}`, foodId: f.id })
export const deleteMeal = (id: string) => remove(db.meals, id)

/** Copia las comidas de ayer a hoy (misma franja). Devuelve cuántas copió. */
export async function repeatYesterday(): Promise<string[]> {
  const y = addDays(dateKey(), -1)
  const rows = (await db.meals.where('date').equals(y).toArray()).filter(m => !m.deleted)
  const ids: string[] = []
  for (const m of rows) ids.push(await addMeal({ slot: m.slot, name: m.name, protein: m.protein, kcal: m.kcal, qty: m.qty, foodId: m.foodId }))
  return ids
}

export async function addWater(ml: number) {
  const id = uid()
  await put(db.water, { id, date: dateKey(), ml, ts: Date.now() })
  return id
}
export const undoById = (table: 'meals' | 'water' | 'junk', id: string) => remove(db[table] as never, id)
export async function addJunk(label?: string) {
  const id = uid()
  await put(db.junk, { id, date: dateKey(), label, ts: Date.now() })
  return id
}

export async function toggleFavorite(f: Food) { await put(db.foods, { ...f, favorite: f.favorite ? 0 : 1 } as Food) }
export async function saveFood(f: Partial<Food> & { name: string; protein: number; unit: string }) {
  const id = f.id ?? uid()
  return put(db.foods, { favorite: 0, source: 'custom', ...f, id } as Food)
}
/** Si es la primera vez, carga los platos/alimentos base (aproximados). */
export async function seedFoodsOnce() {
  if (await db.kv.get('seeded')) return
  const n = await db.foods.count()
  if (n === 0) await db.foods.bulkPut(SEED_FOODS.map(f => ({ ...f, updatedAt: 0 })))
  await db.kv.put({ key: 'seeded', value: 1 })
}

export async function startPause() {
  const r = ((await db.settings.get('pauseRanges'))?.value as PauseRange[] | undefined) ?? []
  if (r.length && !r[r.length - 1].end) return
  await setSetting('pauseRanges', [...r, { start: dateKey() }])
}
export async function endPause() {
  const r = ((await db.settings.get('pauseRanges'))?.value as PauseRange[] | undefined) ?? []
  if (!r.length || r[r.length - 1].end) return
  const last = { ...r[r.length - 1], end: dateKey() }
  await setSetting('pauseRanges', [...r.slice(0, -1), last])
}
