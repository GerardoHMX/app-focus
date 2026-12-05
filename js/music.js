// Música generada en el dispositivo (composiciones originales en bucle).
// - lofi:  75 BPM, piano eléctrico jazzero, bajo, batería suave y vinilo.
// - chill: 88 BPM, colchón de acordes envolvente, arpegio con eco y ritmo ligero.
// Todo se escribe en un búfer circular: lo que suena al final continúa al
// inicio, así el bucle no tiene costura.

const TS = 4096;
const TBL = new Float32Array(TS + 1);
for (let i = 0; i <= TS; i++) TBL[i] = Math.sin((2 * Math.PI * i) / TS);
const sinc = (cyc) => TBL[((cyc - Math.floor(cyc)) * TS) | 0];
const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);

function makeRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function ctx(SR, seconds, seed) {
  const n = Math.round(SR * seconds);
  return { SR, n, L: new Float32Array(n), R: new Float32Array(n), rnd: makeRand(seed) };
}

function panGains(pan) {
  const a = ((pan + 1) * Math.PI) / 4;
  return [Math.cos(a), Math.sin(a)];
}

// Nota con armónicos; cada armónico: [múltiplo, amplitud, caída extra por segundo].
function tone(c, at, dur, f, o = {}) {
  const { SR, n, L, R } = c;
  const amp = o.amp ?? 0.2;
  const attack = o.attack ?? 0.005;
  const decay = o.decay ?? 2;
  const release = o.release ?? 0.1;
  const harm = o.harm ?? [[1, 1, 0]];
  const trem = o.trem ?? 0;
  const [gl, gr] = panGains(o.pan ?? 0);
  const start = Math.round(at * SR);
  const len = Math.round((dur + release) * SR);
  const ph = new Float64Array(harm.length);
  const inc = harm.map(([m]) => (f * m) / SR);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    let env = t < attack ? t / attack : Math.exp(-(t - attack) / decay);
    if (t > dur) env *= Math.max(0, 1 - (t - dur) / release);
    if (env < 1e-4 && t > attack) break;
    let s = 0;
    for (let h = 0; h < harm.length; h++) {
      const hd = harm[h][2];
      s += sinc(ph[h]) * harm[h][1] * (hd ? Math.exp(-t * hd) : 1);
      ph[h] += inc[h];
    }
    if (trem) s *= 1 - trem * (0.5 + 0.5 * sinc(t * 4.5));
    const v = s * env * amp;
    const j = (start + i) % n;
    L[j] += v * gl;
    R[j] += v * gr;
  }
}

function kick(c, at, amp = 0.6) {
  const { SR, n, L, R } = c;
  const start = Math.round(at * SR);
  let ph = 0;
  for (let i = 0; i < SR * 0.4; i++) {
    const t = i / SR;
    const f = 48 + 70 * Math.exp(-t * 28);
    ph += f / SR;
    const v = (sinc(ph) * Math.exp(-t * 8) + (i < 60 ? (c.rnd() * 2 - 1) * 0.15 : 0)) * amp;
    const j = (start + i) % n;
    L[j] += v; R[j] += v;
  }
}

function snare(c, at, amp = 0.25, len = 0.18, pan = 0) {
  const { SR, n, L, R } = c;
  const start = Math.round(at * SR);
  const [gl, gr] = panGains(pan);
  let lp = 0, ph = 0;
  for (let i = 0; i < SR * len; i++) {
    const t = i / SR;
    const w = c.rnd() * 2 - 1;
    lp += 0.25 * (w - lp);
    const noise = (w - lp) * Math.exp(-t * 20);
    ph += 185 / SR;
    const v = (noise * 0.8 + sinc(ph) * Math.exp(-t * 30) * 0.35) * amp;
    const j = (start + i) % n;
    L[j] += v * gl; R[j] += v * gr;
  }
}

function hat(c, at, amp = 0.05, pan = 0.2, decay = 70) {
  const { SR, n, L, R } = c;
  const start = Math.round(at * SR);
  const [gl, gr] = panGains(pan);
  let prev = 0;
  for (let i = 0; i < SR * 0.06; i++) {
    const w = c.rnd() * 2 - 1;
    const v = (w - prev) * 0.5 * Math.exp(-(i / SR) * decay) * amp;
    prev = w;
    const j = (start + i) % n;
    L[j] += v * gl; R[j] += v * gr;
  }
}

// Filtro pasa-bajos circular: dos vueltas para que no quede costura.
function lowpassCircular(buf, SR, hz) {
  const a = 1 - Math.exp((-2 * Math.PI * hz) / SR);
  let y = 0;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < buf.length; i++) {
      y += a * (buf[i] - y);
      if (pass === 1) buf[i] = y;
    }
  }
}

// Eco ping-pong circular.
function pingPong(src, dst, SR, delaySec, feedback, wet) {
  const d = Math.round(delaySec * SR);
  const n = src.L.length;
  const tapL = new Float32Array(n);
  const tapR = new Float32Array(n);
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < n; i++) {
      const k = (i - d + n) % n;
      tapL[i] = src.R[k] * 0.6 + tapR[k] * feedback;
      tapR[i] = src.L[k] * 0.6 + tapL[k] * feedback;
    }
  }
  for (let i = 0; i < n; i++) {
    dst.L[i] += src.L[i] + tapL[i] * wet;
    dst.R[i] += src.R[i] + tapR[i] * wet;
  }
}

function lofi(SR) {
  const bpm = 75;
  const beat = 60 / bpm;
  const bar = beat * 4;
  const c = ctx(SR, bar * 8, 7);
  const chords = [
    { root: 38, notes: [53, 57, 60, 64] }, // Rem9
    { root: 43, notes: [53, 57, 59, 64] }, // Sol9
    { root: 36, notes: [52, 55, 59, 62] }, // Domaj9
    { root: 45, notes: [55, 59, 60, 64] } // Lam9
  ];
  const rhodes = { harm: [[1, 1, 0], [2, 0.22, 1.5], [3, 0.06, 3], [7, 0.05, 12]], attack: 0.006, trem: 0.15 };
  for (let b = 0; b < 8; b++) {
    const ch = chords[Math.floor(b / 2) % 4];
    const t0 = b * bar;
    const first = b % 2 === 0;
    // Piano eléctrico, con un leve rasgueo.
    ch.notes.forEach((m, k) => {
      if (first) {
        tone(c, t0 + k * 0.018, bar * 1.6, midi(m), { ...rhodes, amp: 0.09, decay: 2.6, release: 0.4, pan: -0.3 + k * 0.2 });
      } else {
        tone(c, t0 + beat * 1.5 + k * 0.015, beat * 1.1, midi(m), { ...rhodes, amp: 0.055, decay: 1.2, release: 0.2, pan: 0.3 - k * 0.2 });
      }
    });
    // Bajo.
    const bassNote = first ? ch.root : ch.root + 7;
    tone(c, t0, beat * 1.3, midi(ch.root), { harm: [[1, 1, 0], [2, 0.25, 2]], amp: 0.3, attack: 0.012, decay: 1.4, release: 0.08 });
    tone(c, t0 + beat * 2.5, beat * 0.9, midi(bassNote), { harm: [[1, 1, 0], [2, 0.25, 2]], amp: 0.24, attack: 0.012, decay: 1, release: 0.08 });
    // Batería relajada (un poco "atrasada" para el swing).
    kick(c, t0, 0.55);
    if (b % 2 === 1) kick(c, t0 + beat * 1.75, 0.3);
    kick(c, t0 + beat * 2.5, 0.42);
    snare(c, t0 + beat + 0.02, 0.2);
    snare(c, t0 + beat * 3 + 0.02, 0.2);
    for (let e = 0; e < 8; e++) {
      const swing = e % 2 ? beat * 0.12 : 0;
      hat(c, t0 + e * beat * 0.5 + swing, (e % 2 ? 0.03 : 0.05) * (0.8 + c.rnd() * 0.4));
    }
  }
  // Calidez "lo-fi": quita brillo y satura suave.
  lowpassCircular(c.L, SR, 3600);
  lowpassCircular(c.R, SR, 3600);
  // Vinilo: crujidos y siseo muy suaves.
  let lp = 0;
  for (let i = 0; i < c.n; i++) {
    lp += 0.08 * ((c.rnd() * 2 - 1) - lp);
    let v = lp * 0.02;
    if (c.rnd() < 6 / SR) v += (c.rnd() * 2 - 1) * 0.08;
    c.L[i] = Math.tanh(c.L[i] * 1.3) + v;
    c.R[i] = Math.tanh(c.R[i] * 1.3) + v;
  }
  return { L: c.L, R: c.R };
}

function chill(SR) {
  const bpm = 88;
  const beat = 60 / bpm;
  const bar = beat * 4;
  const c = ctx(SR, bar * 8, 11);
  const arp = ctx(SR, bar * 8, 13);
  const chords = [
    { root: 41, notes: [53, 57, 60, 64] }, // Famaj7
    { root: 45, notes: [55, 57, 60, 64] }, // Lam7
    { root: 38, notes: [53, 57, 60, 62] }, // Rem7
    { root: 46, notes: [53, 57, 58, 62] } // Sibmaj7
  ];
  const pattern = [0, 1, 2, 3, 2, 1, 3, 2];
  for (let b = 0; b < 8; b++) {
    const ch = chords[Math.floor(b / 2) % 4];
    const t0 = b * bar;
    if (b % 2 === 0) {
      // Colchón de acordes: dos voces desafinadas a izquierda y derecha.
      ch.notes.forEach((m) => {
        const f = midi(m);
        const opts = { harm: [[1, 1, 0], [2, 0.12, 0], [3, 0.04, 0]], amp: 0.045, attack: 0.9, decay: 12, release: 1.4 };
        tone(c, t0, bar * 2 - 0.4, f * 1.003, { ...opts, pan: -0.7 });
        tone(c, t0, bar * 2 - 0.4, f * 0.997, { ...opts, pan: 0.7 });
      });
      // Bajo profundo y sostenido.
      tone(c, t0, bar * 2 - 0.3, midi(ch.root), { harm: [[1, 1, 0], [2, 0.15, 0]], amp: 0.22, attack: 0.05, decay: 6, release: 0.5 });
    }
    // Arpegio suave (va al eco).
    for (let e = 0; e < 8; e++) {
      const m = ch.notes[pattern[e]] + 12;
      const vel = e % 2 ? 0.045 : 0.065;
      tone(arp, t0 + e * beat * 0.5, beat * 0.45, midi(m), { harm: [[1, 1, 0], [2, 0.2, 4]], amp: vel, attack: 0.004, decay: 0.35, release: 0.1, pan: e % 2 ? 0.35 : -0.35 });
    }
    // Ritmo ligero.
    kick(c, t0, 0.42);
    kick(c, t0 + beat * 2, 0.32);
    snare(c, t0 + beat, 0.12, 0.08, 0.1);
    snare(c, t0 + beat * 3, 0.12, 0.08, 0.1);
    for (let s = 0; s < 16; s++) hat(c, t0 + s * beat * 0.25, s % 2 ? 0.015 : 0.025, s % 4 < 2 ? -0.4 : 0.4, 90);
  }
  pingPong(arp, c, SR, beat * 0.75, 0.38, 0.45);
  lowpassCircular(c.L, SR, 6500);
  lowpassCircular(c.R, SR, 6500);
  for (let i = 0; i < c.n; i++) {
    c.L[i] = Math.tanh(c.L[i] * 1.2);
    c.R[i] = Math.tanh(c.R[i] * 1.2);
  }
  return { L: c.L, R: c.R };
}

// Piano tranquilo: 64 BPM, mano izquierda en arpegio lento y una melodía
// sencilla y espaciada, con resonancia suave (como con el pedal puesto).
function piano(SR) {
  const bpm = 64;
  const beat = 60 / bpm;
  const bar = beat * 4;
  const c = ctx(SR, bar * 8, 17);
  const dry = ctx(SR, bar * 8, 19);
  // Tono de piano: armónicos que se apagan más rápido cuanto más agudos.
  const pianoNote = (at, dur, m, amp, pan) => {
    const f = midi(m);
    const o = {
      harm: [[1, 1, 0], [2, 0.45, 0.9], [3, 0.2, 1.8], [4, 0.1, 3], [5, 0.05, 4.5]],
      attack: 0.004, decay: m < 55 ? 3.2 : 2.2, release: 0.35, amp
    };
    tone(dry, at, dur, f, { ...o, amp: amp * 1.3, pan });
  };
  const chords = [
    { root: 48, third: 16 }, // Do
    { root: 40, third: 15 }, // Mim
    { root: 45, third: 15 }, // Lam
    { root: 41, third: 16 } // Fa
  ];
  // Melodía original: [compás, tiempo, nota, duración en tiempos]
  const melody = [
    [0, 0, 76, 1.5], [0, 1.5, 79, 1], [0, 2.5, 74, 1.5],
    [1, 0, 71, 2], [1, 2, 76, 2],
    [2, 0, 72, 1], [2, 1, 76, 1], [2, 2, 81, 2],
    [3, 0, 79, 1.5], [3, 1.5, 76, 1], [3, 2.5, 72, 1.5],
    [4, 0, 76, 1], [4, 1, 74, 1], [4, 2, 79, 2],
    [5, 0, 79, 1.5], [5, 2, 76, 2],
    [6, 0, 81, 1.5], [6, 1.5, 79, 1], [6, 2.5, 76, 1.5],
    [7, 0, 74, 1], [7, 1, 72, 3]
  ];
  for (let b = 0; b < 8; b++) {
    const ch = chords[b % 4];
    const t0 = b * bar;
    const lh = [ch.root, ch.root + 7, ch.root + ch.third, ch.root + 7];
    lh.forEach((m, k) => {
      const human = (c.rnd() - 0.5) * 0.03;
      pianoNote(t0 + k * beat + human, beat * (4 - k), m, k === 0 ? 0.11 : 0.07, -0.25);
    });
  }
  for (const [b, at, m, d] of melody) {
    const human = (c.rnd() - 0.5) * 0.025;
    pianoNote(b * bar + at * beat + human, d * beat, m, 0.085 + c.rnd() * 0.02, 0.2);
  }
  // Resonancia suave tipo sala.
  pingPong(dry, c, SR, 0.23, 0.45, 0.35);
  lowpassCircular(c.L, SR, 5200);
  lowpassCircular(c.R, SR, 5200);
  for (let i = 0; i < c.n; i++) {
    c.L[i] = Math.tanh(c.L[i] * 1.1);
    c.R[i] = Math.tanh(c.R[i] * 1.1);
  }
  return { L: c.L, R: c.R };
}

// "Bombeo" típico del house: la música baja un poco en cada golpe del bombo.
function pump(buf, SR, beat, depth = 0.5) {
  const n = buf.L.length;
  const bs = beat * SR;
  for (let i = 0; i < n; i++) {
    const tb = (i % bs) / SR;
    const g = 1 - depth * Math.exp(-tb * 9);
    buf.L[i] *= g;
    buf.R[i] *= g;
  }
}

function mixInto(dst, src, gain = 1) {
  for (let i = 0; i < dst.L.length; i++) {
    dst.L[i] += src.L[i] * gain;
    dst.R[i] += src.R[i] * gain;
  }
}

// Soft house: 120 BPM, bombo en cada tiempo, acordes "deep" en contratiempo,
// bajo cálido y platillos suaves.
function house(SR) {
  const bpm = 120;
  const beat = 60 / bpm;
  const bar = beat * 4;
  const c = ctx(SR, bar * 8, 23);
  const mus = ctx(SR, bar * 8, 29);
  const chords = [
    { root: 45, notes: [60, 64, 67, 71] }, // Lam9
    { root: 41, notes: [57, 60, 64, 67] }, // Famaj9
    { root: 36, notes: [55, 59, 62, 64] }, // Domaj9
    { root: 40, notes: [55, 59, 62, 66] } // Mim9
  ];
  const stab = { harm: [[1, 1, 0], [2, 0.35, 6], [3, 0.12, 10]], attack: 0.004, decay: 0.28, release: 0.06 };
  for (let b = 0; b < 8; b++) {
    const ch = chords[Math.floor(b / 2) % 4];
    const t0 = b * bar;
    // Acordes cortos en contratiempo.
    for (const at of [0.5, 1.5, 2.75, 3.5]) {
      ch.notes.forEach((m, k) => {
        tone(mus, t0 + at * beat, beat * 0.3, midi(m), { ...stab, amp: 0.05, pan: -0.45 + k * 0.3 });
      });
    }
    // Bajo en los contratiempos.
    for (let q = 0; q < 4; q++) {
      const m = q === 3 && b % 2 ? ch.root + 12 : ch.root;
      tone(mus, t0 + (q + 0.5) * beat, beat * 0.4, midi(m), { harm: [[1, 1, 0], [2, 0.3, 3]], amp: 0.26, attack: 0.008, decay: 0.4, release: 0.05 });
    }
    // Batería.
    for (let q = 0; q < 4; q++) kick(c, t0 + q * beat, 0.5);
    snare(c, t0 + beat, 0.12, 0.12, -0.1);
    snare(c, t0 + beat * 3, 0.12, 0.12, 0.1);
    for (let q = 0; q < 4; q++) hat(c, t0 + (q + 0.5) * beat, 0.05, 0.25, 22); // platillo abierto
    for (let s = 0; s < 16; s++) if (s % 2) hat(c, t0 + s * beat * 0.25, 0.012, -0.35, 90);
  }
  pump(mus, SR, beat, 0.55);
  mixInto(c, mus);
  lowpassCircular(c.L, SR, 7000);
  lowpassCircular(c.R, SR, 7000);
  for (let i = 0; i < c.n; i++) {
    c.L[i] = Math.tanh(c.L[i] * 1.2);
    c.R[i] = Math.tanh(c.R[i] * 1.2);
  }
  return { L: c.L, R: c.R };
}

// Pop alegre instrumental: 110 BPM, progresión I–V–vi–IV en Do,
// guitarra rítmica, bajo, batería y una melodía luminosa.
function pop(SR) {
  const bpm = 110;
  const beat = 60 / bpm;
  const bar = beat * 4;
  const c = ctx(SR, bar * 8, 31);
  const lead = ctx(SR, bar * 8, 37);
  const chords = [
    { root: 36, notes: [60, 64, 67] }, // Do
    { root: 43, notes: [59, 62, 67] }, // Sol
    { root: 45, notes: [60, 64, 69] }, // Lam
    { root: 41, notes: [60, 65, 69] } // Fa
  ];
  // Melodía original: [compás, tiempo, nota, duración en tiempos]
  const melody = [
    [0, 0, 76, 0.5], [0, 0.5, 79, 0.5], [0, 1, 81, 1], [0, 2, 79, 0.5], [0, 2.5, 76, 0.5], [0, 3, 74, 1],
    [1, 0, 74, 0.5], [1, 0.5, 76, 0.5], [1, 1, 79, 1], [1, 2, 74, 1], [1, 3, 71, 1],
    [2, 0, 72, 0.5], [2, 0.5, 76, 0.5], [2, 1, 81, 1.5], [2, 2.5, 79, 0.5], [2, 3, 76, 1],
    [3, 0, 77, 1], [3, 1, 76, 0.5], [3, 1.5, 72, 0.5], [3, 2, 74, 2],
    [4, 0, 79, 0.5], [4, 0.5, 81, 0.5], [4, 1, 84, 1], [4, 2, 81, 0.5], [4, 2.5, 79, 0.5], [4, 3, 76, 1],
    [5, 0, 74, 1], [5, 1, 79, 1], [5, 2, 83, 1], [5, 3, 81, 1],
    [6, 0, 81, 0.5], [6, 0.5, 79, 0.5], [6, 1, 76, 1], [6, 2, 72, 0.5], [6, 2.5, 74, 0.5], [6, 3, 76, 1],
    [7, 0, 77, 0.5], [7, 0.5, 76, 0.5], [7, 1, 74, 1], [7, 2, 72, 2]
  ];
  const guitar = { harm: [[1, 1, 0], [2, 0.5, 3], [3, 0.3, 6], [4, 0.15, 9]], attack: 0.003, decay: 0.3, release: 0.05 };
  for (let b = 0; b < 8; b++) {
    const ch = chords[b % 4];
    const t0 = b * bar;
    // Guitarra rítmica en corcheas, rasgueo hacia abajo y arriba.
    for (let e = 0; e < 8; e++) {
      const accent = e % 2 ? 0.6 : 1;
      const notes = e % 2 ? [...ch.notes].reverse() : ch.notes;
      notes.forEach((m, k) => {
        tone(c, t0 + e * beat * 0.5 + k * 0.008, beat * 0.4, midi(m), { ...guitar, amp: 0.045 * accent, pan: e % 2 ? 0.4 : -0.4 });
      });
    }
    // Bajo.
    for (const [at, oct] of [[0, 0], [1.5, 0], [2, 12], [3, 0], [3.5, 7]]) {
      tone(c, t0 + at * beat, beat * 0.45, midi(ch.root + oct), { harm: [[1, 1, 0], [2, 0.35, 3]], amp: 0.24, attack: 0.006, decay: 0.5, release: 0.05 });
    }
    // Batería.
    kick(c, t0, 0.5);
    kick(c, t0 + beat * 2, 0.5);
    if (b % 2) kick(c, t0 + beat * 2.5, 0.35);
    snare(c, t0 + beat, 0.2);
    snare(c, t0 + beat * 3, 0.2);
    for (let e = 0; e < 8; e++) hat(c, t0 + e * beat * 0.5, e % 2 ? 0.025 : 0.04, 0.3, 60);
  }
  // Melodía con timbre brillante tipo campanita.
  for (const [b, at, m, d] of melody) {
    tone(lead, b * bar + at * beat, d * beat * 0.9, midi(m), {
      harm: [[1, 1, 0], [2, 0.3, 2], [3, 0.18, 4], [4, 0.06, 8]], amp: 0.085, attack: 0.006, decay: 0.9, release: 0.12, pan: 0.05
    });
  }
  pingPong(lead, c, SR, beat * 0.75, 0.3, 0.3);
  lowpassCircular(c.L, SR, 7500);
  lowpassCircular(c.R, SR, 7500);
  for (let i = 0; i < c.n; i++) {
    c.L[i] = Math.tanh(c.L[i] * 1.15);
    c.R[i] = Math.tanh(c.R[i] * 1.15);
  }
  return { L: c.L, R: c.R };
}

// Música de spa: sin batería, 60 BPM. Colchón de acordes muy lento,
// arpa suave, campanitas espaciadas con eco largo y un aire de fondo.
function spa(SR) {
  const bpm = 60;
  const beat = 60 / bpm;
  const bar = beat * 4;
  const c = ctx(SR, bar * 8, 41);
  const wet = ctx(SR, bar * 8, 43);
  const chords = [
    { root: 38, notes: [57, 62, 64, 66] }, // Remaj9
    { root: 43, notes: [55, 59, 62, 66] }, // Solmaj9
    { root: 47, notes: [54, 57, 62, 64] }, // Sim11
    { root: 45, notes: [57, 61, 64, 71] } // La(add9)
  ];
  const bells = [74, 76, 78, 81, 83, 86]; // Re pentatónica
  for (let b = 0; b < 8; b++) {
    const ch = chords[Math.floor(b / 2) % 4];
    const t0 = b * bar;
    if (b % 2 === 0) {
      // Colchón: entra y sale muy despacio, abierto a los lados.
      ch.notes.forEach((m) => {
        const f = midi(m);
        const o = { harm: [[1, 1, 0], [2, 0.08, 0]], amp: 0.04, attack: 2.2, decay: 20, release: 2.6 };
        tone(c, t0, bar * 2 - 1, f * 1.002, { ...o, pan: -0.75 });
        tone(c, t0, bar * 2 - 1, f * 0.998, { ...o, pan: 0.75 });
      });
      tone(c, t0, bar * 2 - 0.5, midi(ch.root), { harm: [[1, 1, 0]], amp: 0.12, attack: 1.5, decay: 20, release: 2 });
    }
    // Arpa: arpegio ascendente lento.
    ch.notes.forEach((m, k) => {
      tone(wet, t0 + k * beat + (b % 2 ? beat * 0.5 : 0), beat * 1.5, midi(m + 12), {
        harm: [[1, 1, 0], [2, 0.3, 2], [3, 0.1, 4]], amp: 0.03, attack: 0.004, decay: 1.4, release: 0.3, pan: -0.5 + k * 0.33
      });
    });
    // Campanitas: una o dos por compás, en lugares distintos.
    const count = c.rnd() < 0.5 ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const at = t0 + (Math.floor(c.rnd() * 8) * 0.5) * beat;
      const m = bells[Math.floor(c.rnd() * bells.length)];
      tone(wet, at, beat * 2, midi(m), {
        harm: [[1, 1, 0], [2.76, 0.22, 3], [5.4, 0.08, 6]], amp: 0.05, attack: 0.003, decay: 2.4, release: 0.5, pan: c.rnd() * 1.4 - 0.7
      });
    }
  }
  pingPong(wet, c, SR, beat * 0.75, 0.5, 0.55);
  // Aire muy suave de fondo.
  let lp = 0;
  let lp2 = 0;
  for (let i = 0; i < c.n; i++) {
    lp += 0.03 * ((c.rnd() * 2 - 1) - lp);
    lp2 += 0.03 * ((c.rnd() * 2 - 1) - lp2);
    c.L[i] += lp * 0.05;
    c.R[i] += lp2 * 0.05;
  }
  lowpassCircular(c.L, SR, 6000);
  lowpassCircular(c.R, SR, 6000);
  for (let i = 0; i < c.n; i++) {
    c.L[i] = Math.tanh(c.L[i] * 1.1);
    c.R[i] = Math.tanh(c.R[i] * 1.1);
  }
  return { L: c.L, R: c.R };
}

export const MUSIC = { lofi, chill, piano, house, pop, spa };
