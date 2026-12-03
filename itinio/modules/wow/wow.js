/* Módulo «Wow»: inspiración. Galería satelital, curiosidades y números calculados. */
(() => {
  const I = window.Itinio, D = window.DATA;
  const { esc, tag, dato, gmaps, favBtn, km } = I;

  const cielo = () => `
    <h1 class="titulo">Faiyum desde el cielo</h1>
    <p class="intro">Egipto visto desde un satélite. Cuatro imágenes que parecen pinturas.</p>
    ${D.galeria.map((g) => `
      <article class="card ${g.principal ? "principal" : ""}">
        <img class="foto" src="${esc(g.img)}" alt="${esc(g.titulo)}, vista satelital de ${esc(g.lugar)}" loading="${g.principal ? "eager" : "lazy"}">
        <div class="cuerpo">
          ${g.principal ? '<span class="pill-principal">La que lo empezó todo</span>' : ""}
          <h3>${esc(g.titulo)}</h3>
          <p class="lugar">${esc(g.lugar)} · ${g.lat}, ${g.lng}</p>
          <p>${esc(g.texto)}</p>
          <div class="acciones">
            <a class="btn" href="${gmaps(g.lat, g.lng)}" target="_blank" rel="noopener noreferrer">Ver en Google Maps satélite</a>
            ${favBtn("g-" + g.id, g.titulo)}
          </div>
          <p class="credito">Crédito: ${esc(g.credito.valor)} ${tag(g.credito.estado)}</p>
        </div>
      </article>`).join("")}
    <div class="aviso"><b>Antes de publicar:</b> ${esc(D.licenciaImagenes.valor)} ${tag(D.licenciaImagenes.estado)}
      <span class="fuente">Fuente: ${I.linkify(D.licenciaImagenes.fuente)} · ${esc(D.licenciaImagenes.fecha)}</span></div>`;

  const curiosidades = () => {
    const c = D.curiosidades;
    const bloque = (x) => `<article class="card"><div class="cuerpo"><h3>${esc(x.nombre)}</h3>
      <p class="lugar">${esc(x.pais)}</p><p>${esc(x.texto)}</p> ${tag(x.estado)}
      <span class="fuente">Fuente: ${esc(x.fuente)} · ${esc(D.fecha)}</span></div></article>`;
    return `<h1 class="titulo">Curiosidades</h1><p class="intro">${esc(c.intro)}</p>
      <div class="etq">Hechos por personas</div><div class="dosCol">${c.humanas.map(bloque).join("")}</div>
      <div class="etq">Formas naturales</div><div class="dosCol">${c.naturales.map(bloque).join("")}</div>
      <p class="cierre">${esc(c.cierre)}</p>`;
  };

  /* Números calculados con las coordenadas de la galería (fórmula del círculo máximo). */
  const numeros = () => {
    const P = D.galeria, nombre = (g) => g.titulo;
    let max = null, min = null;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const d = km(P[i], P[j]);
      if (!max || d > max.d) max = { d, a: P[i], b: P[j] };
      if (!min || d < min.d) min = { d, a: P[i], b: P[j] };
    }
    const lats = P.map((p) => p.lat), lngs = P.map((p) => p.lng);
    const medLat = (Math.min(...lats) + Math.max(...lats)) / 2;
    const ancho = km({ lat: medLat, lng: Math.min(...lngs) }, { lat: medLat, lng: Math.max(...lngs) });
    const alto = km({ lat: Math.min(...lats), lng: lngs[0] }, { lat: Math.max(...lats), lng: lngs[0] });
    const centro = { lat: lats.reduce((a, b) => a + b) / P.length, lng: lngs.reduce((a, b) => a + b) / P.length };
    const hastaAca = km(D.origen, centro);
    const calc = (valor, extra) => ({ valor, estado: "por confirmar", fecha: D.fecha,
      fuente: `Calculado en línea recta con las coordenadas que aportaste${extra ? ". " + extra : ""}` });
    const tarjetas = [
      { n: `${max.d} km`, t: `Entre «${nombre(max.a)}» y «${nombre(max.b)}»`, d: calc("Los dos puntos más separados de la galería.") },
      { n: `${min.d} km`, t: `Entre «${nombre(min.a)}» y «${nombre(min.b)}»`, d: calc("Los dos puntos más cercanos.") },
      { n: `${ancho} × ${alto} km`, t: "Cuadro que contiene las 4 imágenes", d: calc("Ancho (este-oeste) por alto (norte-sur).") },
      { n: `${hastaAca.toLocaleString("es-BO")} km`, t: `Desde ${D.origen.nombre} hasta el centro de las 4 imágenes`, d: calc("No es la ruta de vuelo ni su duración.", "Punto de partida: coordenadas de la ciudad escritas de memoria") },
      { n: "1800 × 1200 px", t: "Tamaño de cada imagen", d: D.imagenArchivo }
    ];
    return `<h1 class="titulo">Números</h1>
      <p class="intro">Cifras calculadas a partir de tus coordenadas. Si una coordenada cambia, el número cambia.</p>
      ${tarjetas.map((x) => `<article class="card"><div class="cuerpo"><p class="km">${esc(x.n)}</p><h3>${esc(x.t)}</h3>
        <span class="fuente">${esc(x.d.valor === x.n ? "" : x.d.valor)} ${tag(x.d.estado)}</span>
        <span class="fuente">Fuente: ${esc(x.d.fuente)} · ${esc(x.d.fecha)}</span></div></article>`).join("")}`;
  };

  I.resolverFav((id) => {
    const g = D.galeria.find((x) => "g-" + x.id === id);
    return g ? { nombre: g.titulo, sub: "Galería · " + g.lugar, href: gmaps(g.lat, g.lng) } : null;
  });

  I.registrar({
    id: "wow", nombre: "Wow", icono: "✦",
    tabs: [
      { id: "cielo", titulo: "Cielo", icono: "◐", render: cielo },
      { id: "curiosidades", titulo: "Curiosidades", icono: "✦", render: curiosidades },
      { id: "numeros", titulo: "Números", icono: "∑", render: numeros }
    ]
  });
})();
