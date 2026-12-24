/* Constitución de Empresa · Simulador Profesional de Derecho Comercial (SkyNet Genesis). Las soluciones y la nota las da el servidor. */
(() => {
'use strict';
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/(\d) %/g, '$1\u00a0%').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const P = n => n === '' || n == null ? '' : (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('es-CO'), M = n => n ? Math.round(n).toLocaleString('es-CO') : '';
const I = { trabajo: '<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/>', equipo: '<path d="M5 10v10h14V10M3.500 9.500L6 4h12l2.500 5.500M10 20v-5h4v5"/>', practica: '<path d="M4 8h12l-3-3M20 16H8l3 3"/>', examen: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', guia: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>', ok: '<path d="m5 13 4 4L19 7"/>', can: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', oir: '<path d="M4 9.5v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', lista: '<path d="M4 6h16M4 12h16M4 18h10"/>' };
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const NAV = [['trabajo', 'Trabajo'], ['equipo', 'La empresa'], ['practica', 'Práctica'], ['examen', 'Examen'], ['guia', 'Guía']];
let st = null, vista = 'trabajo', act = null, abierta = null, lib = null, ex = null, reloj = null, ocupado = false;
const mem = { get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const api = (m, p, b) => window.__ev(m, p, b), doc = id => st.docs.find(d => d.id === id), nom = c => (st.cat.get(String(c)) || {}).n || '';
const arriba = () => { scrollTo(0, 0); $('m').scrollTop = 0; }, hecho = id => !!doc(id)?.resuelto;

/* ---------- las salas en 3D (3d/escenas.js). Si el equipo no puede con ella, todo funciona en páginas ---------- */
let F3 = null, mini = false; const D3 = () => !!F3 && document.body.classList.contains('con3');
const hechos = () => new Set(st.docs.filter(d => d.resuelto).map(d => d.id)), antesDe = id => new Set(st.indice.slice(0, st.indice.findIndex(d => d.id === id)).map(d => d.id));
let FT = null; const enfoca = t => { FT = t; if (F3 && D3()) F3.foco(t); };
let sale = null; // lo que se oye al abrir el ejercicio
function hojaVe(v) { if (!v) calla(); if (!F3) return; if (v) setTimeout(() => sale?.(), 250); if (v && FT && $('m').querySelector('.fo')) setTimeout(() => enfoca(FT), 60); document.body.classList.toggle('sinh', !v); if (!v) document.body.classList.remove('alto'); hud(); margen(); }
function margen() { if (!F3) return; const h = document.body.classList.contains('sinh') || !D3(), a = innerWidth > 980, m = $('m'); F3.margen(h || !a ? 0 : -m.offsetWidth / 2, h || a ? 0 : -Math.min(m.offsetHeight, innerHeight * .62) / 2); }
function escena(v) { const b = document.body; if (!F3) return; b.classList.toggle('con3', v); F3.pausa(!v); if (!v) b.classList.remove('sinh', 'alto'); $('hud').hidden = !v; if (v) { hud(); margen(); } }
function hud(t, s2) { const h = $('hud'); if (!F3) return; if (t != null) { $('ht').textContent = t; $('hs').textContent = s2 || ''; } const o = document.body.classList.contains('sinh'); $('hv').textContent = innerWidth < 600 ? o ? 'Abrir' : 'Salas' : o ? 'Abrir ejercicio' : 'Ver las salas'; $('hv').setAttribute('aria-label', o ? 'Abrir ejercicio' : 'Ver las salas'); $('hv').hidden = !!h.dataset.anim; $('ha').hidden = !h.dataset.anim; $('hm').innerHTML = `<svg class="ic" viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>${F3.mudo ? '<path d="m16 9.5 5 5m0-5-5 5"/>' : '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'}</svg>`; $('hm').setAttribute('aria-label', F3.mudo ? 'Activar sonido' : 'Quitar sonido'); }
const anima = b => { $('hud').dataset.anim = b ? 1 : ''; hud(); };
$('hl').onclick = () => { if (!st) return; if (vista !== 'trabajo') return; $('lat').classList.toggle('ab'); $('lat').scrollTop = 0; };
$('hv').onclick = () => { const o = document.body.classList.contains('sinh'); if (o && F3.abrir && document.querySelector('.et3.to')) return F3.abrir(); hojaVe(o); };
$('ha').onclick = () => F3.salta(); $('hm').onclick = () => { F3.sonido(); hud(); };
addEventListener('resize', () => { if (F3) { F3.mide(); margen(); } }); new ResizeObserver(() => margen()).observe($('m'));
$('m').addEventListener('focusin', e => { if (D3() && innerWidth <= 980 && /^(INPUT|SELECT)$/.test(e.target.tagName)) document.body.classList.add('alto'); });
$('alt').onclick = () => document.body.classList.toggle('alto');

/* ---------- arranque ---------- */
window.__inicia = async () => {
  $('m').innerHTML = '<div class="abre"><b>Abriendo el café</b><i></i></div>';
  const con = (() => { try { const c = document.createElement('canvas').getContext('webgl2'); c?.getExtension('WEBGL_lose_context')?.loseContext(); return !!c; } catch (e) { return false; } })();
  if (con && !F3 && !mem.get('ce-sin3d')) { const ok = await Promise.race([window.F3?.listo || new Promise(r => { const t0 = Date.now(), t = setInterval(() => { if (window.F3) { clearInterval(t); window.F3.listo.then(r); } else if (Date.now() - t0 > 20000) { clearInterval(t); r(false); } }, 80); }), new Promise(r => setTimeout(() => r(false), 40000))]); if (ok) { F3 = window.F3; document.body.classList.add('tres'); } }
  if (mem.get('ce-sin3d')) F3 = null;
  try {
    const demo = !!window.__demo, r = await api('GET', demo ? '/demo' : '/estado');
    st = { ...r, demo, cat: new Map(r.catalogo.map(c => [c.c, c])) };
    if (demo) st.siguiente = r.docs[0].id;
    act = st.siguiente || st.docs[st.docs.length - 1].id; abierta = doc(act).etapa; ir('trabajo');
    const e = mem.get('ce-examen'); if (!demo && e && e.fin > Date.now() && e.quien === window.__quien()) ex = e; else if (e && !demo) mem.set('ce-examen', null);
  } catch (e) { $('m').innerHTML = `<div class="vac"><p>${esc(e.message)}</p><button class="bt p" id="re">Reintentar</button></div>`; $('re').onclick = () => window.__inicia(); }
};
addEventListener('popstate', () => { if (st && vista !== 'trabajo' && !history.state?.ev) ir('trabajo'); });
function ir(v) { calla(); sale = null; if (v !== 'trabajo' && !history.state?.ev) history.pushState({ ev: 1 }, ''); else if (v === 'trabajo' && history.state?.ev) { vista = v; history.back(); } vista = v; clearInterval(reloj); $('lat').classList.remove('ab'); $('lat').style.display = v === 'trabajo' ? '' : 'none'; document.querySelector('.marco').style.gridTemplateColumns = v === 'trabajo' ? '' : 'minmax(0,1fr)'; navega(); escena(v === 'trabajo' || v === 'equipo' || v === 'practica' && !st.demo || v === 'examen' && !!ex?.docs && !ex.res); ({ trabajo, equipo, practica, examen, guia })[v](); arriba(); }
function navega() { $('nav').innerHTML = NAV.map(([k, t]) => `<button type="button" data-n="${k}" aria-current="${k === vista}">${ic(k)}<span>${t}</span></button>`).join(''); for (const b of $('nav').children) b.onclick = () => st && ir(b.dataset.n); }
navega();

/* ---------- lateral ---------- */
function lateral() {
  const n = st.docs.filter(d => d.resuelto).length, tot = st.indice.length;
  $('lat').innerHTML = `<button class="bt cer" id="cer">${ic('x')}Cerrar</button><div class="emp"><b>${esc(st.empresa.nombre)}</b><span>${esc(st.empresa.sector)}</span><div class="pg"><i style="width:${n / tot * 100}%"></i></div><span>${n} de ${tot} ejercicios${!st.demo && n ? ` · promedio ${st.promedio}` : ''}</span></div>` +
    st.etapas.map((e, i) => { const ds = st.indice.filter(d => d.etapa === e.id), h = ds.filter(d => hecho(d.id)).length, ls = h === ds.length, ab = abierta === e.id;
      return `<button class="et ${ls ? 'lista' : ds.some(d => d.id === st.siguiente) ? 'act' : ''}" data-e="${e.id}" aria-expanded="${ab}"><span class="n">${ls ? ic('ok') : i + 1}</span>${esc(e.n)}<em>${h}/${ds.length}</em></button>` + (ab ? `<ul class="dcs">${ds.map(d => { const hh = hecho(d.id), ab2 = hh || d.id === st.siguiente, cand = st.demo && !st.libres.includes(d.id); return `<li><button data-d="${d.id}" class="${ab2 ? 'h' : ''}" aria-current="${d.id === act}" ${!ab2 && !cand ? 'title="Se abre al terminar los anteriores"' : ''}>${esc(d.titulo)}${hh ? ic('ok') : !ab2 ? ic('can') : ''}</button></li>`; }).join('')}</ul>` : ''); }).join('') +
    (st.demo ? '' : '<p style="padding:14px 8px 0"><button class="lk" id="nue">Empezar otra empresa</button></p>');
  for (const b of $('lat').querySelectorAll('[data-e]')) b.onclick = () => { abierta = abierta === b.dataset.e ? null : b.dataset.e; lateral(); };
  for (const b of $('lat').querySelectorAll('[data-d]')) b.onclick = () => { const id = b.dataset.d; if (st.demo && !st.libres.includes(id)) return window.__comprar(); if (!hecho(id) && id !== st.siguiente) { const f = st.siguiente; return modal('Este ejercicio todavía está cerrado', `Los ejercicios se abren en orden, como en un curso. Primero termine «${st.indice.find(x => x.id === f).titulo}».`, 'Ir a ese ejercicio', async () => { act = f; abierta = doc(f).etapa; $('lat').classList.remove('ab'); trabajo(); arriba(); }); } act = id; $('lat').classList.remove('ab'); trabajo(); arriba(); };
  $('cer').onclick = () => $('lat').classList.remove('ab');
  if ($('nue')) $('nue').onclick = () => modal('Empezar otra empresa', 'Empieza otro café con otros aportes, fechas y casos, y se borra el avance del actual. Los resultados de sus exámenes se conservan.', 'Empezar otra', async () => { await api('POST', '/reiniciar', {}); mem.set('ce-borr', null); await window.__inicia(); });
}
function modal(t, p, si, f) { const d = document.createElement('div'); d.className = 'md'; d.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${esc(t)}"><h3>${esc(t)}</h3><p>${esc(p)}</p><div class="acc"><button class="bt p" data-s>${esc(si)}</button><button class="bt" data-n>Cancelar</button></div></div>`; document.body.append(d); const c = () => d.remove(); d.querySelector('[data-n]').onclick = c; d.onkeydown = e => { if (e.key === 'Escape') c(); }; d.querySelector('[data-n]').focus(); d.querySelector('[data-s]').onclick = async e => { e.target.disabled = true; try { await f(); c(); } catch (x) { e.target.disabled = false; d.querySelector('p').textContent = x.message; } }; }

/* ---------- documentos ---------- */
const tabla = (cols, filas, cl = '') => { const de = cols.map((c, i) => filas.some(f => typeof f[i] === 'number' || typeof f[i] === 'string' && NUM.test(f[i]))); return `<div class="rs"><table class="tb ${cl}"><thead><tr>${cols.map((c, i) => `<th class="${de[i] ? 'd' : ''}">${esc(c)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map((x, i) => `<td class="${de[i] ? 'd' : ''}">${typeof x === 'number' ? P(x) : esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; };
const apoyos = d => (d.apoyos || []).map(a => `<details class="ap" open><summary>${esc(a.t)}</summary>${tabla(a.cols, a.filas)}</details>`).join('');

/* ---------- valores en pesos ---------- */
const entero = s => String(s).replace(/,\d{0,2}$/, '').replace(/^\s*\$?\s*(\d+)\.\d{1,2}$/, (m, a) => a.length > 3 ? a : m), leeN = s => +entero(s).replace(/\D/g, '') || 0, cola = s => (/\d(,\d{0,2})$/.exec(s) || [])[1] || '';
/* ---------- fichas: clasificar uno por uno ---------- */
const deFichas = d => !!d.filas && d.filas.every(f => f.length === 2 && typeof f[0] === 'string' && f[1]?.o);
/* voces de las personas del café */
const lim = s => String(s).replace(/^\|/, '').replace('|', ' '), sepa = s => { const i = s.indexOf('|'); return i < 0 ? ['', s] : [s.slice(0, i), s.slice(i + 1)]; };
let son = null; const calla = () => { if (son) { const s = son; son = null; s.onended = s.onerror = null; s.pause(); } F3?.charla?.(false); };
function habla(v, solo) { calla(); if (!v || F3?.mudo && !solo) return; const a = son = new Audio(`voces/${v}.mp3?v=1`), fin = () => { if (son === a) { son = null; F3?.charla?.(false); const b = document.querySelector('.oir'); if (b) b.classList.remove('on'); } }; a.onended = a.onerror = fin; a.play().then(() => { if (son === a) { F3?.charla?.(true); document.querySelector('.oir')?.classList.add('on'); } }).catch(fin); }
const visible = () => !document.body.classList.contains('sinh');
function fichas(el, d, ini, cambio) {
  const V = { ...(ini || {}) }, K = d.filas.map(f => f[1].k), mal = new Set(); let oido = -1, i = K.findIndex(k => V[k] == null);
  const pinta = foco => { const q = i >= 0 && i < K.length ? d.filas[i] : null, n = K.filter(k => V[k] != null).length;
    el.innerHTML = `<div class="fi"><div class="pt" role="group" aria-label="Avance">${K.map((k, j) => `<button type="button" data-j="${j}" class="${V[k] != null ? 'h' : ''} ${mal.has(k) ? 'm' : ''}" aria-current="${j === i}" aria-label="${esc(lim(d.filas[j][0]))}"></button>`).join('')}</div>` + (q ? `<p class="fc">${i + 1} de ${K.length}</p>${d.voz ? `${sepa(q[0])[0] ? `<p class="fq">${esc(sepa(q[0])[0])}</p>` : ''}<p class="ft fh">«${esc(sepa(q[0])[1])}»</p><button type="button" class="oir" data-voz="${d.voz[i]}">${ic('oir')}<span>Escuchar otra vez</span></button>` : `<p class="ft">${esc(q[0])}</p>`}<div class="fo">${q[1].o.map(o => `<button type="button" data-k="${q[1].k}" data-o="${esc(o)}" aria-pressed="${V[q[1].k] === o}">${esc(o)}</button>`).join('')}</div>${mal.has(q[1].k) ? '<p class="fm">Esta respuesta no es correcta. Elija otra.</p>' : ''}` : `<ul class="fr ${d.voz ? 'vz' : ''}">${d.filas.map((f, j) => `<li><button type="button" data-j="${j}" class="${mal.has(f[1].k) ? 'm' : ''}"><span>${esc(lim(f[0]))}</span><b>${esc(V[f[1].k] ?? 'Sin responder')}</b></button></li>`).join('')}</ul>`) + '</div>';
    const b = el.closest('.comp')?.querySelector('[data-r]'); if (b) b.classList.toggle('p', n === K.length && !mal.size);
    if (d.voz && q) { const bo = el.querySelector('.oir'); bo.onclick = () => habla(d.voz[i], 1); if (foco && oido !== i && visible()) { oido = i; habla(d.voz[i]); } } else if (d.voz && foco) calla();
    for (const b of el.querySelectorAll('[data-j]')) b.onclick = () => { i = +b.dataset.j; pinta(1); };
    for (const b of el.querySelectorAll('[data-o]')) b.onclick = () => { V[b.dataset.k] = b.dataset.o; mal.delete(b.dataset.k); cambio?.({ ...V }); let j = K.findIndex(k => mal.has(k)); if (j < 0) j = K.findIndex((k, x) => x > i && V[k] == null); if (j < 0) j = K.findIndex(k => V[k] == null); i = j < 0 ? K.length : j; setTimeout(() => pinta(1), 130); b.setAttribute('aria-pressed', 'true'); };
    if (foco) { (el.querySelector('.fo button, .fr button') || el).focus?.({ preventScroll: true }); if (q) enfoca(q[0]); } };
  if (i < 0) i = K.length; pinta(); setTimeout(() => { pinta(); if (i < K.length) { FT = d.filas[i][0]; if (!document.body.classList.contains('sinh')) enfoca(FT); } });
  if (d.voz) sale = () => { if (el.isConnected && i < K.length && oido !== i) { oido = i; habla(d.voz[i]); } };
  return { lee: () => ({ ...V }), marca: ks => { mal.clear(); (ks || []).forEach(k => mal.add(k)); const j = K.findIndex(k => mal.has(k)); if (j >= 0) i = j; pinta(1); } };
}

/* ---------- cuadros con casillas ---------- */
const NUM = /^[\d.,]+ ?(u|h|%|días?|meses)?$/, col = (d, i) => d.filas.some(f => typeof f[i] === 'number' || f[i]?.k && !f[i].o || typeof f[i] === 'string' && NUM.test(f[i])), SUF = { h: ' h', '%': ' %', d: ' días', m: ' meses', n: '', x: ' veces', p: ' %' }, DEC = { x: 2, p: 1 }, fd = (v, u) => DEC[u] ? (v / 10 ** DEC[u]).toLocaleString('es-CO', { minimumFractionDigits: DEC[u], maximumFractionDigits: DEC[u] }) : (+v).toLocaleString('es-CO'), uds = x => String(x).replace(/ u$/, ' und.');
const FU = /^(Total|Lo que falta|Acciones necesarias|Pasivo más|Utilidad que se queda|¿Cumple la empresa)/;
const rot = (d, x, f, i) => f.length > 2 && x && x.k && f.slice(1, -1).includes('') ? 'Respuesta' : d.cols[i]; // en las filas de resumen la columna no nombra bien el dato
const pie = (h, c, x) => h.replace('<td', `<td data-l="${esc(c)}"${x === '' ? ' data-v' : ''}`); // en el celular cada fila se vuelve una ficha
function cuadro(el, d, ini, cambio) {
  const V = { ...(ini || {}) }, U = Object.fromEntries(d.filas.flat().filter(x => x && x.k).map(x => [x.k, x.u])), fmt = (v, k) => fd(v, U[k]), et = (f, i) => esc([...f.slice(0, 2).filter(x => typeof x === 'string' && x), d.cols[i]].join(', '));
  const cel = (x, f, i) => pie(cel0(x, f, i), rot(d, x, f, i), x), cel0 = (x, f, i) => x && typeof x === 'object' ? x.o ? `<td class="${col(d, i) ? 'd' : 'op'}"><select class="cel sl" data-k="${x.k}" aria-label="${et(f, i)}"><option value="">Elija…</option>${x.o.map(o => `<option${V[x.k] === o ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></td>` : `<td class="d"><span class="cu2"><input class="cel" inputmode="${DEC[x.u] ? 'decimal' : 'numeric'}" data-k="${x.k}" aria-label="${et(f, i)}" value="${V[x.k] != null ? fmt(V[x.k], x.k) : ''}">${x.u ? `<i>${SUF[x.u]}</i>` : ''}</span></td>` : typeof x === 'number' ? `<td class="d">${P(x)}</td>` : `<td class="${col(d, i) && i ? 'd' : ''}">${esc(uds(x))}</td>`;
  el.innerHTML = `<div class="rs"><table class="tb cq ${d.cols.length > 4 ? 'kx' : d.cols.length > 3 ? 'kx k4' : ''} ${d.cols.length > 2 ? 'pz' : ''}"><thead><tr>${d.cols.map((c, i) => `<th class="${col(d, i) ? 'd' : ''}">${esc(c)}</th>`).join('')}</tr></thead><tbody>${d.filas.map(f => `<tr class="${FU.test(f[0]) ? 'to' : ''}">${f.map((x, i) => cel(x, f, i)).join('')}</tr>`).join('')}</tbody></table></div>`;
  const C = [...el.querySelectorAll('.cel')]; C.forEach((c, i) => { const k = c.dataset.k;
    if (c.tagName === 'SELECT') { c.onchange = () => { if (c.value) V[k] = c.value; else delete V[k]; c.classList.remove('mal'); cambio?.({ ...V }); }; return; }
    if (DEC[U[k]]) { const n = DEC[U[k]]; // razones y porcentajes con coma: se guardan sin ella (1,25 → 125)
      c.oninput = () => { let [e, ...r] = c.value.replace(/\./g, ',').replace(/[^\d,]/g, '').split(','), de = r.join('').slice(0, n); e = e.slice(0, 6); const s = e + (r.length ? ',' + de : ''); if (s !== c.value) c.value = s; if (!e && !de) delete V[k]; else V[k] = +e * 10 ** n + +(de + '000').slice(0, n); c.classList.remove('mal'); cambio?.({ ...V }); };
      c.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); C[i + 1]?.focus(); } }; c.onblur = () => { c.value = V[k] == null ? '' : fmt(V[k], k); }; return; }
    c.oninput = () => { const cl = cola(c.value), s = entero(c.value).replace(/\D/g, ''), fin = c.value.length - c.selectionStart; if (s === '') delete V[k]; else V[k] = Math.min(+s, 1e12); c.value = s === '' ? '' : fmt(V[k]) + cl; const p = Math.max(0, c.value.length - fin); c.setSelectionRange(p, p); c.classList.remove('mal'); cambio?.({ ...V }); };
    c.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); C[i + 1]?.focus(); } }; c.onblur = () => { c.value = V[k] == null ? '' : fmt(V[k]); }; });
  return { lee: () => ({ ...V }), marca: ks => C.forEach(c => c.classList.toggle('mal', !!ks?.includes(c.dataset.k))) };
}
function resuelto(d, s) {
  const ce = (x, i, f) => { const y = x && typeof x === 'object', v = y ? s.celdas[x.k] : typeof x === 'string' ? lim(x) : x, t = typeof v === 'number' ? y && x.u ? fd(v, x.u) + SUF[x.u] : P(v) : uds(v); return pie(`<td class="${col(d, i) && i ? 'd' : ''}">${y ? `<b>${esc(t)}</b>` : esc(t)}</td>`, rot(d, x, f, i), x); };
  return `<div class="rs"><table class="tb cq ${d.cols.length > 2 ? 'pz' : ''}"><thead><tr>${d.cols.map((c, i) => `<th class="${col(d, i) ? 'd' : ''}">${esc(c)}</th>`).join('')}</tr></thead><tbody>${d.filas.map(f => `<tr class="${FU.test(f[0]) ? 'to' : ''}">${f.map(ce).join('')}</tr>`).join('')}</tbody></table></div><p style="margin:14px 0 0">${esc(s.porque)}</p>`;
}
const errores = r => `<div class="av" role="alert"><b>Revise su respuesta</b><ul>${r.errores.slice(0, 7).map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`;

/* Tarea completa: documento a la izquierda, registro a la derecha. o: {borr, guarda, revisa(resp,ver), pie, pista, puedeVer} */
function tarea(cont, d, o) {
    calla(); sale = null;
    cont.innerHTML = `<div class="mesa uno ${d.apoyos ? '' : 'solo'}">${d.apoyos ? `<div class="apo">${apoyos(d)}</div>` : ''}<section class="comp" aria-label="Registro">${o.res ? '' : `<h3>${deFichas(d) ? 'Un caso a la vez' : 'Cuadro de trabajo'}</h3><p class="tar">${esc(d.tarea)}${d.notas?.length ? ' ' + esc(d.notas.join(' ')) : ''}</p>${d.id === 'i1' ? '<div class="av pi" style="margin:0 0 18px">Lea el caso y toque la respuesta. Al terminar todos, toque Revisar.</div>' : ''}`}<div data-c></div><div data-a></div></section></div>`;
  const c = cont.querySelector('[data-c]'), a = cont.querySelector('[data-a]');
  if (o.res) { c.innerHTML = `<h3 style="margin-bottom:12px">Respuestas correctas</h3>` + resuelto(d, o.res); a.innerHTML = o.pie || ''; return null; }
  const w = (deFichas(d) ? fichas : cuadro)(c, d, o.borr, o.guarda), resp = () => ({ celdas: w.lee() });
  if (!o.revisa) { a.innerHTML = o.pie || ''; return resp; }
  a.innerHTML = `<div class="acc"><button class="bt p" data-r>Revisar</button>${d.pista ? '<button class="bt" data-p>Ver pista</button>' : ''}<button class="bt" data-v hidden>Ver solución</button></div><div data-m aria-live="polite"></div>`;
  const m = a.querySelector('[data-m]'), bv = a.querySelector('[data-v]'), br = a.querySelector('[data-r]'); bv.hidden = !o.puedeVer;
  if (d.pista) a.querySelector('[data-p]').onclick = () => { if (!a.querySelector('.pi')) a.querySelector('.acc').insertAdjacentHTML('afterend', `<div class="av pi">${esc(d.pista)}</div>`); };
  const manda = async ver => { if (ocupado) return; ocupado = true; br.disabled = bv.disabled = true; const tx = br.textContent; br.textContent = 'Revisando…'; m.innerHTML = ''; try { const r = await o.revisa(resp(), ver); if (r && !r.ok) { m.innerHTML = errores(r); w.marca(r.mal); if (r.puedeVer) bv.hidden = false; m.firstChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } } catch (e) { m.innerHTML = `<div class="av" role="alert">${esc(e.message)}</div>`; } ocupado = false; br.disabled = bv.disabled = false; br.textContent = tx; };
  br.onclick = () => manda(false); bv.onclick = () => manda(true); return resp;
}

/* ---------- empresa ---------- */
function trabajo(msg, quieta) {
  if (F3 && !document.body.classList.contains('con3')) escena(true); lateral(); const d = doc(act), e = st.etapas.find(x => x.id === d.etapa), ds = st.indice.filter(x => x.etapa === e.id), i = ds.findIndex(x => x.id === d.id), m = $('m');
  m.innerHTML = `<button class="bt men" id="men">${ic('lista')}Etapas y ejercicios</button><div class="cab"><h2>${esc(d.titulo)}</h2><p>${esc(e.n)}, ejercicio ${i + 1} de ${ds.length}</p></div>${msg || ''}${i === 0 && !(F3 && d.resuelto) ? `<div class="idea"><b>${esc(e.d)}</b>${esc(e.idea)}</div>` : ''}<div id="ta"></div>`;
  if (F3) { hud(d.titulo, `${e.n}, ${i + 1} de ${ds.length}`); anima(false); if (!quieta) { F3.sitio(d.id, { hechos: hechos(), ordenes: st.ordenes, doc: d, nombre: st.empresa.nombre  }); if (d.resuelto) hojaVe(true); else { hojaVe(false); anima(true); F3.llega(d.id).then(x => { if (x) { anima(false); hojaVe(true); } }); setTimeout(() => { if (act === d.id && vista === 'trabajo' && !d.resuelto) anima(false); }, 1200); } } else { hojaVe(true); setTimeout(arriba); } }
  $('men').onclick = () => { $('lat').classList.add('ab'); $('lat').scrollTop = 0; $('cer').focus(); };
  if (d.resuelto) {
    const r = d.resuelto, sig = st.siguiente, ult = st.demo && !sig;
    const pie = `<div class="acc fija">${sig ? `<button class="bt p" id="sg">Siguiente ejercicio</button>` : ult ? '<button class="bt p" id="co">Comprar el acceso completo</button>' : '<button class="bt p" id="xa">Presentar el examen</button>'}<button class="bt" id="pt">Ver la empresa</button></div>`; void r;
    tarea($('ta'), d, { res: d.resuelto, pie }); if (F3) m.append(m.querySelector('.acc.fija')); const b = (i, f) => { if ($(i)) $(i).onclick = f; };
    b('sg', () => { act = sig; abierta = doc(sig).etapa; trabajo(); arriba(); $('m').focus({ preventScroll: true }); }); b('pt', () => ir('equipo')); b('xa', () => ir('examen')); b('co', () => window.__comprar()); return;
  }
  const kb = 'ce-borr', bo = mem.get(kb), n0 = st.intentos?.doc === d.id ? st.intentos.n : 0; let n = n0;
  tarea($('ta'), d, { borr: bo && bo.d === d.id && bo.e === st.empresa.nombre + !!st.demo ? bo.v : null, guarda: v => mem.set(kb, { d: d.id, e: st.empresa.nombre + !!st.demo, v }), puedeVer: n >= 2,
    revisa: async (resp, ver) => {
      let r; try { r = await api('POST', (st.demo ? '/demo' : '') + '/revisar', { doc: d.id, ...resp, ver }); } catch (e) { if (e.s !== 409) throw e; await window.__inicia(); modal('Ya estaba resuelto', 'Ese ejercicio se resolvió en otra ventana o equipo. Lo llevamos al siguiente.', 'Continuar', async () => {}); return null; }
      if (!r.ok && !(st.demo && ver)) { F3?.mal(); n = st.demo ? n + 1 : r.intentos; st.intentos = { doc: d.id, n }; return { ...r, puedeVer: n >= 2 }; }
      mem.set(kb, null); const visto = ver; let t;
      if (st.demo) { d.resuelto = { ...r.solucion }; st.siguiente = st.libres.find(x => !hecho(x)) || null; t = visto ? 'Esta es la solución. Lea la explicación.' : 'Respuesta correcta.'; if (!st.siguiente) t += ` Terminó la demostración: con el acceso completo sigue con los ${st.indice.length - st.libres.length} ejercicios restantes, la práctica libre y el examen con nota.`; }
      else { for (const x of r.docs) { const k = st.docs.findIndex(y => y.id === x.id); k < 0 ? st.docs.push(x) : st.docs[k] = x; } st.siguiente = r.siguiente; st.ordenes = r.ordenes; st.promedio = r.promedio; st.intentos = {}; t = visto ? 'Esta es la solución. Lea la explicación; el ejercicio quedó en 0 puntos.' : `Respuesta correcta: ${r.puntos} puntos.`; if (r.fin) t += ` Terminó todos los ejercicios con un promedio de ${r.promedio}.`; }
      if (F3 && !visto) { const s = r.solucion || {}; hojaVe(false); anima(true); const si = await F3.logra(d.id, { celdas: s.celdas, ordenes: st.ordenes }); anima(false); if (!si) return null; }
      trabajo(`<div class="av ${visto ? 'pi' : 'ok'}" role="status">${esc(t)}</div>`, F3 && !visto); return null;
    } });
}

/* ---------- ficha de la empresa: cada dato aparece cuando el estudiante lo resuelve ---------- */
function equipo() {
  const L = st.ordenes || [], n = L.filter(p => p.v != null).length;
  $('m').innerHTML = `<div class="cab"><h2>La empresa</h2><p>${n ? `Esta es la ficha de ${esc(st.empresa.nombre)}. Ya tiene ${n} de ${L.length} datos.` : 'Aquí se arma la ficha de la empresa. Cada dato aparece cuando usted lo resuelve.'}</p></div>
  <div class="tbl">${L.map(p => `<section class="caja ${p.v == null ? 'apag' : ''}"><h3>${esc(p.n)}</h3><strong>${p.v == null ? 'Por definir' : esc(p.v)}</strong></section>`).join('')}</div>
  <div class="acc"><button class="bt p" id="vt">${st.docs.some(d => d.resuelto) ? 'Seguir trabajando' : 'Empezar'}</button></div>`;
  $('vt').onclick = () => ir('trabajo');
  if (F3) { F3.panorama({ hechos: hechos(), ordenes: st.ordenes || [] }); hud('La empresa', st.empresa.nombre); anima(false); hojaVe(true); }
}

/* ---------- práctica libre ---------- */
let filtro = '';
function cerrado(t, p) { $('m').innerHTML = `<div class="cab"><h2>${t}</h2><p>${p}</p></div><div class="vac"><p>Esta parte viene con el acceso completo.</p><button class="bt p" id="co">Comprar</button></div>`; $('co').onclick = () => window.__comprar(); }
async function practica() {
  if (st.demo) return cerrado('Práctica libre', 'Ejercicios sueltos con casos nuevos cada vez, para repasar el tema que necesite.');
  const m = $('m'), E = st.etapas; m.innerHTML = `<div class="cab"><h2>Práctica libre</h2><p>Ejercicios sueltos con casos nuevos cada vez. No cambian su avance ni su promedio.</p></div><div class="chips">${[{ id: '', n: 'Todos los temas' }, ...E].map(e => `<button data-f="${e.id}" aria-pressed="${filtro === e.id}">${esc(e.n)}</button>`).join('')}</div><div id="ta"></div>`;
  for (const b of m.querySelectorAll('[data-f]')) b.onclick = () => { filtro = b.dataset.f; lib = null; practica(); };
  if (!lib) { $('ta').innerHTML = '<p class="vac">Preparando el ejercicio…</p>'; const f = filtro; try { const r = await api('GET', '/libre' + (f ? '?etapa=' + f : '')); if (vista !== 'practica' || f !== filtro) return; lib = r; } catch (e) { if (vista === 'practica') $('ta').innerHTML = `<p class="vac">${esc(e.message)}</p>`; return; } }
  if (F3) { hud(lib.doc.titulo, 'Práctica libre'); anima(false); F3.sitio(lib.doc.id, { hechos: antesDe(lib.doc.id), doc: lib.doc, nombre: lib.empresa?.nombre }); hojaVe(true); }
  let n = 0; const l = lib, fin = (s, msg) => { tarea($('ta'), l.doc, { res: s, pie: msg + '<div class="acc"><button class="bt p" id="ot">Otro ejercicio</button></div>' }); $('ot').onclick = () => { lib = null; practica(); arriba(); }; };
  tarea($('ta'), l.doc, { revisa: async (resp, ver) => { const r = await api('POST', '/libre', { clave: l.clave, ...resp, ver }); if (r.solucion) { if (F3 && !ver) { const q = l; hojaVe(false); anima(true); await F3.logra(l.doc.id, { celdas: r.solucion.celdas, libre: 1 }); anima(false); if (vista !== 'practica' || lib !== q) return null; hojaVe(true); } fin(r.solucion, `<div class="av ${ver ? 'pi' : 'ok'}" role="status">${ver ? 'Esta es la solución. Lea la explicación.' : 'Respuesta correcta.'}</div>`); return null; } return { ...r, puedeVer: ++n >= 1 }; } });
}

/* ---------- examen ---------- */
function examen() {
  if (st.demo) return cerrado('Examen con nota', 'Quince ejercicios con casos nuevos, dos horas y nota de 0 a 100.');
  const m = $('m'); clearInterval(reloj);
  if (ex?.res) return resultado();
  if (!ex) { m.innerHTML = `<div class="cab"><h2>Examen de derecho comercial</h2><p>Cada ejercicio es de un café distinto, con casos nuevos en cada intento.</p></div><div class="caja" style="max-width:640px"><h3>Antes de empezar</h3><ul><li>Son 15 ejercicios, desde la idea de los socios hasta la empresa en marcha.</li><li>Tiene 2 horas. Al terminar el tiempo se entrega lo que haya respondido.</li><li>No hay pistas. Cada ejercicio vale lo mismo y suma por cada respuesta correcta.</li><li>Se aprueba con 60 de 100. Al final verá la solución de cada ejercicio.</li></ul><div class="acc"><button class="bt p" id="em">Empezar examen</button></div><div id="er"></div></div>`; $('em').onclick = async e => { e.target.disabled = true; try { const r = await api('POST', '/examen', {}); ex = { ...r, i: 0, R: {}, fin: Date.now() + r.minutos * 6e4, quien: window.__quien() }; mem.set('ce-examen', ex); escena(true); examen(); } catch (x) { $('er').innerHTML = `<div class="av">${esc(x.message)}</div>`; e.target.disabled = false; } }; return; }
  const d = ex.docs[ex.i], hay = r => r && Object.keys(r.celdas || {}).length;
  m.innerHTML = `<div class="xn" role="navigation" aria-label="Ejercicios">${ex.docs.map((x, i) => `<button data-i="${i}" class="${hay(ex.R[x.id]) ? 'r' : ''}" aria-current="${i === ex.i}" aria-label="Ejercicio ${i + 1}${hay(ex.R[x.id]) ? ', respondido' : ''}">${i + 1}</button>`).join('')}<span class="rel" id="rel" role="timer"></span></div><div class="cab"><h2>${ex.i + 1}. ${esc(d.titulo)}</h2></div><div id="ta"></div>`;
  if (F3) { hud(`${ex.i + 1}. ${d.titulo}`, 'Examen'); anima(false); F3.sitio(d.id, { hechos: antesDe(d.id), doc: d, nombre: d.emisor?.nombre }); hojaVe(true); }
  let resp = null; const guarda = () => { if (resp) { ex.R[d.id] = resp(); ex.B = ex.B || {}; mem.set('ce-examen', ex); const b = m.querySelector(`[data-i="${ex.i}"]`); b?.classList.toggle('r', !!hay(ex.R[d.id])); } }, va = i => { guarda(); ex.i = i; mem.set('ce-examen', ex); examen(); arriba(); };
  const ult = ex.i === ex.docs.length - 1;
  resp = tarea($('ta'), d, { borr: ex.R[d.id]?.celdas, guarda: () => setTimeout(guarda), pie: `<div class="acc">${ex.i ? '<button class="bt" id="an">Anterior</button>' : ''}${ult ? '' : '<button class="bt p" id="si">Siguiente</button>'}<button class="bt ${ult ? 'p' : ''}" id="en">Entregar examen</button></div><div id="er"></div>` });
  for (const b of m.querySelectorAll('[data-i]')) b.onclick = () => va(+b.dataset.i); if ($('an')) $('an').onclick = () => va(ex.i - 1); if ($('si')) $('si').onclick = () => va(ex.i + 1);
  const entrega = async () => { guarda(); const r = await api('POST', '/examen/entregar', { clave: ex.clave, respuestas: ex.R }); ex = { res: r, docs: ex.docs }; mem.set('ce-examen', null); if (vista === 'examen') { escena(false); examen(); arriba(); } };
  $('en').onclick = () => { guarda(); const f = ex.docs.filter(x => !hay(ex.R[x.id])).length; modal('Entregar el examen', f ? `Le ${f === 1 ? 'falta 1 ejercicio' : `faltan ${f} ejercicios`} por responder. Después de entregar no puede cambiar nada.` : 'Respondió todos los ejercicios. Después de entregar no puede cambiar nada.', 'Entregar', entrega); };
  let ya = false; const tic = () => { const s = Math.max(0, Math.round((ex.fin - Date.now()) / 1000)); if ($('rel')) $('rel').textContent = `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; if (!s && !ya) { ya = true; clearInterval(reloj); document.querySelector('.md')?.remove(); entrega().catch(e => { $('er').innerHTML = `<div class="av" role="alert">${esc(e.message)}</div>`; }); } }; reloj = setInterval(tic, 1000); tic();
}
function resultado() {
  const r = ex.res; $('m').innerHTML = `<div class="cab"><h2>${r.aprobado ? 'Examen aprobado' : 'Examen sin aprobar'}</h2><p>${r.aprobado ? 'Su resultado quedó guardado en su cuenta.' : `Se aprueba con ${r.pasa}. Revise los ejercicios de menor nota, practique esos temas y vuelva a intentarlo.`}</p></div><div class="caja"><span class="nota">${r.nota}</span> <span>de 100</span></div>${r.detalle.map((x, i) => `<details class="ap"><summary>${i + 1}. ${esc(x.titulo)}: ${x.nota}</summary><div>${x.errores.length ? `<div class="av" style="margin:0 0 14px"><ul>${x.errores.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''}${resuelto(ex.docs[i], x.solucion)}</div></details>`).join('')}<div class="acc"><button class="bt p" id="ne">Presentar otro examen</button><button class="bt" id="pr">Ir a práctica libre</button></div>`;
  $('ne').onclick = () => { ex = null; examen(); arriba(); }; $('pr').onclick = () => { ex = null; ir('practica'); };
}

/* ---------- guía ---------- */
function guia() {
  const F = (t, u) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`;
  $('m').innerHTML = `<div class="guia"><div class="cab"><h2>Guía rápida</h2><p>Lo que necesita para crear una empresa en Colombia sin devolverse.</p></div>
<h3>Cómo se trabaja</h3><ol><li>Toque a la persona o la pantalla que lo espera y lea lo que necesita.</li><li>En los casos, toque la respuesta. En los cuadros, complete las casillas en blanco.</li><li>Cuando alguien le hable, escuche. Puede repetir la frase y también leerla.</li><li>Toque Revisar. Si algo falla, el simulador le dice qué revisar.</li><li>Al terminar cada etapa, llega algo nuevo al café.</li></ol><p>El primer intento correcto vale 100 puntos; el segundo, 85; el tercero, 70; desde el cuarto, 55. Desde el segundo error puede ver la solución, y ese ejercicio queda en 0.</p>
${window.F3 ? `<p><button class="bt" id="s3">${F3 ? 'Usar sin las salas en 3D' : 'Volver a las salas en 3D'}</button></p>` : ''}
<h3>El camino completo</h3><ol><li>Acordar aportes, decisiones y salida de los socios.</li><li>Escoger el tipo de sociedad.</li><li>Consultar el nombre en el RUES y escoger el código CIIU.</li><li>Consultar el uso del suelo del local.</li><li>Escribir los estatutos y autenticar las firmas.</li><li>Registrar la sociedad en la Cámara de Comercio y pagar.</li><li>Abrir la cuenta bancaria y pedir la autorización para facturar.</li><li>Reportar los beneficiarios finales.</li><li>Comunicar la apertura a la Policía y abrir.</li></ol>
<h3>Comparar sociedades</h3>${tabla(['Tipo', 'Dueños', 'Pago del capital'], [['S.A.S.', 'Desde 1', 'Hasta en 2 años'], ['Limitada', 'De 2 a 25', 'Todo al crearla'], ['Anónima', 'Desde 5', 'Al menos la tercera parte'], ['Colectiva', 'Desde 2', 'Todo al crearla']])}
<h3>Los tres capitales</h3>${tabla(['Capital', 'Qué es'], [['Autorizado', 'El tope que puede tener la sociedad'], ['Suscrito', 'Lo que los socios prometen aportar'], ['Pagado', 'Lo que ya entregaron']])}
<h3>Votar en la S.A.S.</h3><ul><li>Para reunirse: la mitad más una de las acciones suscritas.</li><li>Para aprobar: la mitad más una de las acciones presentes.</li><li>Para prohibir la venta de acciones, excluir socios o cambiar el tipo de sociedad: todos.</li></ul><p>Los estatutos pueden pedir mayorías más altas.</p>
<h3>Cuentas útiles</h3>${tabla(['Concepto', 'Cómo se calcula'], [['Acciones', 'Aporte ÷ valor de la acción'], ['Impuesto de registro', 'Capital suscrito × tarifa del departamento'], ['Matrícula, primer rango', '$24.220 + $8.477 por cada millón de activos'], ['Matrícula, segundo rango', '$575.225 + $4.238,50 por cada millón que pase de $78.715.000'], ['Parte indirecta', 'Parte de la sociedad × parte de la persona ÷ 100'], ['Topes del revisor fiscal', '5.000 salarios mínimos de activos o 3.000 de ingresos']])}
<h3>Fechas</h3>${tabla(['Obligación', 'Plazo'], [['Registrar el documento', '2 meses desde la firma'], ['Reportar beneficiarios finales', '2 meses desde el RUT'], ['Renovar la matrícula', 'Hasta el 31 de marzo de cada año'], ['Pagar las acciones de la S.A.S.', 'Hasta 2 años']])}
<h3>Alcance de la práctica</h3><p>Los cafés, las personas y los nombres son ejemplos. Los valores son de 2026 y cambian cada año. El 21 de diciembre de 2026 el Congreso aprobó una ley que ordena reducir las tarifas de la matrícula mercantil; faltaban la firma del presidente y el decreto con los valores nuevos. Consulte la tarifa vigente en su Cámara de Comercio. El impuesto de registro lo fija cada departamento. Este simulador enseña el proceso y no reemplaza la asesoría de un abogado.</p>
<h3>Fuentes</h3><ul>${F('Ley 1258 de 2008, sociedad por acciones simplificada', 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=34130')}${F('Guía de tipos de sociedades, Superintendencia de Sociedades', 'https://supersociedades.gov.co/documents/guest/Doctrina-Jurisprudencia-Pedagogia/Pedagogia/Supervision-societaria/Guías/GUIA-TIPOS-DE-SOCIEDADES.pdf')}${F('Circular 100-000002 de 2022, instrucciones a las cámaras de comercio', 'https://www.camaramedellin.com.co/Portals/0/Documentos/Matricula-Mercantil/Circular_Externa_25_de_abril_de_2022.pdf')}${F('Tarifas de 2026, Cámara de Comercio de Medellín', 'https://www.camaramedellin.com.co/Portals/0/Documentos/2026/Tarifas_2026_CCMA.pdf')}${F('Cálculo de la matrícula de 2026, Siempre al Día', 'https://siemprealdia.co/colombia/contabilidad/renovacion-de-la-matricula-mercantil/')}${F('Impuesto de registro, Decreto 650 de 1996', 'https://normograma.dian.gov.co/dian/compilacion/docs/decreto_0650_1996.htm')}${F('Ley 1780 de 2016, beneficios para empresas jóvenes', 'https://www.ccb.org.co/servicios-registrales/registros/normativas-registros-publicos/ley-de-emprendimiento-juvenil')}${F('Decreto 957 de 2019, tamaño de las empresas', 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=94550')}${F('Registro Único de Beneficiarios Finales, DIAN', 'https://normograma.dian.gov.co/dian/compilacion/docs/resolucion_dian_0164_2021.htm')}${F('Códigos CIIU, Resolución DIAN 114 de 2020', 'https://normograma.dian.gov.co/dian/compilacion/docs/resolucion_dian_0114_2020.htm')}${F('Requisitos de los establecimientos, Ley 1801 de 2016', 'https://bogota.gov.co/mi-ciudad/gobierno/conoce-que-requisitos-debes-cumplir-para-abrir-un-negocio-en-bogota')}${F('Topes para el revisor fiscal, Superintendencia de Sociedades', 'https://www.supersociedades.gov.co/web/asuntos-economicos-societarios/la-sociedad-esta-obligada-a-tener-revisor-fiscal-por-monto-de-activos-o-ingresos')}</ul>
<p class="sello">Constitución de Empresa es un producto de SkyNet Genesis. Ayuda: <a href="mailto:soporte@skynetgenesis.com">soporte@skynetgenesis.com</a>. <a href="terminos.html">Términos</a> y <a href="privacidad.html">privacidad</a>.</p><p class="sello">Las personas, las voces y las entidades de las salas no son reales. Personas en 3D: Microsoft Rocketbox (licencia MIT). Voces: Kokoro (licencia Apache 2.0). Madera y mármol: ambientCG (CC0).</p></div>`;
  if ($('s3')) $('s3').onclick = () => { mem.set('ce-sin3d', F3 ? 1 : null); location.reload(); };
}

/* ---------- instalar ---------- */
let ev = null; const bi = $('inst'); if (matchMedia('(display-mode: standalone)').matches) bi.hidden = true;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; }); addEventListener('appinstalled', () => { bi.hidden = true; });
bi.onclick = async () => { if (ev) { ev.prompt(); ev = null; return; } modal('Instalar Constitución de Empresa', 'En Chrome o Edge abra el menú del navegador y elija «Instalar». En iPhone toque Compartir y luego «Agregar a inicio».', 'Entendido', async () => {}); };
})();
