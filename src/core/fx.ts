/** Tamaño lógico del escenario; se escala a la ventana desde main.ts. */
export const W = 1600;
export const H = 900;

export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const pick = <T>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function shuffle<T>(src: readonly T[]): T[] {
  const a = [...src];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function el(tag: string, cls?: string, parent?: Element | null, text?: string): HTMLElement {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  if (parent) parent.appendChild(n);
  return n;
}

/** Coordenadas del puntero en unidades del escenario. */
export function stagePoint(e: { clientX: number; clientY: number }) {
  const r = document.getElementById('stage')!.getBoundingClientRect();
  return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height };
}

/** Agrupa listeners, temporizadores y bucles para soltarlos todos de golpe. */
export class Scope {
  alive = true;
  private cleanups: (() => void)[] = [];

  on<T extends Event = Event>(target: EventTarget, type: string, fn: (e: T) => void) {
    const h = fn as EventListener;
    target.addEventListener(type, h);
    this.cleanups.push(() => target.removeEventListener(type, h));
  }

  timeout(fn: () => void, ms: number) {
    const t = window.setTimeout(() => this.alive && fn(), ms);
    this.cleanups.push(() => clearTimeout(t));
    return t;
  }

  interval(fn: () => void, ms: number) {
    const t = window.setInterval(() => this.alive && fn(), ms);
    this.cleanups.push(() => clearInterval(t));
  }

  /** Bucle por fotograma; dt en segundos, acotado para no dar saltos. */
  loop(fn: (dt: number) => void) {
    let last = performance.now();
    let raf = 0;
    const step = (now: number) => {
      if (!this.alive) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      fn(dt);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    this.cleanups.push(() => cancelAnimationFrame(raf));
  }

  dispose() {
    this.alive = false;
    for (const c of this.cleanups) c();
    this.cleanups = [];
  }
}

const COLORS = ['#FFD21F', '#FF6B6B', '#4DABF7', '#69DB7C', '#DA77F2', '#FFA94D', '#FFFFFF'];

/** Explosión de partículas de colores. */
export function burst(parent: HTMLElement, x: number, y: number, n = 14, spread = 220, colors = COLORS) {
  for (let i = 0; i < n; i++) {
    const p = el('div', 'spark', parent);
    const size = rand(14, 30);
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.width = p.style.height = `${size}px`;
    p.style.background = pick(colors);
    const a = rand(0, Math.PI * 2);
    const d = rand(spread * 0.35, spread);
    const anim = p.animate(
      [
        { translate: '-50% -50%', scale: 1, opacity: 1 },
        {
          translate: `calc(-50% + ${Math.cos(a) * d}px) calc(-50% + ${Math.sin(a) * d + 50}px)`,
          scale: 0.2,
          opacity: 0,
        },
      ],
      { duration: rand(600, 1100), easing: 'cubic-bezier(.1,.7,.3,1)' },
    );
    anim.onfinish = () => p.remove();
  }
}

/** Aparición con rebote. */
export function popIn(node: HTMLElement, duration = 350) {
  node.animate([{ scale: 0 }, { scale: 1.2, offset: 0.7 }, { scale: 1 }], { duration, easing: 'ease-out' });
}

/** Desvanece y elimina. */
export function fadeOut(node: HTMLElement, duration = 400) {
  if (!node.isConnected) return;
  node.animate([{ opacity: 1 }, { opacity: 0 }], { duration, fill: 'forwards' }).onfinish = () => node.remove();
}
