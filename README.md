# SVDA — gym, comida y seguimiento (app personal)

PWA offline-first (`app/`) + backend opcional en Cloudflare Workers/D1 (`worker/`). Pasos de instalación en **RESUMEN.md**; decisiones en **DECISIONES.md**.

```
app/      React + Vite + TypeScript + Dexie (IndexedDB)      npm run dev | build | test
worker/   Cloudflare Worker: sync, push (cron), proxy OFF    npm run dev | test | deploy
```

Pruebas de celular (Playwright global): `node app/e2e/smoke.cjs`, `flows.cjs`, `offline.cjs`, `sync.cjs` (este último contra `wrangler dev`).
Datos: free-exercise-db (Unlicense, solo el JSON) y Open Food Facts (ODbL). Sin consejo médico ni nutricional.
