// Zona de padres: informe de cómo va el niño, qué le sale bien, qué conviene
// reforzar, qué va a proponer el juego y qué se puede hacer sin pantalla.
// Todo sale de lo que el juego anota al jugar (core/levels.ts y core/store.ts).

import { STORY } from './content';
import { el } from './core/fx';
import { itemStats, levelOf, recentRate, skillOf, SKILLS } from './core/levels';
import { daysSince, levelTrend, planStory, played, type Why } from './core/plan';
import { settings, stats, today } from './core/store';
import { GAME_INFO, gameLabel } from './games/info';
import type { ChapterId, Lang } from './types';

const LANG_NAME: Record<Lang, string> = { es: 'castellano', ca: 'catalán', en: 'inglés' };

type Status = 'new' | 'free' | 'few' | 'strong' | 'steady' | 'weak';

const STATUS_LABEL: Record<Status, string> = {
  new: 'Sin estrenar',
  free: 'Explorando',
  few: 'Pocos datos',
  strong: 'Punto fuerte',
  steady: 'En marcha',
  weak: 'Para reforzar',
};

interface Row {
  ch: ChapterId;
  lang: Lang;
  name: string;
  status: Status;
  level: number;
  max: number;
  /** Aciertos a la primera en los últimos intentos. */
  recent: { n: number; rate: number } | null;
  trend: number;
  strong: string[];
  weak: string[];
  since: number | null;
}

const pct = (rate: number) => `${Math.round(rate * 100)} %`;
/** Pone en minúscula solo la primera letra, para encajar una frase dentro de otra. */
const lower = (t: string) => t[0].toLowerCase() + t.slice(1);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Números en orden numérico; lo demás, alfabético. */
function sorted(items: string[]): string[] {
  return [...items].sort((a, b) => (isNaN(Number(a)) || isNaN(Number(b)) ? a.localeCompare(b, 'es') : Number(a) - Number(b)));
}

function row(ch: ChapterId, lang: Lang): Row {
  const recent = recentRate(ch, lang);
  const trend = levelTrend(ch, lang);
  const isPlayed = ch === 'tap' ? !!skillOf(ch, lang) : played(ch, lang);
  let status: Status;
  if (!isPlayed) status = 'new';
  else if (!recent) status = levelOf(ch, lang) === 0 ? 'free' : 'few';
  else if (recent.n < 6) status = 'few';
  else if (recent.rate < 0.65 || trend < 0) status = 'weak';
  else if (recent.rate >= 0.85 || trend > 0) status = 'strong';
  else status = 'steady';
  const items = itemStats(ch, lang);
  return {
    ch,
    lang,
    name: gameLabel(ch) + (ch === 'tap' ? ` (${LANG_NAME[lang]})` : ''),
    status,
    level: levelOf(ch, lang),
    max: SKILLS[ch].max,
    recent,
    trend,
    strong: sorted(items.strong),
    weak: sorted(items.weak),
    since: isPlayed ? daysSince(ch, lang) : null,
  };
}

/** Una fila por juego; "Tocar" tiene una por cada idioma en el que se ha jugado. */
function rows(): Row[] {
  const out: Row[] = [];
  for (const ch of STORY) {
    if (ch !== 'tap') out.push(row(ch, settings.lang));
    else for (const l of ['es', 'ca', 'en'] as Lang[]) if (l === settings.lang || skillOf('tap', l)) out.push(row('tap', l));
  }
  return out;
}

function trendText(trend: number): string {
  if (trend > 0) return `ha subido ${plural(trend, 'nivel', 'niveles')} esta semana`;
  if (trend < 0) return `ha bajado ${plural(-trend, 'nivel', 'niveles')} esta semana`;
  return '';
}

function summary(r: Row): string {
  const parts: string[] = [];
  if (r.recent) parts.push(`acierta a la primera el ${pct(r.recent.rate)} de las últimas ${r.recent.n} veces`);
  if (r.trend) parts.push(trendText(r.trend));
  return parts.join(' y ');
}

const WHY_TEXT: Record<Why, (r: Row) => string> = {
  new: () => 'juego nuevo: todavía no lo ha probado',
  weak: (r) => `refuerzo${r.recent ? `: acierta a la primera el ${pct(r.recent.rate)} de las últimas veces` : ''}${r.trend < 0 ? ' y ha bajado de nivel' : ''}`,
  due: (r) => `repaso: hace ${plural(r.since ?? 0, 'día', 'días')} que no lo juega`,
  keep: () => 'para mantener lo que ya le sale',
};

function section(parent: HTMLElement, title: string, hint?: string): HTMLElement {
  const sec = el('section', '', parent);
  el('h2', '', sec, title);
  if (hint) el('p', 'hint', sec, hint);
  return sec;
}

function bullets(parent: HTMLElement, items: string[], empty: string) {
  if (!items.length) return void el('p', 'hint', parent, empty);
  const ul = el('ul', '', parent);
  for (const t of items) el('li', '', ul, t);
}

function dayStats() {
  const keys = Object.keys(stats.days).filter((k) => (Date.parse(today()) - Date.parse(k)) / 86400000 < 14 && stats.days[k].ms > 0);
  const minutes = (ms: number) => Math.round(ms / 60000);
  const total = keys.reduce((sum, k) => sum + stats.days[k].ms, 0);
  return {
    played: keys.length,
    today: minutes(stats.days[today()]?.ms ?? 0),
    average: keys.length ? minutes(total / keys.length) : 0,
  };
}

/** Dibuja el informe dentro de `sc`. `back` vuelve a la pantalla inicial. */
export function showParents(sc: HTMLElement, back: () => void) {
  const head = el('header', 'phead', sc);
  el('button', 'btn', head, '← Volver').onclick = back;
  el('h1', '', head, '👪 Zona de padres');
  el('span', 'hint', head, 'Los datos solo están en este ordenador.');

  const page = el('div', 'report', sc);
  const all = rows();
  const lang = settings.lang;

  // ------------------------------------------------------------- Resumen
  const d = dayStats();
  const sum = section(page, 'Resumen');
  const tiles = el('div', 'tiles', sum);
  const tile = (value: string, label: string) => {
    const t = el('div', 'ptile', tiles);
    el('b', '', t, value);
    el('span', '', t, label);
  };
  tile(String(d.played), 'días jugados de los últimos 14');
  tile(`${d.today} min`, 'de juego hoy');
  tile(`${d.average} min`, 'de media por día jugado');
  tile(String(stats.stories), stats.stories === 1 ? 'historia completa' : 'historias completas');
  el(
    'p',
    'hint',
    sum,
    d.today > 20
      ? 'Hoy ya lleva más de 20 minutos. Rinde más repartir el juego en ratos cortos de días distintos que alargar una sesión.'
      : 'Lo que mejor funciona a esta edad son ratos cortos (5-15 minutos), en días distintos y con un adulto al lado comentando lo que pasa.',
  );

  // ------------------------------------------- Puntos fuertes y a reforzar
  const strong = all.filter((r) => r.status === 'strong');
  const weak = all.filter((r) => r.status === 'weak');
  const cols = el('div', 'cols', page);
  const sStrong = section(cols, '💪 Puntos fuertes');
  bullets(
    sStrong,
    strong.map((r) => `${r.name}: ${summary(r)}. Ahora: ${lower(GAME_INFO[r.ch].level(r.level))}.`),
    'Todavía no hay datos suficientes. Hacen falta al menos seis preguntas en un juego para valorarlo.',
  );
  const sWeak = section(cols, '🌱 Para reforzar');
  const weakLines = weak.map((r) => `${r.name}: ${summary(r)}.${r.weak.length ? ` Le cuestan ${GAME_INFO[r.ch].items ?? 'estos'}: ${r.weak.join(', ')}.` : ''}`);
  // Contenidos sueltos que le cuestan dentro de juegos que, en conjunto, van bien.
  for (const r of all) {
    if (r.status !== 'weak' && r.weak.length) weakLines.push(`${r.name} va bien en conjunto, pero le cuestan ${GAME_INFO[r.ch].items ?? 'estos'}: ${r.weak.join(', ')}.`);
  }
  bullets(sWeak, weakLines, strong.length ? 'Nada destacable ahora mismo: ningún juego le está costando.' : 'Todavía no hay datos suficientes.');
  if (weakLines.length) {
    el('p', 'hint', sWeak, 'El juego ya ha bajado la dificultad donde hacía falta, propondrá estos juegos más a menudo y repetirá lo que le cuesta dentro de cada uno.');
  }

  // ----------------------------------------------------------- Juego a juego
  const sGames = section(page, 'Juego a juego', 'Cada juego sube de nivel tras tres aciertos seguidos a la primera y baja tras dos fallos seguidos.');
  const table = el('table', '', sGames);
  const trh = el('tr', '', el('thead', '', table));
  for (const h of ['Juego', 'Qué trabaja', 'Nivel y qué hace ahora', 'Aciertos a la primera', 'Detalle', 'Última vez']) el('th', '', trh, h);
  const body = el('tbody', '', table);
  for (const r of all) {
    const info = GAME_INFO[r.ch];
    const tr = el('tr', '', body);
    const c0 = el('td', '', tr);
    el('b', '', c0, r.name);
    el('span', `tag ${r.status}`, c0, STATUS_LABEL[r.status]);
    el('td', '', tr, `${info.area}. ${info.trains}.`);
    const c2 = el('td', '', tr);
    if (r.status === 'new') c2.textContent = `Empezará por: ${lower(info.level(0))}.`;
    else {
      const bar = el('div', 'bar', c2);
      el('i', '', bar).style.width = `${((r.level + 1) / (r.max + 1)) * 100}%`;
      el('div', '', c2, `Nivel ${r.level + 1} de ${r.max + 1}${r.trend ? ` (${trendText(r.trend)})` : ''}. ${info.level(r.level)}.`);
    }
    el('td', '', tr, r.recent ? `${pct(r.recent.rate)} de las últimas ${r.recent.n}` : r.status === 'new' ? '—' : 'Aún sin preguntas');
    const c4 = el('td', '', tr);
    if (r.strong.length) el('div', '', c4, `Le salen bien: ${r.strong.join(', ')}`);
    if (r.weak.length) el('div', 'warn', c4, `Le cuestan: ${r.weak.join(', ')}`);
    if (!r.strong.length && !r.weak.length) c4.textContent = '—';
    el('td', '', tr, r.since === null ? '—' : r.since === 0 ? 'hoy' : r.since === 1 ? 'ayer' : `hace ${r.since} días`);
  }

  // ------------------------------------------------------ Qué hará el juego
  const sPlan = section(
    page,
    'Qué propondrá el juego en la próxima historia',
    `En ${LANG_NAME[lang]}. Cada historia tiene cinco juegos: los nuevos entran de dos en dos y, del resto, van primero los que necesitan refuerzo y los que llevan más días sin jugarse.`,
  );
  bullets(
    sPlan,
    planStory(lang).map((p) => `${gameLabel(p.ch)} — ${WHY_TEXT[p.why](row(p.ch, lang))}`),
    '',
  );
  el('p', 'hint', sPlan, 'Si quieres practicar algo concreto, usa «Solo un juego» en la pantalla inicial. Con Ctrl+↑ o Ctrl+↓ durante un juego subes o bajas su nivel a mano.');

  // ---------------------------------------------------------- Sin pantalla
  const sTips = section(page, 'Ideas para hacer sin pantalla', 'Lo que más ayuda no es jugar más rato, sino llevar lo mismo a la vida diaria.');
  // Primero lo que hay que reforzar, luego los juegos con algún contenido que le cuesta y después el resto.
  const tipFor = [...weak, ...all.filter((r) => r.weak.length), ...all.filter((r) => r.status !== 'new')].filter((r, i, a) => a.findIndex((x) => x.ch === r.ch) === i).slice(0, 4);
  bullets(
    sTips,
    tipFor.map((r) => `${gameLabel(r.ch)}: ${GAME_INFO[r.ch].tip}`),
    'Aparecerán aquí cuando haya jugado un poco.',
  );

  // -------------------------------------------------------------- Lectura
  const sNote = section(page, 'Cómo leer este informe');
  bullets(
    sNote,
    [
      '«Acierto a la primera» es responder bien sin haber fallado antes ni haber recibido la pista. Tras un fallo el juego enseña la respuesta y deja repetir, así que el niño siempre termina, pero ese intento cuenta como fallo.',
      '«Punto fuerte»: 85 % o más de aciertos a la primera, o ha subido de nivel esta semana. «Para reforzar»: menos del 65 %, o ha bajado de nivel. Con menos de seis preguntas no se valora.',
      'Los porcentajes salen de las últimas 20 preguntas de cada juego y de las últimas 5 de cada contenido: con tan pocos datos son una orientación, no una nota.',
      'Un nivel bajo en un juego nuevo no dice nada del niño: todos los juegos empiezan en el nivel más fácil y suben solos.',
    ],
    '',
  );
}
