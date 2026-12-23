// Ajustes y progreso del niño, guardados en este ordenador (almacenamiento del navegador).

import type { ChapterId, Lang } from '../types';

export interface Settings {
  lang: Lang;
  /** Quién lee la historia: el adulto o la voz del juego. */
  narrator: 'parent' | 'voice';
  /** Jugar a pantalla completa, sin bordes de ventana. */
  fullscreen: boolean;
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
}

export interface Skill {
  level: number;
  /** Aciertos seguidos a la primera y fallos seguidos en el nivel actual. */
  streak: number;
  misses: number;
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
    settings: { lang: 'es', narrator: 'parent', fullscreen: true },
    stats: {
      stories: 0,
      chapters: { keys: 0, drive: 0, tap: 0, count: 0, jump: 0 },
      taps: 0,
      jumps: 0,
      splashes: 0,
      find: { es: {}, ca: {}, en: {} },
      lastPlayed: null,
      skills: {},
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
