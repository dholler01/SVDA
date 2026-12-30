import type { ReactNode } from 'react'

// Motor de figuras esquemáticas (vista lateral, mirando a la derecha). Ángulos en grados, 0 = hacia abajo,
// 90 = hacia adelante (derecha), 180 = hacia arriba, -90 = hacia atrás (izquierda).
export type P2 = [number, number]
export interface Pose {
  /** punto fijo: el tobillo de la pierna cercana, o la cadera */
  anchor: 'ankle' | 'hip'
  at: P2
  torso: number
  arm: [number, number]   // brazo cercano: [húmero, antebrazo]
  leg: [number, number]   // pierna cercana: [muslo, pierna]
  rear?: [number, number] // pierna lejana (si falta, igual a la cercana)
  far?: [number, number]  // brazo lejano (si falta, igual al cercano)
  foot?: number
  /** si se indica, el brazo cercano llega a este punto (cinemática inversa); bend = lado del codo */
  hand?: P2
  bend?: 1 | -1
  lift?: number // levantar el punto de anclaje (talones)
}
export interface Joints { hip: P2; knee: P2; ankle: P2; toe: P2; shoulder: P2; elbow: P2; wrist: P2; head: P2; rKnee: P2; rAnkle: P2; rToe: P2; fElbow: P2; fWrist: P2; torsoDir: number }

const R = Math.PI / 180
const D = (a: number): P2 => [Math.sin(a * R), Math.cos(a * R)]
const add = (p: P2, v: P2, k = 1): P2 => [p[0] + v[0] * k, p[1] + v[1] * k]
export const LEN = { torso: 60, neck: 18, u: 32, f: 30, th: 42, sh: 42, foot: 14 }

function ik(S: P2, H: P2, bend: 1 | -1): [number, number, P2] {
  const dx = H[0] - S[0], dy = H[1] - S[1]
  let d = Math.hypot(dx, dy)
  d = Math.min(d, LEN.u + LEN.f - 0.5); d = Math.max(d, 8)
  const phi = Math.atan2(dx, dy) / R
  const a = Math.acos(Math.max(-1, Math.min(1, (LEN.u ** 2 + d ** 2 - LEN.f ** 2) / (2 * LEN.u * d)))) / R
  const a1 = phi + bend * a
  const E = add(S, D(a1), LEN.u)
  const a2 = Math.atan2(H[0] - E[0], H[1] - E[1]) / R
  return [a1, a2, E]
}

export function joints(p: Pose): Joints {
  const [t1, t2] = p.leg
  const [r1, r2] = p.rear ?? p.leg
  let hip: P2
  if (p.anchor === 'ankle') hip = [p.at[0] - LEN.th * D(t1)[0] - LEN.sh * D(t2)[0], p.at[1] - LEN.th * D(t1)[1] - LEN.sh * D(t2)[1] - (p.lift ?? 0)]
  else hip = [p.at[0], p.at[1]]
  const knee = add(hip, D(t1), LEN.th), ankle = add(knee, D(t2), LEN.sh)
  const toe = add(ankle, D(p.foot ?? 90), LEN.foot)
  const rKnee = add(hip, D(r1), LEN.th), rAnkle = add(rKnee, D(r2), LEN.sh)
  const rToe = add(rAnkle, D(p.foot ?? 90), LEN.foot)
  const shoulder = add(hip, D(p.torso), LEN.torso)
  const head = add(shoulder, D(p.torso), LEN.neck)
  let [a1, a2] = p.arm
  let elbow: P2
  let wrist: P2
  if (p.hand) { const r = ik(shoulder, p.hand, p.bend ?? 1); a1 = r[0]; a2 = r[1]; elbow = r[2]; wrist = p.hand } else { elbow = add(shoulder, D(a1), LEN.u); wrist = add(elbow, D(a2), LEN.f) }
  const [f1, f2] = p.far ?? [a1, a2]
  const fElbow = add(shoulder, D(f1), LEN.u), fWrist = add(fElbow, D(f2), LEN.f)
  return { hip, knee, ankle, toe, shoulder, elbow, wrist, head, rKnee, rAnkle, rToe, fElbow, fWrist, torsoDir: p.torso }
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const mix2 = (a: [number, number], b: [number, number], t: number): [number, number] => [mix(a[0], b[0], t), mix(a[1], b[1], t)]
export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  return {
    anchor: a.anchor, at: mix2(a.at, b.at, t), torso: mix(a.torso, b.torso, t), arm: mix2(a.arm, b.arm, t), leg: mix2(a.leg, b.leg, t),
    rear: a.rear || b.rear ? mix2(a.rear ?? a.leg, b.rear ?? b.leg, t) : undefined,
    far: a.far || b.far ? mix2(a.far ?? a.arm, b.far ?? b.arm, t) : undefined,
    foot: mix(a.foot ?? 90, b.foot ?? 90, t), lift: mix(a.lift ?? 0, b.lift ?? 0, t),
    hand: a.hand && b.hand ? mix2(a.hand, b.hand, t) : a.hand ?? b.hand, bend: a.bend ?? b.bend,
  }
}

export interface Demo {
  a: Pose
  b: Pose
  /** equipo dibujado según las articulaciones en cada instante */
  draw?: (j: Joints, t: number) => ReactNode
  /** vista de frente (para elevaciones laterales) */
  front?: { a: number; b: number; weight?: boolean }
  inicio: string
  final: string
  ajuste: string[]
}

// ---------- equipo ----------
const EQ = 'var(--mut)'
export const Floor = () => <line x1="10" y1="200" x2="290" y2="200" stroke="var(--line)" strokeWidth="3" strokeLinecap="round" />
export const Weight = ({ p, r = 8 }: { p: P2; r?: number }) => <g><circle cx={p[0]} cy={p[1]} r={r} fill="var(--agua)" stroke="var(--bg)" strokeWidth="2" /><circle cx={p[0]} cy={p[1]} r="2" fill="var(--bg)" /></g>
export const Bench = ({ x1, x2, y, h = 40 }: { x1: number; x2: number; y: number; h?: number }) => <g><rect x={x1} y={y} width={x2 - x1} height="9" rx="4" fill={EQ} />{[x1 + 8, x2 - 8].map(x => <line key={x} x1={x} y1={y + 9} x2={x} y2={Math.min(200, y + h)} stroke={EQ} strokeWidth="4" />)}</g>
export const Seat = ({ hip, back = 8, tall = 90, lenSeat = 52 }: { hip: P2; back?: number; tall?: number; lenSeat?: number }) => {
  const top = add(hip, D(180 + back), tall)
  const seatY = hip[1] + 10
  return <g stroke={EQ} strokeLinecap="round"><line x1={hip[0] - 8 + 0} y1={hip[1] + 6} x2={top[0] - 8} y2={top[1]} strokeWidth="9" /><line x1={hip[0] - 10} y1={seatY} x2={hip[0] + lenSeat} y2={seatY} strokeWidth="9" /><line x1={hip[0] + 8} y1={seatY + 4} x2={hip[0] + 8} y2="200" strokeWidth="5" opacity=".6" /></g>
}
export const Cable = ({ from, to, stack = true }: { from: P2; to: P2; stack?: boolean }) => (
  <g stroke={EQ} strokeLinecap="round">
    <circle cx={from[0]} cy={from[1]} r="6" fill="none" strokeWidth="3" />
    <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} strokeWidth="2" strokeDasharray="1 0" />
    {stack && <rect x={from[0] > 150 ? 268 : 12} y="40" width="18" height="150" rx="3" fill="none" strokeWidth="3" opacity=".5" />}
  </g>
)
export const Pad = ({ a, b, w = 9 }: { a: P2; b: P2; w?: number }) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={EQ} strokeWidth={w} strokeLinecap="round" opacity=".85" />
export const Roller = ({ p, r = 7 }: { p: P2; r?: number }) => <circle cx={p[0]} cy={p[1]} r={r} fill={EQ} />

// ---------- figura ----------
export function Figure({ j, thin }: { j: Joints; thin?: boolean }) {
  const sw = thin ? 5 : 7
  const seg = (a: P2, b: P2, c: string, o = 1, w = sw) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round" opacity={o} />
  return (
    <g>
      {seg(j.hip, j.rKnee, 'var(--aji)', 0.4)}{seg(j.rKnee, j.rAnkle, 'var(--aji)', 0.4)}{seg(j.rAnkle, j.rToe, 'var(--aji)', 0.4)}
      {seg(j.shoulder, j.fElbow, 'var(--tx)', 0.35)}{seg(j.fElbow, j.fWrist, 'var(--tx)', 0.35)}
      {seg(j.hip, j.shoulder, 'var(--tx)', 1, sw + 3)}
      <circle cx={j.head[0]} cy={j.head[1]} r="10" fill="var(--tx)" />
      {seg(j.hip, j.knee, 'var(--aji)')}{seg(j.knee, j.ankle, 'var(--aji)')}{seg(j.ankle, j.toe, 'var(--aji)')}
      {seg(j.shoulder, j.elbow, 'var(--tx)')}{seg(j.elbow, j.wrist, 'var(--tx)')}
      {[j.shoulder, j.elbow, j.hip, j.knee].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="3.2" fill="var(--bg)" opacity=".7" />)}
    </g>
  )
}

export function FrontFigure({ ab, weight }: { ab: number; weight?: boolean }) {
  // vista de frente: brazos abriéndose hacia los costados
  const cx = 150, sy = 70, hy = 130
  const L = (side: 1 | -1) => {
    const sh: P2 = [cx + side * 22, sy]
    const el: P2 = [sh[0] + side * Math.sin(ab * R) * 32, sh[1] + Math.cos(ab * R) * 32]
    const ab2 = Math.max(0, ab - 12)
    const wr: P2 = [el[0] + side * Math.sin(ab2 * R) * 30, el[1] + Math.cos(ab2 * R) * 30]
    return { sh, el, wr }
  }
  const l = L(-1), r = L(1)
  const line = (a: P2, b: P2, c: string, w = 7) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round" />
  return (
    <g>
      {line([cx - 11, hy], [cx - 13, 200], 'var(--aji)')}{line([cx + 11, hy], [cx + 13, 200], 'var(--aji)')}
      {line([cx - 22, sy], [cx - 11, hy], 'var(--tx)', 10)}{line([cx + 22, sy], [cx + 11, hy], 'var(--tx)', 10)}{line([cx - 22, sy], [cx + 22, sy], 'var(--tx)', 9)}{line([cx - 11, hy], [cx + 11, hy], 'var(--tx)', 9)}
      <circle cx={cx} cy={sy - 22} r="11" fill="var(--tx)" />
      {line(l.sh, l.el, 'var(--tx)')}{line(l.el, l.wr, 'var(--tx)')}{line(r.sh, r.el, 'var(--tx)')}{line(r.el, r.wr, 'var(--tx)')}
      {weight && <><Weight p={l.wr} r={7} /><Weight p={r.wr} r={7} /></>}
    </g>
  )
}
export { D, add }
