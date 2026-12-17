// Dos "celulares" distintos sincronizando contra el Worker local. node e2e/sync.cjs URL TOKEN
const { chromium, devices } = require('playwright')
const URL = process.argv[2] || 'http://127.0.0.1:8787', TOKEN = process.argv[3] || 'token-de-prueba-largo-123456'
;(async () => {
  const browser = await chromium.launch()
  const mk = async () => { const c = await browser.newContext({ ...devices['Pixel 7'], timezoneId: 'America/La_Paz' }); const p = await c.newPage(); await p.goto(URL); await p.waitForSelector('text=Proteína'); return p }
  const connect = async p => {
    await p.click('nav >> text=Ajustes')
    await p.fill('input[placeholder^="https://svda"]', URL); await p.fill('input[type=password]', TOKEN)
    await p.click('text=Guardar y sincronizar'); await p.waitForSelector('text=/Sincronizado|Error|Token|No pude/')
    return p.locator('.toast').first().innerText()
  }
  const A = await mk(), B = await mk()
  console.log('A:', await connect(A))
  await A.click('nav >> text=Hoy'); await A.click('text=+ Vaso'); await A.click('text=+ Anotar comida'); await A.click('button:has-text("Huevo")')
  await A.waitForTimeout(3500)
  console.log('B:', await connect(B))
  await B.click('nav >> text=Hoy')
  await B.waitForSelector('text=0.25')
  const prot = await B.locator('.num.big').first().innerText()
  console.log('B ve agua 0.25 L y proteína:', prot.replace(/\s+/g, ' '))
  // B borra la comida → A la ve borrada
  await B.click('nav >> text=Comidas'); await B.click('button:has-text("Huevo")'); await B.click('text=Borrar'); await B.waitForTimeout(3500)
  await A.click('nav >> text=Ajustes'); await A.click('text=Guardar y sincronizar'); await A.waitForSelector('text=/Sincronizado/'); await A.click('nav >> text=Hoy')
  console.log('A tras borrado en B, proteína:', (await A.locator('.num.big').first().innerText()).replace(/\s+/g, ' '))
  await browser.close()
})().catch(e => { console.error('FALLÓ', e.message); process.exit(1) })
