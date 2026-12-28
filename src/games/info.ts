// Ficha de cada juego para el adulto: qué trabaja, qué significa cada nivel y
// qué se puede hacer sin pantalla para reforzarlo. Si cambia la escalera de un
// juego, hay que cambiar aquí la descripción de sus niveles.

import type { ChapterId } from '../types';
import { COUNT_MAX } from './count';
import { GIVE_MAX } from './give';
import { PATH_MAX } from './path';

export interface GameInfo {
  icon: string;
  name: string;
  area: 'Teclado y ratón' | 'Números' | 'Vocabulario' | 'Lectura' | 'Lógica';
  /** Qué trabaja, en una frase. */
  trains: string;
  /** Qué hace el niño en ese nivel. */
  level: (lv: number) => string;
  /** Cómo llamar a los contenidos concretos en el informe ("los números", "las letras"...). */
  items?: string;
  /** Idea para reforzarlo sin pantalla. */
  tip: string;
}

const list = (texts: string[]) => (lv: number) => texts[Math.min(lv, texts.length - 1)];

export const GAME_INFO: Record<ChapterId, GameInfo> = {
  keys: {
    icon: '⌨️',
    name: 'Teclas',
    area: 'Teclado y ratón',
    trains: 'Encontrar letras y números en el teclado',
    level: list([
      'Pulsa cualquier tecla y descubre qué hace',
      'Busca las vocales, con el dibujo del teclado a la vista',
      'Busca las diez primeras letras (vocales y M, P, L, S, T)',
      'Busca cualquier letra; el dibujo del teclado tarda en aparecer',
      'Busca letras y números casi sin ayuda',
    ]),
    items: 'las teclas',
    tip: 'Dejarle escribir su nombre o palabras cortas en un documento en blanco con letra muy grande, dictándole tú las letras.',
  },
  drive: {
    icon: '🖱️',
    name: 'Conducir',
    area: 'Teclado y ratón',
    trains: 'Dirigir el ratón con precisión y reconocer números escritos',
    level: (lv) => (lv === 0 ? 'Mueve el ratón y atrapa cualquier burbuja' : `Lleva a Bip hasta el número que se le pide, del 1 al ${[5, 10, 20, 30, 50, 100][Math.min(lv, 6) - 1]}`),
    items: 'los números',
    tip: 'Laberintos sencillos en papel, seguir caminos con el dedo o con un rotulador y juegos de puntería suave (encestar, bolos).',
  },
  path: {
    icon: '🛣️',
    name: 'Camino',
    area: 'Números',
    trains: 'El orden de los números y cuál viene después (recta numérica)',
    level: (lv) => `Dice qué número viene después, hasta el ${PATH_MAX[Math.min(lv, PATH_MAX.length - 1)]}, eligiendo entre ${lv < 2 ? 2 : 3}`,
    items: 'los números',
    tip: 'Un juego de mesa con casillas en línea recta numeradas: que al mover la ficha diga el número de cada casilla («siete, ocho») en vez de «uno, dos».',
  },
  tap: {
    icon: '👆',
    name: 'Tocar',
    area: 'Vocabulario',
    trains: 'Vocabulario oral, clic y arrastrar con el ratón',
    level: list([
      'Hace clic en animales y cosas de la granja y oye cómo se llaman',
      'Encuentra lo que se le pide entre 2',
      'Encuentra lo que se le pide entre 3',
      'Entre 3, y lo arrastra hasta el remolque',
      'Lo mismo, con animales salvajes además',
      'Entre 4, y lo arrastra hasta el sitio marcado del remolque',
    ]),
    items: 'las palabras',
    tip: 'Leer cuentos señalando y preguntando «¿qué es esto?». En catalán y en inglés lo que más pesa es que alguien le hable y le lea en ese idioma.',
  },
  give: {
    icon: '🍎',
    name: 'Cargar',
    area: 'Números',
    trains: 'Preparar una cantidad exacta y saber parar (entender qué significa cada número)',
    level: (lv) =>
      lv === 0
        ? 'Carga hasta 3 cosas con un clic; el juego para solo cuando llega'
        : `Carga la cantidad pedida, hasta ${GIVE_MAX[Math.min(lv, GIVE_MAX.length - 1)]}${lv >= 3 ? ', arrastrando cada una al remolque' : ''}, y avisa cuando cree que están justas${lv <= 2 ? ' (la voz cuenta con él)' : ' (la voz ya no cuenta)'}`,
    items: 'las cantidades',
    tip: 'Pedirle cantidades exactas de un montón mayor: «tráeme cinco pinzas». Si se pasa o se queda corto, contadlas juntos y que lo arregle él.',
  },
  count: {
    icon: '🎈',
    name: 'Contar',
    area: 'Números',
    trains: 'Relacionar el número escrito y dicho con la cantidad',
    level: (lv) => {
      const i = Math.min(lv, COUNT_MAX.length - 1);
      return `Elige el grupo con la cantidad pedida, hasta ${COUNT_MAX[i]}, entre ${i < 2 ? '2 grupos muy distintos' : i < 3 ? '3 grupos distintos' : i < 5 ? '3 grupos parecidos' : '4 grupos parecidos'}${i >= 4 ? '; a veces ve el grupo y elige el número' : ''}`;
    },
    items: 'las cantidades',
    tip: 'Al poner la mesa o recoger juguetes, decir primero cuántos hay y luego contarlos juntos: «¡Cuatro! Uno, dos, tres, cuatro».',
  },
  pattern: {
    icon: '🎏',
    name: 'Guirnalda',
    area: 'Lógica',
    trains: 'Descubrir la regla de una serie y continuarla (razonamiento)',
    level: list([
      'Continúa una serie de dos colores alternos',
      'Completa un hueco en medio de una serie de dos colores y continúa series con un color repetido',
      'Continúa series de tres colores y completa huecos en series con un color repetido',
      'Completa huecos en series de tres colores y continúa series más largas',
      'Completa huecos en series largas (AABB, ABCC)',
      'Completa huecos en series con cuatro posiciones y colores que se repiten salteados',
    ]),
    items: 'las series',
    tip: 'Hacer series con pinzas, bloques o cuentas de colores (rojo, azul, rojo, azul…) y que las continúe; después, una con un error para que lo encuentre.',
  },
  syll: {
    icon: '🎁',
    name: 'Sílabas',
    area: 'Lectura',
    trains: 'Oír por qué sonido empieza una palabra y leer sílabas y palabras',
    level: list([
      'Reconoce de oído por qué vocal empieza una palabra',
      'Reconoce la sílaba inicial con M y P',
      'Reconoce la sílaba inicial con M, P, L, S y T, entre 3 dibujos',
      'Reconoce la sílaba inicial con más consonantes y dibujos que empiezan parecido',
      'Lee una sílaba (sin oírla) y busca un dibujo que empiece así',
      'Lee palabras de dos sílabas',
      'Lee palabras más largas entre otras parecidas',
    ]),
    items: 'las sílabas',
    tip: 'Juegos de oído, sin letras: «veo, veo, una cosa que empieza por ma…», o dar una palmada por cada sílaba de su nombre y de cosas de casa.',
  },
  jump: {
    icon: '⬆️',
    name: 'Saltar',
    area: 'Teclado y ratón',
    trains: 'Pulsar una tecla en el momento justo (coordinación y saber esperar)',
    level: list([
      'Salta con la barra espaciadora; Bip le espera parado (una franja verde en la carretera marca cuándo saltar)',
      'Bip frena mucho delante de cada charco',
      'Bip frena solo un poco',
      'Bip no frena',
      'Bip va más rápido',
      'Bip va muy rápido',
    ]),
    tip: 'Juegos de esperar la señal: «un, dos, tres… ¡ya!», las estatuas, o saltar solo cuando se dice una palabra acordada.',
  },
};

export const gameLabel = (ch: ChapterId) => `${GAME_INFO[ch].icon} ${GAME_INFO[ch].name}`;
