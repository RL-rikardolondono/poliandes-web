// El taller, la tienda, la gerencia, la bodega y la sala de juntas de la fábrica de bicicletas. No sabe nada de gestión.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { traeGente, Persona, luzGente } from './gente.js?v=1';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const cv = document.getElementById('v3');
export const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
R.setPixelRatio(Math.min(devicePixelRatio, 1.1)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .95;
const DIR = new URL('.', import.meta.url).href;
const LM = THREE.DefaultLoadingManager; let cargando = false, fin = null; LM.onStart = () => { cargando = true; }; LM.onLoad = () => { cargando = false; fin?.(); }; // si todo ya llegó (caché), no se espera
const yaLlego = () => new Promise(r => { if (!cargando) return r(); fin = r; setTimeout(r, 9000); });
const entornos = new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = DIR + 't/entornos.webp'; }); entornos.catch(() => {});
export const S = new THREE.Scene(), FX = new THREE.Group(); S.add(FX); S.fog = new THREE.Fog(0xd5e2ec, 40, 150);
export const cam = new THREE.PerspectiveCamera(36, 1, .1, 220);
// luz de apoyo: solo la proyectan personas y objetos que se mueven; la del local ya viene calculada
const sol = new THREE.DirectionalLight(0xfff1e0, 1); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .02; sol.shadow.radius = 4; S.add(sol, sol.target);

/* ---------- materiales ---------- */
const M = (c, o = {}) => { const { env = .75, ...z } = o; const m = new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...z }); m.envMapIntensity = env; return m; };
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
let sem = 7; const az = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const TL = new THREE.TextureLoader(), tx = {}, tex = (n, c = 1) => tx[n] ||= (() => { const t = TL.load(DIR + 't/' + n + '.webp'); if (c) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; })(), mad = tex('roble');
const mMad = M(0xf0d3a8, { map: mad, roughness: .55 }), mMad2 = M(0xffe6c4, { map: mad, roughness: .55 }), mPal = M(0xefe2cf, { map: mad, roughness: .9 }), mAc = M(0xb9c3cc, { metalness: .85, roughness: .32 }), mAz = M(0x1866b0, { roughness: .4 }), mAzO = M(0x0b508b, { roughness: .45 }), mGr = M(0x55626e, { roughness: .5, metalness: .3 }), mNe = M(0x1d242b, { roughness: .7 }), mBl = M(0xf4f7fa, { roughness: .45 }), mAm = M(0xf2b01e, { roughness: .45 }), mVi = M(0x9cc4dd, { roughness: .08, metalness: .4, env: 1.4 }), mNar = M(0xe8762c, { roughness: .5 });
const caja = (w, h, d, m, x, y, z, p = FX, r = .02) => { const o = new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const cil = (r1, r2, h, m, x, y, z, p = FX, n = 24) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const letrero = (t, w, h, o = {}) => { const { f = '#0B508B', c = '#fff', px = 128, s = .52 } = o; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: lienzo(Math.round(px * w / h), px, (x, W, H) => { if (f) { x.fillStyle = f; x.fillRect(0, 0, W, H); } x.fillStyle = c; x.font = `700 ${H * s}px Sora, Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, W / 2, H * .53, W * .94); }), transparent: !f, roughness: .6 })); return m; };

/* ---------- edificio: modelado y con la luz ya calculada (fuente/v3/escenario.py) ---------- */
const mLat = M(0xc79a4b, { metalness: 1, roughness: .3 }), ZON = { calle: [-13, 1.9, 4.6], taller: [-4.8, 1.8, -2.4], tienda: [4.6, 1.7, -2.0], gerencia: [12.7, 1.75, -1.6], bodega: [21, 1.9, -1.8], juntas: [29.7, 1.75, -1.8] }, FL = /*FL*/{"taller": 2.4, "tienda": 2.4, "gerencia": 2.1462, "bodega": 1.8797, "juntas": 2.4, "calle": 1.7761}/*FL*/, ENV = {}, SUP = { piso: [.42, 0, 'piso_n'], roble: [.5, 0, 'roble_n'], nogal: [.42, 0], marmol: [.12, 0], alfombra: [.97, 0, 'alfombra_n'], concreto: [.38, 0], asfalto: [.93, 0], anden: [.85, 0], pasto: [1, 0], carton: [.9, 0], mate: [.8, 0], lacado: [.3, 0], metal: [.28, 1] };
const LISO = /^(mate|lacado|metal|luz)$/, sinDifusa = m => { m.onBeforeCompile = h => { h.fragmentShader = h.fragmentShader.replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', '').replace('#endif\n#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )', '#endif\nfloat tapa = clamp( dot( texture2D( lightMap, vLightMapUv ).rgb * lightMapIntensity, vec3( .16 ) ), .3, 1. );\n#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )').replace('radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );', 'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * tapa;')); }; m.customProgramCacheKey = () => 'fijo'; return m; };
const mov = {}; const matMov = n => mov[n] ||= (() => { if (n === 'luz') return new THREE.MeshBasicMaterial({ color: 0xffffff }); const [r, me, nr] = SUP[n] || [.7, 0], m = new THREE.MeshStandardMaterial({ roughness: r, metalness: me, vertexColors: true, map: LISO.test(n) ? null : tex(n), normalMap: nr ? tex(nr, 0) : null }); m.name = n; return m; })();
const vidrio = (w, h, x, y, z, eje) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mVid); o.position.set(x, y, z); if (eje === 'x') o.rotation.y = Math.PI / 2; o.renderOrder = 5; S.add(o); return o; }, mVid = new THREE.MeshStandardMaterial({ color: 0xdfeef5, transparent: true, opacity: .06, side: 2, roughness: .04, metalness: 0, depthWrite: false });
/*VI*/[]/*VI*/.forEach(v => vidrio(...v));
const fijos = {}, hojas = [];
async function traeLocal(L) {
  const [e, h, mu] = await Promise.all(['escenario', 'hojas', 'muebles'].map(n => L.loadAsync(DIR + n + '.glb')));
  for (const [z, f] of Object.entries(FL)) { const o = e.scene.getObjectByName(z); if (!o) continue; const l = TL.load(`${DIR}l/${z}.webp`); l.colorSpace = THREE.SRGBColorSpace; l.flipY = false; l.channel = 1; l.anisotropy = 4; fijos[z] = []; const q = []; o.traverse(m => { if (m.isMesh) q.push(m); }); for (const m of q) { const n = m.material.name; m.castShadow = false; m.receiveShadow = true; if (n === 'luz') { m.material = new THREE.MeshBasicMaterial({ vertexColors: true }); m.material.color.setScalar(z === 'tienda' ? 2.3 : 2); m.receiveShadow = false; continue; } const [r, me, nr] = SUP[n] || [.8, 0]; m.material = (n === 'metal' ? x => x : sinDifusa)(new THREE.MeshStandardMaterial({ roughness: r, metalness: me, vertexColors: true, map: LISO.test(n) ? null : tex(n), normalMap: nr ? tex(nr, 0) : null, lightMap: l, lightMapIntensity: f * Math.PI })); m.material.name = n; if (nr === 'piso_n') m.material.normalScale.set(.6, .6); fijos[z].push(m.material); } }
  FX.add(e.scene); h.scene.traverse(m => { if (m.isMesh) { const ar = /arbol/.test(m.name + m.parent.name); m.material = new THREE.MeshStandardMaterial({ map: tex('hoja'), vertexColors: true, side: 2, roughness: ar ? .8 : .42 }); m.material.color.setRGB(...(ar ? [1.5, 1.7, 1.3] : [1.25, 1.75, 1.35])); m.material.envMapIntensity = ar ? 1.1 : 1; m.castShadow = false; m.receiveShadow = !ar; hojas.push(m); } }); FX.add(h.scene);
  for (const o of [...mu.scene.children]) { const L2 = []; o.updateMatrixWorld(true); o.traverse(m => { if (m.isMesh) L2.push([m.geometry.clone().applyMatrix4(m.matrixWorld), matMov(m.material.name)]); }); GE[o.name] = L2; }
}
async function reflejos() { // el retrato de cada sala ya viene hecho (pruebas/entornos.py): de ahí salen los reflejos y la luz de las personas
  const im = await entornos, W = 256, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H * 6; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const pm = new THREE.PMREMGenerator(R), LUT = Uint16Array.from({ length: 256 }, (_, v) => THREE.DataUtils.toHalfFloat((v / 255) ** 2 * 8)), uno = THREE.DataUtils.toHalfFloat(1);
  ['calle', 'taller', 'tienda', 'gerencia', 'bodega', 'juntas'].forEach((z, i) => { const d = x.getImageData(0, i * H, W, H).data, b = new Uint16Array(W * H * 4); for (let y = 0; y < H; y++) for (let k = 0; k < W; k++) { const o = ((H - 1 - y) * W + k) * 4, q = (y * W + k) * 4; b[q] = LUT[d[o]]; b[q + 1] = LUT[d[o + 1]]; b[q + 2] = LUT[d[o + 2]]; b[q + 3] = uno; } const t = new THREE.DataTexture(b, W, H, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; const e = pm.fromEquirectangular(t).texture; t.dispose(); ENV[z] = e; for (const m of fijos[z] || []) { m.envMap = e; m.envMapIntensity = 1; } });
  mVid.envMap = ENV.calle; for (const h of hojas) h.material.envMap = /arbol/.test(h.name + h.parent.name) ? ENV.calle : ENV.taller; donde = '';
}
let donde = ''; const sala = x => x < 0 ? 'taller' : x < 9.4 ? 'tienda' : x < 16 ? 'gerencia' : x < 26.4 ? 'bodega' : 'juntas';
function ambiente() { const z = sala(vista.t.x); if (z === donde) return; donde = z; S.environment = ENV[z] || null; const f = z === 'calle'; sol.intensity = f ? 1.8 : 1.25; sol.color.set(f ? 0xffeeda : 0xfff6ec); luzGente({ taller: .88, tienda: .95, gerencia: 1.05, bodega: .95, juntas: .95 }[z] || .95); luzD = f ? [-12.4, 17.2, 8.4] : [-3.4, 9, 5.2]; sol.qx = null; }
let luzD = [-3.4, 9, 5.2];
const cielo = (() => { const c = lienzo(1024, 512, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H * .56); g.addColorStop(0, '#5f97cf'); g.addColorStop(.6, '#a9cbe6'); g.addColorStop(1, '#e6eef2'); x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { const a = az() * W, b = H * (.16 + az() * .3), r = 26 + az() * 60; for (let k = 0; k < 16; k++) { const X = a + (az() - .5) * r * 3.4, Y = b + (az() - .5) * r * .5, q = r * (.25 + az() * .45), h = x.createRadialGradient(X, Y, 0, X, Y, q); h.addColorStop(0, 'rgba(255,255,255,.2)'); h.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = h; x.fillRect(X - q, Y - q, q * 2, q * 2); } } }); const o = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 18), new THREE.MeshBasicMaterial({ map: c, side: 1, fog: false })); o.frustumCulled = false; S.add(o); return o; })();
const txS = lienzo(128, 128, (x, W) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.45, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.clearRect(0, 0, W, W); x.fillStyle = g; x.fillRect(0, 0, W, W); }), mSom = new THREE.MeshBasicMaterial({ map: txS, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
export const sombra = (p, w, d, y = .012, x = 0, z = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mSom); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.renderOrder = 1; p.add(o); return o; };
export const marca = letrero(' ', 3.2, .42, { px: 160, f: null }); marca.position.set(-4.94, 3.78, -7.38); marca.material.transparent = true; S.add(marca);
export const nombra = t => { if (marca.t === t) return; marca.t = t; marca.material.map.dispose(); marca.material.map = letrero(t.toUpperCase(), 3.2, .42, { px: 160, s: .72, f: null, c: '#0f6a72' }).material.map; marca.material.needsUpdate = true; };
/* ---------- muebles ---------- */
const MU = { sillas: [.64, .72, 1.28] }, GE = {}; // ancho, fondo y alto; la forma viene de muebles.glb
export const mueble = (t, x, z, r = 0, y = .02) => { if (!MU[t]) t = 'escritorios'; const g = new THREE.Group(); GE[t].forEach(([q, k]) => { const m = new THREE.Mesh(q, k); m.castShadow = m.receiveShadow = true; g.add(m); }); sombra(g, MU[t][0] * 1.5, MU[t][1] * 1.9, .006); g.position.set(x, y, z); g.rotation.y = r; S.add(g); return g; };
/* ---------- lo que aparece según el avance ---------- */
const armar = (n, p) => { for (const [a, k] of GE[n]) { const m = new THREE.Mesh(a, k); m.castShadow = m.receiveShadow = true; p.add(m); } };
const mov1 = (n, x, y, z, r = 0, s) => { const g = new THREE.Group(); armar(n, g); g.position.set(x, y, z); g.rotation.y = r; if (s) sombra(g, s[0], s[1], .006); S.add(g); return g; };
export const nuevos = {}, piezas = {};
export const puestos = { arma() {
  { const q = new THREE.Group(); q.position.set(11.25, .02, -4.6); S.add(q); armar('puesto', q); sombra(q, 2.7, 1.7, .006); sombra(q, 1, 1, .007, 0, -.78); }
  for (const [x, z, r] of [[28.6, -5.36, .1], [29.7, -5.4, 0], [30.8, -5.36, -.1], [27.55, -4.35, Math.PI / 2], [31.85, -4.35, -Math.PI / 2]]) mueble('sillas', x, z, r);
  // taller: tres soportes con bicicleta, carros de herramientas y riel de terminadas
  const EST = [-7.55, -4.95, -2.35]; piezas.puesto = EST.map((x, i) => { mov1('soporte', x + .05, .03, -4.6, 0, [1, 1]); return mov1(['bici_a', 'bici_b', 'bici_c'][i], x + .05, .78, -4.6, 0); });
  for (const [x, z, r] of [[-6.25, -5.75, .12], [-3.65, -5.8, -.1]]) mov1('carro', x, .02, z, r, [1.1, .9]);
  mov1('portabicis', -2.2, .02, -2.5); piezas.listas = Array.from({ length: 10 }, (_, i) => { const g = mov1(['bici_a', 'bici_b', 'bici_d', 'bici_c'][(i * 3) % 4], -3.42 + i * .27, .03, -2.5, (i % 2 ? 1 : -1) * Math.PI / 2 + (i % 2 ? .06 : -.06)); g.x0 = g.position.x; return g; });
  piezas.cajas = Array.from({ length: 8 }, (_, i) => { const g = mov1('caja', -7.32 + (i % 2) * .67, .02 + (i > 3 ? .422 : 0), -2.2 - (Math.floor(i / 2) % 2) * .56, (i * 7 % 5 - 2) * .02, i < 4 ? [.95, .8] : null); g.y0 = g.position.y; return g; });
  piezas.riel = Array.from({ length: 4 }, (_, i) => mov1(['cuelga_a', 'cuelga_b', 'cuelga_c', 'cuelga_a'][i], [-9.1, -7.75, -2.15, -.95][i], 3.92, -5.55, 0)); for (const g of piezas.riel) g.traverse(m => { m.castShadow = false; });
  // tienda
  mov1('bici_a', 1.5, 1.38, -7.14); mov1('bici_b', 3.9, 1.38, -7.14); for (const [n, x, z, r] of [['bici_c', 1.0, -5.75, .5], ['bici_d', 2.05, -5.55, .5], ['bici_b', 3.8, -5.75, .5], ['bici_a', 4.85, -5.55, .5]]) mov1(n, x, .17, z, r, [1.5, .8]); piezas.nina = mov1('bici_n', 1.0, .02, -3.3, .45, [1.3, .7]);
  // lo que llega con cada etapa
  const pon = (e, g) => { g.visible = false; (nuevos[e] ||= []).push(g); return g; };
  { const g = mov1('tarima', 3.05, .02, -3.35, 0, [2.8, 2.8]), b = new THREE.Group(); armar('bici_e', b); b.position.y = .13; g.add(b); piezas.gira = b; pon('a', g); }
  pon('r', mov1('metas', 10.1, .02, -5.35, .42, [1.5, 1.2])); pon('v', mov1('pago', 7.4, 1.027, -3.75, .1));
  { const g = mov1('linea', -9.05, .02, -3.75, Math.PI / 2, [3.8, 1.1]); piezas.linea = [-.79, .79].map(x => { const b = new THREE.Group(); armar('bici_n', b); b.position.set(x, .456, 0); b.x0 = x; g.add(b); return b; }); pon('p', g); }
  pon('q', mov1('descanso', 24.45, .02, -3.5, -.3)); { const g = mov1('maquina', -.95, .02, -5.75, -.12, [1.5, 1.2]), w = new THREE.Group(); armar('rueda', w); w.position.set(0, 1.36, -.05); g.add(w); piezas.rueda = w; pon('i', g); }
  piezas.camion = pon('z', mov1('camion', 23.75, .02, -10.8, 0, [5.6, 2.8])); { const g = pon('z', mov1('banderines', 21.2, 4.5, -1.7)); g.traverse(m => { m.castShadow = false; }); }
  stock(6, 5);
} };
// n bicicletas terminadas (de 10) y k cajas de piezas (de 8)
export const stock = (n, k) => { piezas.listas.forEach((g, i) => { g.visible = i < n; g.position.x = g.x0; g.position.z = -2.5; g.scale.setScalar(1); }); piezas.cajas.forEach((g, i) => { g.visible = i < k; g.position.y = g.y0; g.scale.setScalar(1); }); };
export const marcha = { riel: .25, linea: 0 };
const pintaCanvas = (w, h, W, H, o = {}) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, ...o })); m.x = c.getContext('2d'); m.t = t; return m; };
// tablero luminoso del taller: cuatro datos cortos
const tab = (() => { const g = new THREE.Group(); S.add(g); caja(2.62, .86, .06, mNe, 0, 0, 0, g, .015); const p = pintaCanvas(2.52, .76, 1008, 304); p.position.z = .035; g.add(p); g.position.set(-4.94, 3.04, -7.4); return p; })();
export const tablero = D => { const k = JSON.stringify(D); if (tab.k === k) return; tab.k = k; const x = tab.x; x.fillStyle = '#10262c'; x.fillRect(0, 0, 1008, 304); D.slice(0, 4).forEach(([n, v, c], i) => { const X = 24 + i * 246; x.fillStyle = '#17363e'; x.fillRect(X, 22, 226, 260); x.textAlign = 'center'; x.fillStyle = '#a9d9dc'; x.font = '600 30px "Public Sans", sans-serif'; x.fillText(n, X + 113, 74, 206); x.fillStyle = c || '#ffffff'; x.font = '700 58px Sora, sans-serif'; x.fillText(v, X + 113, 176, 206); x.fillStyle = c || '#2ba3aa'; x.fillRect(X + 40, 226, 146, 14); }); tab.t.needsUpdate = true; };
const pinta = (w, h, W, H, x, y, z) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); m.position.set(x, y, z); S.add(m); return [c.getContext('2d'), t]; };
const pantalla = (w, h, X, Y, Z) => { const [x, t] = pinta(w, h, 1000, 509, X, Y, Z);
  const o = { d: null, vuelve(d) { if (d) o.pon(...d); }, pon(ti, B, pie, tope) { o.d = [ti, B, pie, tope]; x.fillStyle = '#fff'; x.fillRect(0, 0, 1000, 509); x.textAlign = 'left'; x.fillStyle = '#0f5f66'; x.fillRect(0, 0, 1000, 76); x.fillStyle = '#fff'; x.font = '700 36px Sora, sans-serif'; x.fillText(ti, 36, 51, 928); const mx = tope || Math.max(1, ...B.map(b => Math.abs(b[1]))), h = 360 / Math.max(4, B.length); B.forEach((b, i) => { const y = 100 + i * h; x.fillStyle = '#33475a'; x.font = '600 27px "Public Sans", sans-serif'; x.fillText(b[0], 36, y + h * .6, 340); x.fillStyle = '#EDEAE2'; x.fillRect(400, y + h * .25, 340, h * .45); x.fillStyle = b[2] || '#2ba3aa'; x.fillRect(400, y + h * .25, 340 * Math.min(1, Math.abs(b[1]) / mx), h * .45); x.fillStyle = '#1C2B39'; x.textAlign = 'right'; x.fillText(b[3] || '', 964, y + h * .6, 200); x.textAlign = 'left'; }); if (pie) { x.fillStyle = '#17704a'; x.font = '700 31px Sora, sans-serif'; x.fillText(pie, 36, 490, 928); } t.needsUpdate = true; },
    // dibujo libre: f(x, k) pinta sobre el fondo blanco, con k de 0 a 1
    dib(ti, f, k = 1) { o.d = null; o.g = [ti, f]; x.save(); x.fillStyle = '#fff'; x.fillRect(0, 0, 1000, 509); x.fillStyle = '#0f5f66'; x.fillRect(0, 0, 1000, 76); x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '700 36px Sora, sans-serif'; x.fillText(ti, 36, 51, 928); f(x, k); x.restore(); x.textAlign = 'left'; t.needsUpdate = true; } }; return o; };
export const panta = pantalla(3.34, 1.7, 29.7, 2.2, -7.388), panta2 = pantalla(3.0, 1.46, 12.72, 2.28, -7.388); // sala de juntas y gerencia

/* ---------- personas ---------- */
export const gente = [];
class Gente extends Persona {
  constructor(n, c) { super(S, n, c); sombra(this.g, 1.05, .95, .03); gente.push(this); }
  async va(x, z, v = 1.35) { const p = this.g.position, a = p.clone(), d = Math.hypot(x - a.x, z - a.z); if (d < .05) return; const r0 = this.g.rotation.y, r1 = Math.atan2(x - a.x, z - a.z); let q = r1 - r0, w0 = this.w; q = Math.atan2(Math.sin(q), Math.cos(q)); const id = this.id = {}; this.hace('camina'); await anda(d / v * 1000, k => { if (this.id !== id) return; p.x = a.x + (x - a.x) * k; p.z = a.z + (z - a.z) * k; this.w = w0 + k * d * 4.4; this.g.rotation.y = r0 + q * Math.min(1, k * d * 2); }, k => k); if (this.id === id) this.hace('quieto'); }
  async gira(r) { const a = this.g.rotation.y, q = Math.atan2(Math.sin(r - a), Math.cos(r - a)), id = this.id = {}; await anda(350, k => { if (this.id === id) this.g.rotation.y = a + q * k; }); }
}
/* ---------- reloj, cámara y tweens ---------- */
const T = new Set(), V0 = window.__vel3 || 1.25; export const ritmo = { k: 1 }; const sua = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const anda = (ms, f, e = sua) => new Promise(r => { T.add({ t: 0, ms: ms / V0, f, e, r }); }), pausa = ms => anda(ms, () => {});
export const vista = { p: V3(-3, 5.4, 19), t: V3(-1, 1.2, -2), gx: 0, gy: 0, off: [0, 0] };
let nm = 0; export const mira = (p, t, ms = 1700) => { const yo = ++nm; if (!ms) { vista.p.set(...p); vista.t.set(...t); return Promise.resolve(); } const a = vista.p.clone(), b = vista.t.clone(), P = V3(...p), Q = V3(...t); return anda(ms, k => { if (yo !== nm) return; vista.p.lerpVectors(a, P, k); const w = Math.sqrt(Math.sin(Math.PI * Math.min(1, k))) * Math.max(0, Math.min(9, (b.distanceTo(Q) - 5) * .7)); vista.p.z += w; vista.p.y += w * .3; vista.t.lerpVectors(b, Q, k); }); };
let ar = null; cv.addEventListener('pointerdown', e => { ar = [e.clientX, e.clientY, vista.gx, vista.gy]; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (ar) { vista.gx = Math.max(-.75, Math.min(.75, ar[2] - (e.clientX - ar[0]) / innerWidth * 1.8)); vista.gy = Math.max(-.22, Math.min(.35, ar[3] + (e.clientY - ar[1]) / innerHeight * 1.1)); } }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { ar = null; });
const off = [0, 0]; const e3 = new THREE.Spherical(), v3 = V3(); export const alPintar = [], antes = [];
let AW = 1, AH = 1; export const lienzoT = () => [AW, AH]; export function mide() { AW = cv.clientWidth || innerWidth; AH = cv.clientHeight || innerHeight; R.setSize(AW, AH, false); cam.aspect = AW / AH; }
function cuadro(dt) {
  for (const t of [...T]) { t.t += dt * 1000 * ritmo.k; const k = Math.min(1, t.t / t.ms); t.f(t.e(k)); if (k >= 1) { T.delete(t); t.r(); } }
  for (const f of antes) f(dt); for (const p of gente) { const x = p.g.position.x; if (p.oculto || Math.abs(x - vista.t.x) > 15) { p.g.visible = false; if (p.tabla) p.tabla.visible = false; } else { p.g.visible = true; p.paso(dt); } } { const qx = Math.round(vista.t.x), qz = Math.round(vista.t.z); if (sol.qx !== qx || sol.qz !== qz) { sol.qx = qx; sol.qz = qz; sol.position.set(qx + luzD[0], luzD[1], qz + luzD[2]); sol.target.position.set(qx, .5, qz); } } if (!ar) { vista.gx *= 1 - dt * .5; vista.gy *= 1 - dt * .5; }
  ambiente(); const [ox, oy] = vista.off; off[0] += (ox - off[0]) * Math.min(1, dt * 5); off[1] += (oy - off[1]) * Math.min(1, dt * 5);
  const W = AW, H = AH, uw = W - 2 * Math.abs(off[0]), uh = H - 2 * Math.abs(off[1]), a = uw / uh; e3.setFromVector3(v3.subVectors(vista.p, vista.t)); e3.theta += vista.gx; e3.phi = Math.max(.35, Math.min(1.5, e3.phi - vista.gy)); e3.radius *= H / uh * .82 * (a < 1.25 ? Math.min(1.7, 1.25 / a) ** .8 : 1); cam.position.setFromSpherical(e3).add(vista.t); cam.lookAt(vista.t); cam.setViewOffset(W, H, -off[0], -off[1], W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  if (niv > 2 && !window.__manual) { R.shadowMap.autoUpdate = false; if (++sq >= (niv > 3 ? 4 : 2) || sol.qx !== sq0 || sol.qz !== sq1) { sq = 0; sq0 = sol.qx; sq1 = sol.qz; R.shadowMap.needsUpdate = true; } } else R.shadowMap.autoUpdate = true; // en equipos lentos la sombra se recalcula menos veces
  R.render(S, cam); for (const f of alPintar) f(dt);
}
const NIV = [1.75, 1.4, 1.15, 1, .85]; let sq = 0, sq0, sq1, cn = 0, c0 = 0, niv = 2, gr = 0, buenas = 0; const malos = {};
function calidad(t) { // mide el tiempo real: baja la nitidez enseguida si va lento y la sube poco a poco si sobra
  if (!c0 || t - c0 > 4000 && cn < 2) { c0 = t; cn = 0; return; } cn++; const s = (t - c0) / 1000; if (s < .9 || cn < 5) return; const f = cn / s; cn = 0; c0 = t; if (!gr++) return; let q = niv;
  if (f < 19 && niv < 4) { malos[niv] = (malos[niv] || 0) + 1; q = Math.min(4, niv + (f < 11 ? 2 : 1)); buenas = 0; } else if (f > 50 && niv > 0 && (malos[niv - 1] || 0) < 2) { if (++buenas > 3) { q--; buenas = 0; } } else buenas = 0;
  if (q === niv) return; niv = q; R.setPixelRatio(Math.min(devicePixelRatio, NIV[niv])); R.shadowMap.needsUpdate = true; const m = niv > 2 ? 1024 : 2048; if (sol.shadow.mapSize.x !== m) { sol.shadow.mapSize.set(m, m); sol.shadow.map?.dispose(); sol.shadow.map = null; } mide(); }
export const api = { pausa: false, lento: false };
let u = 0; export const prepara = async () => { mide(); ambiente(); cam.position.copy(vista.p); cam.lookAt(vista.t); cam.updateMatrixWorld(); await Promise.race([R.compileAsync(S, cam), new Promise(r => setTimeout(r, 25000))]); }; // compila en segundo plano: la página no se congela
export const arranca = () => { mide(); addEventListener('resize', mide); const b = t => { requestAnimationFrame(b); if (window.__manual || api.pausa || document.hidden) { u = t; c0 = 0; return; } const lento = api.lento && !T.size && !ar; if (lento && t - u < 45) return; const dt = Math.min(.05, (t - u) / 1000); u = t; cuadro(dt); if (lento) c0 = 0; else calidad(t); }; requestAnimationFrame(b); }; window.__cuadro = cuadro;

/* ---------- carga de modelos ---------- */
const QUIEN = ['ine', 'mar', 'sof', 'car', 'jor', 'yen', 'dav', 'wil', 'nes', 'and', 'val'];
export async function carga() {
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); await Promise.all([traeGente(QUIEN, DIR), traeLocal(L)]); puestos.arma();
  const P = Object.fromEntries(QUIEN.map(k => [k, new Gente(k, { tabla: 1 })])); await yaLlego(); await reflejos(); return P;
}
