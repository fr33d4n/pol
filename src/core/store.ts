// Ajustes y progreso del niño, guardados en este ordenador (almacenamiento del navegador).

import type { ChapterId, Lang } from '../types';

export interface Settings {
  lang: Lang;
  /** Quién lee la historia: el adulto o la voz del juego. */
  narrator: 'parent' | 'voice';
  /** Jugar a pantalla completa, sin bordes de ventana. */
  fullscreen: boolean;
  /** Forma y color del protagonista (ver core/bip.ts). */
  avatar: string;
  colour: string;
}

export interface Stats {
  /** Historias jugadas hasta el final. */
  stories: number;
  /** Veces que ha completado cada capítulo. */
  chapters: Record<ChapterId, number>;
  /** Clics sobre animales en "Tocar". */
  taps: number;
  /** Charcos saltados y charcos pisados en "Saltar". */
  jumps: number;
  splashes: number;
  /** Al pedirle un animal: find[idioma][emoji] = [aciertos, fallos]. */
  find: Record<Lang, Record<string, [number, number]>>;
  /** Fecha (ISO) de la última partida. */
  lastPlayed: string | null;
  /** Nivel alcanzado en cada habilidad (ver core/levels.ts). */
  skills: Record<string, Skill>;
  /** Últimos resultados de cada contenido concreto: items[habilidad][contenido] = "10110" (1 = acierto a la primera). */
  items: Record<string, Record<string, string>>;
  /** Diario por fecha (AAAA-MM-DD), para el informe de la zona de padres. */
  days: Record<string, Day>;
}

export interface Day {
  /** Milisegundos de juego ese día. */
  ms: number;
  /** Por habilidad: [aciertos a la primera, fallos, nivel al terminar]. */
  g: Record<string, [number, number, number]>;
}

export interface Skill {
  level: number;
  /** Aciertos seguidos a la primera y fallos seguidos en el nivel actual. */
  streak: number;
  misses: number;
  /** Últimos intentos, del más antiguo al más reciente: "1" acierto a la primera, "0" fallo. */
  recent?: string;
  /** Fecha (AAAA-MM-DD) del último día que se jugó. */
  last?: string;
}

interface Save {
  v: 1;
  settings: Settings;
  stats: Stats;
}

const KEY = 'bip.save';

function defaults(): Save {
  return {
    v: 1,
    settings: { lang: 'es', narrator: 'parent', fullscreen: true, avatar: 'car', colour: 'yellow' },
    stats: {
      stories: 0,
      chapters: { keys: 0, drive: 0, path: 0, tap: 0, give: 0, count: 0, pattern: 0, syll: 0, jump: 0 },
      taps: 0,
      jumps: 0,
      splashes: 0,
      find: { es: {}, ca: {}, en: {} },
      lastPlayed: null,
      skills: {},
      items: {},
      days: {},
    },
  };
}

function load(): Save {
  const d = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as Partial<Save>;
      Object.assign(d.settings, s.settings);
      Object.assign(d.stats, s.stats, {
        chapters: { ...d.stats.chapters, ...s.stats?.chapters },
        find: { ...d.stats.find, ...s.stats?.find },
        skills: { ...s.stats?.skills },
        items: { ...s.stats?.items },
        days: { ...s.stats?.days },
      });
      // Partidas anteriores a los niveles: se conserva lo que ya había demostrado.
      if (!s.stats?.skills) {
        if (d.stats.taps >= 12) d.stats.skills['tap.es'] = { level: 1, streak: 0, misses: 0 };
        if (d.stats.jumps >= 12) d.stats.skills.jump = { level: 1, streak: 0, misses: 0 };
      }
    } else {
      // Datos de la primera versión, que guardaba dos claves sueltas.
      Object.assign(d.settings, JSON.parse(localStorage.getItem('bip.settings') ?? '{}'));
      d.stats.taps = Number(localStorage.getItem('bip.taps')) || 0;
    }
  } catch {
    /* datos ilegibles o sin almacenamiento: se empieza de cero */
  }
  return d;
}

const data = load();
export const settings = data.settings;
export const stats = data.stats;

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* sin almacenamiento: dura lo que dure la sesión */
  }
}

// Pide al navegador que no borre estos datos al hacer limpieza automática.
void navigator.storage?.persist?.().catch(() => false);

/** Fecha local de hoy, AAAA-MM-DD. */
export const today = () => new Date().toLocaleDateString('sv-SE');

const KEEP_DAYS = 120;

/** Entrada de hoy en el diario (se crea si no existe y se descartan las más antiguas). */
export function dayEntry(): Day {
  const key = today();
  if (!stats.days[key]) {
    stats.days[key] = { ms: 0, g: {} };
    const keys = Object.keys(stats.days).sort();
    for (const old of keys.slice(0, Math.max(0, keys.length - KEEP_DAYS))) delete stats.days[old];
  }
  return stats.days[key];
}

export function recordTime(ms: number) {
  dayEntry().ms += ms;
  save();
}

export function recordTap() {
  stats.taps++;
  save();
}

export function recordFind(lang: Lang, emoji: string, ok: boolean) {
  const entry = (stats.find[lang][emoji] ??= [0, 0]);
  entry[ok ? 0 : 1]++;
  save();
}

export function recordJump(ok: boolean) {
  if (ok) stats.jumps++;
  else stats.splashes++;
  save();
}

export function recordChapter(id: ChapterId) {
  stats.chapters[id]++;
  stats.lastPlayed = new Date().toISOString();
  save();
}

export function recordStory() {
  stats.stories++;
  save();
}

/** Animales que ya identifica con soltura en un idioma. */
export function knownAnimals(lang: Lang): string[] {
  return Object.entries(stats.find[lang])
    .filter(([, [ok, miss]]) => ok >= 3 && ok >= miss * 2)
    .map(([emoji]) => emoji);
}
