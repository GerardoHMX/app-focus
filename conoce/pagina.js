// Página de presentación. Usa los mismos módulos que la app: lo que se prueba aquí es lo real.
import { MASCOTS, NOISES, ACTIVITIES, PROPS, UNLOCKS, FOCUS_MSGS, mascotSVG, sceneSVG } from '../js/mascots.js';
import { FACES, DIGITS, faceHTML, faceThumb, digitsThumb, timeHTML, timeInside, setTime, updateFace } from '../js/faces.js';
import { METHODS, buildPlan, planSummary, fmtDur } from '../js/plans.js';
import * as sonido from '../js/audio.js';

const $ = (s) => document.querySelector(s);
const URL_PAGINA = 'https://gerardohmx.github.io/app-focus/conoce/';
const PETS = Object.keys(MASCOTS).filter((id) => id !== 'ninguna');
const QUIEN = {
  buho: 'El búho', ballena: 'La ballena', capibara: 'El capibara', robot: 'El robot',
  nino: 'El niño', nina: 'La niña', castor: 'El castor', gato: 'El gato'
};

// Quien ya usa la app ve aquí a su mascota.
let pet = 'buho';
try {
  const suya = JSON.parse(localStorage.getItem('buhofocus:v1') || '{}').mascot;
  if (PETS.includes(suya)) pet = suya;
} catch { /* sin almacenamiento: empieza el búho */ }

const cuerpo = (cls = '', lvl = 1, id = pet) => `<div class="mascot ${cls}" data-pet="${id}">${mascotSVG(id, lvl)}</div>`;
const conObjeto = (cls, prop) => `<div class="hopper">${cuerpo(cls)}</div>${prop ? `<div class="prop">${prop}</div>` : ''}`;
const radios = (nombre, opciones, actual, dibujo) => Object.entries(opciones).map(([id, texto]) =>
  `<label class="look"><input type="radio" name="${nombre}" value="${id}" ${id === actual ? 'checked' : ''}>${dibujo(id)}<span>${texto}</span></label>`).join('');
const fichas = (opciones, actual) => Object.entries(opciones).map(([id, texto]) =>
  `<button class="chip ${id === actual ? 'sel' : ''}" type="button" data-id="${id}" aria-pressed="${id === actual}">${texto}</button>`).join('');
function marcar(caja, id) {
  for (const b of caja.querySelectorAll('[data-id]')) {
    b.classList.toggle('sel', b.dataset.id === id);
    b.setAttribute('aria-pressed', String(b.dataset.id === id));
  }
}

// ---------- Mascota: cambia toda la página ----------
function ponerMascota(id) {
  pet = id;
  const m = MASCOTS[id];
  document.body.dataset.theme = m.theme;
  $('meta[name="theme-color"]').content = m.themeColor;
  $('#quien').textContent = QUIEN[id];
  $('#paisaje').innerHTML = sceneSVG(id);
  $('#portadaPet').innerHTML = cuerpo();
  $('#viajero').innerHTML = cuerpo();
  $('[data-cara]').innerHTML = mascotSVG(id);
  if (!enMusica()) rotularMusica();
  pintarReloj();
  pintarPausa();
  pintarNivel();
}

$('#elenco').innerHTML = PETS.map((id) =>
  `<label><input type="radio" name="mascota" value="${id}" ${id === pet ? 'checked' : ''}><span class="pet-art">${mascotSVG(id)}</span><b>${MASCOTS[id].name}</b></label>`).join('');
$('#elenco').addEventListener('change', (e) => {
  const sonaba = musicaDePortada;
  ponerMascota(e.target.value);
  if (sonaba) tocar(MASCOTS[pet].noise, true);
});

// ---------- Un minuto de prueba ----------
const MINUTO = 60;
let vista = 'barra';
let numeros = 'clasico';
let prueba = 'muestra'; // muestra | corre | pausa
let fin = 0;
let tic = null;
let frase = '';
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const faltan = () => Math.max(0, (fin - Date.now()) / 1000);
// Antes de empezar se ve un bloque de 25 min a la mitad, para apreciar cada estilo.
const parte = () => (prueba === 'muestra' ? 0.46 : prueba === 'pausa' ? 0 : faltan() / MINUTO);
const texto = () => (prueba === 'muestra' ? '11:30' : prueba === 'pausa' ? '00:00' : mmss(Math.ceil(faltan())));

function pintarReloj() {
  document.body.dataset.prueba = prueba;
  const caja = $('#reloj');
  const hora = timeHTML(numeros, texto(), 'hora');
  const cls = prueba === 'pausa' ? 'jump' : prueba === 'corre' ? 'focus' : 'idle';
  const dentro = timeInside(vista, true);
  caja.classList.toggle('is-break', prueba === 'pausa');
  caja.innerHTML = faceHTML(vista, { left: parte(), pet: conObjeto(cls), scene: sceneSVG(pet), time: dentro ? hora : '' }) + (dentro ? '' : hora);
  $('#dice').textContent = prueba === 'corre' ? frase
    : prueba === 'pausa' ? '¡Lo lograste! Ahora, una pausa.' : 'Yo cuido el tiempo. ¿Empezamos?';
  $('#empezar').textContent = { muestra: 'Empezar 1 minuto', corre: 'Terminar', pausa: 'Repetir' }[prueba];
}
function pararPrueba(estado) {
  clearInterval(tic);
  prueba = estado;
  pintarReloj();
}
$('#empezar').addEventListener('click', () => {
  if (prueba === 'corre') return pararPrueba('muestra');
  sonido.unlock();
  sonido.blip('campana');
  prueba = 'corre';
  frase = FOCUS_MSGS[Math.floor(Math.random() * FOCUS_MSGS.length)];
  fin = Date.now() + MINUTO * 1000;
  pintarReloj();
  clearInterval(tic);
  tic = setInterval(() => {
    if (faltan() <= 0) { pararPrueba('pausa'); sonido.blip('alegre'); return; }
    setTime($('#hora'), numeros, texto());
    updateFace($('#reloj'), parte());
  }, 250);
});
$('#vistas').innerHTML = radios('vista', FACES, vista, faceThumb);
$('#numeros').innerHTML = radios('numeros', DIGITS, numeros, digitsThumb);
$('#vistas').addEventListener('change', (e) => { vista = e.target.value; pintarReloj(); });
$('#numeros').addEventListener('change', (e) => { numeros = e.target.value; pintarReloj(); });

// ---------- Pausas ----------
let actividad = 'agua';
function pintarPausa() {
  $('#escena').innerHTML = `${sceneSVG(pet)}<div class="stage-art">${conObjeto(`act act-${actividad}`, PROPS[actividad])}</div>`;
  $('#consejo').textContent = ACTIVITIES[actividad].msg;
}
$('#actividades').innerHTML = fichas(Object.fromEntries(Object.entries(ACTIVITIES).map(([id, a]) => [id, a.label])), actividad);
$('#actividades').addEventListener('click', (e) => {
  const b = e.target.closest('[data-id]');
  if (!b) return;
  actividad = b.dataset.id;
  marcar($('#actividades'), actividad);
  pintarPausa();
});

// ---------- Plan de la sesión ----------
let metodo = 'clasico';
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
function pintarPlan() {
  const horas = Number($('#horas').value);
  const plan = buildPlan(horas * 60, METHODS[metodo]);
  const r = planSummary(plan);
  const pausas = plan.length - r.blocks;
  const acaba = new Date(Date.now() + r.total * 60000).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', hour12: false });
  $('#horasTxt').textContent = fmtDur(horas * 60);
  $('#horas').setAttribute('aria-valuetext', fmtDur(horas * 60));
  $('#linea').innerHTML = plan.map((b) => `<i class="${b.type}" style="flex-grow:${b.min}"></i>`).join('');
  $('#linea').setAttribute('aria-label', plan.map((b) => `${b.type === 'focus' ? 'Enfoque' : 'Pausa'} ${b.min} min`).join(', '));
  $('#resumen').innerHTML = `<b>${plural(r.blocks, 'bloque', 'bloques')}</b> y ${plural(pausas, 'pausa', 'pausas')}: ${fmtDur(r.focusMin)} de enfoque. Si empiezas ahora, acabas a las <b>${acaba}</b>.`;
}
$('#metodos').innerHTML = fichas({ clasico: METHODS.clasico.name, profundo: METHODS.profundo.name, ultradiano: METHODS.ultradiano.name }, metodo);
$('#metodos').addEventListener('click', (e) => {
  const b = e.target.closest('[data-id]');
  if (!b) return;
  metodo = b.dataset.id;
  marcar($('#metodos'), metodo);
  pintarPlan();
});
$('#horas').addEventListener('input', pintarPlan);

// ---------- Música ----------
const MUESTRA = 30; // segundos
let suena = null;
let musicaDePortada = false;
let turno = 0;
let finMusica = null;
const enMusica = () => suena !== null;
const rotularMusica = (txt) => { $('#suMusica').textContent = txt || `Escuchar ${NOISES[MASCOTS[pet].noise].toLowerCase()}`; };

function pintarMusica(preparando) {
  for (const b of document.querySelectorAll('.pista')) {
    const es = b.dataset.pista === suena;
    b.setAttribute('aria-pressed', String(es));
    b.querySelector('small').textContent = es ? (preparando ? 'Preparando…' : 'Sonando. Toca para parar') : 'Escuchar';
  }
  $('#suMusica').setAttribute('aria-pressed', String(musicaDePortada));
  rotularMusica(musicaDePortada ? (preparando ? 'Preparando…' : 'Parar la música') : '');
  $('#portadaPet').classList.toggle('baila', musicaDePortada && !preparando);
}
function callar() {
  turno += 1;
  clearTimeout(finMusica);
  sonido.stop();
  suena = null;
  musicaDePortada = false;
  pintarMusica();
}
function tocar(id, desdePortada = false) {
  callar();
  sonido.unlock();
  const mio = turno;
  suena = id;
  musicaDePortada = desdePortada;
  pintarMusica(true);
  // La música se compone en el momento: primero se pinta el aviso.
  setTimeout(() => {
    if (mio !== turno) return;
    sonido.preview(id, MUESTRA);
    pintarMusica();
    finMusica = setTimeout(callar, MUESTRA * 1000);
  }, 60);
}
$('#suMusica').addEventListener('click', () => (musicaDePortada ? callar() : tocar(MASCOTS[pet].noise, true)));
$('#pistas').innerHTML = Object.entries(NOISES).filter(([id]) => id !== 'ninguno').map(([id, nombre]) => {
  const de = PETS.filter((p) => MASCOTS[p].noise === id);
  return `<button class="pista" type="button" data-pista="${id}" aria-pressed="false"><span class="pista-pets" aria-hidden="true">${de.map((p) => mascotSVG(p)).join('')}</span><strong>${nombre}</strong><small>Escuchar</small></button>`;
}).join('');
$('#pistas').addEventListener('click', (e) => {
  const b = e.target.closest('.pista');
  if (b) (suena === b.dataset.pista ? callar() : tocar(b.dataset.pista));
});
$('#alarmas').innerHTML = Object.entries(sonido.ALARMS).map(([id, n]) => `<button class="chip" type="button" data-id="${id}">${n}</button>`).join('');
$('#alarmas').addEventListener('click', (e) => {
  const b = e.target.closest('[data-id]');
  if (b) { sonido.unlock(); sonido.blip(b.dataset.id); }
});

// ---------- Niveles y metas ----------
function pintarNivel() {
  const n = Number($('#nivel').value);
  const min = 30 * (n - 1) ** 2; // la misma regla que js/store.js
  const gana = UNLOCKS.filter((u) => u.lvl <= n).map((u) => u.name);
  $('#nivelTxt').textContent = `Nivel ${n}`;
  $('#nivelPet').innerHTML = cuerpo('', n);
  $('#nivelNota').textContent = `${min ? `Con ${fmtDur(min)} de enfoque` : 'Al empezar'}${gana.length ? `: ${gana.join(', ')}` : ''}.`;
}
$('#nivel').addEventListener('input', pintarNivel);
$('#metas').innerHTML = [['Matemáticas', 4.5, 6], ['Inglés', 2, 3], ['Tesis', 9, 10]].map(([n, van, meta]) =>
  `<li><span>${n}</span><span>${fmtDur(van * 60)} de ${meta} h</span><i><b style="width:${(van / meta) * 100}%"></b></i></li>`).join('');
$('#graduados').innerHTML = PETS.map((id) => `<div>${cuerpo('', 10, id)}</div>`).join('');

// ---------- Recorrido ----------
let pedido = false;
function avanzar() {
  pedido = false;
  const alto = document.documentElement.scrollHeight - innerHeight;
  const p = alto > 0 ? Math.min(1, Math.max(0, scrollY / alto)) : 0;
  $('#recorrido').style.width = `${p * 100}%`;
  $('#viajero').style.left = `${p * 100}%`;
  $('#viajero .mascot')?.classList.toggle('jump', p > 0.985);
}
const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(avanzar); } };
addEventListener('scroll', pedir, { passive: true });
addEventListener('resize', pedir);

// ---------- Opinar y compartir ----------
for (const b of document.querySelectorAll('.opinar')) b.addEventListener('click', () => document.dispatchEvent(new Event('lienzo-opinar')));
let reloj;
function avisar(txt) {
  $('#aviso').textContent = txt;
  $('#aviso').classList.add('ver');
  clearTimeout(reloj);
  reloj = setTimeout(() => $('#aviso').classList.remove('ver'), 2600);
}
$('#compartir').addEventListener('click', async () => {
  const copiar = () => navigator.clipboard.writeText(URL_PAGINA).then(() => avisar('Enlace copiado'), () => avisar(URL_PAGINA));
  if (!navigator.share) return copiar();
  try { await navigator.share({ title: 'Búho Focus', text: 'Tú estudias, tu mascota cuida el tiempo', url: URL_PAGINA }); }
  catch (e) { if (e.name !== 'AbortError') copiar(); }
});

sonido.configure({ vol: 0.6 });
ponerMascota(pet);
pintarPlan();
setInterval(pintarPlan, 60000); // la hora de término se mantiene al día
pintarMusica();
avanzar();
