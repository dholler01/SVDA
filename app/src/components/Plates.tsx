/** La proteína del día como una barra con discos: cada disco se "carga" al llegar a 25/50/75/100% de la meta. */
export default function Plates({ value, goal }: { value: number; goal?: number }) {
  const pct = goal && goal > 0 ? value / goal : 0
  const filled = goal ? Math.min(4, Math.floor(pct * 4 + 0.0001)) : 0
  const partial = goal ? (pct * 4) % 1 : 0
  const plate = (i: number, side: 1 | -1) => {
    const on = i < filled
    const part = i === filled && goal ? partial : 0
    const h = 120 - i * 18
    const x = 150 + side * (34 + i * 20) - (side === 1 ? 0 : 14)
    return (
      <g key={`${side}${i}`}>
        <rect x={x} y={70 - h / 2} width={14} height={h} rx={5} fill="var(--s2)" stroke="var(--line)" />
        <rect x={x} y={70 - h / 2} width={14} height={h} rx={5} fill="var(--aji)" opacity={on ? 1 : part > 0 ? 0.25 + part * 0.5 : 0} />
      </g>
    )
  }
  return (
    <svg className="plates" viewBox="0 0 300 140" role="img" aria-label={goal ? `Proteína ${value} de ${goal} gramos` : `Proteína ${value} gramos`}>
      <rect x="10" y="64" width="280" height="12" rx="6" fill="var(--mut)" opacity=".55" />
      <rect x="132" y="58" width="36" height="24" rx="4" fill="var(--mut)" opacity=".8" />
      {[0, 1, 2, 3].map(i => plate(i, 1))}
      {[0, 1, 2, 3].map(i => plate(i, -1))}
    </svg>
  )
}
