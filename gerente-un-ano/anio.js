/* El año en vivo: modelo de la fábrica, sin pantalla. Se usa en el navegador (window.ANIO) y en las pruebas (require).
   Cada mes: llegan los kits pedidos el mes anterior, ocurre un suceso, se ensambla, se vende, se paga y cambian el clima y la satisfacción. */
(function (g) {
'use strict';
const MES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'], TEMP = [.78, .84, .96, .9, 1.02, 1.12, 1.08, .94, 1.0, 1.04, 1.2, 1.5];
const K = { precio: 1200000, base: 168, kit: 730000, sueldo: 2600000, fijos: 34000000, rinde: 24, extra: 60000, arreglo: 110000, contratar: 1500000, retirar: 4000000, bodegaBici: 18000, bodegaKit: 5000, interes: .02, sobregiro: .045, cupo: 120000000, tope: 70000000, caja: 70000000 };
const LIM = { precio: [800000, 1600000, 20000], producir: [0, 400, 5], personas: [-3, 3, 1], publicidad: [0, 15, 1], bienestar: [0, 6, 1], comprar: [0, 400, 10], credito: [-60, 60, 5] };
const azar = s => { let a = (s >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const entre = (x, a, b) => Math.max(a, Math.min(b, x)), M = Math;
// dem: pedidos; ref: precio de la competencia; kit: costo de las piezas; cap: rendimiento del taller; lleg: parte de los kits que llega; cli y sat: puntos; aviso: se anuncia un mes antes
const SUCESOS = [
  { id: 'dolar', t: 'Sube el dólar', d: 'Los kits cuestan 14 % más durante tres meses.', dura: 3, kit: 1.14, aviso: 'Los bancos esperan que el dólar suba el próximo mes.' },
  { id: 'ciclovia', t: 'Abren una ciclovía', d: 'Más gente quiere bicicleta: los pedidos suben 25 % por dos meses.', dura: 2, dem: 1.25, aviso: 'La ciudad inaugura una ciclovía el próximo mes.' },
  { id: 'lluvia', t: 'Temporada de lluvias', d: 'La gente sale menos. Los pedidos bajan 22 % por dos meses.', dura: 2, dem: .78, aviso: 'El instituto del clima anuncia lluvias fuertes.' },
  { id: 'rival', t: 'Un competidor baja precios', d: 'La otra tienda rebaja 12 % por tres meses.', dura: 3, ref: .88 },
  { id: 'prensa', t: 'Se daña la prensa', d: 'Este mes el taller rinde 30 % menos.', dura: 1, cap: .7 },
  { id: 'gripa', t: 'Ola de gripa', d: 'Hay varias incapacidades. El taller rinde 20 % menos este mes.', dura: 1, cap: .8, cli: -4 },
  { id: 'video', t: 'Un video se hace famoso', d: 'Una ciclista muestra su bicicleta y todos quieren una. Pedidos: 40 % más este mes.', dura: 1, dem: 1.4 },
  { id: 'via', t: 'Cierran la carretera', d: 'Solo llega la mitad de los kits pedidos. El resto llega el próximo mes.', dura: 1, lleg: .5 },
  { id: 'escuela', t: 'Regreso a clases', d: 'Los colegios piden bicicletas: 18 % más de pedidos por dos meses.', dura: 2, dem: 1.18, aviso: 'Los colegios preparan sus compras para el próximo mes.' },
  { id: 'oferta', t: 'Buen precio del proveedor', d: 'Los kits cuestan 12 % menos durante este mes.', dura: 1, kit: .88 },
  { id: 'taller', t: 'Otra fábrica busca gente', d: 'Le ofrecen empleo a su equipo. El clima baja si no se siente valorado.', dura: 1, cli: -9, aviso: 'Una fábrica nueva contratará ensambladores en la zona.' },
  { id: 'economia', t: 'La gente gasta menos', d: 'La economía se enfría. Los pedidos bajan 15 % por tres meses.', dura: 3, dem: .85, aviso: 'Los comercios notan que la gente compra menos.' },
];
function nuevo(semilla) {
  const r = azar(semilla), L = SUCESOS.map((s, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), sucesos = Array(12).fill(null); let m = 1, k = 0; // el primer mes es tranquilo
  while (m < 12) { sucesos[m] = SUCESOS[L[k++]].id; m += r() < .45 ? 1 : 2; }
  return { semilla, mes: 0, sucesos, ruido: Array.from({ length: 12 }, () => .93 + r() * .14), suerte: Array.from({ length: 12 }, r), caja: K.caja, kits: 150, pedidos: 0, retraso: 0, bicis: 45, personas: 8, nuevos: 0, clima: 66, satis: 70, deuda: 0, pub: 6, hist: [], fin: false, quiebra: false, valor0: 0 };
}
const DEC0 = { precio: 1200000, producir: 140, personas: 0, publicidad: 4, bienestar: 2, comprar: 150, credito: 0 };
const suceso = id => SUCESOS.find(s => s.id === id);
function efecto(st, m = st.mes) { const e = { dem: 1, ref: 1, kit: 1, cap: 1, lleg: 1, cli: 0 }; for (let i = 0; i <= m && i < 12; i++) { const s = st.sucesos[i] && suceso(st.sucesos[i]); if (!s || i + s.dura <= m) continue; for (const k of ['dem', 'ref', 'kit', 'cap', 'lleg']) if (s[k]) e[k] *= s[k]; if (s.cli) e.cli += s.cli; } return e; }
const valor = st => M.round(st.caja + st.kits * K.kit * .95 + (st.pedidos + st.retraso) * K.kit * .95 + st.bicis * (K.kit + 60000) * .95 - st.deuda);
const costoKit = (st, n) => M.round(K.kit * efecto(st).kit * (n >= 260 ? .96 : 1) / 1000) * 1000;
const llegan = st => { const e = efecto(st); return M.round(st.pedidos * e.lleg) + st.retraso; };
const capacidad = (st, d = { personas: 0 }) => { const salen = M.max(0, -d.personas), entran = M.max(0, d.personas), n = st.personas - salen; return M.floor((n - st.nuevos * .4 + entran * .5) * K.rinde * entre(.78 + .22 * st.clima / 70, .8, 1.07) * efecto(st).cap); };
const demanda = (st, d, ruido = 1) => { const e = efecto(st), a = st.pub * .5 + d.publicidad; return M.max(0, M.round(K.base * TEMP[st.mes] * e.dem * (K.precio * e.ref / d.precio) ** 2.7 * (.84 + .42 * (1 - M.exp(-a / 9))) * (.6 + .4 * st.satis / 70) * ruido)); };
const limpia = d => { const o = {}; for (const k in LIM) { const [a, b, p] = LIM[k], v = Number(d[k]); o[k] = entre(M.round((Number.isFinite(v) ? v : DEC0[k]) / p) * p, a, b); } return o; };
function cierra(st0, d0) {
  if (st0.fin) return st0; const st = JSON.parse(JSON.stringify(st0)), d = limpia(d0), m = st.mes, e = efecto(st), avisos = [], r = {};
  d.personas = M.max(d.personas, 2 - st.personas); const cap = capacidad(st, d), ped = demanda(st, d, st.ruido[m]), ll = llegan(st), cuK = costoKit(st, d.comprar);
  // crédito: el banco presta hasta el cupo y recibe abonos hasta la deuda
  let cr = d.credito * 1e6; cr = cr > 0 ? M.min(cr, M.max(0, K.cupo - st.deuda)) : -M.min(-cr, st.deuda, M.max(0, st.caja)); st.caja += cr; st.deuda += cr;
  st.retraso = st.pedidos - M.round(st.pedidos * e.lleg); st.kits += ll; const pr = M.min(d.producir, st.kits, M.floor(cap * 1.25)), ex = M.max(0, pr - cap), uso = cap ? pr / cap : 0; st.kits -= pr; st.bicis += pr;
  const pdef = entre(.03 + (70 - st.clima) * .0016 + (cap ? ex / cap : 0) * .22 + M.max(0, d.personas) * .006, .01, .25), def = M.round(pr * pdef), vend = M.min(ped, st.bicis), falta = ped - vend; st.bicis -= vend; st.pedidos = d.comprar;
  const n = st.personas + d.personas, g = { kits: d.comprar * cuK, sueldos: n * K.sueldo, extras: ex * K.extra, fijos: K.fijos, publicidad: d.publicidad * 1e6, bienestar: d.bienestar * 1e6, arreglos: def * K.arreglo, personal: M.max(0, d.personas) * K.contratar + M.max(0, -d.personas) * K.retirar, bodega: st.bicis * K.bodegaBici + st.kits * K.bodegaKit, intereses: M.round((st.deuda - M.max(0, cr)) * K.interes) }, ven = vend * d.precio, gas = Object.values(g).reduce((a, b) => a + b, 0);
  st.caja += ven - gas; let sob = 0; if (st.caja < 0) { sob = -st.caja; const c = M.round(sob * K.sobregiro); st.caja -= c; g.intereses += c; sob += c; avisos.push('La caja quedó en rojo. El banco cobra un interés más alto y el equipo se preocupa por su sueldo.'); }
  // el equipo y los clientes
  const cl0 = st.clima, sa0 = st.satis, metaC = 50 + 30 * (1 - M.exp(-d.bienestar / 2.4)) - M.max(0, uso - .92) * 95 - (uso < .35 ? 6 : 0); st.clima = entre(st.clima + (metaC - st.clima) * .34 + (e.cli ? e.cli * (d.bienestar >= 4 ? .4 : 1) : 0) - M.max(0, -d.personas) * 4 - (sob ? 9 : 0), 5, 100);
  const pf = ped ? falta / ped : 0, metaS = 84 - pdef * 190 + (1 - d.precio / (K.precio * e.ref)) * 45 + (st.clima - 60) * .2 - pf * 55; st.satis = entre(st.satis + (metaS - st.satis) * .36, 5, 100); st.pub = st.pub * .5 + d.publicidad;
  st.personas = n; st.nuevos = M.max(0, d.personas); let ren = 0; if (st.clima < 50 && st.suerte[m] < (54 - st.clima) / 40 && st.personas > 3) { ren = 1; st.personas--; avisos.push('Un ensamblador renunció. El clima del taller está bajo.'); }
  if (falta > ped * .08) avisos.push(`Se perdieron ${falta} pedidos por falta de bicicletas.`); if (pr < d.producir) avisos.push(pr >= M.floor(cap * 1.25) ? 'El taller no pudo ensamblar todo lo pedido, ni con horas extras.' : 'Faltaron kits para ensamblar todo lo pedido.'); if (ex > 0) avisos.push(`El taller hizo ${ex} bicicletas en horas extras.`); if (st.bicis > 1.2 * M.max(60, ped)) avisos.push('Hay muchas bicicletas sin vender. Ocupan bodega y dinero.');
  if (st.caja < -K.tope) { st.quiebra = true; avisos.push('El sobregiro pasó de $70 millones. El banco cerró el crédito y la fábrica no puede seguir.'); }
  for (const k of ['clima', 'satis']) st[k] = M.round(st[k] * 10) / 10; r.mes = m; r.dec = d; r.pedidos = ped; r.vendidas = vend; r.falta = falta; r.producidas = pr; r.cap = cap; r.extras = ex; r.defectos = def; r.llegaron = ll; r.ventas = ven; r.gastos = gas + (sob ? M.round(sob - sob / (1 + K.sobregiro)) : 0); r.g = g; r.credito = cr; r.caja = st.caja; r.kits = st.kits; r.bicis = st.bicis; r.personas = st.personas; r.clima = st.clima; r.satis = st.satis; r.dClima = st.clima - cl0; r.dSatis = st.satis - sa0; r.deuda = st.deuda; r.sobregiro = sob; r.renuncia = ren; r.avisos = avisos; r.suceso = st.sucesos[m]; r.valor = valor(st);
  st.hist.push(r); st.mes++; if (st.mes >= 12 || st.quiebra) st.fin = true; return st;
}
const VAL0 = valor(nuevo(1)), META = 120000000;
const suma = (st, k) => st.hist.reduce((a, h) => a + h[k], 0), atendido = st => { const p = suma(st, 'pedidos'); return p ? suma(st, 'vendidas') / p : 1; };
// los retos se miden al cerrar diciembre; antes se muestra cómo van
const RETOS = [
  { id: 'valor', t: 'Que la fábrica valga $120 millones más', ok: st => valor(st) - VAL0 >= META, va: st => valor(st) - VAL0, u: '$' },
  { id: 'clima', t: 'Terminar con el clima en 72 o más', ok: st => st.clima >= 72, va: st => st.clima, u: 'n' },
  { id: 'satis', t: 'Terminar con la satisfacción en 76 o más', ok: st => st.satis >= 76, va: st => st.satis, u: 'n' },
  { id: 'pedidos', t: 'Atender al menos el 94 % de los pedidos', ok: st => atendido(st) >= .94, va: st => atendido(st) * 100, u: '%' },
  { id: 'sano', t: 'Cerrar sin deudas y sin haber estado en rojo', ok: st => st.deuda === 0 && !st.hist.some(h => h.sobregiro), va: st => st.deuda, u: '$' },
];
const retos = st => RETOS.map(r => ({ id: r.id, t: r.t, u: r.u, va: r.va(st), bien: r.ok(st) && !st.quiebra, ok: st.fin && !st.quiebra && r.ok(st) }));
const anuncio = st => { const s = st.mes + 1 < 12 && st.sucesos[st.mes + 1] && suceso(st.sucesos[st.mes + 1]); return s && s.aviso || null; };
const api = { MES, TEMP, K, LIM, SUCESOS, DEC0, VAL0, META, nuevo, cierra, efecto, suceso, valor, capacidad, demanda, costoKit, llegan, limpia, retos, anuncio, atendido };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.ANIO = api;
})(typeof window !== 'undefined' ? window : globalThis);
