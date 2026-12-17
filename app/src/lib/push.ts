import { db } from './db'

const b64ToU8 = (s: string) => { const p = '='.repeat((4 - (s.length % 4)) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)) }

export const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
export const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as never as { standalone?: boolean }).standalone === true
export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent)

export async function enablePush(): Promise<{ ok: boolean; msg: string }> {
  if (!pushSupported()) return { ok: false, msg: isIOS() ? 'En iPhone primero agregá la app a la pantalla de inicio y abrila desde ahí.' : 'Este navegador no soporta notificaciones push.' }
  const url = ((await db.kv.get('serverUrl'))?.value as string | undefined)?.replace(/\/$/, '')
  const token = (await db.kv.get('serverToken'))?.value as string | undefined
  if (!url || !token) return { ok: false, msg: 'Primero conectá el servidor (más abajo).' }
  const perm = await Notification.requestPermission()
  if (perm !== 'granted') return { ok: false, msg: 'Permiso de notificaciones denegado. Podés activarlo en los ajustes del teléfono.' }
  const reg = await navigator.serviceWorker.ready
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
  const k = await fetch(`${url}/api/push/key`, { headers })
  if (!k.ok) return { ok: false, msg: 'El servidor no tiene las claves de notificaciones configuradas.' }
  const { publicKey } = (await k.json()) as { publicKey: string }
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(publicKey) }))
  const r = await fetch(`${url}/api/push/subscribe`, { method: 'POST', headers, body: JSON.stringify({ subscription: sub.toJSON() }) })
  return r.ok ? { ok: true, msg: 'Notificaciones activadas en este dispositivo.' } : { ok: false, msg: 'No pude registrar este dispositivo.' }
}

export async function disablePush() {
  const reg = await navigator.serviceWorker.ready
  const sub = await reg.pushManager.getSubscription()
  const url = ((await db.kv.get('serverUrl'))?.value as string | undefined)?.replace(/\/$/, '')
  const token = (await db.kv.get('serverToken'))?.value as string | undefined
  if (sub && url && token) await fetch(`${url}/api/push/unsubscribe`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => {})
  await sub?.unsubscribe()
}
export const isSubscribed = async () => pushSupported() && !!(await (await navigator.serviceWorker.ready).pushManager.getSubscription())

export interface NotifKind { on: boolean; time: string; weekday?: number }
export interface NotifSettings { entrenar: NotifKind; comida: NotifKind; agua: NotifKind; peso: NotifKind; resumen: NotifKind }
export const DEFAULT_NOTIF: NotifSettings = {
  entrenar: { on: true, time: '17:30' }, comida: { on: true, time: '13:30' }, agua: { on: true, time: '11:00' },
  peso: { on: true, time: '08:30', weekday: 5 }, resumen: { on: true, time: '19:00', weekday: 6 },
}
export const clampTime = (t: string) => (t < '07:00' ? '07:00' : t > '21:30' ? '21:30' : t)
