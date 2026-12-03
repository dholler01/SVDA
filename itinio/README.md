# Itinio (v2, datos fijos, modular)

App web estática para inspirarse con paisajes vistos desde satélite y planear viajes. Español, móvil primero, sin cuentas ni pagos.

**Abrir:** `python3 -m http.server` en esta carpeta y visitar http://localhost:8000 (o doble clic en el HTML).

## Está dividida en módulos que se pueden separar
| Entrada | Qué es | Carga |
|---|---|---|
| `index.html` | Itinio completa | núcleo + Wow + Viajar + Diario |
| `wow.html` | Solo inspiración: Cielo, Curiosidades, Números | núcleo + Wow |
| `viajar.html` | Solo planificador: Viajes, Mapa, Dormir, Comparar | núcleo + Viajar |
| `diario.html` | Solo diario: notas y fotos del viaje | núcleo + Diario |

- `core/`: `nucleo.js` (rutas `#modulo-seccion`, almacenamiento local, favoritos, piezas de interfaz), `datos-base.js`, `estilos.css`.
- `modules/wow/` y `modules/viajar/`: cada uno con `datos.js`, su `.js` y su `.css`. Un módulo se registra con `Itinio.registrar({ id, nombre, icono, tabs })`.
- Para añadir un módulo: crea su carpeta, regístralo y súmalo a un HTML. No hace falta tocar el núcleo.
- `herramientas/empaquetar.py SALIDA [wow|viajar|todo]`: genera un único HTML (para visores que aceptan un solo archivo).

## Reglas de datos
Cada dato tiene valor, estado (verificado / por confirmar / no disponible), fuente y fecha. Lo que escribe la persona en «Mis viajes» (presupuesto, actividades) son sus propias cifras: la app no inventa precios ni reseñas. Las listas de equipaje y documentos son sugerencias genéricas.

## Pendiente antes de publicar
1. Licencia de las imágenes Earth View: por confirmar (ver aviso en la app).
2. Mapa: teselas Esri con atribución; revisar condiciones de uso.
3. Visas, presupuestos de varios destinos, coordenadas de referencia: por confirmar.
4. Los viajes y las notas viven en el navegador (localStorage); las fotos en IndexedDB, reducidas a 1600 px y sin salir del dispositivo. «Respaldo» copia viajes y notas como texto; las fotos no van en la copia.

## Inspiración
Funciones vistas en proyectos abiertos populares de planificación de viajes (TREK, AdventureLog, itskovacs/trip). Solo como idea: no se copió código. TREK y AdventureLog usan licencias copyleft (AGPL-3.0 y GPL-3.0).
