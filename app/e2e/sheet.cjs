// Hoja de contacto de todos los dibujos: node e2e/sheet.cjs
const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 1000 } })
  await p.goto('http://127.0.0.1:4173/#demos'); await p.waitForSelector('[data-sheet]', { timeout: 15000 })
  await p.screenshot({ path: process.argv[2], fullPage: true }); await b.close()
})()
