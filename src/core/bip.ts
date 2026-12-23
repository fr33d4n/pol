// Bip, el coche amarillo protagonista. Mira hacia la derecha.

import { el } from './fx';

const wheel = (cx: number) => `
  <g class="wheel">
    <circle cx="${cx}" cy="92" r="19" fill="#333"/>
    <circle cx="${cx}" cy="92" r="8" fill="#BBB"/>
    <rect x="${cx - 2}" y="75" width="4" height="34" fill="#777"/>
  </g>`;

const SVG = `
<svg viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="110" cy="113" rx="88" ry="6" fill="rgba(0,0,0,.18)"/>
  <path d="M18 86 Q12 56 42 52 L66 22 Q72 12 86 12 L138 12 Q152 12 160 24 L176 52 Q208 56 204 86 Q204 92 196 92 L26 92 Q18 92 18 86 Z"
        fill="#FFD21F" stroke="#D99A00" stroke-width="5" stroke-linejoin="round"/>
  <path d="M76 26 L58 52 L104 52 L104 24 L84 24 Q79 24 76 26 Z" fill="#CDEFFF" stroke="#D99A00" stroke-width="3" stroke-linejoin="round"/>
  <path d="M112 24 L112 52 L166 52 L152 28 Q149 24 142 24 Z" fill="#CDEFFF" stroke="#D99A00" stroke-width="3" stroke-linejoin="round"/>
  <path d="M108 54 L108 90" stroke="#D99A00" stroke-width="3"/>
  <g class="eye-open">
    <circle cx="127" cy="39" r="9" fill="#fff"/><circle cx="130" cy="40" r="4.5" fill="#222"/>
    <circle cx="147" cy="40" r="8" fill="#fff"/><circle cx="150" cy="41" r="4" fill="#222"/>
  </g>
  <g class="eye-closed" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round">
    <path d="M119 40 Q127 47 135 40"/><path d="M140 41 Q147 47 154 41"/>
  </g>
  <circle cx="172" cy="72" r="6" fill="#FFAB91" opacity=".8"/>
  <path d="M180 72 Q189 81 198 70" fill="none" stroke="#7A4B00" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="200" cy="61" rx="5" ry="7" fill="#FFF7C2" stroke="#D99A00" stroke-width="2"/>
  ${wheel(62)}${wheel(160)}
</svg>`;

/** Crea a Bip centrado en (x, y). Clases útiles: "asleep" (ojos cerrados) y "moving" (ruedas girando). */
export function makeBip(parent: Element, width: number, x: number, y: number): HTMLElement {
  const b = el('div', 'bip', parent);
  b.innerHTML = SVG;
  b.style.width = `${width}px`;
  b.style.left = `${x}px`;
  b.style.top = `${y}px`;
  return b;
}
