// Sílabas: del oído a la lectura, en castellano.
// Nivel 0: ¿qué dibujo empieza por esta vocal? (se oye y se ve la letra).
// Nivel 1: sílabas con M y P. Nivel 2: se suman L, S y T, con tres dibujos.
// Nivel 3: todas las consonantes sencillas y dibujos que empiezan parecido.
// Nivel 4: la sílaba ya no se dice: hay que leerla.
// Nivel 5: se lee una palabra corta entera. Nivel 6: palabras más largas y parecidas.

import { STARTS_LIKE_THIS, startsWith, SYLL_WORDS, WHAT_DOES_IT_SAY, type SyllWord } from '../content';
import { sfx } from '../core/audio';
import { makeBip } from '../core/bip';
import { burst, el, pick, popIn, Scope, shuffle, stagePoint, wait } from '../core/fx';
import { levelOf, report, weakItems } from '../core/levels';
import { say } from '../core/voice';
import type { GameFactory } from '../types';

const GOAL = 5;
const LANG = 'es';
const VOWELS = 'aeiou';

const plain = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const wordOf = (w: SyllWord) => w.syl.join('');
/** Por lo que empieza: la vocal inicial o la primera sílaba (consonante + vocal). */
const keyOf = (w: SyllWord) => {
  const first = plain(w.syl[0]);
  return VOWELS.includes(first[0]) ? first[0] : first.slice(0, 2);
};
const startsWithAny = (letters: string) => (w: SyllWord) => letters.includes(keyOf(w)[0]);
const simple = (w: SyllWord) => w.syl.length === 2 && w.syl.every((x) => x.length <= 2);

type Mode = 'hear' | 'readSyl' | 'readWord';

interface Params {
  mode: Mode;
  pool: SyllWord[];
  options: number;
  /** Los otros dibujos empiezan de forma parecida (misma consonante o misma vocal). */
  near: boolean;
}

function params(level: number): Params {
  const consonant = SYLL_WORDS.filter((w) => !VOWELS.includes(keyOf(w)));
  if (level <= 0) return { mode: 'hear', pool: SYLL_WORDS.filter(startsWithAny(VOWELS)), options: 2, near: false };
  if (level === 1) return { mode: 'hear', pool: SYLL_WORDS.filter(startsWithAny('mp')), options: 2, near: false };
  if (level === 2) return { mode: 'hear', pool: SYLL_WORDS.filter(startsWithAny('mplst')), options: 3, near: false };
  if (level === 3) return { mode: 'hear', pool: consonant, options: 3, near: true };
  if (level === 4) return { mode: 'readSyl', pool: consonant, options: 3, near: true };
  if (level === 5) return { mode: 'readWord', pool: SYLL_WORDS.filter(simple), options: 3, near: false };
  return { mode: 'readWord', pool: SYLL_WORDS, options: 3, near: true };
}

function distractors(target: SyllWord, p: Params): SyllWord[] {
  const key = keyOf(target);
  // Leyendo palabras cualquier otra vale; por sílaba, ninguna otra puede empezar igual.
  const others = SYLL_WORDS.filter((w) => w !== target && (p.mode === 'readWord' || keyOf(w) !== key));
  const alike = (w: SyllWord) => keyOf(w)[0] === key[0] || keyOf(w).slice(-1) === key.slice(-1);
  const wanted = p.mode === 'readWord' ? (p.near ? others.filter((w) => keyOf(w)[0] === key[0]) : others) : p.near ? others.filter(alike) : others.filter((w) => !alike(w));
  const out: SyllWord[] = [];
  for (const w of [...shuffle(wanted), ...shuffle(others)]) {
    if (out.length >= p.options - 1) break;
    // En las tareas por sílaba, dos dibujos no pueden empezar igual entre sí.
    if (!out.includes(w) && (p.mode === 'readWord' || out.every((o) => keyOf(o) !== keyOf(w)))) out.push(w);
  }
  return out;
}

export const syllGame: GameFactory = ({ root, done, progress }) => {
  const s = new Scope();
  root.classList.add('farm');
  makeBip(root, 230, 250, 310);
  const sign = el('div', 'sign', root);
  const layer = el('div', 'layer', root);

  let count = 0;
  let finished = false;
  let trial = 0;
  let last: SyllWord | null = null;
  progress(0, GOAL);

  /** Escribe en el cartel una palabra con las sílabas en dos colores alternos. */
  function showWord(w: SyllWord) {
    sign.replaceChildren();
    sign.classList.toggle('long', wordOf(w).length > 6);
    w.syl.forEach((x, i) => el('span', i % 2 ? 'alt' : '', sign, x.toUpperCase()));
  }

  function next() {
    if (finished) return;
    const my = ++trial;
    layer.replaceChildren();
    const p = params(levelOf('syll', LANG));
    // De vez en cuando vuelve una sílaba o palabra que le ha costado.
    const weak = weakItems('syll', LANG);
    const item = (w: SyllWord) => (p.mode === 'readWord' ? wordOf(w) : keyOf(w).toUpperCase());
    const hard = p.pool.filter((w) => w !== last && weak.includes(item(w)));
    let target = hard.length && Math.random() < 0.3 ? pick(hard) : pick(p.pool);
    while (target === last) target = pick(p.pool);
    last = target;
    const key = keyOf(target);
    const options = shuffle([target, ...distractors(target, p)]);
    const xs = options.length === 2 ? [530, 1070] : [320, 800, 1280];
    let firstTry = true;
    let solved = false;
    let ready = false; // hasta que no se han nombrado los dibujos y se ha hecho la pregunta, no se responde

    if (p.mode === 'readWord') showWord(target);
    else {
      sign.classList.remove('long');
      sign.textContent = key.toUpperCase();
    }
    popIn(sign);

    const cards = options.map((w, i) => {
      const c = el('div', 'pcard emoji', layer, w.emoji);
      c.style.left = `${xs[i]}px`;
      c.style.top = '640px';
      popIn(c);
      c.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        choose(i);
      });
      return c;
    });

    const question = p.mode === 'hear' ? startsWith(key) : p.mode === 'readSyl' ? STARTS_LIKE_THIS : WHAT_DOES_IT_SAY;
    const repeat = () =>
      s.timeout(() => {
        if (my !== trial || solved) return;
        void say(question, LANG);
        repeat();
      }, 10000);

    // Primero se nombra cada dibujo, para que el niño tenga las palabras en el oído; después, la pregunta.
    void (async () => {
      await wait(500);
      for (let i = 0; i < cards.length; i++) {
        if (my !== trial || !s.alive) return;
        cards[i].classList.add('speak');
        await Promise.all([say(`${wordOf(options[i])}.`, LANG), wait(800)]);
        cards[i].classList.remove('speak');
      }
      if (my !== trial || !s.alive) return;
      ready = true;
      void say(question, LANG);
      repeat();
    })();

    function choose(i: number) {
      const c = cards[i];
      if (my !== trial || solved || finished || c.classList.contains('dim')) return;
      if (!ready) {
        sfx.tick();
        c.animate([{ rotate: '0deg' }, { rotate: '-6deg' }, { rotate: '6deg' }, { rotate: '0deg' }], { duration: 350 });
        return;
      }
      if (options[i] !== target) {
        if (firstTry) {
          firstTry = false;
          report('syll', LANG, false, item(target));
        }
        sfx.tick();
        c.classList.add('dim');
        c.animate([{ translate: '-50% -50%' }, { translate: '-55% -50%' }, { translate: '-45% -50%' }, { translate: '-50% -50%' }], { duration: 350 });
        // Se dice lo que ha tocado, se ilumina la respuesta y se repite la pregunta.
        void say(`${wordOf(options[i])}.`, LANG);
        s.timeout(() => {
          if (my !== trial || solved) return;
          cards[options.indexOf(target)].classList.add('glow');
          void say(question, LANG);
        }, 1500);
        return;
      }
      solved = true;
      if (firstTry) report('syll', LANG, true, item(target));
      sfx.chime(count);
      burst(layer, xs[i], 640, 16, 240);
      cards.forEach((x) => x !== c && x.classList.add('dim'));
      c.classList.add('glow');
      // La palabra entera aparece escrita y se dice por sílabas y luego seguida.
      showWord(target);
      void say(`${target.syl.join(', ')}. ${wordOf(target)}.`, LANG);
      count++;
      progress(count, GOAL);
      if (count >= GOAL) {
        finished = true;
        s.timeout(done, 2800);
      } else {
        s.timeout(next, 3200);
      }
    }
  }

  s.on<PointerEvent>(root, 'pointerdown', (e) => {
    const p = stagePoint(e);
    burst(layer, p.x, p.y, 5, 80);
    sfx.tick();
  });

  s.timeout(next, 400);
  return { stop: () => s.dispose() };
};
