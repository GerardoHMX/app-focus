// Resumen del enfoque por día, semana, mes o año.
import { dayKey } from './store.js';

export const UNITS = { dia: 'Día', semana: 'Semana', mes: 'Mes', anio: 'Año' };

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const fecha = (d, o) => cap(d.toLocaleDateString('es-MX', o));
const hora = (ms) => new Date(ms).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false });
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

// Inicio y fin del periodo; `off` = 0 es el actual, -1 el anterior…
export function range(unit, off, now = new Date()) {
  const y = now.getFullYear();
  const m = now.getMonth();
  if (unit === 'dia') { const a = addDays(now, off); return [a, addDays(a, 1)]; }
  if (unit === 'semana') {
    const a = addDays(now, -((now.getDay() + 6) % 7) + off * 7); // empieza en lunes
    return [a, addDays(a, 7)];
  }
  if (unit === 'mes') return [new Date(y, m + off, 1), new Date(y, m + off + 1, 1)];
  return [new Date(y + off, 0, 1), new Date(y + off + 1, 0, 1)];
}

function title(unit, off, a, b) {
  if (unit === 'dia') return off === 0 ? 'Hoy' : off === -1 ? 'Ayer' : fecha(a, { weekday: 'long', day: 'numeric', month: 'short' });
  if (unit === 'semana') {
    if (off === 0) return 'Esta semana';
    const o = { day: 'numeric', month: 'short' };
    return `${a.toLocaleDateString('es-MX', o)} – ${addDays(b, -1).toLocaleDateString('es-MX', o)}`;
  }
  if (unit === 'mes') return fecha(a, { month: 'long', year: 'numeric' });
  return String(a.getFullYear());
}

// Mapa del año: una columna por semana (lunes a domingo) y 5 niveles de color.
function heatmap(days) {
  const top = Math.max(60, ...days.map((d) => d.min));
  return {
    skip: (days[0].d.getDay() + 6) % 7,
    cells: days.map((d) => ({
      lvl: d.min > 0 ? Math.max(1, Math.ceil((d.min / top) * 4)) : 0,
      name: fecha(d.d, { weekday: 'long', day: 'numeric', month: 'long' }),
      min: d.min
    }))
  };
}

export function summary(s, unit, off, now = new Date()) {
  const [a, b] = range(unit, off, now);
  const log = s.log.filter((e) => e.t > a.getTime() && e.t <= b.getTime());
  const today = dayKey(now);
  const days = [];
  for (let d = a; d < b; d = addDays(d, 1)) days.push({ d, key: dayKey(d), min: s.stats.days[dayKey(d)] || 0 });
  const min = days.reduce((x, d) => x + d.min, 0);

  let bars;
  if (unit === 'dia') {
    // Tramos de 2 horas, según la hora real de cada bloque.
    bars = Array.from({ length: 12 }, (_, i) => {
      const x = new Date(a.getFullYear(), a.getMonth(), a.getDate(), i * 2).getTime();
      const y = new Date(a.getFullYear(), a.getMonth(), a.getDate(), i * 2 + 2).getTime();
      const v = log.reduce((t, e) => t + Math.max(0, Math.min(y, e.t) - Math.max(x, e.t - e.m * 60000)) / 60000, 0);
      return { label: i % 3 === 0 ? `${i * 2} h` : '', name: `De ${i * 2} a ${i * 2 + 2} h`, min: v, now: +now >= x && +now < y };
    });
  } else if (unit === 'anio') {
    bars = Array.from({ length: 12 }, (_, i) => ({
      label: 'EFMAMJJASOND'[i],
      name: fecha(new Date(a.getFullYear(), i, 1), { month: 'long' }),
      min: days.reduce((x, d) => x + (d.d.getMonth() === i ? d.min : 0), 0),
      now: off === 0 && now.getMonth() === i
    }));
  } else {
    bars = days.map((d, i) => ({
      label: unit === 'semana' ? 'LMXJVSD'[i] : (i === 0 || (i + 1) % 5 === 0) && i < 30 ? String(i + 1) : '',
      name: fecha(d.d, { weekday: 'long', day: 'numeric' }),
      min: d.min,
      now: d.key === today
    }));
  }

  // A qué horas se enfoca más (con la hora real de cada bloque).
  const hours = Array(24).fill(0);
  for (const e of log) {
    let x = e.t - e.m * 60000;
    while (x < e.t) {
      const h = new Date(x);
      const y = Math.min(e.t, new Date(h.getFullYear(), h.getMonth(), h.getDate(), h.getHours() + 1).getTime());
      hours[h.getHours()] += (y - x) / 60000;
      x = y;
    }
  }
  const pairs = hours.map((v, h) => v + (hours[h + 1] || 0));
  const bestAt = pairs.indexOf(Math.max(...pairs));
  const best = log.length ? `${bestAt} a ${Math.min(24, bestAt + 2)} h` : '';

  const byTask = new Map();
  for (const e of log) {
    const k = e.k || '';
    const t = byTask.get(k) || { name: k, min: 0, blocks: 0, from: Infinity, to: 0 };
    t.min += e.m;
    if (!e.p) t.blocks++;
    t.from = Math.min(t.from, e.t - e.m * 60000);
    t.to = Math.max(t.to, e.t);
    byTask.set(k, t);
  }
  const tasks = [...byTask.values()].sort((x, y) => y.min - x.min).map((t) => ({
    ...t, when: unit === 'dia' ? `${hora(t.from)} – ${hora(t.to)}` : `Última vez: ${new Date(t.to).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}`
  }));

  return {
    title: title(unit, off, a, b), min, bars, tasks, hours, best,
    heat: unit === 'anio' ? heatmap(days) : null,
    // Antes de esta versión solo se guardaban los minutos por día.
    blocks: log.length || !min ? log.filter((e) => !e.p).length : null,
    noHours: unit === 'dia' && min > 0 && !log.length,
    goals: s.goal ? days.filter((d) => d.min >= s.goal).length : 0
  };
}
