import { useMemo, useState } from 'react'
import { Sheet, useToast } from '../lib/ui'
import { useFoods, useMeals } from '../lib/hooks'
import { addFoodAsMeal, addMeal, defaultSlot, undoById } from '../lib/actions'
import { SLOTS, type Food, type Slot } from '../lib/types'
import { r1 } from '../lib/logic'

/** Anotar comida en pocos toques: favoritos y recientes arriba; si no, solo proteína. */
export default function QuickMeal({ onClose, onMore, date }: { onClose: () => void; onMore?: () => void; date?: string }) {
  const foods = useFoods()
  const meals = useMeals()
  const toast = useToast()
  const [slot, setSlot] = useState<Slot>(defaultSlot())
  const [manual, setManual] = useState(false)
  const [name, setName] = useState('')
  const [prot, setProt] = useState('')
  const [kc, setKc] = useState('')
  const [q, setQ] = useState('')

  const quick = useMemo(() => {
    const count = new Map<string, number>()
    meals.forEach(m => m.foodId && count.set(m.foodId, (count.get(m.foodId) ?? 0) + 1))
    const byFreq = [...foods].sort((a, b) => (count.get(b.id) ?? 0) - (count.get(a.id) ?? 0))
    const favs = foods.filter(f => f.favorite)
    const rest = byFreq.filter(f => !f.favorite)
    const all = [...favs, ...rest]
    const t = q.trim().toLowerCase()
    return (t ? all.filter(f => f.name.toLowerCase().includes(t)) : all).slice(0, t ? 30 : 12)
  }, [foods, meals, q])

  const add = async (f: Food) => {
    const id = await addFoodAsMeal(f, slot, 1, date)
    toast(`${f.name} · ${f.protein} g`, () => undoById('meals', id))
    onClose()
  }
  const addManual = async () => {
    const p = parseFloat(prot.replace(',', '.')) || 0
    const k = parseFloat(kc.replace(',', '.'))
    if (!(p > 0) && !(k > 0)) return
    const id = await addMeal({ slot, name: name.trim() || 'Comida', protein: r1(p), kcal: k > 0 ? Math.round(k) : undefined, date })
    toast(`Anotado${k > 0 ? ` · ${Math.round(k)} kcal` : ''}${p > 0 ? ` · ${r1(p)} g de proteína` : ''}`, () => undoById('meals', id))
    onClose()
  }

  return (
    <Sheet onClose={onClose} title="Anotar comida">
      <div className="stack">
        <div className="chips" role="tablist" aria-label="Franja">
          {SLOTS.map(s => <button key={s.id} className={`chip ${slot === s.id ? 'on' : ''}`} onClick={() => setSlot(s.id)}>{s.label}</button>)}
        </div>
        {!manual ? (
          <>
            <input className="inp" placeholder="Buscar en mis comidas…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar en mis comidas" />
            <div className="list">
              {quick.map(f => (
                <button key={f.id} className="item" onClick={() => add(f)}>
                  <span className="grow"><b>{f.favorite ? '★ ' : ''}{f.name}</b><br /><span className="sub">{f.unit}{f.approx ? ' · aprox.' : ''}</span></span>
                  <span className="row" style={{ gap: 6 }}>{f.kcal ? <span className="pill">{f.kcal} kcal</span> : null}<span className="pill aji">{f.protein} g</span></span>
                </button>
              ))}
              {quick.length === 0 && <p className="sub" style={{ padding: 12 }}>No hay coincidencias. Usá "Otra cosa" para anotar solo la proteína.</p>}
            </div>
            <div className="row">
              <button className="btn grow" onClick={() => setManual(true)}>Otra cosa</button>
              {onMore && <button className="btn ghost grow" onClick={onMore}>Buscar / escanear</button>}
            </div>
          </>
        ) : (
          <>
            <label className="field"><span>Qué comiste (opcional)</span><input className="inp" value={name} onChange={e => setName(e.target.value)} placeholder="Ej: almuerzo en casa" /></label>
            <label className="field"><span>Proteína (g, opcional)</span><input autoFocus className="inp" inputMode="decimal" value={prot} onChange={e => setProt(e.target.value)} placeholder="0" /></label>
            <label className="field"><span>Calorías (kcal, opcional)</span><input className="inp" inputMode="numeric" value={kc} onChange={e => setKc(e.target.value)} placeholder="0" /></label>
            <div className="chips" aria-label="Valores rápidos">{[5, 10, 15, 20, 25, 30, 40].map(n => <button key={n} className="chip" onClick={() => setProt(String(n))}>{n} g</button>)}</div>
            <div className="row">
              <button className="btn ghost" onClick={() => setManual(false)}>Volver</button>
              <button className="btn primary grow" disabled={!prot && !kc} onClick={addManual}>Anotar</button>
            </div>
          </>
        )}
      </div>
    </Sheet>
  )
}
