import Dexie, { type Table } from 'dexie'
import type { Body, Food, Junk, Meal, Routine, Setting, Water, Workout } from './types'

export interface Photo { id: string; date: string; blob: Blob; note?: string }
export interface Kv { key: string; value: unknown }
export interface OffCacheRow { key: string; data: unknown; ts: number }

class AppDB extends Dexie {
  foods!: Table<Food, string>
  meals!: Table<Meal, string>
  water!: Table<Water, string>
  junk!: Table<Junk, string>
  routines!: Table<Routine, string>
  workouts!: Table<Workout, string>
  body!: Table<Body, string>
  settings!: Table<Setting, string>
  photos!: Table<Photo, string>
  kv!: Table<Kv, string>
  offCache!: Table<OffCacheRow, string>
  constructor(name = 'svda') {
    super(name)
    this.version(1).stores({
      foods: 'id, name, favorite, barcode, updatedAt',
      meals: 'id, date, slot, updatedAt',
      water: 'id, date, updatedAt',
      junk: 'id, date, updatedAt',
      routines: 'id, updatedAt',
      workouts: 'id, date, dayId, updatedAt',
      body: 'id, date, kind, updatedAt',
      settings: 'id, updatedAt',
      photos: 'id, date',
      kv: 'key',
      offCache: 'key, ts',
    })
  }
}
export const db = new AppDB()

/** Guarda un registro sincronizable poniendo updatedAt. */
export async function put<T extends { id: string; updatedAt: number }>(table: Table<T, string>, row: Omit<T, 'updatedAt'> & { updatedAt?: number }) {
  const full = { ...row, updatedAt: Date.now() } as T
  await table.put(full)
  scheduleSync()
  return full
}
/** Borrado lógico (para que el borrado también se sincronice). */
export async function remove<T extends { id: string; updatedAt: number; deleted?: 0 | 1 }>(table: Table<T, string>, id: string) {
  await table.update(id, { deleted: 1, updatedAt: Date.now() } as never)
  scheduleSync()
}

let syncHook: (() => void) | null = null
export const setSyncHook = (fn: () => void) => { syncHook = fn }
export const scheduleSync = () => { syncHook?.() }

export async function getSetting<T>(id: string, fallback: T): Promise<T> {
  const r = await db.settings.get(id)
  return r && !r.deleted ? (r.value as T) : fallback
}
export const setSetting = (id: string, value: unknown) => put(db.settings, { id, value })
export const live = <T extends { deleted?: 0 | 1 }>(rows: T[] | undefined) => (rows ?? []).filter(r => !r.deleted)
