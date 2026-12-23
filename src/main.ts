import './style.css';
import { ANIMALS, BYE, CHAPTER_TEXT, PARTY_TEXT, PRAISE, SLEEP_TEXT, STORY, TAP_FIND_TEXT } from './content';
import { sfx, unlockAudio } from './core/audio';
import { makeBip } from './core/bip';
import { burst, el, H, pick, rand, Scope, shuffle, stagePoint, W, wait } from './core/fx';
import { FIND_AFTER, knownAnimals, recordChapter, recordStory, save, settings, stats } from './core/store';
import { onVoices, say, stopVoice, voiceName } from './core/voice';
import { driveGame } from './games/drive';
import { jumpGame } from './games/jump';
import { keysGame } from './games/keys';
import { tapGame } from './games/tap';
import type { ChapterId, Game, GameFactory, Lang } from './types';

const GAMES: Record<ChapterId, GameFactory> = { keys: keysGame, drive: driveGame, tap: tapGame, jump: jumpGame };

const stage = document.getElementById('stage')!;
const band = document.getElementById('band')!;
const bandText = band.querySelector('.text') as HTMLElement;
const bandStars = band.querySelector('.stars') as HTMLElement;

let scene: HTMLElement = el('div', 'scene', null);
let runId = 0; // cambia al abortar: las esperas pendientes dejan de continuar
let current: Game | null = null;
let skip: (() => void) | null = null;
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
const GAME_LABEL: Record<ChapterId, string> = {
  keys: '⌨️ Teclas',
  drive: '🖱️ Conducir',
  tap: '👆 Tocar',
  jump: '⬆️ Saltar',
};

function showStart() {
  runId++;
  current?.stop();
  current = null;
  skip = null;
  playing = false;
  stopVoice();
  setBand(null);

  const sc = newScene('start');
  el('div', 'decor sun emoji', sc, '☀️');
  el('h1', 'title', sc, 'Bip');
  el('p', 'subtitle', sc, 'y la fiesta de la granja');

  const play = el('button', 'play', sc);
  makeBip(play, 270, 170, 152);
  el('span', 'play-badge', play, '▶');
  play.onclick = () => void run(STORY, true);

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
      refreshProgress();
    };
  });

  const screenRow = el('div', 'row screen-row', panel);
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

  const narRow = el('div', 'row', panel);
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

  const gameRow = el('div', 'row', panel);
  el('span', 'label', gameRow, 'Solo un juego');
  for (const id of STORY) el('button', 'btn', gameRow, GAME_LABEL[id]).onclick = () => void run([id], false);

  const progressInfo = el('p', 'info', panel);
  const refreshProgress = () => {
    const last = stats.lastPlayed ? new Date(stats.lastPlayed).toLocaleDateString('es-ES') : 'todavía no ha jugado';
    const known = knownAnimals(settings.lang);
    progressInfo.textContent =
      `Progreso: ${stats.stories} ${stats.stories === 1 ? 'historia completa' : 'historias completas'} · ${stats.jumps} charcos saltados · última partida: ${last}` +
      (known.length ? ` · reconoce en ${LANG_LABEL[settings.lang].toLowerCase()}: ${known.join(' ')}` : '');
  };
  refreshProgress();
  panel.appendChild(voiceInfo);
  refreshVoice();
  onVoices(() => voiceInfo.isConnected && refreshVoice());
  el('p', 'info', panel, `Para salir: mantén pulsada la tecla Esc.  ·  Ctrl + → pasa al capítulo siguiente.  ·  Ctrl + Intro vuelve aquí.  ·  Versión ${__BUILD__}`);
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
    await celebrate();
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

function playChapter(ch: ChapterId): Promise<void> {
  return new Promise((resolve) => {
    const lang = settings.lang;
    const text = ch === 'tap' && stats.taps >= FIND_AFTER ? TAP_FIND_TEXT[lang] : CHAPTER_TEXT[ch][lang];
    const root = newScene('');
    setBand(text);
    const intro = settings.narrator === 'voice' ? say(text, lang) : Promise.resolve();
    let ended = false;
    const finish = () => {
      if (ended) return;
      ended = true;
      skip = null;
      current = null;
      game.stop();
      resolve();
    };
    const done = () => {
      if (!ended) recordChapter(ch);
      finish();
    };
    const game = GAMES[ch]({ root, lang, intro, done, progress: setStars });
    current = game;
    skip = finish;
  });
}

async function celebrate() {
  sfx.fanfare();
  void say(pick(PRAISE[settings.lang]), settings.lang);
  for (let i = 0; i < 5; i++) {
    burst(scene, rand(200, W - 200), rand(250, 600), 22, 280);
    await wait(380);
  }
  await wait(700);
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
  setBand(SLEEP_TEXT[lang]);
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
  void say(settings.narrator === 'voice' ? SLEEP_TEXT[lang] : BYE[lang], lang);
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
