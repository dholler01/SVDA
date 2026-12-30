import { useEffect, useMemo, useState } from 'react'
import { useFoods, useJunk, useMeals, useSetting, useToday } from '../lib/hooks'
import { SLOTS, type Food, type Meal, type Slot } from '../lib/types'
import { addDays, fmtLargo, weekDays } from '../lib/dates'
import { addFoodAsMeal, addJunk, addMeal, deleteMeal, repeatYesterday, saveFood, toggleFavorite, undoById } from '../lib/actions'
import { Sheet, useToast } from '../lib/ui'
import { avg, junkInWeek, kcalOf, proteinOf, r1 } from '../lib/logic'
import { OFF_ATTRIBUTION, byBarcode, offToFood, search, type OffProduct } from '../lib/off'
import Scanner from '../components/Scanner'
import QuickMeal from '../components/QuickMeal'
import { IDEAS } from '../data/defaults'
import { db, remove } from '../lib/db'

export default function Comidas({ arg, clearArg }: { arg?: string; clearArg: () => void }) {
  const today = useToday()
  const meals = useMeals(), foods = useFoods(), junk = useJunk()
  const goal = useSetting<number | null>('proteinGoal', null)
  const toast = useToast()
  const [tab, setTab] = useState<'dia' | 'mis' | 'ideas'>('dia')
  const [date, setDate] = useState(today)
  const [quick, setQuick] = useState(false)
  const [off, setOff] = useState(false)
  const [edit, setEdit] = useState<Food | 'nuevo' | null>(null)
  const [mealEdit, setMealEdit] = useState<Meal | null>(null)

  useEffect(() => { if (arg === 'buscar') { setOff(true); clearArg() } }, [arg]) // eslint-disable-line
  const dayMeals = meals.filter(m => m.date === date)
  const total = proteinOf(meals, date)
  const kcalDay = kcalOf(meals, date)
  const kcalGoal = useSetting<number | null>('kcalGoal', null)
  const wkAvg = useMemo(() => { const v = weekDays(date).map(d => proteinOf(meals, d)).filter(x => x > 0); return avg(v) }, [meals, date])
  const jw = junkInWeek(junk, today)
  const repeat = async () => {
    const ids = await repeatYesterday()
    toast(ids.length ? `Repetí ${ids.length} de ayer` : 'Ayer no hay comidas anotadas', ids.length ? () => ids.forEach(i => undoById('meals', i)) : undefined)
  }

  return (
    <div className="stack-lg">
      <header><h1>Comidas</h1></header>
      <div className="chips">
        <button className={`chip ${tab === 'dia' ? 'on' : ''}`} onClick={() => setTab('dia')}>Día</button>
        <button className={`chip ${tab === 'mis' ? 'on' : ''}`} onClick={() => setTab('mis')}>Mis comidas</button>
        <button className={`chip ${tab === 'ideas' ? 'on' : ''}`} onClick={() => setTab('ideas')}>Ideas</button>
      </div>

      {tab === 'dia' && (
        <>
          <div className="row between">
            <button className="icon-btn" aria-label="Día anterior" onClick={() => setDate(addDays(date, -1))}>‹</button>
            <b>{date === today ? 'Hoy' : fmtLargo(date)}</b>
            <button className="icon-btn" aria-label="Día siguiente" disabled={date >= today} onClick={() => setDate(addDays(date, 1))}>›</button>
          </div>
          <div className="card row between">
            <div><p className="sub">Calorías del día</p><div className="num big">{Math.round(kcalDay)}<span className="sub" style={{ fontSize: '1rem' }}> {kcalGoal ? `/ ${kcalGoal} ` : ''}kcal</span></div></div>
            <div style={{ textAlign: 'right' }}><p className="sub">Proteína</p><b className="num" style={{ fontSize: '1.5rem' }}>{r1(total)}{goal ? ` / ${goal}` : ''} g</b></div>
          </div>
          <div className="row">
            <button className="btn primary grow" onClick={() => setQuick(true)}>+ Anotar</button>
            <button className="btn grow" onClick={repeat}>Repetir ayer</button>
            <button className="btn grow" onClick={() => setOff(true)} aria-label="Buscar o escanear">Buscar</button>
          </div>
          {SLOTS.map(s => {
            const ms = dayMeals.filter(m => m.slot === s.id)
            return (
              <section key={s.id} className="card">
                <div className="row between"><h3>{s.label}</h3><span className="sub">{ms.length ? `${Math.round(ms.reduce((a, m) => a + (m.kcal ?? 0), 0))} kcal · ${r1(ms.reduce((a, m) => a + m.protein, 0))} g` : ''}</span></div>
                {ms.length === 0 ? <p className="sub" style={{ marginTop: 4 }}>Sin anotar</p> : (
                  <div className="list">{ms.map(m => (
                    <button key={m.id} className="item" onClick={() => setMealEdit(m)}>
                      <span className="grow">{m.name}<br /><span className="sub">{m.qty}</span></span><span className="row" style={{ gap: 6 }}>{m.kcal ? <span className="pill">{m.kcal} kcal</span> : null}<span className="pill aji">{r1(m.protein)} g</span></span>
                    </button>))}</div>
                )}
              </section>
            )
          })}
          <section className="card row between" aria-label="Chatarra y dulces">
            <div><h3>Chatarra y dulces</h3><p className="sub">Esta semana: <b className="num">{jw}</b></p></div>
            <button className="btn sm" onClick={async () => { const id = await addJunk(); toast('Anotado', () => undoById('junk', id)) }}>+1</button>
          </section>
        </>
      )}

      {tab === 'mis' && (
        <div className="stack">
          <button className="btn primary block" onClick={() => setEdit('nuevo')}>+ Crear plato o comida</button>
          <div className="list">
            {[...foods].sort((a, b) => b.favorite - a.favorite || a.name.localeCompare(b.name)).map(f => (
              <div key={f.id} className="item">
                <button className="icon-btn" aria-label={f.favorite ? 'Quitar favorito' : 'Marcar favorito'} onClick={() => toggleFavorite(f)} style={{ color: f.favorite ? 'var(--aji)' : 'var(--mut)' }}>{f.favorite ? '★' : '☆'}</button>
                <button className="grow" style={{ background: 'none', border: 0, textAlign: 'left', padding: 0 }} onClick={() => setEdit(f)}><b>{f.name}</b><br /><span className="sub">{f.unit}{f.approx ? ' · aprox.' : ''}</span></button>
                <span className="pill aji">{f.protein} g</span>
              </div>
            ))}
          </div>
          <p className="sub">Valores marcados "aprox." son estimaciones de porción típica: editalos según tu plato.</p>
        </div>
      )}

      {tab === 'ideas' && (
        <div className="stack">
          <p className="sub">Ideas fáciles con ingredientes de Santa Cruz. Las proteínas son aproximadas.</p>
          {IDEAS.map(i => (
            <div key={i.titulo} className="card stack">
              <div className="row between"><h3>{i.titulo}</h3><span className="pill aji">{i.proteina}</span></div>
              <p className="sub">{i.tiempo} · {i.ingredientes.join(', ')}</p>
              <p>{i.pasos}</p>
              <button className="btn sm" onClick={() => setEdit({ id: '', name: i.titulo, protein: parseInt(i.proteina.replace(/\D/g, '')) || 0, unit: '1 porción', favorite: 0, source: 'custom', updatedAt: 0 })}>Guardar como mi plato</button>
            </div>
          ))}
        </div>
      )}

      {quick && <QuickMeal date={date} onClose={() => setQuick(false)} onMore={() => { setQuick(false); setOff(true) }} />}
      {off && <OffSheet onClose={() => setOff(false)} />}
      {edit && <FoodEditor food={edit === 'nuevo' ? null : edit} onClose={() => setEdit(null)} />}
      {mealEdit && (
        <Sheet onClose={() => setMealEdit(null)} title={mealEdit.name}>
          <div className="stack">
            <p className="sub">{mealEdit.qty} · {r1(mealEdit.protein)} g de proteína</p>
            <button className="btn block" onClick={async () => { const id = await addMeal({ ...mealEdit, date: today }); toast('Anotado de nuevo hoy', () => undoById('meals', id)); setMealEdit(null) }}>Anotar de nuevo hoy</button>
            <button className="btn ghost block" onClick={async () => { const m = mealEdit; await deleteMeal(m.id); setMealEdit(null); toast('Borrado', () => db.meals.update(m.id, { deleted: 0, updatedAt: Date.now() })) }}>Borrar</button>
          </div>
        </Sheet>
      )}
    </div>
  )
}

function FoodEditor({ food, onClose }: { food: Food | null; onClose: () => void }) {
  const [name, setName] = useState(food?.name ?? '')
  const [protein, setProtein] = useState(food ? String(food.protein) : '')
  const [kcal, setKcal] = useState(food?.kcal ? String(food.kcal) : '')
  const [unit, setUnit] = useState(food?.unit ?? '1 porción')
  const [fav, setFav] = useState(!!food?.favorite)
  const toast = useToast()
  const save = async () => {
    await saveFood({ ...(food?.id ? food : {}), name: name.trim(), protein: parseFloat(protein.replace(',', '.')) || 0, kcal: parseFloat(kcal) || undefined, unit: unit.trim() || '1 porción', favorite: fav ? 1 : 0, approx: false, source: food?.source === 'off' ? 'off' : 'custom' })
    toast('Guardado'); onClose()
  }
  return (
    <Sheet onClose={onClose} title={food?.id ? 'Editar comida' : 'Nueva comida'}>
      <div className="stack">
        <label className="field"><span>Nombre</span><input className="inp" value={name} onChange={e => setName(e.target.value)} placeholder="Ej: Majadito de la abuela" /></label>
        <div className="row">
          <label className="field grow"><span>Proteína (g)</span><input className="inp" inputMode="decimal" value={protein} onChange={e => setProtein(e.target.value)} /></label>
          <label className="field grow"><span>Calorías (opcional)</span><input className="inp" inputMode="numeric" value={kcal} onChange={e => setKcal(e.target.value)} /></label>
        </div>
        <label className="field"><span>Porción</span><input className="inp" value={unit} onChange={e => setUnit(e.target.value)} placeholder="1 plato, 1 unidad, 100 g…" /></label>
        <label className="row"><input type="checkbox" className="toggle" checked={fav} onChange={e => setFav(e.target.checked)} /><span>Favorito</span></label>
        <button className="btn primary block" disabled={!name.trim()} onClick={save}>Guardar</button>
        {food?.id && <button className="link" style={{ color: 'var(--mut)' }} onClick={async () => { await remove(db.foods, food.id); onClose() }}>Borrar de mis comidas</button>}
      </div>
    </Sheet>
  )
}

function OffSheet({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('')
  const [res, setRes] = useState<OffProduct[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [scan, setScan] = useState(false)
  const [code, setCode] = useState('')
  const [pick, setPick] = useState<OffProduct | null>(null)
  const run = async (fn: () => Promise<void>) => { setBusy(true); setMsg(''); try { await fn() } catch (e) { setMsg(e instanceof Error && e.message.startsWith('Esper') ? e.message : 'No pude consultar Open Food Facts (¿sin internet?). Probá más tarde o cargalo a mano.') } finally { setBusy(false) } }
  const doSearch = () => run(async () => { const r = await search(q); setRes(r); if (!r.length) setMsg('Sin resultados. Muchos productos bolivianos no están: podés crearlo a mano en "Mis comidas".') })
  const doCode = (c: string) => { setScan(false); run(async () => { const p = await byBarcode(c); if (p) setPick(p); else setMsg('Ese código no está en Open Food Facts. Cargalo a mano en "Mis comidas".') }) }
  if (pick) return <GramSheet p={pick} onClose={onClose} onBack={() => setPick(null)} />
  return (
    <Sheet onClose={onClose} title="Buscar producto">
      <div className="stack">
        {scan ? <Scanner onCode={doCode} onClose={() => setScan(false)} /> : (
          <>
            <form className="row" onSubmit={e => { e.preventDefault(); doSearch() }}>
              <input className="inp grow" placeholder="Ej: yogur, atún, galletas" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar producto" />
              <button className="btn primary" type="submit" disabled={busy || q.trim().length < 3}>Buscar</button>
            </form>
            <button className="btn block" onClick={() => setScan(true)}>Escanear código de barras</button>
            <form className="row" onSubmit={e => { e.preventDefault(); if (code) doCode(code) }}>
              <input className="inp grow" inputMode="numeric" placeholder="o escribí el código" value={code} onChange={e => setCode(e.target.value)} aria-label="Código de barras" />
              <button className="btn" type="submit" disabled={busy || code.length < 8}>Ir</button>
            </form>
          </>
        )}
        {busy && <p className="sub">Buscando…</p>}
        {msg && <p className="warn">{msg}</p>}
        <div className="list">
          {res?.map(p => (
            <button key={p.barcode + p.name} className="item" onClick={() => setPick(p)}>
              <span className="grow"><b>{p.name}</b><br /><span className="sub">{p.brand ?? ''}</span></span><span className="pill aji">{r1(p.per100.protein)} g/100 g</span>
            </button>
          ))}
        </div>
        <p className="sub" style={{ fontSize: '.78rem' }}>{OFF_ATTRIBUTION}</p>
      </div>
    </Sheet>
  )
}

function GramSheet({ p, onClose, onBack }: { p: OffProduct; onClose: () => void; onBack: () => void }) {
  const [g, setG] = useState(String(p.servingG ?? 100))
  const [slot, setSlot] = useState<Slot>('extras')
  const toast = useToast()
  const grams = parseFloat(g) || 0
  const prot = r1((p.per100.protein * grams) / 100)
  const add = async (fav: boolean) => {
    const f = offToFood(p, grams); f.favorite = fav ? 1 : 0
    await saveFood(f)
    const id = await addFoodAsMeal(f, slot)
    toast(`${f.name} · ${prot} g`, () => undoById('meals', id)); onClose()
  }
  return (
    <Sheet onClose={onClose} title={p.name}>
      <div className="stack">
        <p className="sub">{p.brand} · {r1(p.per100.protein)} g de proteína por 100 g {p.serving ? `· porción: ${p.serving}` : ''}</p>
        <label className="field"><span>¿Cuántos gramos comiste?</span><input autoFocus className="inp" inputMode="decimal" value={g} onChange={e => setG(e.target.value)} /></label>
        <div className="chips">{SLOTS.map(s => <button key={s.id} className={`chip ${slot === s.id ? 'on' : ''}`} onClick={() => setSlot(s.id)}>{s.label}</button>)}</div>
        <p className="num" style={{ fontSize: '1.6rem' }}>{prot} g de proteína</p>
        <button className="btn primary block" disabled={!grams} onClick={() => add(false)}>Anotar</button>
        <button className="btn block" disabled={!grams} onClick={() => add(true)}>Anotar y guardar como favorito</button>
        <button className="link" onClick={onBack}>Volver</button>
        <p className="sub" style={{ fontSize: '.78rem' }}>{OFF_ATTRIBUTION}</p>
      </div>
    </Sheet>
  )
}
