import { useEffect, useState } from 'react'
import { db, put, setSetting } from '../lib/db'
import { useKv, useRoutine, useSetting, useToday, useWorkouts } from '../lib/hooks'
import { DIAS, uid, weekdayMon0 } from '../lib/dates'
import { EJERCICIOS, EJ_MAP, GRUPOS } from '../data/exercises'
import ExImage from '../components/ExImage'
import ExerciseSheet from '../components/ExerciseSheet'
import WorkoutView, { ACTIVE_KEY, startWorkout } from './Workout'
import { Sheet, useToast } from '../lib/ui'
import type { Routine, RoutineDay, Workout } from '../lib/types'
import { exName } from '../lib/logic'
import { fmtCorto } from '../lib/dates'
import { remove } from '../lib/db'
import { defaultRoutine } from '../data/defaults'

export default function Ejercicios({ arg, clearArg }: { arg?: string; clearArg: () => void }) {
  const routine = useRoutine()
  const workouts = useWorkouts()
  const active = useKv<Workout | null>(ACTIVE_KEY, null)
  const ack = useSetting<boolean>('medicalAck', false)
  const today = useToday()
  const toast = useToast()
  const [tab, setTab] = useState<'rutina' | 'catalogo'>('rutina')
  const [group, setGroup] = useState('todos')
  const [q, setQ] = useState('')
  const [detail, setDetail] = useState<string | null>(null)
  const [editing, setEditing] = useState<RoutineDay | null>(null)
  const [pending, setPending] = useState<RoutineDay | null>(null)
  const [running, setRunning] = useState<RoutineDay | null>(null)
  const [walk, setWalk] = useState<RoutineDay | null>(null)

  const begin = async (day: RoutineDay) => {
    if (day.kind === 'walk') { setWalk(day); return }
    if (active && active.dayId === day.id) { setRunning(day); return }
    await startWorkout(day, workouts)
    setRunning(day)
  }
  const tryStart = (day: RoutineDay) => { if (!ack && day.kind === 'gym') setPending(day); else begin(day) }

  useEffect(() => {
    if (arg?.startsWith('start:')) {
      const d = routine.days.find(x => x.id === arg.slice(6))
      clearArg()
      if (d) tryStart(d)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arg])
  // si hay un entreno a medias, retomarlo
  useEffect(() => { if (active && !running) { const d = routine.days.find(x => x.id === active.dayId); if (d) setRunning(d) } }, [active?.id]) // eslint-disable-line

  if (running && active) return <WorkoutView day={running} onExit={() => setRunning(null)} />

  const saveRoutine = (days: RoutineDay[]) => put(db.routines, { id: 'main', days } as Routine)
  const list = EJERCICIOS.filter(e => (group === 'todos' || e.grupo === group) && (!q || e.nombre.toLowerCase().includes(q.toLowerCase())))

  return (
    <div className="stack-lg">
      <header><h1>Ejercicios</h1></header>
      <div className="chips">
        <button className={`chip ${tab === 'rutina' ? 'on' : ''}`} onClick={() => setTab('rutina')}>Mi rutina</button>
        <button className={`chip ${tab === 'catalogo' ? 'on' : ''}`} onClick={() => setTab('catalogo')}>Catálogo</button>
      </div>

      {tab === 'rutina' && (
        <div className="stack">
          {active && <button className="btn primary block" onClick={() => { const d = routine.days.find(x => x.id === active.dayId); if (d) setRunning(d) }}>Seguir entrenando: {active.dayName}</button>}
          {routine.days.slice().sort((a, b) => a.weekday - b.weekday).map(d => (
            <div key={d.id} className="card stack">
              <div className="row between">
                <div>
                  <p className="sub">{DIAS[d.weekday]}{d.weekday === weekdayMon0(today) ? ' · hoy' : ''}</p>
                  <h3>{d.name}</h3>
                </div>
                <button className="btn sm ghost" onClick={() => setEditing(d)}>Editar</button>
              </div>
              {d.kind === 'gym' && <p className="sub">{d.exercises.map(e => exName(e.exId, e.name)).join(' · ') || 'Sin ejercicios todavía'}</p>}
              {d.kind === 'walk' && <p className="sub">Caminata de {d.walkMin ?? 30} min a paso cómodo.</p>}
              {d.kind === 'rest' && <p className="sub">Descanso.</p>}
              {d.kind !== 'rest' && <button className={`btn block ${d.weekday === weekdayMon0(today) ? 'primary' : ''}`} onClick={() => tryStart(d)}>{d.kind === 'gym' ? 'Empezar' : 'Anotar caminata'}</button>}
            </div>
          ))}
          <button className="btn ghost block" onClick={() => setEditing({ id: uid(), name: 'Nuevo día', weekday: 0, kind: 'gym', exercises: [] })}>+ Agregar día</button>
          {workouts.some(w => w.endedAt) && (
            <section className="card stack">
              <h3>Últimos entrenos</h3>
              <div className="list">
                {workouts.filter(w => w.endedAt).sort((a, b) => b.startedAt - a.startedAt).slice(0, 8).map(w => (
                  <div key={w.id} className="item">
                    <span className="grow"><b>{w.dayName}</b><br /><span className="sub">{fmtCorto(w.date)} · {w.kind === 'walk' ? `${w.walkMin ?? 0} min` : `${w.sets.length} series`}</span></span>
                    <button className="icon-btn" aria-label="Borrar entreno" onClick={async () => { await remove(db.workouts, w.id); toast('Entreno borrado', () => db.workouts.update(w.id, { deleted: 0, updatedAt: Date.now() })) }}>✕</button>
                  </div>
                ))}
              </div>
            </section>
          )}
          <button className="link" onClick={() => { if (confirm('¿Volver a la rutina inicial? Se pierden tus cambios en la rutina (no tus entrenos).')) put(db.routines, defaultRoutine() as never) }}>Restaurar rutina inicial</button>
        </div>
      )}

      {tab === 'catalogo' && (
        <div className="stack">
          <input className="inp" placeholder="Buscar ejercicio…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar ejercicio" />
          <div className="chips">{GRUPOS.map(g => <button key={g.id} className={`chip ${group === g.id ? 'on' : ''}`} onClick={() => setGroup(g.id)}>{g.label}</button>)}</div>
          <div className="list">
            {list.map(e => (
              <button key={e.id} className="item" onClick={() => setDetail(e.id)}>
                <ExImage id={e.id} />
                <span className="grow"><b>{e.nombre}</b><br /><span className="sub">{e.musculos.slice(0, 2).join(' · ')} · {e.equipo}</span></span>
              </button>
            ))}
            {!list.length && <p className="sub">No hay ejercicios con ese filtro.</p>}
          </div>
        </div>
      )}

      {detail && <ExerciseSheet id={detail} onClose={() => setDetail(null)} />}
      {editing && <DayEditor day={editing} onClose={() => setEditing(null)}
        onSave={d => { const days = routine.days.some(x => x.id === d.id) ? routine.days.map(x => (x.id === d.id ? d : x)) : [...routine.days, d]; saveRoutine(days); setEditing(null) }}
        onDelete={() => { saveRoutine(routine.days.filter(x => x.id !== editing.id)); setEditing(null) }} />}
      {pending && (
        <Sheet onClose={() => setPending(null)} title="Antes de arrancar">
          <div className="stack">
            <p>Confirmá con tu doctora que podés entrenar con pesas y a qué intensidad. Hasta entonces, arrancá suave: poco peso, pocas series, y frená si algo duele o te mareás.</p>
            <button className="btn primary block" onClick={async () => { await setSetting('medicalAck', true); const d = pending; setPending(null); begin(d) }}>Ya lo hablé con ella · Empezar</button>
            <button className="btn block" onClick={() => { const d = pending; setPending(null); begin(d) }}>Empezar suave por hoy</button>
          </div>
        </Sheet>
      )}
      {walk && <WalkSheet day={walk} onClose={() => setWalk(null)} onDone={() => { setWalk(null); toast('Caminata anotada') }} />}
    </div>
  )
}

function WalkSheet({ day, onClose, onDone }: { day: RoutineDay; onClose: () => void; onDone: () => void }) {
  const [min, setMin] = useState(String(day.walkMin ?? 30))
  const save = async () => {
    const now = Date.now()
    await put(db.workouts, { id: uid(), date: new Date().toLocaleDateString('sv-SE'), dayId: day.id, dayName: day.name, startedAt: now, endedAt: now, sets: [], kind: 'walk', walkMin: parseInt(min) || 0 } as never)
    onDone()
  }
  return (
    <Sheet onClose={onClose} title="Caminata">
      <div className="stack">
        <label className="field"><span>Minutos</span><input className="inp" inputMode="numeric" value={min} onChange={e => setMin(e.target.value)} /></label>
        <button className="btn good block" onClick={save}>Guardar caminata</button>
      </div>
    </Sheet>
  )
}

function DayEditor({ day, onSave, onClose, onDelete }: { day: RoutineDay; onSave: (d: RoutineDay) => void; onClose: () => void; onDelete: () => void }) {
  const [d, setD] = useState(day)
  const [pick, setPick] = useState(false)
  const [info, setInfo] = useState<string | null>(null)
  const move = (i: number, dir: -1 | 1) => { const ex = [...d.exercises]; const j = i + dir; if (j < 0 || j >= ex.length) return; [ex[i], ex[j]] = [ex[j], ex[i]]; setD({ ...d, exercises: ex }) }
  const upd = (i: number, p: Partial<RoutineDay['exercises'][0]>) => setD({ ...d, exercises: d.exercises.map((e, j) => (j === i ? { ...e, ...p } : e)) })
  return (
    <Sheet onClose={onClose} title="Editar día">
      <div className="stack">
        <label className="field"><span>Nombre</span><input className="inp" value={d.name} onChange={e => setD({ ...d, name: e.target.value })} /></label>
        <div className="row">
          <label className="field grow"><span>Día</span>
            <select className="inp" value={d.weekday} onChange={e => setD({ ...d, weekday: +e.target.value })}>{DIAS.map((n, i) => <option key={n} value={i}>{n}</option>)}</select></label>
          <label className="field grow"><span>Tipo</span>
            <select className="inp" value={d.kind} onChange={e => setD({ ...d, kind: e.target.value as RoutineDay['kind'] })}>
              <option value="gym">Pesas</option><option value="walk">Caminata</option><option value="rest">Descanso</option></select></label>
        </div>
        {d.kind === 'walk' && <label className="field"><span>Minutos de caminata</span><input className="inp" inputMode="numeric" value={d.walkMin ?? 30} onChange={e => setD({ ...d, walkMin: parseInt(e.target.value) || 0 })} /></label>}
        {d.kind === 'gym' && (
          <div className="stack">
            {d.exercises.map((e, i) => (
              <div key={i} className="card stack" style={{ padding: 12 }}>
                <div className="row"><b className="grow">{exName(e.exId, e.name)}</b>
                  <button className="icon-btn" aria-label="Subir" onClick={() => move(i, -1)}>↑</button>
                  <button className="icon-btn" aria-label="Bajar" onClick={() => move(i, 1)}>↓</button>
                  <button className="icon-btn" aria-label="Quitar" onClick={() => setD({ ...d, exercises: d.exercises.filter((_, j) => j !== i) })}>✕</button></div>
                <div className="row">
                  <label className="field grow"><span>Series</span><input className="inp" inputMode="numeric" value={e.sets} onChange={ev => upd(i, { sets: parseInt(ev.target.value) || 0 })} /></label>
                  <label className="field grow"><span>Reps (mín)</span><input className="inp" inputMode="numeric" value={e.repMin} onChange={ev => upd(i, { repMin: parseInt(ev.target.value) || 0 })} /></label>
                  <label className="field grow"><span>Reps (máx)</span><input className="inp" inputMode="numeric" value={e.repMax} onChange={ev => upd(i, { repMax: parseInt(ev.target.value) || 0 })} /></label>
                  <label className="field grow"><span>Descanso s</span><input className="inp" inputMode="numeric" value={e.rest} onChange={ev => upd(i, { rest: parseInt(ev.target.value) || 0 })} /></label>
                </div>
              </div>
            ))}
            <button className="btn ghost block" onClick={() => setPick(true)}>+ Agregar ejercicio</button>
          </div>
        )}
        <button className="btn primary block" onClick={() => onSave(d)}>Guardar</button>
        <button className="link" style={{ color: 'var(--mut)' }} onClick={() => { if (confirm('¿Borrar este día?')) onDelete() }}>Borrar día</button>
      </div>
      {pick && (
        <Sheet onClose={() => setPick(false)} title="Elegir ejercicio">
          <div className="list">
            {EJERCICIOS.filter(e => e.tipo !== 'cardio').map(e => (
              <div key={e.id} className="item">
                <ExImage id={e.id} />
                <button className="grow" style={{ background: 'none', border: 0, textAlign: 'left', padding: 0 }} onClick={() => setInfo(e.id)}><b>{e.nombre}</b><br /><span className="sub">{e.equipo}</span></button>
                <button className="btn sm primary" onClick={() => { setD({ ...d, exercises: [...d.exercises, { exId: e.id, sets: 3, repMin: e.tipo === 'tiempo' ? 20 : 8, repMax: e.tipo === 'tiempo' ? 40 : 12, rest: 90 }] }); setPick(false) }}>Agregar</button>
              </div>
            ))}
          </div>
        </Sheet>
      )}
      {info && EJ_MAP[info] && <ExerciseSheet id={info} onClose={() => setInfo(null)} />}
    </Sheet>
  )
}
