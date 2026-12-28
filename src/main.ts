import './style.css';
import {
  ANIMALS,
  heroText,
  CHAPTER_TEXT,
  DONE_TEXT,
  DRIVE_ASK_TEXT,
  GIVE_BUTTON_TEXT,
  KEYS_ASK_TEXT,
  PARTY_TEXT,
  SLEEP_TEXT,
  STORY,
  SYLL_READ_TEXT,
  TAP_DRAG_TEXT,
  TAP_FIND_TEXT,
  GIVE_DRAG_TEXT,
} from './content';
import { sfx, unlockAudio } from './core/audio';
import { AVATARS, BIP_COLOURS, makeBip, paintBip } from './core/bip';
import { burst, el, H, rand, Scope, shuffle, stagePoint, W, wait } from './core/fx';
import { levelOf, nudge, SKILLS } from './core/levels';
import { available, planStory, type Planned } from './core/plan';
import { recordChapter, recordStory, recordTime, save, settings } from './core/store';
import { canAsk, onVoices, say, stopVoice, voiceName } from './core/voice';
import { countGame } from './games/count';
import { driveGame } from './games/drive';
import { GIVE_DRAG_FROM, giveGame } from './games/give';
import { GAME_INFO, gameLabel } from './games/info';
import { jumpGame } from './games/jump';
import { keysGame } from './games/keys';
import { pathGame } from './games/path';
import { patternGame } from './games/pattern';
import { syllGame } from './games/syll';
import { TAP_DRAG_FROM, tapGame } from './games/tap';
import { showParents } from './parents';
import type { ChapterId, Game, GameFactory, Lang } from './types';

const GAMES: Record<ChapterId, GameFactory> = {
  keys: keysGame,
  drive: driveGame,
  path: pathGame,
  tap: tapGame,
  give: giveGame,
  count: countGame,
  pattern: patternGame,
  syll: syllGame,
  jump: jumpGame,
};

const stage = document.getElementById('stage')!;
const band = document.getElementById('band')!;
const bandText = band.querySelector('.text') as HTMLElement;
const bandStars = band.querySelector('.stars') as HTMLElement;

let scene: HTMLElement = el('div', 'scene', null);
let runId = 0; // cambia al abortar: las esperas pendientes dejan de continuar
let current: Game | null = null;
let skip: (() => void) | null = null;
let relevel: ((delta: number) => void) | null = null;
let playing = false;
let wasFullscreen = false;

// ------------------------------------------------------------- Escenario

function fit() {
  const k = Math.min(innerWidth / W, innerHeight / H);
  stage.style.transform = `translate(-50%, -50%) scale(${k})`;
}
addEventListener('resize', fit);
fit();

function newScene(cls: string): HTMLElement {
  scene.remove();
  scene = el('div', `scene ${cls}`);
  stage.insertBefore(scene, band);
  return scene;
}

function setBand(text: string | null) {
  band.hidden = text === null;
  bandText.textContent = text ?? '';
  bandStars.replaceChildren();
}

function setStars(n: number, total: number) {
  if (bandStars.childElementCount !== total) {
    bandStars.replaceChildren();
    for (let i = 0; i < total; i++) el('span', '', bandStars, '⭐');
  }
  [...bandStars.children].forEach((c, i) => c.classList.toggle('on', i < n));
}

/** Aviso breve para el adulto. */
function toast(text: string) {
  stage.querySelector('.toast')?.remove();
  const t = el('div', 'toast', stage, text);
  setTimeout(() => t.remove(), 2800);
}

function firework(parent: HTMLElement, x = rand(200, W - 200), y = rand(220, 520)) {
  burst(parent, x, y, 26, 280);
  sfx.boom();
}

// ------------------------------------------------------ Controles de adulto

addEventListener(
  'keydown',
  (e) => {
    if (!playing) return;
    e.preventDefault(); // ninguna tecla debe sacar al niño del juego
    if (e.ctrlKey && e.key === 'ArrowRight') {
      e.stopImmediatePropagation();
      skip?.();
    } else if (e.ctrlKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.stopImmediatePropagation();
      relevel?.(e.key === 'ArrowUp' ? 1 : -1);
    } else if (e.ctrlKey && e.key === 'Enter') {
      e.stopImmediatePropagation();
      showStart();
    }
  },
  true,
);
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('mousedown', (e) => e.button === 1 && e.preventDefault());
addEventListener('dragstart', (e) => e.preventDefault());

// Mantener Esc pulsado sale de pantalla completa: eso devuelve a la pantalla inicial.
document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement) wasFullscreen = true;
  else if (wasFullscreen) {
    wasFullscreen = false;
    if (playing) showStart();
  }
});

async function enterKiosk() {
  unlockAudio();
  if (!settings.fullscreen) return;
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    // Con el teclado bloqueado, teclas como Esc, Alt+Tab o Windows llegan al juego.
    await (navigator as unknown as { keyboard?: { lock?: () => Promise<void> } }).keyboard?.lock?.();
  } catch {
    /* sin pantalla completa el juego funciona igual */
  }
}

// ---------------------------------------------------------- Pantalla inicial

const LANG_LABEL: Record<Lang, string> = { es: 'Castellano', ca: 'Català', en: 'English' };

/** "nivel 3 de 18: elige el grupo con la cantidad pedida..." */
function levelLabel(ch: ChapterId, lang: Lang): string {
  const lv = levelOf(ch, lang);
  return `nivel ${lv + 1} de ${SKILLS[ch].max + 1}: ${GAME_INFO[ch].level(lv)}`;
}

function showStart() {
  runId++;
  current?.stop();
  current = null;
  skip = null;
  relevel = null;
  playing = false;
  stopVoice();
  setBand(null);

  const sc = newScene('start');
  el('div', 'decor sun emoji', sc, '☀️');
  el('h1', 'title', sc, 'Bip');
  el('p', 'subtitle', sc, 'y la fiesta de la granja');

  const play = el('button', 'play', sc);
  let hero = makeBip(play, 236, 150, 134);
  el('span', 'play-badge', play, '▶');

  // Protagonista: el niño elige forma (a la izquierda del botón) y color (a la derecha) con el ratón.
  const avatarGrid = el('div', 'pick avatars', sc);
  const colourGrid = el('div', 'pick colours', sc);
  const thumbs: HTMLElement[] = [];
  for (const a of AVATARS) {
    const b = el('button', `pbtn${a.id === settings.avatar ? ' sel' : ''}`, avatarGrid);
    b.title = a.name;
    thumbs.push(makeBip(b, 74, 46, 37, a.id));
    b.onclick = () => {
      settings.avatar = a.id;
      save();
      avatarGrid.querySelectorAll('.pbtn').forEach((x) => x.classList.toggle('sel', x === b));
      hero.remove();
      hero = makeBip(play, 236, 150, 134);
      play.prepend(hero);
      hero.animate([{ scale: '0.6' }, { scale: '1.12' }, { scale: '1' }], { duration: 350, easing: 'ease-out' });
      sfx.pop();
    };
  }
  for (const k of BIP_COLOURS) {
    const b = el('button', `cbtn${k.id === settings.colour ? ' sel' : ''}`, colourGrid);
    b.title = k.name;
    b.style.background = k.c[0];
    b.style.borderColor = k.c[1];
    b.onclick = () => {
      settings.colour = k.id;
      save();
      colourGrid.querySelectorAll('.cbtn').forEach((x) => x.classList.toggle('sel', x === b));
      for (const t of [hero, ...thumbs]) paintBip(t, k.id);
      hero.animate([{ scale: '1' }, { scale: '1.12' }, { scale: '1' }], { duration: 300, easing: 'ease-out' });
      sfx.pop();
    };
  }
  let plan: Planned[] = [];
  play.onclick = () => void run(plan.map((p) => p.ch), true);

  const parents = el('button', 'btn to-parents', sc, '👪 Zona de padres');
  parents.onclick = () => {
    stopVoice();
    showParents(newScene('parents'), showStart);
  };

  const panel = el('div', 'panel', sc);

  const langRow = el('div', 'row', panel);
  el('span', 'label', langRow, 'Idioma');
  const voiceInfo = el('p', 'info', null);
  const refreshVoice = () => {
    const name = voiceName(settings.lang);
    const idioma = LANG_LABEL[settings.lang].toLowerCase();
    voiceInfo.textContent = name
      ? `Voz: ${name}`
      : /Edg\//.test(navigator.userAgent)
        ? `No hay voz en ${idioma} y el juego no hablará. Las voces naturales de Edge necesitan internet; si lo hay, espera unos segundos a que carguen.`
        : `Este navegador no tiene voz en ${idioma} y el juego no hablará. Ábrelo en Microsoft Edge con internet: trae voces naturales en castellano, catalán e inglés.`;
    voiceInfo.classList.toggle('warn', !name);
  };
  (Object.keys(LANG_LABEL) as Lang[]).forEach((l) => {
    const b = el('button', `btn${l === settings.lang ? ' sel' : ''}`, langRow, LANG_LABEL[l]);
    b.onclick = () => {
      settings.lang = l;
      save();
      langRow.querySelectorAll('.btn').forEach((x) => x.classList.toggle('sel', x === b));
      refreshVoice();
      refreshPlan();
    };
  });

  // Pantalla y narrador comparten fila: el panel tiene que caber entero bajo el botón de jugar.
  const optRow = el('div', 'row', panel);
  const screenRow = el('div', 'group', optRow);
  el('span', 'label', screenRow, 'Pantalla');
  const screens = [
    [true, '⛶ Completa'],
    [false, '🗔 Ventana'],
  ] as const;
  for (const [full, label] of screens) {
    const b = el('button', `btn${full === settings.fullscreen ? ' sel' : ''}`, screenRow, label);
    b.onclick = () => {
      settings.fullscreen = full;
      save();
      screenRow.querySelectorAll('.btn').forEach((x) => x.classList.toggle('sel', x === b));
      if (full) void enterKiosk();
      else if (document.fullscreenElement) void document.exitFullscreen();
    };
  }

  const narRow = el('div', 'group', optRow);
  el('span', 'label', narRow, 'La historia');
  const narrators = [
    ['parent', '📖 La leo yo'],
    ['voice', '🔊 La lee la voz'],
  ] as const;
  for (const [id, label] of narrators) {
    const b = el('button', `btn${id === settings.narrator ? ' sel' : ''}`, narRow, label);
    b.onclick = () => {
      settings.narrator = id;
      save();
      narRow.querySelectorAll('.btn').forEach((x) => x.classList.toggle('sel', x === b));
    };
  }

  const gameRow = el('div', 'row games', panel);
  el('span', 'label', gameRow, 'Solo un juego');
  const gameButtons = el('div', 'wrap', gameRow);
  for (const id of STORY) {
    el('button', 'btn', gameButtons, gameLabel(id)).onclick = () => {
      if (available(settings.lang).includes(id)) void run([id], false);
      else toast(`${gameLabel(id)} solo está en castellano y necesita una voz en ese idioma`);
    };
  }

  // La historia de cada día la elige el juego según lo que más conviene practicar (ver core/plan.ts).
  const planInfo = el('p', 'info', panel);
  const refreshPlan = () => {
    plan = planStory(settings.lang);
    planInfo.textContent = `Historia de hoy: ${plan.map((p) => gameLabel(p.ch)).join(' · ')}. El porqué y los progresos, en la zona de padres.`;
  };
  refreshPlan();
  panel.appendChild(voiceInfo);
  refreshVoice();
  onVoices(() => {
    if (!voiceInfo.isConnected) return;
    refreshVoice();
    refreshPlan();
  });
  el('p', 'info', panel, `Salir: mantén Esc  ·  Ctrl+→ capítulo siguiente  ·  Ctrl+↑ / Ctrl+↓ nivel  ·  Ctrl+Intro vuelve aquí  ·  Versión ${__BUILD__}`);

  // Red de seguridad: si algún texto ocupa más líneas de las previstas, el panel se encoge en vez de salirse.
  const fit = () => {
    const room = H - panel.offsetTop - 12;
    panel.style.scale = panel.offsetHeight > room ? String(room / panel.offsetHeight) : '';
  };
  fit();
  new ResizeObserver(fit).observe(panel);
}

// ------------------------------------------------------------------ Historia

async function run(chapters: ChapterId[], full: boolean) {
  const id = ++runId;
  playing = true;
  void enterKiosk();
  for (const ch of chapters) {
    await driveBy();
    if (id !== runId) return;
    await playChapter(ch);
    if (id !== runId) return;
    await celebrate(ch);
    if (id !== runId) return;
  }
  if (!full) return showStart();
  await party();
  if (id !== runId) return;
  sleep();
}

/** Bip cruza la pantalla camino del siguiente capítulo. */
async function driveBy() {
  setBand(null);
  const sc = newScene('road passing');
  el('div', 'hills', sc);
  el('div', 'roadway', sc);
  el('div', 'dashes', sc);
  const bip = makeBip(sc, 300, -200, 655);
  bip.classList.add('moving');
  bip.animate([{ left: '-200px' }, { left: `${W + 200}px` }], { duration: 2200, easing: 'ease-in-out', fill: 'forwards' });
  sfx.whoosh();
  await wait(2300);
}

/** Decorado de la página de historia de cada capítulo. */
const STORY_SCENE: Record<ChapterId, string> = {
  keys: 'garage',
  drive: 'meadow',
  path: 'meadow',
  tap: 'farm',
  give: 'farm',
  count: 'farm',
  pattern: 'farm',
  syll: 'farm',
  jump: 'road',
};

/** El texto cambia cuando el niño ha subido de nivel y Bip ya pide cosas concretas. */
function chapterText(ch: ChapterId, lang: Lang): string {
  const lv = levelOf(ch, lang);
  if (ch === 'keys') return heroText((lv > 0 ? KEYS_ASK_TEXT : CHAPTER_TEXT.keys)[lang], lang, settings.avatar, settings.colour);
  if (ch === 'drive' && lv > 0) return DRIVE_ASK_TEXT[lang];
  if (ch === 'tap' && lv > 0 && canAsk(lang)) return (lv >= TAP_DRAG_FROM ? TAP_DRAG_TEXT : TAP_FIND_TEXT)[lang];
  if (ch === 'give' && lv > 0) return (lv >= GIVE_DRAG_FROM ? GIVE_DRAG_TEXT : GIVE_BUTTON_TEXT)[lang];
  if (ch === 'syll' && lv >= 4) return SYLL_READ_TEXT[lang];
  return CHAPTER_TEXT[ch][lang];
}

/**
 * Un capítulo tiene dos partes separadas: primero la página de historia, que se
 * lee con calma y sin nada que tocar salvo el botón de seguir, y después el juego.
 */
function playChapter(ch: ChapterId): Promise<void> {
  return new Promise((resolve) => {
    const lang = settings.lang;
    const page = new Scope();
    let game: Game | null = null;
    let ended = false;
    let startedAt = 0;
    // Tiempo de juego del capítulo, para el informe (con tope, por si se queda la pantalla abierta).
    const logTime = () => {
      if (startedAt) recordTime(Math.min(performance.now() - startedAt, 10 * 60000));
      startedAt = 0;
    };
    const finish = () => {
      if (ended) return;
      ended = true;
      logTime();
      skip = null;
      relevel = null;
      current = null;
      page.dispose();
      game?.stop();
      resolve();
    };
    const startGame = () => {
      if (ended) return;
      page.dispose();
      game?.stop();
      logTime();
      startedAt = performance.now();
      stopVoice();
      const root = newScene('');
      setBand(chapterText(ch, lang));
      const done = () => {
        if (!ended) recordChapter(ch);
        finish();
      };
      game = GAMES[ch]({ root, lang, done, progress: setStars });
    };
    current = {
      stop: () => {
        logTime();
        page.dispose();
        game?.stop();
      },
    };
    skip = finish;
    // El adulto corrige el nivel a mano: el juego vuelve a empezar con el nuevo.
    relevel = (delta) => {
      nudge(ch, lang, delta);
      startGame();
      toast(`${gameLabel(ch)}: ${levelLabel(ch, lang)}`);
    };

    const text = chapterText(ch, lang);
    const sc = newScene(`${STORY_SCENE[ch]} story`);
    setBand(text);
    const bip = makeBip(sc, 520, W / 2, 590);
    if (ch === 'keys') bip.classList.add('asleep');
    el('button', 'next', sc, '▶').onclick = startGame;
    page.on<KeyboardEvent>(window, 'keydown', (e) => e.key === 'Enter' && !e.ctrlKey && !e.repeat && startGame());
    // Si lee la voz, el juego empieza solo al terminar; si lee el adulto, cuando pulse el botón (o Intro).
    if (settings.narrator === 'voice' && voiceName(lang)) void say(text, lang).then(() => page.timeout(startGame, 700));
  });
}

async function celebrate(ch: ChapterId) {
  sfx.fanfare();
  void say(DONE_TEXT[ch][settings.lang], settings.lang);
  for (let i = 0; i < 3; i++) {
    burst(scene, rand(200, W - 200), rand(250, 600), 22, 280);
    await wait(450);
  }
  await wait(1100);
}

/** Final de la historia: fiesta con fuegos artificiales que el niño puede lanzar. */
function party(): Promise<void> {
  return new Promise((resolve) => {
    const s = new Scope();
    const lang = settings.lang;
    const sc = newScene('party');
    setBand(PARTY_TEXT[lang]);
    if (settings.narrator === 'voice') void say(PARTY_TEXT[lang], lang);
    shuffle(ANIMALS)
      .slice(0, 6)
      .forEach((a, i) => {
        const d = el('div', 'dancer emoji', sc, a.emoji);
        d.style.left = `${180 + i * 250}px`;
        d.style.animationDelay = `${-i * 0.17}s`;
      });
    makeBip(sc, 300, W / 2, 790);
    const layer = el('div', 'layer', sc);
    s.interval(() => firework(layer), 900);
    s.on<KeyboardEvent>(window, 'keydown', (e) => !e.repeat && firework(layer));
    s.on<PointerEvent>(sc, 'pointerdown', (e) => {
      const p = stagePoint(e);
      firework(layer, p.x, p.y);
    });
    let ended = false;
    const finish = () => {
      if (ended) return;
      ended = true;
      skip = null;
      current = null;
      s.dispose();
      resolve();
    };
    current = { stop: () => s.dispose() };
    skip = finish;
    s.timeout(finish, 20000);
  });
}

/** Bip se duerme: la sesión termina aquí y el juego deja de responder al niño. */
function sleep() {
  recordStory();
  const lang = settings.lang;
  const sc = newScene('night');
  const sleepText = heroText(SLEEP_TEXT[lang], lang, settings.avatar, settings.colour);
  setBand(sleepText);
  el('div', 'decor moon emoji', sc, '🌙');
  for (let i = 0; i < 18; i++) {
    const st = el('div', 'decor twinkle emoji', sc, '✨');
    st.style.left = `${rand(40, W - 40)}px`;
    st.style.top = `${rand(190, 520)}px`;
    st.style.animationDelay = `${-rand(0, 3)}s`;
  }
  el('div', 'arch', sc);
  makeBip(sc, 400, W / 2, 715).classList.add('asleep');
  el('div', 'zzz emoji', sc, '💤');
  sfx.lullaby();
  if (settings.narrator === 'voice') void say(sleepText, lang);
}

showStart();

// El navegador solo permite entrar en pantalla completa tras un gesto: se entra con el primer clic o tecla.
function firstGesture(e: Event) {
  // Si el primer clic es para elegir "Ventana", no tiene sentido entrar antes en pantalla completa.
  if (e.target instanceof Element && e.target.closest('.screen-row')) return;
  removeEventListener('pointerdown', firstGesture, true);
  removeEventListener('keydown', firstGesture, true);
  void enterKiosk();
}
addEventListener('pointerdown', firstGesture, true);
addEventListener('keydown', firstGesture, true);

// Instalada como aplicación: funciona sin conexión y se actualiza sola al publicar una versión nueva.
if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => undefined);
}
