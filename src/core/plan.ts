// Qué capítulos se juegan en cada historia. Hay más juegos de los que caben en
// una sesión corta, así que cada vez se eligen unos pocos: los nuevos entran de
// dos en dos, y del resto tienen preferencia los que necesitan refuerzo y los
// que llevan más días sin jugarse (repasar en días distintos fija mejor que repetir el mismo día).

import { STORY } from '../content';
import type { ChapterId, Lang } from '../types';
import { recentRate, skillOf, SKILLS } from './levels';
import { stats, today } from './store';
import { voiceName } from './voice';

/** Capítulos por historia. */
export const SESSION_SIZE = 5;

/** Orden en que se van presentando los juegos a un niño que empieza. */
const INTRO: ChapterId[] = ['keys', 'drive', 'tap', 'count', 'jump', 'give', 'path', 'pattern', 'syll'];

export type Why = 'new' | 'weak' | 'due' | 'keep';

export interface Planned {
  ch: ChapterId;
  why: Why;
}

const DAY = 86400000;
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);

/** Juegos que se pueden jugar en este idioma. "Sílabas" solo existe en castellano y necesita voz. */
export function available(lang: Lang): ChapterId[] {
  return STORY.filter((ch) => ch !== 'syll' || (lang === 'es' && !!voiceName('es')));
}

export function played(ch: ChapterId, lang: Lang): boolean {
  return !!skillOf(ch, lang)?.last || stats.chapters[ch] > 0;
}

/** Días desde la última vez que se jugó, o null si no se sabe. */
export function daysSince(ch: ChapterId, lang: Lang): number | null {
  const last = skillOf(ch, lang)?.last ?? stats.lastPlayed?.slice(0, 10);
  return last ? Math.max(0, daysBetween(last, today())) : null;
}

/**
 * Niveles ganados (o perdidos, en negativo) en los últimos `days` días.
 * Compara el nivel actual con el del último día registrado de antes de ese plazo
 * o, si no lo hay, con el del primer día registrado.
 */
export function levelTrend(ch: ChapterId, lang: Lang, days = 7): number {
  const id = SKILLS[ch].id(lang);
  const now = skillOf(ch, lang)?.level;
  if (now === undefined) return 0;
  const keys = Object.keys(stats.days)
    .filter((k) => stats.days[k].g[id])
    .sort();
  const older = keys.filter((k) => daysBetween(k, today()) >= days);
  const ref = older.length ? older[older.length - 1] : keys[0];
  if (!ref || ref === today()) return 0;
  return now - stats.days[ref].g[id][2];
}

/** Le está costando: pocos aciertos a la primera últimamente, o ha bajado de nivel. */
export function needsWork(ch: ChapterId, lang: Lang): boolean {
  const r = recentRate(ch, lang);
  return (!!r && r.n >= 4 && r.rate < 0.7) || levelTrend(ch, lang) < 0;
}

/** Número entre 0 y 1 que depende del día, de la partida y del juego: desempata sin cambiar a cada momento. */
function jitter(ch: ChapterId): number {
  let h = 7;
  for (const c of `${today()}${stats.stories}${ch}`) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return h / 9973;
}

export function planStory(lang: Lang): Planned[] {
  const avail = available(lang);
  const fresh = INTRO.filter((ch) => avail.includes(ch) && !played(ch, lang));
  const known = avail.filter((ch) => played(ch, lang));
  // Como mucho dos juegos nuevos por historia, salvo al principio, cuando todos lo son.
  const nNew = Math.min(fresh.length, SESSION_SIZE, Math.max(2, SESSION_SIZE - known.length));
  const picks: Planned[] = fresh.slice(0, nNew).map((ch) => ({ ch, why: 'new' }));
  const scored = known
    .map((ch) => {
      const d = daysSince(ch, lang) ?? 3;
      const weak = needsWork(ch, lang);
      const why: Why = weak ? 'weak' : d >= 2 ? 'due' : 'keep';
      return { ch, why, score: Math.min(d, 7) + (weak ? 4 : 0) + jitter(ch) };
    })
    .sort((a, b) => b.score - a.score);
  for (const { ch, why } of scored.slice(0, SESSION_SIZE - nNew)) picks.push({ ch, why });
  return picks.sort((a, b) => STORY.indexOf(a.ch) - STORY.indexOf(b.ch));
}
