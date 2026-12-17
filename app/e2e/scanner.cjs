const { chromium, devices } = require('playwright')
;(async () => {
  const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] })
  const ctx = await browser.newContext({ ...devices['Pixel 7'], permissions: ['camera'] })
  const page = await ctx.newPage(); const errs = []
  page.on('pageerror', e => errs.push(e.message)); page.on('requestfailed', r => errs.push('req ' + r.url()))
  await page.goto(process.argv[2] || 'http://127.0.0.1:4173'); await page.waitForSelector('text=Proteína')
  console.log('BarcodeDetector nativo:', await page.evaluate(() => 'BarcodeDetector' in window))
  await page.click('nav >> text=Comidas'); await page.click('button:has-text("Buscar")'); await page.click('text=Escanear código de barras')
  await page.waitForSelector('video'); await page.waitForTimeout(2500)
  console.log('video reproduciendo:', await page.evaluate(() => { const v = document.querySelector('video'); return !!v && v.readyState >= 2 && !v.paused }))
  await page.click('text=Cerrar cámara'); console.log(errs.length ? 'ERRORES ' + errs.join('|') : 'sin errores')
  await browser.close()
})().catch(e => { console.error('FALLÓ', e.message); process.exit(1) })
