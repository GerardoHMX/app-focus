// Proyectos con meta de tiempo, por semana o en total.
import { range } from './stats.js';

export const NAME_MAX = 30;
export const activeProjects = (s) => s.projects.filter((p) => !p.off);
export const projectOf = (s, id) => s.projects.find((p) => p.id === id);

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// Guarda un proyecto nuevo o cambia el que ya existe. `goal` va en minutos.
export function saveProject(s, { id, name, goal, per }) {
  const p = { id: id || newId(), name: name.trim().slice(0, NAME_MAX), goal, per, u: Date.now() };
  s.projects = projectOf(s, p.id) ? s.projects.map((q) => (q.id === p.id ? p : q)) : [...s.projects, p];
  return p.id;
}

// Lo quita de las listas; su tiempo ya registrado conserva el nombre.
export function removeProject(s, id) {
  s.projects = s.projects.map((p) => (p.id === id ? { ...p, off: 1, u: Date.now() } : p));
  if (s.project === id) s.project = '';
}

// Minutos que cuentan para la meta: los de esta semana o todos.
export function goalProgress(s, p) {
  const [a, b] = range('semana', 0);
  const min = s.log.reduce((x, e) => x + (e.j === p.id && (p.per !== 'semana' || (e.t > +a && e.t <= +b)) ? e.m : 0), 0);
  return { min, pct: p.goal ? min / p.goal : 0, done: p.goal > 0 && min >= p.goal };
}

// Une los de dos dispositivos: de cada proyecto queda el cambio más reciente.
export function mergeProjects(a = [], b = []) {
  const m = new Map(a.map((p) => [p.id, p]));
  for (const p of b) if (!m.has(p.id) || (p.u || 0) >= (m.get(p.id).u || 0)) m.set(p.id, p);
  return [...m.values()];
}
