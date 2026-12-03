#!/usr/bin/env python3
"""Empaqueta Itinio en un solo HTML (para visores que solo aceptan un archivo).
Uso: python3 herramientas/empaquetar.py SALIDA_DIR [wow|viajar|diario|miami|todo]
Copia también img/. Leaflet se carga desde cdnjs (versión fija)."""
import os, shutil, sys
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
salida = sys.argv[1]; modo = sys.argv[2] if len(sys.argv) > 2 else "todo"
mods = {"wow": ["wow"], "viajar": ["viajar"], "diario": ["diario"], "miami": ["miami"], "todo": ["wow", "viajar", "diario", "miami"]}[modo]
leer = lambda r: open(os.path.join(raiz, r), encoding="utf-8").read()
css = leer("core/estilos.css") + "".join(leer(f"modules/{m}/{m}.css") for m in mods)
if "viajar" in mods: css = leer("vendor/leaflet.css") + css
css += "\n.top,main{padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}\n"
js = leer("core/datos-base.js") + "".join(leer(f"modules/{m}/datos.js") for m in mods if os.path.exists(os.path.join(raiz, f"modules/{m}/datos.js"))) + leer("core/nucleo.js") + "".join(leer(f"modules/{m}/{m}.js") for m in mods) + (leer("core/grupos.js") if modo == "todo" else "")
titulo = {"wow": "Itinio Wow", "viajar": "Itinio Viajar", "diario": "Itinio Diario", "miami": "Itinio Miami", "todo": "Itinio"}[modo]
leaflet = '<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>\n' if "viajar" in mods else ""
html = f'''<title>{titulo}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
{css}
</style>
<a class="salto" href="#vista">Saltar al contenido</a>
<header class="top"><span class="marca">Itinio</span><nav class="grupos" id="grupos" aria-label="Partes de la app"></nav><nav class="modulos" id="modulos" aria-label="Módulos de esta parte"></nav></header>
<main id="vista" tabindex="-1"></main>
<nav class="tabs" id="tabs" aria-label="Secciones"></nav>
{leaflet}<script>
{js}
</script>
'''
os.makedirs(os.path.join(salida, "img"), exist_ok=True)
for f in os.listdir(os.path.join(raiz, "img")): shutil.copy(os.path.join(raiz, "img", f), os.path.join(salida, "img", f))
open(os.path.join(salida, "itinio.html"), "w", encoding="utf-8").write(html)
print("OK", len(html), "bytes ->", os.path.join(salida, "itinio.html"))
