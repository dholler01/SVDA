# PLAN

App personal de gym, comida y seguimiento. PWA offline-first (React + Vite + TS + Dexie/IndexedDB),
con un backend mínimo en Cloudflare Workers + D1 (sync, proxy de Open Food Facts, push programado).

## Carpetas
- `app/`    PWA (frontend). Funciona 100% sin servidor.
- `worker/` Backend opcional: sync, notificaciones push (cron), proxy de Open Food Facts, sirve la app.

## Diseño (tokens)
- Color: tinta #0E1522 (fondo), pizarra #172033 (superficies), hielo #E9EEF7 (texto),
  ají #FFB020 (proteína/acento), agua #3DC5E8, selva #3FBF8F (entreno cumplido). Sin rojos para comida.
- Tipografías: Bricolage Grotesque (títulos/números) + Figtree (texto), self-hosted (offline).
- Pieza memorable: la proteína del día es una barra con discos que se van cargando. El resto, sobrio.
- Celular primero, botones ≥56px, zona del pulgar abajo (barra inferior), modo oscuro por defecto.

## Fases
1. Hoy + Ejercicios (catálogo es, rutina editable, modo entrenamiento, progresión, aviso médico)
2. Comidas y agua (slots, buscador/escáner OFF, platos propios, favoritos, repetir ayer, ideas, chatarra)
3. Seguimiento (peso semanal, cintura quincenal, comparación, tendencia 3 meses, fuerza, fotos, PDF)
4. Notificaciones + modo pausa (worker, cron, push, ajustes)
5. Export/Import, sync, pulido, pruebas en vista celular, ideas extra.

## Pruebas
Vitest (lógica pura) + Playwright (vista celular, flujos reales) con screenshots.
