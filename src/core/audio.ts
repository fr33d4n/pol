// Efectos de sonido sintetizados con WebAudio: no hacen falta archivos.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

/** Debe llamarse desde un gesto del usuario (clic o tecla). */
export function unlockAudio() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
}

interface ToneOpts {
  type?: OscillatorType;
  vol?: number;
  to?: number;
  delay?: number;
}

function tone(freq: number, dur: number, { type = 'sine', vol = 0.3, to, delay = 0 }: ToneOpts = {}) {
  if (!ctx || !master) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(dur: number, freq: number, vol = 0.3, toFreq?: number) {
  if (!ctx || !master) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.setValueAtTime(freq, t);
  if (toFreq) f.frequency.exponentialRampToValueAtTime(toFreq, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

// Escala pentatónica: cualquier combinación de notas suena bien.
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

export const sfx = {
  pop: () => tone(420, 0.12, { to: 900, vol: 0.35 }),
  tick: () => tone(1200, 0.04, { vol: 0.08 }),
  chime: (i = Math.floor(Math.random() * SCALE.length)) => {
    const f = SCALE[Math.abs(i) % SCALE.length];
    tone(f, 0.5, { type: 'triangle', vol: 0.3 });
    tone(f * 2, 0.35, { vol: 0.08 });
  },
  boing: () => tone(180, 0.35, { to: 520, type: 'square', vol: 0.12 }),
  honk: () => {
    for (const delay of [0, 0.22]) {
      tone(392, 0.16, { type: 'square', vol: 0.1, delay });
      tone(494, 0.16, { type: 'square', vol: 0.1, delay });
    }
  },
  splash: () => noise(0.45, 1400, 0.45, 400),
  whoosh: () => noise(0.9, 300, 0.3, 1500),
  boom: () => {
    noise(0.5, 500, 0.35, 120);
    tone(SCALE[Math.floor(Math.random() * SCALE.length)], 0.6, { type: 'triangle', vol: 0.15, delay: 0.05 });
  },
  fanfare: () => {
    [0, 2, 3, 5].forEach((n, i) => tone(SCALE[n], 0.3, { type: 'triangle', vol: 0.3, delay: i * 0.14 }));
    tone(SCALE[7], 0.7, { type: 'triangle', vol: 0.3, delay: 0.56 });
  },
  lullaby: () => {
    [5, 3, 2, 0].forEach((n, i) => tone(SCALE[n] / 2, 0.9, { vol: 0.2, delay: i * 0.6 }));
  },
};
