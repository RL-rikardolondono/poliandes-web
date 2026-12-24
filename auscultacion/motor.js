// Motor acústico de Auscultación Veterinaria: genera en el navegador los ruidos de cada caso a partir de patrones fisiológicos.
(function () {
const SR = 16000;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function biquad(x, type, f, Q) {
  const w = 2 * Math.PI * f / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * Q); let b0, b1, b2, a0, a1, a2;
  if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
  else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
  else { b0 = al; b1 = 0; b2 = -al; }
  a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}
function ruido(n, r) { const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = r() * 2 - 1; return x; }
function rms(x) { let s = 0; for (let i = 0; i < x.length; i += 7) s += x[i] * x[i]; return Math.sqrt(s / (x.length / 7)) || 1; }
function norm(x, v) { let k = v / rms(x), m = 0; for (let i = 0; i < x.length; i++) { x[i] *= k; const a = Math.abs(x[i]); if (a > m) m = a; } if (m > 0.85) { k = 0.85 / m; for (let i = 0; i < x.length; i++) x[i] *= k; } return x; }
// tono amortiguado (ruidos cardiacos, crepitantes, burbujas, ping)
function tono(b, t0, f, amp, tau, ataque, glis, fase) {
  const N = b.length, i0 = Math.floor(t0 * SR), len = Math.min(Math.floor(tau * 7 * SR), 4 * SR); ataque = ataque || 0.002; glis = glis || 0;
  let ph = fase || 0;
  for (let k = 0; k < len; k++) { const t = k / SR, i = (i0 + k) % N; if (i0 + k < 0) continue;
    ph += 2 * Math.PI * (f * (1 + glis * t)) / SR;
    b[i] += amp * Math.exp(-t / tau) * (1 - Math.exp(-t / ataque)) * Math.sin(ph); }
}
// ráfaga de ruido filtrado con envolvente
function rafaga(b, t0, dur, amp, f, Q, r, forma) {
  const N = b.length, n = Math.floor(dur * SR); if (n < 4) return; let x = biquad(ruido(n + 200, r), 'bp', f, Q); x = x.subarray(200);
  const k0 = 1 / (rms(x) || 1), i0 = Math.floor(t0 * SR);
  for (let k = 0; k < n; k++) { const u = k / n; let e;
    if (forma === 'dec') e = Math.exp(-u * 4); else if (forma === 'cre') e = Math.sin(Math.PI * u) ** 2; else e = Math.sin(Math.PI * u);
    b[(i0 + k + N * 4) % N] += amp * k0 * x[k] * e; }
}
function smooth(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

// ---------- línea de tiempo: respiración y latidos ----------
function lineaTiempo(caso, esp, r) {
  const fr = caso.resp.fr, Tr = 60 / fr; let L = Math.max(1, Math.round(30 / Tr)) * Tr; if (L < 24) L += Tr * Math.ceil((24 - L) / Tr);
  const insp = 0.4;
  const fase = t => ((t % Tr) + Tr) % Tr / Tr; // 0..1
  const inspiracion = t => { const u = fase(t); return u < insp ? Math.sin(Math.PI * u / insp) : 0; };
  const latidos = []; const RR0 = 60 / caso.fc; let t = 0.25, n = 0, cuenta = 0;
  const tipo = caso.ritmo;
  while (t < L - 0.05) {
    let RR = RR0, lat = { t, s1: 1, s2: 1, s4: 1, ok: true };
    if (tipo === 'arritmia') RR = RR0 * (1 - 0.22 * inspiracion(t) + 0.12);
    if (tipo === 'fa') { RR = RR0 * (0.55 + r() * 0.95); lat.s1 = 0.55 + r() * 0.7; lat.s2 = 0.6 + r() * 0.5; lat.s4 = 0; }
    if (tipo === 'bav2') { cuenta++; if (cuenta % (4 + Math.floor(r() * 3)) === 0) { lat.ok = false; RR = RR0 * 1.05; } }
    if (tipo === 'vpc') { cuenta++; if (cuenta % (5 + Math.floor(r() * 5)) === 0) { lat.vpc = true; } }
    if (tipo === 'bav3') { lat.s1 = 0.45 + r() * 1.0; lat.s4 = 0; }
    latidos.push(lat);
    if (lat.vpc) { // el prematuro llega antes; luego pausa compensadora
      lat.t = t - RR0 * 0.38; lat.s1 = 1.5; lat.s2 = 0.35; lat.s4 = 0; RR = RR0 * 1.38;
    }
    t += RR; n++;
  }
  // ondas auriculares independientes en bloqueo de tercer grado
  const aur = [];
  if (tipo === 'bav3') { const PP = 60 / (caso.fc * 2.6); for (let x = 0.1; x < L; x += PP * (0.95 + r() * 0.1)) aur.push(x); }
  return { L, Tr, insp, fase, inspiracion, latidos, aur };
}

function sistole(RR) { return Math.min(0.5, Math.max(0.12, 0.3 * Math.sqrt(RR))); }

// ---------- generación de pistas ----------
function generar(caso, esp, semilla) {
  const r = rng(semilla || 7), pf = esp.pf, TL = lineaTiempo(caso, esp, r), N = Math.floor(TL.L * SR), pistas = {}, RR0 = 60 / caso.fc;
  const lat = TL.latidos.filter(l => l.t >= 0 && l.t < TL.L);
  const c = caso.c || {};
  const s4b = c.s4 != null ? c.s4 : 0, s3b = c.s3 != null ? c.s3 : 0;
  // corazón
  const H = new Float32Array(N);
  const S1 = (t, a) => { tono(H, t, 48 * pf, a, 0.03); tono(H, t + 0.004, 72 * pf, a * 0.8, 0.022); tono(H, t + 0.02, 58 * pf, a * 0.6, 0.026); rafaga(H, t - 0.005, 0.07, a * 0.45, 150 * pf, 0.9, r, 'dec'); };
  const S2 = (t, a) => { tono(H, t, 70 * pf, a * 0.8, 0.017); tono(H, t + 0.002, 115 * pf, a * 0.55, 0.012); rafaga(H, t - 0.003, 0.045, a * 0.4, 230 * pf, 1, r, 'dec'); };
  const S3 = (t, a) => { tono(H, t, 32 * pf, a, 0.035, 0.008); rafaga(H, t, 0.05, a * 0.25, 90 * pf, 1, r, 'sen'); };
  const S4 = (t, a) => { tono(H, t, 30 * pf, a, 0.03, 0.008); rafaga(H, t, 0.045, a * 0.25, 85 * pf, 1, r, 'sen'); };
  const envSoplo = {}; (c.soplos || []).forEach((s, i) => envSoplo[i] = new Float32Array(N));
  const PER = c.pericardio ? new Float32Array(N) : null;
  lat.forEach((l, i) => {
    const sig = lat[i + 1] ? lat[i + 1].t : l.t + RR0; const RR = sig - l.t, sis = sistole(Math.min(RR, RR0 * 1.2));
    if (!l.ok) { if (s4b) S4(l.t - 0.09 * Math.sqrt(RR0), s4b * 1.1); return; }
    if (s4b && l.s4) S4(l.t - 0.09 * Math.sqrt(RR0), s4b * 0.9);
    S1(l.t, 1 * l.s1); S2(l.t + sis, 0.8 * l.s2);
    if (s3b && RR > sis + 0.15) S3(l.t + sis + 0.13 * Math.sqrt(RR0), s3b * 0.9);
    (c.soplos || []).forEach((s, k) => { const e = envSoplo[k], i0 = Math.floor((l.t + 0.05) * SR), i1 = Math.floor((l.t + sis) * SR), i2 = Math.floor((l.t + RR) * SR);
      const ss = l.vpc ? 0.5 : 1;
      if (s.t === 'sis') for (let j = i0; j < i1 - 80; j++) e[j % N] = Math.max(e[j % N], ss * smooth(i0, i0 + 120, j));
      if (s.t === 'eye') for (let j = i0; j < i1 - 200; j++) { const u = (j - i0) / (i1 - 200 - i0); e[j % N] = Math.max(e[j % N], ss * Math.sin(Math.PI * Math.min(1, u)) ** 1.5); }
      if (s.t === 'dia') { const i3 = i1 + 40, d = (i2 - i3) * 0.7; for (let j = i3; j < i3 + d; j++) e[j % N] = Math.max(e[j % N], Math.exp(-(j - i3) / d * 2.2)); }
      if (s.t === 'cont') { const pk = i1; for (let j = i0 - 200; j < i2 + 40; j++) { const v = j < pk ? 0.35 + 0.65 * (j - i0) / (pk - i0) : Math.exp(-(j - pk) / ((i2 - pk) * 0.9)) * 0.95 + 0.25; e[(j + N) % N] = Math.max(e[(j + N) % N], Math.min(1, Math.max(0, v))); } }
    });
    if (PER) { rafaga(PER, l.t + 0.01, 0.14, 0.7, 320, 1.4, r, 'sen'); for (let b = 0; b < 7; b++) tono(PER, l.t + 0.02 + r() * 0.16, 250 + r() * 400, 0.25, 0.012, 0.003, -0.8);
      rafaga(PER, l.t + sis + 0.02, 0.12, 0.5, 300, 1.2, r, 'sen');
      [l.t - 0.08, l.t + sis * 0.4, l.t + sis + 0.12].forEach(x => { for (let q = 0; q < 6; q++) rafaga(PER, x + q * 0.012, 0.009, 0.5, 700, 1.5, r, 'dec'); }); }
  });
  TL.aur.forEach(t => S4(t, 0.5));
  pistas.corazon = norm(H, 0.16);
  (c.soplos || []).forEach((s, k) => {
    const f0 = s.t === 'dia' ? 380 : s.t === 'eye' ? 320 : s.t === 'cont' ? 260 : 250;
    let x = biquad(biquad(ruido(N, r), 'bp', f0 * (pf < 1 ? 0.85 : 1), 0.7), 'hp', 90, 0.7);
    x = norm(x, 1); const e = envSoplo[k];
    if (s.mus) { let ph = 0; for (let j = 0; j < N; j++) { ph += 2 * Math.PI * (300 + 12 * Math.sin(j / SR * 31)) / SR; x[j] = 0.45 * x[j] + 1.3 * Math.sin(ph) + 0.4 * Math.sin(2 * ph); } }
    if (s.t === 'cont') { for (let j = 0; j < N; j++) x[j] *= 0.8 + 0.4 * Math.abs(Math.sin(j / SR * 2 * Math.PI * 45)); }
    for (let j = 0; j < N; j++) x[j] *= e[j];
    pistas['soplo' + k] = norm(x, 0.025 + 0.03 * s.g);
  });
  if (PER) pistas.pericardio = norm(PER, 0.09);
  // respiración
  const R = caso.resp, fase = TL.fase, ins = TL.insp, base = R.base || 1;
  const envR = new Float32Array(N), envT = new Float32Array(N);
  for (let j = 0; j < N; j++) { const u = fase(j / SR); let v, w;
    if (u < ins) { v = Math.sin(Math.PI * 0.5 * Math.min(1, u / ins * 1.6)) * (u > ins * 0.85 ? (1 - (u - ins * 0.85) / (ins * 0.15)) * 0.6 + 0.4 : 1); w = Math.sin(Math.PI * u / ins) ** 0.6; }
    else { const q = (u - ins) / (1 - ins); v = 0.3 * Math.sin(Math.PI * Math.min(1, q * 2.4)) * (q < 0.42 ? 1 : 0); w = 0.85 * Math.sin(Math.PI * Math.min(1, q * 1.6)) ** 0.6 * (q < 0.62 ? 1 : 0); }
    envR[j] = v; envT[j] = w; }
  let ves = biquad(biquad(ruido(N, r), 'bp', 230, 0.6), 'lp', 520, 0.7); for (let j = 0; j < N; j++) ves[j] *= envR[j];
  pistas.pulmon = norm(ves, 0.05 * base * (esp.pf < 0.9 ? 0.75 : 1));
  let tra = biquad(biquad(ruido(N, r), 'bp', 650, 0.55), 'hp', 180, 0.7); for (let j = 0; j < N; j++) tra[j] *= envT[j];
  pistas.traquea = norm(tra, 0.07 * Math.max(1, base * 0.8));
  const respiraciones = []; for (let t = 0; t < TL.L - 0.01; t += TL.Tr) respiraciones.push(t);
  if (R.crep) { const C = new Float32Array(N), fino = R.crep.t === 'f', nn = R.crep.n || (fino ? 10 : 8);
    respiraciones.forEach(t0 => { const Ti = TL.Tr * ins, Te = TL.Tr - Ti;
      for (let k = 0; k < nn; k++) { if (fino) { const t = t0 + Ti * (0.45 + 0.5 * r()); tono(C, t, 650 + r() * 350, 0.6 + r() * 0.5, 0.0016, 0.0004, 0, Math.PI * r()); }
        else { const t = r() < 0.7 ? t0 + Ti * (0.05 + 0.5 * r()) : t0 + Ti + Te * 0.4 * r(); tono(C, t, 230 + r() * 160, 0.6 + r() * 0.6, 0.006, 0.0008, -0.5); tono(C, t + 0.002, 480, 0.25, 0.003, 0.0005); } } });
    pistas.crep = norm(C, fino ? 0.05 : 0.065); }
  if (R.sib) { const W = new Float32Array(N), nI = R.sib.n || 1;
    respiraciones.forEach(t0 => { const Ti = TL.Tr * ins, Te = TL.Tr - Ti, d = Te * (0.55 + 0.2 * r()), f = 320 + r() * 260;
      [f, f * 1.38].slice(0, nI > 0.8 ? 2 : 1).forEach((ff, q) => { const i0 = Math.floor((t0 + Ti + Te * 0.05) * SR), n = Math.floor(d * SR); let ph = 0;
        for (let k = 0; k < n; k++) { const u = k / n; ph += 2 * Math.PI * ff * (1 - 0.12 * u) / SR; W[(i0 + k) % N] += (q ? 0.6 : 1) * Math.sin(Math.PI * u) ** 0.7 * (Math.sin(ph) + 0.35 * Math.sin(2 * ph)); } }); });
    pistas.sib = norm(W, 0.05 * (R.sib.n || 1)); }
  if (R.est) { const E = new Float32Array(N);
    respiraciones.forEach(t0 => { const Ti = TL.Tr * ins, i0 = Math.floor((t0 + Ti * 0.08) * SR), n = Math.floor(Ti * 0.85 * SR); let ph = 0;
      for (let k = 0; k < n; k++) { const u = k / n; ph += 2 * Math.PI * (720 + 60 * Math.sin(u * 9)) / SR; E[(i0 + k) % N] += Math.sin(Math.PI * u) ** 0.5 * (Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.3 * Math.sin(3 * ph)); }
      rafaga(E, t0 + Ti * 0.05, Ti * 0.9, 1.2, 1100, 1.2, r, 'sen'); });
    pistas.estridor = norm(E, 0.07 * R.est); }
  if (R.roce) { const P = new Float32Array(N);
    respiraciones.forEach(t0 => { const Ti = TL.Tr * ins; [[t0 + Ti * 0.55, Ti * 0.45], [t0 + Ti, TL.Tr * 0.25]].forEach(([a, d]) => { for (let x = a; x < a + d; x += 0.018 + r() * 0.02) rafaga(P, x, 0.012, 0.6 + r() * 0.6, 420, 1.2, r, 'dec'); }); });
    pistas.roce = norm(P, 0.06); }
  // ronroneo
  if (caso.purr) { const P = new Float32Array(N);
    for (let t = 0; t < TL.L; t += 1 / (25 + 2 * TL.inspiracion(t))) { rafaga(P, t, 0.018, 1, 120, 0.8, r, 'dec'); tono(P, t, 60, 0.5, 0.01, 0.002); }
    pistas.purr = norm(P, 0.17); }
  // abdomen
  const A = caso.abd || {}, regiones = esp.abd;
  const burbujeo = (b, t0, d, amp, liquido) => { const n = Math.floor(d * (liquido ? 70 : 28)); for (let k = 0; k < n; k++) { const t = t0 + d * r(), u = (t - t0) / d; tono(b, t, (liquido ? 160 : 220) + r() * (liquido ? 500 : 650), amp * Math.sin(Math.PI * u) * (0.4 + r() * 0.8), 0.008 + r() * 0.03, 0.002, (r() - 0.5) * 3); } rafaga(b, t0, d, amp * 0.35, 260, 0.7, r, 'sen'); };
  regiones.forEach((reg, ri) => {
    const B = new Float32Array(N); const m = A.m || 'normal';
    const porMin = { normal: 5, aumentada: 18, disminuida: 1.4, ausente: 0, arena: 4 }[m];
    let ev = Math.round(porMin * TL.L / 60 * (0.8 + r() * 0.4)); if (m === 'normal' && ev < 1) ev = 1; if (m === 'disminuida' && ev < 1 && r() < 0.6) ev = 1;
    const esRumen = reg.id === 'rumen' || reg.id === 'rumenV';
    if (esp.nombre === 'Bovino' && esRumen) ev = 0;
    for (let k = 0; k < ev; k++) { const d = m === 'aumentada' ? 1.2 + r() * 2.5 : 0.4 + r() * 1.4; burbujeo(B, r() * TL.L, d, m === 'disminuida' ? 0.4 : 1, m === 'aumentada'); }
    if (m === 'arena' && (reg.id === 'abdIv' || reg.id === 'abdDv')) { for (let t = 1 + r() * 4; t < TL.L; t += 7 + r() * 6) rafaga(B, t, 3 + r() * 2, 2.2, 2200, 0.6, r, 'sen'); }
    if (A.flush && reg.id === 'abdDd' && m !== 'ausente') { for (let t = 3 + r() * 6; t < TL.L; t += 40 + r() * 30) { rafaga(B, t, 3.5, 3.2, 180, 0.6, r, 'cre'); burbujeo(B, t + 0.5, 2.8, 1.6, true); } }
    if (esRumen && A.rumen) { const n = Math.max(1, Math.round(A.rumen * TL.L / 60)); for (let k = 0; k < n; k++) { const t = (k + 0.2 + r() * 0.5) * TL.L / n, d = 7 + r() * 4, amp = Math.min(1.4, 0.4 + A.rumen * 0.45);
        rafaga(B, t, d, 2.6 * amp, 110, 0.5, r, 'cre'); for (let q = 0; q < d * 25; q++) { const x = t + d * r(), u = (x - t) / d; tono(B, x, 300 + r() * 600, 0.5 * amp * Math.sin(Math.PI * u) ** 2, 0.004 + r() * 0.01, 0.001); } } }
    pistas[reg.id] = norm(B, 0.06 * (m === 'ausente' && !(esRumen && A.rumen) ? 0.05 : 1));
  });
  return { pistas, TL, N, L: TL.L };
}

function golpe(ping, r) { // percusión: golpe sordo o ping metálico
  const n = Math.floor(0.9 * SR), b = new Float32Array(n);
  rafaga(b, 0, 0.05, 1.2, 160, 0.7, r, 'dec'); tono(b, 0, 90, 0.8, 0.03, 0.001);
  if (ping) { const f = 850 + r() * 550; tono(b, 0.004, f, 1.4, 0.16, 0.001); tono(b, 0.004, f * 2.07, 0.5, 0.09, 0.001); tono(b, 0.004, f * 2.9, 0.25, 0.05, 0.001); }
  return b;
}
window.MOTOR = { SR, generar, golpe, rng };
})();
