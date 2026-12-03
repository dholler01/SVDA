(() => {
  const D = window.DATA;
  const $vista = document.getElementById("vista");
  let mapa = null;

  /* ---------- utilidades ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (s) => s.replace(/\s+/g, "-");
  const linkify = (t) => esc(t).replace(/(https?:\/\/[^\s)]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');

  const gmaps = (lat, lng) =>
    `https://www.google.com/maps/@?api=1&map_action=map&center=${lat},${lng}&zoom=14&basemap=satellite`;

  const km = (a, b) => {
    const R = 6371, r = (x) => (x * Math.PI) / 180;
    const dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
  };

  /* ---------- favoritos (solo en este navegador) ---------- */
  const KEY = "desde-el-cielo:favoritos";
  let memoria = [];
  const leerFav = () => {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return memoria; }
  };
  const guardarFav = (l) => {
    memoria = l;
    try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* sin almacenamiento */ }
  };
  const esFav = (id) => leerFav().includes(id);
  const favBtn = (id, nombre) =>
    `<button class="btn suave" data-fav="${esc(id)}" aria-pressed="${esFav(id)}"><span class="ico" aria-hidden="true">${esFav(id) ? "♥" : "♡"}</span> Guardar<span class="sr"> en favoritos: ${esc(nombre)}</span></button>`;

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-fav]");
    if (!b) return;
    const id = b.dataset.fav;
    const l = leerFav();
    guardarFav(l.includes(id) ? l.filter((x) => x !== id) : [...l, id]);
    if (location.hash === "#favoritos") return render();
    document.querySelectorAll(`[data-fav="${CSS.escape(id)}"]`).forEach((x) => {
      x.setAttribute("aria-pressed", esFav(id));
      x.querySelector(".ico").textContent = esFav(id) ? "♥" : "♡";
    });
  });

  /* ---------- piezas ---------- */
  const tag = (estado) => `<span class="tag ${slug(estado)}">${esc(estado)}</span>`;
  const dato = (titulo, d) => `
    <div class="dato"><b>${esc(titulo)}</b>${esc(d.valor)} ${tag(d.estado)}
      <span class="fuente">Fuente: ${linkify(d.fuente)} · ${esc(d.fecha)}</span></div>`;

  /* ---------- vistas ---------- */
  const vistaCielo = () => `
    <h1 class="titulo">Faiyum desde el cielo</h1>
    <p class="intro">Faiyum, Egipto, visto desde un satélite. Cuatro imágenes que parecen pinturas.</p>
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
      <span class="fuente">Fuente: ${linkify(D.licenciaImagenes.fuente)} · ${esc(D.licenciaImagenes.fecha)}</span></div>`;

  const vistaMapa = () => `
    <h1 class="titulo">Explorar Faiyum</h1>
    <p class="intro">Toca un punto para ver su ficha. El mapa usa imágenes satelitales de Esri.</p>
    <div id="mapa-el" role="region" aria-label="Mapa satelital de Faiyum. La lista de lugares está debajo."></div>
    <div class="leyenda"><span><b class="pin g" aria-hidden="true">◆</b> Galería</span><span><b class="pin p" aria-hidden="true">⌂</b> Pueblo</span><span><b class="pin n" aria-hidden="true">▲</b> Naturaleza</span><span><b class="pin o" aria-hidden="true">●</b> Oasis</span></div>
    <ul class="lista-lugares">
      ${D.lugares.map((p) => `
        <li><div><b>${esc(p.nombre)}</b> ${tag(p.estado)}
          <span class="fuente">${esc(p.desc)}</span>
          <span class="fuente">Fuente: ${linkify(p.fuente)} · ${esc(D.fecha)}</span></div>
          ${favBtn(p.id, p.nombre)}</li>`).join("")}
    </ul>`;

  const iniciarMapa = () => {
    const el = document.getElementById("mapa-el");
    if (!el) return;
    if (!window.L) { el.outerHTML = '<p class="sin-mapa">No se pudo cargar el mapa. La lista de lugares de abajo sigue disponible.</p>'; return; }
    mapa = L.map(el, { scrollWheelZoom: false }).setView([29.28, 30.35], 9);
    const capa = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 17,
      attribution: "Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics y la comunidad GIS"
    }).addTo(mapa);
    let avisado = false;
    capa.on("tileerror", () => {
      if (avisado) return; avisado = true;
      el.insertAdjacentHTML("afterend", '<p class="aviso">No cargó la imagen satelital del mapa en este visor. Los puntos están en su posición; usa «Abrir en Google Maps» en cada ficha para ver el satélite.</p>');
    });
    const glifo = { galeria: ["g", "◆"], pueblo: ["p", "⌂"], naturaleza: ["n", "▲"], oasis: ["o", "●"] };
    const pts = D.lugares.map((p) => {
      const [c, g] = glifo[p.tipo];
      /* L.marker (no circleMarker): se enfoca con Tab y abre la ficha con Enter */
      const m = L.marker([p.lat, p.lng], {
        keyboard: true, title: p.nombre, alt: p.nombre,
        icon: L.divIcon({ className: "pin-mapa", html: `<span class="pin ${c}" aria-hidden="true">${g}</span>`, iconSize: [36, 36], iconAnchor: [18, 18] })
      }).addTo(mapa);
      m.bindPopup(`<b>${esc(p.nombre)}</b><br>${esc(p.desc)}<br>${tag(p.estado)}<br>
        <a href="${gmaps(p.lat, p.lng)}" target="_blank" rel="noopener noreferrer">Abrir en Google Maps</a>`);
      return [p.lat, p.lng];
    });
    mapa.fitBounds(pts, { padding: [30, 30] });
  };

  const vistaDormir = () => `
    <h1 class="titulo">Dónde dormir</h1>
    <p class="intro">Precios de referencia vistos en diciembre 2026, por noche. Cambian con la fecha.</p>
    ${D.alojamientos.map((a) => `
      <article class="card"><div class="cuerpo">
        <h3>${esc(a.nombre)}</h3><p class="lugar">${esc(a.lugar)}</p>
        ${a.aviso ? `<div class="aviso">${esc(a.aviso)}</div>` : ""}
        ${dato("Precio", a.precio)}
        ${dato("Baño", a.bano)}
        ${dato("Bichos y clima", a.clima)}
        ${dato("Estilo «aesthetic»", a.estilo)}
        <p class="fuente">${esc(a.nota)}</p>
        <div class="acciones">
          ${a.enlace ? `<a class="btn" href="${esc(a.enlace)}" target="_blank" rel="noopener noreferrer">Ver anuncio (Airbnb)</a>` : ""}
          ${favBtn(a.id, a.nombre)}
        </div>
      </div></article>`).join("")}`;

  const vistaComparar = () => `
    <h1 class="titulo">Comparar destinos</h1>
    <p class="intro">Presupuesto diario, visa para bolivianos y distancia en línea recta desde ${esc(D.origen.nombre)}.</p>
    ${D.destinos.map((d) => {
      const dist = km(D.origen, d);
      return `<article class="card"><div class="cuerpo">
        <h3>${esc(d.nombre)}</h3><p class="lugar">${esc(d.pais)}</p>
        <div class="comp">
          <div class="fila">${dato("Presupuesto diario", d.presupuesto)}</div>
          <div class="fila">${dato("Visa para bolivianos", d.visa)}</div>
          <div class="fila"><div class="dato"><b>Distancia desde Santa Cruz</b>
            <span class="km">${dist.toLocaleString("es-BO")} km</span> ${tag("por confirmar")}
            <span class="fuente">Calculada en línea recta hasta «${esc(d.ref)}», con coordenadas de referencia sin fuente. No es la ruta ni la duración del vuelo. · ${esc(D.fecha)}</span></div></div>
        </div></div></article>`;
    }).join("")}`;

  const vistaCuriosidades = () => {
    const c = D.curiosidades;
    const bloque = (x) => `<article class="card"><div class="cuerpo"><h3>${esc(x.nombre)}</h3>
      <p class="lugar">${esc(x.pais)}</p><p>${esc(x.texto)}</p> ${tag(x.estado)}
      <span class="fuente">Fuente: ${esc(x.fuente)} · ${esc(D.fecha)}</span></div></article>`;
    return `<h1 class="titulo">Curiosidades</h1><p class="intro">${esc(c.intro)}</p>
      <div class="etq">Hechos por personas</div><div class="dosCol">${c.humanas.map(bloque).join("")}</div>
      <div class="etq">Formas naturales</div><div class="dosCol">${c.naturales.map(bloque).join("")}</div>
      <p class="cierre">${esc(c.cierre)}</p>`;
  };

  const vistaFavoritos = () => {
    const ids = leerFav();
    const items = [];
    ids.forEach((id) => {
      const g = D.galeria.find((x) => "g-" + x.id === id);
      if (g) return items.push({ id, nombre: g.titulo, sub: "Galería · " + g.lugar, href: gmaps(g.lat, g.lng) });
      const p = D.lugares.find((x) => x.id === id);
      if (p) return items.push({ id, nombre: p.nombre, sub: "Lugar en el mapa", href: gmaps(p.lat, p.lng) });
      const a = D.alojamientos.find((x) => x.id === id);
      if (a) items.push({ id, nombre: a.nombre, sub: "Alojamiento · " + a.precio.valor + " (" + a.precio.estado + ")", href: a.enlace });
    });
    return `<h1 class="titulo">Favoritos</h1>
      <p class="intro">Se guardan solo en este navegador. No hay cuentas.</p>
      ${items.length ? `<ul class="lista-lugares">${items.map((i) => `
        <li><div><b>${esc(i.nombre)}</b><span class="fuente">${esc(i.sub)}</span>
          ${i.href ? `<a href="${esc(i.href)}" target="_blank" rel="noopener noreferrer">Abrir</a>` : ""}</div>${favBtn(i.id, i.nombre)}</li>`).join("")}</ul>`
        : '<p class="vacio">Aún no guardas nada. Toca «♡ Guardar» en una ficha.</p>'}`;
  };

  const vistas = { cielo: vistaCielo, mapa: vistaMapa, dormir: vistaDormir, comparar: vistaComparar, curiosidades: vistaCuriosidades, favoritos: vistaFavoritos };

  function render() {
    const t = (location.hash || "#cielo").slice(1);
    const nombre = vistas[t] ? t : "cielo";
    if (mapa) { mapa.remove(); mapa = null; }
    $vista.innerHTML = vistas[nombre]() +
      '<p class="pie">Cada dato muestra si está <b>verificado</b>, <b>por confirmar</b> o <b>no disponible</b>, con fuente y fecha. Si falta algo, lo decimos.</p>';
    document.querySelectorAll(".tabs a").forEach((a) =>
      a.dataset.tab === nombre ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    if (nombre === "mapa") iniciarMapa();
    const h1 = $vista.querySelector("h1");
    document.title = (h1 ? h1.textContent + " · " : "") + "Desde el cielo";
    window.scrollTo(0, 0);
    if (moverFoco && h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
  }
  let moverFoco = false;
  document.querySelector(".salto").addEventListener("click", (e) => { e.preventDefault(); $vista.focus(); });
  window.addEventListener("hashchange", () => { moverFoco = true; render(); });
  render();
})();
