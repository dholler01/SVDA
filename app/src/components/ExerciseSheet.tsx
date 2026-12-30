import { useState } from 'react'
import { Sheet } from '../lib/ui'
import { EJ_MAP, imgUrl } from '../data/exercises'
import { DEMOS } from '../data/demos'
import StickDemo from './StickDemo'

function Photo({ id, n }: { id: string; n: number }) {
  const [bad, setBad] = useState(false)
  if (bad) return null
  return <img src={imgUrl(id, n)} alt={`Foto de referencia ${n + 1}`} loading="lazy" onError={() => setBad(true)} style={{ width: '100%', borderRadius: 12, aspectRatio: '4/3', objectFit: 'cover', background: 'var(--s2)' }} />
}

export default function ExerciseSheet({ id, onClose, onPick }: { id: string; onClose: () => void; onPick?: (id: string) => void }) {
  const [cur, setCur] = useState(id)
  const ex = EJ_MAP[cur]
  const demo = DEMOS[cur]
  if (!ex) return null
  return (
    <Sheet onClose={onClose} title={ex.nombre}>
      <div className="stack">
        {demo && <StickDemo key={cur} id={cur} label={`${ex.nombre}: demostración animada`} />}
        {demo && (
          <div className="stack" style={{ gap: 8 }}>
            <p><b>Inicio:</b> {demo.inicio}</p>
            <p><b>Final:</b> {demo.final}</p>
          </div>
        )}
        <p className="sub">{ex.musculos.join(' · ')} · {ex.equipo}</p>
        {demo && demo.ajuste.length > 0 && (
          <div className="warn"><h3 style={{ marginBottom: 6 }}>{ex.equipo.toLowerCase().includes('máquina') || ex.equipo.toLowerCase().includes('polea') ? 'Cómo ajustar la máquina' : 'Cómo ponerte'}</h3>
            <ul style={{ paddingLeft: 20, margin: 0 }}>{demo.ajuste.map((a, i) => <li key={i} style={{ marginBottom: 6 }}>{a}</li>)}</ul></div>
        )}
        <div><h3>Paso a paso</h3><ol style={{ paddingLeft: 20, margin: '8px 0 0' }}>{ex.pasos.map((p, i) => <li key={i} style={{ marginBottom: 6 }}>{p}</li>)}</ol></div>
        <div><h3>Errores comunes</h3><ul style={{ paddingLeft: 20, margin: '8px 0 0' }}>{ex.errores.map((p, i) => <li key={i} style={{ marginBottom: 4 }}>{p}</li>)}</ul></div>
        {ex.alternativas.length > 0 && (
          <div><h3>Alternativas</h3>
            <div className="chips">{ex.alternativas.filter(a => EJ_MAP[a]).map(a => <button key={a} className="chip" onClick={() => setCur(a)}>{EJ_MAP[a].nombre}</button>)}</div>
          </div>
        )}
        <div className="row" style={{ alignItems: 'stretch' }}><div className="grow"><Photo id={cur} n={0} /></div><div className="grow"><Photo id={cur} n={1} /></div></div>
        <p className="sub" style={{ fontSize: '.78rem' }}>Dibujos esquemáticos propios: muestran la posición, no reemplazan a un entrenador. La primera vez, pedile al instructor del gym que te muestre el ajuste de la máquina. Fotos de referencia (si cargan): free-exercise-db, derechos de terceros, solo uso personal.</p>
        {onPick && <button className="btn primary block" onClick={() => onPick(cur)}>Elegir este ejercicio</button>}
      </div>
    </Sheet>
  )
}
