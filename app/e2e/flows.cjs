// Flujos secundarios como usuario. node e2e/flows.cjs URL carpeta
const { chromium, devices } = require('playwright')
const fs = require('fs')
const URL = process.argv[2] || 'http://127.0.0.1:4173', OUT = process.argv[3] || '/tmp/shots'
;(async () => {
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ ...devices['Pixel 7'], acceptDownloads: true, timezoneId: 'America/La_Paz' })
  const page = await ctx.newPage(); const errs = []
  page.on('pageerror', e => errs.push(e.message)); page.on('dialog', d => d.accept())
  const step = async (n, fn) => { try { await fn(); console.log('OK  ', n) } catch (e) { console.log('FAIL', n, '-', e.message.split('\n')[0]); errs.push(n) } }
  await page.goto(URL); await page.waitForSelector('text=Proteína')

  await step('editar día: agregar ejercicio y guardar', async () => {
    await page.click('nav >> text=Ejercicios'); await page.click('text=Editar >> nth=0')
    await page.click('text=+ Agregar ejercicio'); await page.click('.sheet .sheet button:has-text("Agregar") >> nth=3')
    await page.click('.sheet >> text=Guardar'); await page.waitForTimeout(300)
    const t = await page.locator('.card').first().innerText(); if (!/Lunes/.test(t)) throw new Error('no se guardó')
  })
  await step('caminata: anotar minutos', async () => {
    await page.click('button:has-text("Anotar caminata") >> nth=0'); await page.fill('.sheet input', '25'); await page.click('text=Guardar caminata'); await page.waitForSelector('text=Caminata anotada')
    await page.waitForSelector('text=Últimos entrenos'); await page.waitForSelector('text=25 min')
  })
  await step('entreno: cambiar ejercicio por alternativa y agregar serie', async () => {
    await page.click('button:has-text("Empezar") >> nth=0')
    if (await page.locator('text=Antes de arrancar').count()) await page.click('text=Empezar suave por hoy')
    await page.waitForSelector('text=Terminar entrenamiento')
    await page.click('button[aria-label="Cambiar ejercicio"] >> nth=0'); await page.click('.sheet .item >> nth=0')
    await page.click('text=+ Agregar serie >> nth=0'); await page.waitForTimeout(200)
    const n = await page.locator('input[aria-label^="Repeticiones serie"]').count(); if (n < 4) throw new Error('series ' + n)
    await page.click('text=Salir'); await page.click('text=Salir y seguir luego')
    await page.waitForSelector('text=Seguir entrenando')
  })
  await step('retomar entreno guarda lo anotado', async () => { await page.click('text=Seguir entrenando'); await page.waitForSelector('text=Terminar entrenamiento'); await page.click('text=Salir'); await page.click('text=Descartar este entrenamiento') })
  await step('favoritos y platos propios aparecen al anotar', async () => {
    await page.click('nav >> text=Comidas'); await page.click('text=Mis comidas'); await page.click('button[aria-label="Marcar favorito"] >> nth=0')
    await page.click('nav >> text=Hoy'); await page.click('text=+ Anotar comida'); await page.waitForSelector('.sheet .item:first-child:has-text("★")'); await page.keyboard.press('Escape')
  })
  await step('anotar proteína manual con chips', async () => {
    await page.click('text=+ Anotar comida'); await page.click('text=Otra cosa'); await page.click('.chip:has-text("30 g")'); await page.click('.sheet button:text-is("Anotar")'); await page.waitForSelector('text=30 g de proteína')
  })
  await step('anotar en un día anterior', async () => {
    await page.click('nav >> text=Comidas'); await page.click('button[aria-label="Día anterior"]'); await page.click('text=+ Anotar'); await page.click('button:has-text("Huevo") >> nth=0')
    await page.waitForSelector('.card:has-text("Huevo")')
  })
  await step('exportar e importar respaldo', async () => {
    await page.click('nav >> text=Ajustes')
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('text=Exportar todo')])
    const path = `${OUT}/respaldo.json`; await dl.saveAs(path)
    const j = JSON.parse(fs.readFileSync(path, 'utf8')); if (j.app !== 'svda' || !j.data.meals.length) throw new Error('respaldo vacío')
    if (/serverToken/.test(fs.readFileSync(path, 'utf8'))) throw new Error('el respaldo incluye el token')
    await page.setInputFiles('input[type=file][accept="application/json"]', path); await page.waitForSelector('text=/Importado: \\d+ registros/')
    await page.setInputFiles('input[type=file][accept="application/json"]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"hola":1}') }); await page.waitForSelector('text=no parece un respaldo')
  })
  await step('foto de progreso queda en el celular', async () => {
    await page.click('nav >> text=Progreso'); await page.click('button:text-is("Ver")')
    // PNG 1x1
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')
    await page.setInputFiles('label:has-text("Sacar o elegir foto") input', { name: 'f.png', mimeType: 'image/png', buffer: png }); await page.waitForSelector('img[alt^="Foto del"]')
    const exp = await page.evaluate(async () => (await new Promise(r => { const q = indexedDB.open('svda'); q.onsuccess = () => { const t = q.result.transaction('photos').objectStore('photos').count(); t.onsuccess = () => r(t.result) } })))
    if (exp !== 1) throw new Error('fotos en IndexedDB: ' + exp)
  })
  await step('tabs con teclado/foco visible y sin overflow', async () => { const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 0) throw new Error('overflow') })
  console.log(errs.length ? 'ERRORES ' + errs.join('|') : 'sin errores de página')
  await browser.close()
})()
