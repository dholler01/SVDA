import { useEffect, useState } from 'react'
import type React from 'react'
import Hoy from './screens/Hoy'
import Comidas from './screens/Comidas'
import Ejercicios from './screens/Ejercicios'
import Seguimiento from './screens/Seguimiento'
import Ajustes from './screens/Ajustes'
import DemoSheet from './screens/DemoSheet'
import { Icon, ToastProvider } from './lib/ui'
import { useKv, useOnline } from './lib/hooks'
import { seedFoodsOnce } from './lib/actions'
import { initSync } from './lib/sync'

type Tab = 'hoy' | 'comidas' | 'ejercicios' | 'seguimiento' | 'ajustes'
const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'hoy', label: 'Hoy', icon: Icon.hoy }, { id: 'comidas', label: 'Comidas', icon: Icon.comida },
  { id: 'ejercicios', label: 'Ejercicios', icon: Icon.gym }, { id: 'seguimiento', label: 'Progreso', icon: Icon.seguimiento },
  { id: 'ajustes', label: 'Ajustes', icon: Icon.ajustes },
]
const fromHash = (): Tab => { const h = location.hash.slice(1) as Tab; return TABS.some(t => t.id === h) ? h : 'hoy' }

export default function App() {
  const [tab, setTab] = useState<Tab>(fromHash())
  const [arg, setArg] = useState<string | undefined>()
  const theme = useKv<string>('theme', 'dark')
  const online = useOnline()

  useEffect(() => { seedFoodsOnce(); initSync(); navigator.storage?.persist?.().catch(() => {}) }, [])
  useEffect(() => {
    const apply = () => { const light = theme === 'light' || (theme === 'auto' && matchMedia('(prefers-color-scheme: light)').matches); document.documentElement.dataset.theme = light ? 'light' : 'dark' }
    apply(); const m = matchMedia('(prefers-color-scheme: light)'); m.addEventListener('change', apply); return () => m.removeEventListener('change', apply)
  }, [theme])
  useEffect(() => { const h = () => setTab(fromHash()); window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h) }, [])
  // abrir desde una notificación: /#/ejercicios etc.
  const go = (t: string, a?: string) => { setArg(a); location.hash = t; setTab(t as Tab); window.scrollTo(0, 0) }
  const clear = () => setArg(undefined)

  if (import.meta.env.DEV || location.hash === '#demos') { if (location.hash === '#demos') return <DemoSheet /> }
  return (
    <ToastProvider>
      <main className="app">
        {!online && <p className="sub" style={{ textAlign: 'center', marginBottom: 8 }}>Sin internet: todo se guarda en tu celular y se sincroniza después.</p>}
        {tab === 'hoy' && <Hoy go={go} />}
        {tab === 'comidas' && <Comidas arg={arg} clearArg={clear} />}
        {tab === 'ejercicios' && <Ejercicios arg={arg} clearArg={clear} />}
        {tab === 'seguimiento' && <Seguimiento arg={arg} clearArg={clear} />}
        {tab === 'ajustes' && <Ajustes />}
      </main>
      <nav className="tabs" aria-label="Secciones"><div className="tabs-in">
        {TABS.map(t => <button key={t.id} className={`tab ${tab === t.id ? 'on' : ''}`} aria-current={tab === t.id ? 'page' : undefined} onClick={() => go(t.id)}>{t.icon}<span>{t.label}</span></button>)}
      </div></nav>
    </ToastProvider>
  )
}
