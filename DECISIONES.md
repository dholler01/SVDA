# DECISIONES (las que tomé yo mientras dormías)

- **Rama:** todo en `claude/peaceful-sagan-y8ocgt`, commits chicos. `main` queda intacta.
- **Carpeta:** app en `app/`, backend en `worker/`. El archivo `carta mejorada 47.html` no se tocó.
- **Imágenes de ejercicios:** el repo free-exercise-db declara dominio público solo para los *datos (JSON)*;
  de las *fotos* dice textualmente que no se asuma que son de dominio público. Por eso **no las copio al
  proyecto**: se cargan en vivo desde la web del propio repo y se cachean en el celular. Si fallan, se ve un ícono del músculo.
- **Textos de ejercicios:** catálogo curado de ~45 ejercicios de gym normal, con pasos/errores/alternativas escritos en español
  por mí (basados en los datos públicos). No traduje los 887 para no meter basura.
- **Push sin payload:** el servidor manda un push vacío (solo VAPID) y el service worker pide el texto al servidor.
  Evita implementar cifrado de payload (más superficie de error) y el texto nunca viaja por terceros.
- **Open Food Facts:** el navegador no puede poner User-Agent propio, así que las consultas pasan por el Worker (que sí lo pone,
  cachea y respeta 10 búsquedas/min y 100 productos/min). Sin Worker, se consulta directo con caché local. Búsqueda solo al tocar "Buscar".
- **Acceso protegido:** token secreto largo (secreto de Wrangler, nunca en el repo). La app lo pide una vez. Recomiendo además Cloudflare Access (gratis).
- **Sync:** último cambio gana, por registro, con `updatedAt`. Fotos de progreso nunca se sincronizan (solo en el celular).
- **Zona horaria:** America/La_Paz (UTC-4, sin horario de verano). Horarios editables.
- **PDF del resumen:** vista imprimible + "Guardar como PDF" del navegador (sin librerías pesadas).
- **Metas de proteína:** vacía hasta que la escribas. La app no calcula ni sugiere cifras.
- **Valores nutricionales de platos bolivianos:** son aproximaciones editables, marcadas como "aprox.".
- **Búsqueda de productos:** Search-a-licious (search.openfoodfacts.org) en lugar de `cgi/search.pl`, que hoy exige cuenta. Caché de 30 días, tope de 8 búsquedas/min en el cliente y en el Worker.
- **Sin librería de gráficos:** gráficos en SVG propio (más liviano, funciona offline, sin licencias que revisar).
- **Almacenamiento:** IndexedDB (Dexie) + `navigator.storage.persist()`; borrado lógico para que los borrados también sincronicen y se puedan deshacer.
- **Tema:** oscuro por defecto (pedido), claro y automático disponibles; ambos pasan contraste WCAG AA.
- **Recordatorios:** ninguno antes de 07:00 ni después de 21:30 (se corrige la hora aunque la edites), máximo 4 por día, no insiste si ya hiciste lo que recuerda (entreno hecho, agua completa, 3+ comidas), en modo pausa solo agua y comida. Textos revisados por test para que no reten ni culpen.
- **Contacto en el servidor:** la variable `CONTACT` (User-Agent de Open Food Facts y VAPID) queda con un valor de relleno; la completás vos con tu mail. No usé tu mail en ningún lado.
- **Nada publicado:** no creé cuentas, no desplegué, no hice pagos.
