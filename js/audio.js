// Motor de sonido.
// Todo se genera en el dispositivo (sin archivos de audio que descargar).
// Para que la alarma suene aunque uses otras apps, el tiempo se reproduce como
// una cadena de "segmentos" de audio que terminan justo en el cambio de fase:
// el navegador deja seguir sonando el audio en segundo plano y el evento
// "ended" avisa a la app aunque no esté en pantalla.

import { MUSIC } from './music.js';

const SR = 44100; // calidad de CD: evita que el teléfono re-escale y ensucie el sonido
const LOOP = 20; // segundos del bucle de ruido (la música usa su propio largo)
export const SEG = 60; // duración máxima de cada segmento
const NOISE_PEAK = 0.42; // ruido + campana nunca pasan de 1.0 (sin saturar)
const CHIME_PEAK = 0.55;

const bg = document.getElementById('bg-audio');
const fx = document.getElementById('fx-audio');

const cache = {};
const chimes = {};
let offset = 0;
let mode = 'idle'; // idle | chain | count | ring | preview
let noiseId = 'marron';
let volume = 0.6;
let endedCb = () => {};
let bgUrl = null;
let fxUrl = null;
let previewTimer = null;

bg.addEventListener('ended', () => {
  if (mode === 'chain' || mode === 'count') endedCb();
  else if (mode !== 'idle') mode = 'idle';
});

export const onEnded = (cb) => { endedCb = cb; };
export const getMode = () => mode;
export const isPlaying = () => !bg.paused && !bg.ended;

// Nombres viejos de sonidos que ya no existen.
export const LEGACY = { cafe: 'pop', elevador: 'pop', ambiente: 'pop', blanco: 'house', lluvia: 'lofi', marron: 'chill', olas: 'spa' };

export function configure({ noise, vol }) {
  if (noise) noiseId = LEGACY[noise] || noise;
  if (vol != null) volume = vol;
}

// ---------- Filtros y generadores ----------
const TAU = Math.PI * 2;
const coef = (hz) => 1 - Math.exp((-TAU * hz) / SR); // filtro de un polo

const white = () => Math.random() * 2 - 1;

function pinkGen() {
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  return () => {
    const w = white();
    b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856;
    b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
    const out = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362;
    b6 = w * 0.115926;
    return out * 0.11;
  };
}

// Ruido marrón con fuga suave (sin deriva que produzca golpes graves).
function brownGen() {
  let last = 0;
  const leak = 0.998;
  return () => {
    last = last * leak + white() * 0.04;
    return last;
  };
}

function lowpass(hz) {
  const a = coef(hz);
  let y = 0;
  return (x) => (y += a * (x - y));
}
function highpass(hz) {
  const lp = lowpass(hz);
  return (x) => x - lp(x);
}

// Un canal de ruido. `ch` (0/1) solo cambia la aleatoriedad: así el sonido
// es estéreo natural y no "plano".
function channel(id, n, ch) {
  const out = new Float32Array(n);
  switch (id) {
    default: // silencio (mantiene viva la cadena sin que se oiga)
      for (let i = 0; i < n; i++) out[i] = white() * 0.0006;
  }
  return out;
}

function generate(id) {
  if (MUSIC[id]) {
    const { L, R } = MUSIC[id](SR);
    let peak = 0;
    for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    const g = NOISE_PEAK / (peak || 1);
    for (let i = 0; i < L.length; i++) { L[i] *= g; R[i] *= g; }
    return { L, R };
  }
  const n = SR * LOOP;
  const xf = Math.floor(SR * 0.5);
  const chans = [channel(id, n + xf, 0), channel(id, n + xf, 1)];
  // Bucle sin cortes: mezcla el final con el inicio (curva de igual potencia).
  for (const c of chans) {
    for (let i = 0; i < xf; i++) {
      const k = i / xf;
      c[i] = c[i] * Math.sin((k * Math.PI) / 2) + c[n + i] * Math.cos((k * Math.PI) / 2);
    }
  }
  const L = chans[0].subarray(0, n);
  const R = chans[1].subarray(0, n);
  if (id !== 'ninguno') {
    let peak = 0;
    for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    const g = NOISE_PEAK / (peak || 1);
    for (let i = 0; i < n; i++) { L[i] *= g; R[i] *= g; }
  }
  return { L, R };
}

const noiseBuf = (id) => (cache[id] ||= generate(id));

// Notas de cada sonido: [frecuencia, segundo en que entra].
// campana: empezar, pausar, cambio de bloque y final.
// aviso: falta poco para terminar (distinto, para no confundirlo con el final).
const BELLS = {
  campana: { secs: 1.9, notes: [[1046.5, 0], [1318.5, 0.16], [1568, 0.32]] },
  aviso: { secs: 2.6, notes: [[1318.5, 0], [987.8, 0.22], [1318.5, 0.8], [987.8, 1.02]] }
};

function getChime(id = 'campana') {
  if (chimes[id]) return chimes[id];
  const { secs, notes } = BELLS[id];
  const len = Math.floor(SR * secs);
  const out = new Float32Array(len);
  const partials = [[1, 1], [2, 0.42], [3.01, 0.22], [4.2, 0.1]];
  for (const [f, start] of notes) {
    const s0 = Math.floor(start * SR);
    for (let i = s0; i < len; i++) {
      const t = (i - s0) / SR;
      const env = Math.exp(-t * 3.2) * Math.min(1, t * 400);
      let v = 0;
      for (const [m, a] of partials) v += Math.sin(TAU * f * m * t) * a;
      out[i] += v * env;
    }
  }
  let peak = 0;
  for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(out[i]));
  for (let i = 0; i < len; i++) out[i] *= CHIME_PEAK / peak;
  return (chimes[id] = out);
}

// WAV estéreo de 16 bits.
function toWavUrl(L, R) {
  const n = L.length;
  const buf = new ArrayBuffer(44 + n * 4);
  const dv = new DataView(buf);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); dv.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt ');
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
  dv.setUint32(24, SR, true); dv.setUint32(28, SR * 4, true); dv.setUint16(32, 4, true);
  dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 4, true);
  let o = 44;
  for (let i = 0; i < n; i++) {
    dv.setInt16(o, Math.max(-1, Math.min(1, L[i])) * 32767, true);
    dv.setInt16(o + 2, Math.max(-1, Math.min(1, R[i])) * 32767, true);
    o += 4;
  }
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

function playOn(el, L, R, isBg) {
  const url = toWavUrl(L, R);
  if (isBg) { if (bgUrl) URL.revokeObjectURL(bgUrl); bgUrl = url; }
  else { if (fxUrl) URL.revokeObjectURL(fxUrl); fxUrl = url; }
  el.src = url;
  const p = el.play();
  if (p && p.catch) p.catch(() => {});
}

// Con el ruido de fondo: ruido (≤0.42) + campana (≤0.55) nunca pasan de 1.0.
const chimeGain = () => Math.min(1, Math.max(0.5, volume));

// Segmento de ruido de `seconds` segundos; `bell` ('campana' o 'aviso') suena al inicio.
export function playSegment(seconds, bell) {
  clearTimeout(previewTimer);
  const base = noiseBuf(noiseId);
  const len = base.L.length;
  const ns = Math.max(1, Math.round(seconds * SR));
  const L = new Float32Array(ns);
  const R = new Float32Array(ns);
  const g = noiseId === 'ninguno' ? 1 : volume;
  for (let i = 0; i < ns; i++) {
    const j = (offset + i) % len;
    L[i] = base.L[j] * g;
    R[i] = base.R[j] * g;
  }
  offset = (offset + ns) % len;
  if (bell) {
    const c = getChime(bell);
    const cg = chimeGain();
    for (let i = 0; i < Math.min(c.length, ns); i++) { L[i] += c[i] * cg; R[i] += c[i] * cg; }
  }
  mode = 'chain';
  playOn(bg, L, R, true);
}

// Alarma: la campana varias veces.
export function ring(times = 3) {
  clearTimeout(previewTimer);
  const c = getChime();
  const gap = Math.floor(SR * 0.35);
  const out = new Float32Array((c.length + gap) * times);
  const cg = chimeGain() / CHIME_PEAK * 0.85; // sola, puede sonar más fuerte
  for (let r = 0; r < times; r++) {
    const o = r * (c.length + gap);
    for (let i = 0; i < c.length; i++) out[o + i] = c[i] * cg;
  }
  mode = 'ring';
  playOn(bg, out, out, true);
}

// Cuenta regresiva: un tic por segundo (los 3 últimos, más agudos).
// Es un solo audio que termina justo al empezar, así también cuenta en segundo plano.
export function countdown(seconds) {
  clearTimeout(previewTimer);
  const ns = Math.round(seconds * SR);
  const out = new Float32Array(ns);
  const tick = Math.floor(SR * 0.12);
  const g = chimeGain() * 0.5;
  for (let s = 0; s < seconds; s++) {
    const f = seconds - s <= 3 ? 880 : 587.3;
    for (let i = 0; i < tick; i++) {
      const t = i / SR;
      out[s * SR + i] = Math.sin(TAU * f * t) * Math.exp(-t * 35) * Math.min(1, t * 400) * g;
    }
  }
  mode = 'count';
  playOn(bg, out, out, true);
  // Este toque también habilita el otro reproductor (iPhone lo exige).
  const quiet = new Float32Array(Math.floor(SR * 0.05));
  playOn(fx, quiet, quiet, false);
}

// Sonido corto sin tocar el audio de fondo.
export function blip(bell = 'campana') {
  const c = getChime(bell);
  const cg = chimeGain() / CHIME_PEAK * 0.85;
  const out = new Float32Array(c.length);
  for (let i = 0; i < c.length; i++) out[i] = c[i] * cg;
  playOn(fx, out, out, false);
}

// Escuchar un ruido unos segundos (pantalla de sonido).
export function preview(id, seconds = 5) {
  if (id === 'ninguno') { stop(); return; }
  const base = noiseBuf(id);
  const ns = SR * seconds;
  const L = new Float32Array(ns);
  const R = new Float32Array(ns);
  for (let i = 0; i < ns; i++) {
    const fade = Math.min(1, i / (SR * 0.3), (ns - i) / (SR * 0.5));
    L[i] = base.L[i % base.L.length] * volume * fade;
    R[i] = base.R[i % base.R.length] * volume * fade;
  }
  mode = 'preview';
  playOn(bg, L, R, true);
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => { if (mode === 'preview') mode = 'idle'; }, seconds * 1000);
}

export function stop() {
  clearTimeout(previewTimer);
  mode = 'idle';
  bg.pause();
}

// Prepara los sonidos con anticipación para que el primer toque sea rápido.
export function warm(id) {
  setTimeout(() => { getChime(); getChime('aviso'); noiseBuf(id || noiseId); }, 50);
}
