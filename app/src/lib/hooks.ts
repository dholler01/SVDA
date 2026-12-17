import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { db, live } from './db'
import { dateKey } from './dates'
import type { Body, Food, Junk, Meal, Routine, Water, Workout } from './types'
import type { PauseRange } from './logic'
import { defaultRoutine } from '../data/defaults'

export const useMeals = (): Meal[] => live(useLiveQuery(() => db.meals.toArray(), [])) as Meal[]
export const useWater = (): Water[] => live(useLiveQuery(() => db.water.toArray(), [])) as Water[]
export const useJunk = (): Junk[] => live(useLiveQuery(() => db.junk.toArray(), [])) as Junk[]
export const useWorkouts = (): Workout[] => live(useLiveQuery(() => db.workouts.toArray(), [])) as Workout[]
export const useBody = (): Body[] => live(useLiveQuery(() => db.body.toArray(), [])) as Body[]
export const useFoods = (): Food[] => live(useLiveQuery(() => db.foods.toArray(), [])) as Food[]
export function useRoutine(): Routine {
  const r = useLiveQuery(() => db.routines.get('main'), [])
  return r && !r.deleted ? r : defaultRoutine()
}
/** Valor de un ajuste sincronizado (null mientras carga). */
export function useSetting<T>(id: string, fallback: T): T {
  const r = useLiveQuery(() => db.settings.get(id), [id])
  return r && !r.deleted ? (r.value as T) : fallback
}
export const usePauseRanges = () => useSetting<PauseRange[]>('pauseRanges', [])
export const useIsPaused = () => { const r = usePauseRanges(); return r.length > 0 && !r[r.length - 1].end }
export function useKv<T>(key: string, fallback: T): T {
  const r = useLiveQuery(() => db.kv.get(key), [key])
  return r ? (r.value as T) : fallback
}
/** Fecha de hoy que se actualiza si la app queda abierta pasada la medianoche. */
export function useToday() {
  const [d, setD] = useState(dateKey())
  useEffect(() => {
    const t = setInterval(() => setD(prev => (dateKey() !== prev ? dateKey() : prev)), 30000)
    const v = () => setD(dateKey())
    document.addEventListener('visibilitychange', v)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', v) }
  }, [])
  return d
}
export const useOnline = () => {
  const [o, setO] = useState(navigator.onLine)
  useEffect(() => {
    const a = () => setO(true), b = () => setO(false)
    window.addEventListener('online', a); window.addEventListener('offline', b)
    return () => { window.removeEventListener('online', a); window.removeEventListener('offline', b) }
  }, [])
  return o
}
