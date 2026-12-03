# Itinio (v2, datos fijos, modular)

App web estática para inspirarse con paisajes vistos desde satélite y planear viajes. Español, móvil primero, sin cuentas ni pagos.

**Abrir:** `python3 -m http.server` en esta carpeta y visitar http://localhost:8000 (o doble clic en el HTML).

## Está dividida en módulos que se pueden separar
| Entrada | Qué es | Carga |
|---|---|---|
| `index.html` | Itinio completa | núcleo + Wow + Viajar + Diario + Miami (en dos partes: Desiertos y Miami) |
| `wow.html` | Solo inspiración: Cielo, Curiosidades, Números | núcleo + Wow |
| `viajar.html` | Solo planificador: Viajes, Mapa, Dormir, Comparar | núcleo + Viajar |
| `diario.html` | Solo diario: notas y fotos del viaje | núcleo + Diario |
| `miami.html` | Solo Miami: guía para viajar en febrero y marzo | núcleo + Miami |

- `core/`: `nucleo.js` (rutas `#modulo-seccion`, almacenamiento local, favoritos, piezas de interfaz), `datos-base.js`, `estilos.css`.
- `modules/wow/` y `modules/viajar/`: cada uno con `datos.js`, su `.js` y su `.css`. Un módulo se registra con `Itinio.registrar({ id, nombre, icono, tabs })`.
- Para añadir un módulo: crea su carpeta, regístralo y súmalo a un HTML. No hace falta tocar el núcleo.
- `herramientas/empaquetar.py SALIDA [wow|viajar|todo]`: genera un único HTML (para visores que aceptan un solo archivo).

## Partes de la app
`core/grupos.js` agrupa los módulos en partes con su propio tema: **Desiertos** (Wow, Viajar, Diario) y **Miami**. Miami es independiente: sus datos (`window.DATA_MIAMI`), sus claves de almacenamiento (`miami-*`), sus favoritos y su paleta (`body[data-grupo="miami"]`) no tocan nada de Desiertos. Un módulo con `sinFavoritos: true` trae sus propios favoritos.

## Miami (febrero y marzo de 2027)
Resumen (visa, vuelo, clima, eventos, transporte), Dormir (dónde buscar, reglas de alquiler, zonas base), Mapa ilustrativo y ficticio, Fechas (calendario feb–mar, plan propio) y Favoritos. El mapa es esquemático: no está a escala ni sirve para navegar.
Estructura inspirada en el tipo de guía de destino de apps y sitios como Civitatis, Wanderlog, Lonely Planet y la guía de Airbnb (elegir zona base, mapa de zonas, cuándo ir, plan propio). Solo la estructura; no se copió texto ni diseño. Las páginas oficiales de turismo de Miami no se pudieron leer desde el entorno de desarrollo.

## Reglas de datos
Cada dato tiene valor, estado (verificado / por confirmar / no disponible), fuente y fecha. Lo que escribe la persona en «Mis viajes» (presupuesto, actividades) son sus propias cifras: la app no inventa precios ni reseñas. Las listas de equipaje y documentos son sugerencias genéricas.

## Pendiente antes de publicar
1. Licencia de las imágenes Earth View: por confirmar (ver aviso en la app).
2. Mapa: teselas Esri con atribución; revisar condiciones de uso.
3. Miami: casi todo está «por confirmar» (visa B1/B2, vuelos, reglas de alquiler, zonas), salvo la fecha del Miami Open publicada por su sitio oficial. Fechas 2027 de otros eventos y temperatura: no disponibles.
4. Visas, presupuestos de varios destinos, coordenadas de referencia: por confirmar.
5. Los viajes y las notas viven en el navegador (localStorage); las fotos en IndexedDB, reducidas a 1600 px y sin salir del dispositivo. «Respaldo» copia viajes y notas como texto; las fotos no van en la copia.

## Inspiración
Funciones vistas en proyectos abiertos populares de planificación de viajes (TREK, AdventureLog, itskovacs/trip). Solo como idea: no se copió código. TREK y AdventureLog usan licencias copyleft (AGPL-3.0 y GPL-3.0).

## Miami: Explorar (zonas, tamaño, cosas wow)
- Zonas nuevas: Mid-Beach, North Beach, Coral Gables y Key Biscayne (ahora 10 zonas en Dormir y en el mapa ilustrativo).
- Pestaña **Explorar**: selector de prioridades que sugiere 3 zonas (criterio nuestro según descripciones de guías, no reseñas), sección «¿Es muy grande Miami?» (distancias en línea recta calculadas, no tiempos de viaje; coordenadas de memoria, por confirmar) y 9 cosas wow con fuente, todas «por confirmar».
- No se copian precios ni horarios. Los Viernes Culturales (3.er viernes) salen en el calendario como por confirmar.

## Miami v2: rediseño, congreso y hoteles
- Diseño: sistema visual generado con la skill UI UX Pro Max (nextlevelbuilder/ui-ux-pro-max-skill, MIT; consultada, no copiada): paleta cielo/mar con acento naranja, íconos SVG en vez de símbolos, portada con degradado, tarjetas con relieve, acordeones y movimiento que respeta `prefers-reduced-motion`. Barra inferior reducida a 5 pestañas: Inicio, Dormir, Explorar, Mapa y Mi viaje.
- Congreso AMWC Americas 2027 (13–15 feb, JW Marriott Miami Turnberry, Aventura): por confirmar, con preguntas para la empresa que invita. No se encontró hotel oficial ni tarifa de grupo.
- Dormir: comparación de zonas (turismo, ahorro, sin auto, km hasta la sede), plan para un mes, y hoteles que las guías citan como económicos, sin precios.
- `ponytail` resultó ser una skill de código (modo «senior perezoso»), no de diseño; se aplicó solo como criterio: no agregar complejidad innecesaria.

## Miami v3: lo mejor de otras apps de viaje
Investigación (≈10 búsquedas web, ~150 resultados vistos como títulos y resúmenes; no se leyeron 100 páginas completas): Wanderlog, TripIt, Tripsy, Polarsteps, Roadtrippers, Stippl, TripMapper, apps oficiales de turismo de Miami y encuestas de usuarios. Casi todo es contenido de las propias apps o de blogs comerciales, así que se tomó como orientación.
Lo incorporado (Mi viaje): **itinerario por día** (lugar + día + hora, con enlace a mapas), **presupuesto** con montos del usuario (total, pagado, por pagar, por persona), pendientes, fechas y notas; (Explorar): «Agregar al itinerario», ideas por semana para un mes y apps útiles (fuente oficial).
No incorporado a propósito: reservas, precios, IA que inventa itinerarios y mapas sin conexión (requerirían datos o servicios que no verificamos).
- Miami es ahora la parte principal (se abre primero); Desiertos queda en segundo plano.
- Skills: `find-skills` (vercel-labs/skills) se descargó y se usó, pero `npx skills find` no devolvió resultados para ninguna palabra relacionada con viajes o diseño.
