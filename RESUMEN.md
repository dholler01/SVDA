# RESUMEN (se actualiza durante la noche)

## Qué hay hecho
App **SVDA** (PWA) en `app/` + backend opcional en `worker/`. Funciona 100% sin internet ni servidor; el servidor suma sincronización entre dispositivos, notificaciones y consultas a Open Food Facts.

- **Hoy:** qué toca entrenar, semana de un vistazo, proteína como barra con discos que se "cargan", agua (vaso/botella), anotar comida en 2 toques, repetir ayer.
- **Comidas:** 5 franjas, favoritos, platos propios (hay ~25 base bolivianos/comunes con valores *aproximados*), buscador y escáner de código de barras (Open Food Facts, con caché, límites y atribución), ideas ricas en proteína, agua, contador semanal de chatarra sin alarmas.
- **Ejercicios:** catálogo en español (37 ejercicios de gym normal: pasos, errores comunes, alternativas), rutina de 3 días de cuerpo completo + caminatas (editable), modo entrenamiento (series, reps, peso, descanso con sonido/vibración, lo de la vez pasada, sugerencia de subir peso de a poco), aviso para confirmar con tu doctora.
- **Progreso:** peso semanal, cintura quincenal, esta semana vs. la anterior, tendencia de 3 meses, fuerza por ejercicio, fotos privadas (solo en el celular), resumen semanal para tu doctora (Guardar como PDF).
- **Ajustes:** metas (proteína la ponés vos), notificaciones (5 tipos, hora editable, máx. 4/día, entre 7:00 y 21:30), modo pausa, exportar/importar, servidor, tema.
- **Backend (Cloudflare Worker + D1):** sync, push programado por cron, proxy de Open Food Facts, acceso con clave secreta.

## Probado
- 20 tests de la app + 13 del backend (`npm test` en cada carpeta).
- Recorrido completo en vista de celular con Playwright (`app/e2e/smoke.cjs`): anotar comida en ~0,3 s, entrenamiento, comidas, progreso, pausa, sin scroll horizontal ni errores de consola.
- Sync real entre dos "celulares" contra el Worker local (`app/e2e/sync.cjs`), incluido el borrado.
- Push: la lógica de horarios está probada; **no pude probar un push real** (necesita tu cuenta y un teléfono).

## Lo que tenés que hacer vos (en orden, cuando despiertes)
Yo no creé cuentas ni publiqué nada. Para usarla en el celular:

1. **Instalar herramientas en Windows:** Node.js LTS (nodejs.org) y Git.
2. **Bajar el proyecto** y, en una terminal (PowerShell):
   ```
   cd svda\app
   npm install
   npm run build
   cd ..\worker
   npm install
   npx wrangler login
   npx wrangler d1 create svda
   ```
   Copiá el `database_id` que imprime en `worker/wrangler.jsonc` (reemplaza `REEMPLAZAR-CON-EL-ID...`). En ese mismo archivo cambiá `CONTACT` por `mailto:tu-mail`.
3. **Crear la base y las claves:**
   ```
   npm run db:init
   npm run vapid
   npx wrangler secret put VAPID_PUBLIC
   npx wrangler secret put VAPID_PRIVATE_JWK
   npx wrangler secret put APP_TOKEN
   ```
   (`npm run vapid` te muestra los valores; pegalos cuando `secret put` te los pida.) Para `APP_TOKEN` usá una clave larga y al azar (≥ 20 caracteres), por ejemplo generada en PowerShell con
   `-join ((48..57)+(65..90)+(97..122) | Get-Random -Count 32 | % {[char]$_})`. Guardala en tu gestor de contraseñas: es tu "llave" de acceso.
4. **Publicar:** `npx wrangler deploy` → te da una dirección `https://svda.<tu-usuario>.workers.dev`.
5. **En el celular:** abrí esa dirección.
   - **iPhone:** en Safari → Compartir → "Agregar a pantalla de inicio" → abrila desde el ícono (si no, no llegan las notificaciones).
   - **Android:** Chrome → menú ⋮ → "Instalar app".
6. En la app: **Ajustes → Servidor:** pegá la dirección y la clave → "Guardar y sincronizar". Luego **Ajustes → Notificaciones → Activar en este dispositivo**.
7. **Ajustes → Metas:** escribí la proteína diaria que te indique tu doctora o nutricionista.
8. Opcional recomendado: proteger la dirección también con *Cloudflare Access* (gratis) para que solo entres vos.

Costos: todo cabe en el plan gratuito de Cloudflare (Workers, D1, 1 cron). No hay pagos.

## Decisiones importantes (detalle en DECISIONES.md)
- Las **fotos** de ejercicios del repo free-exercise-db **no están confirmadas como dominio público** (solo los datos). No las copié: se cargan desde su sitio y se cachean; si cambia algo, se ve un ícono. Si querés fotos 100 % propias, habría que sacarlas vos o usar otra fuente con licencia clara.
- Los valores de proteína de platos como majadito, salteña, pique, etc. son **estimaciones**: corregilos con tu nutricionista.
- Push sin contenido cifrado: el servidor avisa y el teléfono pide el texto (más simple y robusto).

## Cosas que descubrí y cambié
- La búsqueda vieja de Open Food Facts (`cgi/search.pl`) hoy devuelve error pidiendo cuenta. Usé **Search-a-licious**, su API oficial de búsqueda de texto (anda sin cuenta). Los productos por código de barras siguen con la API normal.
- Open Food Facts tiene pocos productos bolivianos: por eso "Mis comidas" (carga manual, favoritos) es el camino principal, no el escáner.
- wger es AGPLv3: **no copié nada de su código**. Del resto (openGym, workout-cool) tampoco copié código ni imágenes; solo tomé ideas generales (progresión automática de peso, medidas corporales).
- Accesibilidad: pasó la auditoría automática axe (WCAG A/AA) en modo oscuro y claro, en las 5 pantallas.

## Ideas incorporadas tras probar y mirar apps parecidas
Pantalla encendida durante el entreno, se selecciona el número al tocar kg/reps, historial de entrenos con borrar, "primeros pasos" en Hoy, anotar comidas en días anteriores, botones de proteína rápida (5–40 g), barras de proteína por día vs. semana anterior, pedido de almacenamiento persistente (para que el teléfono no borre tus datos), nota del último respaldo.

## Pendiente / límites (honesto)
- **Push real sin probar** (necesita tu cuenta de Cloudflare y un teléfono). Está probada la lógica de horarios, la firma VAPID, y el servidor local. Si al activar no llega nada, probá el botón "Enviar notificación de prueba" en Ajustes y avisame qué dice.
- **Escáner de cámara:** probado que abre la cámara y carga el lector en Chromium; no pude escanear un código real (sin cámara). En iPhone usa la librería ZXing (no hay lector nativo).
- Las fotos de ejercicios dependen del sitio de free-exercise-db (y de su licencia incierta): si algún día desaparecen, se ve un ícono y los pasos en español siguen.
- El catálogo tiene 37 ejercicios (no los 887): alcanza para una rutina de gym normal. Si querés más, se agregan en `app/src/data/exercises.ts`.
- No hay "bloqueo con PIN" dentro de la app: los datos viven en tu teléfono (usá el bloqueo del teléfono) y el servidor exige la clave larga.
- Sin ícono/splash específicos para iPhone más allá del básico.
