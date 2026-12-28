// Voz sintética del navegador. Se prefieren las voces neuronales femeninas de Edge
// ("Online (Natural)"), que suenan cálidas; si no existen, se usa la mejor disponible.
// Toda la voz del juego pasa por say(), así que sustituirla por grabaciones propias
// más adelante solo afecta a este archivo.

import type { Lang } from '../types';
import { settings } from './store';

const LOCALE: Record<Lang, string> = { es: 'es-ES', ca: 'ca-ES', en: 'en-GB' };

/** Nombres de voces femeninas preferidas, por orden. */
const PREFERRED: Record<Lang, string[]> = {
  es: ['Elvira', 'Ximena', 'Abril', 'Laura', 'Helena', 'Sabina', 'Google español'],
  ca: ['Joana', 'Alba', 'Herena'],
  en: ['Sonia', 'Libby', 'Maisie', 'Aria', 'Jenny', 'Ava', 'Emma', 'Hazel', 'Susan', 'Zira'],
};

const MALE = /Alvaro|Álvaro|Enric|Ryan|Thomas|Guy|Pablo|Jorge|Raul|Raúl|David|Mark|George|Andrew|Brian|Christopher|Eric|Roger|Steffan/i;

let voices: SpeechSynthesisVoice[] = [];
const listeners: (() => void)[] = [];
const hasTTS = 'speechSynthesis' in window;

function load() {
  voices = speechSynthesis.getVoices();
  for (const l of listeners) l();
}
if (hasTTS) {
  speechSynthesis.addEventListener('voiceschanged', load);
  load();
}

/** Avisa cuando cambia la lista de voces (se cargan de forma asíncrona). */
export function onVoices(fn: () => void) {
  listeners.push(fn);
}

function score(v: SpeechSynthesisVoice, lang: Lang): number {
  const vl = v.lang.replace('_', '-').toLowerCase();
  if (!vl.startsWith(lang)) return -1;
  let s = 1;
  if (vl === LOCALE[lang].toLowerCase()) s += 2;
  if (/natural/i.test(v.name)) s += 10;
  const i = PREFERRED[lang].findIndex((n) => v.name.includes(n));
  if (i >= 0) s += 5 - i * 0.2;
  if (MALE.test(v.name)) s -= 8;
  return s;
}

function pickVoice(lang: Lang): SpeechSynthesisVoice | null {
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = 0;
  for (const v of voices) {
    const s = score(v, lang);
    if (s > bestScore) {
      best = v;
      bestScore = s;
    }
  }
  return best;
}

/** Nombre de la voz que se usará para un idioma, o null si no hay ninguna. */
export function voiceName(lang: Lang): string | null {
  return pickVoice(lang)?.name ?? null;
}

/** La voz del juego va a sonar de verdad: la ha elegido el adulto y existe en ese idioma. */
export const speaks = (lang: Lang) => settings.narrator === 'voice' && !!pickVoice(lang);

/** Alguien puede hacer las preguntas en voz alta: el adulto que lee o la voz del juego. */
export const canAsk = (lang: Lang) => settings.narrator === 'parent' || !!pickVoice(lang);

let capTimer = 0;

/** Cuando lee el adulto, lo que diría la voz se escribe en pantalla para que lo diga él. */
function caption(text: string) {
  if (!/\p{L}{2}/u.test(text)) return; // los números sueltos de un recuento no hace falta escribirlos
  const stage = document.getElementById('stage');
  if (!stage) return;
  let c = stage.querySelector<HTMLElement>('.caption');
  if (!c) {
    c = document.createElement('div');
    c.className = 'caption';
    stage.appendChild(c);
  }
  c.textContent = text;
  clearTimeout(capTimer);
  capTimer = window.setTimeout(() => c.remove(), Math.max(4000, text.length * 110));
}

let token = 0;
const keep = new Set<SpeechSynthesisUtterance>(); // evita que el navegador las libere a medias

/** Dice un texto interrumpiendo lo anterior. La promesa se resuelve al terminar o al ser interrumpido. */
export function say(text: string, lang: Lang): Promise<void> {
  const my = ++token;
  if (settings.narrator === 'parent') {
    // Lee el adulto: el juego no habla, solo suena. Se deja el mismo hueco de tiempo que ocuparía la frase corta.
    if (hasTTS) speechSynthesis.cancel();
    caption(text);
    return new Promise((resolve) => setTimeout(resolve, Math.min(2200, 350 + text.length * 45)));
  }
  return new Promise((resolve) => {
    if (!hasTTS) return void setTimeout(resolve, 450);
    speechSynthesis.cancel();
    // Hablar justo después de cancel() a veces se pierde: se espera un instante.
    setTimeout(() => {
      if (my !== token) return resolve();
      const v = pickVoice(lang);
      // Sin una voz propia del idioma es mejor callar: la voz por defecto del
      // sistema leería el texto con la pronunciación de otro idioma.
      if (!v) return void setTimeout(resolve, 450);
      const u = new SpeechSynthesisUtterance(text);
      u.voice = v;
      u.lang = v.lang;
      u.rate = 0.9;
      u.pitch = 1.05;
      let finished = false;
      const fin = () => {
        if (finished) return;
        finished = true;
        clearTimeout(guard);
        keep.delete(u);
        resolve();
      };
      // Por si el navegador no lanza "end".
      const guard = setTimeout(fin, 2500 + text.length * 110);
      u.onend = fin;
      u.onerror = fin;
      keep.add(u);
      speechSynthesis.speak(u);
    }, 40);
  });
}

export function stopVoice() {
  token++;
  if (hasTTS) speechSynthesis.cancel();
  clearTimeout(capTimer);
  document.querySelector('#stage .caption')?.remove();
}
