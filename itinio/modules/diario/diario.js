/* Módulo «Diario»: notas y fotos del viaje.
   Notas: localStorage (clave "diario"). Fotos: IndexedDB del navegador, reducidas a 1600 px.
   Nada se sube a ningún servidor. Se enlaza con «Viajar» solo por el almacenamiento compartido
   ("viajes"), así que funciona también sin ese módulo. */
(() => {
  const I = window.Itinio;
  const { esc, uid, leer, guardar, campo } = I;
  const MAX_FOTOS = 10, MAX_BYTES = 25 * 1024 * 1024;
  const st = { editando: null, filtro: "", ver: null, confirmar: null, msg: "" };

  /* ---------- datos ---------- */
  const notas = () => leer("diario", []);
  const viajes = () => leer("viajes", []);
  const nombreViaje = (id) => (viajes().find((v) => v.id === id) || {}).nombre || "";
  const hoy = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const fechaTxt = (f) => new Date(f + "T12:00:00").toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const visibles = () => notas().filter((n) => !st.filtro || n.viajeId === st.filtro).sort((a, b) => b.fecha.localeCompare(a.fecha) || b.creado - a.creado);

  /* ---------- fotos: IndexedDB con respaldo en memoria ---------- */
  const memoria = new Map(); let sinAlmacen = false, dbp;
  const abrir = () => dbp || (dbp = new Promise((ok, mal) => {
    try {
      const r = indexedDB.open("itinio-diario", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("fotos", { keyPath: "id" });
      r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error);
    } catch (e) { mal(e); }
  }));
  const tx = (modo, fn) => abrir().then((db) => new Promise((ok, mal) => {
    const t = db.transaction("fotos", modo), r = fn(t.objectStore("fotos"));
    t.oncomplete = () => ok(r && r.result); t.onerror = () => mal(t.error);
  }));
  const guardarFoto = (id, blob) => tx("readwrite", (s) => s.put({ id, blob })).catch(() => { sinAlmacen = true; memoria.set(id, blob); });
  const leerFoto = (id) => memoria.has(id) ? Promise.resolve(memoria.get(id)) : tx("readonly", (s) => s.get(id)).then((x) => x && x.blob).catch(() => null);
  const borrarFoto = (id) => { memoria.delete(id); urls.delete(id); return tx("readwrite", (s) => s.delete(id)).catch(() => {}); };

  const urls = new Map();
  const cargarImagenes = (raiz) => raiz.querySelectorAll("img[data-foto]").forEach(async (img) => {
    const id = img.dataset.foto;
    if (!urls.has(id)) { const b = await leerFoto(id); if (!b) { img.alt = "Foto no disponible en este navegador"; return; } urls.set(id, URL.createObjectURL(b)); }
    img.src = urls.get(id);
  });

  const reducir = (file) => new Promise((ok, mal) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((b) => (b ? ok(b) : mal(new Error("no se pudo convertir"))), "image/jpeg", 0.78);
    };
    img.onerror = () => { URL.revokeObjectURL(url); mal(new Error("formato no compatible")); };
    img.src = url;
  });

  /* ---------- piezas ---------- */
  const altFoto = (n, i) => `Foto ${i + 1} del diario del ${fechaTxt(n.fecha)}${n.pie ? ": " + n.pie : ""}`;
  const miniaturas = (n) => n.fotos.length ? `<ul class="miniaturas">${n.fotos.map((f, i) =>
    `<li><button class="miniatura" data-act="ver-foto" data-id="${f}" data-nota="${n.id}"><img data-foto="${f}" alt="${esc(altFoto(n, i))}" loading="lazy"></button></li>`).join("")}</ul>` : "";
  const filtro = () => `<div class="campo"><label for="df-viaje">Ver notas de</label>
    <select id="df-viaje" data-act-change="filtrar"><option value="">Todos los viajes</option>
      ${viajes().map((v) => `<option value="${v.id}" ${st.filtro === v.id ? "selected" : ""}>${esc(v.nombre)}</option>`).join("")}</select></div>`;
  const avisoAlmacen = () => sinAlmacen ? '<div class="aviso">Este navegador no permite guardar fotos: solo durarán mientras la página esté abierta.</div>' : "";

  const visor = () => {
    if (!st.ver) return "";
    const n = notas().find((x) => x.id === st.nota), i = n ? n.fotos.indexOf(st.ver) : -1;
    if (i < 0) { st.ver = null; return ""; }
    const ids = n.fotos;
    return `<section class="card visor" aria-label="Foto ampliada"><div class="cuerpo">
      <img data-foto="${st.ver}" alt="${esc(altFoto(n, i))}" class="foto-grande">
      <p class="fuente">${esc(fechaTxt(n.fecha))}${nombreViaje(n.viajeId) ? " · " + esc(nombreViaje(n.viajeId)) : ""} · foto ${i + 1} de ${ids.length}</p>
      ${n.pie ? `<p>${esc(n.pie)}</p>` : ""}
      <div class="acciones">
        <button class="btn suave chico" data-act="foto-ant" ${i === 0 ? "disabled" : ""}>← Anterior</button>
        <button class="btn suave chico" data-act="foto-sig" ${i === ids.length - 1 ? "disabled" : ""}>Siguiente →</button>
        <button class="btn suave chico" data-act="quitar-foto">${st.confirmar === "foto" ? "¿Seguro? Toca otra vez" : "Quitar esta foto"}</button>
        <button class="btn chico" data-act="cerrar-foto" id="cerrar-foto">Cerrar</button></div></div></section>`;
  };

  /* ---------- Diario ---------- */
  const formulario = () => {
    const e = st.editando && notas().find((n) => n.id === st.editando);
    const v = viajes();
    return `<section class="card"><div class="cuerpo"><h2 class="h2">${e ? "Editar nota" : "Nueva nota"}</h2>
      <form data-form="guardar-nota" class="form">
        <input type="hidden" name="id" value="${e ? e.id : ""}">
        <div class="campo"><label for="dn-viaje">Viaje</label>
          <select id="dn-viaje" name="viaje"><option value="">Sin viaje</option>
            ${v.map((x) => `<option value="${x.id}" ${e && e.viajeId === x.id ? "selected" : ""}>${esc(x.nombre)}</option>`).join("")}</select></div>
        ${campo({ id: "dn-fecha", name: "fecha", type: "date", label: "Fecha", req: true, val: e ? e.fecha : hoy() })}
        <div class="campo"><label for="dn-texto">Nota</label><textarea id="dn-texto" name="texto" rows="5" placeholder="¿Qué viste, qué sentiste, qué quieres recordar?">${esc(e ? e.texto : "")}</textarea></div>
        <div class="campo"><label for="dn-fotos">${e ? "Agregar más fotos" : "Fotos (opcional)"}</label>
          <input id="dn-fotos" name="fotos" type="file" accept="image/*" multiple></div>
        ${campo({ id: "dn-pie", name: "pie", label: "Pie de foto (opcional, ayuda a quien usa lector de pantalla)", val: e ? e.pie : "" })}
        <div class="acciones"><button class="btn" type="submit">${e ? "Guardar cambios" : "Guardar nota"}</button>
          ${e ? '<button class="btn suave" type="button" data-act="cancelar-edicion">Cancelar</button>' : ""}</div>
      </form>
      <p class="fuente" id="dn-msg" role="status">${esc(st.msg)}</p>
      <p class="fuente">Las fotos se reducen a 1600 px y se quedan en este dispositivo: no se suben a ningún servidor. Máximo ${MAX_FOTOS} por nota.</p></div></section>`;
  };

  const diario = () => {
    const l = visibles();
    return `<h1 class="titulo">Diario del viaje</h1>
      <p class="intro">Anota lo que vives y guarda fotos. Todo queda en este navegador.</p>
      ${visor()}${avisoAlmacen()}${formulario()}
      ${notas().length ? filtro() : ""}
      ${l.length ? l.map((n) => `<article class="card"><div class="cuerpo">
        <p class="lugar">${esc(fechaTxt(n.fecha))}${nombreViaje(n.viajeId) ? " · " + esc(nombreViaje(n.viajeId)) : ""}</p>
        ${n.texto ? `<p class="nota-texto">${esc(n.texto)}</p>` : ""}${miniaturas(n)}
        <div class="acciones">
          <button class="btn suave chico" data-act="editar-nota" data-id="${n.id}">Editar<span class="sr"> nota del ${esc(n.fecha)}</span></button>
          <button class="btn suave chico" data-act="borrar-nota" data-id="${n.id}">${st.confirmar === n.id ? "¿Seguro? Toca otra vez" : "Eliminar"}<span class="sr"> nota del ${esc(n.fecha)}</span></button></div>
        </div></article>`).join("") : '<p class="vacio">Aún no hay notas. Escribe la primera arriba.</p>'}
      <section class="card"><div class="cuerpo"><h2 class="h2">Respaldo de notas</h2>
        <p class="fuente">Copia tus notas como texto. Las fotos no van en la copia: quedan solo en este dispositivo.</p>
        <div class="acciones"><button class="btn suave" data-act="copiar-notas">Copiar mis notas</button></div>
        <form data-form="restaurar-notas" class="form"><div class="campo"><label for="rn-texto">Pegar copia para restaurar</label><textarea id="rn-texto" name="texto" rows="3"></textarea></div>
          <button class="btn suave" type="submit">Restaurar (reemplaza las notas actuales)</button></form>
        <p class="fuente" id="rn-msg" role="status"></p></div></section>`;
  };

  /* ---------- Fotos ---------- */
  const fotos = () => {
    const l = visibles().filter((n) => n.fotos.length);
    const total = l.reduce((a, n) => a + n.fotos.length, 0);
    return `<h1 class="titulo">Fotos</h1>
      <p class="intro">${total ? `${total} foto${total === 1 ? "" : "s"} guardada${total === 1 ? "" : "s"} en este dispositivo.` : "Todas las fotos de tus notas, juntas."}</p>
      ${visor()}${avisoAlmacen()}${notas().length ? filtro() : ""}
      ${l.length ? l.map((n) => `<section class="card"><div class="cuerpo"><p class="lugar">${esc(fechaTxt(n.fecha))}${nombreViaje(n.viajeId) ? " · " + esc(nombreViaje(n.viajeId)) : ""}</p>${miniaturas(n)}</div></section>`).join("")
        : '<p class="vacio">Todavía no hay fotos. Agrégalas desde una nota en la pestaña Diario.</p>'}`;
  };

  /* ---------- acciones ---------- */
  const A = I.actos, F = I.forms;
  const abrirFoto = (id, nota) => { st.ver = id; st.nota = nota; st.confirmar = null; I.refrescar("cerrar-foto"); };
  A["ver-foto"] = (el) => abrirFoto(el.dataset.id, el.dataset.nota);
  A["cerrar-foto"] = () => { st.ver = null; st.confirmar = null; I.refrescar(); };
  const mover = (d) => { const n = notas().find((x) => x.id === st.nota); const i = n.fotos.indexOf(st.ver) + d; if (n.fotos[i]) abrirFoto(n.fotos[i], n.id); };
  A["foto-ant"] = () => mover(-1);
  A["foto-sig"] = () => mover(1);
  A["quitar-foto"] = async () => {
    if (st.confirmar !== "foto") { st.confirmar = "foto"; return I.refrescar(); }
    const l = notas(), n = l.find((x) => x.id === st.nota); if (!n) return;
    const i = n.fotos.indexOf(st.ver); n.fotos.splice(i, 1); guardar("diario", l); await borrarFoto(st.ver);
    st.ver = n.fotos[Math.min(i, n.fotos.length - 1)] || null; st.confirmar = null; I.refrescar();
  };
  A["editar-nota"] = (el) => { st.editando = el.dataset.id; I.refrescar("dn-texto"); window.scrollTo(0, 0); };
  A["cancelar-edicion"] = () => { st.editando = null; I.refrescar(); };
  A["borrar-nota"] = async (el) => {
    if (st.confirmar !== el.dataset.id) { st.confirmar = el.dataset.id; return I.refrescar(); }
    const l = notas(), n = l.find((x) => x.id === el.dataset.id);
    if (n) await Promise.all(n.fotos.map(borrarFoto));
    guardar("diario", l.filter((x) => x.id !== el.dataset.id)); st.confirmar = null; I.refrescar();
  };
  document.addEventListener("change", (e) => { if (e.target.dataset && e.target.dataset.actChange === "filtrar") { st.filtro = e.target.value; I.refrescar("df-viaje"); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && st.ver) A["cerrar-foto"](); });

  F["guardar-nota"] = async (f, fd) => {
    const msg = document.getElementById("dn-msg"), boton = f.querySelector("[type=submit]");
    const archivos = fd.getAll("fotos").filter((x) => x && x.size);
    const texto = String(fd.get("texto")).trim(), id = String(fd.get("id"));
    const l = notas(), previa = id && l.find((n) => n.id === id);
    const cupo = MAX_FOTOS - (previa ? previa.fotos.length : 0);
    if (!texto && !archivos.length && !(previa && previa.fotos.length)) { msg.textContent = "Escribe una nota o elige al menos una foto."; return; }
    if (archivos.length > cupo) { msg.textContent = `Solo caben ${cupo} foto${cupo === 1 ? "" : "s"} más en esta nota (máximo ${MAX_FOTOS}).`; return; }
    boton.disabled = true;
    const ids = [], fallos = [];
    for (const [i, a] of archivos.entries()) {
      msg.textContent = `Guardando foto ${i + 1} de ${archivos.length}…`;
      try {
        if (a.size > MAX_BYTES) throw new Error("pesa más de 25 MB");
        const fid = uid() + uid(); await guardarFoto(fid, await reducir(a)); ids.push(fid);
      } catch (err) { fallos.push(`${a.name}: ${err.message}`); }
    }
    const datos = { viajeId: String(fd.get("viaje")), fecha: String(fd.get("fecha")), texto, pie: String(fd.get("pie")).trim() };
    if (previa) { Object.assign(previa, datos); previa.fotos.push(...ids); }
    else l.push({ id: uid(), creado: Date.now(), fotos: ids, ...datos });
    guardar("diario", l); st.editando = null;
    st.msg = fallos.length ? "Nota guardada. No se pudo agregar: " + fallos.join("; ") : "Nota guardada.";
    I.refrescar("dn-texto"); st.msg = "";
  };
  A["copiar-notas"] = async () => {
    const txt = JSON.stringify(notas()), msg = document.getElementById("rn-msg");
    try { await navigator.clipboard.writeText(txt); msg.textContent = "Copiado. Las fotos no están incluidas."; }
    catch { const ta = document.getElementById("rn-texto"); ta.value = txt; ta.select(); msg.textContent = "No se pudo copiar solo. El texto quedó en el cuadro: cópialo a mano."; }
  };
  F["restaurar-notas"] = (f, fd) => {
    const msg = document.getElementById("rn-msg");
    try {
      const d = JSON.parse(String(fd.get("texto")));
      if (!Array.isArray(d) || !d.every((n) => n && typeof n.id === "string" && typeof n.fecha === "string" && Array.isArray(n.fotos))) throw new Error("formato");
      guardar("diario", d); I.refrescar();
    } catch { msg.textContent = "El texto no es una copia válida de notas de Itinio. No se cambió nada."; }
  };

  I.registrar({
    id: "diario", nombre: "Diario", icono: "✎",
    tabs: [
      { id: "diario", titulo: "Diario", icono: "✎", render: diario, despues: cargarImagenes },
      { id: "fotos", titulo: "Fotos", icono: "▦", render: fotos, despues: cargarImagenes }
    ]
  });
})();
