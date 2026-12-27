// Guardado local (por dispositivo) y estadísticas.
const KEY = 'buhofocus:v1';
const RUN_KEY = 'buhofocus:run';

export const DEFAULTS = {
  onboarded: false,
  name: '',
  mascot: 'buho',
  noise: 'chill',
  volume: 60,
  mode: 'libre',
  freeMin: 30,
  freeCustom: false,
  countdown: 5, // segundos de cuenta regresiva al empezar (0 = sin cuenta)
  warns: [{ on: true, min: 10 }, { on: true, min: 5 }], // alarmas antes de terminar la sesión
  sessionHours: 3,
  method: 'clasico',
  custom: { focus: 30, short: 5, long: 15, every: 4 },
  vibrate: true,
  notify: false,
  autoNext: true,
  keepAwake: false,
  bgAudio: true,
  stats: { days: {} },
  bag: [],
  lastAct: null,
  updatedAt: 0,
  lastSync: 0
};

// Campos de configuración que se sincronizan con la cuenta de Google.
export const SETTINGS_KEYS = [
  'onboarded', 'name', 'mascot', 'noise', 'volume', 'mode', 'freeMin', 'freeCustom',
  'sessionHours', 'method', 'custom', 'vibrate', 'autoNext', 'keepAwake', 'bgAudio',
  'countdown', 'warns'
];

const LEGACY_NOISE = { cafe: 'pop', elevador: 'pop', ambiente: 'pop', blanco: 'house', lluvia: 'lofi', marron: 'chill', olas: 'spa' };

const clone = (o) => JSON.parse(JSON.stringify(o));

export function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    return {
      ...clone(DEFAULTS),
      ...raw,
      custom: { ...DEFAULTS.custom, ...(raw.custom || {}) },
      stats: { days: { ...(raw.stats?.days || {}) } },
      bag: Array.isArray(raw.bag) ? raw.bag : [],
      noise: LEGACY_NOISE[raw.noise] || raw.noise || DEFAULTS.noise,
      mascot: raw.mascot === 'reloj' ? 'castor' : (raw.mascot || DEFAULTS.mascot)
    };
  } catch {
    return clone(DEFAULTS);
  }
}

export function save(s, touch = true) {
  if (touch) s.updatedAt = Date.now();
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function loadRun() {
  try { return JSON.parse(localStorage.getItem(RUN_KEY) || 'null'); } catch { return null; }
}

export function saveRun(r) {
  if (r) localStorage.setItem(RUN_KEY, JSON.stringify(r));
  else localStorage.removeItem(RUN_KEY);
}

export function wipe() {
  localStorage.removeItem(KEY);
  localStorage.removeItem(RUN_KEY);
}

export function dayKey(d = new Date()) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dd}`;
}

export function addFocus(s, min) {
  if (!(min > 0)) return;
  const k = dayKey();
  s.stats.days[k] = Math.round(((s.stats.days[k] || 0) + min) * 10) / 10;
}

export const totalFocus = (s) => Object.values(s.stats.days).reduce((a, b) => a + b, 0);

export function streak(s) {
  let n = 0;
  const d = new Date();
  if (!(s.stats.days[dayKey(d)] > 0)) d.setDate(d.getDate() - 1);
  while (s.stats.days[dayKey(d)] > 0) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function lastDays(s, n = 7) {
  const out = [];
  const d = new Date();
  d.setDate(d.getDate() - (n - 1));
  for (let i = 0; i < n; i++) {
    out.push({ key: dayKey(d), day: d.getDay(), min: s.stats.days[dayKey(d)] || 0 });
    d.setDate(d.getDate() + 1);
  }
  return out;
}

// Nivel de la mascota: sube con los minutos de enfoque acumulados.
// Nv 2 = 30 min, Nv 3 = 2 h, Nv 6 = 12.5 h, Nv 10 = 40.5 h …
export function levelInfo(totalMin) {
  const lvl = 1 + Math.floor(Math.sqrt(totalMin / 30));
  const cur = 30 * (lvl - 1) ** 2;
  const next = 30 * lvl ** 2;
  return { lvl, cur, next, pct: (totalMin - cur) / (next - cur) };
}

// Une los datos locales con los de la nube: por día se queda el mayor,
// y la configuración más reciente gana.
export function merge(local, remote) {
  if (!remote) return local;
  const days = { ...(remote.days || {}) };
  for (const [k, v] of Object.entries(local.stats.days)) days[k] = Math.max(v, days[k] || 0);
  const out = { ...local, stats: { days } };
  if ((remote.updatedAt || 0) > (local.updatedAt || 0) && remote.settings) {
    for (const k of SETTINGS_KEYS) if (k in remote.settings) out[k] = remote.settings[k];
    out.updatedAt = remote.updatedAt;
  }
  return out;
}

export function toRemote(s) {
  const settings = {};
  for (const k of SETTINGS_KEYS) settings[k] = s[k];
  return { settings, days: s.stats.days, updatedAt: s.updatedAt };
}
