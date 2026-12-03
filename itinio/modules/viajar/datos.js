/* Datos del módulo «Viajar»: lugares, alojamientos, destinos y listas sugeridas. */
(() => {
  const { D, NA, TUYO } = window.DB;
  Object.assign(window.DATA, {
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
    alojamientos: [
      { id: "a-glamping", nombre: "Glampings en Faiyum", lugar: "Faiyum, Egipto",
        precio: D("Aprox. US$22 a 55 por noche", "por confirmar", TUYO + " · visto en diciembre 2026; cambia con la fecha"),
        bano: NA("No tenemos el dato de baño privado o compartido"), clima: NA("No tenemos datos de bichos ni clima para este alojamiento"),
        estilo: NA("Sin reseñas ni valoración verificada; no opinamos"), nota: "Es un rango general, no un alojamiento concreto." },
      { id: "a-lodge", nombre: "Lodges más bonitos", lugar: "Faiyum, Egipto",
        precio: D("US$110 a 150 o más por noche", "por confirmar", TUYO + " · visto en diciembre 2026; cambia con la fecha"),
        bano: NA("No tenemos el dato de baño privado o compartido"), clima: NA("No tenemos datos de bichos ni clima para este alojamiento"),
        estilo: NA("Sin reseñas ni valoración verificada; no opinamos"), nota: "Es un rango general, no un alojamiento concreto." },
      { id: "a-rum", nombre: "Cuarto viral al aire libre", lugar: "Wadi Rum, Jordania",
        precio: D("US$40 por noche", "por confirmar", TUYO + " · visto en diciembre 2026; cambia con la fecha"),
        bano: NA("No tenemos el dato de baño privado o compartido"), clima: NA("No tenemos datos de bichos ni clima para este alojamiento"),
        estilo: NA("Sin reseñas ni valoración verificada; no opinamos"),
        enlace: "https://www.airbnb.com/rooms/970146500632408857",
        aviso: "No verificado: algunas personas dudan de que el video sea real. No lo hemos abierto ni comprobado que el anuncio exista o esté disponible.",
        nota: "Alojamiento concreto (enlace de Airbnb)." }
    ],
    /* lat/lng: punto de referencia de cada destino (de memoria, por confirmar). */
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
    /* Listas de partida para un viaje. Son sugerencias genéricas, no datos del destino: edítalas. */
    sugerencias: {
      equipaje: ["Documento de identidad o pasaporte", "Cargador y adaptador de enchufe (confirma el tipo del país)", "Protector solar", "Sombrero o gorra", "Gafas de sol",
        "Botella de agua reutilizable", "Ropa ligera que cubra hombros y piernas", "Una capa abrigada para la noche", "Botiquín básico", "Linterna o frontal"],
      documentos: ["Pasaporte vigente (revisa cuántos meses de validez exige el destino)", "Visa o permiso de entrada: confirmar en fuente oficial", "Seguro de viaje",
        "Pasajes", "Reservas y comprobantes de alojamiento", "Copias digitales de los documentos"]
    }
  });
})();
