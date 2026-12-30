import { DEMOS } from '../data/demos'
import { EJ_MAP } from '../data/exercises'
import { Figure, FrontFigure, Floor, joints } from '../data/demoEngine'
// Solo desarrollo: hoja de contacto con pose inicial y final de cada ejercicio (#demos)
export default function DemoSheet() {
  return (
    <div data-sheet style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6, padding: 8, background: '#0E1522' }}>
      {Object.entries(DEMOS).flatMap(([id, d]) => [d.a, d.b].map((p, i) => {
        const j = joints(p)
        return (
          <svg key={id + i} viewBox="0 0 300 220" style={{ background: '#202B42', borderRadius: 8 }}>
            <Floor />{d.front ? <FrontFigure ab={i ? d.front.b : d.front.a} weight /> : <>{d.draw?.(j, i)}<Figure j={j} /></>}
            <text x="8" y="16" fontSize="11" fill="#fff">{(EJ_MAP[id]?.nombre ?? id).slice(0, 30)} {i ? 'FINAL' : 'INICIO'}</text>
          </svg>
        )
      }))}
    </div>
  )
}
