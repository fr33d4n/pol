// Bip, el protagonista. Se puede elegir su forma (coche, tractor, dinosaurio...) y su color en la portada.
// Todos los dibujos comparten lienzo (220×120), miran a la derecha y apoyan en y≈111, así que los juegos
// no necesitan saber cuál está elegido.
//
// Clases dentro del dibujo: c / d / l rellenan con el color elegido (normal, oscuro, claro) y sc / sd lo usan
// de trazo. wheel, leg, tail, wing, flame, smoke, arm y float se animan desde style.css.
// Clases sobre el contenedor: "asleep" (ojos cerrados) y "moving" (ruedas girando, patas andando).

import { el } from './fx';
import { settings } from './store';

export const AVATARS = [
  { id: 'car', name: 'Coche' },
  { id: 'monster', name: 'Monster truck' },
  { id: 'tractor', name: 'Tractor' },
  { id: 'digger', name: 'Excavadora' },
  { id: 'train', name: 'Locomotora' },
  { id: 'rocket', name: 'Cohete' },
  { id: 'dino', name: 'Dinosaurio' },
  { id: 'dog', name: 'Perro' },
  { id: 'robot', name: 'Robot' },
  { id: 'dragon', name: 'Dragón' },
] as const;
export type AvatarId = (typeof AVATARS)[number]['id'];

/** Color del cuerpo: [normal, oscuro (contorno y detalles), claro (barriga, adornos)]. */
export const BIP_COLOURS = [
  { id: 'yellow', name: 'Amarillo', c: ['#FFD21F', '#D99A00', '#FFF3B0'] },
  { id: 'red', name: 'Rojo', c: ['#F45B43', '#AE2C1A', '#FFC2B6'] },
  { id: 'orange', name: 'Naranja', c: ['#FF9A2E', '#C06200', '#FFDDB3'] },
  { id: 'green', name: 'Verde', c: ['#62CB5C', '#2C8632', '#CDF2C6'] },
  { id: 'teal', name: 'Turquesa', c: ['#30C9C0', '#11857E', '#BDF1ED'] },
  { id: 'blue', name: 'Azul', c: ['#4FA0EE', '#1F5DAA', '#C6E2FC'] },
  { id: 'purple', name: 'Morado', c: ['#AC7AEA', '#673CAB', '#E2D2FA'] },
  { id: 'pink', name: 'Rosa', c: ['#F682BA', '#B93B7A', '#FDD3E6'] },
] as const;
export type BipColourId = (typeof BIP_COLOURS)[number]['id'];

const GLASS = '#CDEFFF';
const INK = '#4a2c00';

const shadow = (rx = 88, cx = 110) => `<ellipse cx="${cx}" cy="113" rx="${rx}" ry="6" fill="rgba(0,0,0,.18)"/>`;

/** Dos ojos: abiertos (con la pupila mirando hacia delante) y cerrados para cuando duerme. */
function eyes(x1: number, y1: number, r1: number, x2: number, y2: number, r2: number): string {
  const open = (x: number, y: number, r: number) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="rgba(0,0,0,.25)" stroke-width="1"/><circle cx="${x + r / 3}" cy="${y + 1}" r="${r / 2}" fill="#222"/>`;
  const shut = (x: number, y: number, r: number) => `<path d="M${x - r + 1} ${y} Q${x} ${y + r - 1} ${x + r - 1} ${y}"/>`;
  return `<g class="eye-open">${open(x1, y1, r1)}${open(x2, y2, r2)}</g>
  <g class="eye-closed" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round">${shut(x1, y1, r1)}${shut(x2, y2, r2)}</g>`;
}

const smile = (x: number, y: number, w: number) =>
  `<path d="M${x} ${y} Q${x + w / 2} ${y + w / 2} ${x + w} ${y - 2}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
const cheek = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="6" fill="#FF8A80" opacity=".6"/>`;

const wheel = (cx: number, cy: number, r: number) => `
  <g class="wheel">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#333"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.42}" fill="#BBB"/>
    <rect x="${cx - 2}" y="${cy - r + 2}" width="4" height="${2 * r - 4}" fill="#777"/>
  </g>`;

/** Brillo: una pincelada clara que da volumen. */
const shine = (d: string, w = 5) =>
  `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity=".55"/>`;

/** Rueda grande con tacos y el centro del color elegido. */
const bigWheel = (cx: number, cy: number, r: number) => `
  <g class="wheel">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#3a3a3a"/>
    <circle cx="${cx}" cy="${cy}" r="${r - 3}" fill="none" stroke="#111" stroke-width="6" stroke-dasharray="7 6"/>
    <circle class="c" cx="${cx}" cy="${cy}" r="${r * 0.45}" stroke="#111" stroke-width="3"/>
    <rect x="${cx - 2.5}" y="${cy - r * 0.45}" width="5" height="${r * 0.9}" fill="#111" opacity=".55"/>
  </g>`;

/** Varias formas fundidas en una sola silueta: primero el contorno de todas y encima el relleno. */
const blob = (shapes: string) =>
  `<g class="d sd" stroke-width="8" stroke-linejoin="round">${shapes}</g><g class="c">${shapes}</g>`;

/** Línea gruesa con contorno (colas, brazos). */
const tube = (d: string, w: number) =>
  `<path d="${d}" fill="none" class="sd" stroke-width="${w + 7}" stroke-linecap="round" stroke-linejoin="round"/>
   <path d="${d}" fill="none" class="sc" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Pata con pie hacia delante; (x, y) es la esquina superior izquierda. */
const leg = (x: number, y: number, cls: string, extra = '') =>
  `<g class="leg${extra}"><path class="${cls}" stroke-width="4" stroke-linejoin="round" d="M${x} ${y} L${x} ${105} Q${x} 110 ${x + 5} 110 L${x + 24} 110 Q${x + 28} 110 ${x + 28} 106 Q${x + 28} 101 ${x + 22} 101 L${x + 18} 101 L${x + 18} ${y} Z"/></g>`;

const ART: Record<AvatarId, string> = {
  car: `
  ${shadow()}
  <path class="c sd" stroke-width="5" stroke-linejoin="round"
        d="M18 86 Q12 56 42 52 L66 22 Q72 12 86 12 L138 12 Q152 12 160 24 L176 52 Q208 56 204 86 Q204 92 196 92 L26 92 Q18 92 18 86 Z"/>
  <path d="M76 26 L58 52 L104 52 L104 24 L84 24 Q79 24 76 26 Z" fill="${GLASS}" class="sd" stroke-width="3" stroke-linejoin="round"/>
  <path d="M112 24 L112 52 L166 52 L152 28 Q149 24 142 24 Z" fill="${GLASS}" class="sd" stroke-width="3" stroke-linejoin="round"/>
  <path d="M108 54 L108 90" class="sd" stroke-width="3"/>
  ${shine('M30 66 Q34 60 44 58')}${shine('M74 18 Q80 16 96 16', 4)}
  <path class="d" d="M118 66 h14 v5 h-14 Z" opacity=".7"/>
  ${eyes(127, 39, 9, 147, 40, 8)}
  ${cheek(172, 72)}${smile(180, 72, 18)}
  <ellipse cx="200" cy="61" rx="5" ry="7" fill="#FFF7C2" class="sd" stroke-width="2"/>
  ${wheel(62, 92, 19)}${wheel(160, 92, 19)}`,

  monster: `
  ${shadow(94)}
  <path d="M58 62 L58 84 M162 62 L162 84" stroke="#555" stroke-width="9"/>
  <path d="M40 64 L74 84 M180 64 L146 84" stroke="#888" stroke-width="5"/>
  <path class="c sd" stroke-width="5" stroke-linejoin="round"
        d="M24 58 L24 40 Q24 32 32 32 L92 32 L104 12 Q108 5 118 5 L150 5 Q160 5 164 12 L174 32 L192 35 Q205 37 205 48 L205 58 Q205 64 199 64 L30 64 Q24 64 24 58 Z"/>
  <path class="l" d="M30 44 L90 44 L90 52 L30 52 Z"/>
  ${shine('M34 38 L84 38', 4)}${shine('M112 9 L140 9', 3)}
  <path d="M96 44 l10 -6 l-2 6 l8 -2 l-12 10 l2 -7 Z" fill="#fff" opacity=".85"/>
  <path d="M112 13 L102 32 L167 32 L158 14 Q156 11 151 11 L117 11 Q114 11 112 13 Z" fill="${GLASS}" class="sd" stroke-width="3" stroke-linejoin="round"/>
  ${eyes(127, 23, 8, 146, 24, 7.5)}
  ${cheek(176, 49)}${smile(182, 49, 16)}
  <ellipse cx="202" cy="44" rx="4" ry="5.5" fill="#FFF7C2" class="sd" stroke-width="2"/>
  ${bigWheel(58, 84, 27)}${bigWheel(162, 84, 27)}`,

  tractor: `
  ${shadow(92)}
  <rect x="150" y="20" width="9" height="28" rx="3" fill="#666"/><rect x="147" y="15" width="15" height="8" rx="3" fill="#333"/>
  <rect class="d" x="34" y="6" width="84" height="11" rx="5"/>
  <rect x="44" y="16" width="64" height="36" fill="${GLASS}" class="sd" stroke-width="6"/>
  <path class="c sd" stroke-width="5" stroke-linejoin="round"
        d="M40 50 L106 50 L114 44 L188 44 Q202 44 202 58 L202 78 Q202 84 196 84 L40 84 Q34 84 34 78 L34 56 Q34 50 40 50 Z"/>
  <path d="M186 52 L186 78 M193 52 L193 78" class="sd" stroke-width="2.5" opacity=".6"/>
  <path class="l" d="M118 52 L176 52 L176 58 L118 58 Z"/>
  ${shine('M42 11 L100 11', 3)}
  ${eyes(76, 33, 8.5, 95, 34, 8)}
  ${cheek(150, 68)}${smile(158, 67, 18)}
  <path d="M26 82 A38 38 0 0 1 102 82" fill="none" class="sd" stroke-width="7" stroke-linecap="round"/>
  ${wheel(172, 95, 16)}${bigWheel(64, 80, 31)}`,

  digger: `
  ${shadow(86, 98)}
  <rect x="20" y="84" width="148" height="27" rx="13.5" fill="#333"/>
  <rect x="27" y="90" width="134" height="15" rx="7.5" fill="#666"/>
  ${[40, 67, 94, 121, 148].map((x) => wheel(x, 97.5, 8)).join('')}
  <rect x="62" y="76" width="66" height="10" fill="#555"/>
  <g class="arm">
    <path d="M134 58 L166 16 L196 48" fill="none" class="sd" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M134 58 L166 16 L196 48" fill="none" class="sc" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="166" cy="16" r="4" fill="#555"/>
    <path d="M184 46 L210 46 L208 68 Q198 80 184 68 Z" fill="#777" stroke="#444" stroke-width="3" stroke-linejoin="round"/>
    <path d="M186 72 l3 7 l4 -5 l4 7 l4 -7" fill="none" stroke="#444" stroke-width="3" stroke-linejoin="round"/>
  </g>
  <path class="c sd" stroke-width="5" stroke-linejoin="round"
        d="M32 76 L32 52 Q32 44 40 44 L64 44 L70 18 Q72 11 79 11 L124 11 Q132 11 132 19 L132 44 L142 44 Q148 44 148 50 L148 76 Q148 80 144 80 L36 80 Q32 80 32 76 Z"/>
  <path d="M79 19 L74 44 L124 44 L124 19 Z" fill="${GLASS}" class="sd" stroke-width="3" stroke-linejoin="round"/>
  <path class="l" d="M40 52 L62 52 L62 60 L40 60 Z"/>
  ${shine('M80 15 L118 15', 3)}
  <path d="M40 68 h18 M40 73 h18" stroke="rgba(0,0,0,.25)" stroke-width="2.5" stroke-linecap="round"/>
  ${eyes(93, 31, 8, 111, 32, 7.5)}
  ${cheek(112, 62)}${smile(118, 61, 16)}
  <circle cx="134" cy="58" r="6" fill="#555"/>`,

  train: `
  ${shadow(94)}
  <path d="M186 84 L212 108 L182 108 Z" fill="#555"/>
  <g class="smoke"><circle cx="160" cy="6" r="7" fill="#fff"/><circle cx="148" cy="-6" r="9" fill="#fff"/><circle cx="132" cy="-18" r="11" fill="#fff"/></g>
  <path class="d" d="M151 42 L153 22 L169 22 L171 42 Z"/><rect x="148" y="15" width="26" height="9" rx="4" fill="#333"/>
  <path class="d" d="M104 44 Q104 27 117 27 Q130 27 130 44 Z"/>
  <rect class="c sd" x="72" y="42" width="126" height="44" rx="14" stroke-width="5"/>
  <path d="M98 44 L98 84 M138 44 L138 84" class="sd" stroke-width="3" opacity=".55"/>
  ${shine('M84 49 L186 49', 4)}
  <rect class="c sd" x="26" y="18" width="60" height="68" rx="6" stroke-width="5"/>
  <rect class="d" x="18" y="9" width="76" height="12" rx="6"/>
  <rect x="37" y="29" width="38" height="26" rx="4" fill="${GLASS}" class="sd" stroke-width="3"/>
  <path class="l" d="M32 64 L80 64 L80 72 L32 72 Z"/>
  ${eyes(158, 57, 8.5, 177, 58, 8)}
  ${cheek(152, 74)}${smile(162, 72, 18)}
  <rect x="24" y="84" width="172" height="8" rx="3" fill="#555"/>
  ${wheel(50, 96, 15)}${wheel(92, 96, 15)}${wheel(134, 96, 15)}${wheel(174, 100, 11)}
  <path d="M50 96 L134 96" stroke="#999" stroke-width="4" stroke-linecap="round"/>`,

  rocket: `
  <ellipse cx="110" cy="114" rx="62" ry="5" fill="rgba(0,0,0,.14)"/>
  <g class="float">
    <g class="flame">
      <path d="M58 40 Q18 46 4 58 Q18 70 58 76 Q46 58 58 40 Z" fill="#FF8A1F"/>
      <path d="M56 48 Q32 52 22 58 Q32 64 56 68 Q48 58 56 48 Z" fill="#FFE04A"/>
    </g>
    <path class="d" d="M60 36 L34 6 L62 6 Q88 14 102 36 Z"/>
    <path class="d" d="M60 80 L34 110 L62 110 Q88 102 102 80 Z"/>
    <path class="c sd" stroke-width="5" stroke-linejoin="round" d="M58 34 L140 32 Q190 34 210 58 Q190 82 140 84 L58 82 Q48 58 58 34 Z"/>
    <path class="d" d="M172 37 Q198 44 210 58 Q198 72 172 79 Q179 58 172 37 Z"/>
    <path class="l" d="M66 36 L79 35.6 Q72 58 79 80.4 L66 80 Q59 58 66 36 Z"/>
    ${shine('M84 40 L150 39', 4)}
    <circle cx="124" cy="58" r="22" fill="${GLASS}" class="sd" stroke-width="5"/>
    ${eyes(115, 54, 7.5, 133, 54, 7.5)}
    <path d="M116 66 Q124 73 132 66" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
  </g>`,

  dino: `
  ${shadow(84, 104)}
  <path class="d" d="M54 64 L60 42 L76 52 Z M76 46 L88 22 L102 36 Z M104 32 L118 14 L130 32 Z"/>
  ${leg(116, 80, 'd', ' b')}
  <path class="c sd" stroke-width="5" stroke-linejoin="round"
        d="M6 88 Q40 78 62 56 Q84 28 116 28 Q134 28 144 34 L144 24 Q144 6 164 6 L192 6 Q212 6 212 26 L212 38 Q212 54 196 54 L172 54 Q170 74 152 86 Q132 96 100 95 Q56 96 6 88 Z"/>
  <path class="l" d="M92 92 Q130 92 148 80 Q158 72 160 60 Q140 58 122 72 Q106 84 92 92 Z"/>
  <ellipse class="d" cx="86" cy="52" rx="5" ry="4" opacity=".45"/><ellipse class="d" cx="102" cy="44" rx="4" ry="3" opacity=".45"/><ellipse class="d" cx="72" cy="66" rx="4" ry="3" opacity=".45"/>
  ${leg(84, 82, 'c sd')}
  <path d="M150 62 q12 2 14 12" fill="none" class="sd" stroke-width="6" stroke-linecap="round"/>
  ${shine('M154 12 L186 12', 4)}
  ${eyes(174, 23, 9, 194, 24, 8)}
  <circle cx="206" cy="34" r="2" fill="${INK}"/>
  <path d="M166 42 Q188 50 208 42" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <path d="M180 46.5 l4 6 l4 -5.4 Z M192 47 l4 5.5 l4 -6.3 Z" fill="#fff" stroke="${INK}" stroke-width="1"/>
  ${cheek(162, 36)}`,

  dog: `
  ${shadow(80, 108)}
  <g class="tail">${tube('M58 58 Q38 50 34 22', 9)}</g>
  <g class="leg b"><rect class="d" x="80" y="72" width="15" height="38" rx="7.5"/></g>
  <g class="leg"><rect class="d" x="138" y="72" width="15" height="38" rx="7.5"/></g>
  <g class="leg"><rect class="c sd" stroke-width="4" x="58" y="72" width="17" height="38" rx="8.5"/></g>
  <g class="leg b"><rect class="c sd" stroke-width="4" x="118" y="72" width="17" height="38" rx="8.5"/></g>
  <rect class="c sd" stroke-width="5" x="46" y="42" width="116" height="42" rx="21"/>
  <ellipse class="l" cx="100" cy="78" rx="34" ry="5"/>
  <ellipse class="l" cx="86" cy="52" rx="17" ry="8"/>
  <path d="M134 62 Q146 74 164 72" fill="none" stroke="#E03131" stroke-width="7" stroke-linecap="round"/><circle cx="150" cy="74" r="5" fill="#FFD21F" stroke="#B8860B" stroke-width="1.5"/>
  <circle class="c sd" stroke-width="5" cx="164" cy="36" r="30"/>
  <ellipse class="l sd" stroke-width="4" cx="191" cy="46" rx="18" ry="13"/>
  <ellipse cx="203" cy="39" rx="6" ry="5" fill="#222"/>
  <path d="M184 51 Q192 58 201 51" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <path d="M189 55 q4 9 8 0 Z" fill="#FF7B8A" stroke="${INK}" stroke-width="1.5"/>
  <path class="d" d="M144 12 Q130 18 131 44 Q133 58 146 53 Q156 36 154 16 Q150 10 144 12 Z"/>
  ${eyes(162, 29, 8, 179, 30, 7.5)}`,

  robot: `
  ${shadow(68)}
  <g transform="translate(110 111) scale(1.1) translate(-110 -111)">
  <path d="M112 16 L112 7" stroke="#666" stroke-width="4"/><circle class="blink" cx="112" cy="6" r="5.500" fill="#FF5A5A"/>
  <g class="leg b"><rect x="124" y="88" width="14" height="16" fill="#777"/><rect class="d" x="120" y="101" width="30" height="10" rx="4"/></g>
  <g class="leg"><rect x="84" y="88" width="14" height="16" fill="#777"/><rect class="d" x="80" y="101" width="30" height="10" rx="4"/></g>
  <rect x="100" y="46" width="24" height="9" fill="#777"/>
  <rect class="c sd" stroke-width="5" x="66" y="52" width="92" height="40" rx="9"/>
  <rect class="l" x="108" y="60" width="42" height="24" rx="4"/>
  <circle cx="118" cy="72" r="4.500" fill="#F45B43"/><circle cx="129" cy="72" r="4.500" fill="#62CB5C"/><circle cx="140" cy="72" r="4.500" fill="#4FA0EE"/>
  <circle cx="60" cy="32" r="8" fill="#888" stroke="#555" stroke-width="2"/>
  <rect class="c sd" stroke-width="5" x="60" y="14" width="106" height="36" rx="10"/>
  <rect x="84" y="19" width="76" height="26" rx="8" fill="#22303C"/>
  <g class="eye-open"><circle cx="112" cy="29" r="6.500" fill="#7DF9FF"/><circle cx="138" cy="29" r="6.500" fill="#7DF9FF"/></g>
  <g class="eye-closed" fill="none" stroke="#7DF9FF" stroke-width="3" stroke-linecap="round"><path d="M106 30 L118 30"/><path d="M132 30 L144 30"/></g>
  <path d="M118 39 Q125 43 132 39" fill="none" stroke="#7DF9FF" stroke-width="2.500" stroke-linecap="round"/>
  <rect class="c sd" stroke-width="4" x="80" y="58" width="15" height="28" rx="7.500"/><circle cx="87.500" cy="88" r="6.500" fill="#777"/>
  ${shine('M70 19 L78 19', 4)}
  </g>`,

  dragon: `
  ${shadow(80, 104)}
  ${tube('M66 80 Q24 88 22 50', 11)}
  <path class="d" d="M22 54 L4 42 L24 20 L40 44 Z"/>
  <path class="d" d="M66 50 L74 32 L86 46 Z M90 44 L100 28 L110 44 Z"/>
  <path d="M148 20 L146 2 L160 14 Z M166 13 L171 0 L179 15 Z" fill="#FFF3D6" class="sd" stroke-width="2.500" stroke-linejoin="round"/>
  <g class="leg b"><rect class="d" x="108" y="84" width="16" height="26" rx="8"/></g>
  ${blob(`<ellipse cx="98" cy="70" rx="44" ry="26"/><path d="M122 54 Q136 40 146 32 L172 60 Q150 80 132 86 Z"/><circle cx="164" cy="38" r="28"/><ellipse cx="190" cy="47" rx="19" ry="15"/>`)}
  <ellipse class="l" cx="110" cy="83" rx="26" ry="10"/>
  <path d="M96 80 h28 M100 86 h22" stroke="rgba(0,0,0,.12)" stroke-width="2" stroke-linecap="round"/>
  ${shine('M150 16 Q160 12 170 14', 4)}
  ${leg(74, 84, 'c sd')}
  <g class="wing"><path class="l sd" stroke-width="4" stroke-linejoin="round" d="M98 58 Q88 22 56 6 Q62 24 52 34 Q66 34 66 48 Q78 44 82 58 Z"/></g>
  ${eyes(160, 31, 8.5, 179, 32, 8)}
  <circle cx="199" cy="41" r="2" fill="${INK}"/><circle cx="204" cy="43" r="2" fill="${INK}"/>
  <path d="M180 55 Q192 62 204 54" fill="none" stroke="${INK}" stroke-width="3.500" stroke-linecap="round"/>
  ${cheek(168, 49)}`,
};

/**
 * Crea a Bip centrado en (x, y) con la forma y el color elegidos en la portada.
 * Clases útiles: "asleep" (ojos cerrados) y "moving" (ruedas girando o patas andando).
 */
export function makeBip(
  parent: Element,
  width: number,
  x: number,
  y: number,
  avatar: string = settings.avatar,
  colour: string = settings.colour,
): HTMLElement {
  const b = el('div', 'bip', parent);
  const art = ART[avatar as AvatarId] ?? ART.car;
  b.innerHTML = `<svg viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg">${art}</svg>`;
  paintBip(b, colour);
  b.style.width = `${width}px`;
  b.style.left = `${x}px`;
  b.style.top = `${y}px`;
  return b;
}

/** Cambia el color de un Bip ya dibujado. */
export function paintBip(b: HTMLElement, colour: string) {
  const [c, d, l] = (BIP_COLOURS.find((k) => k.id === colour) ?? BIP_COLOURS[0]).c;
  b.style.setProperty('--c', c);
  b.style.setProperty('--d', d);
  b.style.setProperty('--l', l);
}
