// Contar: Bip pide una cantidad de cosas (globos, tomates, zanahorias...; cambian en cada
// pregunta) y el niño toca el grupo que la tiene.
// La escalera empieza con cantidades hasta 4 y dos grupos, y sube poco a poco
// (más cantidad, tres y luego cuatro grupos, distractores más parecidos) hasta pasar de 100.
// Hasta 20 se ven las cosas de verdad; a partir de ahí, puntos en marcos de diez.
// Desde el nivel 4 a veces se invierte: se ve el grupo y hay que elegir el número.

import { hereAre, howMany, THINGS, whereAre, yes } from '../content';
import { sfx } from '../core/audio';
import { makeBip } from '../core/bip';
import { burst, el, pick, popIn, Scope, shuffle, stagePoint, wait } from '../core/fx';
import { levelOf, report, weakItems } from '../core/levels';
import { say } from '../core/voice';
import type { GameFactory } from '../types';

const GOAL = 6;

/** Cantidad máxima en cada nivel. */
export const COUNT_MAX = [4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200];


interface Params {
  max: number;
  prev: number;
  options: number;
  /** Distractores a una o dos unidades (o con las cifras cambiadas) en vez de muy distintos. */
  near: boolean;
  /** Puede salir la pregunta inversa: ver el grupo y elegir el número. */
  reverse: boolean;
}

function params(level: number): Params {
  const i = Math.min(level, COUNT_MAX.length - 1);
  return { max: COUNT_MAX[i], prev: i > 0 ? COUNT_MAX[i - 1] : 0, options: level < 2 ? 2 : level < 5 ? 3 : 4, near: level >= 3, reverse: level >= 4 };
}

const randInt = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

/** La mayoría de las veces se pregunta por las cantidades nuevas del nivel. */
function pickTarget(p: Params): number {
  return Math.random() < 0.6 ? randInt(p.prev + 1, p.max) : randInt(1, p.max);
}

function distractors(n: number, p: Params): number[] {
  const cands: number[] = [];
  if (p.near) {
    cands.push(n - 1, n + 1, n - 2, n + 2);
    if (n > 20) cands.push(n - 10, n + 10);
    if (n > 11 && n < 100 && n % 10 !== 0) cands.push(Number(String(n).split('').reverse().join('')));
  } else {
    for (let d = 2; d <= Math.max(3, Math.ceil(p.max / 2)); d++) cands.push(n - d, n + d);
  }
  const valid = shuffle([...new Set(cands)].filter((v) => v >= 1 && v <= p.max + 2 && v !== n));
  for (let v = 1; valid.length < p.options - 1; v++) if (v !== n && !valid.includes(v)) valid.push(v);
  return valid.slice(0, p.options - 1);
}

function frame(parent: HTMLElement, filled: number, dots: HTMLElement[], emoji?: string) {
  const f = el('div', 'frame', parent);
  for (let i = 0; i < 10; i++) {
    const on = i < filled;
    const c = el('i', on ? (emoji ? 'dot thing emoji' : 'dot') : 'hole', f, on ? emoji : undefined);
    if (on) dots.push(c);
  }
}

/**
 * Dibuja n cosas: un montón en filas cortas hasta 10, marcos de diez hasta 20 y, a partir
 * de ahí, puntos en bloques de cien formados por diez marcos. Devuelve las cosas.
 * `top` es la cantidad mayor de la pregunta: todas las opciones se dibujan con
 * el mismo formato y tamaño, para que la pista sea la cantidad y no el dibujo.
 */
function renderDots(box: HTMLElement, n: number, top: number, emoji: string): HTMLElement[] {
  const dots: HTMLElement[] = [];
  if (top <= 10) {
    // Filas de hasta tres (o de cinco si hay muchas), para que se puedan contar con la vista.
    const perRow = top <= 6 ? 3 : 5;
    const wrap = el('div', `bunch ${top <= 6 ? 'big' : ''}`, box);
    for (let left = n; left > 0; left -= perRow) {
      const row = el('div', 'brow', wrap);
      for (let i = 0; i < Math.min(perRow, left); i++) dots.push(el('i', 'dot thing emoji', row, emoji));
    }
  } else if (top <= 20) {
    const wrap = el('div', 'frames', box);
    for (let left = n; left > 0; left -= 10) frame(wrap, Math.min(10, left), dots, emoji);
  } else {
    const wrap = el('div', `hundreds ${top > 100 ? 'h2' : 'h1'}`, box);
    for (let left = n; left > 0; left -= 100) {
      const hundred = el('div', 'hundred', wrap);
      for (let part = Math.min(100, left); part > 0; part -= 10) frame(hundred, Math.min(10, part), dots);
    }
  }
  return dots;
}

export const countGame: GameFactory = ({ root, lang, done, progress }) => {
  const s = new Scope();
  root.classList.add('farm');
  const layer = el('div', 'layer', root);

  let count = 0;
  let finished = false;
  let trial = 0; // cambia en cada pregunta: lo pendiente de la anterior se descarta
  let last = 0;
  let thing = THINGS[0];
  progress(0, GOAL);

  function next() {
    if (finished) return;
    const my = ++trial;
    layer.replaceChildren();
    const p = params(levelOf('count', lang));
    // De vez en cuando vuelve una cantidad que le ha costado.
    const weak = weakItems('count', lang).map(Number).filter((w) => w <= p.max && w !== last);
    let n = weak.length && Math.random() < 0.3 ? pick(weak) : pickTarget(p);
    while (n === last) n = pickTarget(p);
    last = n;
    // Cada pregunta, una cosa distinta; la primera, globos.
    if (my > 1) thing = pick(THINGS.filter((t) => t !== thing));
    const values = shuffle([n, ...distractors(n, p)]);
    const reverse = p.reverse && Math.random() < 0.4;
    const four = values.length === 4;
    const xs = four
      ? reverse ? [260, 620, 980, 1340] : [215, 605, 995, 1385]
      : values.length === 2 ? (reverse ? [560, 1040] : [500, 1100]) : reverse ? [400, 800, 1200] : [290, 800, 1310];
    const cardY = reverse ? 725 : 630;
    const top = Math.max(...values);
    let firstTry = true;
    let solved = false;
    let explaining = false;

    // Lo que pide Bip: el número (y hay que encontrar el grupo) o el grupo (y hay que encontrar el número).
    let askDots: HTMLElement[] = [];
    if (reverse) {
      makeBip(layer, 260, 330, 400);
      const set = el('div', 'ccard ask', layer);
      set.style.left = '800px';
      set.style.top = '350px';
      askDots = renderDots(set, n, n, thing.emoji);
    } else {
      makeBip(layer, 230, 600, 310);
      el('div', 'cask', layer, String(n));
      el('div', 'cwhat emoji', layer, thing.emoji);
    }

    const cards = values.map((v, i) => {
      const c = el('div', `${reverse ? 'ccard num' : 'ccard'}${four ? ' s4' : ''}`, layer);
      c.style.left = `${xs[i]}px`;
      c.style.top = `${cardY}px`;
      if (reverse) c.textContent = String(v);
      else renderDots(c, v, top, thing.emoji);
      popIn(c);
      c.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        choose(i);
      });
      return c;
    });

    const question = reverse ? howMany(lang, thing) : whereAre(lang, n, thing);
    void say(question, lang);
    const repeat = () =>
      s.timeout(() => {
        if (my !== trial || solved) return;
        if (!explaining) void say(question, lang);
        repeat();
      }, 10000);
    repeat();

    // Tras un fallo: se señala la respuesta, se dice cuántos hay y, si son pocos, se cuentan uno a uno.
    async function explain() {
      const card = cards[values.indexOf(n)];
      card.classList.add('glow');
      if (explaining) return;
      explaining = true;
      await say(hereAre(lang, n), lang);
      const dots = reverse ? askDots : [...card.querySelectorAll<HTMLElement>('.dot')];
      for (let i = 0; n <= 10 && i < dots.length; i++) {
        if (my !== trial || solved || !s.alive) break;
        dots[i].classList.add('lit');
        sfx.pop();
        await Promise.all([say(String(i + 1), lang), wait(500)]); // sin voz, el recuento va igual de despacio
      }
      explaining = false;
    }

    function choose(i: number) {
      if (my !== trial || solved || finished || cards[i].classList.contains('dim')) return;
      if (values[i] !== n) {
        if (firstTry) {
          firstTry = false;
          report('count', lang, false, n);
        }
        sfx.tick();
        cards[i].classList.add('dim');
        cards[i].animate([{ translate: '-50% -50%' }, { translate: '-54% -50%' }, { translate: '-46% -50%' }, { translate: '-50% -50%' }], {
          duration: 350,
        });
        void explain();
        return;
      }
      solved = true;
      if (firstTry) report('count', lang, true, n);
      sfx.chime(count);
      burst(layer, xs[i], cardY, 16, 240);
      void say(yes(lang, n), lang);
      cards.forEach((c, j) => j !== i && c.classList.add('dim'));
      cards[i].classList.add('glow');
      cards[i].animate([{ scale: 1 }, { scale: 1.1 }, { scale: 1 }], { duration: 500 });
      count++;
      progress(count, GOAL);
      if (count >= GOAL) {
        finished = true;
        s.timeout(done, 1700);
      } else {
        s.timeout(next, 1900);
      }
    }
  }

  // Un clic fuera de las tarjetas también responde.
  s.on<PointerEvent>(root, 'pointerdown', (e) => {
    const p = stagePoint(e);
    burst(layer, p.x, p.y, 5, 80);
    sfx.tick();
  });

  s.timeout(next, 500);
  return { stop: () => s.dispose() };
};
