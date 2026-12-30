import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Versión de un solo archivo HTML (sin service worker) para abrir como artefacto en el celular.
export default defineConfig({
  plugins: [react(), viteSingleFile(), {
    name: 'artifact-html',
    transformIndexHtml: html => html
      .replace('<title>SVDA</title>', '<title>SVDA – Gym, comida y seguimiento</title>\n  <meta name="claude:search" content="App personal para celular: anotar comidas y proteína, agua, entrenamientos con pesas y caminatas, peso y cintura, con gráficos semanales. Tema oscuro, botones grandes, datos guardados en el propio dispositivo. Parecida a un diario de gimnasio y nutrición.">')
      .replace('<script type="module"', '<script>window.confirm=function(){return true}</script>\n  <script type="module"'),
  }],
  define: { 'import.meta.env.VITE_ARTIFACT': 'true' },
  build: { outDir: 'dist-artifact', assetsInlineLimit: 100000000, cssCodeSplit: false },
})
