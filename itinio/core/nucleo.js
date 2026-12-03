/* Núcleo de Itinio: registro de módulos, rutas por hash, almacenamiento local,
   favoritos y piezas de interfaz compartidas. No conoce el contenido de ningún módulo:
   cada módulo se registra con Itinio.registrar({ id, nombre, tabs:[{ id, titulo, icono, render, despues }] }).
   Rutas: #modulo-seccion (por ejemplo #wow-cielo, #viajar-viajes). */
(() => {
  "use strict";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const I = (window.Itinio = { esc, modulos: {}, orden: [], actos: {}, forms: {}, resolvers: [], limpiar: null });

  /* ---------- almacenamiento (solo en este navegador) ---------- */
  const mem = {};
  I.leer = (k, def) => {
    try { const v = localStorage.getItem("itinio:" + k); return v == null ? (k in mem ? mem[k] : def) : JSON.parse(v); }
    catch { return k in mem ? mem[k] : def; }
  };
  I.guardar = (k, v) => { mem[k] = v; try { localStorage.setItem("itinio:" + k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };
  I.uid = () => Math.random().toString(36).slice(2, 8);

  /* ---------- piezas de interfaz ---------- */
  const slug = (s) => String(s).replace(/\s+/g, "-");
  I.tag = (estado) => `<span class="tag ${slug(estado)}">${esc(estado)}</span>`;
  I.linkify = (t) => esc(t).replace(/(https?:\/\/[^\s)]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
  I.dato = (titulo, d) => `
    <div class="dato"><b>${esc(titulo)}</b>${esc(d.valor)} ${I.tag(d.estado)}
      <span class="fuente">Fuente: ${I.linkify(d.fuente)} · ${esc(d.fecha)}</span></div>`;
  I.gmaps = (lat, lng) => `https://www.google.com/maps/@?api=1&map_action=map&center=${lat},${lng}&zoom=14&basemap=satellite`;
  I.km = (a, b) => {
    const R = 6371, r = (x) => (x * Math.PI) / 180;
    const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
  };
  I.campo = ({ id, label, type = "text", name, req, min, max, val = "", ph = "", paso }) =>
    `<div class="campo"><label for="${id}">${esc(label)}</label><input id="${id}" name="${name || id}" type="${type}"${req ? " required" : ""}` +
    `${min != null ? ` min="${min}"` : ""}${max != null ? ` max="${max}"` : ""}${paso ? ` step="${paso}"` : ""} value="${esc(val)}" placeholder="${esc(ph)}"></div>`;

  /* ---------- favoritos ---------- */
  I.favs = {
    lista: () => I.leer("favoritos", []),
    es: (id) => I.favs.lista().includes(id),
    alternar: (id) => { const l = I.favs.lista(); I.guardar("favoritos", l.includes(id) ? l.filter((x) => x !== id) : [...l, id]); }
  };
  I.favBtn = (id, nombre) =>
    `<button class="btn suave" data-act="fav" data-fav="${esc(id)}" aria-pressed="${I.favs.es(id)}"><span class="ico" aria-hidden="true">${I.favs.es(id) ? "♥" : "♡"}</span> Guardar<span class="sr"> en favoritos: ${esc(nombre)}</span></button>`;
  /* Cada módulo explica cómo mostrar sus favoritos: fn(id) -> { nombre, sub, href } | null */
  I.resolverFav = (fn) => I.resolvers.push(fn);
  I.actos.fav = (el) => {
    const id = el.dataset.fav;
    I.favs.alternar(id);
    if (I.ruta().tab === "favoritos") return I.refrescar();
    document.querySelectorAll(`[data-fav="${CSS.escape(id)}"]`).forEach((x) => {
      x.setAttribute("aria-pressed", I.favs.es(id));
      x.querySelector(".ico").textContent = I.favs.es(id) ? "♥" : "♡";
    });
  };

  const favTab = {
    id: "favoritos", titulo: "Favoritos", icono: "♥",
    render: () => {
      const items = I.favs.lista().map((id) => { for (const r of I.resolvers) { const x = r(id); if (x) return { id, ...x }; } return null; }).filter(Boolean);
      return `<h1 class="titulo">Favoritos</h1><p class="intro">Se guardan solo en este navegador. No hay cuentas.</p>
        ${items.length ? `<ul class="lista-lugares">${items.map((i) => `
          <li><div><b>${esc(i.nombre)}</b><span class="fuente">${esc(i.sub)}</span>
            ${i.href ? `<a href="${esc(i.href)}" ${i.href[0] === "#" ? "" : 'target="_blank" rel="noopener noreferrer"'}>Abrir</a>` : ""}</div>${I.favBtn(i.id, i.nombre)}</li>`).join("")}</ul>`
          : '<p class="vacio">Aún no guardas nada. Toca «♡ Guardar» en una ficha.</p>'}`;
    }
  };

  /* ---------- registro y rutas ---------- */
  I.registrar = (m) => { I.modulos[m.id] = m; I.orden.push(m.id); };
  const tabsDe = (m) => (m.sinFavoritos ? m.tabs : [...m.tabs, favTab]);
  /* Partes de la app: Itinio.grupos = [{ id, nombre, icono, modulos:[ids] }] (opcional). Cada parte tiene su tema. */
  const grupoDe = (modId) => (I.grupos || []).find((g) => g.modulos.includes(modId)) || { id: (I.modulos[modId] && I.modulos[modId].grupo) || "app", modulos: I.orden };
  I.ruta = () => {
    const h = (location.hash || "").slice(1), i = h.indexOf("-");
    const m = i < 0 ? h : h.slice(0, i);
    return I.modulos[m] ? { mod: m, tab: i < 0 ? "" : h.slice(i + 1) } : { mod: I.modulos[I.inicio] ? I.inicio : I.orden[0], tab: "" };
  };

  let moverFoco = false;
  function render(conservar) {
    const { mod, tab } = I.ruta();
    const m = I.modulos[mod];
    if (!m) return;
    const tabs = tabsDe(m);
    const t = tabs.find((x) => x.id === tab) || tabs[0];
    const vista = document.getElementById("vista");
    const y = window.scrollY;
    if (I.limpiar) { I.limpiar(); I.limpiar = null; }
    vista.innerHTML = t.render() +
      '<p class="pie">Cada dato muestra si está <b>verificado</b>, <b>por confirmar</b> o <b>no disponible</b>, con fuente y fecha. Si falta algo, lo decimos.</p>';
    document.getElementById("tabs").innerHTML = tabs.map((x) =>
      `<a href="#${m.id}-${x.id}"${x.id === t.id ? ' aria-current="page"' : ""}><i aria-hidden="true">${x.icono}</i>${esc(x.titulo)}</a>`).join("");
    const g = grupoDe(m.id), mods = g.modulos.filter((id) => I.modulos[id]);
    document.body.dataset.grupo = g.id;
    const gn = document.getElementById("grupos");
    if (gn) gn.innerHTML = (I.grupos || []).length < 2 ? "" : I.grupos.map((gr) => {
      const primero = gr.modulos.find((id) => I.modulos[id]);
      return primero ? `<a href="#${primero}-${(I.ultima && I.ultima[primero]) || I.modulos[primero].tabs[0].id}"${gr.id === g.id ? ' aria-current="true"' : ""}><span aria-hidden="true">${gr.icono}</span> ${esc(gr.nombre)}</a>` : "";
    }).join("");
    document.getElementById("modulos").innerHTML = mods.length < 2 ? "" : mods.map((id) => {
      const mm = I.modulos[id];
      return `<a href="#${id}-${(I.ultima && I.ultima[id]) || mm.tabs[0].id}"${id === m.id ? ' aria-current="true"' : ""}><span aria-hidden="true">${mm.icono}</span> ${esc(mm.nombre)}</a>`;
    }).join("");
    (I.ultima = I.ultima || {})[m.id] = t.id;
    if (t.despues) t.despues(vista);
    const h1 = vista.querySelector("h1");
    document.title = (h1 ? h1.textContent + " · " : "") + "Itinio";
    if (conservar) window.scrollTo(0, y);
    else { window.scrollTo(0, 0); if (moverFoco && h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); } }
    moverFoco = false;
  }
  I.refrescar = (foco) => { render(true); if (foco) { const el = document.getElementById(foco); if (el) el.focus(); } };

  /* ---------- eventos delegados ---------- */
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (el && I.actos[el.dataset.act]) I.actos[el.dataset.act](el, e);
  });
  document.addEventListener("submit", (e) => {
    const f = e.target.closest("form[data-form]");
    if (!f) return;
    e.preventDefault();
    if (I.forms[f.dataset.form]) I.forms[f.dataset.form](f, new FormData(f));
  });
  window.addEventListener("hashchange", () => { moverFoco = true; render(); });
  window.addEventListener("DOMContentLoaded", () => {
    const salto = document.querySelector(".salto");
    if (salto) salto.addEventListener("click", (e) => { e.preventDefault(); document.getElementById("vista").focus(); });
    render();
  });
})();
