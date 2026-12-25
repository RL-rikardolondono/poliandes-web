/* Empresa Virtual · Simulador Profesional de Contabilidad General (SkyNet Genesis). Las soluciones y la nota las da el servidor. */
(() => {
'use strict';
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const P = n => n === '' || n == null ? '' : (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('es-CO'), M = n => n ? Math.round(n).toLocaleString('es-CO') : '';
const I = { trabajo: '<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/>', libros: '<path d="M4 5h16M12 5v15M7 9h2M7 13h2M15 9h2"/>', practica: '<path d="M4 8h12l-3-3M20 16H8l3 3"/>', examen: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', guia: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>', ok: '<path d="m5 13 4 4L19 7"/>', can: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', lista: '<path d="M4 6h16M4 12h16M4 18h10"/>' };
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const NAV = [['trabajo', 'Empresa'], ['libros', 'Libros'], ['practica', 'Práctica'], ['examen', 'Examen'], ['guia', 'Guía']];
let st = null, vista = 'trabajo', act = null, abierta = null, libro = 'diario', lib = null, ex = null, reloj = null, ocupado = false;
const mem = { get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const api = (m, p, b) => window.__ev(m, p, b), doc = id => st.docs.find(d => d.id === id), nom = c => (st.cat.get(String(c)) || {}).n || '';
const hecho = id => !!doc(id)?.resuelto;

const arriba = () => { scrollTo(0, 0); $('m').scrollTop = 0; };
/* ---------- la empresa en 3D (3d/escenas.js). Si el equipo no puede con ella, todo funciona en páginas ---------- */
let F3 = null, mini = false; const D3 = () => !!F3 && document.body.classList.contains('con3');
const hechos = () => new Set(st.docs.filter(d => d.resuelto).map(d => d.id)), antesDe = id => new Set(st.indice.slice(0, st.indice.findIndex(d => d.id === id)).map(d => d.id));
let FT = null; const enfoca = t => { FT = t; if (F3 && D3()) F3.foco(t); };
function hojaVe(v) { if (!F3) return; if (v && FT && $('m').querySelector('.fo')) setTimeout(() => enfoca(FT), 60); document.body.classList.toggle('sinh', !v); if (!v) document.body.classList.remove('alto'); hud(); margen(); }
function margen() { if (!F3) return; const h = document.body.classList.contains('sinh') || !D3(), a = innerWidth > 980, m = $('m'); F3.margen(h || !a ? 0 : -m.offsetWidth / 2, h || a ? 0 : -Math.min(m.offsetHeight, innerHeight * .62) / 2); }
function escena(v) { const b = document.body; if (!F3) return; b.classList.toggle('con3', v); F3.pausa(!v); if (!v) b.classList.remove('sinh', 'alto'); $('hud').hidden = !v; if (v) { hud(); margen(); } }
function hud(t, s2) { const h = $('hud'); if (!F3) return; if (t != null) { $('ht').textContent = t; $('hs').textContent = s2 || ''; } const o = document.body.classList.contains('sinh'); $('hv').textContent = innerWidth < 600 ? o ? 'Abrir' : 'Empresa' : o ? 'Abrir documento' : 'Ver la empresa'; $('hv').setAttribute('aria-label', o ? 'Abrir documento' : 'Ver la empresa'); $('hv').hidden = !!h.dataset.anim; $('ha').hidden = !h.dataset.anim; $('hm').innerHTML = `<svg class="ic" viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>${F3.mudo ? '<path d="m16 9.5 5 5m0-5-5 5"/>' : '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'}</svg>`; $('hm').setAttribute('aria-label', F3.mudo ? 'Activar sonido' : 'Quitar sonido'); }
const anima = b => { $('hud').dataset.anim = b ? 1 : ''; hud(); };
$('hl').onclick = () => { if (!st) return; if (vista !== 'trabajo') return; $('lat').classList.toggle('ab'); $('lat').scrollTop = 0; };
$('hv').onclick = () => { const o = document.body.classList.contains('sinh'); if (o && F3.abrir && document.querySelector('.et3.to')) return F3.abrir(); hojaVe(o); };
$('ha').onclick = () => F3.salta(); $('hm').onclick = () => { F3.sonido(); hud(); };
addEventListener('resize', () => { if (F3) { F3.mide(); margen(); } }); new ResizeObserver(() => margen()).observe($('m'));
$('m').addEventListener('focusin', e => { if (D3() && innerWidth <= 980 && /^(INPUT|SELECT)$/.test(e.target.tagName)) document.body.classList.add('alto'); });
$('alt').onclick = () => document.body.classList.toggle('alto');

const saldosDe = docs => { const S = {}; for (const d of docs) for (const l of d.resuelto?.lineas || []) S[l.c] = (S[l.c] || 0) + (l.l === 'D' ? l.v : -l.v); return S; }, producto = () => st.docs.find(d => d.id === 'c1')?.items?.[0]?.[0] || st.docs.map(d => d.items?.map(i => i[0]).join(' ') || '').join(' ').match(/silla|archivador|mesa de reuniones|escritorio ejecutivo/i)?.[0];

/* ---------- arranque ---------- */
window.__inicia = async () => {
  $('m').innerHTML = '<div class="abre"><b>Abriendo la empresa</b><i></i></div>';
  const con = (() => { try { const c = document.createElement('canvas').getContext('webgl2'); c?.getExtension('WEBGL_lose_context')?.loseContext(); return !!c; } catch (e) { return false; } })();
  if (con && !F3 && !mem.get('ev-sin3d')) { const ok = await Promise.race([window.F3?.listo || new Promise(r => { const t0 = Date.now(), t = setInterval(() => { if (window.F3) { clearInterval(t); window.F3.listo.then(r); } else if (Date.now() - t0 > 20000) { clearInterval(t); r(false); } }, 80); }), new Promise(r => setTimeout(() => r(false), 40000))]); if (ok) { F3 = window.F3; document.body.classList.add('tres'); } }
  if (mem.get('ev-sin3d')) F3 = null;
  try {
    const demo = !!window.__demo, r = await api('GET', demo ? '/demo' : '/estado');
    st = { ...r, demo, cat: new Map(r.catalogo.map(c => [c.c, c])) };
    if (demo) st.siguiente = r.docs[0].id;
    act = st.siguiente || st.docs[st.docs.length - 1].id; abierta = doc(act).etapa; ir('trabajo');
    const e = mem.get('ev-examen'); if (!demo && e && e.fin > Date.now() && e.quien === window.__quien()) ex = e; else if (e && !demo) mem.set('ev-examen', null);
  } catch (e) { $('m').innerHTML = `<div class="vac"><p>${esc(e.message)}</p><button class="bt p" id="re">Reintentar</button></div>`; $('re').onclick = () => window.__inicia(); }
};
addEventListener('popstate', () => { if (st && vista !== 'trabajo' && !history.state?.ev) ir('trabajo'); });
function ir(v) { if (v !== 'trabajo' && !history.state?.ev) history.pushState({ ev: 1 }, ''); else if (v === 'trabajo' && history.state?.ev) { vista = v; history.back(); } vista = v; clearInterval(reloj); $('lat').classList.remove('ab'); $('lat').style.display = v === 'trabajo' ? '' : 'none'; document.querySelector('.marco').style.gridTemplateColumns = v === 'trabajo' ? '' : 'minmax(0,1fr)'; navega(); escena(v === 'trabajo' || v === 'practica' && !st.demo || v === 'examen' && !!ex?.docs && !ex.res); ({ trabajo, libros, practica, examen, guia })[v](); arriba(); }
function navega() { $('nav').innerHTML = NAV.map(([k, t]) => `<button type="button" data-n="${k}" aria-current="${k === vista}">${ic(k)}<span>${t}</span></button>`).join(''); for (const b of $('nav').children) b.onclick = () => st && ir(b.dataset.n); }
navega();

/* ---------- lateral ---------- */
function lateral() {
  const n = st.docs.filter(d => d.resuelto).length, tot = st.indice.length;
  $('lat').innerHTML = `<button class="bt cer" id="cer">${ic('x')}Cerrar</button><div class="emp"><b>${esc(st.empresa.nombre)}</b><span>${esc(st.empresa.sector)}</span><div class="pg"><i style="width:${n / tot * 100}%"></i></div><span>${n} de ${tot} documentos${!st.demo && n ? ` · promedio ${st.promedio}` : ''}</span></div>` +
    st.etapas.map((e, i) => { const ds = st.indice.filter(d => d.etapa === e.id), h = ds.filter(d => hecho(d.id)).length, ls = h === ds.length, ab = abierta === e.id;
      return `<button class="et ${ls ? 'lista' : ds.some(d => d.id === st.siguiente) ? 'act' : ''}" data-e="${e.id}" aria-expanded="${ab}"><span class="n">${ls ? ic('ok') : i + 1}</span>${esc(e.n)}<em>${h}/${ds.length}</em></button>` + (ab ? `<ul class="dcs">${ds.map(d => { const hh = hecho(d.id), ab2 = hh || d.id === st.siguiente, cand = st.demo && !st.libres.includes(d.id); return `<li><button data-d="${d.id}" class="${ab2 ? 'h' : ''}" aria-current="${d.id === act}" ${!ab2 && !cand ? 'title="Se abre al registrar los anteriores"' : ''}>${esc(d.titulo)}${hh ? ic('ok') : !ab2 ? ic('can') : ''}</button></li>`; }).join('')}</ul>` : ''); }).join('') +
    (st.demo ? '' : '<p style="padding:14px 8px 0"><button class="lk" id="nue">Empezar otra empresa</button></p>');
  for (const b of $('lat').querySelectorAll('[data-e]')) b.onclick = () => { abierta = abierta === b.dataset.e ? null : b.dataset.e; lateral(); };
  for (const b of $('lat').querySelectorAll('[data-d]')) b.onclick = () => { const id = b.dataset.d; if (st.demo && !st.libres.includes(id)) return window.__comprar(); if (!hecho(id) && id !== st.siguiente) { const f = st.siguiente; return modal('Este documento todavía está cerrado', `Los documentos se abren en orden, como en una empresa real. Primero registre «${st.indice.find(x => x.id === f).titulo}».`, 'Ir a ese documento', async () => { act = f; abierta = doc(f).etapa; $('lat').classList.remove('ab'); trabajo(); arriba(); }); } act = id; $('lat').classList.remove('ab'); trabajo(); arriba(); };
  $('cer').onclick = () => $('lat').classList.remove('ab');
  if ($('nue')) $('nue').onclick = () => modal('Empezar otra empresa', 'Se crea una empresa con valores nuevos y se borra el avance de la actual. Los resultados de sus exámenes se conservan.', 'Empezar otra', async () => { await api('POST', '/reiniciar', {}); mem.set('ev-borr', null); await window.__inicia(); });
}
function modal(t, p, si, f) { const d = document.createElement('div'); d.className = 'md'; d.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${esc(t)}"><h3>${esc(t)}</h3><p>${esc(p)}</p><div class="acc"><button class="bt p" data-s>${esc(si)}</button><button class="bt" data-n>Cancelar</button></div></div>`; document.body.append(d); const c = () => d.remove(); d.querySelector('[data-n]').onclick = c; d.onkeydown = e => { if (e.key === 'Escape') c(); }; d.querySelector('[data-n]').focus(); d.querySelector('[data-s]').onclick = async e => { e.target.disabled = true; try { await f(); c(); } catch (x) { e.target.disabled = false; d.querySelector('p').textContent = x.message; } }; }

/* ---------- documentos ---------- */
const tabla = (cols, filas, cl = '') => `<div class="rs"><table class="tb ${cl}"><thead><tr>${cols.map((c, i) => `<th class="${filas.some(f => typeof f[i] === 'number') ? 'd' : ''}">${esc(c)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(x => `<td class="${typeof x === 'number' ? 'd' : ''}">${typeof x === 'number' ? P(x) : esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function hoja(d) {
  const q = d.items?.some(i => i[1] != null);
  return `<article class="hoja" aria-label="${esc(d.nombre)}"><div class="enc"><div class="em"><b>${esc(d.emisor.nombre)}</b><span>NIT ${esc(d.emisor.nit)}</span></div><div class="nu"><b>${esc(d.nombre)}</b><span>${esc(d.numero)}</span><span>${esc(d.fecha)}</span></div></div>
  ${d.partes?.length ? `<dl>${d.partes.map(p => `<dt>${esc(p[0])}</dt><dd>${esc(p[1])}</dd>`).join('')}</dl>` : ''}
  ${d.items ? `<table class="tb"><thead><tr><th>Concepto</th>${q ? '<th class="d">Cant.</th><th class="d">Valor unitario</th>' : ''}<th class="d">Valor</th></tr></thead><tbody>${d.items.map(i => `<tr><td>${esc(i[0])}</td>${q ? `<td class="d">${i[1] ?? ''}</td><td class="d">${P(i[2])}</td>` : ''}<td class="d">${P(i[3])}</td></tr>`).join('')}</tbody></table>` : ''}
  ${d.totales?.length ? `<div class="tot">${d.totales.map(t => `<div><span>${esc(t[0])}</span><span>${P(t[1])}</span></div>`).join('')}</div>` : ''}
  ${d.notas?.length ? `<ul class="nts">${d.notas.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}<p class="sello">Documento de práctica, con empresas ficticias.</p></article>`;
}
const apoyos = d => (d.apoyos || []).map(a => `<details class="ap" open><summary>${esc(a.t)}</summary>${tabla(a.cols, a.filas)}</details>`).join('');

/* ---------- comprobante: cuentas, débitos y créditos ---------- */
const entero = s => String(s).replace(/,\d{0,2}$/, '').replace(/^\s*\$?\s*(\d+)\.\d{1,2}$/, (m, a) => a.length > 3 ? a : m), leeN = s => +entero(s).replace(/\D/g, '') || 0, cola = s => (/\d(,\d{0,2})$/.exec(s) || [])[1] || '';
function comprobante(el, ini, cambio) {
  let F = (ini?.length ? ini : [{}, {}]).map(x => ({ c: x.c || '', t: x.c ? `${x.c} ${nom(x.c)}` : x.t || '', d: x.l === 'D' ? x.v : x.d || 0, h: x.l === 'C' ? x.v : x.h || 0 }));
  el.innerHTML = `<div class="fil tit" aria-hidden="true"><span>Cuenta</span><span>Débito</span><span>Crédito</span></div><div data-f></div><button type="button" class="lk" data-mas>+ Agregar cuenta</button><div class="sum"><div class="l"><span>Sumas</span><span data-l="Débitos" data-sd></span><span data-l="Créditos" data-sc></span><span></span></div><div class="bal"><i></i><i></i></div><div class="est" role="status"></div></div>`;
  const caja = el.querySelector('[data-f]'), lee = () => F.filter(x => x.c || x.t || x.d || x.h).flatMap(x => [...(x.d ? [{ c: x.c || x.t.slice(0, 6) || '?', l: 'D', v: x.d }] : []), ...(x.h ? [{ c: x.c || x.t.slice(0, 6) || '?', l: 'C', v: x.h }] : [])]);
  const suma = () => { const d = F.reduce((a, x) => a + x.d, 0), h = F.reduce((a, x) => a + x.h, 0), m = Math.max(d, h, 1), b = el.querySelector('.bal'), e = el.querySelector('.est'), ok = d === h && d > 0; el.querySelector('[data-sd]').textContent = P(d); el.querySelector('[data-sc]').textContent = P(h); b.children[0].style.width = d / m * 100 + '%'; b.children[1].style.width = h / m * 100 + '%'; b.classList.toggle('ok', ok); e.classList.toggle('ok', ok); e.textContent = ok ? 'El asiento cuadra' : d || h ? `Diferencia: ${P(Math.abs(d - h))}` : 'Débitos y créditos deben sumar lo mismo. Escriba los valores en pesos, sin centavos.'; cambio?.(F.map(x => ({ ...x }))); };
  const pinta = foco => { caja.innerHTML = '';
    F.forEach((x, i) => { const r = document.createElement('div'); r.className = 'fil'; r.innerHTML = `<div class="cb"><input class="in" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-label="Cuenta, línea ${i + 1}" placeholder="Código o nombre" autocomplete="off" spellcheck="false" value="${esc(x.t)}"></div><div class="cv" data-l="Débito"><input class="in v" inputmode="numeric" aria-label="Débito, línea ${i + 1}" value="${M(x.d)}"></div><div class="cv" data-l="Crédito"><input class="in v" inputmode="numeric" aria-label="Crédito, línea ${i + 1}" value="${M(x.h)}"></div><button type="button" class="qt" aria-label="Quitar línea ${i + 1}">${ic('x')}</button>`;
      const [ci, di, hi] = r.querySelectorAll('input'); combo(ci, r.querySelector('.cb'), x, () => { r.classList.remove('mal'); suma(); }, () => (x.h ? hi : di).focus());
      const val = (a, b, k, o) => { a.oninput = () => { const fin = a.value.length - a.selectionStart; const cl = cola(a.value); x[k] = Math.min(leeN(a.value), 1e12); a.value = M(x[k]) + (x[k] ? cl : ''); const p = Math.max(0, a.value.length - fin); a.setSelectionRange(p, p); if (x[k] && x[o]) { x[o] = 0; b.value = ''; } r.classList.remove('mal'); suma(); }; a.onblur = () => { a.value = M(x[k]); }; a.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (i === F.length - 1) { F.push({ c: '', t: '', d: 0, h: 0 }); pinta(i + 1); } else caja.children[i + 1].querySelector('input').focus(); } }; };
      val(di, hi, 'd', 'h'); val(hi, di, 'h', 'd'); r.querySelector('.qt').onclick = () => { F.splice(i, 1); if (!F.length) F.push({ c: '', t: '', d: 0, h: 0 }); pinta(Math.min(i, F.length - 1)); }; caja.append(r); });
    if (foco != null) caja.children[foco].querySelector('input').focus(); suma(); };
  el.querySelector('[data-mas]').onclick = () => { F.push({ c: '', t: '', d: 0, h: 0 }); pinta(F.length - 1); }; pinta();
  return { lee, marca: cs => [...caja.children].forEach((r, i) => r.classList.toggle('mal', !!cs?.[F[i].c])) };
}
let nl = 0; const sin = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function combo(inp, caja, x, cambio, sigue) {
  let ul = null, ops = [], k = 0; const id = 'ls' + ++nl;
  const cierra = () => { ul?.remove(); ul = null; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); };
  const pon = o => { x.c = o.c; x.t = `${o.c} ${o.n}`; inp.value = x.t; cierra(); cambio(); };
  const marca = () => { [...ul.children].forEach((l, i) => l.setAttribute('aria-selected', i === k)); inp.setAttribute('aria-activedescendant', id + k); ul.children[k]?.scrollIntoView({ block: 'nearest' }); };
  const abre = todo => { const q = todo ? '' : sin(inp.value).trim(), w = q.split(/\s+/).filter(Boolean); const nu = /^\d+$/.test(q), pal = w.filter(y => !/^(de|la|el|los|las|y|a|en|del)$/.test(y)), pun = o => { const a = sin(o.n), z = ` ${o.s || ''}`; return (z.includes(' ' + q) ? 6 : 0) + (a.startsWith(q) ? 5 : 0) + (a.includes(q) ? 3 : 0) + (pal.every(y => (a + z).includes(y)) ? 2 : 0); }; ops = [...st.cat.values()].filter(o => { const t = sin(`${o.c} ${o.n} ${o.d} ${o.s || ''}`); return nu ? o.c.startsWith(q.slice(0, 4)) : (pal.length ? pal : w).every(y => t.includes(y)); }); if (q && !nu) ops.sort((a, b) => pun(b) - pun(a)); k = 0; cierra(); if (!ops.length) { if (!q) return; ul = document.createElement('ul'); ul.className = 'ls'; ul.innerHTML = '<li style="cursor:default">No hay cuentas con esa palabra. Pruebe con otra o búsquela en Libros, Plan de cuentas.</li>'; ul.onpointerdown = e => e.preventDefault(); caja.append(ul); return; } ul = document.createElement('ul'); ul.className = 'ls'; ul.setAttribute('role', 'listbox'); ul.innerHTML = ops.map((o, i) => `<li role="option" id="${id + i}"><b>${o.c}</b><span>${esc(o.n)}<small>${esc(o.clase)}. ${esc(o.d)}</small></span></li>`).join(''); caja.append(ul); inp.setAttribute('aria-expanded', 'true'); [...ul.children].forEach((l, i) => { l.onpointerdown = e => e.preventDefault(); l.onclick = () => { pon(ops[i]); sigue(); }; }); marca(); };
  inp.onfocus = () => inp.select(); inp.onclick = () => ul || abre(!!x.c); inp.oninput = () => { x.c = ''; x.t = inp.value; const o = st.cat.get(inp.value.trim()); abre(); if (o) x.c = o.c; cambio(); };
  inp.onblur = () => { const o = st.cat.get(inp.value.trim().slice(0, 4)); if (o) { x.c = o.c; x.t = `${o.c} ${o.n}`; inp.value = x.t; cambio(); } cierra(); };
  inp.onkeydown = e => { if (e.key === 'Escape' && ul) { e.stopPropagation(); return cierra(); } if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!ul) return abre(true); if (!ops.length) return; k = (k + (e.key === 'ArrowDown' ? 1 : -1) + ops.length) % ops.length; return marca(); } if (e.key === 'Enter') { e.preventDefault(); if (ul && ops[k]) { pon(ops[k]); } sigue(); } };
}
/* ---------- cuadros con casillas ---------- */
function cuadro(el, d, ini, cambio) {
  const V = { ...(ini || {}) }; const hay = d.filas.some(f => f.length > 3);
  el.innerHTML = `<div class="rs"><table class="tb ${hay ? 'kx' : ''}"><thead><tr>${d.cols.map((c, i) => `<th class="${i > (hay ? 1 : 0) ? 'd' : ''}">${esc(c)}</th>`).join('')}</tr></thead><tbody>${d.filas.map(f => `<tr>${f.map((x, i) => x && typeof x === 'object' ? `<td class="d"><input class="cel" inputmode="numeric" data-k="${x.k}" aria-label="${esc(f[hay ? 1 : 0])}: ${esc(d.cols[i])}" value="${V[x.k] != null ? (+V[x.k]).toLocaleString('es-CO') : ''}"></td>` : typeof x === 'number' ? `<td class="d">${/nidades/.test(d.cols[i]) ? x.toLocaleString('es-CO') : P(x)}</td>` : `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const C = [...el.querySelectorAll('.cel')]; C.forEach((c, i) => { c.oninput = () => { const cl = cola(c.value), s = entero(c.value).replace(/\D/g, ''), fin = c.value.length - c.selectionStart; if (s === '') delete V[c.dataset.k]; else V[c.dataset.k] = Math.min(+s, 1e12); c.value = s === '' ? '' : V[c.dataset.k].toLocaleString('es-CO') + cl; const p = Math.max(0, c.value.length - fin); c.setSelectionRange(p, p); c.classList.remove('mal'); cambio?.({ ...V }); }; c.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); C[i + 1]?.focus(); } }; c.onblur = () => { c.value = V[c.dataset.k] == null ? '' : V[c.dataset.k].toLocaleString('es-CO'); }; });
  return { lee: () => ({ ...V }), marca: ks => C.forEach(c => c.classList.toggle('mal', !!ks?.includes(c.dataset.k))) };
}
function resuelto(d, s) {
  if (s.lineas) return `<table class="tb por"><thead><tr><th>Cuenta</th><th class="d">Débito</th><th class="d">Crédito</th></tr></thead><tbody>${s.lineas.map(l => `<tr class="${l.l === 'C' ? 'h' : ''}"><td style="white-space:normal"><div class="cu"><b>${esc(l.c)}</b> ${esc(nom(l.c))}<small>${esc(l.p)}</small></div></td><td class="d">${l.l === 'D' ? P(l.v) : ''}</td><td class="d">${l.l === 'C' ? P(l.v) : ''}</td></tr>`).join('')}<tr><td><b>Sumas iguales</b></td><td class="d"><b>${P(s.lineas.reduce((a, l) => a + (l.l === 'D' ? l.v : 0), 0))}</b></td><td class="d"><b>${P(s.lineas.reduce((a, l) => a + (l.l === 'C' ? l.v : 0), 0))}</b></td></tr></tbody></table>`;
  return `${tabla(d.cols, d.filas.map(f => f.map(x => x && typeof x === 'object' ? s.celdas[x.k] : x)).map(f => f.map((x, i) => typeof x === 'number' && /nidades/.test(d.cols[i]) ? x.toLocaleString('es-CO') : x)))}<p style="margin:14px 0 0">${esc(s.porque)}</p>`;
}
const errores = r => `<div class="av" role="alert"><b>Revise el registro</b><ul>${r.errores.slice(0, 7).map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`;

/* Tarea completa: documento a la izquierda, registro a la derecha. o: {borr, guarda, revisa(resp,ver), pie, pista, puedeVer} */
function tarea(cont, d, o) {
  const cu = !!d.filas;
  cont.innerHTML = `<div class="mesa ${cu ? 'uno' : ''}">${cu ? d.apoyos?.length ? `<div class="apo">${apoyos(d)}</div>` : '' : hoja(d)}<section class="comp" aria-label="Registro">${o.res ? '' : `<h3>${cu ? esc(d.nombre) : 'Comprobante contable'}</h3><p class="tar">${esc(d.tarea)}${cu && d.notas?.length ? ' ' + esc(d.notas.join(' ')) : ''}</p>${d.id === 'a1' ? '<div class="av pi" style="margin:0 0 18px"><b>Cómo se registra</b><ol style="margin:0;padding-left:19px"><li>En la primera línea escriba <b style="display:inline">banco</b> y elija 1110 Bancos: allí entró el dinero.</li><li>Escriba el total del documento en Débito.</li><li>En la segunda línea busque la cuenta del capital y escriba el mismo valor en Crédito.</li><li>Cuando las dos sumas sean iguales, toque Registrar.</li></ol></div>' : ''}`}<div data-c></div><div data-a></div></section></div>`;
  const c = cont.querySelector('[data-c]'), a = cont.querySelector('[data-a]');
  if (o.res) { c.innerHTML = `<h3 style="margin-bottom:12px">${cu ? esc(d.nombre) : 'Asiento registrado'}</h3>` + resuelto(d, o.res); a.innerHTML = o.pie || ''; return null; }
  const w = cu ? cuadro(c, d, o.borr, o.guarda) : comprobante(c, o.borr, o.guarda), resp = () => cu ? { celdas: w.lee() } : { lineas: w.lee() };
  if (!o.revisa) { a.innerHTML = o.pie || ''; return resp; }
  a.innerHTML = `<div class="acc"><button class="bt p" data-r>${cu ? 'Revisar cuadro' : 'Registrar'}</button>${d.pista ? '<button class="bt" data-p>Ver pista</button>' : ''}<button class="bt" data-v hidden>Ver solución</button></div><div data-m aria-live="polite"></div>`;
  const m = a.querySelector('[data-m]'), bv = a.querySelector('[data-v]'), br = a.querySelector('[data-r]'); bv.hidden = !o.puedeVer;
  if (d.pista) a.querySelector('[data-p]').onclick = () => { if (!a.querySelector('.pi')) a.querySelector('.acc').insertAdjacentHTML('afterend', `<div class="av pi">${esc(d.pista)}</div>`); };
  const manda = async ver => { if (ocupado) return; ocupado = true; br.disabled = bv.disabled = true; const tx = br.textContent; br.textContent = 'Revisando…'; m.innerHTML = ''; try { const r = await o.revisa(resp(), ver); if (r && !r.ok) { m.innerHTML = errores(r); w.marca(cu ? r.mal : r.cuentas); if (r.puedeVer) bv.hidden = false; m.firstChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } } catch (e) { m.innerHTML = `<div class="av" role="alert">${esc(e.message)}</div>`; } ocupado = false; br.disabled = bv.disabled = false; br.textContent = tx; };
  br.onclick = () => manda(false); bv.onclick = () => manda(true); return resp;
}

/* ---------- empresa ---------- */
function trabajo(msg, quieta) {
  if (F3 && !document.body.classList.contains('con3')) escena(true); lateral(); const d = doc(act), e = st.etapas.find(x => x.id === d.etapa), ds = st.indice.filter(x => x.etapa === e.id), i = ds.findIndex(x => x.id === d.id), m = $('m');
  m.innerHTML = `<button class="bt men" id="men">${ic('lista')}Etapas y documentos</button><div class="cab"><h2>${esc(d.titulo)}</h2><p>${esc(e.n)}, documento ${i + 1} de ${ds.length}</p></div>${msg || ''}${i === 0 && !(F3 && d.resuelto) ? `<div class="idea"><b>${esc(e.d)}</b>${esc(e.idea)}</div>` : ''}<div id="ta"></div>`;
  if (F3) { hud(d.titulo, `${e.n}, ${i + 1} de ${ds.length}`); anima(false); if (!quieta) { F3.sitio(d.id, { hechos: hechos(), saldos: saldosDe(st.docs), producto: producto(), doc: d, nombre: st.empresa.nombre }); if (d.resuelto) hojaVe(true); else { hojaVe(false); anima(true); F3.llega(d.id).then(x => { if (x) { anima(false); hojaVe(true); } }); setTimeout(() => { if (act === d.id && vista === 'trabajo' && !d.resuelto) anima(false); }, 1200); } } else { hojaVe(true); setTimeout(arriba); } }
  $('men').onclick = () => { $('lat').classList.add('ab'); $('lat').scrollTop = 0; $('cer').focus(); };
  if (d.resuelto) {
    const r = d.resuelto, sig = st.siguiente, ult = st.demo && !sig;
    const pie = `<div class="acc fija">${sig ? `<button class="bt p" id="sg">Siguiente documento</button>` : ult ? '<button class="bt p" id="co">Comprar el acceso completo</button>' : '<button class="bt p" id="lb">Ver los libros</button>'}${sig || ult ? '<button class="bt" id="lb">Ver los libros</button>' : '<button class="bt" id="xa">Presentar el examen</button>'}</div>`; void r;
    tarea($('ta'), d, { res: d.resuelto, pie }); if (F3) m.append(m.querySelector('.acc.fija')); const b = (i, f) => { if ($(i)) $(i).onclick = f; };
    b('sg', () => { act = sig; abierta = doc(sig).etapa; trabajo(); arriba(); $('m').focus({ preventScroll: true }); }); b('lb', () => ir('libros')); b('xa', () => ir('examen')); b('co', () => window.__comprar()); return;
  }
  const kb = 'ev-borr', bo = mem.get(kb), n0 = st.intentos?.doc === d.id ? st.intentos.n : 0; let n = n0;
  tarea($('ta'), d, { borr: bo && bo.d === d.id && bo.e === st.empresa.nombre + !!st.demo ? bo.v : null, guarda: v => mem.set(kb, { d: d.id, e: st.empresa.nombre + !!st.demo, v }), puedeVer: n >= 2,
    revisa: async (resp, ver) => {
      let r; try { r = await api('POST', (st.demo ? '/demo' : '') + '/revisar', { doc: d.id, ...resp, ver }); } catch (e) { if (e.s !== 409) throw e; await window.__inicia(); modal('Ya estaba registrado', 'Ese documento se registró en otra ventana o equipo. Lo llevamos al siguiente.', 'Continuar', async () => {}); return null; }
      if (!r.ok && !(st.demo && ver)) { F3?.mal(); n = st.demo ? n + 1 : r.intentos; st.intentos = { doc: d.id, n }; return { ...r, puedeVer: n >= 2 }; }
      mem.set(kb, null); const visto = ver; let t;
      if (st.demo) { d.resuelto = { ...r.solucion }; st.siguiente = st.libres.find(x => !hecho(x)) || null; t = visto ? 'Esta es la solución. Lea el porqué de cada línea.' : 'Registro correcto. Ya está en los libros.'; if (!st.siguiente) t += ' Terminó la demostración: con el acceso completo sigue con los 34 documentos restantes, la práctica libre y el examen con nota.'; }
      else { for (const x of r.docs) { const k = st.docs.findIndex(y => y.id === x.id); k < 0 ? st.docs.push(x) : st.docs[k] = x; } st.siguiente = r.siguiente; st.promedio = r.promedio; st.intentos = {}; t = visto ? 'Esta es la solución. Lea el porqué de cada línea; el documento quedó en 0 puntos.' : `Registro correcto: ${r.puntos} puntos. Ya está en los libros.`; if (r.fin) t += ` Terminó la contabilidad del mes con un promedio de ${r.promedio}.`; }
      if (F3 && !visto) { const s = r.solucion || {}; hojaVe(false); anima(true); const si = await F3.logra(d.id, { lineas: s.lineas, filas: d.filas?.map(f => { const x = f.find(y => y?.k); return [f[0], x ? s.celdas[x.k] : f[1]]; }), saldos: saldosDe(st.docs) }); anima(false); if (!si) return null; }
      trabajo(`<div class="av ${visto ? 'pi' : 'ok'}" role="status">${esc(t)}</div>`, F3 && !visto); return null;
    } });
}

/* ---------- libros ---------- */
const asientos = () => st.docs.filter(d => d.resuelto?.lineas);
const saldos = () => { const S = {}; for (const d of asientos()) for (const l of d.resuelto.lineas) { const x = S[l.c] ||= { d: 0, h: 0, m: [] }; x[l.l === 'D' ? 'd' : 'h'] += l.v; x.m.push([d, l]); } return S; };
function csv(n, F) { const b = new Blob(['\ufeff' + F.map(f => f.map(x => `"${String(x ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4e3); }
function libros() {
  const m = $('m'), S = saldos(), L = asientos(), T = [['diario', 'Libro diario'], ['mayor', 'Libro mayor'], ['balance', 'Balance de comprobación'], ['puc', 'Plan de cuentas']];
  m.innerHTML = `<div class="cab"><h2>Libros de ${esc(st.empresa.nombre)}</h2><p>Se llenan solos con cada documento que usted registra bien.</p></div><div class="pes" role="tablist">${T.map(([k, t]) => `<button role="tab" data-l="${k}" aria-selected="${k === libro}">${t}</button>`).join('')}</div><div id="lc"></div>`;
  for (const b of m.querySelectorAll('[data-l]')) b.onclick = () => { libro = b.dataset.l; libros(); };
  const c = $('lc'); if (!L.length && libro !== 'puc') { c.innerHTML = '<div class="vac"><p>Todavía no hay registros. Registre el primer documento y vuelva aquí.</p><button class="bt p" id="vt">Ir al documento</button></div>'; $('vt').onclick = () => ir('trabajo'); return; }
  if (libro === 'diario') { c.innerHTML = `<p><button class="bt" id="cs">Descargar para Excel</button></p><div class="caja">${L.map((d, i) => `<div class="asi"><h3>${i + 1}. ${esc(d.titulo)}</h3><p>${esc(d.fecha)}, ${esc(d.nombre)} ${esc(d.numero)}</p><div class="rs"><table class="tb"><thead><tr><th>Cuenta</th><th class="d">Débito</th><th class="d">Crédito</th></tr></thead><tbody>${d.resuelto.lineas.map(l => `<tr><td${l.l === 'C' ? ' style="padding-left:22px"' : ''}>${l.c} ${esc(nom(l.c))}</td><td class="d">${l.l === 'D' ? P(l.v) : ''}</td><td class="d">${l.l === 'C' ? P(l.v) : ''}</td></tr>`).join('')}</tbody></table></div></div>`).join('')}</div>`; $('cs').onclick = () => csv('libro-diario.csv', [['Asiento', 'Fecha', 'Documento', 'Cuenta', 'Nombre', 'Débito', 'Crédito'], ...L.flatMap((d, i) => d.resuelto.lineas.map(l => [i + 1, d.fecha, d.numero, l.c, nom(l.c), l.l === 'D' ? l.v : '', l.l === 'C' ? l.v : '']))]); }
  if (libro === 'mayor') c.innerHTML = `<div class="tc">${Object.keys(S).sort().map(k => { const x = S[k], s = x.d - x.h, lado = l => x.m.filter(y => y[1].l === l).map(([d, y]) => `<p><span>${esc(d.numero)}</span>${P(y.v)}</p>`).join(''); return `<section class="t"><h3>${k} ${esc(nom(k))}</h3><div class="g"><div>${lado('D')}</div><div>${lado('C')}</div></div><div class="sa"><span>${s ? 'Saldo ' + (s > 0 ? 'débito' : 'crédito') : 'Saldo'}</span><span>${P(Math.abs(s))}</span></div></section>`; }).join('')}</div>`;
  if (libro === 'balance') { const F = Object.keys(S).sort().map(k => [k, nom(k), S[k].d, S[k].h, Math.max(0, S[k].d - S[k].h) || '', Math.max(0, S[k].h - S[k].d) || '']), t = [2, 3, 4, 5].map(i => F.reduce((a, f) => a + (+f[i] || 0), 0)), H = ['Cuenta', 'Nombre', 'Movimiento débito', 'Movimiento crédito', 'Saldo débito', 'Saldo crédito']; c.innerHTML = `<p><button class="bt" id="cs">Descargar para Excel</button></p><div class="caja">${tabla(H, [...F, ['', 'Sumas iguales', ...t]])}</div>`; $('cs').onclick = () => csv('balance-de-comprobacion.csv', [H, ...F, ['', 'Sumas iguales', ...t]]); }
  if (libro === 'puc') { c.innerHTML = `<p style="max-width:440px"><input class="in" id="bu" type="search" placeholder="Busque por código o nombre" aria-label="Buscar cuenta"></p><div class="caja" id="pc"></div><p class="sello">Selección del Plan Único de Cuentas para Comerciantes (Decreto 2650 de 1993), a nivel de cuenta.</p>`; const f = () => { const q = sin($('bu').value), R = [...st.cat.values()].filter(o => sin(`${o.c} ${o.n} ${o.d} ${o.s || ''}`).includes(q)); $('pc').innerHTML = R.length ? tabla(['Cuenta', 'Nombre', 'Clase', 'Aumenta al', 'Qué registra'], R.map(o => [o.c, o.n, o.clase, o.nat === 'D' ? 'Débito' : 'Crédito', o.d])) : '<p>No hay cuentas con ese nombre.</p>'; }; $('bu').oninput = f; f(); }
}

/* ---------- práctica libre ---------- */
let filtro = '';
function cerrado(t, p) { $('m').innerHTML = `<div class="cab"><h2>${t}</h2><p>${p}</p></div><div class="vac"><p>Esta parte viene con el acceso completo.</p><button class="bt p" id="co">Comprar</button></div>`; $('co').onclick = () => window.__comprar(); }
async function practica() {
  if (st.demo) return cerrado('Práctica libre', 'Documentos sueltos con valores nuevos cada vez, para repasar el tema que necesite.');
  const m = $('m'), E = st.etapas.filter(e => e.id !== 'cierre'); m.innerHTML = `<div class="cab"><h2>Práctica libre</h2><p>Documentos sueltos con valores nuevos cada vez. No cambian los libros de su empresa ni su promedio.</p></div><div class="chips">${[{ id: '', n: 'Todos los temas' }, ...E].map(e => `<button data-f="${e.id}" aria-pressed="${filtro === e.id}">${esc(e.n)}</button>`).join('')}</div><div id="ta"></div>`;
  for (const b of m.querySelectorAll('[data-f]')) b.onclick = () => { filtro = b.dataset.f; lib = null; practica(); };
  if (!lib) { $('ta').innerHTML = '<p class="vac">Preparando el documento…</p>'; const f = filtro; try { const r = await api('GET', '/libre' + (f ? '?etapa=' + f : '')); if (vista !== 'practica' || f !== filtro) return; lib = r; } catch (e) { if (vista === 'practica') $('ta').innerHTML = `<p class="vac">${esc(e.message)}</p>`; return; } }
  if (F3) { hud(lib.doc.titulo, 'Práctica libre'); anima(false); F3.sitio(lib.doc.id, { hechos: antesDe(lib.doc.id), producto: lib.doc.items?.[0]?.[0], doc: lib.doc, nombre: lib.empresa?.nombre }); hojaVe(true); }
  let n = 0; const l = lib, fin = (s, msg) => { tarea($('ta'), l.doc, { res: s, pie: msg + '<div class="acc"><button class="bt p" id="ot">Otro documento</button></div>' }); $('ot').onclick = () => { lib = null; practica(); arriba(); }; };
  tarea($('ta'), l.doc, { revisa: async (resp, ver) => { const r = await api('POST', '/libre', { clave: l.clave, ...resp, ver }); if (r.solucion) { if (F3 && !ver) { const q = l; hojaVe(false); anima(true); await F3.logra(l.doc.id, { lineas: r.solucion.lineas, celdas: r.solucion.celdas }); anima(false); if (vista !== 'practica' || lib !== q) return null; hojaVe(true); } fin(r.solucion, `<div class="av ${ver ? 'pi' : 'ok'}" role="status">${ver ? 'Esta es la solución. Lea el porqué de cada línea.' : 'Registro correcto.'}</div>`); return null; } return { ...r, puedeVer: ++n >= 1 }; } });
}

/* ---------- examen ---------- */
function examen() {
  if (st.demo) return cerrado('Examen con nota', 'Quince documentos de otra empresa, dos horas y nota de 0 a 100.');
  const m = $('m'); clearInterval(reloj);
  if (ex?.res) return resultado();
  if (!ex) { m.innerHTML = `<div class="cab"><h2>Examen de contabilidad general</h2><p>Se aplica sobre otra empresa, con valores distintos en cada intento.</p></div><div class="caja" style="max-width:640px"><h3>Antes de empezar</h3><ul><li>Son 15 ejercicios: 12 asientos y 3 cuadros, entre ellos el kárdex y el estado de resultados.</li><li>Tiene 2 horas. Al terminar el tiempo se entrega lo que haya respondido.</li><li>No hay pistas. Cada ejercicio vale lo mismo y suma por cada cuenta correcta.</li><li>Se aprueba con 60 de 100. Al final verá la solución de cada ejercicio.</li></ul><div class="acc"><button class="bt p" id="em">Empezar examen</button></div><div id="er"></div></div>`; $('em').onclick = async e => { e.target.disabled = true; try { const r = await api('POST', '/examen', {}); ex = { ...r, i: 0, R: {}, fin: Date.now() + r.minutos * 6e4, quien: window.__quien() }; mem.set('ev-examen', ex); escena(true); examen(); } catch (x) { $('er').innerHTML = `<div class="av">${esc(x.message)}</div>`; e.target.disabled = false; } }; return; }
  const d = ex.docs[ex.i], hay = r => r && (r.lineas ? r.lineas.length : Object.keys(r.celdas || {}).length);
  m.innerHTML = `<div class="xn" role="navigation" aria-label="Ejercicios">${ex.docs.map((x, i) => `<button data-i="${i}" class="${hay(ex.R[x.id]) ? 'r' : ''}" aria-current="${i === ex.i}" aria-label="Ejercicio ${i + 1}${hay(ex.R[x.id]) ? ', respondido' : ''}">${i + 1}</button>`).join('')}<span class="rel" id="rel" role="timer"></span></div><div class="cab"><h2>${ex.i + 1}. ${esc(d.titulo)}</h2><p>${esc(ex.empresa.nombre)}</p></div><div id="ta"></div>`;
  if (F3) { hud(`${ex.i + 1}. ${d.titulo}`, 'Examen'); anima(false); F3.sitio(d.id, { hechos: antesDe(d.id), producto: d.items?.[0]?.[0], doc: d, nombre: ex.empresa?.nombre }); hojaVe(true); }
  let resp = null; const guarda = () => { if (resp) { ex.R[d.id] = resp(); ex.B = ex.B || {}; mem.set('ev-examen', ex); const b = m.querySelector(`[data-i="${ex.i}"]`); b?.classList.toggle('r', !!hay(ex.R[d.id])); } }, va = i => { guarda(); ex.i = i; mem.set('ev-examen', ex); examen(); arriba(); };
  const ult = ex.i === ex.docs.length - 1;
  resp = tarea($('ta'), d, { borr: d.filas ? ex.R[d.id]?.celdas : ex.R[d.id]?.lineas, guarda: () => setTimeout(guarda), pie: `<div class="acc">${ex.i ? '<button class="bt" id="an">Anterior</button>' : ''}${ult ? '' : '<button class="bt p" id="si">Siguiente</button>'}<button class="bt ${ult ? 'p' : ''}" id="en">Entregar examen</button></div><div id="er"></div>` });
  for (const b of m.querySelectorAll('[data-i]')) b.onclick = () => va(+b.dataset.i); if ($('an')) $('an').onclick = () => va(ex.i - 1); if ($('si')) $('si').onclick = () => va(ex.i + 1);
  const entrega = async () => { guarda(); const r = await api('POST', '/examen/entregar', { clave: ex.clave, respuestas: ex.R }); ex = { res: r, docs: ex.docs }; mem.set('ev-examen', null); if (vista === 'examen') { escena(false); examen(); arriba(); } };
  $('en').onclick = () => { guarda(); const f = ex.docs.filter(x => !hay(ex.R[x.id])).length; modal('Entregar el examen', f ? `Le ${f === 1 ? 'falta 1 ejercicio' : `faltan ${f} ejercicios`} por responder. Después de entregar no puede cambiar nada.` : 'Respondió todos los ejercicios. Después de entregar no puede cambiar nada.', 'Entregar', entrega); };
  let ya = false; const tic = () => { const s = Math.max(0, Math.round((ex.fin - Date.now()) / 1000)); if ($('rel')) $('rel').textContent = `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; if (!s && !ya) { ya = true; clearInterval(reloj); document.querySelector('.md')?.remove(); entrega().catch(e => { $('er').innerHTML = `<div class="av" role="alert">${esc(e.message)}</div>`; }); } }; reloj = setInterval(tic, 1000); tic();
}
function resultado() {
  const r = ex.res; $('m').innerHTML = `<div class="cab"><h2>${r.aprobado ? 'Examen aprobado' : 'Examen sin aprobar'}</h2><p>${r.aprobado ? 'Su resultado quedó guardado en su cuenta.' : `Se aprueba con ${r.pasa}. Revise los ejercicios de menor nota, practique esos temas y vuelva a intentarlo.`}</p></div><div class="caja"><span class="nota">${r.nota}</span> <span>de 100</span></div>${r.detalle.map((x, i) => `<details class="ap"><summary>${i + 1}. ${esc(x.titulo)}: ${x.nota}</summary><div>${x.errores.length ? `<div class="av" style="margin:0 0 14px"><ul>${x.errores.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''}${resuelto(ex.docs[i], x.solucion)}</div></details>`).join('')}<div class="acc"><button class="bt p" id="ne">Presentar otro examen</button><button class="bt" id="pr">Ir a práctica libre</button></div>`;
  $('ne').onclick = () => { ex = null; examen(); arriba(); }; $('pr').onclick = () => { ex = null; ir('practica'); };
}

/* ---------- guía ---------- */
function guia() {
  $('m').innerHTML = `<div class="guia"><div class="cab"><h2>Guía rápida</h2><p>Lo que necesita para registrar cada documento.</p></div>
<h3>Cómo se trabaja</h3><ol><li>Toque a la persona que lo espera en la empresa y lea el documento que le entrega, también sus notas.</li><li>Decida qué cuentas se mueven. Escriba el código o parte del nombre y elija la cuenta.</li><li>Escriba cada valor en débito o en crédito, en pesos y sin centavos.</li><li>Toque Registrar. Si algo falla, el simulador le dice qué revisar.</li></ol><p>El primer intento correcto vale 100 puntos; el segundo, 85; el tercero, 70; desde el cuarto, 55. Desde el segundo error puede ver la solución, y ese documento queda en 0.</p>
${window.F3 ? `<p><button class="bt" id="s3">${F3 ? 'Usar sin la empresa en 3D' : 'Volver a la empresa en 3D'}</button></p>` : ''}
<h3>Débito y crédito</h3>${tabla(['Clase', 'Aumenta al', 'Disminuye al'], [['1 Activo', 'Débito', 'Crédito'], ['2 Pasivo', 'Crédito', 'Débito'], ['3 Patrimonio', 'Crédito', 'Débito'], ['4 Ingresos', 'Crédito', 'Débito'], ['5 Gastos', 'Débito', 'Crédito'], ['6 Costos de ventas', 'Débito', 'Crédito']])}
<h3>IVA</h3><p>La tarifa general es 19 %. El IVA que la empresa cobra al vender va al crédito de la cuenta 2408. El que paga al comprar mercancía y servicios gravados va al débito. La diferencia es lo que se debe a la DIAN.</p>
<h3>Retención en la fuente</h3><p>Se calcula sobre el valor sin IVA. Cuando la empresa compra, retiene y lo registra en 2365. Cuando un cliente le retiene a la empresa, es un anticipo y va en 1355.</p>${tabla(['Concepto', 'Base mínima', 'Tarifa'], [['Compras a declarantes de renta', '10 UVT', '2,5 %'], ['Servicios en general a declarantes', '2 UVT', '4 %'], ['Arriendo de inmuebles', '10 UVT', '3,5 %'], ['Honorarios a personas jurídicas', 'Sin base', '11 %']])}<p>La DIAN fija el valor de la UVT cada año. En 2026 es de $52.374. Para 2027 la DIAN propuso $55.673; falta la resolución definitiva.</p>
<h3>Nómina</h3>${tabla(['Concepto', 'Trabajador', 'Empresa'], [['Salud', '4 %', 'Exonerada en este caso'], ['Pensión', '4 %', '12 %'], ['Riesgos laborales, clase I', 'No aporta', '0,522 %'], ['Caja de compensación', 'No aporta', '4 %'], ['Cesantías', '', '8,33 %'], ['Prima de servicios', '', '8,33 %'], ['Vacaciones', '', '4,17 %'], ['Intereses sobre las cesantías', '', '12 % anual de las cesantías']])}
<h3>Kárdex por promedio ponderado</h3><p>Después de cada compra: valor total del saldo ÷ unidades del saldo = costo promedio. La venta siguiente sale con ese costo.</p>
<h3>Alcance de la práctica</h3><p>El ejercicio usa el sistema de inventario permanente. No incluye industria y comercio, porque cambia en cada municipio, ni la autorretención especial de renta. Las tarifas pueden cambiar: confirme siempre la norma vigente antes de aplicarlas en una empresa real.</p>
<h3>Fuentes</h3><ul><li><a href="https://actualicese.com/plan-unico-de-cuentas/" target="_blank" rel="noopener">Plan Único de Cuentas para Comerciantes, Decreto 2650 de 1993</a></li><li><a href="https://www.gerencie.com/tabla-de-retencion-en-la-fuente-2026.html" target="_blank" rel="noopener">Tabla de retención en la fuente 2026</a></li><li><a href="https://normograma.dian.gov.co/dian/compilacion/docs/oficio_dian_10721_2025.htm" target="_blank" rel="noopener">DIAN: retención por arrendamiento de inmuebles</a></li><li><a href="https://www.gerencie.com/nomina.html" target="_blank" rel="noopener">Tarifas de nómina 2026</a></li></ul>
<p class="sello">Empresa Virtual es un producto de SkyNet Genesis. Ayuda: <a href="mailto:soporte@skynetgenesis.com">soporte@skynetgenesis.com</a>. <a href="terminos.html">Términos</a> y <a href="privacidad.html">privacidad</a>.</p><p class="sello">Modelos 3D: montacargas «Forklift low poly», de Ricardo Sanchez (Sketchfab, CC BY 4.0); personas y movimientos, Microsoft Rocketbox (licencia MIT); mármol y césped, ambientCG (CC0).</p></div>`;
  if ($('s3')) $('s3').onclick = () => { mem.set('ev-sin3d', F3 ? 1 : null); location.reload(); };
}

/* ---------- instalar ---------- */
let ev = null; const bi = $('inst'); if (matchMedia('(display-mode: standalone)').matches) bi.hidden = true;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; }); addEventListener('appinstalled', () => { bi.hidden = true; });
bi.onclick = async () => { if (ev) { ev.prompt(); ev = null; return; } modal('Instalar Empresa Virtual', 'En Chrome o Edge abra el menú del navegador y elija «Instalar». En iPhone toque Compartir y luego «Agregar a inicio».', 'Entendido', async () => {}); };
})();
