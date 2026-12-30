import { useState } from 'react'
import { EJ_MAP, imgUrl } from '../data/exercises'
import { DEMOS } from '../data/demos'
import StickDemo from './StickDemo'

/** Miniatura: el dibujo esquemático propio (funciona siempre); para ejercicios sin dibujo, la foto o un ícono. */
export default function ExImage({ id, n = 0, className = 'ex-ph', alt = '' }: { id: string; n?: number; className?: string; alt?: string }) {
  const [bad, setBad] = useState(false)
  const ex = EJ_MAP[id]
  if (DEMOS[id] && className === 'ex-ph') return <div className="ex-ph" aria-hidden><StickDemo id={id} mini /></div>
  if (!ex || id === 'Caminata' || bad) return <div className={className} aria-hidden>{(ex?.nombre ?? id).slice(0, 2)}</div>
  return <img className={className} src={imgUrl(id, n)} alt={alt} loading="lazy" onError={() => setBad(true)} />
}
