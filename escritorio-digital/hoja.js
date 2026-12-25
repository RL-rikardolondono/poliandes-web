// Hoja de cálculo propia: lee y calcula fórmulas en español sin ejecutar código (nunca eval ni Function).
// La usan el servidor, para calificar, y la página, para «La hoja». Los dos archivos deben ser iguales.
(function (g, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else g.HOJA = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const MAX = 200, HONDO = 40, CELDAS = 1500, PASOS = 20000;
  class Falla { constructor(c, m) { this.err = c; this.m = m || ''; } }
  const E = { SIN: ['#¡ERROR!', 'La fórmula está mal escrita. Revise paréntesis, comas y signos.'], NOM: ['#¿NOMBRE?', 'Ese nombre de función no existe. Revise cómo lo escribió.'], VAL: ['#¡VALOR!', 'Hay texto donde debe ir un número.'], DIV: ['#¡DIV/0!', 'Está dividiendo por cero o por una celda vacía.'], REF: ['#¡REF!', 'Esa celda no existe en la hoja.'], CIC: ['#¡CICLO!', 'La fórmula se usa a sí misma. Cambie la celda.'] };
  const fa = k => new Falla(...E[k]), malo = v => v instanceof Falla;
  const sinT = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

  /* ---------- números como se escriben en Colombia: 1.500 · 3,5 · 19 % · $ 4.000 ---------- */
  const nume = s => { const t = String(s).trim().replace(/^\$\s*/, '').replace(/\s/g, ''), m = /^(-?)(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(%?)$/.exec(t) || /^(-?)(\d+)\.(\d+)(%?)$/.exec(t); if (!m || t.length > 18) return null; const miles = /^\d{1,3}(\.\d{3})+$/.test(m[2]), n = +((miles ? m[2].replace(/\./g, '') : m[2]) + (m[3] ? '.' + m[3] : '')); return (m[1] ? -n : n) / (m[4] ? 100 : 1); };
  const dato = x => { if (x == null || x === '') return null; if (typeof x === 'number') return Number.isFinite(x) ? x : null; const s = String(x).trim(); if (s === '') return null; const n = nume(s); return n == null ? s : n; };

  /* ---------- 1. partir en piezas ---------- */
  function piezas(src) {
    const s = String(src).trim().replace(/[“”«»]/g, '"').replace(/×/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-'); if (s[0] !== '=' || s.length > MAX) throw fa('SIN'); const P = []; let i = 1, m; const toma = r => { r.lastIndex = i; m = r.exec(s); if (m) i = r.lastIndex; return m; };
    while (i < s.length) {
      if (toma(/\s+/y)) continue;
      if (toma(/"([^"]*)"/y)) P.push({ t: 'txt', v: m[1] });
      else if (toma(/\$?([A-Za-z]):\$?([A-Za-z])(?![\w.(])/y)) P.push({ t: 'ref', c: m[1].toUpperCase().charCodeAt(0) - 65, f: 1 }, { t: ':' }, { t: 'ref', c: m[2].toUpperCase().charCodeAt(0) - 65, f: 99 });
      else if (toma(/(\$?)([A-Za-z])(\$?)([1-9]\d?)(?![\w.(])/y)) P.push({ t: 'ref', c: m[2].toUpperCase().charCodeAt(0) - 65, f: +m[4], ac: !!m[1], af: !!m[3] });
      else if (toma(/[A-Za-zÁÉÍÓÚÑáéíóúñ][A-Za-zÁÉÍÓÚÑáéíóúñ.]*\d*/y)) P.push({ t: 'nom', v: sinT(m[0]) });
      else if (toma(/\d{1,3}(?:\.\d{3})+(?![\d])(?:,\d+)?|\d+(?:[.,]\d+)?/y)) { const n = nume(m[0]); if (n == null) throw fa('SIN'); P.push({ t: 'num', v: n }); }
      else if (toma(/<>|<=|>=|[-+*/^&=<>()%:;,]/y)) P.push({ t: m[0] === ',' ? ';' : m[0] });
      else throw fa('SIN');
      if (P.length > 120) throw fa('SIN');
    }
    if (!P.length) throw fa('SIN'); return P;
  }
  /* ---------- 2. armar el árbol, con la prioridad de siempre: ^ · signo · % · * / · + - · & · comparar ---------- */
  function arbol(src) {
    const P = piezas(src); let i = 0, h = 0; const ve = t => P[i]?.t === t, pide = t => { if (!ve(t)) throw fa('SIN'); return P[i++]; };
    const bin = (sig, ops) => () => { let a = sig(); while (P[i] && ops.includes(P[i].t)) { const o = P[i++].t; a = { t: 'op', o, a, b: sig() }; } return a; };
    const base = () => { const p = P[i++]; if (!p) throw fa('SIN'); if (p.t === 'num' || p.t === 'txt') return { t: 'val', v: p.v };
      if (p.t === 'ref') { if (ve(':')) { i++; return { t: 'ran', a: p, b: pide('ref') }; } return p; }
      if (p.t === '(') { const e = todo(); pide(')'); return e; }
      if (p.t === 'nom') { if (!ve('(')) { if (p.v === 'VERDADERO') return { t: 'val', v: true }; if (p.v === 'FALSO') return { t: 'val', v: false }; throw fa('NOM'); } i++; const A = []; if (!ve(')')) { A.push(todo()); while (ve(';')) { i++; A.push(todo()); } } pide(')'); if (!Object.hasOwn(FN, p.v)) throw fa('NOM'); return { t: 'fun', n: p.v, A }; }
      throw fa('SIN'); };
    const pos = () => { let a = base(); while (ve('%')) { i++; a = { t: 'por', a }; } return a; };
    const signo = () => { if (ve('-') || ve('+')) { if (++h > HONDO) throw fa('SIN'); const o = P[i++].t, a = signo(); h--; return o === '-' ? { t: 'neg', a } : a; } return pos(); }, pot = bin(signo, ['^']);
    const comp = bin(bin(bin(bin(pot, ['*', '/']), ['+', '-']), ['&']), ['=', '<>', '<', '>', '<=', '>=']), todo = () => { if (++h > HONDO) throw fa('SIN'); const r = comp(); h--; return r; };
    const r = todo(); if (i < P.length) throw fa('SIN'); return r;
  }
  /* ---------- 3. calcular ---------- */
  const N = v => { if (v == null) return 0; if (typeof v === 'number') return v; if (typeof v === 'boolean') return +v; throw fa('VAL'); }, txt = v => v == null ? '' : v === true ? 'VERDADERO' : v === false ? 'FALSO' : typeof v === 'number' ? String(limpio(v)).replace('.', ',') : v;
  const limpio = n => Math.round(n * 1e9) / 1e9, id = (c, f) => String.fromCharCode(65 + c) + f;
  const cmp = (o, a, b) => { const num = typeof a === 'number' || a == null, nb = typeof b === 'number' || b == null; let r; if (num && nb) r = Math.sign(limpio(N(a) - N(b))); else if (a == null || b == null) r = txt(a) === txt(b) ? 0 : txt(a) < txt(b) ? -1 : 1; else if (num !== nb) r = num ? -1 : 1; else { const x = sinT(txt(a)), y = sinT(txt(b)); r = x === y ? 0 : x < y ? -1 : 1; } return o === '=' ? r === 0 : o === '<>' ? r !== 0 : o === '<' ? r < 0 : o === '>' ? r > 0 : o === '<=' ? r <= 0 : r >= 0; };
  const nums = L => { const r = []; for (const a of L) if (Array.isArray(a)) { for (const v of a) { if (malo(v)) throw v; if (typeof v === 'number') r.push(v); } } else r.push(N(a)); return r; };
  const crit = c => { const m = typeof c === 'string' && /^(<>|<=|>=|<|>|=)?(.*)$/s.exec(c.trim()), o = m && m[1] || '=', v = m ? dato(m[2]) : c; return x => o === '=' ? (x == null ? v == null : typeof x === typeof v && cmp('=', x, v)) : o === '<>' ? !(typeof x === typeof v && cmp('=', x, v)) : typeof x === typeof v && cmp(o, x, v); };
  const lista = v => { if (!Array.isArray(v)) throw fa('VAL'); return v; }, cuantos = (A, a, b) => { if (A.length < a || A.length > b) throw fa('SIN'); };
  const FN = {
    SUMA: A => nums(A).reduce((a, b) => a + b, 0), PROMEDIO: A => { const n = nums(A); if (!n.length) throw fa('DIV'); return n.reduce((a, b) => a + b, 0) / n.length; },
    MAX: A => Math.max(...nums(A), ...(nums(A).length ? [] : [0])), MIN: A => Math.min(...nums(A), ...(nums(A).length ? [] : [0])),
    CONTAR: A => A.flat().filter(v => typeof v === 'number').length, CONTARA: A => A.flat().filter(v => v != null).length,
    'CONTAR.SI': A => { cuantos(A, 2, 2); const f = crit(A[1]); return lista(A[0]).filter(f).length; },
    'SUMAR.SI': A => { cuantos(A, 2, 3); const f = crit(A[1]), c = lista(A[0]), s = A[2] == null ? c : lista(A[2]); if (s.length !== c.length) throw fa('VAL'); let t = 0; c.forEach((v, i) => { if (f(v)) { if (malo(s[i])) throw s[i]; if (typeof s[i] === 'number') t += s[i]; } }); return t; },
    REDONDEAR: A => { cuantos(A, 1, 2); const d = Math.max(-6, Math.min(6, Math.trunc(N(A[1])))), k = 10 ** d, v = N(A[0]); return Math.sign(v) * Math.round(limpio(Math.abs(v) * k)) / k; },
    Y: A => A.flat().every(v => !!N(v)), O: A => A.flat().some(v => !!N(v)), SI: null
  };
  function nuevo(C) { return { C, memo: new Map(), en: new Set(), p: 0 }; }
  function celda(X, k) { if (X.memo.has(k)) return X.memo.get(k); if (X.en.has(k)) return fa('CIC'); const raw = Object.hasOwn(X.C, k) ? X.C[k] : null; let v; if (typeof raw === 'string' && raw.trim()[0] === '=') { X.en.add(k); v = X.en.size > HONDO * 3 ? fa('CIC') : corre(X, raw); X.en.delete(k); } else v = dato(raw); X.memo.set(k, v); return v; }
  function va(X, n) {
    if (++X.p > PASOS) throw fa('SIN');
    switch (n.t) {
      case 'val': return n.v;
      case 'ref': { const v = celda(X, id(n.c, n.f)); if (malo(v)) throw v; return v; }
      case 'ran': { const c0 = Math.min(n.a.c, n.b.c), c1 = Math.max(n.a.c, n.b.c), f0 = Math.min(n.a.f, n.b.f), f1 = Math.max(n.a.f, n.b.f), r = []; if ((c1 - c0 + 1) * (f1 - f0 + 1) > CELDAS) throw fa('REF'); for (let f = f0; f <= f1; f++) for (let c = c0; c <= c1; c++) { if (++X.p > PASOS) throw fa('SIN'); r.push(celda(X, id(c, f))); } return r; }
      case 'por': return N(uno(va(X, n.a))) / 100; case 'neg': return -N(uno(va(X, n.a)));
      case 'op': { const a = uno(va(X, n.a)), b = uno(va(X, n.b)); switch (n.o) { case '+': return N(a) + N(b); case '-': return N(a) - N(b); case '*': return N(a) * N(b); case '/': if (!N(b)) { N(a); throw fa('DIV'); } return N(a) / N(b); case '^': { const v = N(a) ** N(b); if (!Number.isFinite(v)) throw fa('VAL'); return v; } case '&': { const v = txt(a) + txt(b); if (v.length > 500) throw fa('VAL'); return v; } default: return cmp(n.o, a, b); } }
      case 'fun': if (n.n === 'SI') { cuantos(n.A, 2, 3); const c = N(uno(va(X, n.A[0]))); return c ? uno(va(X, n.A[1])) : n.A[2] ? uno(va(X, n.A[2])) : false; } if (!n.A.length) throw fa('SIN'); { const v = FN[n.n](n.A.map(a => va(X, a))); return v; }
    }
    throw fa('SIN');
  }
  const uno = v => { if (Array.isArray(v)) { if (v.length !== 1) throw fa('VAL'); v = v[0]; } if (malo(v)) throw v; return v; };
  function corre(X, f) { try { const v = uno(va(X, arbol(f))); if (typeof v === 'number') return Number.isFinite(v) ? limpio(v) : fa('VAL'); return v == null ? 0 : v; } catch (e) { return malo(e) ? e : fa('SIN'); } }
  const evalua = (f, C, en) => { const X = nuevo(C); if (en) X.en.add(en); return corre(X, f); };
  const calcula = C => { const X = nuevo(C), r = {}; for (const k of Object.keys(C)) r[k] = celda(X, k); return r; };
  /* ---------- copiar una fórmula: lo que no lleva $ se corre ---------- */
  function copia(f, df, dc = 0) { const s = String(f); if (s.trim()[0] !== '=') return s; let mal = 0; const r = s.replace(/"[^"]*"|(?<![\w.])(\$?)([A-Za-z])(\$?)([1-9]\d?)(?![\w.(])/g, (m, a, c, b, n) => { if (c == null) return m; const C = c.toUpperCase().charCodeAt(0) - 65 + (a ? 0 : dc), F = +n + (b ? 0 : df); if (C < 0 || C > 25 || F < 1 || F > 99) { mal = 1; return m; } return a + String.fromCharCode(65 + C) + b + F; }); return mal ? '=#¡REF!' : r; }
  /* ---------- ¿dos fórmulas hacen lo mismo? Se prueban con estos datos y con otros ---------- */
  const igual = (a, b) => malo(a) || malo(b) ? false : typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)) : typeof a === typeof b && (typeof a === 'string' ? sinT(a.trim()) === sinT(b.trim()) : a === b);
  function variantes(C) { // cambia los datos de cada columna, sin tocar los títulos de la fila 1 ni las fórmulas
    const R = [C], col = {}; for (const k of Object.keys(C)) { if (k.slice(1) === '1' && typeof dato(C[k]) !== 'number') continue; const v = C[k]; if (typeof v === 'string' && v.trim()[0] === '=') continue; const t = typeof dato(v); if (t === 'number' || t === 'string') (col[k[0] + t] ||= []).push(k); }
    for (let q = 1; q < 5; q++) { const D = { ...C }; for (const g of Object.keys(col)) { const K = col[g]; K.forEach((k, i) => { const o = C[K[(i + q) % K.length]], n = dato(o); D[k] = typeof n === 'number' ? q === 2 ? n * 2 + i + 1 : q === 4 ? limpio(n / 2 + i) : K.length === 1 ? n * (q + 1) + 1 : n : q === 2 ? C[K[i % 2 ? 0 : (i * 3 + 1) % K.length]] : q === 4 ? C[K[i < K.length / 2 ? K.length - 1 : i]] : o; }); } R.push(D); } return R;
  }
  function equivale(f, modelo, C, o = {}) { // o.en: celda donde se escribe; o.copias: filas hacia abajo; o.mas: datos de prueba adicionales
    if (typeof f !== 'string' || f.trim()[0] !== '=' || f.length > MAX) return false; const V = [...variantes(C), ...(o.mas || []).map(x => ({ ...C, ...x }))];
    for (let j = 0; j <= (o.copias || 0); j++) { const a = copia(f, j), b = copia(modelo, j), en = o.en && o.en[0] + (+o.en.slice(1) + j); for (const D of V) if (!igual(evalua(a, D, en), evalua(b, D, en))) return false; } return true;
  }
  const muestra = v => malo(v) ? v.err : v == null ? '' : typeof v === 'boolean' ? (v ? 'VERDADERO' : 'FALSO') : typeof v === 'number' ? v.toLocaleString('es-CO', { maximumFractionDigits: 2 }) : String(v);
  const ve = (raw, v) => typeof raw === 'string' && /^\s*\d+([.,]\d+)?\s*%\s*$/.test(raw) ? raw.replace(/\s/g, '').replace('%', '\u00a0%') : muestra(v); // un porcentaje escrito se ve como porcentaje
  return { ve, evalua, calcula, copia, equivale, variantes, muestra, dato, nume, malo, igual, FUNCIONES: Object.keys(FN) };
});
