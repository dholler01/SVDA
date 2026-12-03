/* Datos del módulo «Wow»: galería satelital y curiosidades. */
(() => {
  const { D, TUYO } = window.DB;
  const otros = D("Earth View de Google · crédito exacto sin confirmar", "por confirmar", "Solo se conoce el crédito de la imagen 1720 (© 2014 Maxar)");
  Object.assign(window.DATA, {
    galeria: [
      { id: "1720", img: "img/1720.jpg", titulo: "Río de arena", lugar: "Faiyum, Egipto", lat: 29.254286, lng: 30.162849, principal: true,
        texto: "Una franja de arena dorada serpentea sobre un suelo muy claro, casi blanco. Se ve como un río, pero aquí el 'cauce' es de arena.",
        credito: D("Earth View de Google · © 2014 Maxar", "por confirmar", "Crédito dado por el usuario para la imagen 1720; falta confirmarlo en earthview.withgoogle.com") },
      { id: "1721", img: "img/1721.jpg", titulo: "Ramas en el desierto", lugar: "Faiyum, Egipto", lat: 29.25321, lng: 30.130384,
        texto: "Dibujos que parecen ramas de árbol: probablemente cauces secos por donde corre el agua en las raras lluvias (interpretación visual, no confirmada).",
        credito: otros },
      { id: "1718", img: "img/1718.jpg", titulo: "Hondonada escalonada", lugar: "Faiyum, Egipto", lat: 29.313904, lng: 30.154089,
        texto: "Una depresión con bordes en escalones, de contorno casi de corazón, rodeada de arena naranja. Dentro se ve un fondo gris claro.",
        credito: otros },
      { id: "1722", img: "img/1722.jpg", titulo: "Lagunas amarillas y blancas", lugar: "Faiyum, Egipto", lat: 29.139313, lng: 30.301377,
        texto: "Pequeñas lagunas de color amarillo y blanco entre arena y barro oscuro. Probablemente son saladas, pero no está confirmado.",
        credito: otros }
    ],
    licenciaImagenes: D(
      "No hemos confirmado que la licencia de Earth View permita publicar estas imágenes en un sitio propio. Las condiciones generales de Google Earth piden atribución y restringen redistribuir o descargar contenido en masa. Úsalas solo de forma privada hasta revisar los términos oficiales.",
      "por confirmar",
      "https://www.google.com/help/terms_maps-earth/ y https://about.google/brand-resource-center/products-and-services/geo-guidelines/ (no es la página propia de Earth View)"),
    imagenArchivo: D("Cada imagen mide 1800 × 1200 píxeles.", "verificado", "Metadatos de los archivos JPEG descargados de gstatic.com (prettyearth/assets/full)"),
    curiosidades: {
      intro: "Algunas formas vistas desde el cielo las hizo la gente; otras las hizo la naturaleza. Distinguirlas es parte de la gracia.",
      humanas: [
        { id: "c-nazca", nombre: "Líneas de Nazca", pais: "Perú",
          texto: "Enormes dibujos y líneas trazados en el desierto, visibles desde el aire. Los hizo la gente de la cultura Nazca.",
          estado: "por confirmar", fuente: "UNESCO, Líneas y geoglifos de Nazca (whc.unesco.org/en/list/700). No consultada en esta sesión." },
        { id: "c-samaipata", nombre: "Fuerte de Samaipata", pais: "Bolivia",
          texto: "Gran roca tallada con figuras, canales y nichos, cerca de Santa Cruz. Es obra humana, aunque su uso exacto se discute.",
          estado: "por confirmar", fuente: "UNESCO, Fuerte de Samaipata (whc.unesco.org/en/list/883). No consultada en esta sesión." }
      ],
      naturales: [
        { id: "c-faiyum", nombre: "Formas de Faiyum", pais: "Egipto",
          texto: "Ríos de arena, cauces secos y lagunas de colores. Parecen dibujos, pero son formas naturales (viento, agua y sales).",
          estado: "por confirmar", fuente: "Interpretación visual de las imágenes 1718 a 1722; no hay estudio citado." }
      ],
      cierre: "Regla rápida: las líneas rectas, los círculos y las figuras reconocibles suelen ser de personas; las ramas, ondas y manchas irregulares suelen ser de la naturaleza."
    },
    coordenadasDe: TUYO
  });
})();
