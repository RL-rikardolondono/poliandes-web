/* Nómina y Liquidación · Simulador Profesional de Legislación Laboral (SkyNet Genesis). Las soluciones y la nota las da el servidor. */
(() => {
'use strict';
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/(\d) %/g, '$1\u00a0%').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const P = n => n === '' || n == null ? '' : (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('es-CO'), M = n => n ? Math.round(n).toLocaleString('es-CO') : '';
const I = { trabajo: '<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/>', equipo: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.6 2.8-5.4 6-5.4s5.4 1.8 6 5.4M15.5 5.2a3 3 0 0 1 0 5.7M17.4 14c2 .7 3.2 2.300 3.600 5"/>', practica: '<path d="M4 8h12l-3-3M20 16H8l3 3"/>', examen: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', guia: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>', ok: '<path d="m5 13 4 4L19 7"/>', can: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', lista: '<path d="M4 6h16M4 12h16M4 18h10"/>' };
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const NAV = [['trabajo', 'Trabajo'], ['equipo', 'Equipo'], ['practica', 'Práctica'], ['examen', 'Examen'], ['guia', 'Guía']];
let st = null, vista = 'trabajo', act = null, abierta = null, lib = null, ex = null, reloj = null, ocupado = false;
const mem = { get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const api = (m, p, b) => window.__ev(m, p, b), doc = id => st.docs.find(d => d.id === id), nom = c => (st.cat.get(String(c)) || {}).n || '';
const arriba = () => { scrollTo(0, 0); $('m').scrollTop = 0; }, hecho = id => !!doc(id)?.resuelto;

/* ---------- la empresa en 3D (3d/escenas.js). Si el equipo no puede con ella, todo funciona en páginas ---------- */
let F3 = null, mini = false; const D3 = () => !!F3 && document.body.classList.contains('con3');
const hechos = () => new Set(st.docs.filter(d => d.resuelto).map(d => d.id)), antesDe = id => new Set(st.indice.slice(0, st.indice.findIndex(d => d.id === id)).map(d => d.id));
let FT = null; const enfoca = t => { FT = t; if (F3 && D3()) F3.foco(t); };
function hojaVe(v) { if (!F3) return; if (v && FT && $('m').querySelector('.fo')) setTimeout(() => enfoca(FT), 60); document.body.classList.toggle('sinh', !v); if (!v) document.body.classList.remove('alto'); hud(); margen(); }
function margen() { if (!F3) return; const h = document.body.classList.contains('sinh') || !D3(), a = innerWidth > 980, m = $('m'); F3.margen(h || !a ? 0 : -m.offsetWidth / 2, h || a ? 0 : -Math.min(m.offsetHeight, innerHeight * .62) / 2); }
function escena(v) { const b = document.body; if (!F3) return; b.classList.toggle('con3', v); F3.pausa(!v); if (!v) b.classList.remove('sinh', 'alto'); $('hud').hidden = !v; if (v) { hud(); margen(); } }
function hud(t, s2) { const h = $('hud'); if (!F3) return; if (t != null) { $('ht').textContent = t; $('hs').textContent = s2 || ''; } const o = document.body.classList.contains('sinh'); $('hv').textContent = innerWidth < 600 ? o ? 'Abrir' : 'Empresa' : o ? 'Abrir ejercicio' : 'Ver la empresa'; $('hv').setAttribute('aria-label', o ? 'Abrir ejercicio' : 'Ver la empresa'); $('hv').hidden = !!h.dataset.anim; $('ha').hidden = !h.dataset.anim; $('hm').innerHTML = `<svg class="ic" viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>${F3.mudo ? '<path d="m16 9.5 5 5m0-5-5 5"/>' : '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'}</svg>`; $('hm').setAttribute('aria-label', F3.mudo ? 'Activar sonido' : 'Quitar sonido'); }
const anima = b => { $('hud').dataset.anim = b ? 1 : ''; hud(); };
$('hl').onclick = () => { if (!st) return; if (vista !== 'trabajo') return; $('lat').classList.toggle('ab'); $('lat').scrollTop = 0; };
$('hv').onclick = () => { const o = document.body.classList.contains('sinh'); if (o && F3.abrir && document.querySelector('.et3.to')) return F3.abrir(); hojaVe(o); };
$('ha').onclick = () => F3.salta(); $('hm').onclick = () => { F3.sonido(); hud(); };
addEventListener('resize', () => { if (F3) { F3.mide(); margen(); } }); new ResizeObserver(() => margen()).observe($('m'));
$('m').addEventListener('focusin', e => { if (D3() && innerWidth <= 980 && /^(INPUT|SELECT)$/.test(e.target.tagName)) document.body.classList.add('alto'); });
$('alt').onclick = () => document.body.classList.toggle('alto');

/* ---------- arranque ---------- */
window.__inicia = async () => {
  $('m').innerHTML = '<div class="abre"><b>Abriendo la empresa</b><i></i></div>';
  const con = (() => { try { const c = document.createElement('canvas').getContext('webgl2'); c?.getExtension('WEBGL_lose_context')?.loseContext(); return !!c; } catch (e) { return false; } })();
  if (con && !F3 && !mem.get('nl-sin3d')) { const ok = await Promise.race([window.F3?.listo || new Promise(r => { const t0 = Date.now(), t = setInterval(() => { if (window.F3) { clearInterval(t); window.F3.listo.then(r); } else if (Date.now() - t0 > 20000) { clearInterval(t); r(false); } }, 80); }), new Promise(r => setTimeout(() => r(false), 40000))]); if (ok) { F3 = window.F3; document.body.classList.add('tres'); } }
  if (mem.get('nl-sin3d')) F3 = null;
  try {
    const demo = !!window.__demo, r = await api('GET', demo ? '/demo' : '/estado');
    st = { ...r, demo, cat: new Map(r.catalogo.map(c => [c.c, c])) };
    if (demo) st.siguiente = r.docs[0].id;
    act = st.siguiente || st.docs[st.docs.length - 1].id; abierta = doc(act).etapa; ir('trabajo');
    const e = mem.get('nl-examen'); if (!demo && e && e.fin > Date.now() && e.quien === window.__quien()) ex = e; else if (e && !demo) mem.set('nl-examen', null);
  } catch (e) { $('m').innerHTML = `<div class="vac"><p>${esc(e.message)}</p><button class="bt p" id="re">Reintentar</button></div>`; $('re').onclick = () => window.__inicia(); }
};
addEventListener('popstate', () => { if (st && vista !== 'trabajo' && !history.state?.ev) ir('trabajo'); });
function ir(v) { if (v !== 'trabajo' && !history.state?.ev) history.pushState({ ev: 1 }, ''); else if (v === 'trabajo' && history.state?.ev) { vista = v; history.back(); } vista = v; clearInterval(reloj); $('lat').classList.remove('ab'); $('lat').style.display = v === 'trabajo' ? '' : 'none'; document.querySelector('.marco').style.gridTemplateColumns = v === 'trabajo' ? '' : 'minmax(0,1fr)'; navega(); escena(v === 'trabajo' || v === 'equipo' || v === 'practica' && !st.demo || v === 'examen' && !!ex?.docs && !ex.res); ({ trabajo, equipo, practica, examen, guia })[v](); arriba(); }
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
  if ($('nue')) $('nue').onclick = () => modal('Empezar otra empresa', 'Se crea una empresa con valores nuevos y se borra el avance de la actual. Los resultados de sus exámenes se conservan.', 'Empezar otra', async () => { await api('POST', '/reiniciar', {}); mem.set('nl-borr', null); await window.__inicia(); });
}
function modal(t, p, si, f) { const d = document.createElement('div'); d.className = 'md'; d.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${esc(t)}"><h3>${esc(t)}</h3><p>${esc(p)}</p><div class="acc"><button class="bt p" data-s>${esc(si)}</button><button class="bt" data-n>Cancelar</button></div></div>`; document.body.append(d); const c = () => d.remove(); d.querySelector('[data-n]').onclick = c; d.onkeydown = e => { if (e.key === 'Escape') c(); }; d.querySelector('[data-n]').focus(); d.querySelector('[data-s]').onclick = async e => { e.target.disabled = true; try { await f(); c(); } catch (x) { e.target.disabled = false; d.querySelector('p').textContent = x.message; } }; }

/* ---------- documentos ---------- */
const tabla = (cols, filas, cl = '') => { const de = cols.map((c, i) => filas.some(f => typeof f[i] === 'number' || typeof f[i] === 'string' && NUM.test(f[i]))); return `<div class="rs"><table class="tb ${cl}"><thead><tr>${cols.map((c, i) => `<th class="${de[i] ? 'd' : ''}">${esc(c)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map((x, i) => `<td class="${de[i] ? 'd' : ''}">${typeof x === 'number' ? P(x) : esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; };
const apoyos = d => (d.apoyos || []).map(a => `<details class="ap" open><summary>${esc(a.t)}</summary>${tabla(a.cols, a.filas)}</details>`).join('');

/* ---------- valores en pesos ---------- */
const entero = s => String(s).replace(/,\d{0,2}$/, '').replace(/^\s*\$?\s*(\d+)\.\d{1,2}$/, (m, a) => a.length > 3 ? a : m), leeN = s => +entero(s).replace(/\D/g, '') || 0, cola = s => (/\d(,\d{0,2})$/.exec(s) || [])[1] || '';
/* ---------- fichas: clasificar uno por uno ---------- */
const deFichas = d => !!d.filas && d.filas.every(f => f.length === 2 && typeof f[0] === 'string' && f[1]?.o);
function fichas(el, d, ini, cambio) {
  const V = { ...(ini || {}) }, K = d.filas.map(f => f[1].k), mal = new Set(); let i = K.findIndex(k => V[k] == null);
  const pinta = foco => { const q = i >= 0 && i < K.length ? d.filas[i] : null, n = K.filter(k => V[k] != null).length;
    el.innerHTML = `<div class="fi"><div class="pt" role="group" aria-label="Avance">${K.map((k, j) => `<button type="button" data-j="${j}" class="${V[k] != null ? 'h' : ''} ${mal.has(k) ? 'm' : ''}" aria-current="${j === i}" aria-label="${esc(d.filas[j][0])}"></button>`).join('')}</div>` + (q ? `<p class="fc">${i + 1} de ${K.length}</p><p class="ft">${esc(q[0])}</p><div class="fo">${q[1].o.map(o => `<button type="button" data-k="${q[1].k}" data-o="${esc(o)}" aria-pressed="${V[q[1].k] === o}">${esc(o)}</button>`).join('')}</div>${mal.has(q[1].k) ? '<p class="fm">Esta respuesta no es correcta. Elija otra.</p>' : ''}` : `<ul class="fr">${d.filas.map((f, j) => `<li><button type="button" data-j="${j}" class="${mal.has(f[1].k) ? 'm' : ''}"><span>${esc(f[0])}</span><b>${esc(V[f[1].k] ?? 'Sin responder')}</b></button></li>`).join('')}</ul>`) + '</div>';
    const b = el.closest('.comp')?.querySelector('[data-r]'); if (b) b.classList.toggle('p', n === K.length && !mal.size);
    for (const b of el.querySelectorAll('[data-j]')) b.onclick = () => { i = +b.dataset.j; pinta(1); };
    for (const b of el.querySelectorAll('[data-o]')) b.onclick = () => { V[b.dataset.k] = b.dataset.o; mal.delete(b.dataset.k); cambio?.({ ...V }); let j = K.findIndex(k => mal.has(k)); if (j < 0) j = K.findIndex((k, x) => x > i && V[k] == null); if (j < 0) j = K.findIndex(k => V[k] == null); i = j < 0 ? K.length : j; setTimeout(() => pinta(1), 130); b.setAttribute('aria-pressed', 'true'); };
    if (foco) { (el.querySelector('.fo button, .fr button') || el).focus?.({ preventScroll: true }); if (q) enfoca(q[0]); } };
  if (i < 0) i = K.length; pinta(); setTimeout(() => { pinta(); if (i < K.length) { FT = d.filas[i][0]; if (!document.body.classList.contains('sinh')) enfoca(FT); } });
  return { lee: () => ({ ...V }), marca: ks => { mal.clear(); (ks || []).forEach(k => mal.add(k)); const j = K.findIndex(k => mal.has(k)); if (j >= 0) i = j; pinta(1); } };
}

/* ---------- cuadros con casillas ---------- */
const NUM = /^[\d.,]+ ?(u|h|%|días?)?$/, col = (d, i) => d.filas.some(f => typeof f[i] === 'number' || f[i]?.k && !f[i].o || typeof f[i] === 'string' && NUM.test(f[i])), SUF = { h: ' h', '%': ' %', d: ' días' }, uds = x => String(x).replace(/ u$/, ' und.');
const FU = /^(Total|Costo total|Neto a pagar)/;
const pie = (h, c, x) => h.replace('<td', `<td data-l="${esc(c)}"${x === '' ? ' data-v' : ''}`); // en el celular cada fila se vuelve una ficha
function cuadro(el, d, ini, cambio) {
  const V = { ...(ini || {}) }, fmt = v => (+v).toLocaleString('es-CO'), et = (f, i) => esc([...f.slice(0, 2).filter(x => typeof x === 'string' && x), d.cols[i]].join(', '));
  const cel = (x, f, i) => pie(cel0(x, f, i), d.cols[i], x), cel0 = (x, f, i) => x && typeof x === 'object' ? x.o ? `<td class="${col(d, i) ? 'd' : 'op'}"><select class="cel sl" data-k="${x.k}" aria-label="${et(f, i)}"><option value="">Elija…</option>${x.o.map(o => `<option${V[x.k] === o ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></td>` : `<td class="d"><span class="cu2"><input class="cel" inputmode="numeric" data-k="${x.k}" aria-label="${et(f, i)}" value="${V[x.k] != null ? fmt(V[x.k]) : ''}">${x.u ? `<i>${SUF[x.u]}</i>` : ''}</span></td>` : typeof x === 'number' ? `<td class="d">${P(x)}</td>` : `<td class="${col(d, i) && i ? 'd' : ''}">${esc(uds(x))}</td>`;
  el.innerHTML = `<div class="rs"><table class="tb cq ${d.cols.length > 4 ? 'kx' : ''} ${d.cols.length > 2 ? 'pz' : ''}"><thead><tr>${d.cols.map((c, i) => `<th class="${col(d, i) ? 'd' : ''}">${esc(c)}</th>`).join('')}</tr></thead><tbody>${d.filas.map(f => `<tr class="${FU.test(f[0]) ? 'to' : ''}">${f.map((x, i) => cel(x, f, i)).join('')}</tr>`).join('')}</tbody></table></div>`;
  const C = [...el.querySelectorAll('.cel')]; C.forEach((c, i) => { const k = c.dataset.k;
    if (c.tagName === 'SELECT') { c.onchange = () => { if (c.value) V[k] = c.value; else delete V[k]; c.classList.remove('mal'); cambio?.({ ...V }); }; return; }
    c.oninput = () => { const cl = cola(c.value), s = entero(c.value).replace(/\D/g, ''), fin = c.value.length - c.selectionStart; if (s === '') delete V[k]; else V[k] = Math.min(+s, 1e12); c.value = s === '' ? '' : fmt(V[k]) + cl; const p = Math.max(0, c.value.length - fin); c.setSelectionRange(p, p); c.classList.remove('mal'); cambio?.({ ...V }); };
    c.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); C[i + 1]?.focus(); } }; c.onblur = () => { c.value = V[k] == null ? '' : fmt(V[k]); }; });
  return { lee: () => ({ ...V }), marca: ks => C.forEach(c => c.classList.toggle('mal', !!ks?.includes(c.dataset.k))) };
}
function resuelto(d, s) {
  const ce = (x, i) => { const y = x && typeof x === 'object', v = y ? s.celdas[x.k] : x, t = typeof v === 'number' ? y && x.u ? v.toLocaleString('es-CO') + SUF[x.u] : P(v) : uds(v); return pie(`<td class="${col(d, i) && i ? 'd' : ''}">${y ? `<b>${esc(t)}</b>` : esc(t)}</td>`, d.cols[i], x); };
  return `<div class="rs"><table class="tb cq ${d.cols.length > 2 ? 'pz' : ''}"><thead><tr>${d.cols.map((c, i) => `<th class="${col(d, i) ? 'd' : ''}">${esc(c)}</th>`).join('')}</tr></thead><tbody>${d.filas.map(f => `<tr class="${FU.test(f[0]) ? 'to' : ''}">${f.map(ce).join('')}</tr>`).join('')}</tbody></table></div><p style="margin:14px 0 0">${esc(s.porque)}</p>`;
}
const errores = r => `<div class="av" role="alert"><b>Revise su respuesta</b><ul>${r.errores.slice(0, 7).map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`;

/* Tarea completa: documento a la izquierda, registro a la derecha. o: {borr, guarda, revisa(resp,ver), pie, pista, puedeVer} */
function tarea(cont, d, o) {
    cont.innerHTML = `<div class="mesa uno ${d.apoyos ? '' : 'solo'}">${d.apoyos ? `<div class="apo">${apoyos(d)}</div>` : ''}<section class="comp" aria-label="Registro">${o.res ? '' : `<h3>${deFichas(d) ? 'Un caso a la vez' : 'Cuadro de trabajo'}</h3><p class="tar">${esc(d.tarea)}${d.notas?.length ? ' ' + esc(d.notas.join(' ')) : ''}</p>${d.id === 'k1' ? '<div class="av pi" style="margin:0 0 18px">Lea el caso y toque la respuesta. Al terminar todos, toque Revisar.</div>' : ''}`}<div data-c></div><div data-a></div></section></div>`;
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
  if (F3) { hud(d.titulo, `${e.n}, ${i + 1} de ${ds.length}`); anima(false); if (!quieta) { F3.sitio(d.id, { hechos: hechos(), ordenes: st.ordenes, doc: d, nombre: st.empresa.nombre }); if (d.resuelto) hojaVe(true); else { hojaVe(false); anima(true); F3.llega(d.id).then(x => { if (x) { anima(false); hojaVe(true); } }); setTimeout(() => { if (act === d.id && vista === 'trabajo' && !d.resuelto) anima(false); }, 1200); } } else { hojaVe(true); setTimeout(arriba); } }
  $('men').onclick = () => { $('lat').classList.add('ab'); $('lat').scrollTop = 0; $('cer').focus(); };
  if (d.resuelto) {
    const r = d.resuelto, sig = st.siguiente, ult = st.demo && !sig;
    const pie = `<div class="acc fija">${sig ? `<button class="bt p" id="sg">Siguiente ejercicio</button>` : ult ? '<button class="bt p" id="co">Comprar el acceso completo</button>' : '<button class="bt p" id="xa">Presentar el examen</button>'}<button class="bt" id="pt">Ver el equipo</button></div>`; void r;
    tarea($('ta'), d, { res: d.resuelto, pie }); if (F3) m.append(m.querySelector('.acc.fija')); const b = (i, f) => { if ($(i)) $(i).onclick = f; };
    b('sg', () => { act = sig; abierta = doc(sig).etapa; trabajo(); arriba(); $('m').focus({ preventScroll: true }); }); b('pt', () => ir('equipo')); b('xa', () => ir('examen')); b('co', () => window.__comprar()); return;
  }
  const kb = 'nl-borr', bo = mem.get(kb), n0 = st.intentos?.doc === d.id ? st.intentos.n : 0; let n = n0;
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

/* ---------- el equipo: contrato, novedad y pago de cada persona ---------- */
function equipo() {
  const L = st.ordenes || [], n = L.filter(p => p.neto != null).length, tot = L.reduce((a, p) => a + (p.neto || 0), 0);
  $('m').innerHTML = `<div class="cab"><h2>El equipo de ${esc(st.empresa.nombre)}</h2><p>${esc(st.empresa.mes)}. El pago de cada persona aparece cuando usted lo calcula.</p></div>
  <div class="caja ci"><div><span>Salario mínimo</span><strong>$1.927.746</strong></div><div><span>Auxilio de transporte</span><strong>$294.254</strong></div><div><span>${n === L.length ? 'Total girado al equipo' : 'Pagos calculados'}</span><strong>${n === L.length ? P(tot) : `${n} de ${L.length}`}</strong></div></div>
  <div class="ops">${L.map(p => `<section class="caja"><div class="oc"><h3>${esc(p.n)}</h3><span class="es ${p.neto != null ? 'entregada' : 'bodega'}">${p.neto != null ? 'Pago listo' : 'Sin liquidar'}</span></div><p>${esc(p.c)}</p><dl><dt>Contrato</dt><dd>${esc(p.ct)}</dd><dt>En la empresa desde</dt><dd>${esc(p.des)}</dd><dt>Riesgo laboral</dt><dd>Clase ${esc(p.arl)}</dd><dt>Salario</dt><dd>${P(p.S)}</dd><dt>Novedad de marzo</dt><dd>${esc(p.nov)}</dd>${p.neto != null ? `<dt>Devengado</dt><dd>${P(p.dev)}</dd><dt>Deducciones</dt><dd>${P(p.ded)}</dd><dt><b>Neto pagado</b></dt><dd><b>${P(p.neto)}</b></dd>` : ''}</dl></section>`).join('')}</div>
  <div class="acc"><button class="bt p" id="vt">${st.docs.some(d => d.resuelto) ? 'Seguir trabajando' : 'Empezar'}</button></div>`;
  $('vt').onclick = () => ir('trabajo');
  if (F3) { F3.panorama({ hechos: hechos(), ordenes: L }); hud('El equipo', st.empresa.nombre); anima(false); hojaVe(true); }
}

/* ---------- práctica libre ---------- */
let filtro = '';
function cerrado(t, p) { $('m').innerHTML = `<div class="cab"><h2>${t}</h2><p>${p}</p></div><div class="vac"><p>Esta parte viene con el acceso completo.</p><button class="bt p" id="co">Comprar</button></div>`; $('co').onclick = () => window.__comprar(); }
async function practica() {
  if (st.demo) return cerrado('Práctica libre', 'Ejercicios sueltos con valores nuevos cada vez, para repasar el tema que necesite.');
  const m = $('m'), E = st.etapas; m.innerHTML = `<div class="cab"><h2>Práctica libre</h2><p>Ejercicios sueltos con valores nuevos cada vez. No cambian su avance ni su promedio.</p></div><div class="chips">${[{ id: '', n: 'Todos los temas' }, ...E].map(e => `<button data-f="${e.id}" aria-pressed="${filtro === e.id}">${esc(e.n)}</button>`).join('')}</div><div id="ta"></div>`;
  for (const b of m.querySelectorAll('[data-f]')) b.onclick = () => { filtro = b.dataset.f; lib = null; practica(); };
  if (!lib) { $('ta').innerHTML = '<p class="vac">Preparando el ejercicio…</p>'; const f = filtro; try { const r = await api('GET', '/libre' + (f ? '?etapa=' + f : '')); if (vista !== 'practica' || f !== filtro) return; lib = r; } catch (e) { if (vista === 'practica') $('ta').innerHTML = `<p class="vac">${esc(e.message)}</p>`; return; } }
  if (F3) { hud(lib.doc.titulo, 'Práctica libre'); anima(false); F3.sitio(lib.doc.id, { hechos: antesDe(lib.doc.id), doc: lib.doc, nombre: lib.empresa?.nombre }); hojaVe(true); }
  let n = 0; const l = lib, fin = (s, msg) => { tarea($('ta'), l.doc, { res: s, pie: msg + '<div class="acc"><button class="bt p" id="ot">Otro ejercicio</button></div>' }); $('ot').onclick = () => { lib = null; practica(); arriba(); }; };
  tarea($('ta'), l.doc, { revisa: async (resp, ver) => { const r = await api('POST', '/libre', { clave: l.clave, ...resp, ver }); if (r.solucion) { if (F3 && !ver) { const q = l; hojaVe(false); anima(true); await F3.logra(l.doc.id, { celdas: r.solucion.celdas }); anima(false); if (vista !== 'practica' || lib !== q) return null; hojaVe(true); } fin(r.solucion, `<div class="av ${ver ? 'pi' : 'ok'}" role="status">${ver ? 'Esta es la solución. Lea la explicación.' : 'Respuesta correcta.'}</div>`); return null; } return { ...r, puedeVer: ++n >= 1 }; } });
}

/* ---------- examen ---------- */
function examen() {
  if (st.demo) return cerrado('Examen con nota', 'Quince ejercicios con valores nuevos, dos horas y nota de 0 a 100.');
  const m = $('m'); clearInterval(reloj);
  if (ex?.res) return resultado();
  if (!ex) { m.innerHTML = `<div class="cab"><h2>Examen de nómina y liquidación</h2><p>Cada ejercicio es de una empresa distinta, con valores nuevos en cada intento.</p></div><div class="caja" style="max-width:640px"><h3>Antes de empezar</h3><ul><li>Son 15 ejercicios, desde el contrato hasta la liquidación.</li><li>Tiene 2 horas. Al terminar el tiempo se entrega lo que haya respondido.</li><li>No hay pistas. Cada ejercicio vale lo mismo y suma por cada respuesta correcta.</li><li>Se aprueba con 60 de 100. Al final verá la solución de cada ejercicio.</li></ul><div class="acc"><button class="bt p" id="em">Empezar examen</button></div><div id="er"></div></div>`; $('em').onclick = async e => { e.target.disabled = true; try { const r = await api('POST', '/examen', {}); ex = { ...r, i: 0, R: {}, fin: Date.now() + r.minutos * 6e4, quien: window.__quien() }; mem.set('nl-examen', ex); escena(true); examen(); } catch (x) { $('er').innerHTML = `<div class="av">${esc(x.message)}</div>`; e.target.disabled = false; } }; return; }
  const d = ex.docs[ex.i], hay = r => r && Object.keys(r.celdas || {}).length;
  m.innerHTML = `<div class="xn" role="navigation" aria-label="Ejercicios">${ex.docs.map((x, i) => `<button data-i="${i}" class="${hay(ex.R[x.id]) ? 'r' : ''}" aria-current="${i === ex.i}" aria-label="Ejercicio ${i + 1}${hay(ex.R[x.id]) ? ', respondido' : ''}">${i + 1}</button>`).join('')}<span class="rel" id="rel" role="timer"></span></div><div class="cab"><h2>${ex.i + 1}. ${esc(d.titulo)}</h2></div><div id="ta"></div>`;
  if (F3) { hud(`${ex.i + 1}. ${d.titulo}`, 'Examen'); anima(false); F3.sitio(d.id, { hechos: antesDe(d.id), doc: d, nombre: d.emisor?.nombre }); hojaVe(true); }
  let resp = null; const guarda = () => { if (resp) { ex.R[d.id] = resp(); ex.B = ex.B || {}; mem.set('nl-examen', ex); const b = m.querySelector(`[data-i="${ex.i}"]`); b?.classList.toggle('r', !!hay(ex.R[d.id])); } }, va = i => { guarda(); ex.i = i; mem.set('nl-examen', ex); examen(); arriba(); };
  const ult = ex.i === ex.docs.length - 1;
  resp = tarea($('ta'), d, { borr: ex.R[d.id]?.celdas, guarda: () => setTimeout(guarda), pie: `<div class="acc">${ex.i ? '<button class="bt" id="an">Anterior</button>' : ''}${ult ? '' : '<button class="bt p" id="si">Siguiente</button>'}<button class="bt ${ult ? 'p' : ''}" id="en">Entregar examen</button></div><div id="er"></div>` });
  for (const b of m.querySelectorAll('[data-i]')) b.onclick = () => va(+b.dataset.i); if ($('an')) $('an').onclick = () => va(ex.i - 1); if ($('si')) $('si').onclick = () => va(ex.i + 1);
  const entrega = async () => { guarda(); const r = await api('POST', '/examen/entregar', { clave: ex.clave, respuestas: ex.R }); ex = { res: r, docs: ex.docs }; mem.set('nl-examen', null); if (vista === 'examen') { escena(false); examen(); arriba(); } };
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
  $('m').innerHTML = `<div class="guia"><div class="cab"><h2>Guía rápida</h2><p>Lo que necesita para liquidar una nómina y un retiro en 2027.</p></div>
<h3>Cómo se trabaja</h3><ol><li>Toque a la persona que lo espera y lea lo que necesita.</li><li>En los casos, toque la respuesta. En los cuadros, complete las casillas en blanco.</li><li>Escriba los valores en pesos y sin centavos. Se aceptan diferencias pequeñas por aproximar.</li><li>Toque Revisar. Si algo falla, el simulador le dice qué revisar.</li></ol><p>El primer intento correcto vale 100 puntos; el segundo, 85; el tercero, 70; desde el cuarto, 55. Desde el segundo error puede ver la solución, y ese ejercicio queda en 0.</p>
${window.F3 ? `<p><button class="bt" id="s3">${F3 ? 'Usar sin la empresa en 3D' : 'Volver a la empresa en 3D'}</button></p>` : ''}
<h3>Valores de 2027</h3>${tabla(['Concepto', 'Valor'], [['Salario mínimo', '$1.927.746'], ['Auxilio de transporte, hasta dos salarios mínimos', '$294.254'], ['Jornada máxima', '42 horas a la semana'], ['Horas del mes para sacar la hora ordinaria', '210 horas'], ['UVT', '$55.673']])}<p>La UVT de 2027 es la del proyecto de resolución que publicó la DIAN el 25 de noviembre de 2026. Falta la resolución definitiva.</p>
<h3>Recargos</h3>${tabla(['Hora', 'Se paga'], [['Extra diurna', '125 %'], ['Extra nocturna', '175 %'], ['Recargo nocturno, de 7:00 p. m. a 6:00 a. m.', '35 %'], ['Recargo dominical y festivo, hasta el 30 de junio de 2027', '90 %'], ['Recargo dominical y festivo, desde el 1 de julio de 2027', '100 %']])}
<h3>Aportes</h3>${tabla(['Aporte', 'Trabajador', 'Empresa'], [['Salud', '4 %', '8,5 %, exonerada por quien gana menos de diez salarios mínimos'], ['Pensión', '4 %', '12 %'], ['Fondo de solidaridad, desde cuatro salarios mínimos', '1 % o más', 'No paga'], ['Riesgos laborales', 'No paga', 'De 0,522 % a 6,96 %'], ['Caja de compensación', 'No paga', '4 %'], ['SENA e ICBF', 'No paga', '5 %, con la misma exoneración']])}
<h3>Fórmulas</h3>${tabla(['Qué se busca', 'Cómo se calcula'], [['Hora ordinaria', 'Salario ÷ 210'], ['Cesantías', '(Salario + auxilio) × días ÷ 360'], ['Intereses sobre cesantías', 'Cesantías × días × 12 % ÷ 360'], ['Prima', '(Salario + auxilio) × días del semestre ÷ 360'], ['Vacaciones al retirarse', 'Salario × días ÷ 720'], ['Incapacidad por enfermedad común', 'Salario ÷ 30 × días × 2 ÷ 3, sin bajar del mínimo'], ['Indemnización, término indefinido', '30 días por el primer año y 20 por cada año siguiente'], ['Indemnización, término fijo', 'Salarios del tiempo que faltaba']])}
<h3>Alcance de la práctica</h3><p>Los casos ocurren en marzo de 2027, antes del 1 de abril, fecha en que empieza a regir la reforma pensional (Ley 2381 de 2024). Las indemnizaciones son de personas que ganan menos de diez salarios mínimos. Los valores se aproximan al peso. Las normas cambian: confirme la vigente antes de aplicarla en una empresa real.</p>
<h3>Fuentes</h3><ul>${F('Código Sustantivo del Trabajo, Secretaría del Senado', 'http://www.secretariasenado.gov.co/senado/basedoc/codigo_sustantivo_trabajo.html')}${F('Ley 2466 de 2025, reforma laboral', 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=260676')}${F('Salario mínimo y auxilio de transporte de 2027', 'https://www.elpais.com.co/colombia/oficializan-el-salario-minimo-y-el-auxilio-de-transporte-para-2027-asi-queda-el-ingreso-base-2312.html')}${F('Proyecto de resolución de la UVT 2027, DIAN', 'https://www.dian.gov.co/normatividad/Proyectosnormas/Proyecto-Resolucion-000000-de-25-11-2026.pdf')}${F('Pago de incapacidades, Ministerio de Salud', 'https://www.minsalud.gov.co/Normatividad_Nuevo/Concepto%20Jur%C3%ADdico%202024424001742752%20de%202024.pdf')}${F('Reforma pensional: sentencia C-264 de 2026', 'https://www.corteconstitucional.gov.co/relatoria/2026/C-264-26.htm')}</ul>
<p class="sello">Nómina y Liquidación es un producto de SkyNet Genesis. Ayuda: <a href="mailto:soporte@skynetgenesis.com">soporte@skynetgenesis.com</a>. <a href="terminos.html">Términos</a> y <a href="privacidad.html">privacidad</a>.</p><p class="sello">Personas en 3D: Microsoft Rocketbox (licencia MIT). Madera y mármol: ambientCG (CC0).</p></div>`;
  if ($('s3')) $('s3').onclick = () => { mem.set('nl-sin3d', F3 ? 1 : null); location.reload(); };
}

/* ---------- instalar ---------- */
let ev = null; const bi = $('inst'); if (matchMedia('(display-mode: standalone)').matches) bi.hidden = true;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; }); addEventListener('appinstalled', () => { bi.hidden = true; });
bi.onclick = async () => { if (ev) { ev.prompt(); ev = null; return; } modal('Instalar Nómina y Liquidación', 'En Chrome o Edge abra el menú del navegador y elija «Instalar». En iPhone toque Compartir y luego «Agregar a inicio».', 'Entendido', async () => {}); };
})();
