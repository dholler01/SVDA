/** Barras por día: esta semana (llenas) y la anterior (contorno), para ver el ritmo de un vistazo. */
export default function WeekBars({ cur, prev, labels, unit = '' }: { cur: number[]; prev: number[]; labels: string[]; unit?: string }) {
  const max = Math.max(1, ...cur, ...prev)
  const W = 320, H = 110, bw = 16, gap = (W - 7 * bw * 2) / 8
  return (
    <svg viewBox={`0 0 ${W} ${H + 16}`} width="100%" role="img" aria-label={`Valores por día, esta semana y la anterior${unit ? ' (' + unit + ')' : ''}`}>
      {labels.map((l, i) => {
        const x = gap + i * (bw * 2 + gap)
        const h1 = (cur[i] / max) * H, h0 = (prev[i] / max) * H
        return (
          <g key={i}>
            <rect x={x} y={H - h0} width={bw} height={Math.max(h0, 0)} rx={4} fill="none" stroke="var(--mut)" strokeWidth="1.5"><title>{`Semana anterior: ${Math.round(prev[i])}${unit}`}</title></rect>
            <rect x={x + bw + 2} y={H - h1} width={bw} height={Math.max(h1, 0)} rx={4} fill="var(--aji)"><title>{`Esta semana: ${Math.round(cur[i])}${unit}`}</title></rect>
            <text x={x + bw} y={H + 13} textAnchor="middle" fontSize="11" fill="var(--mut)">{l}</text>
          </g>
        )
      })}
    </svg>
  )
}
