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
const glasses = (ax, bx, y, r, c = '#2B2B2B') => `<g fill="none" stroke="${c}" stroke-width="3"><circle cx="${ax}" cy="${y}" r="${r}"/><circle cx="${bx}" cy="${y}" r="${r}"/><path d="M${ax + r} ${y} H${bx - r}"/></g>`;
const cap = (cx, y) => `<path d="M${cx - 30} ${y + 12} L${cx} ${y} L${cx + 30} ${y + 12} L${cx} ${y + 24}Z" fill="#1A1A1A"/><rect x="${cx - 12}" y="${y + 15}" width="24" height="9" fill="#1A1A1A"/><path d="M${cx + 28} ${y + 12} v14" stroke="#F5B84C" stroke-width="2.5"/>`;
const acc = (lvl, s, g, c) => `${lvl >= 3 ? s : ''}${lvl >= 6 ? g : ''}${lvl >= 10 ? c : ''}`;

// Todas comparten lienzo (120 x 124, con los pies en y = 121) y tienen dos posturas:
// `off-bar` es la normal y `on-bar` la que usan sobre la barra de avance.
const svg = (body) => `
<svg class="m-svg" viewBox="0 0 120 124" overflow="visible" aria-hidden="true">${body}
</svg>`;

// Ojos grandes con doble brillo; se mueven con el cursor y parpadean.
const eye = (x, y, rx, ry, c = '#22242C') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/><circle cx="${x + rx * 0.35}" cy="${y - ry * 0.4}" r="${rx * 0.34}" fill="#fff"/><circle cx="${x - rx * 0.35}" cy="${y + ry * 0.42}" r="${rx * 0.17}" fill="#fff" opacity=".8"/>`;
const eyes = (inner) => `<g class="eyes"><g class="blink">${inner}</g></g>`;
const blush = (a, b, y, c = '#F58FA0') => `<ellipse cx="${a}" cy="${y}" rx="5.5" ry="3.4" fill="${c}" opacity=".55"/><ellipse cx="${b}" cy="${y}" rx="5.5" ry="3.4" fill="${c}" opacity=".55"/>`;

// Búho: se agarra de la barra con las garras y aletea para no caerse.
const OWL = (lvl) => svg(`
  <path class="wing wl" d="M27 66 C10 78 8 98 17 114 C21 112 23 109 24 106 C27 107 30 104 31 101 C35 101 38 96 38 88Z" fill="#54428C"/>
  <path class="wing wr" d="M93 66 C110 78 112 98 103 114 C99 112 97 109 96 106 C93 107 90 104 89 101 C85 101 82 96 82 88Z" fill="#54428C"/>
  <path d="M60 52 C92 52 99 84 92 106 C88 118 76 121 60 121 C44 121 32 118 28 106 C21 84 28 52 60 52Z" fill="#6E5AA8"/>
  <path d="M60 74 C80 74 84 92 80 105 C77 114 70 117 60 117 C50 117 43 114 40 105 C36 92 40 74 60 74Z" fill="#B9ADE2"/>
  <path d="M46 88q4 5 8 0M56 88q4 5 8 0M66 88q4 5 8 0M51 97q4 5 8 0M61 97q4 5 8 0M46 106q4 5 8 0M56 106q4 5 8 0M66 106q4 5 8 0" fill="none" stroke="#8E7CC6" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M22 44 C18 28 19 14 23 5 C34 9 45 16 52 24Z M98 44 C102 28 101 14 97 5 C86 9 75 16 68 24Z" fill="#6E5AA8"/>
  <path d="M27 30 C25 22 25 16 27 12 C33 15 38 18 42 22Z M93 30 C95 22 95 16 93 12 C87 15 82 18 78 22Z" fill="#A996DC"/>
  <path d="M60 16 C88 16 101 32 100 50 C99 70 82 80 60 80 C38 80 21 70 20 50 C19 32 32 16 60 16Z" fill="#7C68B8"/>
  <path d="M60 34 C68 24 96 26 95 50 C94 68 74 74 60 72 C46 74 26 68 25 50 C24 26 52 24 60 34Z" fill="#EFE7F9"/>
  <path d="M60 18 l5 9 l-5 7 l-5 -7z M47 20 l4 6 M73 20 l-4 6" fill="#A996DC" stroke="#A996DC" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="42" cy="49" r="14.5" fill="#FFFFFF"/><circle cx="78" cy="49" r="14.5" fill="#FFFFFF"/>
  ${eyes(`<circle cx="43" cy="49" r="11" fill="#F2A93B"/><circle cx="77" cy="49" r="11" fill="#F2A93B"/>${eye(43, 49, 7.8, 8.4, '#1A1730')}${eye(77, 49, 7.8, 8.4, '#1A1730')}`)}
  ${blush(33, 87, 65)}
  <path d="M60 56 C65 56 67 59 66 62 C65 67 62 70 60 72 C58 70 55 67 54 62 C53 59 55 56 60 56Z" fill="#F5B84C"/><path d="M56 60 q4 -3 8 0" stroke="#FBD98C" stroke-width="2" fill="none" stroke-linecap="round"/>
  <g class="off-bar" stroke="#F5B84C" stroke-width="5" stroke-linecap="round"><path d="M42 120h1M48 121h1M54 120h1M66 120h1M72 121h1M78 120h1"/></g>
  <g class="on-bar" stroke="#E98F2E" stroke-width="5.5" stroke-linecap="round" fill="none"><path d="M41 118v9M48 118v12M55 118v9M65 118v9M72 118v12M79 118v9"/><path d="M41 128v2M48 131v2M55 128v2M65 128v2M72 131v2M79 128v2" stroke="#6B3F0C" stroke-width="3"/></g>
  ${acc(lvl, scarf(32, 88, 77), glasses(42, 78, 49, 16), cap(60, 1))}`);

// Ballena: nada por la barra; el agua la cubre un poco y echa su chorro.
const WHALE = (lvl) => svg(`
  <g class="spout"><path d="M62 34 q-1 -13 -13 -17 M62 34 q0 -14 0 -22 M62 34 q1 -13 13 -17" stroke="#7CC4EA" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="45" cy="22" r="2.6" fill="#7CC4EA"/><circle cx="79" cy="22" r="2.6" fill="#7CC4EA"/></g>
  <g class="fluke"><path d="M22 92 C12 84 8 74 9 64 C3 62 -4 54 -5 43 C4 43 12 48 16 55 C19 47 27 42 36 42 C36 52 30 61 23 64 C23 74 28 80 34 84Z" fill="#3583BC"/><path d="M1 48 q8 2 14 11 M30 47 q-9 4 -12 12" fill="none" stroke="#6DB7E6" stroke-width="2.2" stroke-linecap="round"/></g>
  <path d="M14 88 C14 56 38 36 70 36 C100 36 117 58 117 82 C117 108 96 121 66 121 C34 121 14 110 14 88Z" fill="#4A9FD8"/>
  <path d="M32 58 C42 46 56 41 70 41 C80 41 89 44 96 50 C84 46 74 46 64 48 C50 50 40 55 32 58Z" fill="#8FCBF0" opacity=".8"/>
  <circle cx="38" cy="68" r="3" fill="#7DBFE9"/><circle cx="47" cy="62" r="2.2" fill="#7DBFE9"/><circle cx="31" cy="76" r="2" fill="#7DBFE9"/>
  <path d="M22 98 C48 108 86 106 113.5 91 C109 110 92 119.5 66 119.5 C43 119.5 28 113 22 98Z" fill="#E4F4FC"/>
  <path d="M42 107q-1 6 4 12M54 109q-1 6 2 12M66 109q0 6 0 12M78 107q1 7 -1 13M90 103q2 7 -2 13" stroke="#B5DBEF" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <path class="wing wl" d="M52 94 C42 100 38 110 42 120 C52 118 60 110 62 98Z" fill="#3583BC"/>
  ${eyes(`${eye(72, 77, 6.5, 8.2, '#123049')}${eye(104, 75, 5.6, 8, '#123049')}`)}
  <path d="M64 63 q6 -4 12 -1 M99 61 q5 -2 9 1" stroke="#2C74A8" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  ${blush(64, 110, 90)}
  <path d="M80 88 q9 9 18 -1" stroke="#123049" stroke-width="2.8" fill="none" stroke-linecap="round"/>
  <g class="on-bar"><path class="wave" d="M-14 125 Q-6 121 0 115 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 q8 6 20 10 Q60 134 -14 125Z" fill="#8FD3F5"/><path class="wave w2" d="M-4 126 Q2 124 8 119 q8 -7 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 q8 5 16 7 Q60 133 -4 126Z" fill="#D3F0FC"/></g>
  ${acc(lvl, '<path d="M30 97 C52 108 92 106 116 88 l1 8 C94 115 52 117 29 105Z" fill="#E4572E"/><path d="M44 109 l-3 15 l9 1 l4 -14z" fill="#C8461F"/>',
    glasses(72, 104, 77, 11), cap(72, 21))}`);

// Capibara: se remoja en la barra, con las patas afuera y su yuzu en equilibrio.
const CAPYBARA = (lvl) => svg(`
  <g class="on-bar steam"><path d="M12 84 q-6 -7 0 -14 t0 -14 M108 80 q6 -7 0 -14 t0 -14" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" opacity=".45"/></g>
  <path class="wing wl" d="M30 82 C16 88 14 106 22 114 C30 114 36 104 37 92Z" fill="#875C33"/>
  <path class="wing wr" d="M90 82 C104 88 106 106 98 114 C90 114 84 104 83 92Z" fill="#875C33"/>
  <path d="M60 66 C92 66 100 90 96 110 C94 119 80 121 60 121 C40 121 26 119 24 110 C20 90 28 66 60 66Z" fill="#9A6B3C"/>
  <path d="M60 86 C76 86 82 98 79 109 C77 117 70 119 60 119 C50 119 43 117 41 109 C38 98 44 86 60 86Z" fill="#C79A66"/>
  <path d="M34 92l3 5M31 100l3 5M86 92l-3 5M89 100l-3 5" stroke="#7E5530" stroke-width="2.2" stroke-linecap="round"/>
  <ellipse cx="30" cy="29" rx="9" ry="10" fill="#875C33"/><ellipse cx="90" cy="29" rx="9" ry="10" fill="#875C33"/><ellipse cx="31" cy="30" rx="4.6" ry="5.6" fill="#E3A98C"/><ellipse cx="89" cy="30" rx="4.6" ry="5.6" fill="#E3A98C"/>
  <path d="M60 20 C84 20 97 30 98 50 C99 72 86 84 60 84 C34 84 21 72 22 50 C23 30 36 20 60 20Z" fill="#B07D4C"/>
  <path d="M42 26 C52 22 68 22 78 26 C70 28 50 28 42 26Z" fill="#CF9F6C"/>
  <path d="M60 50 C80 50 86 60 84 70 C82 79 72 82 60 82 C48 82 38 79 36 70 C34 60 40 50 60 50Z" fill="#8F6238"/>
  <path d="M60 52 C69 52 73 55 72 59 C71 63 66 65 60 65 C54 65 49 63 48 59 C47 55 51 52 60 52Z" fill="#5A3A20"/>
  <ellipse cx="54.5" cy="58.5" rx="2.8" ry="2" fill="#2A1A0E"/><ellipse cx="65.5" cy="58.5" rx="2.8" ry="2" fill="#2A1A0E"/><path d="M53 54.5 q7 -2 14 0" stroke="#8F6238" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <path d="M60 65v5M60 70q-5 5 -10 1M60 70q5 5 10 1" stroke="#3A2413" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  ${eyes(`${eye(38, 47, 5.6, 6.4, '#2A1A0E')}${eye(82, 47, 5.6, 6.4, '#2A1A0E')}`)}
  <path d="M30 43 q8 -6 16 0 M74 43 q8 -6 16 0" stroke="#875C33" stroke-width="4" fill="none" stroke-linecap="round"/>
  ${blush(30, 90, 60)}
  <g class="yuzu"><circle cx="60" cy="12" r="10.5" fill="#F5B52E"/><path d="M53 9 q3 -5 8 -5" stroke="#FCDD86" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="64" cy="15" r="1" fill="#D8931A"/><circle cx="58" cy="17" r="1" fill="#D8931A"/><path d="M60 3 q5 -8 13 -5 q-4 8 -13 5z" fill="#58A95A"/><path d="M60 4 v-4" stroke="#5B3A1E" stroke-width="2" stroke-linecap="round"/></g>
  <g class="off-bar"><path d="M34 121 q0 -8 9 -8 t9 8z M68 121 q0 -8 9 -8 t9 8z" fill="#7E5530"/><path d="M40 121v-3M46 121v-3M74 121v-3M80 121v-3" stroke="#5B3A1E" stroke-width="1.8" stroke-linecap="round"/></g>
  <g class="on-bar"><path d="M31 110 q9 -5 16 0 l1 14 q-1 8 -9 8 t-9 -8z M73 110 q9 -5 16 0 l1 14 q-1 8 -9 8 t-9 -8z" fill="#875C33"/><path d="M35 131v-5M39 132v-5M43 131v-5M77 131v-5M81 132v-5M85 131v-5" stroke="#4A2F17" stroke-width="2" stroke-linecap="round"/></g>
  ${acc(lvl, scarf(32, 88, 82), glasses(38, 82, 47, 11), cap(60, lvl >= 10 ? 12 : 0))}`);

// Robot: cambia los pies por ruedas y rueda por la barra.
const ROBOT = (lvl) => svg(`
  <path d="M60 18 V6" stroke="#8FA0C6" stroke-width="3.5"/><circle class="led" cx="60" cy="4" r="5.5" fill="#3DE0FF"/><circle cx="58.5" cy="2.5" r="1.6" fill="#fff"/>
  <g class="wing wl"><rect x="13" y="80" width="12" height="25" rx="6" fill="#8294BF"/><path d="M13 90h12M13 95h12" stroke="#6377A6" stroke-width="2"/><path d="M14 104 q-3 9 3 11 M24 104 q3 9 -3 11" stroke="#C9D4EA" stroke-width="4" fill="none" stroke-linecap="round"/></g>
  <g class="wing wr"><rect x="95" y="80" width="12" height="25" rx="6" fill="#8294BF"/><path d="M95 90h12M95 95h12" stroke="#6377A6" stroke-width="2"/><path d="M96 104 q-3 9 3 11 M106 104 q3 9 -3 11" stroke="#C9D4EA" stroke-width="4" fill="none" stroke-linecap="round"/></g>
  <rect x="46" y="68" width="28" height="12" fill="#6377A6"/><path d="M46 72h28M46 76h28" stroke="#8FA0C6" stroke-width="1.6"/>
  <path d="M38 78 H82 Q92 78 92 88 V104 Q92 114 82 114 H38 Q28 114 28 104 V88 Q28 78 38 78Z" fill="#AEBBD8"/><path d="M38 78 H82 Q92 78 92 88 V90 Q92 82 82 82 H38 Q28 82 28 90 V88 Q28 78 38 78Z" fill="#E3EAF7"/>
  <rect x="50" y="87" width="32" height="18" rx="5" fill="#0D1430"/><path class="pulse" d="M54 96h6l3 -5l4 10l3 -5h8" stroke="#3DE0FF" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <circle class="led" cx="39" cy="91" r="4" fill="#7CFFB2"/><circle cx="39" cy="102" r="3" fill="#FFB454"/>
  <rect x="12" y="34" width="11" height="22" rx="5" fill="#8294BF"/><rect x="97" y="34" width="11" height="22" rx="5" fill="#8294BF"/><path d="M15 41v8M105 41v8" stroke="#3DE0FF" stroke-width="2.4" stroke-linecap="round"/>
  <rect x="19" y="16" width="82" height="56" rx="20" fill="#CBD6EC"/><path d="M39 16 H81 Q98 16 100 32 Q95 21 81 21 H39 Q25 21 20 32 Q22 16 39 16Z" fill="#F3F6FC"/>
  <rect x="27" y="25" width="66" height="39" rx="13" fill="#0D1430"/><path d="M36 29 H56 L46 40 Q36 41 32 45 V37 Q32 29 36 29Z" fill="#1E2A55"/>
  <circle cx="24" cy="62" r="1.8" fill="#8294BF"/><circle cx="96" cy="62" r="1.8" fill="#8294BF"/>
  ${eyes('<rect x="39" y="34" width="13" height="17" rx="6" fill="#3DE0FF"/><rect x="68" y="34" width="13" height="17" rx="6" fill="#3DE0FF"/><circle cx="48" cy="39" r="2.6" fill="#fff"/><circle cx="77" cy="39" r="2.6" fill="#fff"/>')}
  <path d="M52 54 q8 7 16 0" stroke="#3DE0FF" stroke-width="2.8" fill="none" stroke-linecap="round"/>
  <ellipse cx="35" cy="55" rx="4" ry="2.4" fill="#FF7FB0" opacity=".75"/><ellipse cx="85" cy="55" rx="4" ry="2.4" fill="#FF7FB0" opacity=".75"/>
  <g class="off-bar"><path d="M34 121 v-3 q0 -6 10 -6 t10 6 v3z M66 121 v-3 q0 -6 10 -6 t10 6 v3z" fill="#8294BF"/><path d="M34 120h20M66 120h20" stroke="#6377A6" stroke-width="3"/></g>
  <g class="on-bar">${[42, 78].map((x) => `<g class="wheel"><circle cx="${x}" cy="114" r="11" fill="#39456B"/><circle cx="${x}" cy="114" r="6.5" fill="#C9D4EA"/><path d="M${x} 107.5v13M${x - 6.5} 114h13" stroke="#6377A6" stroke-width="2.2"/><circle cx="${x}" cy="114" r="2.2" fill="#3DE0FF"/></g>`).join('')}</g>
  ${acc(lvl, scarf(30, 90, 71), glasses(45.5, 74.5, 43, 12, '#F5B84C'), cap(60, 2))}`);

// Niño y niña: se sientan en la barra y columpian los pies.
const SKIN = '#F3C6A2';
const KID = (girl) => (lvl) => {
  const top = girl ? '#D9628F' : '#3F82C4';
  const topDark = girl ? '#B84673' : '#2C66A0';
  const pants = girl ? '#6B4B8A' : '#36435F';
  const shoe = girl ? '#F2B233' : '#E4572E';
  const hair = girl ? '#5A3422' : '#47301F';
  const shine = girl ? '#8A5A3E' : '#75543A';
  const back = girl
    ? `<circle cx="22" cy="20" r="14" fill="${hair}"/><circle cx="98" cy="20" r="14" fill="${hair}"/><path d="M13 17 q4 -8 12 -7 M107 17 q-4 -8 -12 -7" stroke="${shine}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
       <path d="M24 46 C16 66 18 84 26 94 C34 92 40 86 40 78 L80 78 C80 86 86 92 94 94 C102 84 104 66 96 46Z" fill="${hair}"/>` : '';
  const front = girl
    ? `<path d="M23 52 C18 22 38 8 60 8 C82 8 102 22 97 52 C94 42 88 35 82 31 C76 37 66 39 56 38 C62 36 65 33 66 29 C54 38 34 36 23 52Z" fill="${hair}"/><path d="M38 20 q10 -7 22 -7 M72 15 q9 3 14 9" stroke="${shine}" stroke-width="3" fill="none" stroke-linecap="round"/>
       <path d="M87 15 C79 7 76 10 77 17 C78 23 82 22 87 18 C92 22 97 23 98 17 C99 10 95 7 87 15Z" fill="#F2B233"/><circle cx="87.5" cy="16.5" r="3.2" fill="#D8931A"/>`
    : `<path d="M22 52 C16 24 34 9 56 9 C54 5 57 1 63 1 C61 4 62 7 66 9 C88 11 103 26 98 52 C96 44 92 38 87 34 C84 38 79 39 75 38 C77 36 78 33 77 30 C70 37 60 39 50 37 C53 35 54 32 53 30 C44 36 28 38 22 52Z" fill="${hair}"/><path d="M36 22 q9 -8 21 -8 M74 17 q9 4 13 11" stroke="${shine}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const leg = (x) => `<path d="M${x - 7} 108 h14 v20 h-14z" fill="${pants}"/><rect x="${x - 6}" y="126" width="12" height="4" fill="#FFFFFF"/><path d="M${x - 8} 130 h15 q5 1 5 7 h-20z" fill="${shoe}"/><path d="M${x - 8} 137 h20" stroke="#fff" stroke-width="2.4"/>`;
  return svg(`
  ${back}
  <g class="wing wl"><path d="M34 80 C22 82 16 94 17 106 L28 108 C29 100 33 95 38 92Z" fill="${topDark}"/><circle cx="22" cy="109" r="6.5" fill="${SKIN}"/></g>
  <g class="wing wr"><path d="M86 80 C98 82 104 94 103 106 L92 108 C91 100 87 95 82 92Z" fill="${topDark}"/><circle cx="98" cy="109" r="6.5" fill="${SKIN}"/></g>
  <g class="off-bar"><path d="M38 104 h19 v12 h-19z M63 104 h19 v12 h-19z" fill="${pants}"/><path d="M34 121 q0 -8 9 -8 h13 v8z M64 121 v-8 h13 q9 0 9 8z" fill="${shoe}"/><path d="M34 120h22M64 120h22" stroke="#fff" stroke-width="2.4"/></g>
  <path d="M60 74 C80 74 86 82 86 92 L88 111 Q60 118 32 111 L34 92 C34 82 40 74 60 74Z" fill="${top}"/>
  ${girl ? '<path d="M46 80 q14 12 28 0 l-2 -4 h-24z" fill="#FFFFFF"/><path d="M60 95 c-4 -6 -11 -2 -8 4 q2 4 8 7 q6 -3 8 -7 c3 -6 -4 -10 -8 -4z" fill="#FBD3E0"/>'
    : `<path d="M44 79 q16 14 32 0 l-3 -4 h-26z" fill="${topDark}"/><path d="M54 86v9M66 86v9" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M46 99 h28 l4 11 q-18 4 -36 0z" fill="${topDark}"/>`}
  <g class="on-bar"><g class="leg l1">${leg(47)}</g><g class="leg l2">${leg(73)}</g></g>
  <ellipse cx="23" cy="52" rx="6" ry="7.5" fill="#E5AC86"/><ellipse cx="97" cy="52" rx="6" ry="7.5" fill="#E5AC86"/>
  <path d="M60 16 C84 16 96 32 96 50 C96 70 82 82 60 82 C38 82 24 70 24 50 C24 32 36 16 60 16Z" fill="${SKIN}"/>
  ${front}
  ${eyes(`${eye(45, 54, 6, 7.6, '#33211A')}${eye(75, 54, 6, 7.6, '#33211A')}`)}
  ${girl ? '<path d="M38 50 l-4 -3 M39 47 l-3 -4 M82 50 l4 -3 M81 47 l3 -4" stroke="#33211A" stroke-width="2.2" stroke-linecap="round"/>' : ''}
  <path d="M39 43 q6 -4 11 -1 M70 42 q5 -3 11 1" stroke="${hair}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M58 62 q2 2 4 0" stroke="#D9976F" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  ${blush(35, 85, 65)}${girl ? '' : '<path d="M33 60h.1M37 61.5h.1M83 61.5h.1M87 60h.1" stroke="#C98760" stroke-width="2.2" stroke-linecap="round"/>'}
  <path d="M51 68 q9 10 18 0 q-9 3 -18 0z" fill="#9B3B36" stroke="#9B3B36" stroke-width="2" stroke-linejoin="round"/>
  ${acc(lvl, scarf(36, 84, 77), glasses(45, 75, 54, 11), cap(60, -4))}`);
};

// Castor: cuelga la cola y golpea la barra con ella.
const BEAVER_TAIL = '<path d="M0 0 C12 2 17 16 15 32 C13 44 5 48 0 48 C-5 48 -13 44 -15 32 C-17 16 -12 2 0 0Z" fill="#5F3D20"/><path d="M-11 12 L12 34 M-14 24 L6 45 M-3 4 L15 22 M11 12 L-12 34 M14 24 L-6 45 M3 4 L-15 22" stroke="#472B14" stroke-width="1.8" stroke-linecap="round"/>';
const BEAVER = (lvl) => svg(`
  <g class="off-bar"><g class="tail"><g transform="translate(84 112) rotate(-108)">${BEAVER_TAIL}</g></g></g>
  <path class="wing wl" d="M32 80 C17 88 16 104 24 112 C32 111 38 102 39 91Z" fill="#7A4C26"/>
  <path class="wing wr" d="M88 80 C103 88 104 104 96 112 C88 111 82 102 81 91Z" fill="#7A4C26"/>
  <path d="M60 66 C90 66 97 90 93 109 C91 119 78 121 60 121 C42 121 29 119 27 109 C23 90 30 66 60 66Z" fill="#8F5C2E"/>
  <path d="M60 80 C78 80 82 95 79 107 C77 116 70 118 60 118 C50 118 43 116 41 107 C38 95 42 80 60 80Z" fill="#D3A26C"/>
  <path d="M52 94l3 4M60 91v5M68 94l-3 4M55 105l3 4M65 105l-3 4" stroke="#B5834E" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="29" cy="25" r="10" fill="#7A4C26"/><circle cx="91" cy="25" r="10" fill="#7A4C26"/><circle cx="30" cy="26" r="5.2" fill="#E0A183"/><circle cx="90" cy="26" r="5.2" fill="#E0A183"/>
  <path d="M60 13 C82 13 95 27 96 46 C101 54 101 62 97 68 C90 78 76 80 60 80 C44 80 30 78 23 68 C19 62 19 54 24 46 C25 27 38 13 60 13Z" fill="#A66E3A"/>
  <path d="M50 14 q3 -8 9 -9 q-2 4 0 6 q3 -4 8 -4 q-3 4 -1 8z" fill="#8F5C2E"/>
  <path d="M42 22 C50 17 70 17 78 22 C70 24 50 24 42 22Z" fill="#C58B53"/>
  <path d="M60 50 C68 44 88 48 87 61 C86 73 70 75 60 71 C50 75 34 73 33 61 C32 48 52 44 60 50Z" fill="#E0B27E"/>
  <path d="M53 68 h14 v11 q0 3 -3 3 h-8 q-3 0 -3 -3z" fill="#FFFDF5" stroke="#CDBFA8" stroke-width="1.4"/><path d="M60 69v12" stroke="#CDBFA8" stroke-width="1.6"/>
  <path d="M60 60 v6 M60 66 q-7 6 -13 1 M60 66 q7 6 13 1" stroke="#4A2C14" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M60 47 C68 47 71 50 70 54 C69 59 64 61 60 61 C56 61 51 59 50 54 C49 50 52 47 60 47Z" fill="#3A2212"/><path d="M55 50.5 q4 -2 8 -1" stroke="#8B6A52" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <path d="M41 60h.1M45 64h.1M79 60h.1M75 64h.1" stroke="#A6743F" stroke-width="2.6" stroke-linecap="round"/>
  ${eyes(`${eye(42, 41, 6, 7.4, '#2A1A0E')}${eye(78, 41, 6, 7.4, '#2A1A0E')}`)}
  <path d="M35 30 q6 -4 11 -1 M74 29 q5 -3 11 1" stroke="#7A4C26" stroke-width="2.8" fill="none" stroke-linecap="round"/>
  ${blush(30, 90, 56)}
  <g class="off-bar"><path d="M33 121 q0 -8 10 -8 t10 8z M67 121 q0 -8 10 -8 t10 8z" fill="#5F3D20"/><path d="M39 121v-3M46 121v-3M74 121v-3M81 121v-3" stroke="#3A2212" stroke-width="1.8" stroke-linecap="round"/></g>
  <g class="on-bar"><g class="slap" transform="translate(60 106)">${BEAVER_TAIL}</g><path d="M28 118 q0 -9 9 -9 t10 9 v3 h-19z M73 118 q0 -9 10 -9 t9 9 v3 h-19z" fill="#5F3D20"/></g>
  ${acc(lvl, scarf(33, 87, 78), glasses(42, 78, 41, 11), cap(60, -4))}`);

// Gato: tiene dos colas: una sentada y otra que cuelga cuando va sobre la barra de avance.
const CAT = (lvl) => `
<svg class="m-svg" viewBox="0 0 120 124" overflow="visible" aria-hidden="true">
  <path class="cat-tail off-bar" d="M86 112 q30 2 26 -24 q-2 -12 -12 -10" fill="none" stroke="#D5D6DC" stroke-width="10" stroke-linecap="round"/>
  <path class="cat-tail on-bar" d="M84 114 q20 6 16 26 q-4 16 -16 8" fill="none" stroke="#D5D6DC" stroke-width="10" stroke-linecap="round"/>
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
