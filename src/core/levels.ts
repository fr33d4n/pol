// Dificultad que se ajusta sola. Cada habilidad tiene una escalera de niveles:
// se sube un peldaño tras tres aciertos seguidos a la primera y se baja uno
// tras dos fallos seguidos. El nivel se guarda, así que cada sesión empieza
// donde lo dejó. El adulto puede corregirlo a mano con Ctrl+↑ y Ctrl+↓.

import type { ChapterId, Lang } from '../types';
import { save, stats } from './store';

/** Aciertos seguidos a la primera para subir de nivel. */
const UP = 3;
/** Fallos seguidos para bajar. */
const DOWN = 2;

interface SkillDef {
  id: (lang: Lang) => string;
  /** Último nivel de la escalera. */
  max: number;
}

export const SKILLS: Record<ChapterId, SkillDef> = {
  keys: { id: () => 'keys', max: 4 },
  drive: { id: () => 'drive', max: 6 },
  // El vocabulario se aprende por separado en cada idioma.
  tap: { id: (l) => `tap.${l}`, max: 4 },
  count: { id: () => 'count', max: 17 },
  jump: { id: () => 'jump', max: 5 },
};

function get(id: string) {
  return (stats.skills[id] ??= { level: 0, streak: 0, misses: 0 });
}

export function levelOf(ch: ChapterId, lang: Lang): number {
  return Math.min(get(SKILLS[ch].id(lang)).level, SKILLS[ch].max);
}

/**
 * Anota un intento. `ok` significa acierto a la primera, sin ayuda.
 * `up` permite exigir más aciertos en niveles de juego libre.
 */
export function report(ch: ChapterId, lang: Lang, ok: boolean, up = UP): void {
  const s = get(SKILLS[ch].id(lang));
  if (ok) {
    s.misses = 0;
    if (++s.streak >= up && s.level < SKILLS[ch].max) {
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
