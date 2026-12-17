export const pad = (n: number) => String(n).padStart(2, '0')
export const dateKey = (d: Date = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parseKey = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (k: string, n: number) => { const d = parseKey(k); d.setDate(d.getDate() + n); return dateKey(d) }
/** 0=lunes … 6=domingo */
export const weekdayMon0 = (k: string) => (parseKey(k).getDay() + 6) % 7
export const weekStart = (k: string) => addDays(k, -weekdayMon0(k))
export const weekDays = (k: string) => Array.from({ length: 7 }, (_, i) => addDays(weekStart(k), i))
export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
export const DIAS_CORTO = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
export const fmtCorto = (k: string) => { const d = parseKey(k); return `${d.getDate()} ${MESES[d.getMonth()]}` }
export const fmtLargo = (k: string) => { const d = parseKey(k); return `${DIAS[weekdayMon0(k)]} ${d.getDate()} de ${MESES[d.getMonth()]}` }
export const diffDays = (a: string, b: string) => Math.round((parseKey(a).getTime() - parseKey(b).getTime()) / 86400000)
export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2))
export const saludo = (h = new Date().getHours()) => (h < 12 ? 'Buen día' : h < 19 ? 'Buenas tardes' : 'Buenas noches')
