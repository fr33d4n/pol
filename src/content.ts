// Todo el contenido educativo y los textos, en los tres idiomas.
// Para añadir vocabulario o cambiar la historia solo hay que tocar este archivo.

import type { ChapterId, Lang } from './types';

// ---------------------------------------------------------------- Animales

/** [artículo, nombre] por idioma. */
export interface Animal {
  emoji: string;
  es: [string, string];
  ca: [string, string];
  en: [string, string];
}

export const ANIMALS: Animal[] = [
  { emoji: '🐮', es: ['la', 'vaca'], ca: ['la', 'vaca'], en: ['the', 'cow'] },
  { emoji: '🐷', es: ['el', 'cerdo'], ca: ['el', 'porc'], en: ['the', 'pig'] },
  { emoji: '🐴', es: ['el', 'caballo'], ca: ['el', 'cavall'], en: ['the', 'horse'] },
  { emoji: '🐑', es: ['la', 'oveja'], ca: ["l'", 'ovella'], en: ['the', 'sheep'] },
  { emoji: '🐔', es: ['la', 'gallina'], ca: ['la', 'gallina'], en: ['the', 'hen'] },
  { emoji: '🦆', es: ['el', 'pato'], ca: ["l'", 'ànec'], en: ['the', 'duck'] },
  { emoji: '🐶', es: ['el', 'perro'], ca: ['el', 'gos'], en: ['the', 'dog'] },
  { emoji: '🐱', es: ['el', 'gato'], ca: ['el', 'gat'], en: ['the', 'cat'] },
  { emoji: '🐰', es: ['el', 'conejo'], ca: ['el', 'conill'], en: ['the', 'rabbit'] },
  { emoji: '🐭', es: ['el', 'ratón'], ca: ['el', 'ratolí'], en: ['the', 'mouse'] },
  { emoji: '🐸', es: ['la', 'rana'], ca: ['la', 'granota'], en: ['the', 'frog'] },
  { emoji: '🐐', es: ['la', 'cabra'], ca: ['la', 'cabra'], en: ['the', 'goat'] },
];

/** Se suman a los de la granja cuando el niño ya los reconoce (niveles altos de "Tocar"). */
export const WILD_ANIMALS: Animal[] = [
  { emoji: '🦁', es: ['el', 'león'], ca: ['el', 'lleó'], en: ['the', 'lion'] },
  { emoji: '🐘', es: ['el', 'elefante'], ca: ["l'", 'elefant'], en: ['the', 'elephant'] },
  { emoji: '🦒', es: ['la', 'jirafa'], ca: ['la', 'girafa'], en: ['the', 'giraffe'] },
  { emoji: '🐵', es: ['el', 'mono'], ca: ['el', 'mico'], en: ['the', 'monkey'] },
  { emoji: '🐯', es: ['el', 'tigre'], ca: ['el', 'tigre'], en: ['the', 'tiger'] },
  { emoji: '🐻', es: ['el', 'oso'], ca: ["l'", 'os'], en: ['the', 'bear'] },
  { emoji: '🦓', es: ['la', 'cebra'], ca: ['la', 'zebra'], en: ['the', 'zebra'] },
  { emoji: '🐧', es: ['el', 'pingüino'], ca: ['el', 'pingüí'], en: ['the', 'penguin'] },
  { emoji: '🐊', es: ['el', 'cocodrilo'], ca: ['el', 'cocodril'], en: ['the', 'crocodile'] },
  { emoji: '🐢', es: ['la', 'tortuga'], ca: ['la', 'tortuga'], en: ['the', 'turtle'] },
];

function withArticle(lang: Lang, a: Animal): string {
  const [art, name] = a[lang];
  return art.endsWith("'") ? art + name : `${art} ${name}`;
}

/** "La vaca." */
export function nameIt(lang: Lang, a: Animal): string {
  const s = withArticle(lang, a);
  return s[0].toUpperCase() + s.slice(1) + '.';
}

/** "¿Dónde está la vaca?" */
export function whereIs(lang: Lang, a: Animal): string {
  const s = withArticle(lang, a);
  if (lang === 'es') return `¿Dónde está ${s}?`;
  if (lang === 'ca') return `On és ${s}?`;
  return `Where is ${s}?`;
}

// ------------------------------------------------------------------ Letras

/** Nombre de cada letra escrito tal como se pronuncia, para que la voz no lo lea mal. */
const LETTER_NAMES: Record<Lang, Record<string, string>> = {
  es: {
    A: 'a', B: 'be', C: 'ce', D: 'de', E: 'e', F: 'efe', G: 'ge', H: 'hache', I: 'i', J: 'jota',
    K: 'ka', L: 'ele', M: 'eme', N: 'ene', Ñ: 'eñe', O: 'o', P: 'pe', Q: 'cu', R: 'erre', S: 'ese',
    T: 'te', U: 'u', V: 'uve', W: 'uve doble', X: 'equis', Y: 'i griega', Z: 'zeta', Ç: 'ce cedilla',
  },
  ca: {
    A: 'a', B: 'be', C: 'ce', D: 'de', E: 'e', F: 'efa', G: 'ge', H: 'hac', I: 'i', J: 'jota',
    K: 'ca', L: 'ela', M: 'ema', N: 'ena', Ñ: 'enya', O: 'o', P: 'pe', Q: 'cu', R: 'erra', S: 'essa',
    T: 'te', U: 'u', V: 've baixa', W: 've doble', X: 'ics', Y: 'i grega', Z: 'zeta', Ç: 'ce trencada',
  },
  en: {},
};

export function letterName(lang: Lang, ch: string): string {
  return LETTER_NAMES[lang][ch] ?? ch;
}

/** Una palabra con dibujo para cada letra: [emoji, palabra]. Transportes y animales siempre que se puede. */
const LETTER_WORDS: Record<Lang, Record<string, [string, string]>> = {
  es: {
    A: ['✈️', 'avión'], B: ['🚲', 'bicicleta'], C: ['🚗', 'coche'], D: ['🐬', 'delfín'],
    E: ['🐘', 'elefante'], F: ['🦭', 'foca'], G: ['🐱', 'gato'], H: ['🚁', 'helicóptero'],
    I: ['🏝️', 'isla'], J: ['🦒', 'jirafa'], K: ['🐨', 'koala'], L: ['🦁', 'león'],
    M: ['🏍️', 'moto'], N: ['☁️', 'nube'], O: ['🐻', 'oso'], P: ['🦆', 'pato'],
    Q: ['🧀', 'queso'], R: ['🐸', 'rana'], S: ['☀️', 'sol'], T: ['🚂', 'tren'],
    U: ['🦄', 'unicornio'], V: ['🐮', 'vaca'], Y: ['🛥️', 'yate'], Z: ['🦊', 'zorro'],
  },
  ca: {
    A: ['✈️', 'avió'], B: ['🚲', 'bicicleta'], C: ['🚗', 'cotxe'], D: ['🐬', 'dofí'],
    E: ['🐘', 'elefant'], F: ['🦭', 'foca'], G: ['🐱', 'gat'], H: ['🚁', 'helicòpter'],
    I: ['🏝️', 'illa'], J: ['🧸', 'joguina'], L: ['🦁', 'lleó'], M: ['🏍️', 'moto'],
    N: ['☁️', 'núvol'], O: ['🐻', 'os'], P: ['🐷', 'porc'], R: ['🐭', 'ratolí'],
    S: ['☀️', 'sol'], T: ['🚂', 'tren'], U: ['🦄', 'unicorn'], V: ['🐮', 'vaca'],
    X: ['🐑', 'xai'], Z: ['🦓', 'zebra'],
  },
  en: {
    A: ['✈️', 'aeroplane'], B: ['🚌', 'bus'], C: ['🚗', 'car'], D: ['🐶', 'dog'],
    E: ['🐘', 'elephant'], F: ['🚒', 'fire engine'], G: ['🐐', 'goat'], H: ['🚁', 'helicopter'],
    I: ['🍦', 'ice cream'], J: ['🧃', 'juice'], K: ['🐨', 'koala'], L: ['🦁', 'lion'],
    M: ['🏍️', 'motorbike'], N: ['👃', 'nose'], O: ['🐙', 'octopus'], P: ['🐷', 'pig'],
    Q: ['👸', 'queen'], R: ['🚀', 'rocket'], S: ['☀️', 'sun'], T: ['🚂', 'train'],
    U: ['🦄', 'unicorn'], V: ['🚐', 'van'], W: ['🐋', 'whale'], Y: ['🪀', 'yo-yo'], Z: ['🦓', 'zebra'],
  },
};

export function letterWord(lang: Lang, ch: string): [string, string] | undefined {
  return LETTER_WORDS[lang][ch];
}

/** Letras que flotan en "Conduce": vocales y las primeras consonantes con las que se forman sílabas. */
export const FIRST_LETTERS = ['A', 'E', 'I', 'O', 'U', 'M', 'P', 'L', 'S', 'T'];

// ----------------------------------------------------------------- Historia

export const STORY: ChapterId[] = ['keys', 'drive', 'tap', 'count', 'jump'];

type Texts = Record<Lang, string>;

export const CHAPTER_TEXT: Record<ChapterId, Texts> = {
  keys: {
    es: 'Bip, el coche amarillo, está dormido en su garaje. ¡Hoy hay fiesta en la granja! Pulsa las teclas mágicas para despertarlo.',
    ca: 'En Bip, el cotxe groc, dorm al seu garatge. Avui hi ha festa a la granja! Prem les tecles màgiques per despertar-lo.',
    en: 'Bip, the yellow car, is asleep in his garage. Today there is a party at the farm! Press the magic keys to wake him up.',
  },
  drive: {
    es: '¡Bip ya está despierto! Pero el viento se ha llevado las letras y los números del cartel de la fiesta. Mueve el ratón para conducir a Bip y atraparlos.',
    ca: "En Bip ja està despert! Però el vent s'ha endut les lletres i els números del cartell de la festa. Mou el ratolí per conduir en Bip i atrapar-los.",
    en: 'Bip is awake! But the wind has blown away the letters and numbers from the party sign. Move the mouse to drive Bip and catch them.',
  },
  tap: {
    es: 'Bip ha llegado a la granja. Los animales quieren ir a la fiesta. Toca a cada animal para que suba al remolque.',
    ca: 'En Bip ha arribat a la granja. Els animals volen anar a la festa. Toca cada animal perquè pugi al remolc.',
    en: 'Bip is at the farm. The animals want to go to the party. Click each animal so it hops into the trailer.',
  },
  count: {
    es: 'Para la fiesta hacen falta globos. Escucha cuántos pide Bip y toca el grupo que tiene justo esos.',
    ca: 'Per a la festa calen globus. Escolta quants en demana en Bip i toca el grup que en té justament aquests.',
    en: 'The party needs balloons. Listen to how many Bip asks for and click the group that has exactly that many.',
  },
  jump: {
    es: '¡Todos a bordo! Pero ha llovido y la carretera está llena de charcos. Pulsa la barra grande para que Bip salte.',
    ca: 'Tothom a bord! Però ha plogut i la carretera és plena de bassals. Prem la barra gran perquè en Bip salti.',
    en: 'All aboard! But it has rained and the road is full of puddles. Press the big bar to make Bip jump.',
  },
};

/** Textos de los capítulos cuando el niño ya ha subido de nivel y Bip pide algo concreto. */
export const KEYS_ASK_TEXT: Texts = {
  es: 'Bip, el coche amarillo, está dormido en su garaje. ¡Hoy hay fiesta en la granja! Busca en el teclado la tecla que pide Bip en sueños para despertarlo.',
  ca: 'En Bip, el cotxe groc, dorm al seu garatge. Avui hi ha festa a la granja! Busca al teclat la tecla que demana en Bip en somnis per despertar-lo.',
  en: 'Bip, the yellow car, is asleep in his garage. Today there is a party at the farm! Find on the keyboard the key Bip asks for in his dreams to wake him up.',
};

export const DRIVE_ASK_TEXT: Texts = {
  es: '¡Bip ya está despierto! Pero el viento se ha llevado los números del cartel de la fiesta. Escucha qué número busca Bip y condúcelo hasta él con el ratón.',
  ca: "En Bip ja està despert! Però el vent s'ha endut els números del cartell de la festa. Escolta quin número busca en Bip i porta'l fins a ell amb el ratolí.",
  en: 'Bip is awake! But the wind has blown away the numbers from the party sign. Listen to which number Bip is looking for and drive him to it with the mouse.',
};

export const TAP_FIND_TEXT: Texts = {
  es: 'Bip ha llegado a la granja. Los animales quieren ir a la fiesta. Escucha a quién llama Bip y tócalo para que suba al remolque.',
  ca: "En Bip ha arribat a la granja. Els animals volen anar a la festa. Escolta quin animal crida en Bip i toca'l perquè pugi al remolc.",
  en: 'Bip is at the farm. The animals want to go to the party. Listen to who Bip is calling and click that animal so it hops into the trailer.',
};

export const PARTY_TEXT: Texts = {
  es: '¡Han llegado a la fiesta! Todos bailan y hay fuegos artificiales. ¡Toca lo que quieras para lanzar más!',
  ca: 'Han arribat a la festa! Tothom balla i hi ha focs artificials. Toca el que vulguis per llançar-ne més!',
  en: 'They made it to the party! Everyone is dancing and there are fireworks. Press anything to launch more!',
};

export const SLEEP_TEXT: Texts = {
  es: 'Bip está muy cansado. Vuelve a su garaje y se duerme. ¡Hasta mañana, Bip!',
  ca: "En Bip està molt cansat. Torna al seu garatge i s'adorm. Fins demà, Bip!",
  en: 'Bip is very tired. He drives back to his garage and falls asleep. See you tomorrow, Bip!',
};

// ------------------------------------------------------------ Frases sueltas

/** Lo que dice la voz al terminar cada capítulo: describe lo conseguido. */
export const DONE_TEXT: Record<ChapterId, Texts> = {
  keys: { es: '¡Has despertado a Bip!', ca: 'Has despertat en Bip!', en: 'You woke Bip up!' },
  drive: { es: '¡Los has atrapado todos!', ca: 'Els has atrapat tots!', en: 'You caught them all!' },
  tap: { es: '¡Todos han subido al remolque!', ca: 'Tots han pujat al remolc!', en: 'Everyone is in the trailer!' },
  count: { es: '¡Ya tenemos los globos!', ca: 'Ja tenim els globus!', en: 'We have the balloons!' },
  jump: { es: '¡Has saltado los charcos!', ca: 'Has saltat els bassals!', en: 'You jumped over the puddles!' },
};

// ------------------------------------------------------ Peticiones de Bip

/** "Atrapa el 7" */
export function catchIt(lang: Lang, n: string): string {
  return lang === 'en' ? `Catch number ${n}.` : `Atrapa el ${n}.`;
}

/** "Pulsa la eme" / "Pulsa el 4" */
export function pressIt(lang: Lang, ch: string): string {
  const digit = /\d/.test(ch);
  if (lang === 'es') return digit ? `Pulsa el ${ch}.` : `Pulsa la ${letterName(lang, ch)}.`;
  if (lang === 'ca') return digit ? `Prem el ${ch}.` : `Prem la ${letterName(lang, ch)}.`;
  return `Press ${ch}.`;
}

/** "¿Dónde hay 3 globos?" */
export function whereAre(lang: Lang, n: number): string {
  if (lang === 'es') return n === 1 ? '¿Dónde hay un globo?' : `¿Dónde hay ${n} globos?`;
  if (lang === 'ca') return n === 1 ? 'On hi ha un globus?' : `On hi ha ${n} globus?`;
  return n === 1 ? 'Where is one balloon?' : `Where are ${n} balloons?`;
}

export const HOW_MANY: Texts = { es: '¿Cuántos globos hay?', ca: 'Quants globus hi ha?', en: 'How many balloons are there?' };

/** "Mira, aquí hay 3." */
export function hereAre(lang: Lang, n: number): string {
  if (lang === 'es') return n === 1 ? 'Mira, aquí hay uno.' : `Mira, aquí hay ${n}.`;
  if (lang === 'ca') return n === 1 ? "Mira, aquí n'hi ha un." : `Mira, aquí n'hi ha ${n}.`;
  return n === 1 ? 'Look, here is one.' : `Look, here are ${n}.`;
}

/** "¡Sí, 3!" */
export function yes(lang: Lang, n: number): string {
  return lang === 'es' ? `¡Sí, ${n}!` : lang === 'ca' ? `Sí, ${n}!` : `Yes, ${n}!`;
}

export const JUMP_WORD: Texts = { es: '¡Salta!', ca: 'Salta!', en: 'Jump!' };

export const BYE: Texts = { es: '¡Hasta mañana!', ca: 'Fins demà!', en: 'See you tomorrow!' };
