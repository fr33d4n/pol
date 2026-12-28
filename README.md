# Bip

Juego educativo de ordenador para niños pequeños. Bip, el protagonista, vive una historia corta que un adulto lee en voz alta mientras el niño hace cada acción con el teclado o el ratón.

En la portada el niño elige con el ratón cómo es Bip: diez personajes (coche, monster truck, tractor, excavadora, locomotora, cohete, dinosaurio, perro, robot y dragón) y ocho colores. Todos están disponibles desde el principio y la elección se guarda. Los dibujos están en `src/core/bip.ts`.

Con «La leo yo» el juego no habla: solo suena, y lo que diría la voz aparece escrito bajo el texto de la historia para que lo diga el adulto.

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
| Ctrl + ↑ / Ctrl + ↓ | Sube o baja un nivel el juego en curso (y lo reinicia) |
| Ctrl + Intro | Vuelve a la pantalla inicial |

## La historia

Hay nueve juegos, pero cada historia usa solo cinco, para que la sesión sea corta. Los elige el propio juego (ver «Qué juegos tocan hoy»). Cada capítulo tiene dos partes: una página de historia, que se lee con calma (sin nada que tocar salvo el botón ▶ o la tecla Intro), y después el juego. Al final hay una fiesta con fuegos artificiales y Bip se va a dormir: ahí termina la sesión.

| Juego | Qué trabaja | Qué hace el niño |
|---|---|---|
| ⌨️ Teclas | Encontrar letras y números en el teclado | Despierta a Bip pulsando tres teclas (o tocándolo con el ratón); después, la tecla que Bip pide. |
| 🖱️ Conducir | Dirigir el ratón; reconocer números escritos | Bip sigue al ratón (sin clic) y explota la burbuja si se queda encima un momento; después, solo la del número que se pide: las demás rebotan. |
| 🛣️ Camino | Orden de los números y cuál viene después | Bip está en una casilla numerada y la siguiente está borrada: se elige qué número viene después para que avance. |
| 👆 Tocar | Vocabulario oral (por idioma), clic y arrastrar | Clic en animales y cosas de la granja; después, en lo que Bip pide; más adelante hay que arrastrarlo al remolque. |
| 🍎 Cargar | Preparar una cantidad exacta y saber parar | Carga fruta y hortalizas una a una (con clic; más adelante arrastrando) hasta la cantidad pedida y avisa con el botón verde. |
| 🎈 Contar | Relacionar número y cantidad | Toca el grupo de cosas (globos, tomates, zanahorias…) que tiene la cantidad pedida. |
| 🎏 Guirnalda | Descubrir la regla de una serie (lógica) | Elige el color que falta en una serie que se repite. |
| 🎁 Sílabas | Oír cómo empieza una palabra; leer sílabas y palabras | Toca el dibujo que empieza por la vocal o sílaba pedida; más adelante, lee la sílaba o la palabra. Solo en castellano. |
| ⬆️ Saltar | Pulsar una tecla en el momento justo | La barra espaciadora hace saltar a Bip sobre los charcos; una franja verde en la carretera marca cuándo. |

## Niveles que se ajustan solos

Cada juego tiene su propia escalera de niveles y todos empiezan en el más fácil. Se sube un nivel tras **tres aciertos seguidos a la primera** y se baja uno tras **dos fallos seguidos** (después de bajar hacen falta dos aciertos más para volver a subir). El nivel se guarda, así que cada sesión continúa donde lo dejó. Un fallo nunca penaliza: el juego enseña la respuesta y deja volver a intentarlo.

| Juego | Escalera |
|---|---|
| Teclas | Cualquier tecla → vocales → las diez primeras letras → todo el abecedario → letras y números. Un dibujo del teclado señala la tecla; cada nivel tarda más en aparecer. |
| Conducir | Cualquier burbuja → un número concreto hasta 5, 10, 20, 30, 50 y 100. |
| Camino | Qué número viene después: hasta 5 y hasta 10 entre dos opciones → entre tres hasta 10, 20, 30, 50 y 100. |
| Tocar (por idioma) | Libre → lo pedido entre 2 → entre 3 → arrastrándolo al remolque → con animales salvajes → entre 4 y soltándolo en el sitio marcado. Cada sesión usa pocas palabras, mezclando nuevas y ya sabidas. |
| Cargar | Hasta 3 (el juego para solo) → hasta 4, 5, 6, 8, 10, 12, 15 y 20 avisando él con el botón. Desde 6 la voz deja de contar con él y hay que arrastrar cada cosa al remolque. |
| Contar | Hasta 4 con dos grupos muy distintos → hasta 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150 y 200, con tres grupos cada vez más parecidos y cuatro desde 12. Desde 10, a veces se ve el grupo y se elige el número. Hasta 20 se ven las cosas; después, puntos en marcos de diez. |
| Guirnalda | AB → hueco en medio de AB, y AAB y ABB → ABC, y hueco en medio de AAB y ABB → hueco en medio de ABC, y AABB y ABCC → huecos en medio de series largas → series de cuatro posiciones. Tres opciones desde el segundo nivel. |
| Sílabas | Vocal inicial → sílabas con M y P → con L, S y T → más consonantes y dibujos parecidos → leer la sílaba sin oírla → leer palabras de dos sílabas → palabras más largas. |
| Saltar | Bip se para ante cada charco → frena mucho → frena poco → no frena → va más rápido. |

Si el nivel no encaja con el niño (por ejemplo, ya sabe contar más), `Ctrl + ↑` durante el juego lo sube sin esperar.

Dentro de cada juego, los contenidos concretos que más le cuestan (un número, una letra, una sílaba) vuelven a salir más a menudo hasta que los acierta.

## Qué juegos tocan hoy

La pantalla inicial muestra la «Historia de hoy»: los cinco juegos que el propio juego ha elegido. La regla (`src/core/plan.ts`):

- Los juegos que el niño aún no ha probado entran de dos en dos.
- Del resto, van primero los que **necesitan refuerzo** (menos del 70 % de aciertos a la primera últimamente, o ha bajado de nivel) y los que **llevan más días sin jugarse**.

«Solo un juego» sigue sirviendo para practicar uno concreto.

## Zona de padres

Botón «👪 Zona de padres» de la pantalla inicial. Muestra, a partir de lo que el juego anota mientras el niño juega:

- **Resumen**: días jugados, minutos de hoy y media por día.
- **Puntos fuertes** y **para reforzar**, con los contenidos concretos que le salen bien y los que le cuestan.
- **Juego a juego**: qué trabaja cada uno, nivel actual y qué significa, aciertos a la primera y tendencia de la semana.
- **Qué propondrá el juego** en la próxima historia y por qué.
- **Ideas para hacer sin pantalla** en las áreas que más lo necesitan.

Un juego se considera punto fuerte con un 85 % o más de aciertos a la primera (o si ha subido de nivel esta semana) y «para reforzar» por debajo del 65 % (o si ha bajado). Con menos de seis preguntas no se valora.

## Progreso

El juego guarda en el propio ordenador los ajustes y el progreso del niño: nivel de cada juego, últimos aciertos y fallos por juego y por contenido, un diario por días (tiempo jugado y resultados) e historias completadas.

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
- `src/games/info.ts` – ficha de cada juego para el adulto (qué trabaja, qué significa cada nivel).
- `src/core/levels.ts` – niveles que se ajustan solos y registro de cada intento.
- `src/core/plan.ts` – qué juegos entran en cada historia.
- `src/parents.ts` – informe de la zona de padres.
- `src/main.ts` – pantalla inicial e hilo de la historia.
- `src/core/voice.ts` – voz sintética (aquí se enchufarían grabaciones propias).
- `src/core/audio.ts` – efectos de sonido sintetizados.
