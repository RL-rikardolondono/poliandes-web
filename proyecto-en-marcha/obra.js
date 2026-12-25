/* La obra en vivo: modelo del proyecto, sin pantalla. Se usa en el navegador (window.OBRA) y en las pruebas (require).
   Cada semana: llega el material pedido, el tiempo y los imprevistos hacen lo suyo, las cuadrillas avanzan, se paga y cambian el ánimo, la seguridad y la confianza.
   El trabajo se mide en puntos: 74 de la casa (en cuatro fases seguidas) y 26 del parque. Cada punto gasta una unidad de material. El dinero va en millones. */
(function (g) {
'use strict';
const M = Math, entre = (x, a, b) => M.max(a, M.min(b, x)), r1 = x => M.round(x * 10) / 10;
const azar = s => { let a = (s >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = M.imul(t ^ (t >>> 15), t | 1); t ^= t + M.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const FASES = [{ n: 'Cimientos', p: 16, f: 2, ll: .8 }, { n: 'Estructura', p: 20, f: 3, ll: .5 }, { n: 'Muros y techo', p: 20, f: 3, ll: .45 }, { n: 'Acabados', p: 18, f: 3, ll: .08 }], CASA = 74, PARQUE = [14, 20, 26], ALC = ['Lo básico', 'Sin zona de mayores', 'Completo'];
const K = { plazo: 16, tope: 24, bac: 300, pres: 335, limite: 450, cuadrilla: 2.6, cambio: 1.6, material: .85, indirecto: 1.8, protege: 1.5, seg: .7, vec: .6, accidente: 9, rinde: 2.15 };
const LIM = { casa: [0, 4, 1], parque: [0, 3, 1], extra: [0, 2, 1], comprar: [0, 24, 2], protege: [0, 1, 1], seguridad: [0, 3, 1], vecinos: [0, 3, 1], alcance: [0, 2, 1], cambio: [0, 1, 1] }, DEC0 = { casa: 2, parque: 0, extra: 0, comprar: 8, protege: 0, seguridad: 1, vecinos: 1, alcance: 2, cambio: 0 };
// av: se anuncia una semana antes; dura: semanas; rin, casa: rendimiento; mat: precio del material
const SUCESOS = [
  { id: 'acero', t: 'Sube el material', d: 'El material cuesta 22 % más durante tres semanas.', av: 'Los proveedores hablan de una subida de precios.', dura: 3, mat: 1.22 },
  { id: 'tarde', t: 'Se daña el camión', d: 'El pedido que llegaba esta semana llega la próxima.', tarde: 1 },
  { id: 'gripa', t: 'Ola de gripa', d: 'Hay varias incapacidades. Esta semana se rinde 25 % menos.', rin: .75 },
  { id: 'robo', t: 'Entran a robar de noche', d: 'Se llevan parte del material. La pérdida es menor si la obra está bien cuidada.', robo: 1 },
  { id: 'pedido', t: 'Los vecinos piden un cambio', d: 'Quieren una pérgola para la plazoleta. Son 4 puntos más de trabajo en el parque y 5 millones.', pedido: 1 },
  { id: 'inspector', t: 'Llega una inspección', d: 'Revisan cascos, barandas y permisos. Si la seguridad está por debajo de 60, frenan media semana y hay multa.', insp: 1, av: 'La próxima semana habrá una inspección de seguridad.' },
  { id: 'maquina', t: 'Se daña la mezcladora', d: 'La casa avanza 35 % menos esta semana.', casa: .65 },
  { id: 'ruido', t: 'Queja por ruido', d: 'Un vecino que trabaja de noche se queja. Si hay horas extras, la molestia es mayor.', ruido: 1 },
  { id: 'dona', t: 'Llega una donación', d: 'Una ferretería del barrio regala 10 unidades de material.', dona: 10 },
  { id: 'feria', t: 'Semana de fiestas', d: 'Hay dos días festivos. Esta semana se rinde 30 % menos.', rin: .7, av: 'La próxima semana hay dos días festivos.' },
];
const suceso = id => SUCESOS.find(s => s.id === id);
// plan de 14 semanas: porcentaje que debía estar hecho al cerrar cada una
const PLAN = [0, 4, 9, 15, 23, 31, 40, 49, 58, 67, 75, 83, 90, 96, 100], plan = s => PLAN[M.min(s, 14)] / 100;
function nuevo(semilla) {
  const r = azar(semilla), L = SUCESOS.map((s, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), sucesos = Array(K.tope).fill(null); let m = 1, k = 0; while (m < K.tope && k < L.length) { sucesos[m] = SUCESOS[L[k++]].id; m += r() < .4 ? 1 : 2; }
  const humedo = Array.from({ length: K.tope }, (_, i) => .5 + .5 * M.sin(i / 3.1 + r() * .4 + semilla % 7)), prob = humedo.map(h => M.round(entre(.12 + .72 * h + (r() - .5) * .2, .1, .9) * 10) / 10), llueve = prob.map(p => r() < p), fuerza = prob.map(() => .55 + r() * .45);
  return { semilla, sem: 0, sucesos, prob, llueve, fuerza, suerte: Array.from({ length: K.tope }, r), casa: 0, parque: 0, extraP: 0, alcance: 2, stock: 12, camino: [6, 0], cuC: 0, cuP: 0, gasto: 0, animo: 70, segur: 58, conf: 58, accidentes: 0, hist: [], fin: false, quiebra: false };
}
const totalP = st => PARQUE[st.alcance] + st.extraP, total = st => CASA + totalP(st), hecho = st => M.min(1, (st.casa + M.min(st.parque, totalP(st))) / total(st)), limpia = d => { const o = {}; for (const k in LIM) { const [a, b, p] = LIM[k], v = Number(d?.[k]); o[k] = entre(M.round((Number.isFinite(v) ? v : DEC0[k]) / p) * p, a, b); } return o; };
const fase = c => { let a = 0; for (let i = 0; i < 4; i++) { a += FASES[i].p; if (c < a - 1e-9) return { ...FASES[i], i, falta: a - c }; } return null; };
function efecto(st, m = st.sem) { const e = { rin: 1, casa: 1, mat: 1 }; for (let i = M.max(0, m - 3); i <= m && i < K.tope; i++) { const s = st.sucesos[i] && suceso(st.sucesos[i]); if (!s || i + (s.dura || 1) <= m) continue; for (const k of ['rin', 'casa', 'mat']) if (s[k]) e[k] *= s[k]; } return e; }
const precio = st => K.material * efecto(st).mat, llega = st => { const s = suceso(st.sucesos[st.sem]); return s?.tarde ? 0 : st.camino[0]; };
// puntos que podrían hacerse con estas decisiones; ll: 0 si está seco, hasta 1 si llueve fuerte
function rinde(st, d, ll = 0) {
  const e = efecto(st), hx = 1 + [0, .15, .26][d.extra], an = entre(.7 + .43 * st.animo / 100, .75, 1.08), base = K.rinde * hx * an * e.rin, nC = M.max(0, d.casa - st.cuC), nP = M.max(0, d.parque - st.cuP), pr = d.protege ? .3 : 1;
  let c = 0, queda = d.casa - nC * .4, pc = st.casa, t = 1; for (let v = 0; v < 4 && t > .001 && queda > 0; v++) { const f = fase(pc); if (!f) break; const ef = M.min(queda, f.f) + M.max(0, queda - f.f) * .25, x = ef * base * e.casa * (1 - f.ll * ll * pr), q = M.min(f.falta, x * t); if (x <= 0) break; c += q; pc += q; t -= q / x; }
  const qp = d.parque - nP * .4, p = M.min(M.max(0, totalP({ ...st, alcance: d.alcance }) - st.parque), (M.min(qp, 2) + M.max(0, qp - 2) * .3) * base * (1 - .55 * ll * pr)); return { c, p }; }
function cierra(st0, d0) {
  if (st0.fin) return st0; const st = JSON.parse(JSON.stringify(st0)), d = limpia(d0), m = st.sem, s = st.sucesos[m] && suceso(st.sucesos[m]), e = efecto(st), avisos = [], g = {};
  // alcance y pedidos de los vecinos
  if (d.alcance !== st.alcance) { const dif = d.alcance - st.alcance; if (dif < 0) { st.conf += dif * 9; avisos.push('Se recortó el parque. Los vecinos lo notaron.'); } else st.conf += dif * 5; st.alcance = d.alcance; } g.cambio = 0; if (s?.pedido) { if (d.cambio) { st.extraP += 4; g.cambio = 5; st.conf += 9; avisos.push('Aprobó la pérgola: hay más trabajo y más gusto en el barrio.'); } else { st.conf -= d.vecinos >= 2 ? 2 : 7; avisos.push(d.vecinos >= 2 ? 'Explicó por qué no cabía la pérgola, y casi todos lo entendieron.' : 'Dijo que no a la pérgola sin conversar mucho. Hubo molestia.'); } }
  // material
  const pu = precio(st), ll = st.llueve[m] ? st.fuerza[m] : 0; let en = 0; if (s?.tarde) st.camino[1] += st.camino[0]; else en = st.camino[0]; st.stock += en; st.camino = [st.camino[1], d.comprar]; if (s?.dona) { st.stock += s.dona; } let per = 0; if (s?.robo) { per = r1(st.stock * (st.segur >= 68 ? .1 : .35)); st.stock -= per; if (per > .5) avisos.push(`Se perdieron ${M.round(per)} unidades de material.`); } const sobra = M.max(0, st.stock - 26) * .12 * (ll ? 1.6 : 1); if (sobra > .5) { st.stock -= sobra; avisos.push(`Había demasiado material guardado: se dañaron ${M.round(sobra)} unidades.`); }
  // seguridad y accidentes
  const nue = M.max(0, d.casa - st.cuC) + M.max(0, d.parque - st.cuP), gente = d.casa + d.parque; st.segur = entre(st.segur + (30 + 19 * d.seguridad - 7 * d.extra - st.segur) * .45 - nue * 1.5, 5, 100); let fre = 1, acc = 0; g.multa = 0; g.accidente = 0;
  if (s?.insp) { if (st.segur < 60) { fre = .5; g.multa = 6; st.conf -= 4; avisos.push('La inspección encontró fallas: media semana parada y multa.'); } else { st.conf += 3; avisos.push('La inspección salió bien.'); } }
  const pa = gente ? entre((70 - st.segur) * .0042 + d.extra * .012 + (ll ? .012 : 0) + (gente > 5 ? .01 : 0), .004, .4) : 0; if (st.suerte[m] < pa) { acc = 1; fre = M.min(fre, .6); g.accidente = K.accidente; st.accidentes++; st.animo -= 13; st.conf -= 9; avisos.push('Hubo un accidente de trabajo. La obra paró para atender a la persona y corregir la causa.'); }
  // avance: lo que alcancen las cuadrillas y el material
  const q = rinde(st, d, ll); q.c *= fre; q.p *= fre; const pide = q.c + q.p, k = pide > st.stock ? st.stock / pide : 1; if (k < .97 && gente) avisos.push('Faltó material: parte de las cuadrillas quedó quieta, pero con sueldo.'); const hC = q.c * k, hP = q.p * k; st.casa = M.min(CASA, st.casa + hC); st.parque = M.min(totalP(st), st.parque + hP); st.stock = M.max(0, st.stock - hC - hP); if (CASA - st.casa < .05) st.casa = CASA; if (totalP(st) - st.parque < .05) st.parque = totalP(st);
  if (ll && !d.protege && fase(st0.casa)?.ll > .2) avisos.push('Llovió sobre la obra sin proteger. Se perdió buena parte de la semana.'); const ff = fase(st0.casa); if (ff && d.casa > ff.f) avisos.push(`En ${ff.n.toLowerCase()} solo caben bien ${ff.f} cuadrillas. Las demás se estorban.`);
  // costos
  g.cuadrillas = gente * K.cuadrilla; g.extra = g.cuadrillas * [0, .28, .56][d.extra]; g.cambios = (M.abs(d.casa - st.cuC) + M.abs(d.parque - st.cuP)) * K.cambio * .5; g.material = d.comprar * pu; g.protege = d.protege * K.protege; g.seguridad = d.seguridad * K.seg; g.vecinos = d.vecinos * K.vec; g.indirecto = K.indirecto; const gas = Object.values(g).reduce((a, b) => a + b, 0); st.gasto += gas; st.cuC = d.casa; st.cuP = d.parque;
  // ánimo y confianza
  st.animo = entre(st.animo + (76 - 15 * d.extra - (k < .8 && gente ? 8 : 0) - st.animo) * .4, 10, 100); st.conf += (44 + 13 * d.vecinos + 14 * (hecho(st) - plan(m + 1)) - st.conf) * .22; if (s?.ruido) { st.conf -= d.extra ? 9 : d.vecinos >= 2 ? 1 : 4; if (d.extra) avisos.push('Las horas extras empeoraron la queja por ruido.'); } st.conf = entre(st.conf, 5, 100); for (const x of ['animo', 'segur', 'conf', 'gasto', 'stock', 'casa', 'parque']) st[x] = M.round(st[x] * 100) / 100;
  st.sem++; const av = hecho(st), ev = av * K.bac, pv = plan(st.sem) * K.bac; if (av >= 1 - 1e-9) st.fin = true; else if (st.gasto > K.limite) { st.fin = st.quiebra = true; avisos.push('Se acabó el dinero y nadie más quiere aportar. La obra queda parada.'); } else if (st.sem >= K.tope) { st.fin = true; avisos.push('Pasaron 24 semanas. La alcaldía cierra el proyecto como está.'); }
  st.hist.push({ sem: m, dec: d, casa: st.casa, parque: st.parque, avance: av, dAvance: av - hecho(st0), pv: r1(pv), ev: r1(ev), ac: r1(st.gasto), gasto: r1(gas), g, llovio: !!ll, protege: d.protege, accidente: acc, stock: st.stock, entro: en, segur: st.segur, conf: st.conf, animo: st.animo, gente, avisos }); return st;
}
const RETOS = [['plazo', 'Entregue en 16 semanas o menos', st => st.sem <= K.plazo, st => `Va en la semana ${st.sem}`], ['dinero', 'No gaste más de 335 millones', st => st.gasto <= K.pres, st => `Lleva ${M.round(st.gasto)} millones`], ['alcance', 'Entregue el parque completo', st => st.alcance === 2, st => st.alcance === 2 ? 'Sigue completo' : 'Está recortado'], ['cero', 'Termine sin accidentes', st => !st.accidentes, st => st.accidentes ? `${st.accidentes} ${st.accidentes > 1 ? 'accidentes' : 'accidente'}` : 'Ninguno hasta hoy'], ['barrio', 'Termine con confianza de 72 o más', st => st.conf >= 72, st => `Va en ${M.round(st.conf)}`]];
const retos = st => RETOS.map(([id, t, f, v]) => ({ id, t, ok: !!(st.fin && hecho(st) >= 1 - 1e-9 && f(st)), va: v(st) }));
const indices = st => { const h = st.hist.at(-1); return h ? { spi: h.pv ? h.ev / h.pv : 1, cpi: h.ac ? h.ev / h.ac : 1, eac: h.ev ? K.bac * h.ac / h.ev : 0 } : null; }, anuncio = st => { const s = st.sucesos[st.sem + 1] && suceso(st.sucesos[st.sem + 1]); return s?.av || ''; };
// cómo se ve el lote: h va de 2 a 6 (la casa) y q de 0 a 1 (el parque)
const vista = st => { const c = st.casa; return { h: c <= 0 ? 2 : c < 16 ? 3 : c < 36 ? 4 : c < 46 ? 4.5 : c < 52 ? 4.7 : c < 65 ? 5 : 6, q: st.parque / totalP(st), fin: st.fin && hecho(st) >= 1 - 1e-9 }; };
const api = { nuevo, cierra, limpia, suceso, SUCESOS, FASES, CASA, PARQUE, ALC, K, LIM, DEC0, PLAN, plan, fase, efecto, precio, llega, rinde, hecho, total, totalP, retos, indices, anuncio, vista };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.OBRA = api;
})(typeof window !== 'undefined' ? window : globalThis);
