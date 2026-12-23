import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Todo el juego se empaqueta en un único dist/index.html para poder abrirlo
// con doble clic (file://), sin servidor.
export default defineConfig({
  base: './',
  // Fecha de compilación, visible en la pantalla inicial para saber qué versión está instalada.
  define: { __BUILD__: JSON.stringify(new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Madrid' }).slice(0, 16)) },
  plugins: [viteSingleFile()],
});
