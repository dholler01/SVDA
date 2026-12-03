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
      { id: "z-southbeach", nombre: "South Beach", rol: "Playa y ambiente",
        que: "Las guías la describen como la zona de playa para visitantes, con arena blanca, agua clara y arquitectura Art Deco.",
        ojo: "Miami Beach tiene reglas propias para alquileres de corta estancia: verifica el permiso antes de reservar.",
        q: "South Beach, Miami Beach, FL", fuente: "Guías de viaje (Lonely Planet, Time Out, Expedia). " + BUSQ },
      { id: "z-brickell", nombre: "Brickell", rol: "Distrito financiero",
        que: "Zona de oficinas y edificios altos. Las guías mencionan que el Metrorail y el Metromover facilitan moverse.",
        ojo: "", q: "Brickell, Miami, FL", fuente: "Guías de viaje. " + BUSQ },
      { id: "z-wynwood", nombre: "Wynwood", rol: "Arte callejero",
        que: "Barrio de arte con galerías, murales y un Art Walk mensual según las guías.",
        ojo: "", q: "Wynwood, Miami, FL", fuente: "Guías de viaje. " + BUSQ },
      { id: "z-havana", nombre: "Little Havana", rol: "Cultura cubana",
        que: "Centro de la cultura cubana en Miami, con el Domino Park. Una guía lo recomienda para medio día de paseo.",
        ojo: "", q: "Little Havana, Miami, FL", fuente: "Guías de viaje. " + BUSQ },
      { id: "z-grove", nombre: "Coconut Grove", rol: "Marina y parques",
        que: "Se describe como el barrio más antiguo de Miami, con puerto deportivo y zonas verdes. Es compacto y se recorre a pie.",
        ojo: "", q: "Coconut Grove, Miami, FL", fuente: "Guías de viaje. " + BUSQ },
      { id: "z-downtown", nombre: "Downtown", rol: "Centro",
        que: "Centro de la ciudad. Una guía indica que el Metromover es gratuito.",
        ojo: "", q: "Downtown Miami, FL", fuente: "Una guía de viaje. " + BUSQ }
    ],

    /* ---- Mapa ilustrativo (ficticio): posiciones relativas, no a escala ---- */
    mapa: [
      { id: "z-aeropuerto", nombre: "Aeropuerto (MIA)", x: 24, y: 120, w: 110, h: 34, tipo: "aero" },
      { id: "z-wynwood", x: 140, y: 70, w: 96, h: 34 },
      { id: "z-downtown", x: 150, y: 160, w: 96, h: 34 },
      { id: "z-havana", x: 22, y: 215, w: 112, h: 34 },
      { id: "z-brickell", x: 150, y: 250, w: 96, h: 34 },
      { id: "z-grove", x: 112, y: 345, w: 120, h: 34 },
      { id: "z-southbeach", x: 268, y: 235, w: 120, h: 34 }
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
      { id: "ev-open", nombre: "Miami Open (fechas sujetas a cambio)", desde: "2027-03-14", hasta: "2027-03-28" }
    ]
  };
})();
