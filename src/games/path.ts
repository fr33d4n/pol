// Camino: una fila de casillas numeradas, como el tablero de los estudios de Ramani y Siegler.
// Bip está en una casilla y la siguiente tiene el número borrado: hay que decir qué número
// viene después para que avance. Al pasar, se dice el número de la casilla en voz alta.
// La escalera solo cambia hasta dónde llegan los números y cuántas opciones hay:
// hasta 5 y hasta 10 con dos opciones; después tres opciones hasta 10, 20, 30, 50 y 100.

import { WHAT_NEXT } from '../content';
import { sfx } from '../core/audio';
import { makeBip } from '../core/bip';
import { burst, el, popIn, Scope, shuffle, stagePoint, wait } from '../core/fx';
import { levelOf, report } from '../core/levels';
import { say } from '../core/voice';
import type { GameFactory } from '../types';

const randInt = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

/** Hasta qué número llega el camino en cada nivel. */
export const PATH_MAX = [5, 10, 10, 20, 30, 50, 100];

interface Board {
  /** Número de la casilla de salida; las siguientes son start+1, start+2... */
  start: number;
  /** Casillas que hay que recorrer. */
  len: number;
  /** Números entre los que se elige. */
  options: number;
}

function board(level: number): Board {
  const max = PATH_MAX[Math.min(level, PATH_MAX.length - 1)];
  const len = level === 0 ? 5 : 6;
  const options = level < 2 ? 2 : 3;
  if (max <= 10) return { start: randInt(0, max - len), len, options };
  // La mitad de las veces el tramo cruza una decena, que es donde cuesta.
  const cross = randInt(1, max / 10 - 1) * 10 - randInt(2, 4);
  return { start: Math.max(0, Math.min(max - len, Math.random() < 0.5 ? cross : randInt(0, max - len))), len, options };
}

export const pathGame: GameFactory = ({ root, lang, done, progress }) => {
  const s = new Scope();
  root.classList.add('meadow');
  const cfg = board(levelOf('path', lang));
  const { start, len } = cfg;
  const pitch = 184;
  const tileY = 440;
  const tileX = (i: number) => 800 + (i - len / 2) * pitch;

  const tiles = Array.from({ length: len + 1 }, (_, i) => {
    const t = el('div', 'tile big', root, i > 0 ? '?' : String(start + i));
    t.style.left = `${tileX(i)}px`;
    t.style.top = `${tileY}px`;
    if (i === 0) t.classList.add('visited');
    else t.classList.add('unknown');
    return t;
  });
  const layer = el('div', 'layer', root);
  const bip = makeBip(root, 190, tileX(0), tileY - 135);
  bip.classList.add('hop');

  let pos = 0; // casilla en la que está Bip
  let dest = 0; // casilla a la que toca llegar
  let firstTry = true;
  let busy = false;
  let finished = false;
  let turn = 0;
  progress(0, len);

  /** Bip avanza hasta la casilla `to`, diciendo el número de cada una por la que pasa. */
  async function walk(to: number) {
    busy = true;
    while (pos < to && s.alive) {
      pos++;
      bip.style.left = `${tileX(pos)}px`;
      const t = tiles[pos];
      t.textContent = String(start + pos);
      t.classList.remove('unknown', 'glow');
      t.classList.add('visited');
      sfx.pop();
      progress(pos, len);
      await Promise.all([say(String(start + pos), lang), wait(550)]);
    }
    busy = false;
  }

  function endTurn() {
    report('path', lang, firstTry, start + dest);
    sfx.chime(pos);
    burst(layer, tileX(pos), tileY - 60, 12, 180);
    if (pos >= len) {
      finished = true;
      s.timeout(done, 1500);
    } else {
      s.timeout(askNext, 800);
    }
  }

  // ------------------------------------------- Números borrados: ¿cuál viene ahora?

  function askNext() {
    if (finished) return;
    const my = ++turn;
    layer.replaceChildren();
    dest = pos + 1;
    firstTry = true;
    const n = start + dest;
    tiles[dest].classList.add('glow');
    const swapped = Number(String(n).split('').reverse().join(''));
    const cands = shuffle([n + 1, n - 1, n + 2, n - 2, n + 10, n - 10, swapped].filter((v, i, a) => v >= 0 && v !== n && a.indexOf(v) === i));
    const values = shuffle([n, ...cands.slice(0, cfg.options - 1)]);
    const xs = values.length === 2 ? [600, 1000] : [400, 800, 1200];
    const cards = values.map((v, i) => {
      const c = el('div', 'ccard num', layer, String(v));
      c.style.left = `${xs[i]}px`;
      c.style.top = '735px';
      popIn(c);
      c.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        if (my !== turn || busy || finished || c.classList.contains('dim')) return;
        if (v !== n) {
          firstTry = false;
          sfx.tick();
          c.classList.add('dim');
          void say(String(v), lang);
          // Pista: los dos números anteriores en voz alta y la respuesta iluminada.
          s.timeout(() => {
            if (my !== turn) return;
            cards[values.indexOf(n)].classList.add('glow');
            void say(`${n - 2 >= 0 ? `${n - 2}, ` : ''}${n - 1}...`, lang);
          }, 1300);
          return;
        }
        turn++;
        cards.forEach((x) => x !== c && x.classList.add('dim'));
        void walk(dest).then(() => s.alive && endTurn());
      });
      return c;
    });
    void say(WHAT_NEXT[lang], lang);
    const repeat = () =>
      s.timeout(() => {
        if (my !== turn) return;
        void say(WHAT_NEXT[lang], lang);
        repeat();
      }, 10000);
    repeat();
  }

  s.on<PointerEvent>(root, 'pointerdown', (e) => {
    const p = stagePoint(e);
    burst(layer, p.x, p.y, 5, 80);
    sfx.tick();
  });

  s.timeout(askNext, 700);
  return { stop: () => s.dispose() };
};
