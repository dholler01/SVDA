/* Datos de la parte «Miami». Independientes del resto de la app (usan solo window.DB del núcleo).
   Regla: no se inventan precios, reseñas ni opiniones. Nada de esto fue leído en páginas oficiales
   salvo lo indicado; cada dato dice su estado, fuente y fecha. */
(() => {
  const { D, NA, HOY } = window.DB;
  const BUSQ = "Búsqueda web " + HOY + ": resultados de buscador, no se abrió la página completa";
  window.DATA_MIAMI = {
    fecha: HOY,
    ciudad: { lat: 25.7617, lng: -80.1918 },
    viaje: { desde: "2027-02-01", hasta: "2027-03-31" },

    /* ---- Resumen ---- */
    visa: D("Los bolivianos necesitan visa de turista (B1/B2) para entrar a EE. UU. y no pueden usar el ESTA, porque Bolivia no está en el Programa de Exención de Visa. Hace falta una entrevista en una embajada o consulado de EE. UU. Tener visa no garantiza la entrada: la decide el oficial en la frontera.",
      "por confirmar", "https://travel.state.gov/ (sitio oficial, no leído). " + BUSQ + " (iVisa, embassies.net y otros sitios no oficiales)"),
    tiempoCita: NA("No tenemos los tiempos de espera de la cita. Consúltalos en el sitio oficial antes de fijar fechas"),
    vuelo: D("BoA (Boliviana de Aviación) aparece operando vuelo directo Santa Cruz (VVI) – Miami (MIA). Duración promedio: entre 6 h 20 min y 6 h 50 min según dos buscadores. La frecuencia cambia según la fuente y la fecha (6 a 7 vuelos por semana). Avianca y LATAM aparecen con escala.",
      "por confirmar", "Kayak, Skyscanner y FlightConnections. " + BUSQ + ". Confirmar horarios en el sitio de BoA"),
    precioVuelo: NA("No copiamos precios de pasajes: cambian por fecha y por buscador"),
    clima: D("En febrero llueve poco: unas 1,7 pulgadas (≈ 43 mm) de promedio según WeatherSpark. No tenemos el dato de temperatura.",
      "por confirmar", "WeatherSpark (fuente de terceros). Datos oficiales: https://www.weather.gov/mfl/climate (no leídos)"),
    miamiOpen: D("El sitio oficial del torneo publica el Miami Open 2027 del 14 al 28 de marzo, en el Hard Rock Stadium, y dice que las fechas están sujetas a cambio. Otros sitios dan fechas distintas.",
      "verificado", "https://www.miamiopen.com/faq/"),
    otrosEventos: D("No encontramos las fechas 2027 de Ultra Music Festival, Calle Ocho Festival ni Miami International Boat Show. Suelen ser eventos de febrero y marzo, pero hay que confirmar cada año en su sitio oficial.",
      "por confirmar", BUSQ),
    springBreak: D("Marzo suele ser temporada de vacaciones de primavera de estudiantes en EE. UU. y puede haber más gente.", "por confirmar", "Conocimiento general, sin fuente leída"),
    moverse: D("El sitio de turismo de Miami recomienda la app GO Miami-Dade Transit (pases móviles y rutas) y menciona trolleys gratuitos en Coconut Grove, Little Havana, Little Haiti y Overtown. Una guía dice que el Metromover (centro y Brickell) es gratuito.",
      "por confirmar", "https://www.miamiandbeaches.com/plan-your-trip/mobile-apps y guías de viaje. " + BUSQ),

    /* ---- Dónde dormir ---- */
    plataformas: [
      { id: "pl-airbnb", nombre: "Airbnb", url: "https://www.airbnb.com", nota: "Alquileres por noche. Tiene una ayuda sobre las reglas de Miami Beach: https://www.airbnb.com/help/article/890" },
      { id: "pl-booking", nombre: "Booking.com", url: "https://www.booking.com", nota: "Hoteles y también alojamientos particulares." },
      { id: "pl-vrbo", nombre: "VRBO", url: "https://www.vrbo.com", nota: "Casas y departamentos completos." },
      { id: "pl-hotel", nombre: "Hotel, sitio directo", url: "", nota: "Compara con el sitio del propio hotel antes de pagar." }
    ],
    sinRanking: D("No hay un ranking verificado de cuál plataforma es «la mejor» para Miami. Lo útil es comparar el precio total (con tasas y limpieza) en dos o tres plataformas para tus fechas.",
      "no disponible", "—"),
    reglas: [
      D("Florida exige una licencia estatal (DBPR) para alquileres vacacionales. Pide el número y verifícalo.", "por confirmar", "Guías de anfitriones (Hostfully, Hostaway) en una búsqueda web. Oficial: https://www2.myfloridalicense.com (no leído)"),
      D("Miami Beach pide además un permiso local (Business Tax Receipt) y ofrece una herramienta oficial para verificar si un alquiler está autorizado: https://apps.miamibeachfl.gov/PracticeSafeRenting", "por confirmar", "https://www.miamibeachfl.gov/?p=28205 y la herramienta indicada. " + BUSQ),
      D("Las reglas de un condominio o de su asociación pueden prohibir alquileres cortos aunque el estado o la ciudad los permitan.", "por confirmar", "Un solo sitio del sector (Keycafe/Hostaway). " + BUSQ),
      D("La ciudad de Miami y el condado Miami-Dade tienen sus propias páginas sobre alquileres de corta estancia: https://www.miami.gov/Permits-Construction/Short-Term-RentalLodging-Procedures y https://miamidade.gov/building/standards/residential-short-term-vacation-rentals.asp", "por confirmar", BUSQ)
    ],
    antesDeReservar: [
      "Pide el número de licencia o registro del anfitrión y verifícalo en la herramienta oficial de la ciudad.",
      "Mira el precio total antes de pagar: tasas, limpieza y depósitos.",
      "Lee la política de cancelación, sobre todo si la visa aún no está aprobada.",
      "Paga y conversa dentro de la plataforma, no por fuera.",
      "Confirma por mensaje las reglas del edificio (ruido, visitas, estacionamiento) y la hora de llegada.",
      "Guarda capturas del anuncio y de la confirmación."
    ],
    zonas: [
      { id: "z-southbeach", nombre: "South Beach", rol: "Playa y noche", lat: 25.7826, lng: -80.1341,
        que: "Las guías la describen como la zona de playa y de vida nocturna (bares, restaurantes, clubes), con arena blanca, agua clara y arquitectura Art Deco. Varias la recomiendan para quien visita por primera vez; también la señalan como la más cara y concurrida de Miami Beach.",
        ojo: "Miami Beach tiene reglas propias para alquileres de corta estancia: verifica el permiso antes de reservar.",
        tags: ["playa", "noche", "arte", "caminar"], mov: "Una nota del Miami Herald la cita como zona caminable.",
        q: "South Beach, Miami Beach, FL", fuente: "Guías de viaje (Lonely Planet, Time Out, Rough Guides, Nomadic Matt). " + BUSQ },
      { id: "z-aventura", nombre: "Aventura", rol: "Cerca del congreso", lat: 25.957, lng: -80.139,
        que: "Zona al norte, donde queda la sede que mencionan los listados del congreso AMWC (JW Marriott Miami Turnberry). No encontramos guías turísticas de esta zona en nuestra búsqueda, así que no podemos describir su ambiente ni su oferta de alojamiento económico.",
        ojo: "Los alquileres tipo Airbnb pueden tener reglas propias de cada edificio o ciudad: pregunta antes de reservar.",
        tags: ["congreso"], mov: "Queda a unos 20 km en línea recta de South Beach (distancia calculada, no tiempo de viaje).",
        q: "Aventura, FL", fuente: "Listados de eventos para la sede; sin guía turística leída. " + BUSQ },
      { id: "z-midbeach", nombre: "Mid-Beach", rol: "Resorts y calma", lat: 25.812, lng: -80.123,
        que: "Zona intermedia de Miami Beach: ambiente algo más tranquilo y adulto que South Beach, con resorts de lujo. Una guía advierte que se camina menos que en South Beach.",
        ojo: "Miami Beach tiene reglas propias para alquileres de corta estancia: verifica el permiso antes de reservar.",
        tags: ["playa", "tranquilo"], mov: "Menos caminable que South Beach, según una guía.",
        q: "Mid-Beach, Miami Beach, FL", fuente: "Rough Guides, Nomadic Matt y otras guías. " + BUSQ },
      { id: "z-northbeach", nombre: "North Beach", rol: "Tranquila y familiar", lat: 25.85, lng: -80.119,
        que: "La más tranquila de Miami Beach según las guías. Suele citarse para familias y para quien busca ahorrar. Queda más lejos de la vida nocturna y tiene menos opciones para comer.",
        ojo: "Miami Beach tiene reglas propias para alquileres de corta estancia: verifica el permiso antes de reservar.",
        tags: ["playa", "tranquilo", "familia"], mov: "Más alejada de la zona de ambiente, según las guías.",
        q: "North Beach, Miami Beach, FL", fuente: "Guías de viaje (Nomadic Matt, Hertz y otras). " + BUSQ },
      { id: "z-brickell", nombre: "Brickell", rol: "Distrito financiero", lat: 25.7617, lng: -80.1918,
        que: "Zona de oficinas y edificios altos. Las guías mencionan que el Metrorail y el Metromover facilitan moverse.",
        ojo: "", tags: ["sinauto"], mov: "Metrorail y Metromover (el Metromover es gratuito según una guía).",
        q: "Brickell, Miami, FL", fuente: "Guías de viaje. " + BUSQ },
      { id: "z-downtown", nombre: "Downtown", rol: "Centro", lat: 25.7743, lng: -80.1937,
        que: "Centro de la ciudad. Una guía indica que el Metromover, que recorre el centro y Brickell, es gratuito.",
        ojo: "", tags: ["sinauto"], mov: "Metromover gratuito, según una guía.",
        q: "Downtown Miami, FL", fuente: "Una guía de viaje. " + BUSQ },
      { id: "z-wynwood", nombre: "Wynwood", rol: "Arte callejero", lat: 25.801, lng: -80.199,
        que: "Barrio de arte con galerías, murales y un Art Walk mensual según las guías.",
        ojo: "", tags: ["arte"], mov: "",
        q: "Wynwood, Miami, FL", fuente: "Guías de viaje. " + BUSQ },
      { id: "z-havana", nombre: "Little Havana", rol: "Cultura cubana", lat: 25.7656, lng: -80.2196,
        que: "Centro de la cultura cubana en Miami, con el Domino Park. Una guía lo recomienda para medio día de paseo y menciona un trolley gratuito.",
        ojo: "", tags: ["cultura"], mov: "Trolley gratuito mencionado por el sitio de turismo de Miami.",
        q: "Little Havana, Miami, FL", fuente: "Guías de viaje. " + BUSQ },
      { id: "z-grove", nombre: "Coconut Grove", rol: "Marina y parques", lat: 25.727, lng: -80.242,
        que: "Se describe como el barrio más antiguo de Miami, con puerto deportivo y zonas verdes. Es compacto y se recorre a pie. Una guía sugiere sus playas y su ritmo para quien quiere ir más despacio.",
        ojo: "", tags: ["caminar", "tranquilo", "naturaleza"], mov: "El Metrorail no llega a Coconut Grove, según una guía; hay un trolley gratuito.",
        q: "Coconut Grove, Miami, FL", fuente: "Guías de viaje. " + BUSQ },
      { id: "z-gables", nombre: "Coral Gables", rol: "Historia y piscina", lat: 25.7215, lng: -80.2684,
        que: "Barrio con la Venetian Pool y el hotel Biltmore (construido en 1926). Una nota del Miami Herald lo cita, junto con South Beach, entre las zonas caminables. Desde aquí se llega en auto a Key Biscayne y Miami Beach.",
        ojo: "", tags: ["caminar", "cultura", "naturaleza", "familia"], mov: "Caminable en su centro; para ir a otras zonas, auto o transporte compartido.",
        q: "Coral Gables, FL", fuente: "Sitio oficial de turismo de Miami, Visit Florida y una guía de AAA. " + BUSQ },
      { id: "z-keybiscayne", nombre: "Key Biscayne", rol: "Isla y parque", lat: 25.6937, lng: -80.1628,
        que: "Isla al sureste con playas y el parque estatal Bill Baggs Cape Florida, con senderos para bici y un faro (el edificio más antiguo de Miami-Dade, según una nota). Se menciona como plan de ritmo lento.",
        ojo: "", tags: ["playa", "naturaleza", "tranquilo"], mov: "Accesible en auto desde Coral Gables, según Visit Florida.",
        q: "Key Biscayne, FL", fuente: "Visit Florida, el sitio oficial del parque y guías. " + BUSQ }
    ],

    /* ---- Mapa ilustrativo (ficticio): posiciones relativas, no a escala ---- */
    mapa: [
      { id: "z-aeropuerto", nombre: "Aeropuerto (MIA)", x: 24, y: 120, w: 110, h: 34, tipo: "aero" },
      { id: "z-aventura", x: 262, y: 16, w: 128, h: 34 },
      { id: "z-wynwood", x: 140, y: 70, w: 96, h: 34 },
      { id: "z-northbeach", x: 262, y: 62, w: 128, h: 34 },
      { id: "z-downtown", x: 150, y: 160, w: 96, h: 34 },
      { id: "z-midbeach", x: 268, y: 150, w: 120, h: 34 },
      { id: "z-havana", x: 22, y: 215, w: 112, h: 34 },
      { id: "z-brickell", x: 150, y: 250, w: 96, h: 34 },
      { id: "z-southbeach", x: 268, y: 238, w: 120, h: 34 },
      { id: "z-gables", x: 22, y: 300, w: 112, h: 34 },
      { id: "z-grove", x: 112, y: 345, w: 120, h: 34 },
      { id: "z-keybiscayne", x: 262, y: 340, w: 128, h: 34 }
    ],
    aviso_mapa: "Mapa ilustrativo, ficticio: ubica las zonas unas respecto a otras. No está a escala, no mide distancias y no sirve para navegar. Para ruta real usa Google Maps.",

    /* ---- Plan ---- */
    pendientes: [
      "Revisar en el sitio oficial de EE. UU. cómo pedir la visa B1/B2 y la cita",
      "Verificar la vigencia del pasaporte",
      "Comparar vuelos (BoA directo y opciones con escala)",
      "Elegir una zona base (ver Dormir)",
      "Reservar alojamiento con licencia verificada",
      "Contratar seguro de viaje",
      "Confirmar las fechas de los eventos de marzo"
    ],
    eventos: [
      { id: "ev-amwc", nombre: "Congreso AMWC Americas (por confirmar)", desde: "2027-02-13", hasta: "2027-02-15" },
      { id: "ev-open", nombre: "Miami Open (fechas sujetas a cambio)", desde: "2027-03-14", hasta: "2027-03-28" },
      { id: "ev-viernes", nombre: "Viernes Culturales en Little Havana (tercer viernes, según una guía)", dias: ["2027-02-19", "2027-03-19"] }
    ],
    eventoViernes: D("Una guía menciona el festival gratuito Viernes Culturales, el tercer viernes de cada mes, en Little Havana. En 2027 serían el 19 de febrero y el 19 de marzo. Confirmar horario y si sigue vigente.", "por confirmar", BUSQ),

    /* ---- Congreso AMWC Americas 2027 ---- */
    sede: { nombre: "JW Marriott Miami Turnberry Resort & Spa", lat: 25.958, lng: -80.142 },
    congreso: {
      fechas: D("Del 13 al 15 de febrero de 2027 (3 días), según varios listados de eventos.", "por confirmar", "Showsbee, Luminik y Clocate. " + BUSQ + ". Web del organizador: amwcamericas.com (no apareció en la búsqueda)"),
      sede: D("JW Marriott Miami Turnberry Resort & Spa, en Aventura (19999 W Country Club Dr). Un listado de Canton Fair lo asocia al Miami Beach Convention Center, que parece un error porque los demás dicen Turnberry. Un listado antiguo decía «por definir».", "por confirmar", "Showsbee, Luminik, Clocate y Canton Fair. " + BUSQ),
      hotel: NA("No encontramos un hotel oficial del congreso ni una tarifa de grupo"),
      habitaciones: D("La ficha del hotel sede dice que tiene 685 habitaciones y suites. Que muchos asistentes se alojen ahí es una deducción nuestra, no un dato.", "por confirmar", "Ficha del hotel en marriott.com y miamiandbeaches.com. " + BUSQ),
      preguntas: [
        "¿El congreso tiene hotel oficial o un bloque de habitaciones con tarifa especial?",
        "¿La invitación ya incluye hotel, traslados o inscripción pagada?",
        "¿Cuáles son las fechas y el horario exactos de cada día (cada día de 13 a 15 de febrero)?",
        "¿Hay transporte entre el hotel oficial y la sede?"
      ]
    },
    /* Comparación para el caso del usuario (un mes de turismo, ahorrando, con 3 días de congreso al norte) */
    comparar: [
      { id: "z-southbeach", turismo: "Muy alto", ahorro: "Bajo: las guías la señalan como la más cara", sinauto: "Sí, se camina" },
      { id: "z-midbeach", turismo: "Medio", ahorro: "Medio: una guía dice que entre las calles 23 y 63 suele estar el mejor valor", sinauto: "Menos que South Beach" },
      { id: "z-northbeach", turismo: "Bajo", ahorro: "Alto: las guías la citan como la más económica de Miami Beach", sinauto: "Menos opciones para comer" },
      { id: "z-brickell", turismo: "Medio (ciudad)", ahorro: "Medio: sin dato de precios", sinauto: "Sí: Metrorail y Metromover" },
      { id: "z-aventura", turismo: "Sin dato", ahorro: "Sin dato", sinauto: "Sin dato" }
    ],
    avisoComparar: "Las columnas resumen lo que dicen las guías. Es un criterio nuestro, no reseñas ni precios, y puede cambiar según la fecha.",
    planMes: D("Una guía sugiere pasar la primera o las dos primeras semanas en South Beach para ver lo clásico y después cambiar a una base más tranquila o más barata (Brickell, Mid-Beach o un apartamento).", "por confirmar", "Guías de dónde alojarse en Miami (Nomadic Matt, Travel Lemming y otras). " + BUSQ),
    /* Hoteles que las guías citan como económicos (sin precios: no los copiamos) */
    hoteles: {
      "z-southbeach": { nombres: ["Gale South Beach", "Freehand Miami Beach", "Circa 39", "El Paseo", "Casa Ocean", "Casa Collins", "Albion Hotel", "Nassau Suite", "Claremont Hotel", "Lennox Miami Beach"], fuente: "SmarterTravel, Expedia, Booking.com y una guía de dónde alojarse. " + BUSQ },
      "z-brickell": { nombres: ["Smart Brickell Hotel"], fuente: "Una guía de dónde alojarse (la describe como hotel de 3 estrellas con suites). " + BUSQ },
      "z-midbeach": { nombres: [], fuente: "Una guía de Expedia recomienda mirar entre las calles 23 y 63, pero no nombra hoteles concretos. " + BUSQ },
      "z-aventura": { nombres: ["JW Marriott Miami Turnberry Resort & Spa (sede del congreso, no económico por naturaleza: confirmar tarifas)"], fuente: "Ficha del hotel. " + BUSQ }
    },
    precioHotel: NA("No copiamos precios de hoteles: varían por fecha y por plataforma. Una plataforma muestra Casa Collins en unos US$141 por noche, sin fecha confirmada; no lo tomes como tarifa"),

    /* ---- Apps y planes (lo que tomamos de otras apps de viaje) ---- */
    apps: [
      { nombre: "Uber y Lyft", nota: "El sitio oficial de turismo las recomienda como apps de transporte compartido." },
      { nombre: "ParkMobile y PayByPhone", nota: "El mismo sitio las cita como las apps de estacionamiento más usadas, por si alquilas auto." },
      { nombre: "GO Miami-Dade Transit", nota: "Para planear viajes en Metrorail, Metrobus y Metromover." },
      { nombre: "Experience Miami Beach", nota: "App de información general de Miami Beach (iPhone y Android)." },
      { nombre: "Wynwood Walls", nota: "App con recorridos de audio y novedades de los murales." }
    ],
    appsFuente: "Sitio oficial de turismo de Greater Miami & Miami Beach (página de apps). " + BUSQ,
    trolebuses: D("El sitio oficial indica que hay trolebuses gratuitos en barrios como Coconut Grove, Little Haiti y Little Havana.", "por confirmar", "miamiandbeaches.com. " + BUSQ),
    semanas: [
      { t: "Semana 1: playa y Art Deco", x: "South Beach, Ocean Drive y los murales de Wynwood Walls." },
      { t: "Semana 2: museos y barrios", x: "Museos (Frost Science, Rubell), Vizcaya, Little Havana y Coconut Grove." },
      { t: "Semana 3: salidas de un día", x: "Everglades, Key Biscayne y, según una guía, Key West como excursión de un día." },
      { t: "Semana 4: ritmo lento y comida", x: "Repetir lo que más te gustó, playas más tranquilas y los planes de comida." }
    ],
    semanasFuente: "Armado por nosotros a partir de guías de una semana en Miami (sitio oficial de turismo, Hello Tickets y blogs). Criterio nuestro, no un dato. " + BUSQ,
    categorias: ["Vuelo", "Alojamiento", "Comida", "Transporte", "Entradas y tours", "Compras", "Otro"],

    /* ---- Explorar ---- */
    etiquetas: { congreso: "Cerca del congreso", playa: "Playa", noche: "Vida nocturna", arte: "Arte y arquitectura", cultura: "Cultura e historia", naturaleza: "Naturaleza y parques",
      tranquilo: "Ambiente tranquilo", caminar: "Caminar", sinauto: "Moverme sin auto", familia: "Ir en familia" },
    avisoReco: "Orientación basada en lo que dicen las guías de cada zona. Es un criterio nuestro: no son reseñas, y no incluye precios, seguridad ni disponibilidad.",
    tamano: D("Una fuente indica que hay poco más de 25 millas (unos 40 km) entre el borde de los Everglades y el océano Atlántico. No encontramos cifras oficiales del área de la ciudad.", "por confirmar", BUSQ),
    autoSi: D("Las fuentes no coinciden: una dice que para explorar Miami a fondo se necesita auto; otra, que quien se queda en Miami, Miami Beach o el centro puede armar el viaje con transporte público, transporte compartido y quizá un auto alquilado para una o dos salidas.", "por confirmar", BUSQ + " (Miami New Times, Smarter Travel y otras)"),
    transporteLimites: D("Una guía señala que el Metrorail no llega a Miami Beach, Coconut Grove ni al Hard Rock Stadium (sede del Miami Open). El Metromover recorre el centro y Brickell.", "por confirmar", "Time Out y otras guías. " + BUSQ),
    puntosExtra: [
      { id: "x-amwc", nombre: "Sede del congreso (JW Marriott Turnberry)", lat: 25.958, lng: -80.142 },
      { id: "x-mia", nombre: "Aeropuerto de Miami (MIA)", lat: 25.7959, lng: -80.287 },
      { id: "x-stadium", nombre: "Hard Rock Stadium (Miami Open)", lat: 25.958, lng: -80.2389 }
    ],
    coordsEstado: D("Coordenadas de referencia de cada zona escritas de memoria; las distancias son en línea recta y no son tiempos de viaje.", "por confirmar", "Sin fuente: calculado por la app"),
    wow: [
      { id: "w-walls", nombre: "Wynwood Walls", zona: "z-wynwood", texto: "Museo al aire libre de murales pintados con aerosol por artistas conocidos del arte callejero.", fuente: "Guías (Lonely Planet, Expedia, Time Out). " + BUSQ },
      { id: "w-deco", nombre: "Distrito Art Deco y Ocean Drive", zona: "z-southbeach", texto: "Se cita como una de las mayores colecciones de arquitectura Art Deco del mundo. Una forma común de verlo es un recorrido guiado a pie o en bici.", fuente: "Guías de viaje. " + BUSQ },
      { id: "w-vizcaya", nombre: "Vizcaya Museum and Gardens", zona: "z-grove", texto: "Recomendado por su historia y arquitectura. La zona exacta (cerca de Coconut Grove) falta confirmarla.", fuente: "Guías de viaje. " + BUSQ },
      { id: "w-venetian", nombre: "Venetian Pool", zona: "z-gables", texto: "Piscina histórica en Coral Gables, descrita como plan familiar.", fuente: "Sitio oficial de turismo de Miami y Visit Florida. " + BUSQ },
      { id: "w-biltmore", nombre: "Hotel Biltmore", zona: "z-gables", texto: "Construido en 1926. Se describe como una experiencia de lujo con una piscina inmensa; una fuente le atribuye 600.000 galones.", fuente: "Visit Florida. " + BUSQ },
      { id: "w-faro", nombre: "Parque estatal Bill Baggs y el faro de Cape Florida", zona: "z-keybiscayne", texto: "Playa y senderos para bici en el extremo sur de Key Biscayne. El faro es el edificio más antiguo de Miami-Dade según una nota.", fuente: "Una nota turística; sitio oficial: floridastateparks.org (no leído). " + BUSQ },
      { id: "w-havana", nombre: "Little Havana: Domino Park y Viernes Culturales", zona: "z-havana", texto: "Cultura cubana, comida y arte callejero. Un festival gratuito el tercer viernes de cada mes, según una guía.", fuente: "Guías de viaje. " + BUSQ },
      { id: "w-glades", nombre: "Paseo en aerobote por los Everglades", zona: "", texto: "Recorrido por pantanos para ver caimanes y fauna. Una guía menciona unos US$37, sin fecha: confirma el precio.", fuente: "Una guía de viaje. " + BUSQ },
      { id: "w-bahia", nombre: "Paseo en barco por la bahía Biscayne", zona: "", texto: "Varias guías lo sugieren junto con Everglades. No tenemos detalles de empresas ni precios.", fuente: "Guías de viaje. " + BUSQ }
    ]
  };
})();
