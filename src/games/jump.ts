// Salta: la barra espaciadora hace saltar a Bip por encima de los charcos.
// Nivel 0: Bip se para delante de cada charco y espera. 1: frena mucho. 2: frena un poco.
// 3: no frena. 4 y 5: va cada vez más rápido. Si no salta, chapotea (sin penalización).
// Delante de cada charco, una franja verde en la carretera marca el tramo bueno para saltar:
// cuando Bip la pisa, la franja y la barra del teclado dibujado se encienden. En los dos
// niveles más rápidos la franja solo aparece después de haber pisado un charco.

import { JUMP_WORD } from '../content';
import { sfx } from '../core/audio';
import { makeBip } from '../core/bip';
import { burst, clamp, el, rand, Scope, W } from '../core/fx';
import { levelOf, report } from '../core/levels';
import { recordJump } from '../core/store';
import { say } from '../core/voice';
import type { GameFactory } from '../types';

const GOAL = 5;
const BIP_X = 380;
const GROUND_Y = 655;
const CRUISE = [340, 340, 340, 340, 390, 440]; // px/s por nivel
const BRAKE = [0.4, 0.25, 0.55, 1, 1, 1]; // fracción de la velocidad al acercarse a un charco
const JUMP_V = 900;
const GRAVITY = 2000;
const WAIT_FROM = 280; // distancia al charco a la que Bip frena
const WAIT_STOP = 170; // en el nivel 0, distancia a la que se para del todo
const WATER = ['#4DABF7', '#A5D8FF', '#74C0FC'];

interface Puddle {
  x: number;
  node: HTMLElement;
  star: HTMLElement;
  zone: HTMLElement;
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

  const level = () => levelOf('jump', lang);
  let h = 0; // altura de Bip sobre el suelo
  let vy = 0;
  let speed = CRUISE[level()];
  let offset = 0;
  let count = 0;
  let finished = false;
  let lastCall = 0;
  let lastSplashed = false;
  const puddles: Puddle[] = [];
  progress(0, GOAL);

  function spawn() {
    const node = el('div', 'puddle', layer);
    const star = el('div', 'jstar emoji', layer, '⭐');
    const zone = el('div', 'jzone', layer, '⬆');
    const [near, far] = zoneOf();
    zone.style.width = `${far - near}px`;
    if (level() >= 4 && !lastSplashed) zone.classList.add('off');
    puddles.push({ x: W + 200, node, star, zone, passed: false, called: false });
  }

  /** Tramo, en píxeles antes del charco, desde el que un salto lo pasa con margen. */
  const zoneOf = (): [number, number] => {
    const k = CRUISE[level()] / 340;
    return [70 * k, 240 * k];
  };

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
    if (e.repeat || e.ctrlKey) return;
    if (e.code === 'Space') return jump();
    // Otra tecla: Bip pita y la barra se ilumina para indicar cuál es.
    sfx.honk();
    kbd.animate([{ scale: 1 }, { scale: 1.15 }, { scale: 1 }], { duration: 400 });
  });
  s.on(root, 'pointerdown', () => sfx.honk());

  s.loop((dt) => {
    const lv = level();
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

    // ¿Hay un charco justo delante? Según el nivel, Bip se para, frena o sigue.
    const ahead = puddles.find((p) => !p.passed);
    const dist = ahead ? ahead.x - BIP_X : Infinity;
    const waiting = h === 0 && dist < WAIT_FROM && !finished;
    let targetSpeed = CRUISE[lv];
    if (waiting) targetSpeed = lv === 0 && dist < WAIT_STOP ? 0 : CRUISE[lv] * BRAKE[lv];
    speed += (targetSpeed - speed) * Math.min(1, dt * 10);
    const [near, far] = zoneOf();
    const inZone = !!ahead && dist >= near - 20 && dist <= far + 10 && h === 0;
    kbd.classList.toggle('now', inZone);
    ahead?.zone.classList.toggle('go', inZone);
    // "¡Salta!": siempre en los primeros niveles; después, solo tras haber pisado un charco.
    if (ahead && dist < 480 && !ahead.called) {
      ahead.called = true;
      if (lv <= 1 || lastSplashed) callJump();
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
      p.zone.style.left = `${p.x - near}px`;
      if (!p.passed && prev > BIP_X && p.x <= BIP_X) {
        p.passed = true;
        p.zone.classList.add('off');
        const ok = h > 40;
        lastSplashed = !ok;
        recordJump(ok);
        report('jump', lang, ok);
        if (ok) success(p);
        else splash();
      }
      if (p.x < -200) {
        p.node.remove();
        p.star.remove();
        p.zone.remove();
        puddles.splice(puddles.indexOf(p), 1);
      }
    }
    const last = puddles[puddles.length - 1];
    if (!finished && (!last || last.x < W - 950)) spawn();
  });

  return { stop: () => s.dispose() };
};
