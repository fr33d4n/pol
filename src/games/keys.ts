// Teclado mágico. Las letras traen un dibujo que empieza por ellas y los números
// traen esa cantidad de coches, contados en voz alta.
// Nivel 0: cualquier tecla vale, para descubrir que el teclado hace cosas.
// Niveles 1-4: Bip pide una tecla concreta: vocales; las diez primeras letras;
// todo el abecedario; letras y números. El dibujo del teclado que indica dónde
// está la tecla aparece cada vez más tarde.

import { FIRST_LETTERS, letterName, letterWord, pressIt } from '../content';
import { sfx } from '../core/audio';
import { makeBip } from '../core/bip';
import { burst, el, fadeOut, pick, popIn, rand, Scope, stagePoint } from '../core/fx';
import { explore, levelOf, report, weakItems } from '../core/levels';
import { say } from '../core/voice';
import type { GameFactory } from '../types';

const FREE_GOAL = 10;
const ASK_GOAL = 5;
const LETTER_COLORS = ['#E8590C', '#1971C2', '#2F9E44', '#C2255C', '#7048E8', '#D9480F'];
const VOWELS = ['A', 'E', 'I', 'O', 'U'];
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const DIGITS = '0123456789'.split('');
const POOLS = [[], VOWELS, FIRST_LETTERS, ALPHABET, [...ALPHABET, ...DIGITS]];
/** Milisegundos hasta que aparece el dibujo del teclado en cada nivel (antes si falla). */
const MAP_DELAY = [0, 0, 0, 5000, 9000];
/** Filas del teclado español, para el dibujo que señala la tecla. */
const ROWS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM'];

export const keysGame: GameFactory = ({ root, lang, done, progress }) => {
  const s = new Scope();
  root.classList.add('garage');
  el('div', 'door', root);
  const bip = makeBip(root, 460, 800, 715);
  bip.classList.add('asleep');
  const zzz = el('div', 'zzz emoji', root, '💤');
  const layer = el('div', 'layer', root);
  const prompt = el('div', 'kprompt', root);
  const kmap = el('div', 'kmap', root);
  ROWS.forEach((keys, r) => {
    const row = el('div', 'row', kmap);
    row.style.marginLeft = `${[0, 22, 33, 55][r]}px`;
    for (const k of keys) el('i', '', row, k).dataset.k = k;
  });

  const level = () => levelOf('keys', lang);
  const goal = level() === 0 ? FREE_GOAL : ASK_GOAL;
  let count = 0;
  let finished = false;
  let seq = 0; // cambia con cada tecla: cancela la cuenta en curso
  let voiceTimer = 0;
  let shown: HTMLElement | null = null;
  let target: string | null = null;
  let firstTry = true;
  let askId = 0;
  progress(0, goal);

  // Solo se ve lo último que ha pulsado, grande y en el centro.
  function show(node: HTMLElement) {
    if (shown) fadeOut(shown, 200);
    shown = node;
  }

  // Si aporrea el teclado, solo se dice la última tecla.
  function speakSoon(text: string) {
    clearTimeout(voiceTimer);
    voiceTimer = s.timeout(() => void say(text, lang), 120);
  }

  function showLetter(ch: string) {
    const group = el('div', 'key-item', layer);
    show(group);
    const letter = el('div', 'big-letter', group, ch);
    letter.style.color = pick(LETTER_COLORS);
    const word = letterWord(lang, ch);
    if (word) el('div', 'emoji key-emoji', group, word[0]);
    popIn(group);
    sfx.chime(ch.charCodeAt(0));
    speakSoon(word ? `${letterName(lang, ch)}. ${word[1]}.` : `${letterName(lang, ch)}.`);
    s.timeout(() => fadeOut(group), 4500);
  }

  // Primero se dice cuántos son y luego, si `counted`, se cuentan uno a uno.
  async function showNumber(n: number, counted: boolean) {
    const my = seq;
    clearTimeout(voiceTimer);
    const group = el('div', 'num-group', layer);
    const numeral = el('div', 'big-letter', group, String(n));
    numeral.style.color = '#1971C2';
    const row = el('div', 'count-row emoji', group);
    popIn(numeral);
    sfx.chime(n);
    show(group);
    await say(String(n), lang);
    for (let i = 1; counted && i <= n; i++) {
      if (my !== seq || !s.alive) break;
      popIn(el('span', '', row, '🚗'), 250);
      sfx.pop();
      await say(String(i), lang);
    }
    s.timeout(() => fadeOut(group), my === seq ? 2500 : 300);
  }

  const showKey = (ch: string, counted = true) => (/\d/.test(ch) ? void showNumber(Number(ch), counted) : showLetter(ch));

  function firework(x = rand(250, 1350), y = rand(280, 520)) {
    burst(layer, x, y, 14, 220);
    sfx.boom();
  }

  function step() {
    count++;
    progress(count, goal);
    zzz.style.opacity = String(1 - count / goal);
    bip.animate([{ translate: '-50% -50%' }, { translate: '-50% calc(-50% - 26px)' }, { translate: '-50% -50%' }], {
      duration: 240,
    });
    if (count < goal) return;
    finished = true;
    clearTarget();
    zzz.remove();
    bip.classList.remove('asleep');
    s.timeout(() => sfx.honk(), 500);
    s.timeout(done, 2000);
  }

  function showMap() {
    kmap.classList.add('show');
    kmap.querySelectorAll<HTMLElement>('i').forEach((k) => k.classList.toggle('hot', k.dataset.k === target));
  }

  function clearTarget() {
    askId++;
    target = null;
    prompt.classList.remove('show');
    kmap.classList.remove('show');
  }

  function ask() {
    const lv = level();
    if (finished || lv === 0) return;
    const my = ++askId;
    const previous = prompt.textContent;
    // De vez en cuando vuelve una tecla que le ha costado.
    const weak = weakItems('keys', lang).filter((w) => POOLS[lv].includes(w) && w !== previous);
    let t = weak.length && Math.random() < 0.3 ? pick(weak) : pick(POOLS[lv]);
    while (t === previous) t = pick(POOLS[lv]);
    target = t;
    firstTry = true;
    prompt.textContent = t;
    prompt.classList.add('show');
    kmap.classList.remove('show');
    void say(pressIt(lang, t), lang);
    s.timeout(() => my === askId && showMap(), MAP_DELAY[lv]);
    const repeat = () =>
      s.timeout(() => {
        if (my !== askId) return;
        void say(pressIt(lang, t), lang);
        repeat();
      }, 10000);
    repeat();
  }

  s.on<KeyboardEvent>(window, 'keydown', (e) => {
    if (e.repeat || finished || e.ctrlKey) return;
    seq++;
    const k = e.key;
    const ch = /^\d$/.test(k) ? k : k.length === 1 && /\p{L}/u.test(k) ? k.toLocaleUpperCase('es') : null;

    if (level() === 0) {
      // Juego libre: todo vale y todo despierta un poco a Bip.
      if (ch) showKey(ch);
      else firework();
      explore('keys', lang, FREE_GOAL);
      step();
      return;
    }
    if (!ch) return firework();
    // Los coches solo se cuentan cuando el número pulsado es el que se pedía.
    showKey(ch, ch === target);
    if (!target) return;
    if (ch === target) {
      if (firstTry) report('keys', lang, true, ch);
      clearTarget();
      step();
      if (!finished) s.timeout(ask, /\d/.test(ch) ? 2000 + Number(ch) * 900 : 2600);
      return;
    }
    // No era esa: la tecla pulsada se muestra igualmente, aparece el dibujo del teclado y se repite la petición.
    if (firstTry) {
      firstTry = false;
      report('keys', lang, false, target);
      if (level() === 0) return clearTarget();
    }
    showMap();
    const my = askId;
    const t = target;
    s.timeout(() => my === askId && void say(pressIt(lang, t), lang), 1900);
  });

  // El ratón no despierta a Bip, pero tampoco se queda mudo.
  s.on<PointerEvent>(root, 'pointerdown', (e) => {
    const p = stagePoint(e);
    firework(p.x, p.y);
  });

  if (level() > 0) s.timeout(ask, 800);

  return { stop: () => s.dispose() };
};
