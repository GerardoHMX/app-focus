// Formas de mostrar el avance (anillo, reloj, barra, bloques) y los números.
import { clockSVG, piePath } from './clock.js';

export const FACES = { anillo: 'Anillo', sectores: 'Reloj', barra: 'Barra', bloques: 'Bloques' };
export const DIGITS = { clasico: 'Clásico', moderno: 'Moderno', retro: 'Retro' };

const BLOCKS = 24;
const RING_C = 2 * Math.PI * 118;

// ---------- Números ----------
// Cada número retro es una cuadrícula de 5 x 7 cuadros, dibujada fila por fila.
const PIX = {
  0: '01110 11011 11011 11011 11011 11011 01110', 1: '00110 01110 00110 00110 00110 00110 01111',
  2: '11110 00011 00011 01110 11000 11000 11111', 3: '11110 00011 00011 01110 00011 00011 11110',
  4: '11011 11011 11011 11111 00011 00011 00011', 5: '11111 11000 11000 11110 00011 00011 11110',
  6: '01110 11000 11000 11110 11011 11011 01110', 7: '11111 00011 00011 00110 00110 01100 01100',
  8: '01110 11011 11011 01110 11011 11011 01110', 9: '01110 11011 11011 01111 00011 00011 01110',
  ':': '00 11 11 00 11 11 00'
};

function pixels(rows, x0 = 0) {
  let d = '';
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '1') d += `M${x0 + x} ${y}h1v1h-1z`; }));
  return d;
}

function retro(txt) {
  let x = 0;
  let d = '';
  for (const c of txt) {
    const rows = PIX[c].split(' ');
    d += pixels(rows, x);
    x += rows[0].length + 1;
  }
  return `<svg viewBox="0 0 ${x - 1} 7" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="${d}"/></svg>`;
}

const inner = (style, txt) => (style === 'retro' ? retro(txt) : txt);

export const timeHTML = (style, txt, id = 'time', cls = '') =>
  `<p class="time dg-${style} ${txt.length > 5 ? 'long' : ''} ${cls}" id="${id}" role="timer" aria-label="${txt}" data-v="${txt}">${inner(style, txt)}</p>`;

export function setTime(el, style, txt) {
  if (!el || el.dataset.v === txt) return;
  el.dataset.v = txt;
  el.setAttribute('aria-label', txt);
  el.classList.toggle('long', txt.length > 5);
  if (style === 'retro') el.innerHTML = retro(txt);
  else el.textContent = txt;
}

// ---------- Avance ----------
const pixIcon = (rows, cls) => `<svg class="pix ${cls}" viewBox="0 0 ${rows[0].length} ${rows.length}" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="${pixels(rows)}"/></svg>`;
const MUG = ['00100100000', '01001000000', '00100100000', '00000000000', '11111111000', '10000001110', '10100101010', '10000001010', '10111101110', '10000001000', '11111111000'];
const FLAG = ['11000000000', '11111110000', '11111111110', '11111111100', '11111111000', '11111111110', '11001111110', '11000000000', '11000000000', '11000000000', '11000000000'];

const rider = (p) => Math.min(84, Math.max(16, p * 100));
const lit = (p) => Math.min(BLOCKS, Math.floor(p * BLOCKS + 1e-6));

// En estas vistas el tiempo va dentro del dibujo y no aparte.
export const timeInside = (face, hasPet) => face === 'barra' || face === 'bloques' || (face === 'anillo' && !hasPet);

// `left` es la parte que falta (1 al empezar, 0 al terminar).
export function faceHTML(face, { left, pet = '', scene = '', time = '' }) {
  const p = 1 - left;
  if (face === 'sectores') {
    return `<section class="stage ring-stage pie-stage">${clockSVG(left)}${pet ? `<div class="corner-pet">${pet}</div>` : ''}</section>`;
  }
  if (face === 'barra') {
    return `<section class="stage bar-stage">${time}
      <div class="ride ${pet ? '' : 'empty'}">${pet ? `<div class="rider ${p > 0.6 ? 'late' : ''}" style="left:${rider(p)}%">${pet}</div>` : ''}
        <div class="rail"><span class="fill" style="width:${p * 100}%"></span></div></div></section>`;
  }
  if (face === 'bloques') {
    return `<section class="stage bar-stage blocks-stage">
      <div class="pix-row">${pixIcon(MUG, 'a')}${pet ? `<div class="pix-pet">${pet}</div>` : ''}${pixIcon(FLAG, 'b')}</div>${time}
      <div class="blocks" aria-hidden="true">${Array.from({ length: BLOCKS }, (_, i) => `<i class="${i < lit(p) ? 'on' : ''}"></i>`).join('')}</div></section>`;
  }
  return `<section class="stage ring-stage">
    <svg class="ring" viewBox="0 0 260 260" aria-hidden="true">
      <circle cx="130" cy="130" r="118" class="track"/>
      <circle cx="130" cy="130" r="118" class="prog" stroke-dasharray="${RING_C}" stroke-dashoffset="${RING_C * left}" transform="rotate(-90 130 130)"/>
    </svg>
    ${pet ? `<div class="scene-round">${scene}</div><div class="stage-art">${pet}</div>` : time}
  </section>`;
}

// Mueve el avance sin volver a dibujar la pantalla.
export function updateFace(root, left) {
  const p = 1 - left;
  const q = (s) => root.querySelector(s);
  const ring = q('.ring .prog');
  if (ring) ring.style.strokeDashoffset = String(RING_C * left);
  const pie = q('.ring-stage .pie');
  if (pie) pie.setAttribute('d', piePath(left));
  const fill = q('.rail .fill');
  if (fill) fill.style.width = `${p * 100}%`;
  const r = q('.rider');
  if (r) {
    r.style.left = `${rider(p)}%`;
    r.classList.toggle('late', p > 0.6); // el objeto de la pausa pasa al otro lado para no salirse
  }
  const n = lit(p);
  root.querySelectorAll('.blocks i').forEach((b, i) => b.classList.toggle('on', i < n));
}

// Miniaturas para elegir: se reconocen sin leer.
const THUMBS = {
  anillo: '<circle cx="32" cy="22" r="16" fill="none" stroke="var(--track)" stroke-width="5"/><path d="M32 6a16 16 0 1 1-15.2 21" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linecap="round"/>',
  sectores: '<circle cx="32" cy="22" r="18" fill="none" stroke="var(--ink)" stroke-width="2.5"/><path d="M32 22V8a14 14 0 1 0 14 14z" fill="var(--accent)" transform="matrix(-1 0 0 1 64 0)"/>',
  barra: '<path d="M27 26v-9l2-6 4 4h4l4-4 2 6v9z" fill="var(--ink)"/><rect x="4" y="26" width="56" height="10" rx="5" fill="var(--track)"/><rect x="4" y="26" width="35" height="10" rx="5" fill="var(--accent)"/>',
  bloques: `<rect x="4" y="14" width="56" height="16" fill="none" stroke="var(--ink)" stroke-width="2"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${7.5 + i * 7.1}" y="17.5" width="5.5" height="9" fill="var(--${i < 4 ? 'accent' : 'track'})"/>`).join('')}`
};
export const faceThumb = (id) => `<svg class="thumb" viewBox="0 0 64 44" aria-hidden="true">${THUMBS[id]}</svg>`;
export const digitsThumb = (id) => `<span class="time thumb-time dg-${id}" aria-hidden="true">${inner(id, '12:34')}</span>`;

// ---------- Ojos que siguen el cursor (o el dedo) ----------
let look = null;
export function applyLook() {
  if (!look) return;
  for (const eyes of document.querySelectorAll('.mascot .eyes, .pet-art .eyes')) {
    const b = eyes.closest('svg').getBoundingClientRect();
    if (!b.width) continue;
    const dx = look.x - (b.left + b.width / 2);
    const dy = look.y - (b.top + b.height * 0.45);
    const d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 120) * 3.2;
    eyes.style.transform = `translate(${((dx / d) * k).toFixed(2)}px, ${((dy / d) * k).toFixed(2)}px)`;
  }
}
let waiting = false;
for (const ev of ['pointermove', 'pointerdown']) {
  document.addEventListener(ev, (e) => {
    look = { x: e.clientX, y: e.clientY };
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; applyLook(); });
  }, { passive: true });
}
