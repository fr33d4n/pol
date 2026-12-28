// Cargar: Bip pide una cantidad de manzanas y el niño las carga una a una.
// A diferencia de "Contar", aquí no se elige entre grupos ya hechos: hay que
// producir la cantidad y saber parar, que es lo que demuestra que se entiende.
// Nivel 0: hasta 3, y el juego para solo al llegar. Desde el nivel 1 hay más
// manzanas de las que hacen falta y el niño avisa con el botón verde cuando cree
// que están justas. Desde el nivel 3 la voz deja de contar con él y, además, ya no basta
// con un clic: hay que arrastrar cada cosa hasta el remolque. Lo que se carga cambia en cada petición.

import { putIt, thereAre, THINGS, yes } from '../content';
import { sfx } from '../core/audio';
import { makeBip } from '../core/bip';
import { burst, el, popIn, Scope, stagePoint, wait } from '../core/fx';
import { levelOf, report } from '../core/levels';
import { say } from '../core/voice';
import type { GameFactory } from '../types';

const GOAL = 4;

/** Cantidad máxima que se pide en cada nivel. */
export const GIVE_MAX = [3, 4, 5, 6, 8, 10, 12, 15, 20];

/** Cosas que se cargan: fruta y hortalizas. */
const CARGO = THINGS.filter((t) => ['🍎', '🍅', '🥕', '🍓', '🥚'].includes(t.emoji));
/** Nivel desde el que hay que arrastrar. */
export const GIVE_DRAG_FROM = 3;
const CRATE = { x1: 150, x2: 738, y1: 440, y2: 870 };

const randInt = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

interface Apple {
  node: HTMLElement;
  x: number;
  y: number;
  loaded: boolean;
}

/** Sitio de la manzana número i dentro del remolque: filas de cinco. */
const seat = (i: number) => ({ x: 222 + (i % 5) * 110, y: 520 + Math.floor(i / 5) * 90 });

export const giveGame: GameFactory = ({ root, lang, done, progress }) => {
  const s = new Scope();
  root.classList.add('farm');
  const crate = el('div', 'crate', root);
  makeBip(root, 300, 1010, 770);
  const ask = el('div', 'gask', root);
  const okBtn = el('div', 'gok', root, '✔');
  const layer = el('div', 'layer', root);

  let round = 0; // cambia en cada petición: lo pendiente de la anterior se descarta
  let count = 0;
  let finished = false;
  let last = 0;
  let check: () => void = () => undefined;
  let thing = CARGO[0];
  /** Lo que se está arrastrando y qué hacer al soltarlo dentro o fuera del remolque. */
  let dragging: { node: HTMLElement; drop: (inside: boolean) => void } | null = null;
  progress(0, GOAL);

  s.on<PointerEvent>(window, 'pointermove', (e) => {
    if (!dragging) return;
    const p = stagePoint(e);
    dragging.node.style.left = `${p.x}px`;
    dragging.node.style.top = `${p.y}px`;
  });
  s.on<PointerEvent>(window, 'pointerup', (e) => {
    if (!dragging) return;
    const d = dragging;
    dragging = null;
    d.node.classList.remove('drag');
    crate.classList.remove('drop');
    const p = stagePoint(e);
    d.drop(p.x > CRATE.x1 && p.x < CRATE.x2 && p.y > CRATE.y1 && p.y < CRATE.y2);
  });
  okBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    check();
  });

  function next() {
    if (finished) return;
    const my = ++round;
    layer.replaceChildren();
    const lv = levelOf('give', lang);
    const max = GIVE_MAX[lv];
    const prev = lv > 0 ? GIVE_MAX[lv - 1] : 0;
    const auto = lv === 0;
    const counted = lv <= 2;
    const byDrag = lv >= GIVE_DRAG_FROM;
    if (my > 1) thing = CARGO[(CARGO.indexOf(thing) + 1 + randInt(0, CARGO.length - 2)) % CARGO.length];
    let n = 0;
    do n = Math.random() < 0.6 ? randInt(prev + 1, max) : randInt(1, max);
    while (n === last);
    last = n;
    const pool = Math.min(24, Math.max(6, n + randInt(3, 5)));
    const perRow = pool <= 12 ? pool : Math.ceil(pool / 2);
    const loaded: Apple[] = [];
    let firstTry = true;
    let solved = false;
    let busy = false;

    ask.textContent = String(n);
    okBtn.classList.toggle('show', !auto);
    okBtn.classList.remove('glow');

    const place = (a: Apple) => {
      const p = a.loaded ? seat(loaded.indexOf(a)) : a;
      a.node.style.left = `${p.x}px`;
      a.node.style.top = `${p.y}px`;
      a.node.classList.toggle('in', a.loaded);
    };

    for (let i = 0; i < pool; i++) {
      const row = Math.floor(i / perRow);
      const inRow = row === 0 ? perRow : pool - perRow;
      const a: Apple = {
        node: el('div', 'apple emoji', layer, thing.emoji),
        x: 800 + ((i % perRow) - (inRow - 1) / 2) * 110,
        y: pool <= 12 ? 305 : 248 + row * 112,
        loaded: false,
      };
      place(a);
      popIn(a.node);
      a.node.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (!byDrag || a.loaded) return toggle(a);
        // Hay que llevarla hasta el remolque: si se suelta fuera, vuelve a su sitio.
        if (my !== round || solved || busy || finished) return;
        a.node.classList.add('drag');
        crate.classList.add('drop');
        sfx.tick();
        dragging = {
          node: a.node,
          drop: (inside) => {
            if (inside) return toggle(a);
            place(a);
            sfx.tick();
          },
        };
      });
    }

    const question = putIt(lang, n, thing);
    void say(question, lang);
    const repeat = () =>
      s.timeout(() => {
        if (my !== round || solved) return;
        if (!busy) void say(question, lang);
        repeat();
      }, 12000);
    repeat();

    // Clic en una manzana: sube al remolque o, si ya estaba, vuelve a su sitio.
    function toggle(a: Apple) {
      if (my !== round || solved || busy || finished) return;
      if (a.loaded) {
        loaded.splice(loaded.indexOf(a), 1);
        a.loaded = false;
        sfx.tick();
      } else {
        if (loaded.length >= 20) return;
        loaded.push(a);
        a.loaded = true;
        sfx.pop();
        if (counted) void say(String(loaded.length), lang);
      }
      place(a);
      loaded.forEach(place);
      okBtn.classList.toggle('glow', !firstTry && loaded.length === n);
      if (auto && loaded.length === n) win();
    }

    check = () => {
      if (my !== round || solved || busy || finished || auto) return;
      if (loaded.length === n) win();
      else void wrong();
    };

    // No son las que se pedían: se dice cuántas hay, se cuentan y se marcan los sitios que hay que llenar.
    async function wrong() {
      if (firstTry) {
        firstTry = false;
        report('give', lang, false, n);
        for (let i = 0; i < n; i++) {
          const g = el('div', 'ghost', layer);
          g.style.left = `${seat(i).x}px`;
          g.style.top = `${seat(i).y}px`;
          layer.prepend(g);
        }
      }
      busy = true;
      sfx.tick();
      okBtn.animate([{ rotate: '0deg' }, { rotate: '-12deg' }, { rotate: '12deg' }, { rotate: '0deg' }], { duration: 400 });
      await say(thereAre(lang, loaded.length, n, thing), lang);
      for (let i = 0; loaded.length <= 10 && i < loaded.length; i++) {
        if (my !== round || !s.alive) return;
        loaded[i].node.animate([{ scale: 1 }, { scale: 1.35 }, { scale: 1 }], { duration: 450 });
        sfx.pop();
        await Promise.all([say(String(i + 1), lang), wait(500)]);
      }
      busy = false;
    }

    function win() {
      solved = true;
      if (firstTry) report('give', lang, true, n);
      sfx.chime(count);
      burst(layer, 440, 640, 18, 260);
      okBtn.classList.remove('glow');
      void say(yes(lang, n), lang);
      count++;
      progress(count, GOAL);
      if (count >= GOAL) {
        finished = true;
        s.timeout(done, 1800);
      } else {
        s.timeout(next, 2300);
      }
    }
  }

  s.on<PointerEvent>(root, 'pointerdown', (e) => {
    const p = stagePoint(e);
    burst(layer, p.x, p.y, 5, 80);
    sfx.tick();
  });

  s.timeout(next, 500);
  return { stop: () => s.dispose() };
};
