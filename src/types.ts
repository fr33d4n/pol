export type Lang = 'es' | 'ca' | 'en';

export type ChapterId = 'keys' | 'drive' | 'path' | 'tap' | 'give' | 'count' | 'pattern' | 'syll' | 'jump';

export interface GameCtx {
  /** Escena vacía de 1600×900 donde el juego dibuja. */
  root: HTMLElement;
  lang: Lang;
  /** El juego la llama al alcanzar su objetivo. */
  done(): void;
  /** Actualiza las estrellas de progreso. */
  progress(n: number, total: number): void;
}

export interface Game {
  stop(): void;
}

export type GameFactory = (ctx: GameCtx) => Game;
