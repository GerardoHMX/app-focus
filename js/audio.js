// Motor de sonido.
// Todo se genera en el dispositivo (sin archivos de audio que descargar).
// Para que la alarma suene aunque uses otras apps, el tiempo se reproduce como
// una cadena de "tramos" de audio: el navegador deja seguir sonando el audio en
// segundo plano y avisa a la app al llegar al cambio de fase.
// Para que la música no se corte entre tramos hay dos reproductores: el segundo
// entra un instante antes de que acabe el primero, con un fundido entre ambos.
// Si el sistema no deja hacer el relevo, el evento "ended" continúa la cadena.

import { MUSIC } from './music.js';

const SR = 44100; // calidad de CD: evita que el teléfono re-escale y ensucie el sonido
const LOOP = 20; // segundos del bucle de ruido (la música usa su propio largo)
export const SEG = 60; // duración máxima de cada tramo
const FADE = 0.4; // segundos de fundido entre un tramo y el siguiente
const PREP = 6; // segundos de anticipación para preparar el siguiente
const NOISE_PEAK = 0.42; // ruido + campana nunca pasan de 1.0 (sin saturar)
const CHIME_PEAK = 0.55;

const players = [document.getElementById('bg-audio'), document.getElementById('bg-audio-2')];
let bg = players[0]; // el que está sonando
const fx = document.getElementById('fx-audio');

const cache = {};
const chimes = {};
let offset = 0;
let mode = 'idle'; // idle | chain | count | ring | preview
let noiseId = 'marron';
let volume = 0.6;
let endedCb = () => {};
const urls = new Map();
let chain = null; // { until, max, end, last, next } del tramo que suena
let chainTimer = null;
let previewTimer = null;

for (const el of players) {
  el.addEventListener('ended', () => {
    if (el !== bg) return; // ya entró el relevo
    if (mode === 'chain') handOff();
    else if (mode === 'count') endedCb();
    else mode = 'idle';
  });
  el.addEventListener('timeupdate', () => { if (el === bg) watchChain(); });
  el.addEventListener('playing', () => { if (el === bg) watchChain(); });
}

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
// decay: qué tan rápido se apaga; tones: armónicos [múltiplo, volumen].
const BELL_TONES = [[1, 1], [2, 0.42], [3.01, 0.22], [4.2, 0.1]];
const SOFT_TONES = [[1, 1], [2, 0.18], [3, 0.06]];
const BELLS = {
  campana: { secs: 1.9, notes: [[1046.5, 0], [1318.5, 0.16], [1568, 0.32]] },
  largo: { secs: 5, decay: 0.8, tones: [[1, 1], [2.01, 0.5], [2.76, 0.3], [5.4, 0.08]], notes: [[392, 0], [523.3, 1.2]] },
  sencillo: { secs: 0.9, decay: 9, tones: SOFT_TONES, notes: [[880, 0], [880, 0.3]] },
  nitido: { secs: 1.2, decay: 7, tones: [[1, 1], [2.76, 0.5], [5.4, 0.25]], notes: [[2093, 0], [2093, 0.18], [2637, 0.36]] },
  alegre: { secs: 1.9, decay: 5, tones: SOFT_TONES, notes: [[783.99, 0], [987.77, 0.13], [1174.7, 0.26], [1568, 0.39], [1174.7, 0.6], [1568, 0.73]] },
  positivo: { secs: 2.4, decay: 2.2, tones: SOFT_TONES, notes: [[523.25, 0], [783.99, 0.22], [1046.5, 0.44], [1318.5, 0.44]] },
  // Falta poco para terminar: distinto a todos, para no confundirlo con el final.
  aviso: { secs: 2.6, notes: [[1318.5, 0], [987.8, 0.22], [1318.5, 0.8], [987.8, 1.02]] }
};
export const ALARMS = { campana: 'Campana', largo: 'Largo', sencillo: 'Sencillo', nitido: 'Nítido', alegre: 'Alegre', positivo: 'Positivo' };

function getChime(id = 'campana') {
  if (!BELLS[id]) id = 'campana';
  if (chimes[id]) return chimes[id];
  const { secs, notes, decay = 3.2, tones = BELL_TONES } = BELLS[id];
  const len = Math.floor(SR * secs);
  const out = new Float32Array(len);
  for (const [f, start] of notes) {
    const s0 = Math.floor(start * SR);
    for (let i = s0; i < len; i++) {
      const t = (i - s0) / SR;
      const env = Math.exp(-t * decay) * Math.min(1, (len - i) / (SR * 0.05)) * Math.min(1, t * 400);
      let v = 0;
      for (const [m, a] of tones) v += Math.sin(TAU * f * m * t) * a;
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

function setSource(el, L, R) {
  if (urls.has(el)) URL.revokeObjectURL(urls.get(el));
  const url = toWavUrl(L, R);
  urls.set(el, url);
  el.src = url;
}

const start = (el) => {
  const p = el.play();
  return p && p.catch ? p.catch(() => {}) : p;
};

// Un sonido suelto (campana, cuenta, muestra) en lugar de la cadena.
function playSingle(L, R) {
  stopChain();
  other().pause();
  setSource(bg, L, R);
  start(bg);
}

function playFx(L, R) {
  setSource(fx, L, R);
  start(fx);
}

const other = () => (bg === players[0] ? players[1] : players[0]);

function stopChain() {
  clearTimeout(chainTimer);
  chain = null;
}

// iPhone solo deja sonar un reproductor que ya arrancó con un toque.
let unlocked = false;
export function unlock() {
  if (unlocked) return;
  unlocked = true;
  const quiet = new Float32Array(Math.floor(SR * 0.05));
  for (const el of [...players, fx]) {
    if (!el.paused) continue;
    setSource(el, quiet, quiet);
    start(el);
  }
}

// Con el ruido de fondo: ruido (≤0.42) + campana (≤0.55) nunca pasan de 1.0.
const chimeGain = () => Math.min(1, Math.max(0.5, volume));

// Genera un tramo que cubre `seconds`, más el fundido de salida.
function renderChunk(seconds, bell) {
  const base = noiseBuf(noiseId);
  const len = base.L.length;
  const body = Math.max(1, Math.round(seconds * SR));
  const f = Math.round(FADE * SR);
  const ns = body + f;
  const L = new Float32Array(ns);
  const R = new Float32Array(ns);
  const g = noiseId === 'ninguno' ? 1 : volume;
  for (let i = 0; i < ns; i++) {
    const j = (offset + i) % len;
    const k = g * Math.min(1, i / f, (ns - i) / f);
    L[i] = base.L[j] * k;
    R[i] = base.R[j] * k;
  }
  offset = (offset + body) % len;
  if (bell) {
    const c = getChime(bell);
    const cg = chimeGain();
    for (let i = 0; i < Math.min(c.length, ns); i++) { L[i] += c[i] * cg; R[i] += c[i] * cg; }
  }
  return { L, R, secs: body / SR };
}

// Suena sin cortes hasta `until` (hora en ms) y entonces avisa con onEnded.
// `bell` ('campana' o 'aviso') suena al inicio.
export function playUntil(until, bell, max = SEG) {
  clearTimeout(previewTimer);
  // En pleno relevo, el tramo que sale termina solo su fundido.
  const old = bg;
  const fading = mode === 'chain' && chain && !old.paused && old.currentTime >= chain.secs - 0.05;
  stopChain();
  const left = Math.max(0.25, (until - Date.now()) / 1000);
  const c = renderChunk(Math.min(max, left), bell);
  const el = old.paused || old.ended ? old : other();
  if (el !== old && !fading) old.pause();
  if (el === old) other().pause();
  setSource(el, c.L, c.R);
  bg = el;
  mode = 'chain';
  chain = { until, max, secs: c.secs, last: left <= max, next: null };
  start(el);
}

// Prepara el siguiente tramo y hace el relevo justo a tiempo.
function watchChain() {
  if (mode !== 'chain' || !chain) return;
  clearTimeout(chainTimer);
  const left = chain.secs - bg.currentTime;
  if (left <= 0.012) { handOff(); return; }
  if (!chain.last && !chain.next && left <= PREP) {
    const rest = Math.max(0.25, (chain.until - Date.now()) / 1000 - left);
    const c = renderChunk(Math.min(chain.max, rest));
    setSource(other(), c.L, c.R);
    chain.next = { until: chain.until, max: chain.max, secs: c.secs, last: rest <= chain.max, next: null };
  }
  if (!bg.paused) chainTimer = setTimeout(watchChain, Math.max(4, (left <= 0.5 ? left - 0.012 : left - 0.4) * 1000));
}

function handOff() {
  clearTimeout(chainTimer);
  if (!chain) return;
  if (chain.last) {
    if (chain.told && !bg.ended) return;
    chain.told = true;
    endedCb();
    return;
  }
  if (!chain.next) { playUntil(chain.until, null, chain.max); return; }
  const from = bg;
  const to = other();
  const cur = chain;
  chain = cur.next;
  bg = to;
  const p = to.play();
  if (p && p.catch) p.catch(() => {
    // No dejó entrar al relevo: sigue el mismo reproductor cuando termine.
    if (bg !== to || mode !== 'chain') return;
    bg = from;
    chain = { ...cur, next: null };
    if (from.ended) playUntil(cur.until, null, cur.max);
  });
}

// Alarma: el sonido elegido, varias veces.
export function ring(times = 3, bell = 'campana') {
  clearTimeout(previewTimer);
  const c = getChime(bell);
  const gap = Math.floor(SR * 0.35);
  const out = new Float32Array((c.length + gap) * times);
  const cg = chimeGain() / CHIME_PEAK * 0.85; // sola, puede sonar más fuerte
  for (let r = 0; r < times; r++) {
    const o = r * (c.length + gap);
    for (let i = 0; i < c.length; i++) out[o + i] = c[i] * cg;
  }
  mode = 'ring';
  playSingle(out, out);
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
  playSingle(out, out);
}

// Sonido corto sin tocar el audio de fondo.
export function blip(bell = 'campana') {
  const c = getChime(bell);
  const cg = chimeGain() / CHIME_PEAK * 0.85;
  const out = new Float32Array(c.length);
  for (let i = 0; i < c.length; i++) out[i] = c[i] * cg;
  playFx(out, out);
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
  playSingle(L, R);
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => { if (mode === 'preview') mode = 'idle'; }, seconds * 1000);
}

export function stop() {
  clearTimeout(previewTimer);
  mode = 'idle';
  stopChain();
  for (const el of players) el.pause();
}

// Prepara los sonidos con anticipación para que el primer toque sea rápido.
export function warm(id) {
  setTimeout(() => { getChime(); getChime('aviso'); noiseBuf(id || noiseId); }, 50);
}
