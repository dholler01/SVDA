import { addDays, weekDays, weekStart } from './dates'
import type { Body, Junk, Meal, RoutineDay, SetLog, Water, Workout } from './types'
import { EJ_MAP } from '../data/exercises'

export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
export const avg = (xs: number[]) => (xs.length ? sum(xs) / xs.length : 0)
export const r1 = (n: number) => Math.round(n * 10) / 10

export const proteinOf = (meals: Meal[], date: string) => sum(meals.filter(m => m.date === date && !m.deleted).map(m => m.protein))
export const kcalOf = (meals: Meal[], date: string) => sum(meals.filter(m => m.date === date && !m.deleted).map(m => m.kcal ?? 0))
export const missingKcal = (meals: Meal[], date: string) => meals.filter(m => m.date === date && !m.deleted && m.kcal === undefined).length
export const waterOf = (water: Water[], date: string) => sum(water.filter(w => w.date === date && !w.deleted).map(w => w.ml))

/** Promedio sobre los días que tienen al menos un registro (no castiga días sin anotar). */
export function avgOverLoggedDays(dates: string[], valueOf: (d: string) => number) {
  const vals = dates.map(valueOf).filter(v => v > 0)
  return { avg: avg(vals), days: vals.length }
}

export interface PauseRange { start: string; end?: string }
export const isPausedOn = (ranges: PauseRange[], date: string) => ranges.some(r => date >= r.start && (!r.end || date <= r.end))

/** Racha: días seguidos con algo anotado. Los días en pausa no cortan ni suman. Hoy sin anotar aún no corta. */
export function streak(today: string, hasActivity: (d: string) => boolean, ranges: PauseRange[]) {
  let n = 0
  let d = today
  for (let i = 0; i < 400; i++) {
    if (isPausedOn(ranges, d)) { d = addDays(d, -1); continue }
    if (hasActivity(d)) n++
    else if (d !== today) break
    d = addDays(d, -1)
  }
  return n
}

/** Peso sugerido: si en la última vez se completaron todas las series al tope del rango, subir de a poco. */
export function suggestNext(prev: SetLog[] | undefined, repMax: number, step: number, tipo: string): { kg: number; reps: number; subir: boolean } | null {
  if (!prev || !prev.length) return null
  const done = prev.filter(s => s.done)
  if (!done.length) return null
  const kg = Math.max(...done.map(s => s.kg))
  const topSets = done.filter(s => s.kg === kg)
  const allTop = topSets.length >= Math.min(prev.length, 2) && topSets.every(s => s.reps >= repMax)
  if (tipo === 'peso' && allTop && step > 0) return { kg: kg + step, reps: Math.max(1, repMax - 4), subir: true }
  return { kg, reps: topSets[topSets.length - 1]?.reps ?? repMax, subir: false }
}

/** Última vez que se hizo un ejercicio (series). */
export function lastSetsFor(workouts: Workout[], exId: string, beforeDate?: string): { date: string; sets: SetLog[] } | undefined {
  const ws = workouts
    .filter(w => !w.deleted && w.kind === 'gym' && (!beforeDate || w.date < beforeDate) && w.sets.some(s => s.exId === exId && s.done))
    .sort((a, b) => b.startedAt - a.startedAt)
  const w = ws[0]
  return w ? { date: w.date, sets: w.sets.filter(s => s.exId === exId) } : undefined
}

export const est1rm = (kg: number, reps: number) => (reps <= 1 ? kg : kg * (1 + reps / 30))

export function strengthSeries(workouts: Workout[], exId: string) {
  return workouts
    .filter(w => !w.deleted && w.sets.some(s => s.exId === exId && s.done))
    .sort((a, b) => a.startedAt - b.startedAt)
    .map(w => {
      const ss = w.sets.filter(s => s.exId === exId && s.done)
      return { date: w.date, kg: Math.max(...ss.map(s => s.kg)), e1rm: Math.max(...ss.map(s => est1rm(s.kg, s.reps))) }
    })
}

export function workoutsInWeek(workouts: Workout[], anyDateInWeek: string) {
  const days = new Set(weekDays(anyDateInWeek))
  return workouts.filter(w => !w.deleted && !!w.endedAt && days.has(w.date))
}

export function planForWeek(days: RoutineDay[]) { return days.filter(d => d.kind !== 'rest').length }

export const latestBody = (rows: Body[], kind: Body['kind'], upTo?: string) =>
  rows.filter(b => !b.deleted && b.kind === kind && (!upTo || b.date <= upTo)).sort((a, b) => b.date.localeCompare(a.date))[0]

export function weekValue(rows: Body[], kind: Body['kind'], anyDate: string): number | undefined {
  const start = weekStart(anyDate)
  const end = addDays(start, 6)
  const inWeek = rows.filter(b => !b.deleted && b.kind === kind && b.date >= start && b.date <= end).sort((a, b) => b.date.localeCompare(a.date))
  return inWeek[0]?.value
}

export const junkInWeek = (junk: Junk[], anyDate: string) => {
  const days = new Set(weekDays(anyDate))
  return junk.filter(j => !j.deleted && days.has(j.date)).length
}

export function fmtDelta(cur?: number, prev?: number, unit = '') {
  if (cur === undefined || prev === undefined) return null
  const d = r1(cur - prev)
  return `${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)}${unit}`
}

export const exName = (exId: string, fallback?: string) => EJ_MAP[exId]?.nombre ?? fallback ?? exId.replace(/^custom:/, '')

/** proteína a partir de un producto por 100 g */
export const proteinForGrams = (per100: number, grams: number) => r1((per100 * grams) / 100)
