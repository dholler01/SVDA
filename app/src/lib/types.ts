export interface Base { id: string; updatedAt: number; deleted?: 0 | 1 }
export type Slot = 'desayuno' | 'almuerzo' | 'merienda' | 'cena' | 'extras'
export const SLOTS: { id: Slot; label: string }[] = [
  { id: 'desayuno', label: 'Desayuno' }, { id: 'almuerzo', label: 'Almuerzo' },
  { id: 'merienda', label: 'Merienda' }, { id: 'cena', label: 'Cena' }, { id: 'extras', label: 'Extras' },
]
export interface Food extends Base {
  name: string
  /** gramos de proteína por porción */
  protein: number
  kcal?: number
  /** etiqueta de la porción, ej. "1 plato", "1 unidad", "100 g" */
  unit: string
  favorite: 0 | 1
  source: 'custom' | 'seed' | 'off'
  barcode?: string
  /** si viene de un producto: por 100 g */
  per100?: { protein: number; kcal?: number }
  approx?: boolean
}
export interface Meal extends Base { date: string; slot: Slot; name: string; protein: number; kcal?: number; qty: string; foodId?: string; ts: number }
export interface Water extends Base { date: string; ml: number; ts: number }
export interface Junk extends Base { date: string; label?: string; ts: number }
export interface RoutineEx { exId: string; sets: number; repMin: number; repMax: number; rest: number; name?: string }
export interface RoutineDay { id: string; name: string; weekday: number; kind: 'gym' | 'walk' | 'rest'; exercises: RoutineEx[]; walkMin?: number }
export interface Routine extends Base { days: RoutineDay[] }
export interface SetLog { exId: string; kg: number; reps: number; done: boolean }
export interface Workout extends Base { date: string; dayId: string; dayName: string; startedAt: number; endedAt?: number; sets: SetLog[]; walkMin?: number; kind: 'gym' | 'walk' }
export interface Body extends Base { date: string; kind: 'peso' | 'cintura'; value: number }
export interface Setting extends Base { value: unknown }
export const SYNC_STORES = ['foods', 'meals', 'water', 'junk', 'routines', 'workouts', 'body', 'settings'] as const
export type SyncStore = (typeof SYNC_STORES)[number]
