// Toca: animales y cosas de la granja, enormes, que suben al remolque de Bip.
// Nivel 0: clic en cualquiera y la voz dice su nombre.
// Nivel 1: Bip pide uno entre dos. Nivel 2: entre tres.
// Nivel 3: además de reconocerlo, hay que arrastrarlo hasta el remolque.
// Nivel 4: se suman los animales salvajes. Nivel 5: entre cuatro, y se suelta en el sitio marcado.

import { ANIMALS, DRAG_IT, FARM_THINGS, nameIt, whereIs, WILD_ANIMALS, type Animal } from '../content';
import { sfx } from '../core/audio';
import { makeBip } from '../core/bip';
import { burst, el, pick, popIn, Scope, shuffle, stagePoint } from '../core/fx';
import { explore, levelOf, report } from '../core/levels';
import { knownAnimals, recordFind, recordTap, stats } from '../core/store';
import { canAsk, say } from '../core/voice';
import type { GameFactory, Lang } from '../types';

const GOAL = 5;
const POOL = 6; // animales distintos por sesión: pocos, para que se repitan
const SLOT_Y = 430;
const SEAT_Y = 722;
const seatX = (i: number) => 120 + i * 75;

interface Slot {
  animal: Animal;
  node: HTMLElement;
  busy: boolean;
}

/** Nivel desde el que hay que arrastrar hasta el remolque, y desde el que hay un sitio concreto. */
export const TAP_DRAG_FROM = 3;
const TAP_SEAT_FROM = 5;

/**
 * Animales de la sesión: como mucho tres que aún no reconoce en este idioma
 * (primero los que ya ha empezado a ver) y, para repasar, otros que ya sabe.
 */
function sessionAnimals(lang: Lang, all: Animal[]): Animal[] {
  const known = new Set(knownAnimals(lang));
  const tries = (a: Animal) => (stats.find[lang][a.emoji] ?? [0, 0]).reduce((x, y) => x + y, 0);
  const unknown = shuffle(all.filter((a) => !known.has(a.emoji))).sort((a, b) => tries(b) - tries(a));
  const review = shuffle(all.filter((a) => known.has(a.emoji)));
  const pool = [...unknown.slice(0, 3), ...review.slice(0, POOL - 3)];
  for (const a of [...unknown.slice(3), ...review.slice(POOL - 3)]) {
    if (pool.length >= POOL) break;
    pool.push(a);
  }
  return shuffle(pool);
}

export const tapGame: GameFactory = ({ root, lang, done, progress }) => {
  const s = new Scope();
  root.classList.add('farm');
  el('div', 'decor sun emoji', root, '☀️');
  el('div', 'trailer', root);
  const seats = el('div', 'layer', root);
  makeBip(root, 280, 700, 775);
  const layer = el('div', 'layer', root);

  // Sin voz en este idioma no se puede pedir un animal: se queda en tocar libremente.
  const hasVoice = canAsk(lang);
  const level = () => (hasVoice ? levelOf('tap', lang) : 0);
  const start = level();
  const slotX = start === 1 ? [530, 1070] : start >= TAP_SEAT_FROM ? [245, 615, 985, 1355] : [400, 800, 1200];
  const queue = sessionAnimals(lang, [...ANIMALS, ...FARM_THINGS, ...(start >= 4 ? WILD_ANIMALS : [])]);
  const byDrag = start >= TAP_DRAG_FROM;
  const toSeat = start >= TAP_SEAT_FROM;
  // Dónde hay que soltar: el remolque entero o, en el nivel más alto, el sitio que toca.
  const mark = el('div', toSeat ? 'dropmark seat' : 'dropmark', root);
  /** El que ya ha reconocido y falta llevar al remolque. */
  let pending: { i: number; slot: Slot } | null = null;
  let dragging = false;
  let qi = 0;
  const slots: (Slot | null)[] = slotX.map(() => null);
  let count = 0;
  let finished = false;
  let target = -1; // casilla del animal pedido, o -1 si no se ha pedido ninguno
  let firstTry = true;
  let askId = 0;
  let lastTap = performance.now();
  progress(0, GOAL);

  function fill(i: number) {
    let animal: Animal;
    do animal = queue[qi++ % queue.length];
    while (slots.some((sl) => sl?.animal === animal));
    const node = el('div', slotX.length > 3 ? 'critter small' : 'critter', layer);
    node.style.left = `${slotX[i]}px`;
    node.style.top = `${SLOT_Y}px`;
    el('span', 'emoji', node, animal.emoji);
    popIn(node);
    sfx.pop();
    const slot: Slot = { animal, node, busy: false };
    slots[i] = slot;
    node.addEventListener('pointerenter', () => !slot.busy && sfx.tick());
    node.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      tap(i);
    });
  }

  function wiggle(node: HTMLElement) {
    node.animate([{ rotate: '0deg' }, { rotate: '-10deg' }, { rotate: '10deg' }, { rotate: '-6deg' }, { rotate: '0deg' }], {
      duration: 600,
    });
  }

  /** Pide un animal. Con `help`, el animal pedido se ilumina para que acierte. */
  function ask(help = false) {
    if (finished) return;
    if (level() === 0) {
      // Ha bajado a juego libre: ya no se pide ninguno.
      target = -1;
      return;
    }
    const free = slots.map((sl, i) => (sl && !sl.busy ? i : -1)).filter((i) => i >= 0);
    if (free.length < 2) return;
    if (!free.includes(target)) {
      target = pick(free);
      firstTry = true;
    }
    const my = ++askId;
    const sl = slots[target]!;
    if (help) sl.node.classList.add('glow');
    void say(whereIs(lang, sl.animal), lang);
    // Si tarda, el animal pedido se mueve y se repite la pregunta.
    s.timeout(() => {
      if (my !== askId || finished) return;
      wiggle(sl.node);
      s.timeout(() => my === askId && ask(help), 2500);
    }, 6000);
  }

  function tap(i: number) {
    const slot = slots[i];
    if (!slot || slot.busy || finished) return;
    lastTap = performance.now();
    recordTap();

    if (pending) {
      // Ya está reconocido: solo queda agarrarlo y llevarlo. Los demás saludan.
      if (pending.slot === slot) grab();
      else wiggle(slot.node);
      return;
    }

    if (target < 0 && level() > 0) {
      // Bip aún no ha dicho a quién llama: el animal saluda, pero no sube.
      wiggle(slot.node);
      sfx.tick();
      return;
    }

    if (target >= 0 && i !== target) {
      // No es el que se pedía: se nombra el que ha tocado y se señala el correcto.
      askId++;
      if (firstTry) {
        firstTry = false;
        recordFind(lang, slots[target]!.animal.emoji, false);
        report('tap', lang, false, slots[target]!.animal.emoji);
      }
      sfx.tick();
      slot.node.animate([{ translate: '-50% -50%' }, { translate: '-56% -50%' }, { translate: '-44% -50%' }, { translate: '-50% -50%' }], {
        duration: 350,
      });
      void say(nameIt(lang, slot.animal), lang);
      s.timeout(() => ask(true), 1700);
      return;
    }

    if (target >= 0 && firstTry) {
      recordFind(lang, slot.animal.emoji, true);
      report('tap', lang, true, slot.animal.emoji);
    } else if (target < 0 && hasVoice && level() === 0) {
      // Juego libre: una sesión completa basta para pasar a que Bip pida animales.
      explore('tap', lang, GOAL);
    }
    slot.node.classList.remove('glow');
    target = -1;
    askId++;
    if (byDrag) {
      pending = { i, slot };
      if (toSeat) {
        mark.style.left = `${seatX(count)}px`;
        mark.style.top = `${SEAT_Y}px`;
      }
      mark.classList.add('show');
      sfx.pop();
      // La primera vez se explica qué hay que hacer.
      void say(count === 0 ? `${nameIt(lang, slot.animal)} ${DRAG_IT[lang]}` : nameIt(lang, slot.animal), lang);
      grab();
      return;
    }
    slot.busy = true;
    sfx.boing();
    burst(layer, slotX[i], SLOT_Y, 14, 230);
    slot.node.animate([{ scale: 1 }, { scale: 1.3, rotate: '-8deg' }, { scale: 1.3, rotate: '8deg' }, { scale: 1 }], { duration: 600 });
    void say(nameIt(lang, slot.animal), lang);
    s.timeout(() => board(i, slot), 1100);
  }

  function grab() {
    if (!pending) return;
    dragging = true;
    pending.slot.node.classList.add('drag');
  }

  s.on<PointerEvent>(window, 'pointermove', (e) => {
    if (!dragging || !pending) return;
    const p = stagePoint(e);
    pending.slot.node.style.left = `${p.x}px`;
    pending.slot.node.style.top = `${p.y}px`;
  });
  s.on<PointerEvent>(window, 'pointerup', (e) => {
    if (!dragging || !pending) return;
    dragging = false;
    const { i, slot } = pending;
    slot.node.classList.remove('drag');
    const p = stagePoint(e);
    const ok = toSeat ? Math.hypot(p.x - seatX(count), p.y - SEAT_Y) < 120 : p.x < 620 && p.y > 590;
    if (!ok) {
      // Fuera del remolque: vuelve a su sitio y la marca avisa de dónde va.
      slot.node.style.left = `${slotX[i]}px`;
      slot.node.style.top = `${SLOT_Y}px`;
      sfx.tick();
      mark.animate([{ scale: 1 }, { scale: 1.25 }, { scale: 1 }], { duration: 500 });
      return;
    }
    pending = null;
    slot.busy = true;
    mark.classList.remove('show');
    sfx.boing();
    burst(layer, p.x, p.y, 14, 200);
    seated(i, slot);
  });

  function board(i: number, slot: Slot) {
    const seat = count;
    const dx = seatX(seat) - slotX[i];
    const dy = SEAT_Y - SLOT_Y;
    const anim = slot.node.animate(
      [
        { translate: '-50% -50%', scale: 1 },
        { translate: `calc(-50% + ${dx / 2}px) calc(-50% + ${dy / 2 - 160}px)`, scale: 0.7 },
        { translate: `calc(-50% + ${dx}px) calc(-50% + ${dy}px)`, scale: 0.34 },
      ],
      { duration: 700, easing: 'ease-in', fill: 'forwards' },
    );
    anim.onfinish = () => s.alive && seated(i, slot);
  }

  /** El animal o la cosa ya está en el remolque. */
  function seated(i: number, slot: Slot) {
    const seat = count;
    {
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
        s.timeout(ask, 600);
      }, 500);
    };
  }

  // Un clic fuera de los animales también responde, para animar a seguir probando.
  s.on<PointerEvent>(root, 'pointerdown', (e) => {
    const p = stagePoint(e);
    burst(layer, p.x, p.y, 6, 90);
    sfx.tick();
  });

  // En juego libre, si pasa un rato sin tocar nada, un animal llama la atención.
  s.interval(() => {
    if (target >= 0 || finished || performance.now() - lastTap < 8000) return;
    if (pending) return wiggle(pending.slot.node);
    const free = slots.filter((sl): sl is Slot => !!sl && !sl.busy);
    if (free.length) wiggle(pick(free).node);
  }, 4000);

  slotX.forEach((_, i) => s.timeout(() => fill(i), 300 + i * 300));
  s.timeout(ask, 300 + slotX.length * 300 + 900);

  return { stop: () => s.dispose() };
};
