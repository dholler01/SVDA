// Prueba de humo en vista de celular: node e2e/smoke.cjs [URL] [carpeta de capturas]
const { chromium, devices } = require('playwright')
const URL = process.argv[2] || 'http://127.0.0.1:4173'
const OUT = process.argv[3] || '/tmp/shots'
require('fs').mkdirSync(OUT, { recursive: true })
const log = (...a) => console.log(...a)
;(async () => {
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ ...devices['Pixel 7'], locale: 'es-BO', timezoneId: 'America/La_Paz' })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', e => errors.push('pageerror: ' + e.message))
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) errors.push('console: ' + m.text()) })
  const shot = n => page.screenshot({ path: `${OUT}/${n}.png` })
  const step = async (name, fn) => { try { await fn(); log('OK  ', name) } catch (e) { log('FAIL', name, '-', e.message.split('\n')[0]); errors.push('step: ' + name) } }

  await page.goto(URL); await page.waitForSelector('text=Proteína')
  await shot('01-hoy')
  await step('meta de proteína en Ajustes', async () => {
    await page.click('nav >> text=Ajustes'); await page.fill('input[placeholder="Sin meta"]', '100'); await page.click('text=Guardar >> nth=0'); await shot('02-ajustes')
  })
  await page.click('nav >> text=Hoy')
  await step('anotar huevo en <10s (3 toques)', async () => {
    const t0 = Date.now()
    await page.click('text=+ Anotar comida'); await page.click('button:has-text("Huevo")')
    await page.waitForSelector('text=Huevo · 6 g')
    log('     tiempo:', Date.now() - t0, 'ms')
  })
  await step('agua +vaso', async () => { await page.click('text=+ Vaso'); await page.waitForSelector('text=+250 ml') })
  await step('proteína actualizada 6', async () => { await page.waitForSelector('.num.big:has-text("6")'); await shot('03-hoy-datos') })
  await step('repetir ayer sin datos avisa', async () => { await page.click('text=Repetir ayer'); await page.waitForSelector('text=Ayer no hay comidas') })

  await page.click('nav >> text=Ejercicios')
  await shot('04-ejercicios')
  await step('empezar entreno (aviso médico)', async () => {
    await page.click('button:has-text("Empezar") >> nth=0')
    await page.waitForSelector('text=Antes de arrancar'); await shot('05-aviso')
    await page.click('text=Ya lo hablé con ella')
    await page.waitForSelector('text=Terminar entrenamiento')
  })
  await step('registrar serie + temporizador', async () => {
    await page.fill('input[aria-label="Peso serie 1"] >> nth=0', '10')
    await page.click('button[aria-label="Marcar serie hecha"] >> nth=0')
    await page.waitForSelector('[role=timer]'); await shot('06-entreno')
  })
  await step('terminar entreno', async () => { await page.click('text=/Terminar entrenamiento/'); await page.waitForSelector('text=Entreno guardado') })
  await step('catálogo y detalle', async () => {
    await page.click('text=Catálogo'); await page.click('button:has-text("Sentadilla goblet")'); await page.waitForSelector('text=Cómo se hace'); await shot('07-detalle'); await page.keyboard.press('Escape')
  })

  await page.click('nav >> text=Comidas')
  await step('comidas del día', async () => { await page.waitForSelector('text=Desayuno'); await shot('08-comidas') })
  await step('crear plato propio', async () => {
    await page.click('text=Mis comidas'); await page.click('text=+ Crear plato o comida'); await page.fill('input[placeholder^="Ej: Majadito"]', 'Mi majadito'); await page.fill('.sheet .field:nth-of-type(2) input >> nth=0', '30')
    await page.click('button:has-text("Guardar")'); await page.waitForSelector('text=Mi majadito')
  })
  await step('ideas', async () => { await page.click('text=Ideas'); await page.waitForSelector('text=Tortilla de charque'); await shot('09-ideas') })
  await step('chatarra +1', async () => { await page.click('nav >> text=Comidas'); await page.click('text=Día'); await page.click('text=+1'); await page.waitForSelector('text=Anotado') })

  await page.click('nav >> text=Progreso')
  await step('peso y cintura', async () => {
    await page.fill('input[aria-label="Peso en kilos"]', '80,5'); await page.click('text=Guardar >> nth=0'); await page.waitForSelector('text=Esta semana: 80.5 kg')
    await page.fill('input[aria-label="Cintura en centímetros"]', '90'); await page.click('text=Guardar >> nth=1'); await shot('10-seguimiento')
  })
  await step('resumen imprimible', async () => { await page.click('text=Resumen'); await page.waitForSelector('text=Resumen semanal'); await shot('11-resumen') })

  await page.click('text=← Volver')
  await page.click('nav >> text=Ajustes')
  await step('modo pausa', async () => { await page.click('text=Activar pausa'); await page.click('nav >> text=Hoy'); await page.waitForSelector('text=Modo pausa activo'); await shot('12-pausa') })
  await step('sin scroll horizontal', async () => { const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 0) throw new Error('overflow ' + w) })
  log(errors.length ? '\nERRORES:\n' + errors.join('\n') : '\nSin errores de consola')
  await browser.close()
})()
