// Camino: un tablero recto de casillas iguales numeradas, como el de los estudios
// de Ramani y Siegler. Bip avanza una o dos casillas y se dice en voz alta el
// número de cada casilla por la que pasa (no "uno, dos", sino "siete, ocho").
// Niveles 0-3: las casillas tienen número; el dado dice cuántas avanzar
// (1-10 con ayuda, 1-10, 11-20, hasta 30).
// Niveles 4-6: los números de delante están borrados y hay que elegir cuál viene
// después (hasta 20, hasta 50, hasta 100).

import { moveIt, WHAT_NEXT } from '../content';
import { sfx } from '../core/audio';
import { makeBip } from '../core/bip';
import { burst, el, pick, popIn, Scope, shuffle, stagePoint, wait } from '../core/fx';
import { levelOf, report } from '../core/levels';
import { say } from '../core/voice';
import type { GameFactory } from '../types';

const randInt = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

/** Hasta qué número llega el camino en cada nivel con los números borrados. */
export const PATH_HIDDEN_MAX: Record<number, number> = { 4: 20, 5: 50, 6: 100 };

interface Board {
  hidden: boolean;
  /** Número de la casilla de salida; las siguientes son start+1, start+2... */
  start: number;
  /** Casillas que hay que recorrer. */
  len: number;
  /** Las casillas a las que toca ir se iluminan desde el principio. */
  glow: boolean;
}

function board(level: number): Board {
  if (level >= 4) {
    const max = PATH_HIDDEN_MAX[Math.min(level, 6)];
    const len = 6;
    // La mitad de las veces el tramo cruza una decena, que es donde cuesta.
    const cross = randInt(1, max / 10 - 1) * 10 - randInt(2, 4);
    const start = Math.max(0, Math.min(max - len, Math.random() < 0.5 ? cross : randInt(0, max - len)));
    return { hidden: true, start, len, glow: false };
  }
  return { hidden: false, start: level === 2 ? 10 : level === 3 ? pick([0, 10, 20]) : 0, len: 10, glow: level === 0 };
}

export const pathGame: GameFactory = ({ root, lang, done, progress }) => {
  const s = new Scope();
  root.classList.add('meadow');
  const cfg = board(levelOf('path', lang));
  const { start, len } = cfg;
  const pitch = cfg.hidden ? 184 : 136;
  const tileY = cfg.hidden ? 440 : 570;
  const tileX = (i: number) => 800 + (i - len / 2) * pitch;

  const tiles = Array.from({ length: len + 1 }, (_, i) => {
    const t = el('div', cfg.hidden ? 'tile big' : 'tile', root, cfg.hidden && i > 0 ? '?' : String(start + i));
    t.style.left = `${tileX(i)}px`;
    t.style.top = `${tileY}px`;
    if (i === 0) t.classList.add('visited');
    else if (cfg.hidden) t.classList.add('unknown');
    return t;
  });
  const die = el('div', 'die', root);
  const layer = el('div', 'layer', root);
  const bip = makeBip(root, cfg.hidden ? 190 : 170, tileX(0), tileY - (cfg.hidden ? 135 : 118));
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
      s.timeout(cfg.hidden ? askNext : roll, 800);
    }
  }

  // ------------------------------------------- Casillas con número: dado de uno o dos

  function roll() {
    if (finished) return;
    const my = ++turn;
    const k = Math.min(randInt(1, 2), len - pos);
    dest = pos + k;
    firstTry = true;
    die.replaceChildren();
    for (let i = 0; i < k; i++) el('i', '', die);
    die.classList.add('show');
    die.animate([{ rotate: '-200deg', scale: 0.4 }, { rotate: '0deg', scale: 1 }], { duration: 450, easing: 'ease-out' });
    sfx.tick();
    void say(moveIt(lang, k), lang);
    const hint = () => {
      for (let i = pos + 1; i <= dest; i++) tiles[i].classList.add('glow');
    };
    if (cfg.glow) hint();
    else s.timeout(() => my === turn && hint(), 9000);
  }

  tiles.forEach((t, i) =>
    t.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (cfg.hidden || busy || finished || dest <= pos) return;
      if (i > pos && i <= dest) {
        // Vale ir casilla a casilla o tocar directamente la de llegada.
        void walk(i).then(() => pos === dest && s.alive && endTurn());
        return;
      }
      // No es esa: se dice cuál es y se iluminan las que tocan.
      firstTry = false;
      sfx.tick();
      t.animate([{ translate: '-50% -50%' }, { translate: '-56% -50%' }, { translate: '-44% -50%' }, { translate: '-50% -50%' }], { duration: 350 });
      void say(String(start + i), lang);
      for (let j = pos + 1; j <= dest; j++) tiles[j].classList.add('glow');
    }),
  );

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
    const values = shuffle([n, ...cands.slice(0, 2)]);
    const cards = values.map((v, i) => {
      const c = el('div', 'ccard num', layer, String(v));
      c.style.left = `${[400, 800, 1200][i]}px`;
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

  s.timeout(cfg.hidden ? askNext : roll, 700);
  return { stop: () => s.dispose() };
};
