// Conduce: Bip sigue al ratón, sin clic.
// Nivel 0: atrapa cualquier burbuja (letras y números), solo para aprender a mover el ratón.
// Niveles 1-6: Bip pide un número concreto entre varias burbujas; el rango crece (5, 10, 20, 30, 50, 100).

import { catchIt, FIRST_LETTERS, letterName } from '../content';
import { sfx } from '../core/audio';
import { makeBip } from '../core/bip';
import { burst, clamp, el, fadeOut, H, pick, popIn, rand, Scope, shuffle, stagePoint, W } from '../core/fx';
import { explore, levelOf, report, weakItems } from '../core/levels';
import { say, voiceName } from '../core/voice';
import type { GameFactory } from '../types';

const FREE_GOAL = 8;
const ASK_GOAL = 6;
const FREE_BUBBLES = 5;
const REACH = 135; // distancia a la que Bip toca una burbuja
const REACH_WRONG = 95; // la que no se pedía hay que tocarla de lleno: rozarla al pasar no cuenta como fallo
const TOP = 250; // por debajo de la banda de texto
const RANGES = [5, 10, 20, 30, 50, 100]; // niveles 1 a 6

const askParams = (level: number) => ({ range: RANGES[Math.min(level, RANGES.length) - 1], options: level <= 2 ? 3 : 4 });

interface Bubble {
  node: HTMLElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Empujón que recibe al tocar la que no era; se va apagando. */
  px: number;
  py: number;
  label: string;
  immune: number;
}

export const driveGame: GameFactory = ({ root, lang, done, progress }) => {
  const s = new Scope();
  root.classList.add('meadow', 'no-cursor');
  for (let i = 0; i < 6; i++) {
    const d = el('div', 'decor emoji', root, pick(['🌳', '🌼', '🌷', '🌲']));
    d.style.left = `${rand(40, W - 40)}px`;
    d.style.top = `${rand(TOP, H - 40)}px`;
  }
  const layer = el('div', 'layer', root);
  const hint = el('div', 'mouse-hint emoji', root, '🖱️');
  const bip = makeBip(root, 250, W / 2, 560);
  // El número que busca Bip va en un bocadillo que lo acompaña.
  const prompt = el('div', 'dprompt', root);
  // Con voz, el número tarda un poco en verse: primero se escucha.
  if (voiceName(lang)) prompt.classList.add('late');

  const level = () => levelOf('drive', lang);
  const goal = level() === 0 ? FREE_GOAL : ASK_GOAL;
  let bx = W / 2;
  let by = 560;
  let tx = bx;
  let ty = by;
  let lastMove = performance.now();
  let count = 0;
  let finished = false;
  let target: Bubble | null = null;
  let firstTry = true;
  let askId = 0;
  progress(0, goal);

  const letters = shuffle(FIRST_LETTERS);
  const numbers = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).map(String);
  let next = 0;
  const bubbles: Bubble[] = [];

  function newLabel(): string {
    const lv = level();
    if (lv === 0) {
      const l = next % 2 === 0 ? letters[(next / 2) % letters.length] : numbers[((next - 1) / 2) % numbers.length];
      next++;
      return l;
    }
    const { range } = askParams(lv);
    // De vez en cuando vuelve un número que le ha costado.
    const weak = weakItems('drive', lang).filter((w) => Number(w) <= range && !bubbles.some((b) => b.label === w));
    if (weak.length && Math.random() < 0.3) return pick(weak);
    let l = '';
    do l = String(1 + Math.floor(Math.random() * range));
    while (bubbles.some((b) => b.label === l));
    return l;
  }

  function spawn() {
    const label = newLabel();
    let x = 0;
    let y = 0;
    let tries = 0;
    do {
      x = rand(130, W - 130);
      y = rand(TOP + 60, H - 130);
    } while (++tries < 60 && (Math.hypot(x - bx, y - by) < 380 || bubbles.some((b) => Math.hypot(x - b.x, y - b.y) < 240)));
    const cls = `bubble${/\d/.test(label) ? ' num' : ''}${label.length === 2 ? ' wide' : label.length > 2 ? ' wider' : ''}`;
    const node = el('div', cls, layer, label);
    popIn(node);
    bubbles.push({ node, x, y, vx: rand(-28, 28), vy: rand(-28, 28), px: 0, py: 0, label, immune: 0 });
  }

  /** Ajusta el número de burbujas al nivel actual. */
  function refill() {
    if (finished) return;
    const lv = level();
    const want = lv === 0 ? FREE_BUBBLES : askParams(lv).options;
    while (bubbles.length < want) spawn();
    while (bubbles.length > want) {
      const extra = bubbles.find((b) => b !== target)!;
      bubbles.splice(bubbles.indexOf(extra), 1);
      fadeOut(extra.node);
    }
  }

  function clearTarget() {
    askId++;
    target?.node.classList.remove('glow');
    target = null;
    prompt.classList.remove('show');
  }

  function sayAsk() {
    if (target) void say(catchIt(lang, target.label), lang);
  }

  function ask() {
    if (finished || level() === 0) return;
    refill();
    const weak = weakItems('drive', lang);
    const hard = bubbles.filter((b) => weak.includes(b.label));
    const t = hard.length && Math.random() < 0.6 ? pick(hard) : pick(bubbles);
    const my = ++askId;
    target = t;
    firstTry = true;
    prompt.textContent = t.label;
    prompt.classList.add('show');
    sayAsk();
    // Pista: al rato, la burbuja pedida brilla y se repite la petición.
    s.timeout(() => {
      if (my !== askId || target !== t) return;
      t.node.classList.add('glow');
      sayAsk();
    }, 8000);
  }

  function finishIfDone() {
    progress(count, goal);
    if (count < goal) return false;
    finished = true;
    clearTarget();
    s.timeout(done, 1600);
    return true;
  }

  function pop(b: Bubble) {
    bubbles.splice(bubbles.indexOf(b), 1);
    b.node.remove();
    burst(layer, b.x, b.y, 16, 200);
    sfx.pop();
    sfx.chime(count);
    count++;
  }

  function popFree(b: Bubble) {
    pop(b);
    void say(/\d/.test(b.label) ? b.label : `${letterName(lang, b.label)}.`, lang);
    explore('drive', lang, FREE_GOAL);
    if (!finishIfDone()) s.timeout(refill, 700);
  }

  function popTarget(b: Bubble) {
    if (firstTry) report('drive', lang, true, b.label);
    clearTarget();
    pop(b);
    if (finishIfDone()) return;
    s.timeout(() => {
      refill();
      s.timeout(ask, 500);
    }, 600);
  }

  /** Ha tocado una que no era: la burbuja se aparta, se dice cuál es y se repite la petición. */
  function bump(b: Bubble, now: number) {
    const d = Math.hypot(b.x - bx, b.y - by) || 1;
    b.px = ((b.x - bx) / d) * 320;
    b.py = ((b.y - by) / d) * 320;
    b.immune = now + 1500;
    b.node.animate([{ rotate: '0deg' }, { rotate: '-12deg' }, { rotate: '12deg' }, { rotate: '0deg' }], { duration: 400 });
    sfx.tick();
    if (firstTry) {
      firstTry = false;
      report('drive', lang, false, target?.label);
      if (level() === 0) {
        // Demasiado difícil por ahora: se vuelve a atrapar libremente.
        clearTarget();
        refill();
        return;
      }
    }
    const my = askId;
    void say(b.label, lang);
    s.timeout(() => my === askId && sayAsk(), 1400);
  }

  s.on<PointerEvent>(window, 'pointermove', (e) => {
    const p = stagePoint(e);
    tx = clamp(p.x, 110, W - 110);
    ty = clamp(p.y, TOP - 20, H - 70);
    lastMove = performance.now();
  });

  s.loop((dt) => {
    const now = performance.now();
    const k = Math.min(1, dt * 7);
    const dx = (tx - bx) * k;
    const dy = (ty - by) * k;
    bx += dx;
    by += dy;
    bip.style.left = `${bx}px`;
    bip.style.top = `${by}px`;
    prompt.style.left = `${bx}px`;
    prompt.style.top = `${by < 400 ? by + 125 : by - 135}px`;
    if (Math.abs(tx - bx) > 6) bip.style.scale = tx > bx ? '1 1' : '-1 1';
    bip.classList.toggle('moving', Math.hypot(dx, dy) / dt > 25);

    const decay = Math.max(0, 1 - dt * 2.5);
    for (const b of [...bubbles]) {
      b.x += (b.vx + b.px) * dt;
      b.y += (b.vy + b.py) * dt;
      b.px *= decay;
      b.py *= decay;
      if (b.x < 110 || b.x > W - 110) {
        b.vx *= -1;
        b.px *= -1;
        b.x = clamp(b.x, 110, W - 110);
      }
      if (b.y < TOP + 40 || b.y > H - 110) {
        b.vy *= -1;
        b.py *= -1;
        b.y = clamp(b.y, TOP + 40, H - 110);
      }
      b.node.style.left = `${b.x}px`;
      b.node.style.top = `${b.y}px`;
      const reach = target && b !== target ? REACH_WRONG : REACH;
      if (finished || now < b.immune || Math.hypot(b.x - bx, b.y - by) >= reach) continue;
      if (level() === 0) popFree(b);
      else if (b === target) popTarget(b);
      else if (target) bump(b, now);
    }

    // Si lleva un rato sin mover el ratón, se le enseña qué tocar.
    hint.classList.toggle('show', now - lastMove > 6000);
  });

  s.timeout(() => {
    refill();
    if (level() > 0) s.timeout(ask, 1200);
  }, 300);

  return { stop: () => s.dispose() };
};
