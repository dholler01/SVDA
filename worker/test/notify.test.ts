import { describe, expect, it } from 'vitest'
import { DEFAULT_NOTIF, applySkips, candidates, localParts, message, type Ctx } from '../src/notify'
import { signJwt, b64u, fromB64u } from '../src/vapid'

// 2026-12-17 es jueves. La Paz = UTC-4.
const at = (h: number, m = 0, day = 17) => Date.UTC(2026, 11, day, h + 4, m)
const days = [{ weekday: 3, name: 'Caminata', kind: 'walk' as const, walkMin: 30 }, { weekday: 0, name: 'Cuerpo completo A', kind: 'gym' as const }, { weekday: 6, name: 'Descanso', kind: 'rest' as const }]
const base = (nowMs: number, over: Partial<Ctx> = {}): Ctx => ({ nowMs, tzOffsetMin: -240, settings: DEFAULT_NOTIF, pauses: [], routineDays: days, sentToday: [], ...over })

describe('recordatorios', () => {
  it('calcula la hora local de La Paz', () => {
    expect(localParts(at(13, 30), -240)).toEqual({ date: '2026-12-17', minutes: 13 * 60 + 30, weekday: 3 })
  })
  it('no manda nada de madrugada', () => {
    const s = { ...DEFAULT_NOTIF, agua: { on: true, time: '03:00' } }
    expect(candidates(base(at(3, 5), { settings: s }))).toEqual([])
    expect(candidates(base(at(5, 0), { settings: s }))).toEqual([])
  })
  it('la hora elegida se corrige a 07:00–21:30', () => {
    const s = { ...DEFAULT_NOTIF, agua: { on: true, time: '04:00' } }
    expect(candidates(base(at(7, 5), { settings: s })).map(m => m.kind)).toContain('agua')
  })
  it('manda a la hora y no antes', () => {
    expect(candidates(base(at(13, 20))).map(m => m.kind)).not.toContain('comida')
    expect(candidates(base(at(13, 31))).map(m => m.kind)).toContain('comida')
  })
  it('no repite lo ya enviado hoy', () => {
    expect(candidates(base(at(13, 40), { sentToday: ['comida'] })).map(m => m.kind)).not.toContain('comida')
  })
  it('si el cron se atrasó, manda hasta 2 h después, no más', () => {
    expect(candidates(base(at(15, 0))).map(m => m.kind)).toContain('comida')
    expect(candidates(base(at(16, 0))).map(m => m.kind)).not.toContain('comida')
  })
  it('peso y resumen solo su día de la semana', () => {
    expect(candidates(base(at(9, 0, 17))).map(m => m.kind)).not.toContain('peso') // jueves
    expect(candidates(base(at(9, 0, 19))).map(m => m.kind)).toContain('peso') // sábado
    expect(candidates(base(at(19, 5, 20))).map(m => m.kind)).toContain('resumen') // domingo
  })
  it('máximo 4 por día', () => {
    const s = { ...DEFAULT_NOTIF, entrenar: { on: true, time: '10:00' }, comida: { on: true, time: '10:00' }, agua: { on: true, time: '10:00' }, peso: { on: true, time: '10:00', weekday: 6 }, resumen: { on: true, time: '10:00', weekday: 6 } }
    const r = candidates(base(at(10, 5, 20), { settings: s }))
    expect(r.length).toBeLessThanOrEqual(4)
    expect(r[0].kind).toBe('resumen')
    expect(candidates(base(at(10, 5, 20), { settings: s, sentToday: ['agua', 'comida', 'peso'] })).length).toBe(1)
  })
  it('en modo pausa solo agua y comida', () => {
    const s = { ...DEFAULT_NOTIF, entrenar: { on: true, time: '10:00' }, comida: { on: true, time: '10:00' }, agua: { on: true, time: '10:00' } }
    const r = candidates(base(at(10, 5), { settings: s, pauses: [{ start: '2026-12-15' }] })).map(m => m.kind)
    expect(r.sort()).toEqual(['agua', 'comida'])
  })
  it('no avisa entrenar si es día de descanso', () => {
    const s = { ...DEFAULT_NOTIF, entrenar: { on: true, time: '10:00' } }
    expect(candidates(base(at(10, 5, 20), { settings: s })).map(m => m.kind)).not.toContain('entrenar')
  })
  it('se saltea lo que ya hiciste', () => {
    const ms = [message('entrenar', false, days[1])!, message('agua', false)!, message('comida', false)!]
    expect(applySkips(ms, { workoutDone: true, waterReached: true, mealsToday: 3 })).toEqual([])
    expect(applySkips(ms, { workoutDone: false, waterReached: false, mealsToday: 1 }).length).toBe(3)
  })
  it('el tono nunca reta ni habla de culpa', () => {
    const bad = /(culpa|fallaste|no cumpliste|gord|engord|deb[eé]s|tenés que|vergüenza|perdiste|otra vez)/i
    for (const k of ['entrenar', 'comida', 'agua', 'peso', 'resumen'] as const)
      for (const p of [true, false]) { const m = message(k, p, days[1]); if (m) expect(`${m.title} ${m.body}`).not.toMatch(bad) }
  })
})

describe('VAPID', () => {
  it('firma un JWT ES256 verificable', async () => {
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])
    const jwk = await crypto.subtle.exportKey('jwk', kp.privateKey)
    const jwt = await signJwt(jwk, 'https://push.example.com', 'mailto:a@b.c', 1_800_000_000)
    const [h, b, s] = jwt.split('.')
    const claims = JSON.parse(new TextDecoder().decode(fromB64u(b)))
    expect(claims).toEqual({ aud: 'https://push.example.com', exp: 1_800_000_000 + 43200, sub: 'mailto:a@b.c' })
    expect(JSON.parse(new TextDecoder().decode(fromB64u(h)))).toEqual({ typ: 'JWT', alg: 'ES256' })
    const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, kp.publicKey, fromB64u(s), new TextEncoder().encode(`${h}.${b}`))
    expect(ok).toBe(true)
    expect(fromB64u(s).length).toBe(64)
    expect(b64u(new Uint8Array([251, 255]))).toBe('-_8')
  })
})
