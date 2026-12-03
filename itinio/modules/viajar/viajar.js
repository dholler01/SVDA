/* Módulo «Viajar»: planificador. Mis viajes (itinerario por día, presupuesto, equipaje,
   documentos), mapa, dónde dormir y comparador de destinos. */
(() => {
  const I = window.Itinio, D = window.DATA;
  const { esc, tag, dato, gmaps, favBtn, km, uid, leer, guardar, campo } = I;

  /* ---------- datos del usuario ---------- */
  const st = { abierto: null, confirmar: null };
  const viajes = () => leer("viajes", []);
  const get = (id) => viajes().find((v) => v.id === id);
  const mut = (id, fn) => { const l = viajes(); const v = l.find((x) => x.id === id); if (v) { fn(v); guardar("viajes", l); } };
  const usd = (n) => "US$ " + Number(n || 0).toLocaleString("es-BO", { maximumFractionDigits: 2 });
  const destino = (id) => D.destinos.find((d) => d.id === id);
  const totales = (v) => {
    const t = v.presupuesto.reduce((a, p) => a + p.monto, 0);
    const pg = v.presupuesto.filter((p) => p.pagado).reduce((a, p) => a + p.monto, 0);
    return { t, pg, pend: t - pg };
  };
  const fechaDia = (v, i) => {
    if (!v.inicio) return "";
    const f = new Date(v.inicio + "T12:00:00");
    f.setDate(f.getDate() + i);
    return f.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });
  };

  /* ---------- Mis viajes: lista ---------- */
  const lista = () => {
    const vs = viajes();
    return `<h1 class="titulo">Mis viajes</h1>
      <p class="intro">Planea con calma: itinerario por día, presupuesto, equipaje y documentos. Todo queda en este navegador.</p>
      ${vs.length ? vs.map((v) => {
        const d = destino(v.destinoId), t = totales(v);
        return `<article class="card"><div class="cuerpo">
          <h3>${esc(v.nombre)}</h3>
          <p class="lugar">${d ? esc(d.nombre + ", " + d.pais) : "Destino por definir"} · ${v.dias.length} días${v.inicio ? " · desde " + esc(v.inicio) : ""}</p>
          <p class="fuente">Presupuesto cargado: ${usd(t.t)} · pendiente de pago: ${usd(t.pend)} <span class="tag por-confirmar">tus cifras</span></p>
          <div class="acciones">
            <button class="btn" data-act="abrir" data-id="${v.id}">Abrir viaje</button>
            <button class="btn suave" data-act="borrar-viaje" data-id="${v.id}">${st.confirmar === v.id ? "¿Seguro? Toca otra vez" : "Eliminar"}<span class="sr"> ${esc(v.nombre)}</span></button>
          </div></div></article>`;
      }).join("") : '<p class="vacio">Aún no tienes viajes. Crea el primero aquí abajo.</p>'}
      <section class="card"><div class="cuerpo">
        <h2 class="h2">Nuevo viaje</h2>
        <form data-form="nuevo-viaje" class="form">
          ${campo({ id: "nv-nombre", name: "nombre", label: "Nombre del viaje", req: true, ph: "Ej.: Desierto de Faiyum" })}
          <div class="campo"><label for="nv-destino">Destino</label>
            <select id="nv-destino" name="destino"><option value="">Por definir</option>
              ${D.destinos.map((d) => `<option value="${d.id}">${esc(d.nombre)}, ${esc(d.pais)}</option>`).join("")}</select></div>
          ${campo({ id: "nv-inicio", name: "inicio", type: "date", label: "Fecha de inicio (opcional)" })}
          ${campo({ id: "nv-dias", name: "dias", type: "number", label: "Número de días", req: true, min: 1, max: 30, val: "3" })}
          <button class="btn" type="submit">Crear viaje</button>
        </form></div></section>
      <section class="card"><div class="cuerpo">
        <h2 class="h2">Respaldo</h2>
        <p class="fuente">Copia tus viajes como texto para guardarlos o pasarlos a otro dispositivo, y pégalos aquí para restaurarlos.</p>
        <div class="acciones"><button class="btn suave" data-act="copiar-datos">Copiar mis viajes</button></div>
        <form data-form="restaurar" class="form">
          <div class="campo"><label for="rs-texto">Pegar copia para restaurar</label><textarea id="rs-texto" name="texto" rows="3"></textarea></div>
          <button class="btn suave" type="submit">Restaurar (reemplaza lo actual)</button>
        </form><p class="fuente" id="rs-msg" role="status"></p></div></section>`;
  };

  /* ---------- Mis viajes: detalle ---------- */
  const filaLista = (v, lista) => `<ul class="items">${v[lista].map((x) => `
    <li class="fila"><label class="chk"><input type="checkbox" data-act="toggle" data-lista="${lista}" data-id="${x.id}" ${x.ok ? "checked" : ""}><span>${esc(x.texto)}</span></label>
      <button class="btn suave chico" data-act="quitar" data-lista="${lista}" data-id="${x.id}">Quitar<span class="sr"> ${esc(x.texto)}</span></button></li>`).join("")}</ul>`;
  const formLista = (v, lista, etiqueta) => `
    <form data-form="add-${lista}" class="form en-linea">
      ${campo({ id: "ad-" + lista, name: "texto", label: etiqueta, req: true })}
      <button class="btn" type="submit">Agregar</button></form>
    ${v[lista].length ? "" : `<button class="btn suave" data-act="sugerir" data-lista="${lista}">Cargar sugerencias genéricas</button>`}`;

  const detalle = (v) => {
    const d = destino(v.destinoId), t = totales(v);
    const aloj = D.alojamientos.filter((a) => I.favs.es(a.id));
    return `<button class="btn suave chico" data-act="volver">← Mis viajes</button>
      <h1 class="titulo">${esc(v.nombre)}</h1>
      <p class="intro">${d ? esc(d.nombre + ", " + d.pais) : "Destino por definir"} · ${v.dias.length} días${v.inicio ? " · desde " + esc(v.inicio) : ""}</p>
      <div class="resumen">
        <div><b>${usd(t.t)}</b><span>Presupuesto</span></div>
        <div><b>${usd(t.pg)}</b><span>Pagado</span></div>
        <div><b>${usd(t.pend)}</b><span>Pendiente</span></div>
      </div>
      ${d ? `<section class="card"><div class="cuerpo"><h2 class="h2">Sobre el destino</h2>
        ${dato("Presupuesto diario de referencia", d.presupuesto)}${dato("Visa para bolivianos", d.visa)}
        <p class="fuente">Distancia en línea recta desde ${esc(D.origen.nombre)}: ${km(D.origen, d).toLocaleString("es-BO")} km (calculada) ${tag("por confirmar")}</p></div></section>` : ""}

      <h2 class="h2">Itinerario</h2>
      ${v.dias.map((dia, i) => `<section class="card"><div class="cuerpo">
        <h3>Día ${i + 1}${fechaDia(v, i) ? ` <span class="fecha">${esc(fechaDia(v, i))}</span>` : ""}</h3>
        ${dia.items.length ? `<ul class="items">${[...dia.items].sort((a, b) => (a.hora || "99").localeCompare(b.hora || "99")).map((x) => `
          <li class="fila"><span><b>${esc(x.hora || "—")}</b> ${esc(x.titulo)}</span>
          <button class="btn suave chico" data-act="quitar-it" data-dia="${i}" data-id="${x.id}">Quitar<span class="sr"> ${esc(x.titulo)}</span></button></li>`).join("")}</ul>`
          : '<p class="fuente">Sin actividades todavía.</p>'}
        <form data-form="add-it" class="form en-linea"><input type="hidden" name="dia" value="${i}">
          ${campo({ id: "it-h-" + i, name: "hora", type: "time", label: "Hora" })}
          ${campo({ id: "it-t-" + i, name: "titulo", label: "Actividad", req: true, ph: "Ej.: Atardecer en las dunas" })}
          <button class="btn" type="submit">Agregar<span class="sr"> al día ${i + 1}</span></button></form>
      </div></section>`).join("")}
      <div class="acciones"><button class="btn suave" data-act="dia-mas">+ Agregar un día</button>
        <button class="btn suave" data-act="dia-menos" ${v.dias.length > 1 && !v.dias[v.dias.length - 1].items.length ? "" : "disabled"}>Quitar el último día</button></div>

      <h2 class="h2">Presupuesto</h2>
      <section class="card"><div class="cuerpo">
        ${v.presupuesto.length ? `<ul class="items">${v.presupuesto.map((p) => `
          <li class="fila"><label class="chk"><input type="checkbox" data-act="toggle" data-lista="presupuesto" data-id="${p.id}" ${p.pagado ? "checked" : ""}>
            <span>${esc(p.concepto)} · <b>${usd(p.monto)}</b><span class="sr">${p.pagado ? " (pagado)" : " (pendiente)"}</span></span></label>
          <button class="btn suave chico" data-act="quitar" data-lista="presupuesto" data-id="${p.id}">Quitar<span class="sr"> ${esc(p.concepto)}</span></button></li>`).join("")}</ul>
          <p class="fuente">Marca la casilla cuando ya esté pagado.</p>` : '<p class="fuente">Aún no cargas gastos. Los montos son tuyos: la app no inventa precios.</p>'}
        <form data-form="add-gasto" class="form en-linea">
          ${campo({ id: "g-c", name: "concepto", label: "Concepto", req: true, ph: "Ej.: Glamping, 2 noches" })}
          ${campo({ id: "g-m", name: "monto", type: "number", label: "Monto en US$", req: true, min: 0, paso: "0.01" })}
          <button class="btn" type="submit">Agregar</button></form>
      </div></section>

      <h2 class="h2">Alojamientos guardados</h2>
      <section class="card"><div class="cuerpo">
        ${aloj.length ? aloj.map((a) => `<div class="dato"><b>${esc(a.nombre)} · ${esc(a.lugar)}</b>${esc(a.precio.valor)} ${tag(a.precio.estado)}</div>`).join("")
          : '<p class="fuente">Guarda alojamientos con «♡ Guardar» en la sección Dormir y aparecerán aquí.</p>'}
        <a class="btn suave" href="#viajar-dormir">Ver dónde dormir</a></div></section>

      <h2 class="h2">Equipaje</h2>
      <section class="card"><div class="cuerpo">${filaLista(v, "equipaje")}${formLista(v, "equipaje", "Agregar al equipaje")}</div></section>

      <h2 class="h2">Documentos y trámites</h2>
      <section class="card"><div class="cuerpo">${filaLista(v, "documentos")}${formLista(v, "documentos", "Agregar documento o trámite")}
        <p class="fuente">Las sugerencias son genéricas. Confirma requisitos en fuentes oficiales.</p></div></section>`;
  };

  const viajes_tab = () => { const v = st.abierto && get(st.abierto); return v ? detalle(v) : lista(); };

  /* ---------- acciones ---------- */
  const A = I.actos, F = I.forms;
  A.abrir = (el) => { st.abierto = el.dataset.id; I.refrescar(); window.scrollTo(0, 0); };
  A.volver = () => { st.abierto = null; I.refrescar(); window.scrollTo(0, 0); };
  A["borrar-viaje"] = (el) => {
    if (st.confirmar !== el.dataset.id) { st.confirmar = el.dataset.id; return I.refrescar(); }
    guardar("viajes", viajes().filter((v) => v.id !== el.dataset.id)); st.confirmar = null; I.refrescar();
  };
  F["nuevo-viaje"] = (f, fd) => {
    const n = Math.min(30, Math.max(1, parseInt(fd.get("dias"), 10) || 1));
    const v = { id: uid(), nombre: String(fd.get("nombre")).trim(), destinoId: fd.get("destino") || "", inicio: fd.get("inicio") || "",
      dias: Array.from({ length: n }, () => ({ items: [] })), presupuesto: [], equipaje: [], documentos: [] };
    guardar("viajes", [...viajes(), v]); st.abierto = v.id; I.refrescar(); window.scrollTo(0, 0);
  };
  F["add-it"] = (f, fd) => {
    mut(st.abierto, (v) => v.dias[+fd.get("dia")].items.push({ id: uid(), hora: fd.get("hora") || "", titulo: String(fd.get("titulo")).trim() }));
    I.refrescar("it-t-" + fd.get("dia"));
  };
  A["quitar-it"] = (el) => { mut(st.abierto, (v) => { const d = v.dias[+el.dataset.dia]; d.items = d.items.filter((x) => x.id !== el.dataset.id); }); I.refrescar(); };
  A["dia-mas"] = () => { mut(st.abierto, (v) => v.dias.length < 30 && v.dias.push({ items: [] })); I.refrescar(); };
  A["dia-menos"] = () => { mut(st.abierto, (v) => { if (v.dias.length > 1 && !v.dias[v.dias.length - 1].items.length) v.dias.pop(); }); I.refrescar(); };
  F["add-gasto"] = (f, fd) => {
    const monto = parseFloat(fd.get("monto"));
    if (!(monto >= 0)) return;
    mut(st.abierto, (v) => v.presupuesto.push({ id: uid(), concepto: String(fd.get("concepto")).trim(), monto, pagado: false }));
    I.refrescar("g-c");
  };
  ["equipaje", "documentos"].forEach((l) => {
    F["add-" + l] = (f, fd) => { mut(st.abierto, (v) => v[l].push({ id: uid(), texto: String(fd.get("texto")).trim(), ok: false })); I.refrescar("ad-" + l); };
  });
  A.toggle = (el) => mut(st.abierto, (v) => {
    const x = v[el.dataset.lista].find((y) => y.id === el.dataset.id);
    if (x) { if ("pagado" in x) x.pagado = el.checked; else x.ok = el.checked; }
  }) || I.refrescar();
  A.quitar = (el) => { mut(st.abierto, (v) => { v[el.dataset.lista] = v[el.dataset.lista].filter((x) => x.id !== el.dataset.id); }); I.refrescar(); };
  A.sugerir = (el) => {
    const l = el.dataset.lista;
    mut(st.abierto, (v) => D.sugerencias[l].forEach((t) => v[l].push({ id: uid(), texto: t, ok: false })));
    I.refrescar();
  };
  A["copiar-datos"] = async (el) => {
    const txt = JSON.stringify(viajes());
    const msg = document.getElementById("rs-msg");
    try { await navigator.clipboard.writeText(txt); msg.textContent = "Copiado. Guárdalo en un lugar seguro."; }
    catch { const ta = document.getElementById("rs-texto"); ta.value = txt; ta.select(); msg.textContent = "No se pudo copiar solo. El texto quedó en el cuadro: cópialo a mano."; }
  };
  F.restaurar = (f, fd) => {
    const msg = document.getElementById("rs-msg");
    try {
      const data = JSON.parse(String(fd.get("texto")));
      if (!Array.isArray(data) || !data.every((v) => v && typeof v.id === "string" && Array.isArray(v.dias) && Array.isArray(v.presupuesto) && Array.isArray(v.equipaje) && Array.isArray(v.documentos))) throw new Error("formato");
      guardar("viajes", data); st.abierto = null; I.refrescar();
    } catch { msg.textContent = "El texto no es una copia válida de Itinio. No se cambió nada."; }
  };

  /* ---------- Mapa ---------- */
  let mapa = null;
  const mapaTab = () => `
    <h1 class="titulo">Explorar Faiyum</h1>
    <p class="intro">Toca un punto para ver su ficha. El mapa usa imágenes satelitales de Esri.</p>
    <div id="mapa-el" role="region" aria-label="Mapa satelital de Faiyum. La lista de lugares está debajo."></div>
    <div class="leyenda"><span><b class="pin g" aria-hidden="true">◆</b> Galería</span><span><b class="pin p" aria-hidden="true">⌂</b> Pueblo</span><span><b class="pin n" aria-hidden="true">▲</b> Naturaleza</span><span><b class="pin o" aria-hidden="true">●</b> Oasis</span></div>
    <ul class="lista-lugares">${D.lugares.map((p) => `
      <li><div><b>${esc(p.nombre)}</b> ${tag(p.estado)}<span class="fuente">${esc(p.desc)}</span>
        <span class="fuente">Fuente: ${I.linkify(p.fuente)} · ${esc(D.fecha)}</span></div>${favBtn(p.id, p.nombre)}</li>`).join("")}</ul>`;

  const iniciarMapa = () => {
    const el = document.getElementById("mapa-el");
    if (!el) return;
    if (!window.L) { el.outerHTML = '<p class="sin-mapa">No se pudo cargar el mapa. La lista de lugares de abajo sigue disponible.</p>'; return; }
    mapa = L.map(el, { scrollWheelZoom: false }).setView([29.28, 30.35], 9);
    const capa = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 17, attribution: "Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics y la comunidad GIS" }).addTo(mapa);
    let avisado = false;
    capa.on("tileerror", () => {
      if (avisado) return; avisado = true;
      el.insertAdjacentHTML("afterend", '<p class="aviso">No cargó la imagen satelital del mapa en este visor. Los puntos están en su posición; usa «Abrir en Google Maps» en cada ficha para ver el satélite.</p>');
    });
    const glifo = { galeria: ["g", "◆"], pueblo: ["p", "⌂"], naturaleza: ["n", "▲"], oasis: ["o", "●"] };
    const pts = D.lugares.map((p) => {
      const [c, g] = glifo[p.tipo];
      const m = L.marker([p.lat, p.lng], { keyboard: true, title: p.nombre, alt: p.nombre,
        icon: L.divIcon({ className: "pin-mapa", html: `<span class="pin ${c}" aria-hidden="true">${g}</span>`, iconSize: [36, 36], iconAnchor: [18, 18] }) }).addTo(mapa);
      m.bindPopup(`<b>${esc(p.nombre)}</b><br>${esc(p.desc)}<br>${tag(p.estado)}<br><a href="${gmaps(p.lat, p.lng)}" target="_blank" rel="noopener noreferrer">Abrir en Google Maps</a>`);
      return [p.lat, p.lng];
    });
    mapa.fitBounds(pts, { padding: [30, 30] });
    I.limpiar = () => { mapa.remove(); mapa = null; };
  };

  /* ---------- Dormir ---------- */
  const dormir = () => `
    <h1 class="titulo">Dónde dormir</h1>
    <p class="intro">Precios de referencia vistos en diciembre 2026, por noche. Cambian con la fecha.</p>
    ${D.alojamientos.map((a) => `
      <article class="card"><div class="cuerpo">
        <h3>${esc(a.nombre)}</h3><p class="lugar">${esc(a.lugar)}</p>
        ${a.aviso ? `<div class="aviso">${esc(a.aviso)}</div>` : ""}
        ${dato("Precio", a.precio)}${dato("Baño", a.bano)}${dato("Bichos y clima", a.clima)}${dato("Estilo «aesthetic»", a.estilo)}
        <p class="fuente">${esc(a.nota)}</p>
        <div class="acciones">${a.enlace ? `<a class="btn" href="${esc(a.enlace)}" target="_blank" rel="noopener noreferrer">Ver anuncio (Airbnb)</a>` : ""}${favBtn(a.id, a.nombre)}</div>
      </div></article>`).join("")}`;

  /* ---------- Comparar ---------- */
  const comparar = () => `
    <h1 class="titulo">Comparar destinos</h1>
    <p class="intro">Presupuesto diario, visa para bolivianos y distancia en línea recta desde ${esc(D.origen.nombre)}.</p>
    ${D.destinos.map((d) => `<article class="card"><div class="cuerpo">
      <h3>${esc(d.nombre)}</h3><p class="lugar">${esc(d.pais)}</p>
      <div class="comp">
        <div class="fila-c">${dato("Presupuesto diario", d.presupuesto)}</div>
        <div class="fila-c">${dato("Visa para bolivianos", d.visa)}</div>
        <div class="fila-c"><div class="dato"><b>Distancia desde Santa Cruz</b><span class="km">${km(D.origen, d).toLocaleString("es-BO")} km</span> ${tag("por confirmar")}
          <span class="fuente">Calculada en línea recta hasta «${esc(d.ref)}», con coordenadas de referencia sin fuente. No es la ruta ni la duración del vuelo. · ${esc(D.fecha)}</span></div></div>
      </div></div></article>`).join("")}`;

  I.resolverFav((id) => {
    const p = D.lugares.find((x) => x.id === id);
    if (p) return { nombre: p.nombre, sub: "Lugar en el mapa", href: gmaps(p.lat, p.lng) };
    const a = D.alojamientos.find((x) => x.id === id);
    return a ? { nombre: a.nombre, sub: "Alojamiento · " + a.precio.valor + " (" + a.precio.estado + ")", href: a.enlace || "#viajar-dormir" } : null;
  });

  I.registrar({
    id: "viajar", nombre: "Viajar", icono: "✈",
    tabs: [
      { id: "viajes", titulo: "Viajes", icono: "✈", render: viajes_tab },
      { id: "mapa", titulo: "Mapa", icono: "⌖", render: mapaTab, despues: iniciarMapa },
      { id: "dormir", titulo: "Dormir", icono: "⌂", render: dormir },
      { id: "comparar", titulo: "Comparar", icono: "⇄", render: comparar }
    ]
  });
})();
