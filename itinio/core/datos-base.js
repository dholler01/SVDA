/* Base común de datos. Cada dato lleva: valor, estado, fuente, fecha.
   estado: "verificado"    = leído en una fuente oficial o primaria en la fecha indicada
           "por confirmar" = sin fuente oficial leída, o fuentes que se contradicen
           "no disponible" = no tenemos el dato
   Regla: no se inventan precios, reseñas ni opiniones. */
(() => {
  const HOY = "2026-12-03";
  const TUYO = "Dato aportado por el usuario (sin fuente oficial leída)";
  const D = (valor, estado, fuente, fecha = HOY) => ({ valor, estado, fuente, fecha });
  const NA = (nota = "Aún no tenemos este dato") => D(nota, "no disponible", "—");
  window.DATA = window.DATA || {};
  window.DATA.fecha = HOY;
  window.DATA.origen = { nombre: "Santa Cruz de la Sierra", lat: -17.7833, lng: -63.1821 };
  window.DB = { D, NA, TUYO, HOY };
})();
