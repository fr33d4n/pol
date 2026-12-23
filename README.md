# Bip

Juego educativo de ordenador para niños pequeños. Bip, el coche amarillo, vive una historia corta que un adulto lee en voz alta mientras el niño hace cada acción con el teclado o el ratón.

## Jugar

Doble clic en `Jugar.bat`. Abre el juego en una ventana de Edge sin pestañas; al pulsar el botón de Bip entra en pantalla completa.

En la pantalla inicial (pensada para el adulto) se elige:

- **Idioma** de la sesión: castellano, catalán o inglés.
- **Quién lee la historia**: el adulto o la voz del juego.
- **Solo un juego**, para practicar un capítulo suelto.

Controles del adulto durante la partida:

| Tecla | Efecto |
|---|---|
| Esc mantenida | Sale de pantalla completa y vuelve al inicio |
| Ctrl + → | Pasa al capítulo siguiente |
| Ctrl + Intro | Vuelve a la pantalla inicial |

## La historia (fase A, 3½–4 años)

1. **Teclas** – Bip duerme en el garaje; cada tecla lo va despertando. Las letras muestran un dibujo que empieza por ellas y los números traen esa cantidad de coches, contados en voz alta.
2. **Conducir** – Bip sigue al ratón (sin clic) y atrapa burbujas con letras y números.
3. **Tocar** – Clic en cada animal para que suba al remolque; la voz dice su nombre. Tras 12 toques acumulados, Bip empieza a pedir un animal concreto.
4. **Saltar** – La barra espaciadora hace saltar a Bip sobre los charcos. Al principio Bip se para a esperar delante de cada charco.

Después hay una fiesta con fuegos artificiales y Bip se va a dormir: ahí termina la sesión.

## Progreso

El juego guarda en el propio ordenador los ajustes y el progreso del niño: historias y capítulos completados, charcos saltados y pisados, y aciertos y fallos al buscar cada animal en cada idioma. Con eso adapta la dificultad (cuándo Bip empieza a pedir un animal concreto, cuánto espera delante de un charco) y muestra un resumen en la pantalla inicial.

Los datos viven en el navegador Edge de ese ordenador: no se comparten con otros equipos y se pierden si se borran los datos de navegación del sitio.

## Instalarlo como aplicación

El juego está preparado como aplicación web instalable (PWA). Una vez publicado en una dirección https:

1. Abre la dirección en Edge.
2. Menú **… → Aplicaciones → Instalar Bip**.

Queda en el menú Inicio con su icono, se abre en su propia ventana, funciona sin conexión y se actualiza solo: cada vez que se abre con internet descarga la última versión publicada. La pantalla inicial muestra la fecha de la versión instalada.

`Jugar.bat` sigue sirviendo para jugar sin publicar nada, pero esa copia no se actualiza sola y guarda su progreso aparte.

## Desarrollo

Requiere Node.js.

```
npm install
npm run dev      # servidor de desarrollo con recarga
npm run build    # genera dist/index.html (un único archivo)
```

Dónde está cada cosa:

- `src/content.ts` – vocabulario, letras y textos de la historia en los tres idiomas.
- `src/games/` – un archivo por minijuego.
- `src/main.ts` – pantalla inicial e hilo de la historia.
- `src/core/voice.ts` – voz sintética (aquí se enchufarían grabaciones propias).
- `src/core/audio.ts` – efectos de sonido sintetizados.
