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

/** Cosas de la granja que se mezclan con los animales en "Tocar" desde el principio. */
export const FARM_THINGS: Animal[] = [
  { emoji: '🚜', es: ['el', 'tractor'], ca: ['el', 'tractor'], en: ['the', 'tractor'] },
  { emoji: '🪣', es: ['el', 'cubo'], ca: ['la', 'galleda'], en: ['the', 'bucket'] },
  { emoji: '🧹', es: ['la', 'escoba'], ca: ["l'", 'escombra'], en: ['the', 'broom'] },
  { emoji: '🔨', es: ['el', 'martillo'], ca: ['el', 'martell'], en: ['the', 'hammer'] },
  { emoji: '🪜', es: ['la', 'escalera'], ca: ["l'", 'escala'], en: ['the', 'ladder'] },
  { emoji: '🧺', es: ['la', 'cesta'], ca: ['el', 'cistell'], en: ['the', 'basket'] },
  { emoji: '🥚', es: ['el', 'huevo'], ca: ["l'", 'ou'], en: ['the', 'egg'] },
  { emoji: '🌻', es: ['el', 'girasol'], ca: ['el', 'gira-sol'], en: ['the', 'sunflower'] },
  { emoji: '🥕', es: ['la', 'zanahoria'], ca: ['la', 'pastanaga'], en: ['the', 'carrot'] },
  { emoji: '🔔', es: ['la', 'campana'], ca: ['la', 'campana'], en: ['the', 'bell'] },
  { emoji: '🌽', es: ['el', 'maíz'], ca: ['el', 'blat de moro'], en: ['the', 'corn'] },
  { emoji: '🍅', es: ['el', 'tomate'], ca: ['el', 'tomàquet'], en: ['the', 'tomato'] },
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

/** Todos los capítulos, en el orden en que aparecen en la historia. Cada sesión juega solo unos cuantos (ver core/plan.ts). */
export const STORY: ChapterId[] = ['keys', 'drive', 'path', 'tap', 'give', 'count', 'pattern', 'syll', 'jump'];

type Texts = Record<Lang, string>;

export const CHAPTER_TEXT: Record<ChapterId, Texts> = {
  keys: {
    es: 'Bip, {hero}, está dormido en {home}. ¡Hoy hay fiesta en la granja! Pulsa tres teclas mágicas, o tócalo con el ratón, para despertarlo.',
    ca: "En Bip, {hero}, dorm {home}. Avui hi ha festa a la granja! Prem tres tecles màgiques, o toca'l amb el ratolí, per despertar-lo.",
    en: 'Bip, {hero}, is asleep {home}. Today there is a party at the farm! Press three magic keys, or click on him with the mouse, to wake him up.',
  },
  drive: {
    es: '¡Bip ya está despierto! Pero el viento se ha llevado las letras y los números del cartel de la fiesta. Mueve el ratón para llevar a Bip hasta ellos y quédate encima un momento para atraparlos.',
    ca: "En Bip ja està despert! Però el vent s'ha endut les lletres i els números del cartell de la festa. Mou el ratolí per portar en Bip fins a ells i queda-t'hi a sobre un moment per atrapar-los.",
    en: 'Bip is awake! But the wind has blown away the letters and numbers from the party sign. Move the mouse to take Bip to them and stay on top for a moment to catch them.',
  },
  tap: {
    es: 'Bip ha llegado a la granja. Hay que llevar a la fiesta animales y cosas de la granja. Toca cada uno para que suba al remolque.',
    ca: 'En Bip ha arribat a la granja. Cal portar a la festa animals i coses de la granja. Toca cada un perquè pugi al remolc.',
    en: 'Bip is at the farm. Animals and farm things need to go to the party. Click each one so it hops into the trailer.',
  },
  count: {
    es: 'Para la fiesta hacen falta muchas cosas: globos, tomates, zanahorias… Escucha cuántas pide Bip y toca el grupo que tiene justo esas.',
    ca: 'Per a la festa calen moltes coses: globus, tomàquets, pastanagues… Escolta quantes en demana en Bip i toca el grup que en té justament aquestes.',
    en: 'The party needs lots of things: balloons, tomatoes, carrots… Listen to how many Bip asks for and click the group that has exactly that many.',
  },
  path: {
    es: 'El camino a la granja es de casillas con números, pero la lluvia ha borrado los de delante. Mira en qué número está Bip y toca el que viene después para que avance.',
    ca: "El camí cap a la granja és fet de caselles amb números, però la pluja ha esborrat els de davant. Mira a quin número és en Bip i toca el que ve després perquè avanci.",
    en: 'The road to the farm is made of numbered squares, but the rain has washed away the ones ahead. Look at the number Bip is on and click the one that comes next to move him forward.',
  },
  give: {
    es: 'En la fiesta habrá merienda y Bip lleva la fruta. Escucha cuántas pide y tócalas una a una para cargarlas en el remolque.',
    ca: "A la festa hi haurà berenar i en Bip porta la fruita. Escolta quantes en demana i toca-les d'una en una per carregar-les al remolc.",
    en: 'There will be a picnic at the party and Bip is bringing the fruit. Listen to how many he asks for and click them one by one to load them into the trailer.',
  },
  pattern: {
    es: 'Hay que colgar la guirnalda de la fiesta. Mira cómo se repiten los colores y toca el que va en el hueco.',
    ca: 'Cal penjar la garlanda de la festa. Mira com es repeteixen els colors i toca el que va al forat.',
    en: 'It is time to hang the party garland. Look at how the colours repeat and click the one that goes in the gap.',
  },
  syll: {
    es: 'Los amigos de Bip han traído regalos. Escucha por qué sonido empieza el que busca Bip y toca su dibujo.',
    ca: "Els amics d'en Bip han portat regals. Escolta per quin so comença el que busca en Bip i toca'n el dibuix.",
    en: "Bip's friends have brought presents. Listen to the sound the one Bip wants starts with and click its picture.",
  },
  jump: {
    es: '¡Todos a bordo! Pero ha llovido y la carretera está llena de charcos. Pulsa la barra grande para que Bip salte.',
    ca: 'Tothom a bord! Però ha plogut i la carretera és plena de bassals. Prem la barra gran perquè en Bip salti.',
    en: 'All aboard! But it has rained and the road is full of puddles. Press the big bar to make Bip jump.',
  },
};

/** Textos de los capítulos cuando el niño ya ha subido de nivel y Bip pide algo concreto. */
export const KEYS_ASK_TEXT: Texts = {
  es: 'Bip, {hero}, está dormido en {home}. ¡Hoy hay fiesta en la granja! Busca en el teclado la tecla que pide Bip en sueños para despertarlo.',
  ca: 'En Bip, {hero}, dorm {home}. Avui hi ha festa a la granja! Busca al teclat la tecla que demana en Bip en somnis per despertar-lo.',
  en: 'Bip, {hero}, is asleep {home}. Today there is a party at the farm! Find on the keyboard the key Bip asks for in his dreams to wake him up.',
};

export const DRIVE_ASK_TEXT: Texts = {
  es: '¡Bip ya está despierto! Pero el viento se ha llevado los números del cartel de la fiesta. Escucha qué número busca Bip, llévalo con el ratón y quédate encima hasta que explote.',
  ca: "En Bip ja està despert! Però el vent s'ha endut els números del cartell de la festa. Escolta quin número busca en Bip, porta'l amb el ratolí i queda-t'hi a sobre fins que exploti.",
  en: 'Bip is awake! But the wind has blown away the numbers from the party sign. Listen to which number Bip is looking for, take him there with the mouse and stay on top until it pops.',
};

export const TAP_FIND_TEXT: Texts = {
  es: 'Bip ha llegado a la granja. Hay que llevar a la fiesta animales y cosas de la granja. Escucha qué pide Bip y tócalo para que suba al remolque.',
  ca: "En Bip ha arribat a la granja. Cal portar a la festa animals i coses de la granja. Escolta què demana en Bip i toca-ho perquè pugi al remolc.",
  en: 'Bip is at the farm. Animals and farm things need to go to the party. Listen to what Bip asks for and click it so it hops into the trailer.',
};

/** "Tocar" cuando además hay que arrastrar hasta el remolque. */
export const TAP_DRAG_TEXT: Texts = {
  es: 'Bip ha llegado a la granja. Hay que llevar a la fiesta animales y cosas de la granja. Escucha qué pide Bip, agárralo con el ratón y arrástralo hasta el remolque.',
  ca: "En Bip ha arribat a la granja. Cal portar a la festa animals i coses de la granja. Escolta què demana en Bip, agafa-ho amb el ratolí i arrossega-ho fins al remolc.",
  en: 'Bip is at the farm. Animals and farm things need to go to the party. Listen to what Bip asks for, grab it with the mouse and drag it to the trailer.',
};

export const DRAG_IT: Texts = { es: 'Arrástralo hasta el remolque.', ca: 'Arrossega-ho fins al remolc.', en: 'Drag it to the trailer.' };

/** "Cargar" cuando hay que arrastrar. */
export const GIVE_DRAG_TEXT: Texts = {
  es: 'En la fiesta habrá merienda y Bip lleva la fruta. Escucha cuántas pide, arrástralas una a una hasta el remolque y, cuando estén justas, toca el botón verde.',
  ca: "A la festa hi haurà berenar i en Bip porta la fruita. Escolta quantes en demana, arrossega-les d'una en una fins al remolc i, quan hi siguin justes, toca el botó verd.",
  en: 'There will be a picnic at the party and Bip is bringing the fruit. Listen to how many he asks for, drag them one by one to the trailer and, when there are just enough, click the green button.',
};

/** "Cargar" cuando ya tiene que avisar él de que ha terminado. */
export const GIVE_BUTTON_TEXT: Texts = {
  es: 'En la fiesta habrá merienda y Bip lleva la fruta. Escucha cuántas pide, tócalas una a una para cargarlas y, cuando estén justas, toca el botón verde.',
  ca: "A la festa hi haurà berenar i en Bip porta la fruita. Escolta quantes en demana, toca-les d'una en una per carregar-les i, quan hi siguin justes, toca el botó verd.",
  en: 'There will be a picnic at the party and Bip is bringing the fruit. Listen to how many he asks for, click them one by one to load them and, when there are just enough, click the green button.',
};

/** "Sílabas" cuando ya no se dice el sonido y hay que leerlo. */
export const SYLL_READ_TEXT: Texts = {
  es: 'Los amigos de Bip han traído regalos. Lee lo que pone en el cartel y toca el dibujo del regalo que busca Bip.',
  ca: "Els amics d'en Bip han portat regals. Llegeix el que hi diu al cartell i toca el dibuix del regal que busca en Bip.",
  en: "Bip's friends have brought presents. Read what the sign says and click the picture of the present Bip wants.",
};

export const PARTY_TEXT: Texts = {
  es: '¡Han llegado a la fiesta! Todos bailan y hay fuegos artificiales. ¡Toca lo que quieras para lanzar más!',
  ca: 'Han arribat a la festa! Tothom balla i hi ha focs artificials. Toca el que vulguis per llançar-ne més!',
  en: 'They made it to the party! Everyone is dancing and there are fireworks. Press anything to launch more!',
};

export const SLEEP_TEXT: Texts = {
  es: 'Bip está muy cansado. Vuelve a {home} y se duerme. ¡Hasta mañana, Bip!',
  ca: "En Bip està molt cansat. Se'n va a dormir {home}. Fins demà, Bip!",
  en: 'Bip is very tired. Time to go to sleep {home}. See you tomorrow, Bip!',
};

// ------------------------------------------------------------ Frases sueltas

/** Lo que dice la voz al terminar cada capítulo: describe lo conseguido. */
export const DONE_TEXT: Record<ChapterId, Texts> = {
  keys: { es: '¡Has despertado a Bip!', ca: 'Has despertat en Bip!', en: 'You woke Bip up!' },
  drive: { es: '¡Los has atrapado todos!', ca: 'Els has atrapat tots!', en: 'You caught them all!' },
  tap: { es: '¡Todos han subido al remolque!', ca: 'Tots han pujat al remolc!', en: 'Everyone is in the trailer!' },
  count: { es: '¡Ya lo tenemos todo!', ca: 'Ja ho tenim tot!', en: 'We have everything!' },
  path: { es: '¡Bip ha llegado al final del camino!', ca: 'En Bip ha arribat al final del camí!', en: 'Bip reached the end of the road!' },
  give: { es: '¡Ya está todo cargado!', ca: 'Ja està tot carregat!', en: 'Everything is loaded!' },
  pattern: { es: '¡Has terminado la guirnalda!', ca: 'Has acabat la garlanda!', en: 'You finished the garland!' },
  syll: { es: '¡Has encontrado todos los regalos!', ca: 'Has trobat tots els regals!', en: 'You found all the presents!' },
  jump: { es: '¡Has saltado los charcos!', ca: 'Has saltat els bassals!', en: 'You jumped over the puddles!' },
};

// ------------------------------------------------------ Peticiones de Bip

// Las peticiones se dicen con calma y en tono de invitación, no como órdenes.

/** "¿Me llevas hasta el número 7?" */
export function catchIt(lang: Lang, n: string): string {
  if (lang === 'es') return `¿Me llevas hasta el número ${n}?`;
  if (lang === 'ca') return `Em portes fins al número ${n}?`;
  return `Can you take me to number ${n}?`;
}

/** "Ahora busca la letra eme en el teclado y púlsala." */
export function pressIt(lang: Lang, ch: string): string {
  const digit = /\d/.test(ch);
  if (lang === 'es') return digit ? `Ahora busca el número ${ch} en el teclado y púlsalo.` : `Ahora busca la letra ${letterName(lang, ch)} en el teclado y púlsala.`;
  if (lang === 'ca') return digit ? `Ara busca el número ${ch} al teclat i prem-lo.` : `Ara busca la lletra ${letterName(lang, ch)} al teclat i prem-la.`;
  return digit ? `Now find the number ${ch} on the keyboard and press it.` : `Now find the letter ${ch} on the keyboard and press it.`;
}

// -------------------------------------------------------- El protagonista

/** [artículo, nombre, femenino] por idioma, y si duerme en un garaje o en casa. */
const HERO: Record<string, { es: [string, string, boolean]; ca: [string, string, boolean]; en: string; garage: boolean }> = {
  car: { es: ['el', 'coche', false], ca: ['el ', 'cotxe', false], en: 'car', garage: true },
  monster: { es: ['el', 'monster truck', false], ca: ['el ', 'monster truck', false], en: 'monster truck', garage: true },
  tractor: { es: ['el', 'tractor', false], ca: ['el ', 'tractor', false], en: 'tractor', garage: true },
  digger: { es: ['la', 'excavadora', true], ca: ["l'", 'excavadora', true], en: 'digger', garage: true },
  train: { es: ['la', 'locomotora', true], ca: ['la ', 'locomotora', true], en: 'train', garage: true },
  rocket: { es: ['el', 'cohete', false], ca: ['el ', 'coet', false], en: 'rocket', garage: true },
  dino: { es: ['el', 'dinosaurio', false], ca: ['el ', 'dinosaure', false], en: 'dinosaur', garage: false },
  dog: { es: ['el', 'perro', false], ca: ['el ', 'gos', false], en: 'dog', garage: false },
  robot: { es: ['el', 'robot', false], ca: ['el ', 'robot', false], en: 'robot', garage: true },
  dragon: { es: ['el', 'dragón', false], ca: ['el ', 'drac', false], en: 'dragon', garage: false },
};

/** Color en [masculino, femenino]. */
const HERO_COLOUR: Record<string, { es: [string, string]; ca: [string, string]; en: string }> = {
  yellow: { es: ['amarillo', 'amarilla'], ca: ['groc', 'groga'], en: 'yellow' },
  red: { es: ['rojo', 'roja'], ca: ['vermell', 'vermella'], en: 'red' },
  orange: { es: ['naranja', 'naranja'], ca: ['taronja', 'taronja'], en: 'orange' },
  green: { es: ['verde', 'verde'], ca: ['verd', 'verda'], en: 'green' },
  teal: { es: ['turquesa', 'turquesa'], ca: ['turquesa', 'turquesa'], en: 'turquoise' },
  blue: { es: ['azul', 'azul'], ca: ['blau', 'blava'], en: 'blue' },
  purple: { es: ['morado', 'morada'], ca: ['lila', 'lila'], en: 'purple' },
  pink: { es: ['rosa', 'rosa'], ca: ['rosa', 'rosa'], en: 'pink' },
};

/** Rellena {hero} ("el dinosaurio verde") y {home} ("su garaje" / "su casa") según el personaje elegido. */
export function heroText(text: string, lang: Lang, avatar: string, colour: string): string {
  const h = HERO[avatar] ?? HERO.car;
  const c = HERO_COLOUR[colour] ?? HERO_COLOUR.yellow;
  let hero: string;
  let home: string;
  if (lang === 'en') {
    hero = `the ${c.en} ${h.en}`;
    home = h.garage ? 'in his garage' : 'at home';
  } else {
    const [art, noun, fem] = h[lang];
    hero = lang === 'es' ? `${art} ${noun} ${c.es[fem ? 1 : 0]}` : `${art}${noun} ${c.ca[fem ? 1 : 0]}`;
    home = lang === 'es' ? (h.garage ? 'su garaje' : 'su casa') : h.garage ? 'al seu garatge' : 'a casa seva';
  }
  return text.replace('{hero}', hero).replace('{home}', home);
}

/** Cosas que se cuentan: [singular, plural, femenino] por idioma. */
export interface Thing {
  emoji: string;
  es: [string, string, boolean];
  ca: [string, string, boolean];
  en: [string, string];
}

export const THINGS: Thing[] = [
  { emoji: '🎈', es: ['globo', 'globos', false], ca: ['globus', 'globus', false], en: ['balloon', 'balloons'] },
  { emoji: '🍅', es: ['tomate', 'tomates', false], ca: ['tomàquet', 'tomàquets', false], en: ['tomato', 'tomatoes'] },
  { emoji: '🥕', es: ['zanahoria', 'zanahorias', true], ca: ['pastanaga', 'pastanagues', true], en: ['carrot', 'carrots'] },
  { emoji: '🍎', es: ['manzana', 'manzanas', true], ca: ['poma', 'pomes', true], en: ['apple', 'apples'] },
  { emoji: '🥚', es: ['huevo', 'huevos', false], ca: ['ou', 'ous', false], en: ['egg', 'eggs'] },
  { emoji: '🐥', es: ['pollito', 'pollitos', false], ca: ['pollet', 'pollets', false], en: ['chick', 'chicks'] },
  { emoji: '🌻', es: ['girasol', 'girasoles', false], ca: ['gira-sol', 'gira-sols', false], en: ['sunflower', 'sunflowers'] },
  { emoji: '🍓', es: ['fresa', 'fresas', true], ca: ['maduixa', 'maduixes', true], en: ['strawberry', 'strawberries'] },
  { emoji: '🌽', es: ['mazorca', 'mazorcas', true], ca: ['panotxa', 'panotxes', true], en: ['corn cob', 'corn cobs'] },
  { emoji: '🐑', es: ['oveja', 'ovejas', true], ca: ['ovella', 'ovelles', true], en: ['sheep', 'sheep'] },
];

/** "3 tomates" / "una zanahoria" / "dues pomes" */
function amount(lang: Lang, n: number, t: Thing): string {
  if (lang === 'en') return n === 1 ? `one ${t.en[0]}` : `${n} ${t.en[1]}`;
  const [one, many, fem] = t[lang];
  if (n === 1) return `${fem ? 'una' : 'un'} ${one}`;
  return `${lang === 'ca' && n === 2 && fem ? 'dues' : n} ${many}`;
}

/** "¿Dónde hay 3 tomates?" */
export function whereAre(lang: Lang, n: number, t: Thing): string {
  if (lang === 'es') return `¿Dónde hay ${amount(lang, n, t)}?`;
  if (lang === 'ca') return `On hi ha ${amount(lang, n, t)}?`;
  return n === 1 ? `Where is ${amount(lang, n, t)}?` : `Where are ${amount(lang, n, t)}?`;
}

/** "¿Cuántos tomates hay?" */
export function howMany(lang: Lang, t: Thing): string {
  if (lang === 'es') return `¿${t.es[2] ? 'Cuántas' : 'Cuántos'} ${t.es[1]} hay?`;
  if (lang === 'ca') return `${t.ca[2] ? 'Quantes' : 'Quants'} ${t.ca[1]} hi ha?`;
  return `How many ${t.en[1]} are there?`;
}

/** "¿Me pones 3 manzanas en el remolque?" */
export function putIt(lang: Lang, n: number, t: Thing): string {
  if (lang === 'es') return `¿Me pones ${amount(lang, n, t)} en el remolque?`;
  if (lang === 'ca') return `Em poses ${amount(lang, n, t)} al remolc?`;
  return `Can you put ${amount(lang, n, t)} in the trailer?`;
}

/** "Hay 2. Bip quiere 3." */
export function thereAre(lang: Lang, have: number, want: number, t: Thing): string {
  const fem = lang !== 'en' && t[lang][2];
  const f = (k: number) => (k === 1 ? (lang === 'en' ? 'one' : fem ? 'una' : 'uno') : k === 2 && lang === 'ca' && fem ? 'dues' : String(k));
  const one = (k: number) => (lang === 'ca' && k === 1 && !fem ? 'un' : f(k));
  if (lang === 'es') return `${have === 0 ? (fem ? 'No hay ninguna' : 'No hay ninguno') : `Hay ${f(have)}`}. Bip quiere ${f(want)}.`;
  if (lang === 'ca') return `${have === 0 ? "No n'hi ha cap" : `N'hi ha ${one(have)}`}. En Bip en vol ${one(want)}.`;
  return `${have === 0 ? 'There are none' : have === 1 ? 'There is one' : `There are ${have}`}. Bip wants ${f(want)}.`;
}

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

// ------------------------------------------------------------------ Camino

export const WHAT_NEXT: Texts = { es: '¿Qué número viene ahora?', ca: 'Quin número ve ara?', en: 'Which number comes next?' };

// ------------------------------------------------------------------ Cargar

// --------------------------------------------------------------- Guirnalda

export interface Colour {
  emoji: string;
  es: string;
  ca: string;
  en: string;
}

export const COLOURS: Colour[] = [
  { emoji: '🟡', es: 'amarillo', ca: 'groc', en: 'yellow' },
  { emoji: '🔴', es: 'rojo', ca: 'vermell', en: 'red' },
  { emoji: '🔵', es: 'azul', ca: 'blau', en: 'blue' },
  { emoji: '🟢', es: 'verde', ca: 'verd', en: 'green' },
  { emoji: '🟣', es: 'morado', ca: 'lila', en: 'purple' },
];

export const WHICH_COLOUR: Texts = { es: '¿Qué color va en el hueco?', ca: 'Quin color va al forat?', en: 'Which colour goes in the gap?' };

/** "¡Sí, rojo!" */
export function yesWord(lang: Lang, word: string): string {
  return lang === 'es' ? `¡Sí, ${word}!` : lang === 'ca' ? `Sí, ${word}!` : `Yes, ${word}!`;
}

// ----------------------------------------------------------------- Sílabas
// Solo en castellano, que es la lengua en la que aprende a leer.

/** Palabra con dibujo, partida en sílabas. La primera sílaba es siempre una vocal o consonante + vocal. */
export interface SyllWord {
  emoji: string;
  syl: string[];
}

const w = (emoji: string, ...syl: string[]): SyllWord => ({ emoji, syl });

export const SYLL_WORDS: SyllWord[] = [
  // Empiezan por vocal.
  w('✈️', 'a', 'vión'), w('🐝', 'a', 'be', 'ja'), w('💍', 'a', 'ni', 'llo'), w('🌳', 'ár', 'bol'),
  w('🐘', 'e', 'le', 'fan', 'te'), w('⭐', 'es', 'tre', 'lla'), w('🦔', 'e', 'ri', 'zo'),
  w('🧲', 'i', 'mán'), w('🏝️', 'is', 'la'), w('🦎', 'i', 'gua', 'na'),
  w('🐻', 'o', 'so'), w('👁️', 'o', 'jo'), w('🌊', 'o', 'la'),
  w('🍇', 'u', 'vas'), w('💅', 'u', 'ña'), w('🦄', 'u', 'ni', 'cor', 'nio'),
  // M, P.
  w('✋', 'ma', 'no'), w('🦋', 'ma', 'ri', 'po', 'sa'), w('🍈', 'me', 'lón'), w('🏍️', 'mo', 'to'), w('🐵', 'mo', 'no'), w('🪆', 'mu', 'ñe', 'ca'),
  w('🦆', 'pa', 'to'), w('🤡', 'pa', 'ya', 'so'), w('⚽', 'pe', 'lo', 'ta'), w('🍐', 'pe', 'ra'), w('🍍', 'pi', 'ña'), w('🐥', 'po', 'llo'),
  // L, S, T.
  w('🌙', 'lu', 'na'), w('🦜', 'lo', 'ro'), w('🐺', 'lo', 'bo'), w('🍋', 'li', 'món'), w('🥛', 'le', 'che'), w('✏️', 'lá', 'piz'),
  w('🍲', 'so', 'pa'), w('🍄', 'se', 'ta'), w('🪑', 'si', 'lla'), w('🧂', 'sa', 'le', 'ro'),
  w('☕', 'ta', 'za'), w('📞', 'te', 'lé', 'fo', 'no'), w('🐯', 'ti', 'gre'), w('🍅', 'to', 'ma', 'te'), w('🐂', 'to', 'ro'), w('🌷', 'tu', 'li', 'pán'),
  // El resto de consonantes sencillas.
  w('🏠', 'ca', 'sa'), w('🛏️', 'ca', 'ma'), w('🐌', 'ca', 'ra', 'col'), w('🚗', 'co', 'che'), w('👑', 'co', 'ro', 'na'), w('🚀', 'co', 'he', 'te'),
  w('🐱', 'ga', 'to'), w('👓', 'ga', 'fas'), w('💧', 'go', 'ta'), w('🪱', 'gu', 'sa', 'no'),
  w('👢', 'bo', 'ta'), w('👄', 'bo', 'ca'), w('🐋', 'ba', 'lle', 'na'), w('🚲', 'bi', 'ci'), w('🦉', 'bú', 'ho'),
  w('🐮', 'va', 'ca'), w('🕯️', 've', 'la'), w('🎲', 'da', 'do'), w('☝️', 'de', 'do'), w('🦕', 'di', 'no', 'sau', 'rio'), w('🚿', 'du', 'cha'),
  w('👃', 'na', 'riz'), w('☁️', 'nu', 'be'), w('🎡', 'no', 'ria'), w('🐸', 'ra', 'na'), w('🐭', 'ra', 'tón'), w('🌹', 'ro', 'sa'), w('🤖', 'ro', 'bot'),
  w('🦭', 'fo', 'ca'), w('👟', 'za', 'pa', 'to'), w('🦒', 'ji', 'ra', 'fa'), w('🚕', 'ta', 'xi'),
];

/** "¿Cuál empieza por ma?" */
export const startsWith = (key: string) => `¿Cuál empieza por ${key}?`;
export const STARTS_LIKE_THIS = '¿Cuál empieza así?';
export const WHAT_DOES_IT_SAY = '¿Qué pone aquí?';
