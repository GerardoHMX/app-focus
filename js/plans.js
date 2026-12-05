// Métodos de estudio basados en buenas prácticas.
export const METHODS = {
  clasico: {
    name: 'Pomodoro clásico',
    focus: 25, short: 5, long: 15, every: 4,
    desc: '25 min de enfoque y 5 de pausa; cada 4 bloques, una pausa larga de 15. El más usado y el mejor para empezar o para repasar.'
  },
  profundo: {
    name: 'Estudio profundo',
    focus: 50, short: 10, long: 20, every: 3,
    desc: '50 / 10 con pausa larga de 20 cada 3 bloques. Para temas que piden concentración sostenida: matemáticas, programación, redacción.'
  },
  ultradiano: {
    name: 'Ciclo de 90 min',
    focus: 90, short: 20, long: 30, every: 2,
    desc: '90 min de enfoque y 20 de descanso, siguiendo los ciclos naturales de energía. Para cuando ya tienes práctica.'
  },
  personal: {
    name: 'Personalizado',
    desc: 'Tú decides los minutos de enfoque, de pausa y cada cuánto viene la pausa larga.'
  }
};

export function methodOf(s) {
  if (s.method === 'personal') return { ...METHODS.personal, ...s.custom };
  return METHODS[s.method] || METHODS.clasico;
}

// Llena el tiempo total con bloques de enfoque y pausas.
// Nunca termina con una pausa.
export function buildPlan(totalMin, m) {
  const plan = [];
  const minFocus = Math.min(10, m.focus);
  let t = 0;
  let n = 0;
  for (;;) {
    const rem = totalMin - t;
    const f = Math.min(m.focus, rem);
    if (f < minFocus && plan.length) break;
    plan.push({ type: 'focus', min: Math.max(f, 1) });
    t += f;
    n++;
    const isLong = n % m.every === 0;
    const b = isLong ? m.long : m.short;
    if (totalMin - t < b + minFocus) break;
    plan.push({ type: isLong ? 'long' : 'short', min: b });
    t += b;
  }
  return plan;
}

export function planSummary(plan) {
  const focus = plan.filter((p) => p.type === 'focus');
  const focusMin = focus.reduce((a, p) => a + p.min, 0);
  const total = plan.reduce((a, p) => a + p.min, 0);
  return { blocks: focus.length, focusMin, total };
}

export function fmtDur(min) {
  min = Math.round(min);
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}
