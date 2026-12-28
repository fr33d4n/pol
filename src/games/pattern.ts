// Guirnalda: los colores se repiten siguiendo una regla y falta uno.
// Nivel 0: dos colores alternos (AB), el hueco al final y dos opciones.
// Desde el nivel 1 hay tres opciones y cada regla nueva sale primero con el hueco al final
// y, un nivel después, con el hueco en medio (marcado con * en la tabla).

import { COLOURS, WHICH_COLOUR, yesWord, type Colour } from '../content';
import { sfx } from '../core/audio';
import { makeBip } from '../core/bip';
import { burst, el, pick, popIn, Scope, shuffle, stagePoint, wait } from '../core/fx';
import { levelOf, report } from '../core/levels';
import { say } from '../core/voice';
import type { GameFactory } from '../types';

const GOAL = 5;

/** Reglas posibles en cada nivel: cada letra es un color. */
const UNITS = [
  ['AB'],
  ['AB*', 'AAB', 'ABB'],
  ['ABC', 'AAB*', 'ABB*'],
  ['ABC*', 'AABB', 'ABCC'],
  ['AABB*', 'ABCC*', 'AABC*', 'ABC*'],
  ['ABAC*', 'ABCB*', 'AABC*', 'ABCC*', 'ABCD'],
];

const randInt = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

export const patternGame: GameFactory = ({ root, lang, done, progress }) => {
  const s = new Scope();
  root.classList.add('farm');
  el('div', 'string', root);
  makeBip(root, 240, 210, 760);
  const layer = el('div', 'layer', root);

  let count = 0;
  let finished = false;
  let trial = 0;
  let lastUnit = '';
  progress(0, GOAL);

  function next() {
    if (finished) return;
    const my = ++trial;
    layer.replaceChildren();
    const lv = levelOf('pattern', lang);
    const units = UNITS[Math.min(lv, UNITS.length - 1)];
    let rule = pick(units);
    while (units.length > 1 && rule === lastUnit) rule = pick(units);
    lastUnit = rule;
    const middle = rule.endsWith('*');
    const unit = rule.replace('*', '');
    const u = unit.length;
    const used = shuffle(COLOURS).slice(0, new Set(unit).size);
    const total = middle ? Math.min(9, Math.max(7, 3 * u)) : randInt(Math.max(5, 2 * u + 1), Math.min(9, Math.max(7, 3 * u)));
    const gap = middle ? randInt(u, total - 2) : total - 1;
    const seq: Colour[] = Array.from({ length: total }, (_, i) => used[unit.charCodeAt(i % u) - 65]);
    const answer = seq[gap];
    const wanted = lv < 1 ? 2 : 3;
    const options = shuffle([...used, ...shuffle(COLOURS.filter((c) => !used.includes(c)))].slice(0, Math.max(wanted, used.length)));
    const xs = options.length === 2 ? [620, 980] : [480, 800, 1120];
    let firstTry = true;
    let solved = false;
    let explaining = false;

    const flags = seq.map((c, i) => {
      const f = el('div', i === gap ? 'flag gap' : 'flag emoji', layer, i === gap ? '?' : c.emoji);
      f.style.left = `${800 + (i - (total - 1) / 2) * 150}px`;
      popIn(f, 250 + i * 40);
      return f;
    });

    const buttons = options.map((c, i) => {
      const b = el('div', 'popt emoji', layer, c.emoji);
      b.style.left = `${xs[i]}px`;
      popIn(b);
      b.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        choose(i);
      });
      return b;
    });

    void say(WHICH_COLOUR[lang], lang);
    const repeat = () =>
      s.timeout(() => {
        if (my !== trial || solved) return;
        if (!explaining) void say(WHICH_COLOUR[lang], lang);
        repeat();
      }, 10000);
    repeat();

    // Tras un fallo: se lee la guirnalda en voz alta, color a color, y se ilumina la respuesta.
    async function explain() {
      if (explaining) return;
      explaining = true;
      await wait(700);
      for (let i = 0; i < total; i++) {
        if (my !== trial || solved || !s.alive) break;
        flags[i].animate([{ scale: 1 }, { scale: 1.3 }, { scale: 1 }], { duration: 500 });
        if (i === gap) {
          await wait(900);
          continue;
        }
        await Promise.all([say(seq[i][lang], lang), wait(550)]);
      }
      if (my === trial && !solved) buttons[options.indexOf(answer)].classList.add('glow');
      explaining = false;
    }

    function choose(i: number) {
      const b = buttons[i];
      if (my !== trial || solved || finished || b.classList.contains('dim')) return;
      if (options[i] !== answer) {
        if (firstTry) {
          firstTry = false;
          report('pattern', lang, false, rule);
        }
        sfx.tick();
        b.classList.add('dim');
        b.animate([{ translate: '-50% -50%' }, { translate: '-56% -50%' }, { translate: '-44% -50%' }, { translate: '-50% -50%' }], { duration: 350 });
        void explain();
        return;
      }
      solved = true;
      if (firstTry) report('pattern', lang, true, rule);
      sfx.chime(count);
      const f = flags[gap];
      f.className = 'flag emoji';
      f.textContent = answer.emoji;
      popIn(f);
      burst(layer, parseFloat(f.style.left), 385, 16, 220);
      buttons.forEach((x) => x !== b && x.classList.add('dim'));
      void say(yesWord(lang, answer[lang]), lang);
      count++;
      progress(count, GOAL);
      if (count >= GOAL) {
        finished = true;
        s.timeout(done, 1800);
      } else {
        s.timeout(next, 2200);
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
