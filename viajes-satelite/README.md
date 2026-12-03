# Desde el cielo (v1, datos fijos)

App web estática, pensada primero para celular, en español. Sin cuentas ni pagos.

**Abrir:** `python3 -m http.server` dentro de esta carpeta y visitar http://localhost:8000
(también abre con doble clic en `index.html`).

## Estructura
- `data.js`: todos los datos. Cada dato tiene `valor`, `estado` (verificado / por confirmar / no disponible), `fuente` y `fecha`.
- `app.js`, `styles.css`, `index.html`: la app. `vendor/`: Leaflet 1.9.4 incluido. `img/`: las 4 imágenes Earth View.

## Pendiente antes de publicar
1. **Licencia de las imágenes (por confirmar).** No se pudo leer la página de términos propia de Earth View. Los términos generales de Google Earth piden atribución y restringen redistribuir o descargar en masa. Hasta confirmar, usar solo de forma privada, o cambiar `src` de `img/` a la URL original de gstatic.
2. **Créditos:** solo se conoce el de la imagen 1720 (© 2014 Maxar).
3. **Mapa:** usa teselas Esri World Imagery con atribución. Revisar sus condiciones de uso. No se pudo probar la carga de teselas en el entorno de desarrollo (red bloqueada).
4. **Datos por confirmar:** visas (Egipto, Jordania, Marruecos, Perú), presupuestos de Wadi Rum, Marruecos, Perú y Uyuni, baño/bichos/clima de cada alojamiento, coordenadas de referencia del comparador, datos de Nazca y Samaipata (UNESCO).
5. El anuncio de Airbnb de Wadi Rum no se abrió ni se verificó.
