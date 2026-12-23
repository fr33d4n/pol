// Toca: animales enormes; al hacer clic en uno, la voz dice su nombre y sube al remolque.
// Cuando el niño ya domina el clic (FIND_AFTER toques acumulados), Bip pide un animal concreto.

import { ANIMALS, nameIt, whereIs, type Animal } from '../content';
import { sfx } from '../core/audio';
import { makeBip } from '../core/bip';
import { burst, el, pick, popIn, Scope, shuffle, stagePoint } from '../core/fx';
import { FIND_AFTER, recordFind, recordTap, stats } from '../core/store';
import { say } from '../core/voice';
import type { GameFactory } from '../types';

const GOAL = 6;
const SLOT_X = [400, 800, 1200];
const SLOT_Y = 430;
const SEAT_Y = 722;
const seatX = (i: number) => 120 + i * 75;

interface Slot {
  animal: Animal;
  node: HTMLElement;
  busy: boolean;
}

export const tapGame: GameFactory = ({ root, lang, intro, done, progress }) => {
  const s = new Scope();
  root.classList.add('farm');
  el('div', 'decor sun emoji', root, '☀️');
  el('div', 'decor tree-a emoji', root, '🌳');
  el('div', 'decor tree-b emoji', root, '🌳');
  el('div', 'trailer', root);
  const seats = el('div', 'layer', root);
  makeBip(root, 280, 700, 775);
  const layer = el('div', 'layer', root);

  const findMode = stats.taps >= FIND_AFTER;
  const queue = shuffle(ANIMALS);
  let qi = 0;
  const slots: (Slot | null)[] = [null, null, null];
  let count = 0;
  let finished = false;
  let target = -1; // casilla del animal pedido en findMode
  let askId = 0;
  let lastTap = performance.now();
  progress(0, GOAL);

  function fill(i: number) {
    const animal = queue[qi++ % queue.length];
    const node = el('div', 'critter', layer);
    node.style.left = `${SLOT_X[i]}px`;
    node.style.top = `${SLOT_Y}px`;
    el('span', 'emoji', node, animal.emoji);
    popIn(node);
    sfx.pop();
    const slot: Slot = { animal, node, busy: false };
    slots[i] = slot;
    node.addEventListener('pointerenter', () => !slot.busy && sfx.tick());
    node.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      tap(i);
    });
  }

  function wiggle(node: HTMLElement) {
    node.animate([{ rotate: '0deg' }, { rotate: '-10deg' }, { rotate: '10deg' }, { rotate: '-6deg' }, { rotate: '0deg' }], {
      duration: 600,
    });
  }

  function ask() {
    if (finished) return;
    const free = slots.map((sl, i) => (sl && !sl.busy ? i : -1)).filter((i) => i >= 0);
    if (!free.length) return;
    if (!free.includes(target)) target = pick(free);
    const my = ++askId;
    void say(whereIs(lang, slots[target]!.animal), lang);
    // Pista: al rato, el animal pedido se mueve y se repite la pregunta.
    s.timeout(() => {
      if (my !== askId || finished) return;
      const sl = slots[target];
      if (sl) wiggle(sl.node);
      s.timeout(() => my === askId && ask(), 2500);
    }, 6000);
  }

  function tap(i: number) {
    const slot = slots[i];
    if (!slot || slot.busy || finished) return;
    lastTap = performance.now();
    recordTap();

    if (findMode && target >= 0 && i !== target) {
      // No es el que se pedía: se nombra el que ha tocado y se vuelve a preguntar.
      askId++;
      recordFind(lang, slots[target]!.animal.emoji, false);
      sfx.tick();
      slot.node.animate([{ translate: '-50% -50%' }, { translate: '-56% -50%' }, { translate: '-44% -50%' }, { translate: '-50% -50%' }], {
        duration: 350,
      });
      void say(nameIt(lang, slot.animal), lang);
      s.timeout(ask, 1800);
      return;
    }

    if (findMode && i === target) recordFind(lang, slot.animal.emoji, true);
    slot.busy = true;
    target = -1;
    askId++;
    sfx.boing();
    burst(layer, SLOT_X[i], SLOT_Y, 14, 230);
    slot.node.animate([{ scale: 1 }, { scale: 1.3, rotate: '-8deg' }, { scale: 1.3, rotate: '8deg' }, { scale: 1 }], { duration: 600 });
    void say(nameIt(lang, slot.animal), lang);
    s.timeout(() => board(i, slot), 1100);
  }

  function board(i: number, slot: Slot) {
    const seat = count;
    const dx = seatX(seat) - SLOT_X[i];
    const dy = SEAT_Y - SLOT_Y;
    const anim = slot.node.animate(
      [
        { translate: '-50% -50%', scale: 1 },
        { translate: `calc(-50% + ${dx / 2}px) calc(-50% + ${dy / 2 - 160}px)`, scale: 0.7 },
        { translate: `calc(-50% + ${dx}px) calc(-50% + ${dy}px)`, scale: 0.34 },
      ],
      { duration: 700, easing: 'ease-in', fill: 'forwards' },
    );
    anim.onfinish = () => {
      if (!s.alive) return;
      slot.node.remove();
      slots[i] = null;
      const rider = el('div', 'rider emoji', seats, slot.animal.emoji);
      rider.style.left = `${seatX(seat)}px`;
      rider.style.top = `${SEAT_Y}px`;
      sfx.chime(seat);
      count++;
      progress(count, GOAL);
      if (count >= GOAL) {
        finished = true;
        s.timeout(done, 1300);
        return;
      }
      s.timeout(() => {
        fill(i);
        if (findMode) s.timeout(ask, 900);
      }, 500);
    };
  }

  // Un clic fuera de los animales también responde, para animar a seguir probando.
  s.on<PointerEvent>(root, 'pointerdown', (e) => {
    const p = stagePoint(e);
    burst(layer, p.x, p.y, 6, 90);
    sfx.tick();
  });

  // En modo libre, si pasa un rato sin tocar nada, un animal llama la atención.
  s.interval(() => {
    if (findMode || finished || performance.now() - lastTap < 8000) return;
    const free = slots.filter((sl): sl is Slot => !!sl && !sl.busy);
    if (free.length) wiggle(pick(free).node);
  }, 4000);

  SLOT_X.forEach((_, i) => s.timeout(() => fill(i), 300 + i * 300));
  // La primera pregunta espera a que termine la narración (o a que el adulto lea el texto).
  if (findMode) void Promise.all([intro, new Promise((r) => s.timeout(() => r(null), 5000))]).then(() => s.alive && ask());

  return { stop: () => s.dispose() };
};
