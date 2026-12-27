import {
  load, save, loadRun, saveRun, wipe, addFocus, totalFocus, streak,
  levelInfo, merge, toRemote, dayKey
} from './store.js';
import { METHODS, methodOf, buildPlan, planSummary, fmtDur } from './plans.js';
import {
  MASCOTS, NOISES, UNLOCKS, PROPS, ACTIVITIES, mascotSVG, sceneSVG, nextActivity, FOCUS_MSGS, IDLE_MSGS
} from './mascots.js';
import { summary, UNITS } from './stats.js';
import { NAME_MAX, activeProjects, projectOf, saveProject, removeProject, goalProgress } from './projects.js';
import { CLOCK_COLORS, clockSVG, clockTheme, validColor } from './clock.js';
import { FACES, DIGITS, timeHTML, setTime, timeInside, faceHTML, faceThumb, digitsThumb, updateFace, applyLook } from './faces.js';
import { t, setLang, lang, LANGS } from './i18n.js';
import * as audio from './audio.js';
import * as sync from './sync.js';

let S = load();
let R = loadRun();
let C = null; // cuenta regresiva en curso: { kind, plan, endAt }
let notice = null; // aviso reciente de tiempo restante: { text, until }
let lastRun = null;
let stack = [];
let screen = 'home';
let hopNext = false;
let view = { unit: 'semana', off: 0, all: false, by: 'projects' }; // periodo visible en Progreso
let projectHit = ''; // mensaje si se cumplió la meta del proyecto
let draft = null; // proyecto que se está creando o cambiando
let goalHit = false; // se cumplió la meta diaria en esta sesión
let deferredInstall = null;
let wakeLock = null;
let confirmReset = false;
let syncMsg = '';
let copied = false;
const idleMsg = IDLE_MSGS[Math.floor(Math.random() * IDLE_MSGS.length)];
setLang(S.lang);

const app = document.getElementById('app');
const live = document.getElementById('live');

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function persist() {
  save(S);
  sync.schedulePush(() => toRemote(S));
}

// ---------- Íconos ----------
const ic = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  back: ic('<path d="M15 18l-6-6 6-6"/>'),
  next: ic('<path d="M9 18l6-6-6-6"/>'),
  pet: ic('<circle cx="12" cy="13" r="7"/><circle cx="9.5" cy="12" r="1.2"/><circle cx="14.5" cy="12" r="1.2"/><path d="M7 7L6 3l4 3M17 7l1-4-4 3"/>'),
  plan: ic('<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M7 13h4M7 17h7"/>'),
  sound: ic('<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/>'),
  stats: ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  gear: ic('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>'),
  minimal: ic('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  user: ic('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>'),
  timer: ic('<circle cx="12" cy="14" r="7"/><path d="M12 14v-4M9 2h6M12 2v5"/>'),
  bell: ic('<path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0"/>'),
  moon: ic('<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>'),
  cloud: ic('<path d="M18 10h-1.3A8 8 0 104 16.3"/><path d="M8 17l4 4 4-4M12 12v9"/>'),
  phone: ic('<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>'),
  trash: ic('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'),
  play: ic('<path d="M7 4l13 8-13 8z"/>'),
  refresh: ic('<path d="M3 12a9 9 0 0115.5-6.3L21 8M21 3v5h-5M21 12a9 9 0 01-15.5 6.3L3 16M3 21v-5h5"/>'),
  share: ic('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>'),
  copy: ic('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/>'),
  mail: ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
  chat: ic('<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/>'),
  brush: ic('<path d="M14 4l6 6-9 9H5v-6z"/><path d="M12 6l6 6"/>'),
  globe: ic('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
  folder: ic('<path d="M3 6a2 2 0 012-2h4l2 3h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>'),
  shuffle: ic('<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>')
};

// ---------- Utilidades ----------
const lvlNow = () => levelInfo(totalFocus(S)).lvl;
const noPet = () => S.mascot === 'ninguna';
const cssVars = (o) => Object.entries(o).map(([k, v]) => `${k}:${v}`).join(';');

// Vista elegida; sin elección, el reloj de sectores acompaña a "Solo reloj".
const faceNow = () => (FACES[S.face] ? S.face : noPet() ? 'sectores' : 'anillo');
const digitsNow = () => (DIGITS[S.digits] ? S.digits : 'clasico');
const timeInFace = () => timeInside(faceNow(), !noPet());

function face(left, ms, cls = 'idle', prop = '') {
  return faceHTML(faceNow(), {
    left,
    pet: noPet() ? '' : mascotHTML(cls, prop),
    scene: noPet() ? '' : sceneSVG(S.mascot),
    time: timeInFace() ? timeHTML(digitsNow(), fmt(ms)) : ''
  });
}

// Mascota con su escenario, o solo el reloj.
const stageHTML = (cls, left = 1) => (noPet()
  ? `<div class="stage-art clock-art">${clockSVG(left)}</div>`
  : `${sceneSVG(S.mascot)}<div class="stage-art">${mascotHTML(cls)}</div>`);

const mascotHTML = (cls = 'idle', prop = '') =>
  `<div class="hopper ${hopNext ? 'hop' : ''}"><div class="mascot ${cls}" data-pet="${S.mascot}">${mascotSVG(S.mascot, lvlNow())}</div></div>${prop ? `<div class="prop">${prop}</div>` : ''}`;

function greeting() {
  const h = new Date().getHours();
  return t(h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches');
}

function fmt(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${String(m).padStart(2, '0')}:${ss}`;
}

const phase = () => (R ? R.plan[R.idx] : null);
function remainingMs() {
  if (!R) return 0;
  if (R.paused || R.waiting) return R.rem;
  return Math.max(0, R.endAt - Date.now());
}
const focusIndex = () => R.plan.slice(0, R.idx + 1).filter((p) => p.type === 'focus').length;
const focusCount = () => R.plan.filter((p) => p.type === 'focus').length;

// Tiempo que falta para terminar toda la sesión (no solo el bloque).
const planMin = (plan) => plan.reduce((a, p) => a + p.min, 0);
const totalRemMs = () => remainingMs() + planMin(R.plan.slice(R.idx + 1)) * 60000;

// Alarmas que sí caben en esta sesión y aún no suenan, en minutos.
const pendingWarns = () => S.warns
  .filter((w) => w.on && w.min < planMin(R.plan) && !(R.warned || []).includes(w.min))
  .map((w) => w.min);

function warnsLabel() {
  const mins = [...new Set(S.warns.filter((w) => w.on).map((w) => w.min))].sort((a, b) => b - a);
  return mins.length ? t('Alarma {n} min antes', { n: mins.join(t(' y ')) }) : t('Sin alarmas previas');
}
const countLabel = () => (S.countdown ? t('Cuenta de {n} s', { n: S.countdown }) : t('Sin cuenta regresiva'));

function phaseTitle() {
  const ph = phase();
  if (!ph) return '';
  if (ph.type === 'focus') {
    return R.kind === 'sesion' ? t('Enfoque · bloque {a} de {b}', { a: focusIndex(), b: focusCount() }) : t('Enfoque');
  }
  return t(ph.type === 'long' ? 'Pausa larga' : 'Pausa');
}

function applyTheme() {
  const m = MASCOTS[S.mascot] || MASCOTS.buho;
  document.body.dataset.theme = m.theme;
  document.body.style.cssText = noPet() ? cssVars(clockTheme(S.clockBg)) : '';
  document.querySelector('meta[name="theme-color"]').content = noPet() ? validColor(S.clockBg) : m.themeColor;
  audio.configure({ noise: S.noise, vol: S.volume / 100 });
  setLang(S.lang);
}

// ---------- Navegación ----------
function go(name) {
  if (screen !== name) stack.push(screen);
  screen = name;
  render();
  window.scrollTo(0, 0);
}
function back() {
  screen = stack.pop() || (R ? 'run' : 'home');
  render();
}
function home() {
  stack = [];
  screen = R ? 'run' : 'home';
  render();
}

// ---------- Pantallas ----------
const bar = (title) =>
  `<header class="bar"><button class="icon-btn" data-a="back" aria-label="${t('Volver')}">${I.back}</button><h1 tabindex="-1">${title}</h1></header>`;

const toggle = (k, label, hint = '') =>
  `<button class="row" role="switch" aria-checked="${!!S[k]}" data-a="toggle" data-v="${k}">
    <span class="row-text"><strong>${label}</strong>${hint ? `<small>${hint}</small>` : ''}</span>
    <span class="switch" aria-hidden="true"><span></span></span>
  </button>`;

const linkRow = (to, icon, label, hint = '') =>
  `<button class="row" data-a="go" data-v="${to}"><span class="row-icon">${icon}</span>
    <span class="row-text"><strong>${label}</strong>${hint ? `<small>${hint}</small>` : ''}</span>${I.next}</button>`;

function petCards() {
  return Object.entries(MASCOTS).map(([id, m]) => `
    <button class="pet ${S.mascot === id ? 'sel' : ''}" data-theme="${m.theme}" ${id === 'ninguna' ? `style="${cssVars(clockTheme(S.clockBg))}"` : ''} data-a="pet" data-v="${id}" aria-pressed="${S.mascot === id}">
      <span class="pet-art">${id === 'ninguna' ? clockSVG(0.75) : mascotSVG(id, lvlNow())}</span>
      <strong>${t(m.name)}</strong>
    </button>`).join('');
}

// Cada proyecto con el avance de su meta; al tocarlo se edita.
function projectRows() {
  const list = activeProjects(S);
  if (!list.length) return `<p class="muted">${t('Crea un proyecto, ponle una meta de horas y elígelo antes de empezar.')}</p>`;
  return list.map((p) => {
    const g = goalProgress(S, p);
    const per = t(p.per === 'semana' ? 'esta semana' : 'en total');
    return `<button class="task-row project-row" data-a="project-edit" data-v="${p.id}">
      <span><strong>${esc(p.name)}</strong><small class="muted">${p.goal ? t('{a} de {b} {p}', { a: fmtDur(g.min), b: fmtDur(p.goal), p: per }) : `${fmtDur(g.min)} ${per}`}</small></span>
      <strong>${!p.goal ? '' : g.done ? `✓ ${t('Cumplida')}` : `${Math.floor(g.pct * 100)}%`}</strong>
      ${p.goal ? `<span class="share" aria-hidden="true"><span style="width:${Math.min(100, g.pct * 100)}%"></span></span>` : ''}</button>`;
  }).join('');
}

function swatches() {
  const own = !CLOCK_COLORS.some(([c]) => c === S.clockBg);
  return `<div class="swatches" role="group" aria-label="${t('Color de fondo')}">${CLOCK_COLORS.map(([c, n]) => `
      <button class="swatch ${S.clockBg === c ? 'sel' : ''}" style="background:${c}" data-a="clock-color" data-v="${c}" aria-label="${t(n)}" aria-pressed="${S.clockBg === c}"></button>`).join('')}
      <label class="swatch any ${own ? 'sel' : ''}" title="${t('Otro color')}"><input type="color" data-f="clock" value="${validColor(S.clockBg)}" aria-label="${t('Elegir otro color')}"></label>
    </div>`;
}

// Todas las mascotas a la vista; el ambiente y la música solo de la elegida.
function petPicker() {
  const m = MASCOTS[S.mascot] || MASCOTS.buho;
  return `<div class="pets">${petCards()}</div>
    ${noPet() ? swatches() : `<p class="muted center-text">${t(m.themeName)} · ${t(NOISES[m.noise])}</p>`}`;
}

const alarmPicker = () => `<div class="chips three">${Object.entries(audio.ALARMS).map(([id, n]) => `
  <button class="chip ${S.alarm === id ? 'sel' : ''}" aria-pressed="${S.alarm === id}" data-a="alarm" data-v="${id}">${t(n)}</button>`).join('')}</div>`;

// Acceso al estilo del reloj, con el que se usa ahora.
const styleRow = () => `<button class="summary style-row" data-a="go" data-v="vista">
  ${faceThumb(faceNow())}<span><strong>${t('Estilo del reloj')}</strong><small>${t(FACES[faceNow()])} · ${t(DIGITS[digitsNow()])}</small></span>
  <span class="link-like">${t('Cambiar')}</span></button>`;

function startBtn() {
  const min = S.mode === 'libre' ? S.freeMin : planMin(makePlan('sesion'));
  return `<button class="btn primary big start" data-a="start">${I.play}<span>${t('Empezar')} · ${fmtDur(min)}</span></button>`;
}

// Enlace para compartir: la dirección de la app, sin parámetros.
const shareUrl = () => location.origin + location.pathname.replace(/index\.html$/, '');

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Sin https el portapapeles moderno no está disponible: método clásico.
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

const SCREENS = {
  onboard: () => `
    <div class="screen center duo">
      <div class="col-a">
      <div class="lang-pick" role="group" aria-label="${t('Idioma')}">${Object.entries(LANGS).map(([id, n]) => `<button lang="${id}" data-a="lang" data-v="${id}" aria-pressed="${lang() === id}">${n}</button>`).join('')}</div>
      <div class="stage small">${noPet() ? clockSVG(0.75) : mascotHTML('idle')}</div>
      <h1 class="title" tabindex="-1">${t('Te damos la bienvenida a Búho Focus')}</h1>
      <p class="muted">${t('Tu compañero para estudiar con pausas sanas.')}</p>
      <label class="field"><span>${t('¿Cómo te llamas?')} <small id="cnt">${S.name.length}/12</small></span>
        <input data-f="name" maxlength="12" value="${esc(S.name)}" placeholder="${t('Tu nombre')}" autocomplete="given-name"></label>
      </div><div class="col-b">
      <p class="label">${t('Elige tu mascota o solo el reloj')}</p>
      ${petPicker()}
      <div class="sticky-cta"><button class="btn primary big" data-a="finish-onboard">${t('Comenzar')}</button></div>
      </div>
    </div>`,

  home: () => {
    const lv = levelInfo(totalFocus(S));
    const presets = [10, 15, 30, 45, 60].map((m) => {
      const sel = !S.freeCustom && S.freeMin === m;
      return `<button class="chip ${sel ? 'sel' : ''}" aria-pressed="${sel}" data-a="preset" data-v="${m}">${m}</button>`;
    }).join('');
    const plan = buildPlan(S.sessionHours * 60, methodOf(S));
    const sum = planSummary(plan);
    const m = methodOf(S);
    return `
    <div class="screen home">
      <header class="top">
        <div><p class="muted">${greeting()},</p><h1 tabindex="-1">${esc(S.name || t('amigo'))}</h1></div>
        <button class="lvl" data-a="go" data-v="progreso" aria-label="${t('Nivel {n}, ver progreso', { n: lv.lvl })}">${t('Nv')} ${lv.lvl}</button>
      </header>
      <div class="controls">
      <div class="seg" role="group" aria-label="${t('Modo')}">
        <button data-a="mode" data-v="libre" aria-pressed="${S.mode === 'libre'}">${t('Tiempo definido')}</button>
        <button data-a="mode" data-v="sesion" aria-pressed="${S.mode === 'sesion'}">${t('Sesión de estudio')}</button>
      </div>
      ${S.mode === 'libre' ? `
        <div class="chips" aria-label="${t('Minutos')}">${presets}
          <button class="chip dashed ${S.freeCustom ? 'sel' : ''}" aria-pressed="${S.freeCustom}" data-a="go" data-v="custom">${S.freeCustom ? S.freeMin : t('Otro')}</button>
        </div>` : `
        <button class="summary" data-a="go" data-v="sesion">
          <span><strong>${fmtDur(S.sessionHours * 60)} · ${t(m.name)}</strong>
          <small>${t('{n} bloques de {f} min · pausas de {s} y {l} min', { n: sum.blocks, f: m.focus, s: m.short, l: m.long })}</small></span>
          <span class="link-like">${t('Cambiar')}</span>
        </button>`}
      <div class="what">
      <input class="task-input" data-f="task" maxlength="40" list="recent-tasks" value="${esc(S.task)}" placeholder="${t('Actividad (opcional)')}" aria-label="${t('Nombre de la actividad, opcional')}" autocomplete="off" enterkeyhint="done">
      <datalist id="recent-tasks">${recentTasks().map((k) => `<option value="${esc(k)}"></option>`).join('')}</datalist>
      <span class="project-pick ${S.project ? 'on' : ''}">${I.folder}<select data-f="project" aria-label="${t('Proyecto')}">
        <option value="">${t(S.project ? 'Sin proyecto' : 'Proyecto')}</option>
        ${activeProjects(S).map((p) => `<option value="${p.id}" ${S.project === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
        <option value="+">${t('+ Nuevo proyecto')}</option></select></span>
      </div>
      ${startBtn()}
      <button class="btn link timer-link" data-a="go" data-v="tiempo">${I.timer}<span>${countLabel()} · ${warnsLabel()}</span></button>
      </div>
      <section class="stage">
        ${noPet() ? '' : `<p class="bubble">${t(idleMsg)}</p>`}
        ${stageHTML('idle')}
        <button class="style-btn" data-a="go" data-v="vista" aria-label="${t('Estilo del reloj')}">${faceThumb(faceNow())}<span>${t('Estilo')}</span></button>
      </section>
      <nav class="dock" aria-label="${t('Opciones')}">
        <button data-a="go" data-v="mascota">${I.pet}<span>${t('Mascota')}</span></button>
        <button data-a="go" data-v="sesion">${I.plan}<span>${t('Sesión')}</span></button>
        <button data-a="go" data-v="sonido">${I.sound}<span>${t('Sonido')}</span></button>
        <button data-a="go" data-v="progreso">${I.stats}<span>${t('Progreso')}</span></button>
        <button data-a="go" data-v="ajustes">${I.gear}<span>${t('Ajustes')}</span></button>
      </nav>
      <button class="btn link opinar" data-a="opinar">${t('Opinar sobre la app')}</button>
      <a class="btn link legal" href="conoce/legal/${lang() === 'en' ? 'en/' : ''}">${t('Aviso legal y privacidad')}</a>
    </div>`;
  },

  count: () => `
    <div class="screen center duo">
      <section class="stage">${stageHTML('idle')}</section>
      <div class="col-b">
      <h1 class="title" tabindex="-1">${t('Prepárate,')} ${esc(S.name || t('amigo'))}</h1>
      ${timeHTML(digitsNow(), String(countLeft()), 'count', 'count')}
      <p class="muted">${t('Tu sesión de {n} está por comenzar.', { n: fmtDur(planMin(C.plan)) })}</p>
      <button class="btn primary big" data-a="count-now">${t('Empezar ya')}</button>
      <button class="btn" data-a="count-cancel">${t('Cancelar')}</button>
      </div>
    </div>`,

  run: () => {
    const ph = phase();
    if (!ph) return SCREENS.home();
    const isBreak = ph.type !== 'focus';
    const act = isBreak ? (R.act || 'agua') : null;
    const cls = R.waiting ? 'idle' : isBreak ? `act act-${act}` : (R.paused ? 'idle' : 'focus');
    const prop = isBreak ? PROPS[act] : (R.paused || R.waiting ? '' : PROPS.libro);
    const msg = noPet()
      ? (R.waiting ? (isBreak ? t('Hora de la pausa: {a}.', { a: t(ACTIVITIES[act].label).toLowerCase() }) : t('Pausa terminada.'))
        : R.paused ? t('En pausa') : notice ? notice.text : isBreak ? t(ACTIVITIES[act].label) : '')
      : R.waiting
      ? (isBreak ? t('¡Hora de la pausa! Voy a: {a}.', { a: t(ACTIVITIES[act].label).toLowerCase() }) : t('¡Pausa terminada! ¿Seguimos?'))
      : R.paused ? t('En pausa. Aquí te espero.')
      : notice ? notice.text
      : isBreak ? t(ACTIVITIES[act].msg)
      : t(FOCUS_MSGS[R.idx % FOCUS_MSGS.length]);
    const nx = R.plan[R.idx + 1];
    const nextTxt = nx ? t(nx.type === 'focus' ? 'Sigue: enfoque de {n} min' : nx.type === 'long' ? 'Sigue: pausa larga de {n} min' : 'Sigue: pausa de {n} min', { n: nx.min }) : t('Último bloque');
    const mainBtn = t(R.waiting ? (isBreak ? 'Comenzar pausa' : 'Comenzar bloque') : R.paused ? 'Reanudar' : 'Pausar');
    return `
    <div class="screen run ${isBreak ? 'is-break' : ''}">
      <header class="top">
        <p class="phase">${phaseTitle()}${isBreak ? '' : [projectOf(S, R.project)?.name, R.task].filter(Boolean).map((x) => ` · ${esc(x)}`).join('')}</p>
        <button class="icon-btn" data-a="minimal" aria-label="${t('Modo mínimo')}">${I.minimal}</button>
      </header>
      ${face(remainingMs() / (ph.min * 60000), remainingMs(), cls, prop)}
      <div class="panel">
      ${msg ? `<p class="bubble">${msg}</p>` : ''}
      ${timeInFace() ? '' : timeHTML(digitsNow(), fmt(remainingMs()))}
      <p class="muted center-text">${nextTxt}</p>
      <div class="run-tools">
        <button class="chip" data-a="go" data-v="sonido">${I.sound}<span>${t(NOISES[S.noise])}</span></button>
        <button class="chip accent" data-a="go" data-v="vista">${I.brush}<span>${t('Estilo')}</span></button>
        ${isBreak ? `<button class="chip" data-a="other-act">${I.shuffle}<span>${t('Otra actividad')}</span></button>` : ''}
        ${isBreak && !R.waiting ? `<button class="chip" data-a="skip">${t('Saltar pausa')}</button>` : ''}
      </div>
      <div class="actions">
        <button class="btn primary" data-a="toggle-pause">${mainBtn}</button>
        <button class="btn" data-a="end">${t('Terminar')}</button>
      </div>
      <button class="btn link" data-a="restart">${I.refresh}<span>${t('Volver a empezar desde el inicio')}</span></button>
      </div>
    </div>`;
  },

  minimal: () => `
    <button class="minimal" data-a="exit-minimal" aria-label="${t('Salir del modo mínimo')}">
      <span class="phase">${phaseTitle()}</span>
      ${timeHTML(digitsNow(), fmt(remainingMs()))}
      <small>${t('Toca para volver')}</small>
    </button>`,

  alarm: () => {
    const lr = lastRun || { kind: 'libre', plan: [{ type: 'focus', min: S.freeMin }] };
    const sum = planSummary(lr.plan);
    const txt = lr.kind === 'libre'
      ? t('Completaste {n} de enfoque.', { n: fmtDur(sum.focusMin) })
      : t('¡Terminaste tu sesión! {n} de enfoque en {b} bloques.', { n: fmtDur(sum.focusMin), b: sum.blocks });
    return `
    <div class="screen center alarm duo">
      <section class="stage">${stageHTML('jump', 0)}</section>
      <div class="col-b">
      <h1 class="title" tabindex="-1">${t('¡Tiempo,')} ${esc(S.name || t('amigo'))}!</h1>
      <p class="muted">${txt}</p>
      ${projectHit ? `<p class="bubble">${esc(projectHit)}</p>` : ''}
      ${goalHit ? `<p class="bubble">${goalMsg()}</p>` : ''}
      <button class="btn primary big" data-a="choose-again">${t('Elegir otro tiempo')}</button>
      <button class="btn" data-a="repeat">${lr.kind === 'libre' ? t('Repetir {n} min', { n: lr.plan[0].min }) : t('Repetir la sesión')}</button>
      <button class="btn link" data-a="choose-again">${t('Terminar')}</button>
      </div>
    </div>`;
  },

  custom: () => `
    ${bar(t('Tiempo personalizado'))}
    <div class="sub">
      <p class="muted">${t('Escribe cuántos minutos quieres enfocarte (1 a 240).')}</p>
      <div class="stepper big">
        <button class="icon-btn" data-a="cmin" data-v="-5" aria-label="${t('Menos 5 minutos')}">−</button>
        <input id="cmin" type="number" inputmode="numeric" min="1" max="240" value="${S.freeMin}" aria-label="${t('Minutos')}">
        <button class="icon-btn" data-a="cmin" data-v="5" aria-label="${t('Más 5 minutos')}">+</button>
      </div>
      <button class="btn primary big" data-a="custom-save">${t('Usar este tiempo')}</button>
    </div>`,

  tiempo: () => {
    const step = (a, i, v, label, dis) =>
      `<button class="icon-btn" data-a="${a}" data-i="${i}" data-v="${v}" aria-label="${label}" ${dis ? 'disabled' : ''}>${v < 0 ? '−' : '+'}</button>`;
    return `
    ${bar(t('Cuenta y alarmas'))}
    <div class="sub">
      <p class="label">${t('Cuenta regresiva al empezar')}</p>
      <div class="chips four">${[0, 3, 5, 10].map((s) => `
        <button class="chip ${S.countdown === s ? 'sel' : ''}" aria-pressed="${S.countdown === s}" data-a="count-set" data-v="${s}">${s ? `${s} s` : t('Sin')}</button>`).join('')}</div>
      <div class="stepper-row card"><span><strong>${t('Segundos')}</strong></span>
        <div class="stepper">
          ${step('count-step', 0, -1, t('Un segundo menos'), S.countdown <= 0)}
          <output>${S.countdown} s</output>
          ${step('count-step', 0, 1, t('Un segundo más'), S.countdown >= 60)}
        </div></div>
      <p class="label">${t('Alarmas antes de terminar la sesión')}</p>
      ${S.warns.map((w, i) => `
      <div class="card">
        <button class="row plain" role="switch" aria-checked="${w.on}" data-a="warn-toggle" data-v="${i}">
          <span class="row-text"><strong>${t('Alarma')} ${i + 1}</strong><small>${w.on ? t('Suena cuando faltan {n} min', { n: w.min }) : t('Desactivada')}</small></span>
          <span class="switch" aria-hidden="true"><span></span></span>
        </button>
        ${w.on ? `<div class="stepper center">
          ${step('warn-step', i, -1, `${t('Alarma')} ${i + 1}: ${t('un minuto menos')}`, w.min <= 1)}
          <output>${w.min} min</output>
          ${step('warn-step', i, 1, `${t('Alarma')} ${i + 1}: ${t('un minuto más')}`, w.min >= 60)}
        </div>` : ''}
      </div>`).join('')}
      <button class="btn" data-a="test-warn">${I.play}<span>${t('Probar aviso')}</span></button>
      <p class="muted">${t('En una sesión de estudio cuentan para el final de toda la sesión, no de cada bloque. Si la sesión dura lo mismo o menos que la alarma, no suena.')}</p>
      <p class="label">${t('Sonido de la alarma al terminar')}</p>
      ${alarmPicker()}
      <button class="btn primary big" data-a="back">${t('Listo')}</button>
    </div>`;
  },

  mascota: () => `
    ${bar(t('Mascota o reloj'))}
    <div class="sub picker duo">
      <section class="stage">${stageHTML('idle', 0.75)}</section>
      <div class="col-b">${petPicker()}
      ${styleRow()}
      <div class="sticky-cta">${startBtn()}</div></div>
    </div>`,

  sesion: () => {
    const m = methodOf(S);
    const plan = buildPlan(S.sessionHours * 60, m);
    const sum = planSummary(plan);
    const total = plan.reduce((a, p) => a + p.min, 0);
    const cust = (k, label, step, min, max) => `
      <div class="stepper-row"><span>${label}</span>
        <div class="stepper">
          <button class="icon-btn" data-a="cust" data-k="${k}" data-v="${-step}" data-min="${min}" data-max="${max}" aria-label="${t('Menos')}">−</button>
          <output>${S.custom[k]}${k === 'every' ? '' : ' min'}</output>
          <button class="icon-btn" data-a="cust" data-k="${k}" data-v="${step}" data-min="${min}" data-max="${max}" aria-label="${t('Más')}">+</button>
        </div></div>`;
    return `
    ${bar(t('Sesión de estudio'))}
    <div class="sub">
      <div class="stepper-row card"><span><strong>${t('¿Cuánto vas a estudiar?')}</strong></span>
        <div class="stepper">
          <button class="icon-btn" data-a="hours" data-v="-0.5" aria-label="${t('Menos media hora')}">−</button>
          <output>${fmtDur(S.sessionHours * 60)}</output>
          <button class="icon-btn" data-a="hours" data-v="0.5" aria-label="${t('Más media hora')}">+</button>
        </div></div>
      <p class="label">${t('Método')}</p>
      ${Object.entries(METHODS).map(([id, mm]) => `
        <button class="option ${S.method === id ? 'sel' : ''}" aria-pressed="${S.method === id}" data-a="method" data-v="${id}">
          <strong>${t(mm.name)}${id === 'clasico' ? ` · ${t('recomendado')}` : ''}</strong><small>${t(mm.desc)}</small></button>`).join('')}
      ${S.method === 'personal' ? `<div class="card">
        ${cust('focus', t('Enfoque'), 5, 5, 120)}${cust('short', t('Pausa corta'), 1, 1, 30)}
        ${cust('long', t('Pausa larga'), 5, 5, 60)}${cust('every', t('Pausa larga cada (bloques)'), 1, 2, 8)}</div>` : ''}
      <div class="card">
        <strong>${t('Tu plan')}</strong>
        <p class="muted">${t('{n} bloques de enfoque ({f}) · duración total {d}', { n: sum.blocks, f: fmtDur(sum.focusMin), d: fmtDur(total) })}</p>
        <div class="timeline" aria-hidden="true">${plan.map((p) => `<span class="${p.type}" style="flex:${p.min}"></span>`).join('')}</div>
      </div>
      ${toggle('autoNext', t('Iniciar la siguiente ronda automáticamente'), t('Al terminar la pausa empieza solo el siguiente bloque de enfoque.'))}
      ${toggle('autoBreak', t('Iniciar las pausas automáticamente'), t('Al terminar un bloque empieza sola la pausa.'))}
      <button class="btn primary big" data-a="use-plan">${t('Usar este plan')}</button>
    </div>`;
  },

  sonido: () => `
    ${bar(t('Sonido'))}
    <div class="sub">
      <p class="muted">${t('Música o sonido de fondo para concentrarte (opcional). Toca uno para escucharlo.')}</p>
      ${Object.entries(NOISES).map(([id, label]) => `
        <button class="option row-like ${S.noise === id ? 'sel' : ''}" aria-pressed="${S.noise === id}" data-a="noise" data-v="${id}">
          <strong>${t(label)}</strong>${id === MASCOTS[S.mascot].noise ? `<small>${t('Sonido de tu mascota')}</small>` : ''}</button>`).join('')}
      <label class="field"><span>${t('Volumen')} <small id="vol">${S.volume}%</small></span>
        <input type="range" min="0" max="100" step="5" value="${S.volume}" data-f="volume"></label>
      <div class="card">
        <strong>${t('Sonido de la alarma')}</strong>
        <p class="muted">${t('Suena al cambiar de bloque y al terminar. Toca uno para escucharlo.')}</p>
        ${alarmPicker()}
      </div>
    </div>`,

  progreso: () => {
    const lv = levelInfo(totalFocus(S));
    const d = summary(S, view.unit, view.off);
    const showGoal = S.goal && (view.unit === 'semana' || view.unit === 'mes');
    const max = Math.max(view.unit === 'dia' ? 30 : 60, showGoal ? S.goal : 0, ...d.bars.map((b) => b.min));
    const nextU = noPet() ? null : UNLOCKS.find((u) => u.lvl > lv.lvl);
    const logMin = d.tasks.reduce((x, k) => x + k.min, 0) || 1;
    const goalTile = !S.goal
      ? `<strong>${t('Elegir')}</strong><small>${t('Meta diaria')}</small>`
      : view.unit === 'dia'
        ? `<strong>${Math.min(100, Math.floor((d.min / S.goal) * 100))}%${d.min >= S.goal ? ' ✓' : ''}</strong><small>${t('de')} ${fmtDur(S.goal)}</small>`
        : `<strong>${d.goals} ${t(d.goals === 1 ? 'día' : 'días')}</strong><small>${t('con meta cumplida')}</small>`;
    const rows = d[view.by];
    const tasks = view.all ? rows : rows.slice(0, 4);
    const rowName = (k) => (view.by === 'projects' ? projectOf(S, k.name)?.name || t('Sin proyecto') : k.name || t('Sin nombre'));
    return `
    ${bar(t('Progreso'))}
    <div class="sub stats-view duo">
      <div class="col-a">
      <div class="seg four" role="group" aria-label="${t('Periodo')}">${Object.entries(UNITS).map(([id, n]) => `
        <button data-a="unit" data-v="${id}" aria-pressed="${view.unit === id}">${t(n)}</button>`).join('')}</div>
      <div class="period">
        <button class="icon-btn" data-a="period" data-v="-1" aria-label="${t('Periodo anterior')}">${I.back}</button>
        <strong>${d.title}</strong>
        <button class="icon-btn" data-a="period" data-v="1" aria-label="${t('Periodo siguiente')}" ${view.off >= 0 ? 'disabled' : ''}>${I.next}</button>
      </div>
      <div class="stats">
        <div class="card stat"><strong>${fmtDur(d.min)}</strong><small>${t('Enfoque')}</small></div>
        <div class="card stat"><strong>${d.blocks ?? '—'}</strong><small>${t(d.blocks === 1 ? 'Bloque' : 'Bloques')}</small></div>
        <button class="card stat" data-a="go" data-v="meta">${goalTile}</button>
      </div>
      <div class="card">
        <strong>${t('Tiempo de enfoque')}</strong>
        <small class="muted" id="readout">${t(d.noHours ? 'De este día solo se guardó el total, sin horas.' : 'Toca una barra para ver el detalle.')}</small>
        <div class="chart" style="--n:${d.bars.length}">
          ${showGoal ? `<span class="goal-line" style="--h:${S.goal / max}"><small>${t('Meta')}</small></span>` : ''}
          ${d.bars.map((b) => `<button class="col ${b.now ? 'now' : ''}" data-a="bar" aria-label="${b.name}: ${fmtDur(b.min)}">
            <span class="plot"><span class="b" style="height:${(b.min / max) * 100}%"></span></span><span class="d">${b.label}</span></button>`).join('')}
        </div>
      </div>
      ${d.heat ? `<div class="card">
        <strong>${t('Tu año, día por día')}</strong>
        <small class="muted" id="heat-out">${t('Toca un día para ver el detalle.')}</small>
        <div class="heat" aria-hidden="true">${'<i></i>'.repeat(d.heat.skip)}${d.heat.cells.map((c) => `<span class="h${c.lvl}" data-a="heat" data-v="${c.name}: ${fmtDur(c.min)}"></span>`).join('')}</div>
        <div class="heat-key" aria-hidden="true">${t('Menos')}${[0, 1, 2, 3, 4].map((n) => `<span class="h${n}"></span>`).join('')}${t('Más')}</div>
      </div>` : ''}
      </div><div class="col-b">
      ${d.best && view.unit !== 'dia' ? `<div class="card">
        <strong>${t('Tus mejores horas:')} ${d.best}</strong>
        <div class="chart short" style="--n:24">${d.hours.map((m, h) => `<button class="col ${m > 0 && m === Math.max(...d.hours) ? 'now' : ''}" data-a="bar" data-out="hours-out" aria-label="${t('De {a} a {b} h', { a: h, b: h + 1 })}: ${fmtDur(m)}">
          <span class="plot"><span class="b" style="height:${(m / Math.max(...d.hours)) * 100}%"></span></span><span class="d">${h % 6 === 0 ? h : ''}</span></button>`).join('')}</div>
        <small class="muted" id="hours-out">${t('Horas del día (0 a 24)')}</small>
      </div>` : ''}
      <div class="card">
        <strong>${t('A dónde va tu tiempo')}</strong>
        <div class="seg" role="group" aria-label="${t('Ver por')}">
          <button data-a="by" data-v="projects" aria-pressed="${view.by === 'projects'}">${t('Proyectos')}</button>
          <button data-a="by" data-v="tasks" aria-pressed="${view.by === 'tasks'}">${t('Actividades')}</button>
        </div>
        ${tasks.length ? tasks.map((k) => `<div class="task-row">
          <span><strong>${esc(rowName(k))}</strong><small class="muted">${k.blocks} ${t(k.blocks === 1 ? 'bloque' : 'bloques')} · ${k.when}</small></span>
          <strong>${fmtDur(k.min)} · ${Math.round((k.min / logMin) * 100)}%</strong>
          <span class="share" aria-hidden="true"><span style="width:${(k.min / logMin) * 100}%"></span></span></div>`).join('') : `<p class="muted">${t('Aquí verás el tiempo de cada actividad. Escribe su nombre en el inicio antes de empezar.')}</p>`}
        ${rows.length > 4 ? `<button class="btn link" data-a="all-tasks">${view.all ? t('Ver menos') : `${t('Ver todas')} (${rows.length})`}</button>` : ''}
      </div>
      <div class="card">
        <strong>${t('Metas por proyecto')}</strong>
        ${projectRows()}
        <button class="btn" data-a="project-edit" data-v="">${t('+ Nuevo proyecto')}</button>
      </div>
      <div class="card level">
        ${noPet() ? '' : `<div class="mini-pet">${mascotSVG(S.mascot, lv.lvl)}</div>`}
        <div><strong>${noPet() ? '' : `${t(MASCOTS[S.mascot].name)} · `}${t('Nivel')} ${lv.lvl} · ${t('Racha:')} ${streak(S)} ${t(streak(S) === 1 ? 'día' : 'días')}</strong>
          <div class="xp" role="progressbar" aria-label="${t('Avance al siguiente nivel')}" aria-valuenow="${Math.round(lv.pct * 100)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${Math.round(lv.pct * 100)}%"></span></div>
          <small class="muted">${t('{a} en total · faltan {b} para el nivel {n}', { a: fmtDur(totalFocus(S)), b: fmtDur(lv.next - totalFocus(S)), n: lv.lvl + 1 })}${nextU ? ` · ${t('nivel')} ${nextU.lvl}: ${t(nextU.name)}` : ''}</small></div>
      </div>
      </div>
    </div>`;
  },

  proyecto: () => {
    const d = draft || (draft = { id: '', name: '', goal: 300, per: 'semana' });
    return `
    ${bar(t(d.id ? 'Editar proyecto' : 'Nuevo proyecto'))}
    <div class="sub">
      <label class="field"><span>${t('Nombre del proyecto')}</span>
        <input data-f="project-name" maxlength="${NAME_MAX}" value="${esc(d.name)}" placeholder="${t('Por ejemplo: Tesis')}" autocomplete="off" enterkeyhint="done"></label>
      <p class="label">${t('Meta de tiempo')}</p>
      <div class="seg" role="group" aria-label="${t('Meta de tiempo')}">
        <button data-a="project-per" data-v="semana" aria-pressed="${d.per === 'semana'}">${t('Por semana')}</button>
        <button data-a="project-per" data-v="total" aria-pressed="${d.per === 'total'}">${t('En total')}</button>
      </div>
      <div class="stepper-row card"><span><strong>${t('Meta')}</strong></span>
        <div class="stepper">
          <button class="icon-btn" data-a="project-goal" data-v="-60" aria-label="${t('Una hora menos')}" ${d.goal <= 0 ? 'disabled' : ''}>−</button>
          <output>${d.goal ? fmtDur(d.goal) : t('Sin meta')}</output>
          <button class="icon-btn" data-a="project-goal" data-v="60" aria-label="${t('Una hora más')}">+</button>
        </div></div>
      <div class="chips four">${[60, 300, 600, 3000].map((m) => `
        <button class="chip ${d.goal === m ? 'sel' : ''}" aria-pressed="${d.goal === m}" data-a="project-goal-set" data-v="${m}">${fmtDur(m)}</button>`).join('')}</div>
      <button class="btn primary big" id="project-save" data-a="project-save" ${d.name.trim() ? '' : 'disabled'}>${t('Guardar proyecto')}</button>
      ${d.id ? `<button class="btn link" data-a="project-remove">${t(d.sure ? 'Toca otra vez para confirmar' : 'Quitar proyecto')}</button>
      <p class="muted">${t('Al quitarlo, el tiempo ya registrado se conserva.')}</p>` : ''}
    </div>`;
  },

  meta: () => `
    ${bar(t('Meta diaria'))}
    <div class="sub">
      <p class="muted">${t('¿Cuánto quieres enfocarte cada día? Es opcional.')}</p>
      <div class="chips four">${[0, 30, 60, 120].map((m) => `
        <button class="chip ${S.goal === m ? 'sel' : ''}" aria-pressed="${S.goal === m}" data-a="goal-set" data-v="${m}">${m ? fmtDur(m) : t('Sin')}</button>`).join('')}</div>
      <div class="stepper-row card"><span><strong>${t('Tiempo al día')}</strong></span>
        <div class="stepper">
          <button class="icon-btn" data-a="goal-step" data-v="-15" aria-label="${t('15 minutos menos')}" ${S.goal <= 0 ? 'disabled' : ''}>−</button>
          <output>${S.goal ? fmtDur(S.goal) : t('Sin meta')}</output>
          <button class="icon-btn" data-a="goal-step" data-v="15" aria-label="${t('15 minutos más')}" ${S.goal >= 720 ? 'disabled' : ''}>+</button>
        </div></div>
      <p class="muted">${t('Si la cambias, los días anteriores se comparan con la meta nueva.')}</p>
      <button class="btn primary big" data-a="back">${t('Listo')}</button>
    </div>`,

  vista: () => {
    const ph = phase();
    const left = ph ? remainingMs() / (ph.min * 60000) : 0.4;
    const ms = ph ? remainingMs() : 468000;
    const pick = (opts, cur, a, thumb) => Object.entries(opts).map(([id, n]) =>
      `<button class="look ${cur === id ? 'sel' : ''}" aria-pressed="${cur === id}" data-a="${a}" data-v="${id}">${thumb(id)}<span>${t(n)}</span></button>`).join('');
    return `
    ${bar(t('Estilo del reloj'))}
    <div class="sub picker duo vista">
      <div class="col-a preview">${face(left, ms, 'focus')}${timeInFace() ? '' : timeHTML(digitsNow(), fmt(ms))}</div>
      <div class="col-b">
      <p class="label">${t('Avance')}</p>
      <div class="chips four">${pick(FACES, faceNow(), 'face', faceThumb)}</div>
      <p class="label">${t('Números')}</p>
      <div class="chips three">${pick(DIGITS, digitsNow(), 'digits', digitsThumb)}</div>
      ${noPet() ? `<p class="label">${t('Color de fondo')}</p>${swatches()}` : ''}
      <button class="btn primary big" data-a="back">${t('Listo')}</button>
      </div>
    </div>`;
  },

  idioma: () => `
    ${bar(t('Idioma'))}
    <div class="sub">
      ${Object.entries(LANGS).map(([id, n]) => `
        <button class="option row-like ${lang() === id ? 'sel' : ''}" lang="${id}" aria-pressed="${lang() === id}" data-a="lang" data-v="${id}"><strong>${n}</strong></button>`).join('')}
    </div>`,

  ajustes: () => `
    ${bar(t('Ajustes'))}
    <div class="sub list">
      ${styleRow()}
      ${linkRow('perfil', I.user, t('Tu nombre'), esc(S.name || t('Sin nombre')))}
      ${linkRow('idioma', I.globe, t('Idioma'), LANGS[lang()])}
      ${linkRow('tiempo', I.timer, t('Cuenta regresiva y alarmas'), `${countLabel()} · ${warnsLabel()}`)}
      ${linkRow('meta', I.stats, t('Meta diaria'), S.goal ? fmtDur(S.goal) : t('Sin meta'))}
      ${linkRow('avisos', I.bell, t('Avisos y vibración'))}
      ${linkRow('fondo', I.moon, t('Segundo plano'), t(S.bgAudio ? 'Activado' : 'Desactivado'))}
      ${linkRow('sync', I.cloud, t('Sincronizar con Google'), t(sync.getUser() ? 'Conectado' : 'Solo en este dispositivo'))}
      ${linkRow('instalar', I.phone, t('Instalar como app'))}
      ${linkRow('compartir', I.share, t('Compartir la app'), t('Envía el enlace a alguien más'))}
      ${linkRow('datos', I.trash, t('Borrar mis datos'))}
    </div>`,

  perfil: () => `
    ${bar(t('Tu nombre'))}
    <div class="sub">
      <label class="field"><span>${t('Nombre (máximo 12 letras)')} <small id="cnt">${S.name.length}/12</small></span>
        <input data-f="name" maxlength="12" value="${esc(S.name)}" placeholder="${t('Tu nombre')}" autocomplete="given-name"></label>
      <p class="muted">${t('Tu mascota te llamará así.')}</p>
      <button class="btn primary big" data-a="back">${t('Listo')}</button>
    </div>`,

  avisos: () => `
    ${bar(t('Avisos y vibración'))}
    <div class="sub list">
      ${toggle('notify', t('Notificaciones'), t('Te avisa del cambio de bloque cuando usas otra app.'))}
      ${toggle('vibrate', t('Vibración'), t('Solo en Android: iPhone no permite que una web vibre.'))}
      ${toggle('autoNext', t('Iniciar la siguiente ronda automáticamente'), t('Al terminar la pausa empieza solo el siguiente bloque de enfoque.'))}
      ${toggle('autoBreak', t('Iniciar las pausas automáticamente'), t('Al terminar un bloque empieza sola la pausa.'))}
      ${toggle('keepAwake', t('Mantener la pantalla encendida'), t('Mientras corre el tiempo.'))}
    </div>`,

  fondo: () => `
    ${bar(t('Segundo plano'))}
    <div class="sub">
      ${toggle('bgAudio', t('Seguir contando en segundo plano'), t('Recomendado. Usa un audio silencioso (o tu sonido de fondo) para que la campana suene aunque uses otra app.'))}
      <div class="card">
        <strong>${t('Consejos')}</strong>
        <ul class="tips">
          <li>${t('Puedes cambiar de app o bloquear la pantalla: la campana suena al cambiar de bloque.')}</li>
          <li>${t('No cierres la app deslizándola hacia arriba; eso detiene el sonido.')}</li>
          <li>${t('En iPhone, el interruptor de silencio puede apagar la campana: deja el volumen arriba.')}</li>
          <li>${t('Si el sistema detiene el sonido, al volver a la app el tiempo estará correcto.')}</li>
        </ul>
      </div>
    </div>`,

  sync: () => {
    const u = sync.getUser();
    let body;
    if (!sync.available) {
      body = `<p class="muted">${t('La sincronización aún no está configurada. Mientras tanto, todo se guarda en este dispositivo. (Ver README, sección “Sincronización con Google”).')}</p>`;
    } else if (!u) {
      body = `<p class="muted">${t('Inicia sesión con tu cuenta de Google para tener tu nombre, mascota y progreso en el celular, la tablet y la PC.')}</p>
        <button class="btn primary big" data-a="sign-in">${t('Iniciar sesión con Google')}</button>`;
    } else {
      body = `<div class="card"><strong>${esc(u.displayName || '')}</strong><small class="muted">${esc(u.email || '')}</small>
        <small class="muted">${S.lastSync ? `${t('Última sincronización:')} ${new Date(S.lastSync).toLocaleString(t('es-MX'))}` : ''}</small></div>
        <button class="btn primary" data-a="sync-now">${t('Sincronizar ahora')}</button>
        <button class="btn" data-a="sign-out">${t('Cerrar sesión')}</button>`;
    }
    return `${bar(t('Sincronizar con Google'))}<div class="sub">${body}${syncMsg ? `<p class="note">${esc(syncMsg)}</p>` : ''}</div>`;
  },

  instalar: () => `
    ${bar(t('Instalar como app'))}
    <div class="sub">
      ${deferredInstall ? `<button class="btn primary big" data-a="install">${t('Instalar Búho Focus')}</button>` : ''}
      <div class="card"><strong>${t('iPhone / iPad (Safari)')}</strong>
        <p class="muted">${t('Toca Compartir y luego “Agregar a pantalla de inicio”.')}</p></div>
      <div class="card"><strong>${t('Android (Chrome)')}</strong>
        <p class="muted">${t('Menú ⋮ y luego “Instalar app” o “Agregar a pantalla principal”.')}</p></div>
      <div class="card"><strong>${t('PC (Chrome o Edge)')}</strong>
        <p class="muted">${t('Haz clic en el ícono de instalar en la barra de direcciones.')}</p></div>
      <p class="muted">${t('Una vez instalada funciona sin internet.')}</p>
    </div>`,

  compartir: () => {
    const url = shareUrl();
    const text = `${t('Te comparto Búho Focus, un pomodoro con mascota para estudiar con pausas sanas:')} ${url}`;
    const local = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);
    return `
    ${bar(t('Compartir la app'))}
    <div class="sub">
      <p class="muted">${t('Comparte Búho Focus para que otras personas también estudien con su mascota.')}</p>
      <div class="card"><strong>${t('Enlace')}</strong><p class="link-box">${esc(url)}</p></div>
      ${local ? `<p class="note">${t('Este enlace es de tu red local: solo abre en dispositivos conectados a tu mismo wifi. Cuando publiques la app en GitHub Pages, aquí aparecerá el enlace público.')}</p>` : ''}
      ${navigator.share ? `<button class="btn primary big" data-a="share">${I.share}<span>${t('Compartir…')}</span></button>` : ''}
      <button class="btn ${navigator.share ? '' : 'primary big'}" data-a="copy-link">${I.copy}<span>${t(copied ? '¡Enlace copiado!' : 'Copiar enlace')}</span></button>
      <a class="btn" href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${I.chat}<span>${t('Enviar por WhatsApp')}</span></a>
      <a class="btn" href="mailto:?subject=${encodeURIComponent(t('Búho Focus: pomodoro con mascota'))}&body=${encodeURIComponent(text)}">${I.mail}<span>${t('Enviar por correo')}</span></a>
    </div>`;
  },
  datos: () => `
    ${bar(t('Borrar mis datos'))}
    <div class="sub">
      <p class="muted">${t('Borra tu nombre, configuración y progreso de este dispositivo. No se puede deshacer.')}</p>
      <button class="btn danger big" data-a="reset">${t(confirmReset ? 'Toca otra vez para confirmar' : 'Borrar datos')}</button>
    </div>`
};

function render() {
  if (!S.onboarded && screen !== 'onboard') screen = 'onboard';
  app.innerHTML = (SCREENS[screen] || SCREENS.home)();
  app.dataset.screen = screen;
  hopNext = false;
  applyLook();
  updateClock();
  if (!R) document.title = 'Búho Focus';
}

// ---------- Temporizador ----------
const chainWanted = () => S.bgAudio || S.noise !== 'ninguno';

// El audio llega sin cortes hasta el próximo suceso: cambio de bloque o alarma previa.
function feedChain(bell) {
  if (!R || R.paused || R.waiting) return;
  const total = totalRemMs();
  const next = pendingWarns().map((m) => total - m * 60000).filter((ms) => ms > 0);
  audio.playUntil(Date.now() + Math.min(R.endAt - Date.now(), ...next), bell);
}

// ---------- Alarmas antes de terminar ----------
const WARN_LATE = 90000; // si se pasó por más que esto (app dormida), ya no se avisa

// Marca las alarmas que ya tocaban y devuelve el texto del aviso, o null.
function takeWarn(early = 0) {
  if (!R) return null;
  const total = totalRemMs();
  const due = pendingWarns().filter((m) => total - early <= m * 60000);
  if (!due.length) return null;
  R.warned = [...(R.warned || []), ...due];
  saveRun(R);
  if (Math.min(...due) * 60000 - total > WARN_LATE) return null;
  const min = Math.max(1, Math.round(total / 60000));
  const text = min === 1 ? t('Falta 1 minuto para terminar.') : t('Faltan {n} minutos para terminar.', { n: min });
  notice = { text, until: Date.now() + 10000 };
  return text;
}

function checkWarn(early) {
  if (!R || R.paused || R.waiting) return false;
  const text = takeWarn(early);
  if (!text) return false;
  if (chainWanted()) feedChain('aviso');
  else audio.blip('aviso');
  hopNext = true;
  vibrate();
  notify(t('Ya casi terminas'), text);
  say(text);
  if (screen === 'run') render();
  return true;
}

// Sonido en cada cambio (empezar, reanudar, cambio de bloque).
function soundOnChange() {
  if (R && !R.paused && !R.waiting && chainWanted()) feedChain('campana');
  else { audio.stop(); audio.blip(); }
}

audio.onEnded(() => {
  if (C) { beginCounted(); return; }
  if (!R || R.paused || R.waiting) return;
  if (Date.now() >= R.endAt - 400) advance(false);
  else if (!checkWarn(400)) feedChain();
});

// ---------- Cuenta regresiva ----------
const countLeft = () => (C ? Math.max(1, Math.ceil((C.endAt - Date.now()) / 1000)) : 0);

const makePlan = (kind) => (kind === 'libre'
  ? [{ type: 'focus', min: S.freeMin }]
  : buildPlan(S.sessionHours * 60, methodOf(S)));

function startCounted(kind, plan = makePlan(kind)) {
  if (!S.countdown) { startRun(kind, plan); return; }
  C = { kind, plan, endAt: Date.now() + S.countdown * 1000 };
  stack = [];
  screen = 'count';
  hopNext = true;
  render();
  window.scrollTo(0, 0);
  audio.countdown(S.countdown);
  say(t('Empieza en {n} segundos.', { n: S.countdown }));
}

function beginCounted() {
  if (!C) return;
  const { kind, plan } = C;
  C = null;
  startRun(kind, plan);
}

function startRun(kind, plan) {
  notice = null;
  goalHit = false;
  projectHit = '';
  R = { kind, plan, task: S.task.trim(), project: S.project, idx: 0, paused: false, waiting: false, rem: 0, act: null, warned: [], endAt: Date.now() + plan[0].min * 60000 };
  lastRun = { kind, plan };
  saveRun(R);
  stack = [];
  screen = 'run';
  hopNext = true;
  render();
  soundOnChange();
  keepAwake();
  mediaMeta();
  say(phaseTitle());
}

// Anota el enfoque y avisa si con él se cumple la meta del día.
function credit(min, end, partial) {
  const k = dayKey(new Date(end));
  const before = S.stats.days[k] || 0;
  const p = projectOf(S, R.project);
  const was = p && goalProgress(S, p).done;
  addFocus(S, min, { end, task: R.task, project: R.project, partial });
  if (p && !was && goalProgress(S, p).done) {
    projectHit = t('¡Cumpliste la meta de {p}!', { p: p.name });
    notice = { text: esc(projectHit), until: Date.now() + 10000 };
  }
  if (S.goal && before < S.goal && S.stats.days[k] >= S.goal) {
    goalHit = true;
    notice = { text: goalMsg(), until: Date.now() + 10000 };
  }
}

const goalMsg = () => t('¡Cumpliste tu meta de hoy: {n}!', { n: fmtDur(S.goal) });

// Últimas tareas distintas, para no volver a escribirlas.
const recentTasks = () => [...new Set(S.log.filter((e) => e.k).map((e) => e.k).reverse())].slice(0, 8);

function creditPartial() {
  const ph = phase();
  if (ph && ph.type === 'focus' && !R.waiting) {
    const done = (ph.min * 60000 - remainingMs()) / 60000;
    credit(Math.round(done * 10) / 10, Date.now(), true);
  }
}

function advance(silent) {
  if (!R) return;
  const ph = phase();
  if (ph.type === 'focus') credit(ph.min, R.endAt, false);
  if (R.idx + 1 >= R.plan.length) { finish(); return; }
  const prevEnd = R.endAt;
  R.idx++;
  const nx = phase();
  if (nx.type !== 'focus') R.act = nextActivity(S);
  if (nx.type === 'focus' ? S.autoNext : S.autoBreak) R.endAt = prevEnd + nx.min * 60000;
  else { R.waiting = true; R.rem = nx.min * 60000; }
  saveRun(R);
  persist();
  if (!silent) signal();
}

function signal() {
  const nx = phase();
  hopNext = true;
  vibrate();
  // Si una alarma previa cae justo en el cambio de bloque, suena en lugar de la campana.
  const warn = takeWarn();
  const bell = warn ? 'aviso' : S.alarm;
  if (R.waiting) { if (warn) { audio.stop(); audio.blip(bell); } else audio.ring(1, S.alarm); }
  else if (chainWanted()) feedChain(bell);
  else audio.blip(bell);
  const body = (warn ? `${warn} ` : '') + (nx.type === 'focus'
    ? t('{n} min de enfoque. ¡Tú puedes!', { n: nx.min })
    : `${nx.min} min · ${t(ACTIVITIES[R.act].label)}`);
  notify(phaseTitle(), body);
  say(`${phaseTitle()}. ${body}`);
  if (screen === 'run' || screen === 'minimal') render();
  mediaMeta();
}

function finish() {
  R = null;
  saveRun(null);
  persist();
  releaseWake();
  stack = [];
  screen = 'alarm';
  hopNext = true;
  render();
  audio.ring(3, S.alarm);
  vibrate();
  notify(t('¡Tiempo!'), t('Terminaste. Elige otro tiempo cuando quieras.'));
  say(t('¡Tiempo! Terminaste.'));
  mediaMeta();
}

// Al volver a la app: pone al día el tiempo que pasó.
function catchUp() {
  if (!R || R.paused || R.waiting || Date.now() < R.endAt) return;
  while (R && !R.paused && !R.waiting && Date.now() >= R.endAt) advance(true);
  if (R) signal();
}

function togglePause() {
  if (!R) return;
  if (R.waiting || R.paused) {
    R.waiting = false;
    R.paused = false;
    R.endAt = Date.now() + R.rem;
    soundOnChange();
  } else {
    R.rem = remainingMs();
    R.paused = true;
    audio.stop();
    audio.blip();
  }
  saveRun(R);
  render();
  mediaMeta();
}

function endRun(goHome = true) {
  if (!R) return;
  creditPartial();
  R = null;
  saveRun(null);
  persist();
  audio.stop();
  audio.blip();
  releaseWake();
  mediaMeta();
  if (goHome) home();
}

setInterval(() => {
  if (C && Date.now() >= C.endAt) beginCounted();
  if (R && !R.paused && !R.waiting) {
    const late = Date.now() - R.endAt;
    const chainOk = audio.getMode() === 'chain' && audio.isPlaying();
    if (late > 5000) catchUp();
    else if (late >= (chainOk ? 1500 : 0)) advance(false);
    else checkWarn();
  }
  if (notice && Date.now() >= notice.until) {
    notice = null;
    if (screen === 'run') render();
  }
  updateClock();
}, 250);

function updateClock() {
  const c = document.getElementById('count');
  if (c && C) setTime(c, digitsNow(), String(countLeft()));
  if (!R) return;
  const rem = remainingMs();
  setTime(document.getElementById('time'), digitsNow(), fmt(rem));
  const ph = phase();
  if (ph && (screen === 'run' || screen === 'vista')) updateFace(app, rem / (ph.min * 60000));
  document.title = `${fmt(rem)} · ${ph && ph.type === 'focus' ? t('Enfoque') : t('Pausa')}`;
}

// ---------- Avisos ----------
function vibrate() {
  if (S.vibrate && navigator.vibrate) navigator.vibrate([250, 120, 250]);
}

async function notify(title, body) {
  if (!S.notify || !('Notification' in window) || Notification.permission !== 'granted' || !document.hidden) return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) reg.showNotification(title, { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'buho-focus', renotify: true });
    else new Notification(title, { body, icon: 'icons/icon-192.png' });
  } catch { /* sin notificaciones */ }
}

function say(text) { live.textContent = text; }

function mediaMeta() {
  if (!('mediaSession' in navigator)) return;
  if (!R) { navigator.mediaSession.metadata = null; return; }
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: phaseTitle(),
      artist: 'Búho Focus',
      artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }]
    });
  } catch { /* opcional */ }
}
if ('mediaSession' in navigator) {
  try {
    navigator.mediaSession.setActionHandler('pause', () => { if (R && !R.paused) togglePause(); });
    navigator.mediaSession.setActionHandler('play', () => { if (R && (R.paused || R.waiting)) togglePause(); });
  } catch { /* opcional */ }
}

async function keepAwake() {
  if (!S.keepAwake || !R || !('wakeLock' in navigator)) return;
  try { wakeLock = await navigator.wakeLock.request('screen'); } catch { /* opcional */ }
}
function releaseWake() {
  if (wakeLock) wakeLock.release().catch(() => {});
  wakeLock = null;
}

// ---------- Sincronización ----------
async function doSync() {
  if (!sync.getUser()) return;
  try {
    const remote = await sync.pull();
    S = merge(S, remote);
    save(S, false);
    await sync.push(toRemote(S));
    S.lastSync = Date.now();
    save(S, false);
    syncMsg = '';
    applyTheme();
  } catch (e) {
    syncMsg = t('No se pudo sincronizar:') + ' ' + (e.message || e);
  }
  if (screen !== 'run' && screen !== 'minimal') render();
}

// ---------- Acciones ----------
const ACTIONS = {
  back,
  go: (v) => go(v),
  pet: (v) => {
    S.mascot = v;
    if (MASCOTS[v].noise) S.noise = MASCOTS[v].noise; // el reloj conserva tu sonido
    applyTheme();
    persist();
    render();
    if (R && !R.paused && !R.waiting && chainWanted()) feedChain();
  },
  'clock-color': (v) => { S.clockBg = v; applyTheme(); persist(); render(); },
  face: (v) => { S.face = v; persist(); render(); },
  digits: (v) => { S.digits = v; persist(); render(); },
  lang: (v) => { S.lang = v; setLang(v); persist(); render(); },
  alarm: (v) => { S.alarm = v; persist(); render(); audio.blip(v); },
  by: (v) => { view.by = v; view.all = false; render(); },
  'project-edit': (v) => { const p = projectOf(S, v); draft = p ? { ...p } : null; go('proyecto'); },
  'project-per': (v) => { draft.per = v; render(); },
  'project-goal': (v) => { draft.goal = clamp(draft.goal + +v, 0, 60000); render(); },
  'project-goal-set': (v) => { draft.goal = +v; render(); },
  'project-save': () => {
    if (!draft.name.trim()) return;
    const isNew = !draft.id;
    const id = saveProject(S, draft);
    if (isNew) S.project = id; // el nuevo queda elegido para la siguiente sesión
    draft = null;
    persist();
    back();
  },
  'project-remove': () => {
    if (!draft.sure) { draft.sure = true; render(); return; }
    removeProject(S, draft.id);
    draft = null;
    persist();
    back();
  },
  unit: (v) => { view = { ...view, unit: v, off: 0, all: false }; render(); },
  period: (v) => { view.off = Math.min(0, view.off + +v); render(); },
  'all-tasks': () => { view.all = !view.all; render(); },
  bar: (v, b) => readBar(b),
  heat: (v) => { document.getElementById('heat-out').textContent = v; },
  'goal-set': (v) => { S.goal = +v; persist(); render(); },
  'goal-step': (v) => { S.goal = clamp(S.goal + +v, 0, 720); persist(); render(); },
  opinar: () => document.dispatchEvent(new Event('lienzo-opinar')),
  'finish-onboard': () => { S.onboarded = true; persist(); screen = 'home'; render(); },
  mode: (v) => { S.mode = v; persist(); render(); },
  preset: (v) => { S.freeMin = +v; S.freeCustom = false; persist(); render(); },
  start: () => startCounted(S.mode),
  'count-now': beginCounted,
  'count-cancel': () => { C = null; audio.stop(); home(); },
  'count-set': (v) => { S.countdown = +v; persist(); render(); },
  'count-step': (v) => { S.countdown = clamp(S.countdown + +v, 0, 60); persist(); render(); },
  'warn-toggle': (v) => { S.warns[v].on = !S.warns[v].on; persist(); render(); },
  'warn-step': (v, b) => {
    const w = S.warns[b.dataset.i];
    w.min = clamp(w.min + +v, 1, 60);
    persist(); render();
  },
  'test-warn': () => audio.blip('aviso'),
  'toggle-pause': togglePause,
  end: () => endRun(true),
  restart: () => { const { kind, plan } = R; endRun(false); startRun(kind, plan); },
  skip: () => { R.paused = false; R.waiting = false; R.endAt = Date.now(); advance(false); },
  'other-act': () => { R.act = nextActivity(S); saveRun(R); persist(); hopNext = true; render(); },
  minimal: () => go('minimal'),
  'exit-minimal': back,
  'choose-again': () => { audio.stop(); home(); },
  repeat: () => { audio.stop(); const lr = lastRun || { kind: 'libre' }; startCounted(lr.kind, lr.plan); },
  cmin: (v) => { const el = document.getElementById('cmin'); el.value = clamp((+el.value || 0) + +v, 1, 240); },
  'custom-save': () => {
    const v = clamp(Math.round(+document.getElementById('cmin').value || 25), 1, 240);
    S.freeMin = v; S.freeCustom = ![10, 15, 30, 45, 60].includes(v); S.mode = 'libre';
    persist(); back();
  },
  hours: (v) => { S.sessionHours = clamp(S.sessionHours + +v, 0.5, 10); persist(); render(); },
  method: (v) => { S.method = v; persist(); render(); },
  cust: (v, b) => {
    const k = b.dataset.k;
    S.custom[k] = clamp(S.custom[k] + +v, +b.dataset.min, +b.dataset.max);
    persist(); render();
  },
  'use-plan': () => { S.mode = 'sesion'; persist(); back(); },
  noise: (v) => {
    S.noise = v;
    applyTheme();
    persist();
    render();
    if (R && !R.paused && !R.waiting) {
      if (chainWanted()) feedChain(); else audio.stop();
    } else audio.preview(v);
  },
  toggle: async (k) => {
    S[k] = !S[k];
    if (k === 'notify' && S.notify && 'Notification' in window) {
      const p = await Notification.requestPermission();
      if (p !== 'granted') S.notify = false;
    }
    if (k === 'keepAwake') { if (S.keepAwake) keepAwake(); else releaseWake(); }
    if (k === 'bgAudio' && R && !R.paused && !R.waiting) { if (chainWanted()) feedChain(); else audio.stop(); }
    persist();
    render();
  },
  install: async () => {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    await deferredInstall.userChoice.catch(() => {});
    deferredInstall = null;
    render();
  },
  share: async () => {
    try {
      await navigator.share({ title: 'Búho Focus', text: t('Un pomodoro con mascota para estudiar con pausas sanas.'), url: shareUrl() });
    } catch { /* el usuario canceló */ }
  },
  'copy-link': async () => {
    copied = await copyText(shareUrl());
    render();
    setTimeout(() => { copied = false; if (screen === 'compartir') render(); }, 2500);
  },
  'sign-in': async () => {
    try { await sync.signIn(); } catch (e) { syncMsg = t('No se pudo iniciar sesión:') + ' ' + (e.message || e); render(); }
  },
  'sign-out': async () => { await sync.signOut(); render(); },
  'sync-now': async () => { syncMsg = t('Sincronizando…'); render(); await doSync(); },
  reset: () => {
    if (!confirmReset) { confirmReset = true; render(); return; }
    confirmReset = false;
    audio.stop();
    wipe();
    S = load();
    R = null;
    stack = [];
    applyTheme();
    screen = 'onboard';
    render();
  }
};

app.addEventListener('click', (e) => {
  audio.unlock();
  const b = e.target.closest('[data-a]');
  if (!b || !app.contains(b)) return;
  const fn = ACTIONS[b.dataset.a];
  if (fn) fn(b.dataset.v, b, e);
});

// Detalle de una barra: al tocarla, al pasar el cursor o con el teclado.
function readBar(b) {
  const out = document.getElementById(b.dataset.out || 'readout');
  if (out) out.textContent = b.getAttribute('aria-label');
}
for (const ev of ['pointerover', 'focusin']) {
  app.addEventListener(ev, (e) => {
    const b = e.target.closest('.chart .col');
    if (b) readBar(b);
    const h = e.target.closest('.heat [data-v]');
    if (h) ACTIONS.heat(h.dataset.v);
  });
}

app.addEventListener('input', (e) => {
  const f = e.target.dataset.f;
  if (f === 'project-name') { draft.name = e.target.value.slice(0, NAME_MAX); document.getElementById('project-save').disabled = !draft.name.trim(); }
  if (f === 'task') { S.task = e.target.value.slice(0, 40); persist(); }
  if (f === 'clock') { S.clockBg = validColor(e.target.value); applyTheme(); persist(); }
  if (f === 'name') {
    S.name = e.target.value.slice(0, 12);
    const c = document.getElementById('cnt');
    if (c) c.textContent = `${S.name.length}/12`;
    persist();
  } else if (f === 'volume') {
    S.volume = +e.target.value;
    document.getElementById('vol').textContent = `${S.volume}%`;
    audio.configure({ vol: S.volume / 100 });
    persist();
  }
});

app.addEventListener('change', (e) => {
  if (e.target.dataset.f === 'clock') { render(); return; }
  if (e.target.dataset.f === 'project') {
    if (e.target.value === '+') { draft = null; go('proyecto'); return; }
    S.project = e.target.value;
    persist();
    render();
    return;
  }
  if (e.target.dataset.f !== 'volume') return;
  if (R && !R.paused && !R.waiting && chainWanted()) feedChain();
  else if (S.noise !== 'ninguno') audio.preview(S.noise, 3);
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  catchUp();
  if (R) keepAwake();
  if (screen === 'run' || screen === 'minimal') render();
});

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstall = e;
  if (screen === 'instalar') render();
});

// ---------- Inicio ----------
applyTheme();
audio.warm(S.noise);
if (R) {
  // Si había un tiempo corriendo, se retoma donde iba.
  lastRun = { kind: R.kind, plan: R.plan };
  screen = 'run';
  catchUp();
  // El navegador solo deja reanudar el sonido después de un toque.
  const resume = () => {
    if (R && !R.paused && !R.waiting && chainWanted() && audio.getMode() !== 'chain') feedChain();
  };
  app.addEventListener('pointerdown', resume, { once: true });
}
render();
sync.init((u) => { if (u) doSync(); else if (screen === 'sync' || screen === 'ajustes') render(); });

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
