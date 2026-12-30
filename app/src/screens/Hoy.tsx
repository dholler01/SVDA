import { useMemo, useState } from 'react'
import Plates from '../components/Plates'
import QuickMeal from '../components/QuickMeal'
import { useKv, useBody, useIsPaused, useJunk, useMeals, usePauseRanges, useRoutine, useSetting, useToday, useWater, useWorkouts } from '../lib/hooks'
import { DIAS_CORTO, fmtLargo, saludo, weekDays, weekdayMon0 } from '../lib/dates'
import { kcalOf, missingKcal, proteinOf, streak, waterOf, weekValue } from '../lib/logic'
import { addWater, endPause, repeatYesterday, undoById } from '../lib/actions'
import { useToast } from '../lib/ui'
import { db } from '../lib/db'
import { addDays } from '../lib/dates'

export default function Hoy({ go }: { go: (t: string, arg?: string) => void }) {
  const today = useToday()
  const meals = useMeals(), water = useWater(), workouts = useWorkouts(), body = useBody(), junk = useJunk()
  const routine = useRoutine()
  const paused = useIsPaused()
  const ranges = usePauseRanges()
  const goal = useSetting<number | null>('proteinGoal', null)
  const waterGoal = useSetting<number>('waterGoal', 2000)
  const glass = useSetting<number>('glassMl', 250)
  const bottle = useSetting<number>('bottleMl', 500)
  const weighDay = useSetting<number>('weighDay', 5)
  const toast = useToast()
  const [quick, setQuick] = useState(false)
  const introDone = useKv<boolean>('introDone', false)

  const p = proteinOf(meals, today)
  const kcal = kcalOf(meals, today)
  const kcalGoal = useSetting<number | null>('kcalGoal', null)
  const noKcal = missingKcal(meals, today)
  const w = waterOf(water, today)
  const day = routine.days.find(d => d.weekday === weekdayMon0(today))
  const doneToday = workouts.filter(x => x.date === today && x.endedAt)
  const wk = weekDays(today)
  const hasAct = useMemo(() => {
    const s = new Set<string>([...meals.map(m => m.date), ...water.map(x => x.date), ...workouts.filter(x => x.endedAt).map(x => x.date), ...junk.map(j => j.date)])
    return (d: string) => s.has(d)
  }, [meals, water, workouts, junk])
  const racha = streak(today, hasAct, ranges)
  const needWeigh = weekdayMon0(today) >= weighDay && weekValue(body, 'peso', today) === undefined

  const doWater = async (ml: number) => { const id = await addWater(ml); toast(`+${ml} ml de agua`, () => undoById('water', id)) }
  const repeat = async () => {
    const ids = await repeatYesterday()
    if (!ids.length) { toast('Ayer no hay comidas anotadas'); return }
    toast(`Repetí ${ids.length} comida${ids.length > 1 ? 's' : ''} de ayer`, () => ids.forEach(i => undoById('meals', i)))
  }

  return (
    <div className="stack-lg">
      <header>
        <p className="sub">{saludo()}</p>
        <h1>{fmtLargo(today)}</h1>
      </header>

      {paused && (
        <div className="card" style={{ borderColor: 'var(--agua)' }}>
          <h3>Modo pausa activo</h3>
          <p className="sub" style={{ margin: '6px 0 12px' }}>Hoy alcanza con tomar agua y comer algo decente. Tu racha está en pausa, no se pierde nada.</p>
          <button className="btn sm" onClick={() => { endPause(); toast('Volviste. Bienvenida/o de nuevo') }}>Volver al ritmo normal</button>
        </div>
      )}

      {!paused && (
        <section className="card stack" aria-label="Entrenamiento de hoy">
          <div className="row between">
            <div>
              <p className="sub">Hoy toca</p>
              <h2>{day ? day.name : 'Descanso'}</h2>
            </div>
            {doneToday.length > 0 && <span className="pill selva">Hecho</span>}
          </div>
          <div className="week" aria-label="Semana">
            {wk.map((d, i) => {
              const dd = routine.days.find(x => x.weekday === i)
              const done = workouts.some(x => x.date === d && x.endedAt)
              return <div key={d} className={`dot ${done ? 'done' : ''} ${d === today ? 'today' : ''} ${dd && dd.kind !== 'rest' ? 'plan' : ''}`} title={dd?.name}>{done ? '✓' : DIAS_CORTO[i]}</div>
            })}
          </div>
          {day && day.kind !== 'rest' && doneToday.length === 0 && (
            <button className="btn primary block" onClick={() => go('ejercicios', 'start:' + day.id)}>{day.kind === 'gym' ? 'Empezar entrenamiento' : `Anotar caminata (${day.walkMin ?? 30} min)`}</button>
          )}
          {(!day || day.kind === 'rest') && <p className="sub">Día para recuperarte. Si te dan ganas, una caminata suave suma.</p>}
        </section>
      )}

      {paused ? (
        <section className="card stack" aria-label="Comida">
          <h2>Una comida decente</h2>
          <p className="sub">Con comer algo que te caiga bien alcanza. Hoy no cuenta nada más.</p>
          <button className="btn primary block" onClick={() => setQuick(true)}>+ Anotar comida</button>
        </section>
      ) : (
      <section className="card stack" aria-label="Proteína">
        <div className="row between">
          <h2>Proteína</h2>
          <div className="num big" style={{ fontSize: '2rem' }}>{Math.round(p * 10) / 10}<span className="sub" style={{ fontSize: '1rem', fontWeight: 600 }}> {goal ? `/ ${goal} g` : 'g'}</span></div>
        </div>
        <Plates value={p} goal={goal ?? undefined} />
        <div className="row between" aria-label="Calorías del día">
          <span className="sub">Calorías</span>
          <span className="num" style={{ fontSize: '1.5rem' }}>{Math.round(kcal)}<span className="sub" style={{ fontSize: '.95rem', fontWeight: 600 }}> {kcalGoal ? `/ ${kcalGoal} ` : ''}kcal</span></span>
        </div>
        {noKcal > 0 && <p className="sub" style={{ fontSize: '.82rem' }}>{noKcal} comida{noKcal > 1 ? 's' : ''} sin kcal anotadas: no suman.</p>}
        {!goal && <button className="link" onClick={() => go('ajustes')}>Poné la meta que te indicó tu doctora o nutricionista</button>}
        <div className="row">
          <button className="btn primary grow" onClick={() => setQuick(true)}>+ Anotar comida</button>
          <button className="btn grow" onClick={repeat}>Repetir ayer</button>
        </div>
      </section>
      )}

      <section className="card stack" aria-label="Agua">
        <div className="row between">
          <h2>Agua</h2>
          <div className="num" style={{ fontSize: '1.5rem' }}>{(w / 1000).toFixed(w % 1000 === 0 ? 0 : 2)} <span className="sub" style={{ fontSize: '.95rem' }}>/ {waterGoal / 1000} L</span></div>
        </div>
        <div className="bar" aria-hidden><i style={{ width: `${Math.min(100, (w / waterGoal) * 100)}%` }} /></div>
        <div className="row">
          <button className="btn water grow" onClick={() => doWater(glass)}>+ Vaso {glass} ml</button>
          <button className="btn water grow" onClick={() => doWater(bottle)}>+ Botella {bottle} ml</button>
        </div>
      </section>

      {!introDone && !paused && (
        <section className="card stack" aria-label="Primeros pasos">
          <h3>Primeros pasos</h3>
          <ol style={{ margin: 0, paddingLeft: 20 }}>
            <li>Escribí tu meta de proteína (la que te indique tu doctora o nutricionista) en Ajustes.</li>
            <li>Agregá la app a la pantalla de inicio del celular (instrucciones en Ajustes).</li>
            <li>Anotá algo: un vaso de agua ya cuenta.</li>
          </ol>
          <div className="row"><button className="btn sm primary" onClick={() => go('ajustes')}>Ir a Ajustes</button><button className="btn sm ghost" onClick={() => db.kv.put({ key: 'introDone', value: true })}>Ya lo hice</button></div>
        </section>
      )}
      {needWeigh && !paused && (
        <button className="card row between" style={{ textAlign: 'left' }} onClick={() => go('seguimiento', 'peso')}>
          <span><b>Pesada semanal</b><br /><span className="sub">Una vez por semana alcanza. Sin apuro.</span></span><span className="pill aji">Anotar</span>
        </button>
      )}
      {!paused && racha > 1 && <p className="sub" style={{ textAlign: 'center' }}>{racha} días seguidos anotando algo. Muy bien.</p>}
      {quick && <QuickMeal onClose={() => setQuick(false)} onMore={() => { setQuick(false); go('comidas', 'buscar') }} />}
    </div>
  )
}
