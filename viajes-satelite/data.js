/* Datos fijos de la app. Cada dato lleva: valor, estado, fuente, fecha.
   estado: "verificado" (leído en una fuente oficial/primaria en la fecha indicada)
           "por confirmar" (sin fuente oficial leída, o fuentes que se contradicen)
           "no disponible" (no tenemos el dato)
   Regla del proyecto: no se inventan precios, reseñas ni opiniones. */

const HOY = "2026-12-03";
const TUYO = "Dato aportado por el usuario (sin fuente oficial leída)";

const D = (valor, estado, fuente, fecha = HOY) => ({ valor, estado, fuente, fecha });
const NA = (nota = "Aún no tenemos este dato") => D(nota, "no disponible", "—");

window.DATA = {
  fecha: HOY,

  /* ---------- 1. GALERÍA ---------- */
  galeria: [
    {
      id: "1720",
      img: "img/1720.jpg",
      titulo: "Río de arena",
      lugar: "Faiyum, Egipto",
      lat: 29.254286, lng: 30.162849,
      texto: "Una franja de arena dorada serpentea sobre un suelo muy claro, casi blanco. Se ve como un río, pero aquí el 'cauce' es de arena.",
      credito: D("Earth View de Google · © 2014 Maxar", "por confirmar", "Crédito dado por el usuario para la imagen 1720; falta confirmarlo en earthview.withgoogle.com"),
      principal: true
    },
    {
      id: "1721",
      img: "img/1721.jpg",
      titulo: "Ramas en el desierto",
      lugar: "Faiyum, Egipto",
      lat: 29.25321, lng: 30.130384,
      texto: "Dibujos que parecen ramas de árbol: probablemente cauces secos por donde corre el agua en las raras lluvias (interpretación visual, no confirmada).",
      credito: D("Earth View de Google · crédito exacto sin confirmar", "por confirmar", "Solo se conoce el crédito de la imagen 1720 (© 2014 Maxar)")
    },
    {
      id: "1718",
      img: "img/1718.jpg",
      titulo: "Hondonada escalonada",
      lugar: "Faiyum, Egipto",
      lat: 29.313904, lng: 30.154089,
      texto: "Una depresión con bordes en escalones, de contorno casi de corazón, rodeada de arena naranja. Dentro se ve un fondo gris claro.",
      credito: D("Earth View de Google · crédito exacto sin confirmar", "por confirmar", "Solo se conoce el crédito de la imagen 1720 (© 2014 Maxar)")
    },
    {
      id: "1722",
      img: "img/1722.jpg",
      titulo: "Lagunas amarillas y blancas",
      lugar: "Faiyum, Egipto",
      lat: 29.139313, lng: 30.301377,
      texto: "Pequeñas lagunas de color amarillo y blanco entre arena y barro oscuro. Probablemente son saladas, pero no está confirmado.",
      credito: D("Earth View de Google · crédito exacto sin confirmar", "por confirmar", "Solo se conoce el crédito de la imagen 1720 (© 2014 Maxar)")
    }
  ],

  /* Licencia de las imágenes: NO verificada. Se muestra en la app. */
  licenciaImagenes: D(
    "No hemos confirmado que la licencia de Earth View permita publicar estas imágenes en un sitio propio. Las condiciones generales de Google Earth piden atribución y restringen redistribuir o descargar contenido en masa. Úsalas solo de forma privada hasta revisar los términos oficiales.",
    "por confirmar",
    "https://www.google.com/help/terms_maps-earth/ y https://about.google/brand-resource-center/products-and-services/geo-guidelines/ (no es la página propia de Earth View)"
  ),

  /* ---------- 2. MAPA ---------- */
  lugares: [
    { id: "p-1720", tipo: "galeria", nombre: "Río de arena (1720)", lat: 29.254286, lng: 30.162849, estado: "por confirmar", fuente: TUYO, desc: "Punto de la galería." },
    { id: "p-1721", tipo: "galeria", nombre: "Ramas en el desierto (1721)", lat: 29.25321, lng: 30.130384, estado: "por confirmar", fuente: TUYO, desc: "Punto de la galería." },
    { id: "p-1718", tipo: "galeria", nombre: "Hondonada escalonada (1718)", lat: 29.313904, lng: 30.154089, estado: "por confirmar", fuente: TUYO, desc: "Punto de la galería." },
    { id: "p-1722", tipo: "galeria", nombre: "Lagunas amarillas (1722)", lat: 29.139313, lng: 30.301377, estado: "por confirmar", fuente: TUYO, desc: "Punto de la galería." },
    { id: "p-tunis", tipo: "pueblo", nombre: "Aldea de Tunis", lat: 29.39722, lng: 30.49194, estado: "por confirmar",
      fuente: "https://en.wikipedia.org/wiki/Tunis,_Faiyum_Governorate (una sola fuente; coordenadas 29°23′50″N 30°29′31″E)",
      desc: "Aldea del oasis de Faiyum. Existe otra Tunis en Sohag que no es esta." },
    { id: "p-rayan", tipo: "naturaleza", nombre: "Wadi El Rayan", lat: 29.1994, lng: 30.3222, estado: "verificado",
      fuente: "https://rsis.ramsar.org/ris/2041 (29°11′58″N 30°19′20″E, punto central del área protegida)",
      desc: "Área protegida con lagos y dunas. Las fuentes difieren hasta unos 10 km en el punto central." },
    { id: "p-oasis", tipo: "oasis", nombre: "Oasis de Faiyum (referencia)", lat: 29.31, lng: 30.84, estado: "por confirmar",
      fuente: "Coordenada aproximada de la ciudad de Faiyum, escrita de memoria; falta fuente",
      desc: "Punto de referencia de la ciudad dentro del oasis, no un lugar turístico puntual." }
  ],

  /* ---------- 3. DÓNDE DORMIR ---------- */
  alojamientos: [
    {
      id: "a-glamping",
      nombre: "Glampings en Faiyum",
      lugar: "Faiyum, Egipto",
      precio: D("Aprox. US$22 a 55 por noche", "por confirmar", TUYO + " · visto en diciembre 2026; cambia con la fecha"),
      bano: NA("No tenemos el dato de baño privado o compartido"),
      clima: NA("No tenemos datos de bichos ni clima para este alojamiento"),
      estilo: NA("Sin reseñas ni valoración verificada; no opinamos"),
      nota: "Es un rango general, no un alojamiento concreto."
    },
    {
      id: "a-lodge",
      nombre: "Lodges más bonitos",
      lugar: "Faiyum, Egipto",
      precio: D("US$110 a 150 o más por noche", "por confirmar", TUYO + " · visto en diciembre 2026; cambia con la fecha"),
      bano: NA("No tenemos el dato de baño privado o compartido"),
      clima: NA("No tenemos datos de bichos ni clima para este alojamiento"),
      estilo: NA("Sin reseñas ni valoración verificada; no opinamos"),
      nota: "Es un rango general, no un alojamiento concreto."
    },
    {
      id: "a-rum",
      nombre: "Cuarto viral al aire libre",
      lugar: "Wadi Rum, Jordania",
      precio: D("US$40 por noche", "por confirmar", TUYO + " · visto en diciembre 2026; cambia con la fecha"),
      bano: NA("No tenemos el dato de baño privado o compartido"),
      clima: NA("No tenemos datos de bichos ni clima para este alojamiento"),
      estilo: NA("Sin reseñas ni valoración verificada; no opinamos"),
      enlace: "https://www.airbnb.com/rooms/970146500632408857",
      aviso: "No verificado: algunas personas dudan de que el video sea real. No lo hemos abierto ni comprobado que el anuncio exista o esté disponible.",
      nota: "Alojamiento concreto (enlace de Airbnb)."
    }
  ],

  /* ---------- 4. COMPARADOR ---------- */
  /* lat/lng: punto de referencia de cada destino (de memoria, por confirmar).
     La distancia se calcula en línea recta (círculo máximo) desde Santa Cruz de la Sierra. */
  origen: { nombre: "Santa Cruz de la Sierra", lat: -17.7833, lng: -63.1821 },
  destinos: [
    { id: "d-faiyum", nombre: "Faiyum", pais: "Egipto", ref: "Ciudad de Faiyum", lat: 29.31, lng: 30.84,
      presupuesto: D("Unos US$25 a 45 diarios", "por confirmar", TUYO),
      visa: D("Fuentes contradictorias: unas dicen eVisa, otras visa en embajada, otras a la llegada. Confirmar en el portal oficial o la embajada de Egipto.", "por confirmar", "Búsqueda web 2026-12-03: sitios comerciales (ivisa, evisas.io, embassies.net…); ninguna fuente oficial leída") },
    { id: "d-rum", nombre: "Wadi Rum", pais: "Jordania", ref: "Wadi Rum", lat: 29.57, lng: 35.42,
      presupuesto: NA("Presupuesto diario no disponible"),
      visa: D("Visa electrónica o a la llegada (según tu dato). Una fuente menciona el Jordan Pass como opción; confirmar.", "por confirmar", TUYO + " · búsqueda web 2026-12-03, sin fuente oficial") },
    { id: "d-marruecos", nombre: "Marruecos", pais: "Marruecos", ref: "Merzouga (desierto)", lat: 31.10, lng: -4.01,
      presupuesto: NA("Presupuesto diario no disponible"),
      visa: D("Exige visa a bolivianos (según tu dato). Una búsqueda web no logró confirmarlo con una fuente fiable.", "por confirmar", TUYO + " · búsqueda web 2026-12-03, sin fuente oficial") },
    { id: "d-huaca", nombre: "Huacachina y Nazca", pais: "Perú", ref: "Huacachina", lat: -14.09, lng: -75.76,
      presupuesto: NA("Presupuesto diario no disponible"),
      visa: D("Se entra con carnet de identidad (según tu dato). Hay un convenio y el régimen CAN‑Mercosur; falta confirmar condiciones vigentes en migraciones.gob.pe.", "por confirmar", TUYO + " · https://www.gob.pe/158 (no leída en detalle)") },
    { id: "d-uyuni", nombre: "Uyuni", pais: "Bolivia", ref: "Uyuni", lat: -20.46, lng: -66.82,
      presupuesto: NA("Presupuesto diario no disponible"),
      visa: D("No aplica: es dentro de Bolivia.", "por confirmar", "Lógica: destino en tu propio país") }
  ],

  /* ---------- 5. CURIOSIDADES ---------- */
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
  }
};
