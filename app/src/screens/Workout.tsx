import { useEffect, useRef, useState } from 'react'
import { db, put } from '../lib/db'
import { useKv, useWorkouts } from '../lib/hooks'
import type { RoutineDay, SetLog, Workout } from '../lib/types'
import { EJ_MAP } from '../data/exercises'
import { exName, lastSetsFor, suggestNext } from '../lib/logic'
import { dateKey, fmtCorto, uid } from '../lib/dates'
import ExImage from '../components/ExImage'
import ExerciseSheet from '../components/ExerciseSheet'
import { Sheet, useToast } from '../lib/ui'

export const ACTIVE_KEY = 'activeWorkout'

export async function startWorkout(day: RoutineDay, workouts: Workout[]) {
  const sets: SetLog[] = []
  for (const re of day.exercises) {
    const ex = EJ_MAP[re.exId]
    const last = lastSetsFor(workouts, re.exId)
    const sug = suggestNext(last?.sets, re.repMax, ex?.salto ?? 0, ex?.tipo ?? 'peso')
    for (let i = 0; i < re.sets; i++) {
      const prev = last?.sets[i] ?? last?.sets[last.sets.length - 1]
      sets.push({ exId: re.exId, kg: sug ? sug.kg : prev?.kg ?? 0, reps: sug ? (sug.subir ? sug.reps : prev?.reps ?? re.repMin) : re.repMin, done: false })
    }
  }
  const w: Workout = { id: uid(), date: dateKey(), dayId: day.id, dayName: day.name, startedAt: Date.now(), sets, kind: 'gym', updatedAt: Date.now() }
  await db.kv.put({ key: ACTIVE_KEY, value: w })
}

function beep() {
  try {
    const AC = window.AudioContext || (window as never as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const c = new AC(); const o = c.createOscillator(); const g = c.createGain()
    o.frequency.value = 880; g.gain.value = 0.15; o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.25)
  } catch { /* sin audio */ }
  navigator.vibrate?.([200, 100, 200])
}

export default function WorkoutView({ day, onExit }: { day: RoutineDay; onExit: () => void }) {
  const active = useKv<Workout | null>(ACTIVE_KEY, null)
  const all = useWorkouts()
  const toast = useToast()
  const [info, setInfo] = useState<string | null>(null)
  const [swap, setSwap] = useState<string | null>(null)
  const [rest, setRest] = useState<{ end: number; total: number } | null>(null)
  const [left, setLeft] = useState(0)
  const [confirm, setConfirm] = useState(false)
  const fired = useRef(false)

  // mantener la pantalla encendida mientras entrenás
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null
    const get = async () => { try { lock = await (navigator as never as { wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request('screen') ?? null } catch { /* no disponible */ } }
    get()
    const v = () => { if (document.visibilityState === 'visible') get() }
    document.addEventListener('visibilitychange', v)
    return () => { document.removeEventListener('visibilitychange', v); lock?.release().catch(() => {}) }
  }, [])
  useEffect(() => {
    if (!rest) return
    fired.current = false
    const t = setInterval(() => {
      const l = Math.max(0, Math.ceil((rest.end - Date.now()) / 1000))
      setLeft(l)
      if (l === 0 && !fired.current) { fired.current = true; beep(); setTimeout(() => setRest(null), 1500) }
    }, 250)
    return () => clearInterval(t)
  }, [rest])

  if (!active) return null
  const w = active
  const save = (next: Workout) => db.kv.put({ key: ACTIVE_KEY, value: next })
  const patch = (i: number, p: Partial<SetLog>) => save({ ...w, sets: w.sets.map((s, j) => (j === i ? { ...s, ...p } : s)) })
  const exIds = Array.from(new Set(w.sets.map(s => s.exId)))
  const completed = w.sets.filter(s => s.done).length

  const finish = async () => {
    const done = { ...w, sets: w.sets.filter(s => s.done), endedAt: Date.now() }
    await put(db.workouts, done as never)
    await db.kv.delete(ACTIVE_KEY)
    toast(`Entreno guardado · ${done.sets.length} series`)
    onExit()
  }
  const discard = async () => { await db.kv.delete(ACTIVE_KEY); onExit() }
  const addSet = (exId: string) => {
    const idx = w.sets.map(s => s.exId).lastIndexOf(exId)
    const last = w.sets[idx]
    const sets = [...w.sets]; sets.splice(idx + 1, 0, { exId, kg: last.kg, reps: last.reps, done: false })
    save({ ...w, sets })
  }
  const doSwap = (from: string, to: string) => save({ ...w, sets: w.sets.map(s => (s.exId === from ? { ...s, exId: to, kg: 0, done: false } : s)) })

  const prevCount = all.filter(x => x.kind === 'gym' && x.endedAt).length

  return (
    <div className="stack-lg" style={{ paddingBottom: rest ? 84 : 0 }}>
      <header className="row between">
        <div><p className="sub">Entrenando</p><h1>{w.dayName}</h1></div>
        <button className="btn sm ghost" onClick={() => setConfirm(true)}>Salir</button>
      </header>
      {prevCount < 6 && <div className="warn">Primeras semanas: elegí un peso con el que te sobren 3 o 4 repeticiones. Si algo duele o te mareás, pará.</div>}

      {exIds.map(exId => {
        const re = day.exercises.find(e => e.exId === exId)
        const ex = EJ_MAP[exId]
        const last = lastSetsFor(all, exId)
        const sug = suggestNext(last?.sets, re?.repMax ?? 12, ex?.salto ?? 0, ex?.tipo ?? 'peso')
        const idxs = w.sets.map((s, i) => (s.exId === exId ? i : -1)).filter(i => i >= 0)
        const isTime = ex?.tipo === 'tiempo'
        return (
          <section key={exId} className="card stack">
            <div className="row">
              <button className="row grow" style={{ background: 'none', border: 0, textAlign: 'left', padding: 0 }} onClick={() => setInfo(exId)} aria-label={`Ver cómo se hace ${exName(exId)}`}>
                <ExImage id={exId} />
                <span><b>{exName(exId, re?.name)}</b><br /><span className="sub">{re ? `${re.sets} × ${re.repMin}${re.repMax !== re.repMin ? '–' + re.repMax : ''}${isTime ? ' seg' : ''}` : ''}</span></span>
              </button>
              {ex?.alternativas.length ? <button className="icon-btn" aria-label="Cambiar ejercicio" onClick={() => setSwap(exId)}>⇄</button> : null}
            </div>
            <p className="sub">
              {last ? <>La vez pasada ({fmtCorto(last.date)}): {last.sets.filter(s => s.done).map(s => `${s.kg ? s.kg + ' kg × ' : ''}${s.reps}`).join(' · ')}</> : 'Primera vez: empezá liviano.'}
              {sug?.subir && <> <span className="pill selva">Hoy probá {sug.kg} kg</span></>}
            </p>
            <div>
              <div className="setrow sub" style={{ marginBottom: 4 }}><span /><span style={{ textAlign: 'center' }}>{isTime ? '—' : 'kg'}</span><span style={{ textAlign: 'center' }}>{isTime ? 'seg' : 'reps'}</span><span /></div>
              {idxs.map((i, n) => {
                const s = w.sets[i]
                return (
                  <div className="setrow" key={i}>
                    <span className="sub">{n + 1}</span>
                    <input className="inp" inputMode="decimal" aria-label={`Peso serie ${n + 1}`} value={isTime ? '' : s.kg || ''} disabled={isTime} placeholder={isTime ? '—' : '0'}
                      onFocus={e => e.target.select()} onChange={e => patch(i, { kg: parseFloat(e.target.value.replace(',', '.')) || 0 })} />
                    <input className="inp" inputMode="numeric" aria-label={`Repeticiones serie ${n + 1}`} value={s.reps || ''} placeholder="0" onFocus={e => e.target.select()} onChange={e => patch(i, { reps: parseInt(e.target.value) || 0 })} />
                    <button className={`check ${s.done ? 'on' : ''}`} aria-label={s.done ? 'Serie hecha' : 'Marcar serie hecha'} aria-pressed={s.done}
                      onClick={() => { patch(i, { done: !s.done }); if (!s.done && re) { setRest({ end: Date.now() + re.rest * 1000, total: re.rest }); setLeft(re.rest) } }}>✓</button>
                  </div>
                )
              })}
              <button className="link" onClick={() => addSet(exId)}>+ Agregar serie</button>
            </div>
          </section>
        )
      })}

      <button className="btn good block" onClick={finish} disabled={completed === 0}>Terminar entrenamiento ({completed} series)</button>

      {rest && (
        <div className="rest-bar" role="timer" aria-live="off">
          <span className="num" style={{ fontSize: '1.6rem' }}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
          <span className="grow">Descanso</span>
          <button className="btn sm" style={{ background: 'rgba(0,0,0,.18)' }} onClick={() => { setRest({ end: rest.end + 30000, total: rest.total }) }}>+30s</button>
          <button className="btn sm" style={{ background: 'rgba(0,0,0,.18)' }} onClick={() => setRest(null)}>Saltar</button>
        </div>
      )}
      {info && <ExerciseSheet id={info} onClose={() => setInfo(null)} />}
      {swap && (
        <Sheet onClose={() => setSwap(null)} title="Cambiar por…">
          <div className="list">
            {EJ_MAP[swap].alternativas.filter(a => EJ_MAP[a]).map(a => (
              <button key={a} className="item" onClick={() => { doSwap(swap, a); setSwap(null) }}><ExImage id={a} /><b>{EJ_MAP[a].nombre}</b></button>
            ))}
          </div>
        </Sheet>
      )}
      {confirm && (
        <Sheet onClose={() => setConfirm(false)} title="¿Salir del entrenamiento?">
          <div className="stack">
            <p className="sub">Podés seguir después: lo que anotaste queda guardado.</p>
            <button className="btn block" onClick={() => { setConfirm(false); onExit() }}>Salir y seguir luego</button>
            <button className="btn ghost block" onClick={discard}>Descartar este entrenamiento</button>
          </div>
        </Sheet>
      )}
    </div>
  )
}
