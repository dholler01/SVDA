import { useEffect, useMemo, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, put, remove } from '../lib/db'
import { useBody, useMeals, useRoutine, useSetting, useToday, useWater, useWorkouts, useJunk } from '../lib/hooks'
import { addDays, diffDays, fmtCorto, fmtLargo, uid, weekDays, weekStart } from '../lib/dates'
import { kcalOf, avgOverLoggedDays, fmtDelta, junkInWeek, latestBody, planForWeek, proteinOf, r1, strengthSeries, waterOf, weekValue, workoutsInWeek, exName } from '../lib/logic'
import LineChart from '../components/Chart'
import WeekBars from '../components/WeekBars'
import { DIAS_CORTO } from '../lib/dates'
import { useToast } from '../lib/ui'
import { EJ_MAP } from '../data/exercises'
import type { Body } from '../lib/types'

export default function Seguimiento({ arg, clearArg }: { arg?: string; clearArg: () => void }) {
  const today = useToday()
  const body = useBody(), meals = useMeals(), water = useWater(), workouts = useWorkouts(), junk = useJunk()
  const routine = useRoutine()
  const toast = useToast()
  const goal = useSetting<number | null>('proteinGoal', null)
  const kcalGoal = useSetting<number | null>('kcalGoal', null)
  const [view, setView] = useState<'main' | 'resumen'>('main')
  const [peso, setPeso] = useState('')
  const [cint, setCint] = useState('')
  const [exSel, setExSel] = useState('')
  const pesoRef = useRef<HTMLInputElement>(null)
  useEffect(() => { if (arg === 'peso') { pesoRef.current?.scrollIntoView({ block: 'center' }); pesoRef.current?.focus(); clearArg() } }, [arg]) // eslint-disable-line

  const prevWeek = addDays(weekStart(today), -7)
  const pesoNow = weekValue(body, 'peso', today), pesoPrev = weekValue(body, 'peso', prevWeek)
  const lastCint = latestBody(body, 'cintura')
  const prevCint = lastCint ? latestBody(body, 'cintura', addDays(lastCint.date, -1)) : undefined
  const cintDue = !lastCint || diffDays(today, lastCint.date) >= 14

  const stat = (anyDate: string) => {
    const days = weekDays(anyDate).filter(d => d <= today)
    return {
      entrenos: workoutsInWeek(workouts, anyDate).length,
      prot: avgOverLoggedDays(days, d => proteinOf(meals, d)),
      agua: avgOverLoggedDays(days, d => waterOf(water, d)),
      kcal: avgOverLoggedDays(days, d => kcalOf(meals, d)),
      chatarra: junkInWeek(junk, anyDate),
    }
  }
  const cur = stat(today), prev = stat(prevWeek)
  const plan = planForWeek(routine.days)

  const since = addDays(today, -91)
  const trend = (kind: Body['kind']) => body.filter(b => b.kind === kind && b.date >= since).sort((a, b) => a.date.localeCompare(b.date)).map(b => ({ x: diffDays(b.date, since), y: b.value, label: fmtCorto(b.date) }))
  const wt = trend('peso'), ct = trend('cintura')

  const logBody = async (kind: Body['kind'], raw: string) => {
    const v = parseFloat(raw.replace(',', '.'))
    if (!(v > 0)) return
    const existing = body.find(b => b.kind === kind && b.date === today)
    await put(db.body, { id: existing?.id ?? uid(), date: today, kind, value: r1(v) } as Body)
    toast(kind === 'peso' ? 'Peso anotado' : 'Cintura anotada')
    kind === 'peso' ? setPeso('') : setCint('')
  }

  const withData = useMemo(() => Array.from(new Set(workouts.flatMap(w => w.sets.filter(s => s.done).map(s => s.exId)))), [workouts])
  const selEx = exSel || withData[0] || ''
  const series = selEx ? strengthSeries(workouts, selEx) : []

  if (view === 'resumen') return <Resumen onBack={() => setView('main')} />

  return (
    <div className="stack-lg">
      <header className="row between"><h1>Seguimiento</h1><button className="btn sm" onClick={() => setView('resumen')}>Resumen</button></header>

      <section className="card stack">
        <h2>Peso semanal</h2>
        <p className="sub">Una vez por semana alcanza. {pesoNow !== undefined ? `Esta semana: ${pesoNow} kg.` : 'Todavía no anotaste esta semana.'}</p>
        <div className="row">
          <input ref={pesoRef} className="inp grow" inputMode="decimal" placeholder="kg" aria-label="Peso en kilos" value={peso} onChange={e => setPeso(e.target.value)} />
          <button className="btn primary" disabled={!peso} onClick={() => logBody('peso', peso)}>Guardar</button>
        </div>
      </section>

      <section className="card stack">
        <h2>Cintura</h2>
        <p className="sub">{lastCint ? `Última: ${lastCint.value} cm (${fmtCorto(lastCint.date)}).` : 'Cada dos semanas.'} {cintDue ? 'Toca medirse.' : 'No hace falta hasta dentro de unos días.'}</p>
        <div className="row">
          <input className="inp grow" inputMode="decimal" placeholder="cm" aria-label="Cintura en centímetros" value={cint} onChange={e => setCint(e.target.value)} />
          <button className="btn primary" disabled={!cint} onClick={() => logBody('cintura', cint)}>Guardar</button>
        </div>
      </section>

      <section className="stack">
        <h2>Esta semana vs la anterior</h2>
        <div className="cmp">
          <Cmp label="Peso" value={pesoNow !== undefined ? `${pesoNow} kg` : '—'} delta={fmtDelta(pesoNow, pesoPrev, ' kg')} />
          <Cmp label="Cintura" value={lastCint ? `${lastCint.value} cm` : '—'} delta={fmtDelta(lastCint?.value, prevCint?.value, ' cm')} />
          <Cmp label="Entrenos" value={`${cur.entrenos} de ${plan}`} delta={fmtDelta(cur.entrenos, prev.entrenos)} />
          <Cmp label="Proteína (prom.)" value={cur.prot.days ? `${Math.round(cur.prot.avg)} g` : '—'} delta={prev.prot.days && cur.prot.days ? fmtDelta(Math.round(cur.prot.avg), Math.round(prev.prot.avg), ' g') : null} sub={goal ? `meta ${goal} g` : undefined} />
          <Cmp label="Calorías (prom.)" value={cur.kcal.days ? `${Math.round(cur.kcal.avg)} kcal` : '—'} delta={prev.kcal.days && cur.kcal.days ? fmtDelta(Math.round(cur.kcal.avg), Math.round(prev.kcal.avg), ' kcal') : null} sub={kcalGoal ? `meta ${kcalGoal} kcal` : undefined} />
          <Cmp label="Agua (prom.)" value={cur.agua.days ? `${(cur.agua.avg / 1000).toFixed(1)} L` : '—'} delta={prev.agua.days && cur.agua.days ? fmtDelta(r1(cur.agua.avg / 1000), r1(prev.agua.avg / 1000), ' L') : null} />
          <Cmp label="Chatarra/dulces" value={String(cur.chatarra)} delta={fmtDelta(cur.chatarra, prev.chatarra)} />
        </div>
      </section>

      <section className="card stack">
        <h2>Proteína por día</h2>
        <WeekBars labels={DIAS_CORTO} unit=" g" cur={weekDays(today).map(d => (d <= today ? proteinOf(meals, d) : 0))} prev={weekDays(prevWeek).map(d => proteinOf(meals, d))} />
        <p className="sub">Llena: esta semana. Contorno: la anterior.</p>
      </section>

      <section className="card stack">
        <h2>Tendencia de 3 meses</h2>
        <div><p className="sub">Peso (kg)</p><LineChart pts={wt} unit=" kg" xLabels={[fmtCorto(since), fmtCorto(today)]} /></div>
        <div><p className="sub">Cintura (cm)</p><LineChart pts={ct} unit=" cm" color="var(--selva)" xLabels={[fmtCorto(since), fmtCorto(today)]} /></div>
      </section>

      <section className="card stack">
        <h2>Fuerza</h2>
        {withData.length === 0 ? <p className="sub">Cuando termines entrenamientos, acá vas a ver cómo sube tu peso en cada ejercicio.</p> : (
          <>
            <select className="inp" value={selEx} onChange={e => setExSel(e.target.value)} aria-label="Ejercicio">{withData.map(id => <option key={id} value={id}>{exName(id)}</option>)}</select>
            <LineChart pts={series.map((s, i) => ({ x: i, y: s.kg, label: fmtCorto(s.date) }))} unit=" kg" color="var(--aji)" />
            <p className="sub">Mejor peso por entrenamiento{EJ_MAP[selEx]?.tipo === 'peso' ? '' : ' (este ejercicio no usa peso)'}.</p>
          </>
        )}
      </section>

      <Photos />
    </div>
  )
}

function Cmp({ label, value, delta, sub }: { label: string; value: string; delta: string | null; sub?: string }) {
  return (
    <div className="card"><p className="sub">{label}</p><div className="num" style={{ fontSize: '1.45rem' }}>{value}</div>
      <p className="delta">{delta ? `${delta} vs. antes` : sub ?? ' '}</p></div>
  )
}

function Photos() {
  const photos = useLiveQuery(() => db.photos.orderBy('date').reverse().toArray(), []) ?? []
  const [urls, setUrls] = useState<Record<string, string>>({})
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const m: Record<string, string> = {}
    photos.forEach(p => { m[p.id] = URL.createObjectURL(p.blob) })
    setUrls(m)
    return () => Object.values(m).forEach(URL.revokeObjectURL)
  }, [photos.map(p => p.id).join()]) // eslint-disable-line
  const add = async (f?: File | null) => { if (f) await db.photos.put({ id: uid(), date: new Date().toLocaleDateString('sv-SE'), blob: f }) }
  return (
    <section className="card stack">
      <div className="row between"><h2>Fotos de progreso</h2><button className="btn sm ghost" onClick={() => setOpen(!open)}>{open ? 'Ocultar' : 'Ver'}</button></div>
      <p className="sub">Opcional. Quedan solo en este celular (no se sincronizan).</p>
      <label className="btn block" style={{ cursor: 'pointer' }}>Sacar o elegir foto<input type="file" accept="image/*" hidden onChange={e => { add(e.target.files?.[0]); e.target.value = '' }} /></label>
      {open && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
          {photos.map(p => (
            <div key={p.id} style={{ position: 'relative' }}>
              <img src={urls[p.id]} alt={`Foto del ${p.date}`} style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', borderRadius: 10 }} />
              <span className="pill" style={{ position: 'absolute', left: 4, bottom: 4 }}>{fmtCorto(p.date)}</span>
              <button className="icon-btn" aria-label="Borrar foto" style={{ position: 'absolute', right: 4, top: 4, width: 32, height: 32 }} onClick={() => confirm('¿Borrar esta foto?') && db.photos.delete(p.id)}>✕</button>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function Resumen({ onBack }: { onBack: () => void }) {
  const today = useToday()
  const body = useBody(), meals = useMeals(), water = useWater(), workouts = useWorkouts(), junk = useJunk()
  const goal = useSetting<number | null>('proteinGoal', null)
  const start = addDays(weekStart(today), today === weekStart(today) ? -7 : 0)
  const days = weekDays(start)
  const wk = workoutsInWeek(workouts, start)
  const prot = avgOverLoggedDays(days, d => proteinOf(meals, d)), agua = avgOverLoggedDays(days, d => waterOf(water, d))
  const peso = weekValue(body, 'peso', start), pesoPrev = weekValue(body, 'peso', addDays(start, -7))
  const cint = latestBody(body, 'cintura', days[6])
  return (
    <div className="stack-lg">
      <div className="row between noprint"><button className="btn sm ghost" onClick={onBack}>← Volver</button><button className="btn sm primary" onClick={() => window.print()}>Guardar como PDF / Imprimir</button></div>
      <header><h1>Resumen semanal</h1><p className="sub">Semana del {fmtLargo(days[0])} al {fmtLargo(days[6])}</p></header>
      <div className="card stack">
        <Row k="Peso" v={peso !== undefined ? `${peso} kg${pesoPrev !== undefined ? ` (${fmtDelta(peso, pesoPrev, ' kg')} vs. semana previa)` : ''}` : 'sin dato'} />
        <Row k="Cintura (última)" v={cint ? `${cint.value} cm (${fmtCorto(cint.date)})` : 'sin dato'} />
        <Row k="Entrenamientos" v={`${wk.length} (${wk.filter(w => w.kind === 'gym').length} pesas, ${wk.filter(w => w.kind === 'walk').length} caminatas)`} />
        <Row k="Proteína promedio" v={prot.days ? `${Math.round(prot.avg)} g/día en ${prot.days} días anotados${goal ? ` · meta ${goal} g` : ''}` : 'sin dato'} />
        <Row k="Calorías promedio" v={avgOverLoggedDays(days, d => kcalOf(meals, d)).days ? `${Math.round(avgOverLoggedDays(days, d => kcalOf(meals, d)).avg)} kcal/día` : 'sin dato'} />
        <Row k="Agua promedio" v={agua.days ? `${(agua.avg / 1000).toFixed(1)} L/día` : 'sin dato'} />
        <Row k="Chatarra/dulces" v={String(junkInWeek(junk, start))} />
      </div>
      <div className="card"><h3>Día por día</h3>
        <table style={{ width: '100%', marginTop: 8, borderCollapse: 'collapse', fontSize: '.92rem' }}>
          <thead><tr style={{ textAlign: 'left' }}><th>Día</th><th>Proteína</th><th>Agua</th><th>Entreno</th></tr></thead>
          <tbody>{days.map(d => (
            <tr key={d} style={{ borderTop: '1px solid var(--line)' }}><td>{fmtCorto(d)}</td><td>{Math.round(proteinOf(meals, d))} g</td><td>{(waterOf(water, d) / 1000).toFixed(1)} L</td><td>{workouts.filter(w => w.date === d && w.endedAt).map(w => w.dayName).join(', ') || '—'}</td></tr>))}</tbody>
        </table></div>
      <p className="sub">Generado por SVDA. Datos anotados por mí; no reemplazan una evaluación médica.</p>
    </div>
  )
}
const Row = ({ k, v }: { k: string; v: string }) => <div className="row between" style={{ alignItems: 'flex-start' }}><span className="sub">{k}</span><b style={{ textAlign: 'right' }}>{v}</b></div>
