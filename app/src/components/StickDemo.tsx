import { useEffect, useRef, useState } from 'react'
import { DEMOS } from '../data/demos'
import { Figure, FrontFigure, Floor, joints, lerpPose } from '../data/demoEngine'

/** Demostración animada (figura esquemática). mini = pose inicial estática, chica, para listas. */
export default function StickDemo({ id, mini = false, label }: { id: string; mini?: boolean; label?: string }) {
  const d = DEMOS[id]
  const [t, setT] = useState(0)
  const [play, setPlay] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const raf = useRef(0)
  useEffect(() => {
    if (mini || !play) return
    const start = performance.now() - t * 1400 // continúa desde la posición actual
    const loop = (now: number) => {
      const c = ((now - start) / 1000) % 3.2 // 0..3.2 s: ida, pausa, vuelta, pausa
      const k = c < 1.2 ? c / 1.2 : c < 1.6 ? 1 : c < 2.8 ? 1 - (c - 1.6) / 1.2 : 0
      setT(k * k * (3 - 2 * k)) // suavizado
      raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, mini])
  if (!d) return null
  const tt = mini ? 0 : t
  const j = joints(lerpPose(d.a, d.b, tt))
  const view = mini ? '0 0 300 220' : '0 0 300 220'
  return (
    <figure style={{ margin: 0 }}>
      <svg viewBox={view} width="100%" role="img" aria-label={label ?? 'Demostración del ejercicio'} style={{ background: 'var(--s2)', borderRadius: mini ? 12 : 16, display: 'block' }}>
        <Floor />
        {d.front ? <FrontFigure ab={d.front.a + (d.front.b - d.front.a) * tt} weight={d.front.weight} /> : <>{d.draw?.(j, tt)}<Figure j={j} thin={mini} /></>}
        {!mini && <text x="12" y="22" fontSize="12" fontWeight="700" fill="var(--mut)">{tt < 0.5 ? 'Inicio' : 'Final'}</text>}
      </svg>
      {!mini && (
        <div className="row" style={{ marginTop: 8 }}>
          <button className="btn sm" onClick={() => setPlay(!play)} aria-label={play ? 'Pausar animación' : 'Reproducir animación'}>{play ? '❚❚ Pausa' : '▶ Mover'}</button>
          <button className="btn sm ghost" onClick={() => { setPlay(false); setT(0) }}>Inicio</button>
          <button className="btn sm ghost" onClick={() => { setPlay(false); setT(1) }}>Final</button>
        </div>
      )}
    </figure>
  )
}
