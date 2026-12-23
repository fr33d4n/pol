// Salta: la barra espaciadora hace saltar a Bip por encima de los charcos.
// Al principio Bip se para delante de cada charco y espera; cuando el niño ya
// ha saltado unos cuantos, solo frena, y si no salta, chapotea (sin penalización).

import { JUMP_WORD } from '../content';
import { sfx } from '../core/audio';
import { makeBip } from '../core/bip';
import { burst, clamp, el, rand, Scope, W } from '../core/fx';
import { recordJump, stats } from '../core/store';
import { say } from '../core/voice';
import type { GameFactory } from '../types';

const GOAL = 6;
const BIP_X = 380;
const GROUND_Y = 655;
const SPEED = 340; // px/s
const JUMP_V = 900;
const GRAVITY = 2000;
const WAIT_FROM = 280; // distancia al charco a la que Bip frena o se para
const WAIT_STOP = 170;
const EXPERT_AFTER = 12; // saltos acumulados a partir de los cuales Bip casi no espera
const WATER = ['#4DABF7', '#A5D8FF', '#74C0FC'];

interface Puddle {
  x: number;
  node: HTMLElement;
  star: HTMLElement;
  passed: boolean;
  called: boolean;
}

export const jumpGame: GameFactory = ({ root, lang, done, progress }) => {
  const s = new Scope();
  root.classList.add('road');
  const hills = el('div', 'hills', root);
  el('div', 'roadway', root);
  const dashes = el('div', 'dashes', root);
  const trees = [200, 700, 1150, 1500].map((x) => ({ x, node: el('div', 'decor road-tree emoji', root, '🌳') }));
  const layer = el('div', 'layer', root);
  const bip = makeBip(root, 300, BIP_X, GROUND_Y);
  const kbd = el('div', 'kbd', root);
  for (let r = 0; r < 2; r++) {
    const row = el('div', 'row', kbd);
    for (let i = 0; i < 11 - r; i++) el('i', '', row);
  }
  el('div', 'space', kbd);

  let h = 0; // altura de Bip sobre el suelo
  let vy = 0;
  let speed = SPEED;
  let offset = 0;
  let count = 0;
  let finished = false;
  let lastCall = 0;
  // Charcos de esta partida ante los que Bip se para del todo a esperar.
  const patientUntil = stats.jumps < EXPERT_AFTER ? 3 : 1;
  progress(0, GOAL);
  const puddles: Puddle[] = [];

  function spawn() {
    const x = W + 200;
    const node = el('div', 'puddle', layer);
    const star = el('div', 'jstar emoji', layer, '⭐');
    puddles.push({ x, node, star, passed: false, called: false });
  }

  function jump() {
    if (h > 0 || finished) return;
    vy = JUMP_V;
    h = 0.01;
    sfx.boing();
  }

  function callJump() {
    lastCall = performance.now();
    void say(JUMP_WORD[lang], lang);
  }

  function success(p: Puddle) {
    burst(layer, BIP_X, GROUND_Y - 200, 18, 220);
    p.star.remove();
    sfx.chime(count);
    count++;
    progress(count, GOAL);
    if (count >= GOAL) {
      finished = true;
      s.timeout(done, 1600);
    }
  }

  function splash() {
    sfx.splash();
    burst(layer, BIP_X, GROUND_Y + 70, 16, 170, WATER);
    bip.animate([{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '5deg' }, { rotate: '0deg' }], { duration: 400 });
  }

  s.on<KeyboardEvent>(window, 'keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Space') return jump();
    // Otra tecla: Bip pita y la barra se ilumina para indicar cuál es.
    sfx.honk();
    kbd.animate([{ scale: 1 }, { scale: 1.15 }, { scale: 1 }], { duration: 400 });
  });
  s.on(root, 'pointerdown', () => sfx.honk());

  s.loop((dt) => {
    // Física del salto (siempre a velocidad normal).
    if (h > 0) {
      vy -= GRAVITY * dt;
      h += vy * dt;
      if (h <= 0) {
        h = 0;
        vy = 0;
      }
    }
    bip.style.top = `${GROUND_Y - h}px`;
    bip.style.rotate = `${clamp(-vy / 70, -12, 12)}deg`;

    // ¿Hay un charco justo delante? Entonces Bip frena, o se para a esperar.
    const ahead = puddles.find((p) => !p.passed);
    const dist = ahead ? ahead.x - BIP_X : Infinity;
    let targetSpeed = SPEED;
    const waiting = h === 0 && dist < WAIT_FROM && !finished;
    if (waiting) {
      const patient = count < patientUntil;
      targetSpeed = patient ? (dist < WAIT_STOP ? 0 : SPEED * 0.4) : SPEED * 0.25;
    }
    speed += (targetSpeed - speed) * Math.min(1, dt * 10);
    kbd.classList.toggle('now', dist < 520 && h === 0);
    if (ahead && dist < 480 && !ahead.called) {
      ahead.called = true;
      callJump();
    } else if (waiting && speed < 5 && performance.now() - lastCall > 5000) {
      callJump();
    }

    // Desplazamiento del mundo.
    const move = speed * dt;
    offset += move;
    hills.style.backgroundPositionX = `${-offset * 0.25}px`;
    dashes.style.backgroundPositionX = `${-offset}px`;
    bip.classList.toggle('moving', speed > 30);
    for (const t of trees) {
      t.x -= move * 0.6;
      if (t.x < -120) t.x += W + 240 + rand(0, 200);
      t.node.style.left = `${t.x}px`;
    }
    for (const p of [...puddles]) {
      const prev = p.x;
      p.x -= move;
      p.node.style.left = p.star.style.left = `${p.x}px`;
      if (!p.passed && prev > BIP_X && p.x <= BIP_X) {
        p.passed = true;
        recordJump(h > 40);
        if (h > 40) success(p);
        else splash();
      }
      if (p.x < -200) {
        p.node.remove();
        p.star.remove();
        puddles.splice(puddles.indexOf(p), 1);
      }
    }
    const last = puddles[puddles.length - 1];
    if (!finished && (!last || last.x < W - 950)) spawn();
  });

  return { stop: () => s.dispose() };
};
