/* El plano: modelo del laboratorio. Un taller de siete puestos en ocho sitios. No toca la pantalla: se usa en la página y en las pruebas. */
(function (g) {
  const PUESTOS = { barro: ['Barro', 4], torno: ['Torno', 10], secado: ['Secado', 0], horno: ['Horno', 5], pintura: ['Pintura', 16], esmalte: ['Esmalte', 4], empaque: ['Empaque', 5] }; // minutos de trabajo por pieza; el horno suma sus dos quemas
  const RUTA = ['ent', 'barro', 'torno', 'secado', 'horno', 'pintura', 'esmalte', 'horno', 'empaque', 'sal'], CASILLA = 3, PASO = 50, BANDEJA = 2, HORAS = 7, PEDIDO = 24;
  const INICIO = { torno: 0, empaque: 1, horno: 3, secado: 4, pintura: 5, barro: 6, esmalte: 7 }, GENTE = { barro: 1, torno: 1, horno: 1, pintura: 1, esmalte: 1, empaque: 1 };
  const xy = s => s === 'ent' ? [-1, 1] : s === 'sal' ? [4, 1] : [s % 4, s >> 2], dist = (a, b) => { const [x, y] = xy(a), [u, v] = xy(b); return CASILLA * (Math.abs(x - u) + Math.abs(y - v)); };
  const sitio = (L, p) => p === 'ent' || p === 'sal' ? p : L[p], junto = (L, a, b) => dist(L[a], L[b]) === CASILLA;
  const tramos = L => RUTA.slice(1).map((p, i) => ({ de: RUTA[i], a: p, m: dist(sitio(L, RUTA[i]), sitio(L, p)) })), metros = L => tramos(L).reduce((a, t) => a + t.m, 0);
  const valido = L => L.horno < 4; // la chimenea del horno solo llega a la pared
  const cambios = L => Object.keys(INICIO).filter(p => L[p] !== INICIO[p]).length;
  function dia(L, G) {
    const T = tramos(L), M = T.reduce((a, t) => a + t.m, 0), lleva = {}; for (const t of T) if (t.de !== 'ent') { const q = t.de === 'secado' ? 'torno' : t.de; lleva[q] = (lleva[q] || 0) + 2 * t.m / PASO / BANDEJA; } // quien termina lleva la bandeja y vuelve; del secado saca quien tornea
    const con = Object.keys(G).filter(p => G[p] > 0), grupo = {}, solo = []; for (const p of con) grupo[p] = [p]; const de = {};
    const tm = p => PUESTOS[p][1] + (lleva[p] || 0), carga = q => grupo[q].reduce((a, p) => a + tm(p), 0) / G[q];
    // un puesto sin persona fija lo atiende el vecino menos ocupado; primero, el trabajo más largo
    for (const p of Object.keys(G).filter(p => !G[p]).sort((a, b) => tm(b) - tm(a))) { const v = con.filter(q => junto(L, p, q)).sort((a, b) => (carga(a) + tm(p) / G[a]) - (carga(b) + tm(p) / G[b]))[0]; if (v) { grupo[v].push(p); de[p] = v; } else solo.push(p); }
    const cap = {}; for (const q of con) { const c = 60 / carga(q); for (const p of grupo[q]) cap[p] = c; } for (const p of solo) cap[p] = 0;
    const min = Math.min(...Object.values(cap)), cuello = Object.keys(cap).filter(p => cap[p] <= min + 1e-9), jefe = q => de[q] || q, polvo = junto(L, 'barro', 'pintura'), bruto = min * HORAS, piezas = Math.floor(bruto * (polvo ? .9 : 1) + 1e-9);
    const horas = min ? Object.keys(G).reduce((a, p) => a + PEDIDO * PUESTOS[p][1] / 60 / G[jefe(p)], 0) + PEDIDO / BANDEJA * 2 * M / PASO / 60 : null, uso = Object.fromEntries(Object.keys(cap).map(p => [p, cap[p] ? min / cap[p] : 0]));
    return { metros: M, tramos: T, cap, min, cuello, de, solo, polvo, piezas, horas, uso, camina: Math.round(bruto / BANDEJA * 2 * M / PASO) };
  }
  g.PLANO = { PUESTOS, RUTA, INICIO, GENTE, CASILLA, HORAS, PEDIDO, xy, dist, junto, tramos, metros, valido, cambios, dia };
})(typeof window === 'undefined' ? module.exports : window);
