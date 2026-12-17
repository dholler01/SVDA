import { useState } from 'react'
import { Sheet } from '../lib/ui'
import { EJ_MAP } from '../data/exercises'
import ExImage from './ExImage'

export default function ExerciseSheet({ id, onClose, onPick }: { id: string; onClose: () => void; onPick?: (id: string) => void }) {
  const [cur, setCur] = useState(id)
  const ex = EJ_MAP[cur]
  if (!ex) return null
  return (
    <Sheet onClose={onClose} title={ex.nombre}>
      <div className="stack">
        <div className="row" style={{ alignItems: 'stretch' }}>
          <div className="grow"><ExImage id={cur} n={0} className="eximg" alt={`${ex.nombre}, posición inicial`} /></div>
          <div className="grow"><ExImage id={cur} n={1} className="eximg" alt={`${ex.nombre}, posición final`} /></div>
        </div>
        <p className="sub">{ex.musculos.join(' · ')} · {ex.equipo}</p>
        <div><h3>Cómo se hace</h3><ol style={{ paddingLeft: 20, margin: '8px 0 0' }}>{ex.pasos.map((p, i) => <li key={i} style={{ marginBottom: 6 }}>{p}</li>)}</ol></div>
        <div><h3>Errores comunes</h3><ul style={{ paddingLeft: 20, margin: '8px 0 0' }}>{ex.errores.map((p, i) => <li key={i} style={{ marginBottom: 4 }}>{p}</li>)}</ul></div>
        {ex.alternativas.length > 0 && (
          <div><h3>Alternativas</h3>
            <div className="chips">{ex.alternativas.filter(a => EJ_MAP[a]).map(a => <button key={a} className="chip" onClick={() => setCur(a)}>{EJ_MAP[a].nombre}</button>)}</div>
          </div>
        )}
        <p className="sub" style={{ fontSize: '.78rem' }}>Datos: free-exercise-db (dominio público). Fotos cargadas desde su sitio, con derechos de terceros; solo uso personal.</p>
        {onPick && <button className="btn primary block" onClick={() => onPick(cur)}>Elegir este ejercicio</button>}
      </div>
    </Sheet>
  )
}
