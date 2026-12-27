// Mascotas, accesorios por nivel, actividades de pausa y sus dibujos.

export const NOISES = {
  ninguno: 'Sin sonido',
  piano: 'Piano tranquilo',
  lofi: 'Lofi para estudiar',
  chill: 'Música chill',
  house: 'Soft house',
  pop: 'Pop alegre',
  spa: 'Spa relajante'
};

export const MASCOTS = {
  buho: {
    name: 'Búho', theme: 'noche', themeName: 'Noche', themeColor: '#141B2D', noise: 'chill'
  },
  ballena: {
    name: 'Ballena', theme: 'oceano', themeName: 'Océano (día)', themeColor: '#EAF6FB', noise: 'spa'
  },
  capibara: {
    name: 'Capibara', theme: 'rio', themeName: 'Aguas termales', themeColor: '#EAF1E1', noise: 'spa'
  },
  robot: {
    name: 'Robot', theme: 'digital', themeName: 'Digital', themeColor: '#0B1020', noise: 'house'
  },
  nino: {
    name: 'Niño', theme: 'biblioteca', themeName: 'Biblioteca', themeColor: '#F5EBDD', noise: 'pop'
  },
  nina: {
    name: 'Niña', theme: 'lectura', themeName: 'Biblioteca (rosa)', themeColor: '#F7ECE8', noise: 'lofi'
  },
  castor: {
    name: 'Castor', theme: 'bosque', themeName: 'Río del bosque', themeColor: '#EFE6D8', noise: 'piano'
  },
  gato: {
    name: 'Gato', theme: 'azotea', themeName: 'Azotea de noche', themeColor: '#1D1E24', noise: 'lofi'
  },
  // Sin mascota: solo el reloj, con el color de fondo que elija la persona.
  ninguna: { name: 'Solo reloj', theme: 'reloj', themeName: 'Solo reloj' }
};

export const UNLOCKS = [
  { lvl: 3, name: 'bufanda' },
  { lvl: 6, name: 'lentes' },
  { lvl: 10, name: 'birrete de graduación' }
];

// Accesorios genéricos: bufanda (cuello en y), lentes (dos ojos), birrete (cima).
const scarf = (x1, x2, y) => `<path d="M${x1} ${y} q${(x2 - x1) / 2} 12 ${x2 - x1} 0 l0 8 q-${(x2 - x1) / 2} 12 -${x2 - x1} 0z" fill="#E4572E"/><path d="M${x2 - 14} ${y + 8} l4 15 l8 -3 l-4 -14z" fill="#C8461F"/>`;
const glasses = (ax, bx, y, r) => `<g fill="none" stroke="#2B2B2B" stroke-width="3"><circle cx="${ax}" cy="${y}" r="${r}"/><circle cx="${bx}" cy="${y}" r="${r}"/><path d="M${ax + r} ${y} H${bx - r}"/></g>`;
const cap = (cx, y) => `<path d="M${cx - 30} ${y + 12} L${cx} ${y} L${cx + 30} ${y + 12} L${cx} ${y + 24}Z" fill="#1A1A1A"/><rect x="${cx - 12}" y="${y + 15}" width="24" height="9" fill="#1A1A1A"/><path d="M${cx + 28} ${y + 12} v14" stroke="#F5B84C" stroke-width="2.5"/>`;
const acc = (lvl, s, g, c) => `${lvl >= 3 ? s : ''}${lvl >= 6 ? g : ''}${lvl >= 10 ? c : ''}`;

const OWL = (lvl) => `
<svg class="m-svg" viewBox="0 0 120 124" overflow="visible" aria-hidden="true">
  <path class="wing wl" d="M24 60 q-16 20 -8 46 q12 -6 16 -22z" fill="#5A4890"/>
  <path class="wing wr" d="M96 60 q16 20 8 46 q-12 -6 -16 -22z" fill="#5A4890"/>
  <path d="M24 40 L28 12 L48 30Z M96 40 L92 12 L72 30Z" fill="#6E5AA8"/>
  <ellipse cx="60" cy="72" rx="42" ry="46" fill="#6E5AA8"/>
  <ellipse cx="60" cy="86" rx="25" ry="27" fill="#A99BD6"/>
  <circle cx="43" cy="56" r="16" fill="#F4EEDC"/><circle cx="77" cy="56" r="16" fill="#F4EEDC"/>
  <g class="eyes"><g class="blink" fill="#141B2D"><circle cx="45" cy="57" r="7"/><circle cx="75" cy="57" r="7"/><circle cx="47" cy="54" r="2" fill="#fff"/><circle cx="77" cy="54" r="2" fill="#fff"/></g></g>
  <path d="M55 68h10l-5 9z" fill="#F5B84C"/>
  <path d="M46 117h8M66 117h8" stroke="#F5B84C" stroke-width="5" stroke-linecap="round"/>
  ${acc(lvl, '<path d="M28 96 q32 14 64 0 l0 9 q-32 14 -64 0z" fill="#E4572E"/><path d="M74 104 l5 16 l9 -3 l-5 -15z" fill="#C8461F"/>',
    '<g fill="none" stroke="#2B2B2B" stroke-width="3"><circle cx="43" cy="56" r="17"/><circle cx="77" cy="56" r="17"/></g>', cap(60, 10))}
</svg>`;

const WHALE = (lvl) => `
<svg class="m-svg" viewBox="0 0 140 110" overflow="visible" aria-hidden="true">
  <g class="spout"><path d="M84 24 q-2 -10 -10 -14 M84 24 q0 -12 0 -18 M84 24 q2 -10 10 -14" stroke="#7CC4EA" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>
  <path class="tail" d="M30 66 C18 60 8 48 4 34 C14 38 22 44 26 50 C24 40 28 30 34 24 C38 38 38 54 36 66Z" fill="#3E8FC6"/>
  <path d="M24 70 C24 42 50 26 82 26 C114 26 132 46 132 68 C132 90 110 100 80 100 L44 100 C32 100 24 88 24 70Z" fill="#4FA3D9"/>
  <path d="M36 86 C56 96 104 96 126 80 C120 94 102 100 80 100 L44 100 C38 100 34 94 36 86Z" fill="#D6EEF8"/>
  <path class="wing wl" d="M66 84 q-8 16 6 24 q6 -12 2 -24z" fill="#3E8FC6"/>
  <g class="eyes"><g class="blink"><circle cx="104" cy="60" r="6" fill="#12344A"/><circle cx="106" cy="58" r="2" fill="#fff"/></g></g>
  <ellipse cx="114" cy="73" rx="6" ry="3.5" fill="#F7A8B8"/>
  <path d="M102 79 q8 6 16 -1" stroke="#12344A" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  ${acc(lvl, '<path d="M86 31 q16 -8 30 6 l-5 6 q-11 -9 -24 -4z" fill="#E4572E"/>',
    '<circle cx="104" cy="60" r="10" fill="none" stroke="#2B2B2B" stroke-width="3"/><path d="M94 60 h-8" stroke="#2B2B2B" stroke-width="3"/>', cap(90, 6))}
</svg>`;

const CAPYBARA = (lvl) => `
<svg class="m-svg" viewBox="0 0 140 126" overflow="visible" aria-hidden="true">
  <ellipse class="wing wl" cx="26" cy="90" rx="9" ry="15" fill="#8B6239"/>
  <ellipse class="wing wr" cx="114" cy="90" rx="9" ry="15" fill="#8B6239"/>
  <ellipse cx="70" cy="92" rx="46" ry="30" fill="#9A6A3A"/>
  <ellipse cx="50" cy="120" rx="11" ry="5" fill="#7E5530"/><ellipse cx="90" cy="120" rx="11" ry="5" fill="#7E5530"/>
  <circle cx="38" cy="34" r="8" fill="#7E5530"/><circle cx="102" cy="34" r="8" fill="#7E5530"/>
  <rect x="28" y="28" width="84" height="64" rx="30" fill="#A8774A"/>
  <ellipse cx="70" cy="74" rx="27" ry="16" fill="#8B6239"/>
  <ellipse cx="62" cy="70" rx="3.2" ry="2.2" fill="#3A2615"/><ellipse cx="78" cy="70" rx="3.2" ry="2.2" fill="#3A2615"/>
  <g class="eyes"><g class="blink" fill="#2A1A0E"><circle cx="50" cy="54" r="4.5"/><circle cx="90" cy="54" r="4.5"/></g></g>
  <path d="M64 81 q6 4 12 0" stroke="#3A2615" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <circle cx="70" cy="22" r="10" fill="#F2B233"/><path d="M70 12 q6 -6 12 -2 q-6 5 -12 2z" fill="#5BAA5B"/>
  ${acc(lvl, scarf(36, 104, 94), glasses(50, 90, 54, 10), cap(70, -6))}
</svg>`;

const ROBOT = (lvl) => `
<svg class="m-svg" viewBox="0 0 120 130" overflow="visible" aria-hidden="true">
  <rect class="wing wl" x="16" y="80" width="12" height="30" rx="6" fill="#8FA0C6"/>
  <rect class="wing wr" x="92" y="80" width="12" height="30" rx="6" fill="#8FA0C6"/>
  <path d="M60 22 V8" stroke="#9FB0D6" stroke-width="3"/><circle class="led" cx="60" cy="7" r="5" fill="#3DE0FF"/>
  <rect x="18" y="40" width="8" height="16" rx="3" fill="#8FA0C6"/><rect x="94" y="40" width="8" height="16" rx="3" fill="#8FA0C6"/>
  <rect x="24" y="22" width="72" height="52" rx="14" fill="#C9D4EA"/>
  <rect x="32" y="30" width="56" height="36" rx="8" fill="#0B1020"/>
  <g class="eyes"><g class="blink" fill="#3DE0FF"><rect x="42" y="40" width="10" height="12" rx="3"/><rect x="68" y="40" width="10" height="12" rx="3"/></g></g>
  <path d="M51 58 q9 5 18 0" stroke="#3DE0FF" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <rect x="30" y="78" width="60" height="40" rx="10" fill="#AEBBD6"/>
  <circle class="led" cx="44" cy="96" r="4" fill="#7CFFB2"/><rect x="56" y="90" width="24" height="12" rx="3" fill="#0B1020"/>
  <path d="M60 96 h4 l2 -3 l3 6 l2 -3 h5" stroke="#3DE0FF" stroke-width="1.5" fill="none"/>
  <rect x="38" y="118" width="16" height="8" rx="3" fill="#8FA0C6"/><rect x="66" y="118" width="16" height="8" rx="3" fill="#8FA0C6"/>
  ${acc(lvl, scarf(30, 90, 74), glasses(47, 73, 46, 10), cap(60, 6))}
</svg>`;

const KID = (girl) => (lvl) => {
  const shirt = girl ? '#C2507A' : '#3E7CB1';
  const hair = girl ? '#4A2C1C' : '#3B2A1A';
  const hairShape = girl
    ? `<circle cx="28" cy="32" r="11" fill="${hair}"/><circle cx="92" cy="32" r="11" fill="${hair}"/>
       <path d="M29 56 q-4 -38 31 -38 q35 0 31 38 q-6 -18 -16 -22 q-10 8 -30 6 q-10 4 -16 16z" fill="${hair}"/>
       <path d="M30 52 q-6 20 2 34 l6 -4 q-4 -14 -2 -28z M90 52 q6 20 -2 34 l-6 -4 q4 -14 2 -28z" fill="${hair}"/>
       <path d="M84 22 l10 -6 l2 10z M84 22 l-2 -11 l-8 8z" fill="#F2B233"/>`
    : `<path d="M29 54 q-2 -36 31 -36 q33 0 31 36 q-6 -14 -18 -18 q-6 6 -14 4 q-10 -2 -14 -6 q-12 6 -16 20z" fill="${hair}"/>
       <path d="M58 18 q6 -10 14 -6 q-8 2 -10 8z" fill="${hair}"/>`;
  return `
<svg class="m-svg" viewBox="0 0 120 132" overflow="visible" aria-hidden="true">
  <rect class="wing wl" x="18" y="84" width="12" height="30" rx="6" fill="${shirt}"/>
  <rect class="wing wr" x="90" y="84" width="12" height="30" rx="6" fill="${shirt}"/>
  <path d="M30 124 V96 q0 -18 30 -18 q30 0 30 18 V124Z" fill="${shirt}"/>
  <ellipse cx="46" cy="126" rx="10" ry="5" fill="#3B2A1A"/><ellipse cx="74" cy="126" rx="10" ry="5" fill="#3B2A1A"/>
  <circle cx="30" cy="54" r="6" fill="#E3A982"/><circle cx="90" cy="54" r="6" fill="#E3A982"/>
  <circle cx="60" cy="52" r="30" fill="#EDBB95"/>
  ${hairShape}
  <g class="eyes"><g class="blink" fill="#2A1A0E"><circle cx="49" cy="56" r="4"/><circle cx="71" cy="56" r="4"/><circle cx="50.5" cy="54.5" r="1.3" fill="#fff"/><circle cx="72.5" cy="54.5" r="1.3" fill="#fff"/></g></g>
  <ellipse cx="42" cy="66" rx="5" ry="3" fill="#F2A0A0" opacity=".7"/><ellipse cx="78" cy="66" rx="5" ry="3" fill="#F2A0A0" opacity=".7"/>
  <path d="M54 68 q6 5 12 0" stroke="#7A3B2A" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  ${acc(lvl, scarf(34, 86, 80), glasses(49, 71, 56, 9), cap(60, 10))}
</svg>`;
};

const BEAVER = (lvl) => `
<svg class="m-svg" viewBox="0 0 130 136" overflow="visible" aria-hidden="true">
  <g class="tail"><ellipse cx="106" cy="112" rx="13" ry="26" transform="rotate(-55 106 112)" fill="#5B3A1E"/>
    <path d="M94 104 l20 16 M100 98 l20 16 M90 112 l18 14" stroke="#4A2F17" stroke-width="1.5"/></g>
  <ellipse class="wing wl" cx="28" cy="90" rx="9" ry="15" fill="#7A4E2A"/>
  <ellipse class="wing wr" cx="102" cy="90" rx="9" ry="15" fill="#7A4E2A"/>
  <ellipse cx="65" cy="94" rx="40" ry="32" fill="#8B5A2B"/>
  <ellipse cx="65" cy="100" rx="24" ry="22" fill="#C08A55"/>
  <ellipse cx="48" cy="126" rx="11" ry="5" fill="#5B3A1E"/><ellipse cx="82" cy="126" rx="11" ry="5" fill="#5B3A1E"/>
  <circle cx="40" cy="28" r="7" fill="#7A4E2A"/><circle cx="90" cy="28" r="7" fill="#7A4E2A"/>
  <circle cx="65" cy="52" r="30" fill="#9A6533"/>
  <ellipse cx="65" cy="65" rx="16" ry="11" fill="#C08A55"/>
  <ellipse cx="65" cy="58" rx="6" ry="4" fill="#2A1A0E"/>
  <rect x="59.5" y="70" width="11" height="10" rx="2" fill="#FFFDF5" stroke="#D8CFC0"/><path d="M65 70 v10" stroke="#D8CFC0"/>
  <g class="eyes"><g class="blink" fill="#2A1A0E"><circle cx="53" cy="45" r="4.2"/><circle cx="77" cy="45" r="4.2"/><circle cx="54.5" cy="43.5" r="1.3" fill="#fff"/><circle cx="78.5" cy="43.5" r="1.3" fill="#fff"/></g></g>
  ${acc(lvl, scarf(37, 93, 80), glasses(53, 77, 45, 9), cap(65, 8))}
</svg>`;

// Tiene dos colas: una sentada y otra que cuelga cuando va sobre la barra de avance.
const CAT = (lvl) => `
<svg class="m-svg" viewBox="0 0 120 124" overflow="visible" aria-hidden="true">
  <path class="cat-tail tail-sit" d="M86 112 q30 2 26 -24 q-2 -12 -12 -10" fill="none" stroke="#D5D6DC" stroke-width="10" stroke-linecap="round"/>
  <path class="cat-tail tail-hang" d="M84 114 q20 6 16 26 q-4 16 -16 8" fill="none" stroke="#D5D6DC" stroke-width="10" stroke-linecap="round"/>
  <path class="wing wl" d="M36 78 q-14 14 -6 32 q10 -2 14 -16z" fill="#D5D6DC"/>
  <path class="wing wr" d="M84 78 q14 14 6 32 q-10 -2 -14 -16z" fill="#D5D6DC"/>
  <path d="M60 64 C92 64 96 100 92 120 H28 C24 100 28 64 60 64Z" fill="#EDEDF1"/>
  <ellipse cx="60" cy="102" rx="17" ry="16" fill="#FFFFFF"/>
  <path d="M26 46 L28 10 L52 26Z M94 46 L92 10 L68 26Z" fill="#EDEDF1"/>
  <path d="M32 34 L33 20 L43 27Z M88 34 L87 20 L77 27Z" fill="#F2A7B5"/>
  <ellipse cx="60" cy="48" rx="37" ry="29" fill="#EDEDF1"/>
  <g class="eyes"><g class="blink"><ellipse cx="45" cy="47" rx="5.5" ry="7.5" fill="#22242C"/><ellipse cx="75" cy="47" rx="5.5" ry="7.5" fill="#22242C"/><circle cx="47" cy="44" r="1.8" fill="#fff"/><circle cx="77" cy="44" r="1.8" fill="#fff"/></g></g>
  <path d="M56.5 57h7l-3.5 4.5z" fill="#F2A7B5"/>
  <path d="M60 61.5q-4 5 -8 1.5M60 61.5q4 5 8 1.5M30 54l-13 -3M30 60l-13 2M90 54l13 -3M90 60l13 2" fill="none" stroke="#8B8D98" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M46 119h9M65 119h9" stroke="#C3C5CE" stroke-width="5" stroke-linecap="round"/>
  ${acc(lvl, scarf(34, 86, 74), glasses(45, 75, 47, 12), cap(60, 4))}
</svg>`;

const DRAW = { buho: OWL, ballena: WHALE, capibara: CAPYBARA, robot: ROBOT, nino: KID(false), nina: KID(true), castor: BEAVER, gato: CAT };

export function mascotSVG(id, lvl = 1) {
  return (DRAW[id] || OWL)(lvl);
}

// ---------- Escenarios (ambiente de cada mascota) ----------
const shelf = (y, seed) => {
  const colors = ['#C98F6B', '#8FA98A', '#D9B26F', '#8A9BB8', '#B98AA6', '#C7A27C'];
  let x = 8;
  let s = seed;
  let out = `<rect x="0" y="${y + 44}" width="360" height="6" fill="#D9C2A0"/>`;
  while (x < 352) {
    s = (s * 9301 + 49297) % 233280;
    const w = 10 + (s % 9);
    const h = 30 + (s % 13);
    out += `<rect x="${x}" y="${y + 44 - h}" width="${w}" height="${h}" rx="1.5" fill="${colors[s % colors.length]}" opacity=".55"/>`;
    x += w + 2 + (s % 5 === 0 ? 14 : 0);
  }
  return out;
};

const SCENES = {
  gato: `<circle cx="300" cy="46" r="20" fill="#E9E4D0" opacity=".9"/>
    <circle class="tw" cx="60" cy="40" r="1.8" fill="#fff"/><circle class="tw" cx="150" cy="26" r="1.5" fill="#fff" style="animation-delay:.8s"/><circle class="tw" cx="220" cy="70" r="1.8" fill="#fff" style="animation-delay:1.4s"/>
    <path d="M0 240V150h50v-24h44v40h40v-30h56v44h50v-54h50v34h70v80z" fill="#2B2D37"/>
    <path d="M62 140h8v8h-8zM78 140h8v8h-8zM150 150h8v8h-8zM254 146h8v8h-8zM272 146h8v8h-8zM320 176h8v8h-8z" fill="#F5C96B" opacity=".55"/>
    <path d="M0 214H360V240H0Z" fill="#363946"/>`,
  buho: `<path d="M0 200 Q90 160 180 190 T360 180 V240 H0Z" fill="#253154"/>
    <circle class="tw" cx="40" cy="40" r="2" fill="#F4EEDC"/><circle class="tw" cx="120" cy="24" r="1.6" fill="#F4EEDC" style="animation-delay:.7s"/>
    <circle class="tw" cx="250" cy="50" r="2.2" fill="#F4EEDC" style="animation-delay:1.3s"/><circle class="tw" cx="320" cy="110" r="1.5" fill="#F4EEDC" style="animation-delay:.4s"/>
    <circle class="tw" cx="70" cy="120" r="1.4" fill="#F4EEDC" style="animation-delay:1.8s"/>
    <path d="M318 22a16 16 0 1 0 16 22a12 12 0 1 1-16-22z" fill="#F5B84C" opacity=".9"/>`,
  ballena: `<circle class="bub" cx="60" cy="150" r="5" fill="none" stroke="#9CCFE6" stroke-width="2"/>
    <circle class="bub" cx="300" cy="170" r="7" fill="none" stroke="#9CCFE6" stroke-width="2" style="animation-delay:1s"/>
    <circle class="bub" cx="250" cy="120" r="4" fill="none" stroke="#9CCFE6" stroke-width="2" style="animation-delay:2s"/>
    <path d="M0 200 q30 -12 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V240 H0Z" fill="#D6EEF8"/>
    <path d="M0 214 q30 -10 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V240 H0Z" fill="#C3E4F3"/>`,
  capibara: `<path d="M0 190 Q180 176 360 190 V240 H0Z" fill="#CFE6E2"/>
    <path d="M30 200 q20 -6 40 0 M200 210 q24 -6 48 0" stroke="#B5D6D0" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path class="steam" d="M90 170 q-8 -14 0 -28 q8 -14 0 -28" stroke="#DCE7D8" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path class="steam" d="M270 172 q-8 -14 0 -28 q8 -14 0 -28" stroke="#DCE7D8" stroke-width="5" fill="none" stroke-linecap="round" style="animation-delay:1.5s"/>
    <path d="M12 190 q4 -40 2 -70 M22 190 q-2 -30 8 -56 M340 190 q-4 -36 -2 -64 M350 190 q2 -28 -6 -50" stroke="#B9D28E" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="320" cy="196" rx="26" ry="10" fill="#D8D2C4"/><ellipse cx="44" cy="198" rx="20" ry="8" fill="#D8D2C4"/>`,
  robot: `<g stroke="#1C2A4F" stroke-width="1">${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 30} 0 V240"/>`).join('')}${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${i * 30} H360"/>`).join('')}</g>
    <path d="M0 60 H60 L80 80 H140 M360 170 H290 L270 150 H220 M20 220 H90 L110 200 H150" stroke="#24406E" stroke-width="2.5" fill="none"/>
    <circle class="led" cx="140" cy="80" r="4" fill="#3DE0FF"/><circle class="led" cx="220" cy="150" r="4" fill="#7CFFB2" style="animation-delay:.6s"/>
    <circle class="led" cx="150" cy="200" r="4" fill="#3DE0FF" style="animation-delay:1.1s"/>`,
  nino: `${shelf(10, 7)}${shelf(70, 19)}<rect x="0" y="180" width="360" height="60" fill="#EAD9C2" opacity=".6"/>`,
  nina: `${shelf(10, 31)}${shelf(70, 53)}<rect x="0" y="180" width="360" height="60" fill="#EFDAD3" opacity=".6"/>`,
  castor: `<path d="M8 74 l22 -48 l22 48z M40 82 l18 -38 l18 38z M296 78 l24 -52 l24 52z M326 88 l18 -36 l18 36z" fill="#C9D8B4"/>
    <path d="M29 74 v10 M57 82 v8 M320 78 v10 M344 88 v8" stroke="#B89A78" stroke-width="4"/>
    <path d="M0 194 Q180 182 360 194 V240 H0Z" fill="#CFE3EA"/>
    <path class="steam" d="M30 210 q16 -5 32 0 M140 218 q18 -5 36 0" stroke="#B5D2DC" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="226" y="176" width="120" height="13" rx="6.5" fill="#B98A5E"/><rect x="240" y="163" width="96" height="13" rx="6.5" fill="#A87B50"/>
    <rect x="254" y="150" width="72" height="13" rx="6.5" fill="#B98A5E"/>
    <circle cx="340" cy="182.5" r="6" fill="#D9B48A"/><circle cx="330" cy="169.5" r="6" fill="#D9B48A"/><circle cx="320" cy="156.5" r="6" fill="#D9B48A"/>
    <path d="M250 150 l-10 -16 M262 150 l4 -18" stroke="#A87B50" stroke-width="3" stroke-linecap="round"/>
`
};

export function sceneSVG(id) {
  return `<svg class="scene" viewBox="0 0 360 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SCENES[id] || ''}</svg>`;
}

// Dibujos de apoyo (usan los colores del tema).
const P = (inner) => `<svg viewBox="0 0 48 56" width="56" height="64" aria-hidden="true">${inner}</svg>`;
const S = 'stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';

export const PROPS = {
  libro: P(`<path d="M4 22 q10 -6 20 0 v26 q-10 -6 -20 0z" style="fill:var(--prop-fill)" ${S}/><path d="M44 22 q-10 -6 -20 0 v26 q10 -6 20 0z" style="fill:var(--prop-fill)" ${S}/>`),
  agua: P(`<path d="M10 8h28l-4 42H14z" style="fill:var(--prop-fill)" ${S}/><path d="M13.5 27h21l-2.6 20.5H16.1z" fill="#6FB7E0"/>`),
  snack: P(`<path d="M24 18 c-14 -6 -22 6 -18 18 c3 10 10 16 18 12 c8 4 15 -2 18 -12 c4 -12 -4 -24 -18 -18z" fill="#E4572E" ${S}/><path d="M24 18 q2 -8 8 -10" ${S} fill="none"/><path d="M28 10 q6 -4 10 0 q-6 4 -10 0z" fill="#5BAA5B"/>`),
  bano: P(`<rect x="8" y="4" width="32" height="48" rx="4" style="fill:var(--prop-fill)" ${S}/><circle cx="32" cy="29" r="2.5" fill="currentColor"/>`),
  respirar: P(`<circle class="breath" cx="24" cy="28" r="18" fill="#6FB7E0" opacity=".35"/><circle class="breath" cx="24" cy="28" r="10" fill="#6FB7E0" opacity=".6"/>`),
  ojos: P(`<circle cx="36" cy="16" r="6" fill="#F5B84C"/><path d="M2 50 L16 26 L26 40 L34 30 L46 50Z" style="fill:var(--prop-fill)" ${S}/>`),
  caminar: P(`<ellipse class="step1" cx="16" cy="40" rx="6" ry="9" fill="currentColor"/><ellipse class="step2" cx="32" cy="18" rx="6" ry="9" fill="currentColor"/>`),
  ventana: P(`<rect x="6" y="8" width="36" height="40" rx="3" fill="#BFE3F5" ${S}/><path d="M24 8v40M6 28h36" ${S}/><path class="curtain" d="M6 8 q10 14 0 40z" fill="#E4572E" opacity=".85"/>`),
  ordenar: P(`<rect x="8" y="38" width="32" height="9" rx="2" fill="#5BAA5B" ${S}/><rect x="11" y="28" width="28" height="9" rx="2" fill="#F5B84C" ${S}/><rect class="book" x="9" y="18" width="30" height="9" rx="2" fill="#6FB7E0" ${S}/>`),
  cara: P(`<path class="drop" d="M14 10 q6 10 0 14 q-6 -4 0 -14z" fill="#6FB7E0"/><path class="drop d2" d="M30 18 q6 10 0 14 q-6 -4 0 -14z" fill="#6FB7E0"/><path class="drop d3" d="M22 32 q6 10 0 14 q-6 -4 0 -14z" fill="#6FB7E0"/>`),
  estirar: ''
};

export const ACTIVITIES = {
  agua: { label: 'Tomar agua', msg: 'Voy por un vaso de agua. ¡Acompáñame a hidratarte!' },
  estirar: { label: 'Estirarse', msg: 'Hora de estirarnos: brazos arriba, cuello y espalda.' },
  bano: { label: 'Ir al baño', msg: 'Aprovecho para ir al baño. ¡Ve tú también!' },
  snack: { label: 'Refrigerio', msg: 'Un snack ligero: fruta, nueces o yogur.' },
  respirar: { label: 'Respirar', msg: 'Respira conmigo: inhala 4 s, sostén 4 s, exhala 4 s.' },
  ojos: { label: 'Descansar la vista', msg: 'Mira algo lejano 20 segundos para descansar los ojos.' },
  caminar: { label: 'Caminar', msg: 'Demos una vuelta corta para mover las piernas.' },
  ventana: { label: 'Tomar aire', msg: 'Abre la ventana o sal a tomar aire fresco.' },
  ordenar: { label: 'Ordenar', msg: 'Ordenemos el escritorio para el siguiente bloque.' },
  cara: { label: 'Refrescarse', msg: 'Lávate la cara con agua fresca para despertar.' }
};

// Actividad al azar sin repetir hasta agotar todas
// (y nunca la misma dos veces seguidas).
export function nextActivity(state) {
  if (!state.bag || !state.bag.length) {
    const ids = Object.keys(ACTIVITIES);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    if (ids[0] === state.lastAct) [ids[0], ids[ids.length - 1]] = [ids[ids.length - 1], ids[0]];
    state.bag = ids;
  }
  const a = state.bag.shift();
  state.lastAct = a;
  return a;
}

export const FOCUS_MSGS = [
  'Aquí estoy contigo. Un bloque a la vez.',
  'Celular boca abajo, ¡tú puedes!',
  'Respira y sigue, vas muy bien.',
  'Concéntrate, yo cuido el tiempo.',
  'Pequeños pasos, grandes resultados.'
];

export const IDLE_MSGS = [
  '¿Empezamos?',
  'Elige un tiempo y yo cuido el reloj.',
  'Hoy es un buen día para aprender algo.',
  'Prepara agua y apaga distracciones.'
];
