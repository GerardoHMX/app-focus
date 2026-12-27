// Vista "Solo reloj": reloj de sectores y colores a partir del fondo elegido.
export const CLOCK_COLORS = [
  ['#973352', 'Vino'], ['#1F3A5F', 'Azul marino'], ['#111111', 'Negro'], ['#2F6B4F', 'Verde'],
  ['#5B3F8C', 'Morado'], ['#B5472A', 'Terracota'], ['#F4EFE6', 'Crema'], ['#BFD9EA', 'Azul claro']
];
export const CLOCK_DEFAULT = CLOCK_COLORS[0][0];
export const validColor = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : CLOCK_DEFAULT);

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * k));
const lum = (h) => {
  const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// Texto blanco o negro, el que mejor se lea sobre el fondo elegido.
export function clockTheme(color) {
  const bg = validColor(color);
  const white = contrast(bg, '#ffffff') >= contrast(bg, '#000000');
  const ink = white ? '#ffffff' : '#000000';
  const anti = white ? '#000000' : '#ffffff';
  const soft = mix(bg, ink, 0.8);
  return {
    '--bg': bg, '--card': mix(bg, anti, 0.14), '--line': mix(bg, ink, 0.3), '--ink': ink,
    '--muted': contrast(bg, soft) >= 4.5 ? soft : ink,
    '--accent': ink, '--on-accent': bg, '--calm': ink, '--on-calm': bg,
    '--prop-fill': mix(bg, ink, 0.15), '--track': mix(bg, ink, 0.2), '--danger': ink
  };
}

// Sector con el tiempo que falta: se vacía en el sentido del reloj.
export function piePath(left) {
  const f = Math.min(1, Math.max(0, left));
  if (f <= 0) return '';
  if (f >= 0.9999) return 'M130 40a90 90 0 1 1 0 180a90 90 0 1 1 0-180z';
  const a = (1 - f) * 2 * Math.PI;
  const x = 130 + 90 * Math.sin(a);
  const y = 130 - 90 * Math.cos(a);
  return `M130 130L${x.toFixed(2)} ${y.toFixed(2)}A90 90 0 ${f > 0.5 ? 1 : 0} 1 130 40Z`;
}

const TICKS = Array.from({ length: 60 }, (_, i) =>
  `<path d="M130 ${i % 5 ? 12 : 8}V18" transform="rotate(${i * 6} 130 130)"/>`).join('');

export const clockSVG = (left = 1) => `<svg class="clock" viewBox="0 0 260 260" aria-hidden="true">
  <g stroke="currentColor" stroke-width="2" stroke-linecap="round">${TICKS}</g>
  <circle cx="130" cy="130" r="100" fill="none" stroke="currentColor" stroke-width="6"/>
  <path class="pie" d="${piePath(left)}" fill="currentColor"/></svg>`;
