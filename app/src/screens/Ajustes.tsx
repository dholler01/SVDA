import { useEffect, useRef, useState } from 'react'
import { db, setSetting } from '../lib/db'
import { useIsPaused, useKv, useSetting } from '../lib/hooks'
import { endPause, startPause } from '../lib/actions'
import { buildBackup, downloadJson, importBackup, validateBackup } from '../lib/backup'
import { syncNow } from '../lib/sync'
import { DEFAULT_NOTIF, clampTime, disablePush, enablePush, isIOS, isStandalone, isSubscribed, type NotifSettings } from '../lib/push'
import { DIAS } from '../lib/dates'
import { useToast } from '../lib/ui'

export default function Ajustes() {
  const toast = useToast()
  const paused = useIsPaused()
  const goal = useSetting<number | null>('proteinGoal', null)
  const waterGoal = useSetting<number>('waterGoal', 2000)
  const glass = useSetting<number>('glassMl', 250)
  const bottle = useSetting<number>('bottleMl', 500)
  const weighDay = useSetting<number>('weighDay', 5)
  const theme = useKv<string>('theme', 'dark')
  const notif = useSetting<NotifSettings>('notif', DEFAULT_NOTIF)
  const url = useKv<string>('serverUrl', '')
  const token = useKv<string>('serverToken', '')
  const lastSync = useKv<number>('lastSyncAt', 0)
  const lastExport = useKv<number>('lastExport', 0)
  const kcalGoal = useSetting<number | null>('kcalGoal', null)
  const [kg, setKg] = useState('')
  const [pg, setPg] = useState('')
  const [u, setU] = useState('')
  const [t, setT] = useState('')
  const [msg, setMsg] = useState('')
  const [sub, setSub] = useState(false)
  const [photos, setPhotos] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  useEffect(() => { setPg(goal ? String(goal) : '') }, [goal])
  useEffect(() => { setKg(kcalGoal ? String(kcalGoal) : '') }, [kcalGoal])
  useEffect(() => { setU(url); setT(token) }, [url, token])
  useEffect(() => { isSubscribed().then(setSub).catch(() => {}) }, [])

  const setN = (k: keyof NotifSettings, p: Partial<NotifSettings[keyof NotifSettings]>) => setSetting('notif', { ...notif, [k]: { ...notif[k], ...p } })
  const labels: Record<keyof NotifSettings, string> = { entrenar: 'Entrenar', comida: 'Anotar comida', agua: 'Tomar agua', peso: 'Pesarme (semanal)', resumen: 'Resumen del domingo' }
  const dailyOn = (['entrenar', 'comida', 'agua'] as const).filter(k => notif[k].on).length

  return (
    <div className="stack-lg">
      <header><h1>Ajustes</h1></header>

      <section className="card stack">
        <h2>Modo "parciales o enfermo"</h2>
        <p className="sub">Pausa la racha y deja solo lo mínimo: agua y una comida decente. Cuando vuelvas, seguís desde donde estabas.</p>
        {paused ? <button className="btn good block" onClick={() => { endPause(); toast('Volviste al ritmo normal') }}>Volver al ritmo normal</button>
          : <button className="btn block" onClick={() => { startPause(); toast('Pausa activada. Cuidate.') }}>Activar pausa</button>}
      </section>

      <section className="card stack">
        <h2>Metas</h2>
        <label className="field"><span>Proteína diaria (g), según tu doctora o nutricionista</span>
          <div className="row"><input className="inp grow" inputMode="numeric" value={pg} placeholder="Sin meta" onChange={e => setPg(e.target.value)} />
            <button className="btn" onClick={() => { const n = parseInt(pg); setSetting('proteinGoal', n > 0 ? n : null); toast('Guardado') }}>Guardar</button></div></label>
        <label className="field"><span>Calorías diarias (kcal), opcional</span>
          <div className="row"><input className="inp grow" inputMode="numeric" value={kg} placeholder="Sin meta (solo contar)" onChange={e => setKg(e.target.value)} />
            <button className="btn" onClick={() => { const n = parseInt(kg); setSetting('kcalGoal', n > 0 ? n : null); toast('Guardado') }}>Guardar</button></div></label>
        <p className="sub">La app no calcula ni sugiere cifras de dieta. Si no tenés meta, igual cuenta las kcal del día.</p>
        <div className="row">
          <label className="field grow"><span>Agua meta (ml)</span><input className="inp" inputMode="numeric" defaultValue={waterGoal} onBlur={e => setSetting('waterGoal', parseInt(e.target.value) || 2000)} /></label>
          <label className="field grow"><span>Vaso (ml)</span><input className="inp" inputMode="numeric" defaultValue={glass} onBlur={e => setSetting('glassMl', parseInt(e.target.value) || 250)} /></label>
          <label className="field grow"><span>Botella (ml)</span><input className="inp" inputMode="numeric" defaultValue={bottle} onBlur={e => setSetting('bottleMl', parseInt(e.target.value) || 500)} /></label>
        </div>
        <label className="field"><span>Día de pesada semanal</span>
          <select className="inp" value={weighDay} onChange={e => setSetting('weighDay', +e.target.value)}>{DIAS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></label>
      </section>

      <section className="card stack">
        <h2>Notificaciones</h2>
        <p className="sub">Máximo 4 por día, entre las 7:00 y las 21:30. Tono tranquilo. Requieren el servidor conectado (abajo).</p>
        {isIOS() && !isStandalone() && <p className="warn">En iPhone solo funcionan si agregás la app a la pantalla de inicio: abrí esta página en Safari → botón Compartir → "Agregar a pantalla de inicio" → abrí la app desde el ícono.</p>}
        {(Object.keys(labels) as (keyof NotifSettings)[]).map(k => (
          <div key={k} className="row between" style={{ minHeight: 56 }}>
            <label className="row grow"><input type="checkbox" className="toggle" checked={notif[k].on} onChange={e => setN(k, { on: e.target.checked })} aria-label={labels[k]} /><span>{labels[k]}</span></label>
            {(k === 'peso' || k === 'resumen') && <select className="inp" style={{ width: 'auto', minHeight: 44 }} aria-label={`Día ${labels[k]}`} value={notif[k].weekday ?? 6} onChange={e => setN(k, { weekday: +e.target.value })}>{DIAS.map((d, i) => <option key={d} value={i}>{d.slice(0, 3)}</option>)}</select>}
            <input type="time" className="inp" style={{ width: 118, minHeight: 44 }} aria-label={`Hora ${labels[k]}`} value={notif[k].time} onChange={e => setN(k, { time: clampTime(e.target.value || '12:00') })} />
          </div>
        ))}
        {dailyOn > 3 && <p className="sub">Hay demasiadas activas: se enviarán como máximo 4 por día.</p>}
        <button className="btn block" onClick={async () => { const r = sub ? (await disablePush(), { ok: true, msg: 'Notificaciones desactivadas en este dispositivo.' }) : await enablePush(); setMsg(r.msg); setSub(await isSubscribed().catch(() => false)) }}>
          {sub ? 'Desactivar en este dispositivo' : 'Activar en este dispositivo'}</button>
        {sub && <button className="btn ghost block" onClick={async () => { const r = await fetch(`${url.replace(/\/$/, '')}/api/notify/test`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } }).catch(() => null); setMsg(r?.ok ? 'Prueba enviada: debería llegarte en unos segundos.' : 'No pude enviar la prueba.') }}>Enviar notificación de prueba</button>}
      </section>

      <section className="card stack">
        <h2>Servidor (sync y notificaciones)</h2>
        <p className="sub">Opcional: la app funciona completa sin esto. {lastSync ? `Última sincronización: ${new Date(lastSync).toLocaleString('es-BO')}` : ''}</p>
        <label className="field"><span>Dirección</span><input className="inp" inputMode="url" autoCapitalize="none" placeholder="https://svda.tu-cuenta.workers.dev" value={u} onChange={e => setU(e.target.value)} /></label>
        <label className="field"><span>Clave de acceso</span><input className="inp" type="password" autoComplete="off" value={t} onChange={e => setT(e.target.value)} /></label>
        <button className="btn block" onClick={async () => { await db.kv.put({ key: 'serverUrl', value: u.trim() }); await db.kv.put({ key: 'serverToken', value: t.trim() }); const r = await syncNow(); setMsg(r.msg) }}>Guardar y sincronizar</button>
      </section>

      <section className="card stack">
        <h2>Mis datos</h2>
        <label className="row"><input type="checkbox" className="toggle" checked={photos} onChange={e => setPhotos(e.target.checked)} /><span>Incluir fotos de progreso</span></label>
        <p className="sub">{lastExport ? `Último respaldo: ${new Date(lastExport).toLocaleDateString('es-BO')}` : 'Todavía no hiciste un respaldo. Un archivo de respaldo cada tanto te cuida los datos si cambiás de teléfono.'}</p>
        <button className="btn block" onClick={async () => { downloadJson(await buildBackup(photos)); await db.kv.put({ key: 'lastExport', value: Date.now() }); toast(import.meta.env.VITE_ARTIFACT ? 'Respaldo copiado: pegalo en un archivo o nota' : 'Respaldo descargado') }}>Exportar todo</button>
        <button className="btn block" onClick={() => file.current?.click()}>Importar respaldo</button>
        <input ref={file} type="file" accept="application/json" hidden onChange={async e => {
          const f = e.target.files?.[0]; e.target.value = ''
          if (!f) return
          try { const j = JSON.parse(await f.text()); if (!validateBackup(j)) throw new Error(); const n = await importBackup(j); setMsg(`Importado: ${n} registros`) } catch { setMsg('Ese archivo no parece un respaldo de SVDA.') }
        }} />
      </section>

      <section className="card stack">
        <h2>Apariencia</h2>
        <div className="chips">{[['dark', 'Oscuro'], ['light', 'Claro'], ['auto', 'Como el teléfono']].map(([k, l]) => <button key={k} className={`chip ${theme === k ? 'on' : ''}`} onClick={() => db.kv.put({ key: 'theme', value: k })}>{l}</button>)}</div>
      </section>

      <section className="card stack">
        <h2>Instalar en el celular</h2>
        <p><b>iPhone:</b> abrí la dirección en Safari → Compartir → "Agregar a pantalla de inicio".<br /><b>Android:</b> abrí en Chrome → menú ⋮ → "Instalar app".</p>
        <p className="sub" style={{ fontSize: '.8rem' }}>Ejercicios: free-exercise-db (dominio público). Alimentos: Open Food Facts (ODbL). Esta app no da consejo médico ni nutricional.</p>
      </section>

      {msg && <div className="toast" onClick={() => setMsg('')} role="status"><span>{msg}</span></div>}
    </div>
  )
}
