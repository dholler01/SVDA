/* Parte «Miami»: guía para viajar entre febrero y marzo.
   Independiente de las demás: usa su propia información (window.DATA_MIAMI) y sus propias claves de
   almacenamiento («miami-*»). Pestañas: Resumen, Dormir, Mapa (ilustrativo), Fechas y Favoritos propios. */
(() => {
  const I = window.Itinio, M = window.DATA_MIAMI;
  const { esc, tag, dato, uid, leer, guardar, campo, linkify } = I;
  const st = { zona: null, msg: "" };
  const zona = (id) => M.zonas.find((z) => z.id === id);
  const gmq = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
  const fechaTxt = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });
  const tab = (id) => `<a class="btn suave chico" href="#miami-${id}">`;

  /* ---------- favoritos propios (no se mezclan con los de Desiertos) ---------- */
  const favs = () => leer("miami-favs", []);
  const esFav = (id) => favs().includes(id);
  const favBtn = (id, n) => `<button class="btn suave chico" data-act="m-fav" data-id="${id}" aria-pressed="${esFav(id)}"><span class="ico" aria-hidden="true">${esFav(id) ? "♥" : "♡"}</span> Guardar<span class="sr"> ${esc(n)}</span></button>`;
  I.actos["m-fav"] = (el) => {
    const id = el.dataset.id, l = favs();
    guardar("miami-favs", l.includes(id) ? l.filter((x) => x !== id) : [...l, id]);
    if (I.ruta().tab === "favoritos") return I.refrescar();
    document.querySelectorAll(`[data-act="m-fav"][data-id="${CSS.escape(id)}"]`).forEach((b) => {
      b.setAttribute("aria-pressed", esFav(id)); b.querySelector(".ico").textContent = esFav(id) ? "♥" : "♡";
    });
  };

  /* ---------- plan propio ---------- */
  const plan = () => leer("miami-plan", null) || { llegada: "", salida: "", notas: "", tareas: M.pendientes.map((t) => ({ id: uid(), texto: t, ok: false })) };
  const mutPlan = (fn) => { const p = plan(); fn(p); guardar("miami-plan", p); };
  const noches = (p) => (p.llegada && p.salida ? Math.round((new Date(p.salida) - new Date(p.llegada)) / 864e5) : 0);

  /* ---------- Resumen ---------- */
  const hero = `<svg class="hero-svg" viewBox="0 0 400 150" role="img" aria-label="Ilustración: sol, palmera y olas">
    <rect width="400" height="150" class="h-cielo"/><circle cx="290" cy="78" r="44" class="h-sol"/>
    <rect y="78" width="400" height="6" class="h-franja1"/><rect y="90" width="400" height="6" class="h-franja2"/><rect y="102" width="400" height="6" class="h-franja3"/>
    <path d="M0 122 q25-14 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V150 H0Z" class="h-mar"/>
    <path d="M78 130 C80 100 84 78 92 54" class="h-tronco"/>
    <path d="M92 54 q-24-8-40 8 M92 54 q-6-24-30-26 M92 54 q14-20 40-14 M92 54 q26-2 36 18 M92 54 q4 20 26 28" class="h-hojas"/></svg>`;

  const resumen = () => `
    ${hero}
    <h1 class="titulo">Miami, febrero y marzo</h1>
    <p class="intro">Una guía para planear un viaje entre el 1 de febrero y el 31 de marzo de 2027. Cada dato dice si está verificado y de dónde viene.</p>
    <div class="acciones atajos">${tab("explorar")}¿Qué parte me conviene?</a>${tab("dormir")}¿Dónde dormir?</a>${tab("mapa")}Mapa de zonas</a>${tab("fechas")}Mis fechas</a></div>
    <article class="card"><div class="cuerpo"><h2 class="h2">Visa para bolivianos</h2>${dato("Estados Unidos", M.visa)}${dato("Tiempo de espera de la cita", M.tiempoCita)}</div></article>
    <article class="card"><div class="cuerpo"><h2 class="h2">Vuelo desde Santa Cruz</h2>${dato("Rutas", M.vuelo)}${dato("Precio", M.precioVuelo)}
      <p class="fuente">Distancia en línea recta Santa Cruz – Miami: ${I.km(window.DATA.origen, M.ciudad).toLocaleString("es-BO")} km (calculada con coordenadas de referencia) ${tag("por confirmar")}</p></div></article>
    <article class="card"><div class="cuerpo"><h2 class="h2">Clima</h2>${dato("Febrero", M.clima)}</div></article>
    <article class="card"><div class="cuerpo"><h2 class="h2">Eventos</h2>${dato("Miami Open", M.miamiOpen)}${dato("Otros eventos", M.otrosEventos)}${dato("Vacaciones de primavera", M.springBreak)}</div></article>
    <article class="card"><div class="cuerpo"><h2 class="h2">Moverse</h2>${dato("Transporte", M.moverse)}</div></article>`;

  /* ---------- Dormir ---------- */
  const dormir = () => `
    <h1 class="titulo">Dónde dormir en Miami</h1>
    <p class="intro">Primero elige una zona base (te ayuda la pestaña Explorar) y luego busca dónde alquilar. Los precios dependen de la fecha y no los inventamos.</p>
    <h2 class="h2">¿Dónde buscar?</h2>
    <article class="card"><div class="cuerpo">
      ${M.plataformas.map((p) => `<div class="dato"><b>${esc(p.nombre)}</b>${linkify(p.nota)}
        ${p.url ? `<a class="btn suave chico" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Abrir ${esc(p.nombre)}</a>` : ""}</div>`).join("")}
      ${dato("¿Cuál es la mejor?", M.sinRanking)}</div></article>
    <h2 class="h2">Reglas de alquiler en Miami</h2>
    <article class="card"><div class="cuerpo">${M.reglas.map((r, i) => dato("Regla " + (i + 1), r)).join("")}
      <p class="fuente">Las reglas cambian. Confirma en las páginas oficiales antes de reservar.</p></div></article>
    <h2 class="h2">Antes de reservar un Airbnb</h2>
    <article class="card"><div class="cuerpo"><ol class="pasos">${M.antesDeReservar.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>
      <p class="fuente">Son consejos de precaución generales, no datos de un anuncio concreto.</p></div></article>
    <h2 class="h2">Zonas para elegir base</h2>
    ${M.zonas.map((z) => `<article class="card"><div class="cuerpo"><span class="chip">${esc(z.rol)}</span><h3>${esc(z.nombre)}</h3>
      <p>${esc(z.que)}</p>${z.ojo ? `<div class="aviso">${esc(z.ojo)}</div>` : ""}
      <p class="fuente">Fuente: ${esc(z.fuente)} · ${esc(M.fecha)} ${tag("por confirmar")}</p>
      <p class="fuente">Precio de alojamiento en esta zona: no disponible.</p>
      <div class="acciones"><a class="btn suave chico" href="${gmq(z.q)}" target="_blank" rel="noopener noreferrer">Ver en Google Maps<span class="sr"> ${esc(z.nombre)}</span></a>
        <a class="btn suave chico" href="#miami-mapa" data-act="m-ver-zona" data-id="${z.id}">Ubicar en el mapa<span class="sr"> ${esc(z.nombre)}</span></a>${favBtn(z.id, z.nombre)}</div></div></article>`).join("")}`;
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
    return `<h1 class="titulo">Mis fechas</h1>
      <p class="intro">Elige tu estancia entre el 1 de febrero y el 31 de marzo de 2027.</p>
      <section class="card"><div class="cuerpo"><form data-form="m-fechas" class="form en-linea">
        ${campo({ id: "mf-lleg", name: "llegada", type: "date", label: "Llegada", req: true, min: M.viaje.desde, max: M.viaje.hasta, val: p.llegada })}
        ${campo({ id: "mf-sal", name: "salida", type: "date", label: "Salida", req: true, min: M.viaje.desde, max: M.viaje.hasta, val: p.salida })}
        <button class="btn" type="submit">Guardar fechas</button></form>
        <p class="fuente" id="mf-msg" role="status">${esc(st.msg)}</p>
        ${n > 0 ? `<p><b>${n} noche${n === 1 ? "" : "s"}</b>, del ${esc(fechaTxt(p.llegada))} al ${esc(fechaTxt(p.salida))}.${falta !== null && falta > 0 ? ` Faltan ${falta} días para la llegada.` : ""}</p>` : ""}
        ${choque.map((e) => `<div class="aviso">Tu estancia coincide con: ${esc(e.nombre)}. Confirma la fecha oficial y reserva con tiempo. ${tag("por confirmar")}</div>`).join("")}</div></section>
      <div class="leyenda-cal" aria-hidden="true"><span><b class="k est">1</b> Tu estancia</span><span><b class="k ev">◆</b> Evento: Miami Open (14–28 mar, sujeto a cambio) y Viernes Culturales (19 feb y 19 mar, por confirmar)</span></div>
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
    const consejo = !noches ? "Guarda tus fechas en Fechas para ver una sugerencia según tus noches."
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
        <div class="acciones"><a class="btn suave chico" href="${gmq(w.nombre + ", Miami, FL")}" target="_blank" rel="noopener noreferrer">Buscar en Google Maps<span class="sr"> ${esc(w.nombre)}</span></a>${favBtn(w.id, w.nombre)}</div></div></article>`; }).join("")}
      <article class="card"><div class="cuerpo">${dato("Viernes Culturales", M.eventoViernes)}</div></article>`;
  };
  document.addEventListener("change", (e) => {
    const t = e.target, a = t.dataset && t.dataset.actChange;
    if (a === "m-prio") { st.prio = t.checked ? [...new Set([...st.prio, t.value])] : st.prio.filter((x) => x !== t.value); document.getElementById("reco").innerHTML = recomendar() || '<p class="fuente">Marca una o más opciones y te mostramos las 3 zonas que más coinciden.</p>'; }
    if (a === "m-base") { st.base = t.value; I.refrescar("mx-base"); }
  });

  /* ---------- Favoritos propios ---------- */
  const favoritos = () => {
    const zs = favs().map(zona).filter(Boolean), ws = favs().map((id) => M.wow.find((w) => w.id === id)).filter(Boolean);
    return `<h1 class="titulo">Favoritos de Miami</h1><p class="intro">Zonas y cosas wow que guardaste. Solo en este navegador y separadas de las del resto de la app.</p>
      ${zs.length ? zs.map((z) => `<article class="card"><div class="cuerpo"><span class="chip">${esc(z.rol)}</span><h3>${esc(z.nombre)}</h3><p>${esc(z.que)}</p>
        <div class="acciones"><a class="btn suave chico" href="${gmq(z.q)}" target="_blank" rel="noopener noreferrer">Ver en Google Maps<span class="sr"> ${esc(z.nombre)}</span></a>${favBtn(z.id, z.nombre)}</div></div></article>`).join("")
        : ""}
      ${ws.map((w) => `<article class="card"><div class="cuerpo"><span class="chip">Cosa wow</span><h3>${esc(w.nombre)}</h3><p>${esc(w.texto)}</p>
        <div class="acciones"><a class="btn suave chico" href="${gmq(w.nombre + ", Miami, FL")}" target="_blank" rel="noopener noreferrer">Buscar en Google Maps<span class="sr"> ${esc(w.nombre)}</span></a>${favBtn(w.id, w.nombre)}</div></div></article>`).join("")}
      ${zs.length || ws.length ? "" : '<p class="vacio">Aún no guardas nada. Toca «♡ Guardar» en Dormir, Explorar o el Mapa.</p>'}`;
  };

  I.registrar({
    id: "miami", nombre: "Miami", icono: "☀", sinFavoritos: true,
    tabs: [
      { id: "resumen", titulo: "Resumen", icono: "☀", render: resumen },
      { id: "dormir", titulo: "Dormir", icono: "⌂", render: dormir },
      { id: "explorar", titulo: "Explorar", icono: "✦", render: explorar },
      { id: "mapa", titulo: "Mapa", icono: "⌖", render: mapa },
      { id: "fechas", titulo: "Fechas", icono: "▦", render: fechas },
      { id: "favoritos", titulo: "Favoritos", icono: "♥", render: favoritos }
    ]
  });
})();
