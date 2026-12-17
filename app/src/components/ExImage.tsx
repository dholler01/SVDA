import { useState } from 'react'
import { EJ_MAP, imgUrl } from '../data/exercises'

export default function ExImage({ id, n = 0, className = 'ex-ph', alt = '' }: { id: string; n?: number; className?: string; alt?: string }) {
  const [bad, setBad] = useState(false)
  const ex = EJ_MAP[id]
  if (!ex || id === 'Caminata' || bad) return <div className={className} aria-hidden>{(ex?.nombre ?? id).slice(0, 2)}</div>
  return <img className={className === 'ex-ph' ? 'ex-ph' : className} src={imgUrl(id, n)} alt={alt} loading="lazy" onError={() => setBad(true)} />
}
