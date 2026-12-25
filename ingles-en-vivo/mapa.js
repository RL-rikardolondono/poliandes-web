/* Planos de los ejercicios de direcciones. Se usan en la página y en el tablero de la plaza. */
(() => {
const C = ['#F9D9A8', '#BFE3E0', '#F8C7BB', '#C9DBF3', '#DCE9C4', '#F3CFE0'], T = 'font-family="Public Sans, Arial, sans-serif" font-weight="700"', cap = s => s[0].toUpperCase() + s.slice(1);
const casa = (x, y, w, h, n, i, s = 17) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${C[i % 6]}" stroke="#5B7489" stroke-width="1.5"/><text x="${x + w / 2}" y="${y + h / 2 + s * .36}" ${T} font-size="${s}" fill="#17324D" text-anchor="middle">${cap(n)}</text>`;
const arbol = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#6FB07A"/><rect x="${x - 1.5}" y="${y + 7}" width="3" height="8" fill="#7A5A3C"/>`;
const agua = (x, y, r = 11) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#2A63B8" stroke-width="2.500"/><circle cx="${x}" cy="${y}" r="${r * .55}" fill="#5FB3E6"/><path d="M${x} ${y - 2}v-${r + 1}M${x - 5} ${y - r + 1}q5-8 10 0" stroke="#2A63B8" stroke-width="2" fill="none" stroke-linecap="round"/>`;
function calle(m) { // dos aceras con cuatro sitios cada una; el parque va detrás de un sitio y la fuente delante de otro
  const W = 460, w = 100, x = i => 15 + i * 110; let s = `<rect width="${W}" height="300" rx="12" fill="#EEF4E8"/><rect y="124" width="${W}" height="52" fill="#C9CFD4"/><path d="M8 150H452" stroke="#fff" stroke-width="3" stroke-dasharray="16 12"/><rect y="104" width="${W}" height="20" fill="#E9E1D3"/><rect y="176" width="${W}" height="20" fill="#E9E1D3"/>`;
  m.n.forEach((n, i) => { s += casa(x(i), 52, w, 52, n, i); }); m.s.forEach((n, i) => { s += casa(x(i), 196, w, 52, n, i + 3); });
  const pon = (n, f) => { const j = m.n.indexOf(n); return j >= 0 ? f(x(j) + w / 2, 0) : f(x(m.s.indexOf(n)) + w / 2, 1); };
  s += pon(m.parque, (a, b) => { const y = b ? 252 : 6; return `<rect x="${a - 50}" y="${y}" width="100" height="42" rx="8" fill="#BFDDB0"/>${arbol(a - 36, y + 15)}${arbol(a + 36, y + 15)}<text x="${a}" y="${y + 27}" ${T} font-size="15" fill="#2B5B36" text-anchor="middle">Park</text>`; });
  s += pon(m.fuente, (a, b) => { const y = b ? 185 : 117; return agua(a - 32, y, 10) + `<rect x="${a - 18}" y="${y - 10}" width="66" height="18" rx="5" fill="#fff"/><text x="${a + 15}" y="${y + 4}" ${T} font-size="13.500" fill="#1F4F94" text-anchor="middle">Fountain</text>`; });
  return [W, 300, s]; }
const Y = e => 386 - (e - 1) * 152; // centro de cada calle que cruza la avenida
function cuadras(m) {
  const W = 460, H = 506; let s = `<rect width="${W}" height="${H}" rx="12" fill="#EEF4E8"/><rect x="202" width="56" height="${H}" fill="#C9CFD4"/><path d="M230 6V456" stroke="#fff" stroke-width="3" stroke-dasharray="14 11"/>`;
  for (const e of [1, 2, 3]) s += `<rect y="${Y(e) - 16}" width="${W}" height="32" fill="#C9CFD4"/>`; let i = 0;
  for (const [k, n] of Object.entries(m.p)) { const e = +k[0], L = k[1] === 'L', norte = k[1] === 'L' ? k[2] === 'R' : k[2] === 'L'; s += casa(L ? 10 : 270, norte ? Y(e) - 72 : Y(e) + 20, 180, 52, n, i++ * 5 + e, 18); }
  s += `<g transform="translate(262 ${Y(2) - 14})"><rect width="13" height="30" rx="4" fill="#2A3036"/><circle cx="6.500" cy="6.500" r="3.500" fill="#E0503C"/><circle cx="6.500" cy="15" r="3.500" fill="#F2B632"/><circle cx="6.500" cy="23.500" r="3.500" fill="#46B06A"/></g>` + agua(230, Y(3), 14);
  s += `<circle cx="230" cy="482" r="12" fill="#D9482F" stroke="#fff" stroke-width="3"/><path d="M230 464v-12m-7 8 7-9 7 9" stroke="#D9482F" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="250" y="470" width="112" height="24" rx="7" fill="#D9482F"/><text x="306" y="487" ${T} font-size="15" fill="#fff" text-anchor="middle">You are here</text>`;
  return [W, H, s]; }
const pinta = m => m.t === 'calle' ? calle(m) : cuadras(m);
window.IVmapa = { svg: m => { const [w, h, s] = pinta(m); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${m.t === 'calle' ? `Plano. Acera de arriba: ${m.n.join(', ')}. Acera de abajo: ${m.s.join(', ')}. Park behind the ${m.parque}. Fountain in front of the ${m.fuente}.` : 'Plano con tres calles que cruzan la avenida. Semáforo en la segunda y fuente en la tercera.'}">${s}</svg>`; },
  ruta: ([, , e, g, l]) => [[230, 470], [230, Y(e)], [g === 'L' ? 100 : 360, Y(e)], [g === 'L' ? 100 : 360, Y(e) + ((g === 'L') === (l === 'R') ? -26 : 26)]], alto: 506 };
})();
