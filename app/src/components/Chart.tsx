/** Gráfico de línea simple en SVG (sin librerías). */
export interface Pt { x: number; y: number; label?: string }
export default function LineChart({ pts, unit = '', height = 150, color = 'var(--agua)', xLabels }: { pts: Pt[]; unit?: string; height?: number; color?: string; xLabels?: [string, string] }) {
  if (pts.length === 0) return <p className="sub">Todavía no hay datos para el gráfico.</p>
  const W = 320, H = height, P = { l: 34, r: 10, t: 12, b: 22 }
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y)
  const x0 = Math.min(...xs), x1 = Math.max(...xs)
  let y0 = Math.min(...ys), y1 = Math.max(...ys)
  if (y0 === y1) { y0 -= 1; y1 += 1 }
  const padY = (y1 - y0) * 0.15; y0 -= padY; y1 += padY
  const X = (x: number) => P.l + (x1 === x0 ? (W - P.l - P.r) / 2 : ((x - x0) / (x1 - x0)) * (W - P.l - P.r))
  const Y = (y: number) => P.t + (1 - (y - y0) / (y1 - y0)) * (H - P.t - P.b)
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('')
  const ticks = [y0 + padY, (y0 + y1) / 2, y1 - padY]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Gráfico de tendencia">
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={P.l} x2={W - P.r} y1={Y(t)} y2={Y(t)} stroke="var(--line)" strokeDasharray="3 4" />
          <text x={P.l - 6} y={Y(t) + 4} textAnchor="end" fontSize="10" fill="var(--mut)">{Math.round(t * 10) / 10}</text>
        </g>
      ))}
      <path d={d} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((p, i) => <circle key={i} cx={X(p.x)} cy={Y(p.y)} r={i === pts.length - 1 ? 5 : 3} fill={color}><title>{`${p.label ?? ''} ${p.y}${unit}`}</title></circle>)}
      {xLabels && <>
        <text x={P.l} y={H - 4} fontSize="10" fill="var(--mut)">{xLabels[0]}</text>
        <text x={W - P.r} y={H - 4} fontSize="10" fill="var(--mut)" textAnchor="end">{xLabels[1]}</text>
      </>}
    </svg>
  )
}
