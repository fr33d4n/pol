// Dificultad que se ajusta sola. Cada habilidad tiene una escalera de niveles:
// se sube un peldaño tras tres aciertos seguidos a la primera y se baja uno
// tras dos fallos seguidos. El nivel se guarda, así que cada sesión empieza
// donde lo dejó. El adulto puede corregirlo a mano con Ctrl+↑ y Ctrl+↓.
// Cada intento queda además anotado (por habilidad, por contenido y por día)
// para el informe de la zona de padres y para repasar más lo que cuesta.

import type { ChapterId, Lang } from '../types';
import { dayEntry, save, stats, today, type Skill } from './store';

/** Aciertos seguidos a la primera para subir de nivel. */
const UP = 3;
/** Fallos seguidos para bajar. */
const DOWN = 2;
/** Intentos recientes que se recuerdan por habilidad y por contenido. */
const RECENT = 20;
const ITEM_RECENT = 5;

interface SkillDef {
  id: (lang: Lang) => string;
  /** Último nivel de la escalera. */
  max: number;
}

export const SKILLS: Record<ChapterId, SkillDef> = {
  keys: { id: () => 'keys', max: 4 },
  drive: { id: () => 'drive', max: 6 },
  path: { id: () => 'path', max: 6 },
  // El vocabulario se aprende por separado en cada idioma.
  tap: { id: (l) => `tap.${l}`, max: 4 },
  give: { id: () => 'give', max: 8 },
  count: { id: () => 'count', max: 17 },
  pattern: { id: () => 'pattern', max: 4 },
  syll: { id: () => 'syll', max: 6 },
  jump: { id: () => 'jump', max: 5 },
};

function get(id: string): Skill {
  return (stats.skills[id] ??= { level: 0, streak: 0, misses: 0 });
}

/** Marca la habilidad como jugada hoy y devuelve su casilla del diario. */
function touch(id: string, s: Skill) {
  s.last = today();
  const g = (dayEntry().g[id] ??= [0, 0, s.level]);
  g[2] = s.level;
  return g;
}

export function levelOf(ch: ChapterId, lang: Lang): number {
  return Math.min(get(SKILLS[ch].id(lang)).level, SKILLS[ch].max);
}

/** Estado de la habilidad (sin crearla si aún no existe). */
export function skillOf(ch: ChapterId, lang: Lang): Skill | undefined {
  return stats.skills[SKILLS[ch].id(lang)];
}

/**
 * Anota un intento. `ok` significa acierto a la primera, sin ayuda.
 * `item` es el contenido concreto que se preguntaba (un número, una letra, un animal...).
 */
export function report(ch: ChapterId, lang: Lang, ok: boolean, item?: string | number): void {
  const id = SKILLS[ch].id(lang);
  const s = get(id);
  const mark = ok ? '1' : '0';
  s.recent = ((s.recent ?? '') + mark).slice(-RECENT);
  if (item !== undefined) {
    const items = (stats.items[id] ??= {});
    items[item] = ((items[item] ?? '') + mark).slice(-ITEM_RECENT);
  }
  if (ok) {
    s.misses = 0;
    if (++s.streak >= UP && s.level < SKILLS[ch].max) {
      s.level++;
      s.streak = 0;
    }
  } else {
    s.streak = Math.min(s.streak, 0);
    if (++s.misses >= DOWN && s.level > 0) {
      s.level--;
      s.misses = 0;
      // Tras bajar hacen falta dos aciertos más para volver a subir: así pasa
      // más tiempo en el nivel que le sale bien que en el que le cuesta.
      s.streak = -2;
    }
  }
  touch(id, s)[ok ? 0 : 1]++;
  save();
}

/**
 * Juego libre (nivel sin preguntas): cada acción cuenta como práctica y, al
 * llegar a `goal`, se pasa al primer nivel con preguntas. No son aciertos ni fallos.
 */
export function explore(ch: ChapterId, lang: Lang, goal: number): void {
  const id = SKILLS[ch].id(lang);
  const s = get(id);
  s.misses = 0;
  if (++s.streak >= goal && s.level < SKILLS[ch].max) {
    s.level++;
    s.streak = 0;
  }
  touch(id, s);
  save();
}

/** Ajuste manual del adulto. Devuelve el nivel resultante. */
export function nudge(ch: ChapterId, lang: Lang, delta: number): number {
  const s = get(SKILLS[ch].id(lang));
  s.level = Math.max(0, Math.min(SKILLS[ch].max, s.level + delta));
  s.streak = s.misses = 0;
  save();
  return s.level;
}

const rate = (marks: string) => (marks.match(/1/g)?.length ?? 0) / marks.length;

/** Proporción de aciertos a la primera en los últimos intentos, o null si aún no hay preguntas. */
export function recentRate(ch: ChapterId, lang: Lang): { n: number; rate: number } | null {
  const marks = skillOf(ch, lang)?.recent ?? '';
  return marks ? { n: marks.length, rate: rate(marks) } : null;
}

/** Contenidos que le salen bien y contenidos que le cuestan, según sus últimos intentos. */
export function itemStats(ch: ChapterId, lang: Lang): { strong: string[]; weak: string[] } {
  const strong: string[] = [];
  const weak: string[] = [];
  for (const [item, marks] of Object.entries(stats.items[SKILLS[ch].id(lang)] ?? {})) {
    if (marks.length >= 2 && rate(marks) < 0.6) weak.push(item);
    else if (marks.length >= 3 && rate(marks) >= 0.8) strong.push(item);
  }
  return { strong, weak };
}

/** Contenidos que le cuestan: los juegos los preguntan más a menudo. */
export function weakItems(ch: ChapterId, lang: Lang): string[] {
  return itemStats(ch, lang).weak;
}
