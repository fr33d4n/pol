// Conduce: Bip sigue al ratón, sin clic, y atrapa burbujas con letras y números.

import { FIRST_LETTERS, letterName } from '../content';
import { sfx } from '../core/audio';
import { makeBip } from '../core/bip';
import { burst, clamp, el, H, pick, popIn, rand, Scope, shuffle, stagePoint, W } from '../core/fx';
import { say } from '../core/voice';
import type { GameFactory } from '../types';

const GOAL = 10;
const ON_SCREEN = 5;
const REACH = 135; // distancia a la que Bip atrapa una burbuja
const TOP = 250; // por debajo de la banda de texto

interface Bubble {
  node: HTMLElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  label: string;
}

export const driveGame: GameFactory = ({ root, lang, done, progress }) => {
  const s = new Scope();
  root.classList.add('meadow', 'no-cursor');
  for (let i = 0; i < 14; i++) {
    const d = el('div', 'decor emoji', root, pick(['🌳', '🌼', '🌷', '🌻', '🌲']));
    d.style.left = `${rand(40, W - 40)}px`;
    d.style.top = `${rand(TOP, H - 40)}px`;
  }
  const layer = el('div', 'layer', root);
  const hint = el('div', 'mouse-hint emoji', root, '🖱️');
  const bip = makeBip(root, 250, W / 2, 560);

  let bx = W / 2;
  let by = 560;
  let tx = bx;
  let ty = by;
  let lastMove = performance.now();
  let count = 0;
  let finished = false;
  progress(0, GOAL);

  // Letras y números alternados, en orden aleatorio.
  const letters = shuffle(FIRST_LETTERS);
  const numbers = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).map(String);
  let next = 0;
  const bubbles: Bubble[] = [];

  function spawn() {
    if (finished) return;
    const label = next % 2 === 0 ? letters[(next / 2) % letters.length] : numbers[((next - 1) / 2) % numbers.length];
    next++;
    let x = 0;
    let y = 0;
    do {
      x = rand(130, W - 130);
      y = rand(TOP + 60, H - 130);
    } while (Math.hypot(x - bx, y - by) < 380 || bubbles.some((b) => Math.hypot(x - b.x, y - b.y) < 230));
    const isNum = /\d/.test(label);
    const node = el('div', `bubble${isNum ? ' num' : ''}${label.length > 1 ? ' wide' : ''}`, layer, label);
    popIn(node);
    bubbles.push({ node, x, y, vx: rand(-28, 28), vy: rand(-28, 28), label });
  }

  function pop(b: Bubble) {
    bubbles.splice(bubbles.indexOf(b), 1);
    b.node.remove();
    burst(layer, b.x, b.y, 16, 200);
    sfx.pop();
    sfx.chime(count);
    void say(/\d/.test(b.label) ? b.label : `${letterName(lang, b.label)}.`, lang);
    count++;
    progress(count, GOAL);
    if (count >= GOAL) {
      finished = true;
      s.timeout(done, 1600);
    } else {
      s.timeout(spawn, 700);
    }
  }

  s.on<PointerEvent>(window, 'pointermove', (e) => {
    const p = stagePoint(e);
    tx = clamp(p.x, 110, W - 110);
    ty = clamp(p.y, TOP - 20, H - 70);
    lastMove = performance.now();
  });

  s.loop((dt) => {
    const k = Math.min(1, dt * 7);
    const dx = (tx - bx) * k;
    const dy = (ty - by) * k;
    bx += dx;
    by += dy;
    bip.style.left = `${bx}px`;
    bip.style.top = `${by}px`;
    if (Math.abs(tx - bx) > 6) bip.style.scale = tx > bx ? '1 1' : '-1 1';
    bip.classList.toggle('moving', Math.hypot(dx, dy) / dt > 25);

    for (const b of [...bubbles]) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x < 110 || b.x > W - 110) b.vx *= -1;
      if (b.y < TOP + 40 || b.y > H - 110) b.vy *= -1;
      b.node.style.left = `${b.x}px`;
      b.node.style.top = `${b.y}px`;
      if (!finished && Math.hypot(b.x - bx, b.y - by) < REACH) pop(b);
    }

    // Si lleva un rato sin mover el ratón, se le enseña qué tocar.
    hint.classList.toggle('show', performance.now() - lastMove > 6000);
  });

  for (let i = 0; i < ON_SCREEN; i++) s.timeout(spawn, 300 + i * 250);

  return { stop: () => s.dispose() };
};
