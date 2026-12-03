/* Parte «Miami»: guía para viajar entre febrero y marzo.
   Independiente de las demás: usa su propia información (window.DATA_MIAMI) y sus propias claves de
   almacenamiento («miami-*»). Pestañas: Inicio, Dormir, Explorar, Mapa (ilustrativo) y Mi viaje (congreso, fechas y guardados). */
(() => {
  const I = window.Itinio, M = window.DATA_MIAMI;
  const { esc, tag, dato, uid, leer, guardar, campo, linkify } = I;
  const st = { zona: null, msg: "" };
  const zona = (id) => M.zonas.find((z) => z.id === id);
  const gmq = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
  const fechaTxt = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });
  const tab = (id) => `<a class="btn suave chico" href="#miami-${id}">`;
  const ic = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
  const ICONOS = {
    inicio: ic('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
    dormir: ic('<path d="M3 18v-8"/><path d="M3 14h18v4"/><path d="M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.5"/>'),
    explorar: ic('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
    mapa: ic('<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14"/><path d="M15 6v14"/>'),
    viaje: ic('<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M4 13h16"/>')
  };

  /* ---------- favoritos propios (no se mezclan con los de Desiertos) ---------- */
  const favs = () => leer("miami-favs", []);
  const esFav = (id) => favs().includes(id);
  const favBtn = (id, n) => `<button class="btn suave chico" data-act="m-fav" data-id="${id}" aria-pressed="${esFav(id)}"><span class="ico" aria-hidden="true">${esFav(id) ? "♥" : "♡"}</span> ${esFav(id) ? "Guardado" : "Guardar"}<span class="sr"> ${esc(n)}</span></button>`;
  I.actos["m-fav"] = (el) => {
    const id = el.dataset.id, l = favs();
    guardar("miami-favs", l.includes(id) ? l.filter((x) => x !== id) : [...l, id]);
    if (I.ruta().tab === "viaje") return I.refrescar();
    document.querySelectorAll(`[data-act="m-fav"][data-id="${CSS.escape(id)}"]`).forEach((b) => {
      b.setAttribute("aria-pressed", esFav(id)); b.querySelector(".ico").textContent = esFav(id) ? "♥" : "♡";
    });
  };

  /* ---------- plan propio ---------- */
  const plan = () => { const p = leer("miami-plan", null) || { llegada: "", salida: "", notas: "", tareas: M.pendientes.map((t) => ({ id: uid(), texto: t, ok: false })) };
    p.items = p.items || []; p.gastos = p.gastos || []; p.personas = p.personas || 1; return p; };
  const mutPlan = (fn) => { const p = plan(); fn(p); guardar("miami-plan", p); };
  const noches = (p) => (p.llegada && p.salida ? Math.round((new Date(p.salida) - new Date(p.llegada)) / 864e5) : 0);

  /* ---------- Resumen ---------- */
  const hero = `<section class="hero" aria-labelledby="h-hero">
      <p class="hero-k">Itinio · Miami</p>
      <h1 class="titulo" id="h-hero">Un mes en Miami</h1>
      <p class="hero-p">Febrero y marzo de 2027, con el congreso AMWC Americas de por medio. Guía de zonas, alojamiento y cosas wow, con cada dato etiquetado.</p>
      <div class="hero-chips"><span>Congreso 13–15 feb · por confirmar</span><span>Visa B1/B2 · por confirmar</span></div>
      <svg class="hero-ola" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 20 q25-18 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V40 H0Z"/></svg></section>`;
  const acc = (titulo, cuerpo, abierto) => `<details class="acc"${abierto ? " open" : ""}><summary>${esc(titulo)}</summary><div class="acc-c">${cuerpo}</div></details>`;

  const resumen = () => `
    ${hero}
    <article class="card dest"><div class="cuerpo"><span class="chip">Nuestra sugerencia para ti</span>
      <h2 class="h2">Base en South Beach, luego un cambio más barato</h2>
      <p>Si quieres estar donde más turistas van y moverte fácil, las guías apuntan a South Beach. Para ahorrar en un mes, ellas mismas sugieren pasar después a Mid-Beach, North Beach o un apartamento. El congreso queda al norte, en Aventura: son 3 días y se puede ir en transporte compartido.</p>
      <p class="fuente">Es un criterio nuestro basado en descripciones de guías, no reseñas ni precios. ${tag("por confirmar")}</p>
      <div class="acciones">${tab("dormir")}Comparar zonas y hoteles</a>${tab("viaje")}Ver el congreso</a></div></div></article>
    <div class="atajos-g"><a href="#miami-explorar"><b>Explorar</b><span>Qué zona, tamaño y cosas wow</span></a><a href="#miami-mapa"><b>Mapa</b><span>Zonas ilustrativas</span></a></div>
    ${acc("Visa para bolivianos", dato("Estados Unidos", M.visa) + dato("Tiempo de espera de la cita", M.tiempoCita))}
    ${acc("Vuelo desde Santa Cruz", dato("Rutas", M.vuelo) + dato("Precio", M.precioVuelo) + `<p class="fuente">Distancia en línea recta Santa Cruz – Miami: ${I.km(window.DATA.origen, M.ciudad).toLocaleString("es-BO")} km (calculada con coordenadas de referencia) ${tag("por confirmar")}</p>`)}
    ${acc("Clima", dato("Febrero", M.clima))}
    ${acc("Eventos en tus fechas", dato("Miami Open", M.miamiOpen) + dato("Otros eventos", M.otrosEventos) + dato("Vacaciones de primavera", M.springBreak))}
    ${acc("Moverse", dato("Transporte", M.moverse))}`;

  /* ---------- Dormir ---------- */
  const comparar = () => `<ul class="comp">${M.comparar.map((c) => { const z = zona(c.id), d = I.km(z, M.sede);
    return `<li class="comp-i"><div class="comp-h"><b>${esc(z.nombre)}</b><span class="chip">${esc(z.rol)}</span></div>
      <dl><div><dt>Turismo</dt><dd>${esc(c.turismo)}</dd></div><div><dt>Ahorro</dt><dd>${esc(c.ahorro)}</dd></div><div><dt>Sin auto</dt><dd>${esc(c.sinauto)}</dd></div>
      <div><dt>Hasta el congreso</dt><dd>${d < 2 ? "Junto a la sede" : d + " km en línea recta"}</dd></div></dl></li>`; }).join("")}</ul>
    <p class="fuente">${esc(M.avisoComparar)} Distancias calculadas con coordenadas aproximadas, no son tiempos de viaje. ${tag("por confirmar")}</p>`;
  const hoteles = (z) => { const h = M.hoteles[z.id]; if (!h) return "";
    return `<div class="dato"><b>Hoteles que citan las guías</b>${h.nombres.length ? `<ul class="hlist">${h.nombres.map((n) => `<li><a href="${gmq(n + ", " + z.nombre + ", FL")}" target="_blank" rel="noopener noreferrer">${esc(n)}<span class="sr"> en Google Maps</span></a></li>`).join("")}</ul>` : "<p>Las guías que leímos no nombran hoteles concretos aquí.</p>"}
      <span class="fuente">Fuente: ${esc(h.fuente)} · ${esc(M.fecha)} ${tag("por confirmar")}</span></div>`; };
  const dormir = () => `
    <h1 class="titulo">Dónde dormir</h1>
    <p class="intro">Para un mes de turismo, ahorrando y con 3 días de congreso al norte.</p>
    <h2 class="h2">Comparar zonas</h2>
    ${comparar()}
    <article class="card dest"><div class="cuerpo"><span class="chip">Si te quedas un mes</span>${dato("Plan sugerido por guías", M.planMes)}</div></article>
    <h2 class="h2">Zonas y hoteles</h2><p class="intro">Toca una zona para ver su ficha, los hoteles que citan las guías y sus enlaces.</p>
    ${M.zonas.map((z) => `<details class="acc zona"><summary><span>${esc(z.nombre)} <small class="rol">${esc(z.rol)}</small></span></summary><div class="acc-c">
      <p>${esc(z.que)}</p>${z.ojo ? `<div class="aviso">${esc(z.ojo)}</div>` : ""}
      ${hoteles(z)}
      <p class="fuente">Fuente: ${esc(z.fuente)} · ${esc(M.fecha)} ${tag("por confirmar")}</p>
      <div class="acciones"><a class="btn suave chico" href="${gmq(z.q)}" target="_blank" rel="noopener noreferrer">Ver en Google Maps<span class="sr"> ${esc(z.nombre)}</span></a>
        <a class="btn suave chico" href="#miami-mapa" data-act="m-ver-zona" data-id="${z.id}">Ubicar en el mapa<span class="sr"> ${esc(z.nombre)}</span></a>${favBtn(z.id, z.nombre)}</div></div></details>`).join("")}
    <p class="fuente">${esc(M.precioHotel.valor)} ${tag(M.precioHotel.estado)} · ${esc(M.fecha)}</p>
    <h2 class="h2">Dónde buscar un Airbnb</h2>
    ${acc("Plataformas", M.plataformas.map((p) => `<div class="dato"><b>${esc(p.nombre)}</b>${linkify(p.nota)}
        ${p.url ? `<a class="btn suave chico" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Abrir ${esc(p.nombre)}</a>` : ""}</div>`).join("") + dato("¿Cuál es la mejor?", M.sinRanking))}
    ${acc("Reglas de alquiler en Miami", M.reglas.map((r, i) => dato("Regla " + (i + 1), r)).join("") + '<p class="fuente">Las reglas cambian. Confirma en las páginas oficiales antes de reservar.</p>')}
    ${acc("Antes de reservar un Airbnb", `<ol class="pasos">${M.antesDeReservar.map((t) => `<li>${esc(t)}</li>`).join("")}</ol><p class="fuente">Son consejos de precaución generales, no datos de un anuncio concreto.</p>`)}`;
  I.actos["m-ver-zona"] = (el) => { st.zona = el.dataset.id; };

  /* ---------- Mapa ilustrativo ---------- */
  const mapa = () => {
    const nombreDe = (m) => m.nombre || zona(m.id).nombre;
    const z = st.zona && zona(st.zona);
    return `<h1 class="titulo">Mapa de zonas</h1>
      <p class="intro">Toca una zona para ver su ficha.</p>
      <svg class="mapa-svg" viewBox="0 0 400 420" role="group" aria-label="Mapa ilustrativo de zonas de Miami. Las zonas son botones.">
        <rect width="400" height="420" class="m-oceano"/>
        <path d="M0 0 H250 C262 80 244 150 258 230 C268 300 250 360 238 420 H0Z" class="m-tierra"/>
        <path d="M250 0 C262 80 244 150 258 230 C268 300 250 360 238 420 H300 C314 330 304 260 312 200 C320 130 300 60 306 0Z" class="m-bahia"/>
        <path d="M306 0 C300 60 320 130 312 200 C304 260 314 330 300 420 H340 C352 330 338 260 346 200 C354 130 336 60 342 0Z" class="m-isla"/>
        <text x="262" y="214" class="m-txt" text-anchor="middle">Bahía</text>
        <text x="334" y="408" class="m-txt" text-anchor="middle">Océano Atlántico</text>
        <g class="m-norte" aria-hidden="true"><path d="M30 40 l8 -22 l8 22 l-8 -6Z"/><text x="38" y="58" text-anchor="middle">N</text></g>
        ${M.mapa.map((m) => `<g class="m-zona${m.tipo === "aero" ? " aero" : ""}${m.id === st.zona ? " sel" : ""}" ${m.tipo === "aero" ? "" : `role="button" tabindex="0" data-act="m-zona" data-id="${m.id}" aria-pressed="${m.id === st.zona}"`}
          ${m.tipo === "aero" ? 'aria-hidden="true"' : `aria-label="${esc(nombreDe(m))}"`}>
          <rect x="${m.x}" y="${m.y}" width="${m.w || 96}" height="${m.h || 34}" rx="17"/>
          <text x="${m.x + (m.w || 96) / 2}" y="${m.y + 22}" text-anchor="middle">${esc(nombreDe(m))}</text></g>`).join("")}
        <text x="12" y="410" class="m-sello">Ilustrativo · no a escala</text></svg>
      <p class="fuente">${esc(M.aviso_mapa)}</p>
      <div class="ficha-zona" id="ficha-zona" aria-live="polite">${z ? `<article class="card"><div class="cuerpo"><span class="chip">${esc(z.rol)}</span><h2 class="h2">${esc(z.nombre)}</h2>
        <p>${esc(z.que)}</p>${z.ojo ? `<div class="aviso">${esc(z.ojo)}</div>` : ""}
        <p class="fuente">Fuente: ${esc(z.fuente)} · ${esc(M.fecha)} ${tag("por confirmar")}</p>
        <div class="acciones"><a class="btn" href="${gmq(z.q)}" target="_blank" rel="noopener noreferrer">Abrir en Google Maps</a>${favBtn(z.id, z.nombre)}</div></div></article>`
        : '<p class="vacio">Elige una zona en el mapa.</p>'}</div>`;
  };
  I.actos["m-zona"] = (el) => { st.zona = el.dataset.id; I.refrescar(); const g = document.querySelector(`[data-act="m-zona"][data-id="${st.zona}"]`); if (g) g.focus(); };
  document.addEventListener("keydown", (e) => {
    const g = e.target.closest && e.target.closest('[data-act="m-zona"]');
    if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); I.actos["m-zona"](g); }
  });

  /* ---------- Fechas: calendario feb–mar y plan ---------- */
  const dia = (d, p) => {
    const iso = d.toISOString().slice(0, 10);
    const ev = M.eventos.filter((e) => (e.dias ? e.dias.includes(iso) : iso >= e.desde && iso <= e.hasta)), en = p.llegada && p.salida && iso >= p.llegada && iso <= p.salida;
    const txt = [en ? "tu estancia" : "", ...ev.map((e) => e.nombre)].filter(Boolean).join(", ");
    return `<td class="${en ? "est" : ""}${ev.length ? " ev" : ""}"><span>${d.getUTCDate()}</span>${ev.length ? '<i aria-hidden="true">◆</i>' : ""}${txt ? `<span class="sr"> ${esc(txt)}</span>` : ""}</td>`;
  };
  const mes = (anio, m, p) => {
    const nombre = new Date(Date.UTC(anio, m, 1, 12)).toLocaleDateString("es", { month: "long", year: "numeric", timeZone: "UTC" });
    const primero = (new Date(Date.UTC(anio, m, 1)).getUTCDay() + 6) % 7, n = new Date(Date.UTC(anio, m + 1, 0)).getUTCDate();
    const celdas = [...Array(primero).fill("<td></td>"), ...Array.from({ length: n }, (_, i) => dia(new Date(Date.UTC(anio, m, i + 1)), p))];
    while (celdas.length % 7) celdas.push("<td></td>");
    const filas = []; for (let i = 0; i < celdas.length; i += 7) filas.push(`<tr>${celdas.slice(i, i + 7).join("")}</tr>`);
    return `<table class="cal"><caption>${esc(nombre)}</caption><thead><tr>${["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map((d) => `<th scope="col">${d}</th>`).join("")}</tr></thead><tbody>${filas.join("")}</tbody></table>`;
  };
  const fechas = () => {
    const p = plan(), n = noches(p);
    const choque = M.eventos.filter((e) => p.llegada && p.salida && (e.dias ? e.dias.some((x) => x >= p.llegada && x <= p.salida) : p.llegada <= e.hasta && p.salida >= e.desde));
    const falta = p.llegada ? Math.ceil((new Date(p.llegada + "T12:00:00") - new Date()) / 864e5) : null;
    return `<h2 class="h2">Mis fechas</h2>
      <p class="intro">Elige tu estancia entre el 1 de febrero y el 31 de marzo de 2027.</p>
      <section class="card"><div class="cuerpo"><form data-form="m-fechas" class="form en-linea">
        ${campo({ id: "mf-lleg", name: "llegada", type: "date", label: "Llegada", req: true, min: M.viaje.desde, max: M.viaje.hasta, val: p.llegada })}
        ${campo({ id: "mf-sal", name: "salida", type: "date", label: "Salida", req: true, min: M.viaje.desde, max: M.viaje.hasta, val: p.salida })}
        <button class="btn" type="submit">Guardar fechas</button></form>
        <p class="fuente" id="mf-msg" role="status">${esc(st.msg)}</p>
        ${n > 0 ? `<p><b>${n} noche${n === 1 ? "" : "s"}</b>, del ${esc(fechaTxt(p.llegada))} al ${esc(fechaTxt(p.salida))}.${falta !== null && falta > 0 ? ` Faltan ${falta} días para la llegada.` : ""}</p>` : ""}
        ${choque.map((e) => `<div class="aviso">Tu estancia coincide con: ${esc(e.nombre)}. Confirma la fecha oficial y reserva con tiempo. ${tag("por confirmar")}</div>`).join("")}</div></section>
      <div class="leyenda-cal" aria-hidden="true"><span><b class="k est">1</b> Tu estancia</span><span><b class="k ev">◆</b> Evento: congreso AMWC (13–15 feb, por confirmar), Miami Open (14–28 mar, sujeto a cambio) y Viernes Culturales (19 feb y 19 mar, por confirmar)</span></div>
      ${mes(2027, 1, p)}${mes(2027, 2, p)}
      <h2 class="h2">Pendientes antes de viajar</h2>
      <section class="card"><div class="cuerpo"><ul class="items">${p.tareas.map((t) => `
        <li class="fila"><label class="chk"><input type="checkbox" data-act="m-toggle" data-id="${t.id}" ${t.ok ? "checked" : ""}><span>${esc(t.texto)}</span></label>
          <button class="btn suave chico" data-act="m-quitar" data-id="${t.id}">Quitar<span class="sr"> ${esc(t.texto)}</span></button></li>`).join("")}</ul>
        <form data-form="m-tarea" class="form en-linea">${campo({ id: "mt-t", name: "texto", label: "Agregar pendiente", req: true })}<button class="btn" type="submit">Agregar</button></form>
        <p class="fuente">La lista inicial es una sugerencia genérica: edítala.</p></div></section>
      <h2 class="h2">Mis notas</h2>
      <section class="card"><div class="cuerpo"><form data-form="m-notas" class="form"><div class="campo"><label for="mn-t">Notas del viaje a Miami</label>
        <textarea id="mn-t" name="notas" rows="4">${esc(p.notas)}</textarea></div><button class="btn suave" type="submit">Guardar notas</button></form>
        <p class="fuente" id="mn-msg" role="status"></p></div></section>`;
  };
  I.forms["m-fechas"] = (f, fd) => {
    const l = String(fd.get("llegada")), s = String(fd.get("salida"));
    if (s <= l) { st.msg = "La salida debe ser después de la llegada."; I.refrescar("mf-sal"); st.msg = ""; return; }
    mutPlan((p) => { p.llegada = l; p.salida = s; }); I.refrescar("mf-lleg");
  };
  I.forms["m-tarea"] = (f, fd) => { mutPlan((p) => p.tareas.push({ id: uid(), texto: String(fd.get("texto")).trim(), ok: false })); I.refrescar("mt-t"); };
  I.forms["m-notas"] = (f, fd) => { mutPlan((p) => { p.notas = String(fd.get("notas")); }); document.getElementById("mn-msg").textContent = "Notas guardadas."; };
  I.actos["m-toggle"] = (el) => { mutPlan((p) => { const t = p.tareas.find((x) => x.id === el.dataset.id); if (t) t.ok = el.checked; }); I.refrescar(); };
  I.actos["m-quitar"] = (el) => { mutPlan((p) => { p.tareas = p.tareas.filter((x) => x.id !== el.dataset.id); }); I.refrescar(); };

  /* ---------- Explorar: ¿qué parte me conviene?, qué tan grande es, cosas wow ---------- */
  st.prio = []; st.base = "z-southbeach";
  const puntos = () => [...M.zonas.map((z) => ({ id: z.id, nombre: z.nombre, lat: z.lat, lng: z.lng })), ...M.puntosExtra];
  const recomendar = () => {
    if (!st.prio.length) return "";
    const pts = M.zonas.map((z, i) => ({ z, i, n: z.tags.filter((t) => st.prio.includes(t)) })).filter((x) => x.n.length)
      .sort((a, b) => b.n.length - a.n.length || a.i - b.i).slice(0, 3);
    return pts.length ? `<ol class="reco">${pts.map(({ z, n }) => `<li><b>${esc(z.nombre)}</b> <span class="chip">${esc(z.rol)}</span>
        <span class="fuente">Coincide en: ${n.map((t) => esc(M.etiquetas[t])).join(", ")}</span>
        <span class="fuente">${esc(z.mov || "")}</span>
        <a class="btn suave chico" href="#miami-dormir">Ver ficha en Dormir<span class="sr"> ${esc(z.nombre)}</span></a></li>`).join("")}</ol>`
      : '<p class="fuente">Ninguna zona coincide con lo elegido según las guías que revisamos.</p>';
  };
  const distancias = () => {
    const b = M.zonas.find((z) => z.id === st.base), pts = puntos().filter((x) => x.id !== st.base);
    return `<table class="dist"><caption class="sr">Distancia en línea recta desde ${esc(b.nombre)}</caption><thead><tr><th scope="col">Lugar</th><th scope="col">Km en línea recta</th></tr></thead><tbody>
      ${pts.map((x) => ({ x, d: I.km(b, x) })).sort((a, c) => a.d - c.d).map(({ x, d }) => `<tr><th scope="row">${esc(x.nombre)}</th><td>${d} km</td></tr>`).join("")}</tbody></table>`;
  };
  const explorar = () => {
    const noches = (() => { const p = plan(); return p.llegada && p.salida ? Math.round((new Date(p.salida) - new Date(p.llegada)) / 864e5) : 0; })();
    const consejo = !noches ? "Guarda tus fechas en Mi viaje para ver una sugerencia según tus noches."
      : noches <= 4 ? `Con ${noches} noches conviene una sola base y pocas salidas: Miami es grande y los traslados te quitan tiempo.`
      : noches <= 9 ? `Con ${noches} noches sirve una base y una o dos salidas (por ejemplo Everglades o Key Biscayne).`
      : `Con ${noches} noches podrías repartir el viaje entre dos bases (por ejemplo, playa y ciudad).`;
    return `<h1 class="titulo">Explorar Miami</h1>
      <p class="intro">Qué parte te conviene, qué tan grande es la ciudad y qué cosas destacan las guías.</p>
      <h2 class="h2">¿Qué parte de Miami me conviene?</h2>
      <section class="card"><div class="cuerpo"><fieldset class="prio"><legend>Marca lo que más quieres (puedes elegir varias)</legend>
        ${Object.entries(M.etiquetas).map(([k, v]) => `<label class="chk"><input type="checkbox" data-act-change="m-prio" value="${k}" ${st.prio.includes(k) ? "checked" : ""}><span>${esc(v)}</span></label>`).join("")}</fieldset>
        <div id="reco" role="status" aria-live="polite">${recomendar() || '<p class="fuente">Marca una o más opciones y te mostramos las 3 zonas que más coinciden.</p>'}</div>
        <p class="fuente">${esc(M.avisoReco)} ${tag("por confirmar")}</p></div></section>
      <h2 class="h2">¿Es muy grande Miami?</h2>
      <article class="card"><div class="cuerpo">${dato("Tamaño", M.tamano)}${dato("¿Necesito auto?", M.autoSi)}${dato("Transporte público", M.transporteLimites)}
        <div class="aviso">${esc(consejo)} <span class="fuente">Criterio de planificación nuestro, no un dato.</span></div>
        <div class="campo"><label for="mx-base">Distancia en línea recta desde mi base</label>
          <select id="mx-base" data-act-change="m-base">${M.zonas.map((z) => `<option value="${z.id}" ${z.id === st.base ? "selected" : ""}>${esc(z.nombre)}</option>`).join("")}</select></div>
        ${distancias()}<p class="fuente">${esc(M.coordsEstado.valor)} ${tag(M.coordsEstado.estado)} · ${esc(M.fecha)}</p></div></article>
      <h2 class="h2">Cosas wow que destacan las guías</h2>
      ${M.wow.map((w) => { const z = w.zona && M.zonas.find((x) => x.id === w.zona); return `<article class="card"><div class="cuerpo">
        ${z ? `<span class="chip">${esc(z.nombre)}</span>` : '<span class="chip">Fuera del centro</span>'}<h3>${esc(w.nombre)}</h3><p>${esc(w.texto)}</p>
        <p class="fuente">Fuente: ${esc(w.fuente)} · ${esc(M.fecha)} ${tag("por confirmar")}</p>
        <p class="fuente">Horarios y precios: no disponibles; confírmalos en el sitio oficial.</p>
        <div class="acciones"><a class="btn suave chico" href="${gmq(w.nombre + ", Miami, FL")}" target="_blank" rel="noopener noreferrer">Buscar en Google Maps<span class="sr"> ${esc(w.nombre)}</span></a>${favBtn(w.id, w.nombre)}<a class="btn suave chico" href="#miami-viaje" data-act="m-agregar" data-nombre="${esc(w.nombre)}">Agregar al itinerario<span class="sr"> ${esc(w.nombre)}</span></a></div></div></article>`; }).join("")}
      <article class="card"><div class="cuerpo">${dato("Viernes Culturales", M.eventoViernes)}</div></article>
      <h2 class="h2">Ideas para un mes</h2>
      <article class="card"><div class="cuerpo"><ol class="pasos">${M.semanas.map((w) => `<li><b>${esc(w.t)}.</b> ${esc(w.x)}</li>`).join("")}</ol>
        <p class="fuente">${esc(M.semanasFuente)} ${tag("por confirmar")}</p></div></article>
      <h2 class="h2">Apps útiles en Miami</h2>
      <article class="card"><div class="cuerpo"><ul class="hlist">${M.apps.map((a) => `<li><b>${esc(a.nombre)}.</b> ${esc(a.nota)}</li>`).join("")}</ul>
        <p class="fuente">Fuente: ${esc(M.appsFuente)} ${tag("por confirmar")}</p>${dato("Trolebuses gratuitos", M.trolebuses)}
        <p class="fuente">Los datos de la app funcionan sin internet, pero el mapa satelital y los enlaces de Google Maps sí necesitan conexión.</p></div></article>`;
  };
  document.addEventListener("change", (e) => {
    const t = e.target, a = t.dataset && t.dataset.actChange;
    if (a === "m-prio") { st.prio = t.checked ? [...new Set([...st.prio, t.value])] : st.prio.filter((x) => x !== t.value); document.getElementById("reco").innerHTML = recomendar() || '<p class="fuente">Marca una o más opciones y te mostramos las 3 zonas que más coinciden.</p>'; }
    if (a === "m-base") { st.base = t.value; I.refrescar("mx-base"); }
  });

  /* ---------- Favoritos propios ---------- */
  const favoritos = () => {
    const zs = favs().map(zona).filter(Boolean), ws = favs().map((id) => M.wow.find((w) => w.id === id)).filter(Boolean);
    return `<h2 class="h2">Guardados</h2><p class="intro">Zonas y cosas wow que guardaste. Solo en este navegador y separadas de las del resto de la app.</p>
      ${zs.length ? zs.map((z) => `<article class="card"><div class="cuerpo"><span class="chip">${esc(z.rol)}</span><h3>${esc(z.nombre)}</h3><p>${esc(z.que)}</p>
        <div class="acciones"><a class="btn suave chico" href="${gmq(z.q)}" target="_blank" rel="noopener noreferrer">Ver en Google Maps<span class="sr"> ${esc(z.nombre)}</span></a>${favBtn(z.id, z.nombre)}</div></div></article>`).join("")
        : ""}
      ${ws.map((w) => `<article class="card"><div class="cuerpo"><span class="chip">Cosa wow</span><h3>${esc(w.nombre)}</h3><p>${esc(w.texto)}</p>
        <div class="acciones"><a class="btn suave chico" href="${gmq(w.nombre + ", Miami, FL")}" target="_blank" rel="noopener noreferrer">Buscar en Google Maps<span class="sr"> ${esc(w.nombre)}</span></a>${favBtn(w.id, w.nombre)}</div></div></article>`).join("")}
      ${zs.length || ws.length ? "" : '<p class="vacio">Aún no guardas nada. Toca «♡ Guardar» en Dormir, Explorar o el Mapa.</p>'}`;
  };

  /* ---------- Itinerario por día y presupuesto (ideas tomadas de Wanderlog, Stippl y otras apps) ---------- */
  st.pre = "";
  const dinero = (n) => "US$ " + n.toLocaleString("es-BO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const itinerario = () => { const p = plan(), dias = [...new Set(p.items.map((i) => i.dia))].sort(), val = st.pre; st.pre = "";
    return `<h2 class="h2">Mi itinerario</h2><p class="intro">Agrega lugares a cada día. Tú decides: la app no inventa horarios ni precios.</p>
    <section class="card"><div class="cuerpo"><form data-form="m-item" class="form">
      <div class="campo"><label for="mi-n">Lugar o plan</label><input id="mi-n" name="nombre" list="mi-lista" required maxlength="80" value="${esc(val)}" placeholder="Por ejemplo, Wynwood Walls"><datalist id="mi-lista">${M.wow.map((w) => `<option value="${esc(w.nombre)}">`).join("")}</datalist></div>
      <div class="en-linea">${campo({ id: "mi-d", name: "dia", type: "date", label: "Día", req: true, min: M.viaje.desde, max: M.viaje.hasta, val: p.llegada })}${campo({ id: "mi-h", name: "hora", type: "time", label: "Hora (opcional)" })}</div>
      <button class="btn" type="submit">Agregar al día</button></form>
      <p class="fuente" id="mi-msg" role="status"></p>
      ${dias.length ? dias.map((d) => `<h3 class="h3">${esc(fechaTxt(d))}</h3><ul class="items">${p.items.filter((i) => i.dia === d).sort((a, b) => (a.hora || "99").localeCompare(b.hora || "99")).map((i) => `<li class="fila"><span><b>${esc(i.hora || "Sin hora")}</b> ${esc(i.nombre)}</span>
        <span class="acciones"><a class="btn suave chico" href="${gmq(i.nombre + ", Miami, FL")}" target="_blank" rel="noopener noreferrer">Mapa<span class="sr"> ${esc(i.nombre)}</span></a>
        <button class="btn suave chico" data-act="m-item-quitar" data-id="${i.id}">Quitar<span class="sr"> ${esc(i.nombre)}</span></button></span></li>`).join("")}</ul>`).join("")
        : '<p class="vacio">Aún no hay planes. Agrega el primero arriba o usa «Agregar al itinerario» en Explorar.</p>'}</div></section>`; };
  const presupuesto = () => { const p = plan(), tot = p.gastos.reduce((a, g) => a + g.monto, 0), pag = p.gastos.filter((g) => g.pagado).reduce((a, g) => a + g.monto, 0);
    const porCat = M.categorias.map((c) => ({ c, t: p.gastos.filter((g) => g.cat === c).reduce((a, g) => a + g.monto, 0) })).filter((x) => x.t > 0);
    return `<h2 class="h2">Mi presupuesto</h2><p class="intro">Los montos los pones tú, en dólares. La app no sugiere precios.</p>
    <section class="card"><div class="cuerpo"><form data-form="m-gasto" class="form">
      ${campo({ id: "mg-c", name: "concepto", label: "Concepto", req: true })}
      <div class="en-linea"><div class="campo"><label for="mg-k">Categoría</label><select id="mg-k" name="cat">${M.categorias.map((c) => `<option>${esc(c)}</option>`).join("")}</select></div>
      ${campo({ id: "mg-m", name: "monto", type: "number", label: "Monto (US$)", req: true, min: 0, paso: "0.01" })}</div>
      <button class="btn" type="submit">Agregar gasto</button></form>
      ${p.gastos.length ? `<ul class="items">${p.gastos.map((g) => `<li class="fila"><label class="chk"><input type="checkbox" data-act="m-gasto-pago" data-id="${g.id}" ${g.pagado ? "checked" : ""}><span>${esc(g.concepto)} · ${esc(g.cat)} · ${esc(dinero(g.monto))}${g.pagado ? " (pagado)" : ""}</span></label>
        <button class="btn suave chico" data-act="m-gasto-quitar" data-id="${g.id}">Quitar<span class="sr"> ${esc(g.concepto)}</span></button></li>`).join("")}</ul>
        <dl class="tot"><div><dt>Total</dt><dd>${esc(dinero(tot))}</dd></div><div><dt>Pagado</dt><dd>${esc(dinero(pag))}</dd></div><div><dt>Por pagar</dt><dd>${esc(dinero(tot - pag))}</dd></div><div><dt>Por persona</dt><dd>${esc(dinero(tot / p.personas))}</dd></div></dl>
        ${porCat.length ? `<p class="fuente">Por categoría: ${porCat.map((x) => esc(x.c) + " " + esc(dinero(x.t))).join(" · ")}</p>` : ""}`
        : '<p class="vacio">Aún no hay gastos. Anota vuelo, alojamiento y lo que vayas sabiendo.</p>'}
      <form data-form="m-personas" class="form en-linea">${campo({ id: "mg-p", name: "personas", type: "number", label: "Personas que dividen el gasto", req: true, min: 1, val: p.personas })}<button class="btn suave" type="submit">Guardar</button></form></div></section>`; };
  I.forms["m-item"] = (f, fd) => { const n = String(fd.get("nombre")).trim(); if (!n) return;
    mutPlan((p) => p.items.push({ id: uid(), nombre: n, dia: String(fd.get("dia")), hora: String(fd.get("hora") || "") })); I.refrescar("mi-n"); };
  I.forms["m-gasto"] = (f, fd) => { const m = Number(fd.get("monto")); if (!(m >= 0)) return;
    mutPlan((p) => p.gastos.push({ id: uid(), concepto: String(fd.get("concepto")).trim(), cat: String(fd.get("cat")), monto: m, pagado: false })); I.refrescar("mg-c"); };
  I.forms["m-personas"] = (f, fd) => { mutPlan((p) => { p.personas = Math.max(1, Math.floor(Number(fd.get("personas")) || 1)); }); I.refrescar("mg-p"); };
  I.actos["m-item-quitar"] = (el) => { mutPlan((p) => { p.items = p.items.filter((x) => x.id !== el.dataset.id); }); I.refrescar(); };
  I.actos["m-gasto-quitar"] = (el) => { mutPlan((p) => { p.gastos = p.gastos.filter((x) => x.id !== el.dataset.id); }); I.refrescar(); };
  I.actos["m-gasto-pago"] = (el) => { mutPlan((p) => { const g = p.gastos.find((x) => x.id === el.dataset.id); if (g) g.pagado = el.checked; }); I.refrescar(); };
  I.actos["m-agregar"] = (el) => { st.pre = el.dataset.nombre || ""; };

  const congreso = () => { const c = M.congreso; return `<article class="card dest"><div class="cuerpo"><span class="chip">Congreso</span><h2 class="h2">AMWC Americas 2027</h2>
      ${dato("Fechas", c.fechas)}${dato("Sede", c.sede)}${dato("Hotel oficial", c.hotel)}${dato("Habitaciones en la sede", c.habitaciones)}
      <p class="fuente">Organizador según un listado: Informa. Tu madre ya está invitada por una empresa de Bolivia, así que esa empresa es la vía más rápida para confirmar todo.</p>
      <h3 class="h3">Preguntas para la empresa que la invitó</h3><ul class="pasos">${c.preguntas.map((q) => `<li>${esc(q)}</li>`).join("")}</ul>
      <div class="acciones"><a class="btn suave chico" href="${gmq(M.sede.nombre + ", Aventura, FL")}" target="_blank" rel="noopener noreferrer">Ver sede en Google Maps</a></div></div></article>`; };
  const viaje = () => `<h1 class="titulo">Mi viaje</h1><p class="intro">Congreso, itinerario, presupuesto, fechas y lo que guardaste.</p>${congreso()}${itinerario()}${presupuesto()}${fechas()}${favoritos()}`;

  I.registrar({
    id: "miami", nombre: "Miami", icono: "☀", grupo: "miami", sinFavoritos: true,
    tabs: [
      { id: "resumen", titulo: "Inicio", icono: ICONOS.inicio, render: resumen },
      { id: "dormir", titulo: "Dormir", icono: ICONOS.dormir, render: dormir },
      { id: "explorar", titulo: "Explorar", icono: ICONOS.explorar, render: explorar },
      { id: "mapa", titulo: "Mapa", icono: ICONOS.mapa, render: mapa },
      { id: "viaje", titulo: "Mi viaje", icono: ICONOS.viaje, render: viaje }
    ]
  });
})();
