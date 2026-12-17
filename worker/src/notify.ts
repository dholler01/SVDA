// Lógica pura de recordatorios (sin red ni base de datos) para poder probarla.
export interface NotifKind { on: boolean; time: string; weekday?: number }
export interface NotifSettings { entrenar: NotifKind; comida: NotifKind; agua: NotifKind; peso: NotifKind; resumen: NotifKind }
export type Kind = keyof NotifSettings
export interface PauseRange { start: string; end?: string }
export interface RoutineDay { weekday: number; name: string; kind: 'gym' | 'walk' | 'rest'; walkMin?: number }
export interface Msg { kind: Kind; title: string; body: string; url: string }

export const DEFAULT_NOTIF: NotifSettings = {
  entrenar: { on: true, time: '17:30' }, comida: { on: true, time: '13:30' }, agua: { on: true, time: '11:00' },
  peso: { on: true, time: '08:30', weekday: 5 }, resumen: { on: true, time: '19:00', weekday: 6 },
}
export const MAX_PER_DAY = 4
export const EARLIEST = '07:00'
export const LATEST = '21:30'
/** Si el cron se atrasó, todavía se manda hasta 2 horas después de la hora elegida. */
export const GRACE_MIN = 120
/** Orden de prioridad cuando hay más de 4 el mismo día. */
const PRIORITY: Kind[] = ['resumen', 'peso', 'entrenar', 'comida', 'agua']

const pad = (n: number) => String(n).padStart(2, '0')
export function localParts(nowMs: number, tzOffsetMin: number) {
  const d = new Date(nowMs + tzOffsetMin * 60000)
  return { date: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`, minutes: d.getUTCHours() * 60 + d.getUTCMinutes(), weekday: (d.getUTCDay() + 6) % 7 }
}
const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return (h || 0) * 60 + (m || 0) }
export const clampTime = (t: string) => (t < EARLIEST ? EARLIEST : t > LATEST ? LATEST : t)
export const isPaused = (ranges: PauseRange[], date: string) => ranges.some(r => date >= r.start && (!r.end || date <= r.end))

export interface Ctx {
  nowMs: number
  tzOffsetMin: number
  settings: NotifSettings
  pauses: PauseRange[]
  routineDays: RoutineDay[]
  sentToday: Kind[]
}

/** Qué recordatorios "tocan" ahora, sin mirar datos del día (eso se filtra después con `applySkips`). */
export function candidates(c: Ctx): Msg[] {
  const { date, minutes, weekday } = localParts(c.nowMs, c.tzOffsetMin)
  const paused = isPaused(c.pauses, date)
  const out: Msg[] = []
  for (const kind of PRIORITY) {
    const s = c.settings[kind]
    if (!s?.on || c.sentToday.includes(kind)) continue
    if (paused && kind !== 'agua' && kind !== 'comida') continue
    if ((kind === 'peso' || kind === 'resumen') && (s.weekday ?? (kind === 'peso' ? 5 : 6)) !== weekday) continue
    const at = toMin(clampTime(s.time))
    if (minutes < at || minutes > at + GRACE_MIN || minutes > toMin('22:00')) continue
    const m = message(kind, paused, c.routineDays.find(d => d.weekday === weekday))
    if (m) out.push(m)
  }
  const room = Math.max(0, MAX_PER_DAY - c.sentToday.length)
  return out.slice(0, room)
}

export interface DayFacts { workoutDone: boolean; waterReached: boolean; mealsToday: number }
export function applySkips(msgs: Msg[], f: DayFacts): Msg[] {
  return msgs.filter(m => !(m.kind === 'entrenar' && f.workoutDone) && !(m.kind === 'agua' && f.waterReached) && !(m.kind === 'comida' && f.mealsToday >= 3))
}

export function message(kind: Kind, paused: boolean, today?: RoutineDay): Msg | null {
  switch (kind) {
    case 'entrenar':
      if (!today || today.kind === 'rest') return null
      return today.kind === 'walk'
        ? { kind, title: 'Hoy toca caminar', body: `${today.walkMin ?? 30} minutos a paso cómodo. Con calma.`, url: '/#ejercicios' }
        : { kind, title: 'Un rato para vos', body: `Hoy toca ${today.name}. Empezá suave, a tu ritmo.`, url: '/#ejercicios' }
    case 'comida':
      return paused
        ? { kind, title: 'Una comida decente alcanza', body: 'Hoy con eso está más que bien.', url: '/#comidas' }
        : { kind, title: '¿Qué comiste?', body: 'Anotalo en 10 segundos, cuando puedas.', url: '/#hoy' }
    case 'agua':
      return { kind, title: 'Un vasito de agua', body: 'Cuando puedas, tomá un poco.', url: '/#hoy' }
    case 'peso':
      return { kind, title: 'Pesada de la semana', body: 'Si tenés ganas, anotá tu peso. Es solo un dato más.', url: '/#seguimiento' }
    case 'resumen':
      return { kind, title: 'Tu semana', body: 'Ya está tu resumen semanal. Mirá todo lo que hiciste.', url: '/#seguimiento' }
  }
}
