// Teclado mágico: cualquier tecla hace algo bonito. Las letras traen un dibujo
// que empieza por ellas y los números traen esa cantidad de coches, contados en voz alta.

import { letterName, letterWord } from '../content';
import { sfx } from '../core/audio';
import { makeBip } from '../core/bip';
import { burst, el, fadeOut, pick, popIn, rand, Scope, stagePoint } from '../core/fx';
import { say } from '../core/voice';
import type { GameFactory } from '../types';

const GOAL = 12;
const LETTER_COLORS = ['#E8590C', '#1971C2', '#2F9E44', '#C2255C', '#7048E8', '#D9480F'];

export const keysGame: GameFactory = ({ root, lang, done, progress }) => {
  const s = new Scope();
  root.classList.add('garage');
  el('div', 'door', root);
  const bip = makeBip(root, 460, 800, 715);
  bip.classList.add('asleep');
  const zzz = el('div', 'zzz emoji', root, '💤');
  const layer = el('div', 'layer', root);

  let count = 0;
  let finished = false;
  let seq = 0; // cambia con cada tecla: cancela la cuenta en curso
  let voiceTimer = 0;
  let shown: HTMLElement | null = null;
  progress(0, GOAL);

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

  async function showNumber(n: number) {
    const my = seq;
    clearTimeout(voiceTimer);
    const group = el('div', 'num-group', layer);
    const numeral = el('div', 'big-letter', group, String(n));
    numeral.style.color = '#1971C2';
    const row = el('div', 'count-row emoji', group);
    popIn(numeral);
    sfx.chime(n);
    show(group);
    if (n === 0) {
      await say('0', lang);
    } else {
      for (let i = 1; i <= n; i++) {
        if (my !== seq || !s.alive) break;
        popIn(el('span', '', row, '🚗'), 250);
        sfx.pop();
        await say(String(i), lang);
      }
    }
    s.timeout(() => fadeOut(group), my === seq ? 2500 : 300);
  }

  function firework(x = rand(250, 1350), y = rand(280, 520)) {
    burst(layer, x, y, 22, 260);
    sfx.boom();
  }

  function step() {
    count++;
    progress(count, GOAL);
    zzz.style.opacity = String(1 - count / GOAL);
    bip.animate([{ translate: '-50% -50%' }, { translate: '-50% calc(-50% - 26px)' }, { translate: '-50% -50%' }], {
      duration: 240,
    });
    if (count < GOAL) return;
    finished = true;
    zzz.remove();
    bip.classList.remove('asleep');
    s.timeout(() => sfx.honk(), 500);
    s.timeout(done, 2000);
  }

  s.on<KeyboardEvent>(window, 'keydown', (e) => {
    if (e.repeat || finished) return;
    seq++;
    const k = e.key;
    if (/^\d$/.test(k)) void showNumber(Number(k));
    else if (k.length === 1 && /\p{L}/u.test(k)) showLetter(k.toLocaleUpperCase('es'));
    else firework();
    step();
  });

  // El ratón no despierta a Bip, pero tampoco se queda mudo.
  s.on<PointerEvent>(root, 'pointerdown', (e) => {
    const p = stagePoint(e);
    firework(p.x, p.y);
  });

  return { stop: () => s.dispose() };
};
