import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { addDays, dateKey, weekDays, weekStart, weekdayMon0 } from './dates'
import { avgOverLoggedDays, fmtDelta, isPausedOn, proteinForGrams, streak, strengthSeries, suggestNext, weekValue } from './logic'
import { buildBackup, importBackup, validateBackup } from './backup'
import { db, put } from './db'
import { addMeal, deleteMeal, repeatYesterday, startPause, endPause } from './actions'
import { normalize } from './off'
import { EJERCICIOS, EJ_MAP } from '../data/exercises'
import { DEFAULT_DAYS } from '../data/defaults'

describe('fechas', () => {
  it('la semana empieza el lunes', () => {
    expect(weekStart('2026-12-17')).toBe('2026-12-14')
    expect(weekdayMon0('2026-12-20')).toBe(6)
    expect(weekDays('2026-12-17')).toHaveLength(7)
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })
  it('dateKey usa la fecha local', () => expect(dateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05'))
})

describe('progresión', () => {
  const s = (kg: number, reps: number, done = true) => ({ exId: 'x', kg, reps, done })
  it('sube de a poco cuando completás el tope en todas las series', () => {
    expect(suggestNext([s(20, 12), s(20, 12), s(20, 12)], 12, 2, 'peso')).toMatchObject({ kg: 22, subir: true })
  })
  it('no sube si faltaron repeticiones', () => {
    expect(suggestNext([s(20, 12), s(20, 10), s(20, 9)], 12, 2, 'peso')).toMatchObject({ kg: 20, subir: false })
  })
  it('sin historial no sugiere nada; con series sin hacer tampoco', () => {
    expect(suggestNext(undefined, 12, 2, 'peso')).toBeNull()
    expect(suggestNext([s(20, 12, false)], 12, 2, 'peso')).toBeNull()
  })
  it('no sube peso en ejercicios de cuerpo o tiempo', () => {
    expect(suggestNext([s(0, 40), s(0, 40)], 40, 0, 'tiempo')?.subir).toBe(false)
  })
})

describe('rachas y pausa', () => {
  const act = (set: string[]) => (d: string) => set.includes(d)
  it('cuenta días seguidos', () => expect(streak('2026-12-17', act(['2026-12-17', '2026-12-16', '2026-12-15']), [])).toBe(3))
  it('hoy sin anotar todavía no corta', () => expect(streak('2026-12-17', act(['2026-12-16', '2026-12-15']), [])).toBe(2))
  it('la pausa no corta la racha', () => {
    const r = [{ start: '2026-12-13', end: '2026-12-15' }]
    expect(streak('2026-12-17', act(['2026-12-17', '2026-12-16', '2026-12-12', '2026-12-11']), r)).toBe(4)
    expect(isPausedOn(r, '2026-12-14')).toBe(true)
    expect(isPausedOn(r, '2026-12-16')).toBe(false)
  })
})

describe('estadísticas', () => {
  it('promedio solo sobre días con datos', () => {
    const v: Record<string, number> = { a: 80, b: 0, c: 100 }
    expect(avgOverLoggedDays(['a', 'b', 'c'], d => v[d])).toEqual({ avg: 90, days: 2 })
  })
  it('delta legible', () => { expect(fmtDelta(79.5, 80, ' kg')).toBe('−0.5 kg'); expect(fmtDelta(81, 80)).toBe('+1'); expect(fmtDelta(undefined, 1)).toBeNull() })
  it('peso de la semana = el último de esa semana', () => {
    const b = [{ id: '1', date: '2026-12-14', kind: 'peso', value: 81, updatedAt: 1 }, { id: '2', date: '2026-12-16', kind: 'peso', value: 80.5, updatedAt: 1 }] as never
    expect(weekValue(b, 'peso', '2026-12-17')).toBe(80.5)
    expect(weekValue(b, 'peso', '2026-12-07')).toBeUndefined()
  })
  it('proteína de un producto por gramos', () => expect(proteinForGrams(12.5, 40)).toBe(5))
  it('serie de fuerza ordenada', () => {
    const w = [{ id: 'a', date: '2026-12-10', startedAt: 2, kind: 'gym', sets: [{ exId: 'e', kg: 20, reps: 10, done: true }] }, { id: 'b', date: '2026-12-03', startedAt: 1, kind: 'gym', sets: [{ exId: 'e', kg: 15, reps: 10, done: true }] }] as never
    expect(strengthSeries(w, 'e').map(x => x.kg)).toEqual([15, 20])
  })
})

describe('catálogo y rutina', () => {
  it('ids únicos y referencias válidas', () => {
    const ids = EJERCICIOS.map(e => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const e of EJERCICIOS) { for (const a of e.alternativas) expect(EJ_MAP[a], `${e.id} → ${a}`).toBeTruthy(); expect(e.pasos.length).toBeGreaterThan(0); expect(e.errores.length).toBeGreaterThan(0) }
  })
  it('la rutina inicial solo usa ejercicios del catálogo, 3 días de pesas', () => {
    for (const d of DEFAULT_DAYS) for (const x of d.exercises) expect(EJ_MAP[x.exId], x.exId).toBeTruthy()
    expect(DEFAULT_DAYS.filter(d => d.kind === 'gym')).toHaveLength(3)
    expect(new Set(DEFAULT_DAYS.map(d => d.weekday)).size).toBe(DEFAULT_DAYS.length)
  })
})

describe('Open Food Facts', () => {
  it('normaliza un producto y descarta los sin nombre', () => {
    expect(normalize({ code: '123', product_name: 'Yogur', brands: 'PIL, Otra', nutriments: { proteins_100g: 3.5, 'energy-kcal_100g': 60 } })).toMatchObject({ name: 'Yogur', brand: 'PIL', per100: { protein: 3.5, kcal: 60 } })
    expect(normalize({ code: '1', nutriments: {} })).toBeNull()
  })
})

describe('datos locales', () => {
  it('anotar, borrar con deshacer y repetir ayer', async () => {
    await db.meals.clear()
    const y = addDays(dateKey(), -1)
    await addMeal({ name: 'Huevo', protein: 6, date: y, slot: 'desayuno' })
    const ids = await repeatYesterday()
    expect(ids).toHaveLength(1)
    const today = (await db.meals.where('date').equals(dateKey()).toArray()).filter(m => !m.deleted)
    expect(today[0]).toMatchObject({ name: 'Huevo', protein: 6, slot: 'desayuno' })
    await deleteMeal(ids[0])
    expect((await db.meals.get(ids[0]))?.deleted).toBe(1)
  })
  it('pausa y retomar', async () => {
    await db.settings.clear()
    await startPause(); await startPause()
    expect(((await db.settings.get('pauseRanges'))?.value as unknown[]).length).toBe(1)
    await endPause()
    const r = (await db.settings.get('pauseRanges'))?.value as { end?: string }[]
    expect(r[0].end).toBeTruthy()
  })
  it('exportar e importar conserva datos y gana el más nuevo', async () => {
    await db.body.clear()
    await put(db.body, { id: 'b1', date: '2026-12-17', kind: 'peso', value: 80 })
    const b = await buildBackup(false)
    expect(validateBackup(b)).toBe(true)
    expect(JSON.stringify(b)).not.toMatch(/serverToken/)
    await db.body.clear()
    expect(await importBackup(b)).toBeGreaterThan(0)
    expect((await db.body.get('b1'))?.value).toBe(80)
    // un respaldo viejo no pisa un dato más nuevo
    await db.body.update('b1', { value: 79, updatedAt: Date.now() + 10000 })
    await importBackup(b)
    expect((await db.body.get('b1'))?.value).toBe(79)
    expect(validateBackup({ hola: 1 })).toBe(false)
  })
})

import { DEMOS } from '../data/demos'
import { joints } from '../data/demoEngine'
describe('demostraciones', () => {
  it('todos los ejercicios del catálogo tienen dibujo, ajuste y poses finitas', () => {
    for (const e of EJERCICIOS) {
      const d = DEMOS[e.id]
      expect(d, e.id).toBeTruthy()
      expect(d.ajuste.length, e.id).toBeGreaterThan(0)
      for (const p of [d.a, d.b]) for (const pt of Object.values(joints(p))) if (Array.isArray(pt)) pt.forEach(n => expect(Number.isFinite(n), e.id).toBe(true))
    }
  })
})
