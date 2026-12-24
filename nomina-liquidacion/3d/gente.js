// Personas de la empresa. Cuerpos, ropa y movimientos grabados: Microsoft Rocketbox (licencia MIT).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as Esq from 'three/addons/utils/SkeletonUtils.js';
const L = new GLTFLoader(), TL = new THREE.TextureLoader(), base = {}, MAT = {}, CL = {}; L.setMeshoptDecoder(MeshoptDecoder); let HU = [];
const MUJER = { sup: 1, ven: 1, ger: 1, med: 1, mu: 1 }, ALIAS = { escribe: 'sentado', trabaja: 'anota' }, q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), v1 = new THREE.Vector3();
const tex = (u, c) => { const t = TL.load(u); t.flipY = false; t.anisotropy = 4; if (c) t.colorSpace = THREE.SRGBColorSpace; return t; };
async function gestos(dir) { const b = await (await fetch(dir + 'gestos.bin')).arrayBuffer(), n = new DataView(b).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o0 = 4 + n; HU = j.b; for (const c of j.c) { const k = c.f * HU.length * 4, q = new Int16Array(b.slice(o0 + c.o, o0 + c.o + k * 2)), t = new Float32Array(b.slice(o0 + c.o + k * 2, o0 + c.o + k * 2 + c.f * 12)); CL[c.n] = { ...c, q, t }; } }
export async function traeGente(ns, dir = '') { dir += 'g/'; await Promise.all([gestos(dir), ...ns.map(async n => { base[n] = (await L.loadAsync(`${dir}${n}.glb`)).scene; const ms = new Set(); base[n].traverse(o => { if (o.isMesh) ms.add(o.material.name); }); MAT[n] = {}; for (const m of ms) { const piel = m === 'head', op = m === 'opacity' || m === 'glasses', nr = m === 'body' || piel; MAT[n][m] = new THREE.MeshStandardMaterial({ map: tex(`${dir}${n}_${m}.webp`, 1), normalMap: nr ? tex(`${dir}${n}_${m}_n.webp`) : null, roughness: piel ? .62 : m === 'helmet' ? .35 : .86, alphaTest: op ? .42 : 0, side: op ? 2 : 0 }); MAT[n][m].envMapIntensity = piel ? 1.35 : 1.3; MAT[n][m].name = m; } })]); }
export const luzGente = f => { for (const n in MAT) for (const m in MAT[n]) MAT[n][m].envMapIntensity = (m === 'head' ? 1.35 : 1.3) * f; };
export class Persona {
  constructor(S, n, c = {}) {
    this.g = new THREE.Group(); S.add(this.g); this.m = Esq.clone(base[n]); this.sx = MUJER[n] ? 'f_' : 'm_'; this.B = []; const por = {}; this.m.traverse(o => { por[o.name] = o; if (o.isMesh) { o.material = MAT[n][o.material.name]; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } }); this.B = HU.map(h => por[h]); this.pel = por.Pelvis; this.mano = por.L_Hand; this.cab = por.Head; this.py = this.pel.position.y; this.g.add(this.m);
    if (c.tabla) { const t = new THREE.Group(), e = (w, h, d, k, y, r = .7) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: k, roughness: r })); o.position.y = y; o.castShadow = true; t.add(o); return o; }; e(.225, .005, .31, 0x20496f, 0, .4); e(.205, .003, .285, 0xffffff, .004); e(.08, .012, .03, 0xb9c3cc, .008, .3).position.z = -.14; this.tabla = t; S.add(t); }
    this.t = Math.random() * 5; this.w = 0; this.k = 1; this.n = 'quieto'; this.act = new Float32Array(HU.length * 4 + 3); this.ant = new Float32Array(HU.length * 4 + 3); this.cl = this.busca('quieto'); this.paso(0);
  }
  busca(n) { if (n === 'escribe') return CL.m_sentado; if (n === 'muestra') n = 'anota'; return CL[this.sx + n] || CL[this.sx + (ALIAS[n] || 'quieto')]; }
  hace(n) { if (this.n === n) return; this.n = n; const c = this.busca(n); if (c === this.cl) return; this.ant.set(this.act); this.k = 0; this.cl = c; }
  en(x, z, r) { this.g.position.x = x; this.g.position.z = z; if (r != null) this.g.rotation.y = r; return this; }
  paso(dt) {
    this.t += dt; const c = this.cl, N = HU.length, A = this.act, f = this.n === 'camina' ? (this.w / 6.2832 % 1) * c.f : (this.t * c.fps) % c.f, i = Math.floor(f) % c.f, j = (i + 1) % c.f, u = f - Math.floor(f), es = this.py / c.h0 || 1, a = i * N * 4, b = j * N * 4, q = c.q, s = 1 / 32767; if (this.k < 1) this.k = Math.min(1, this.k + dt * 3); const k = this.k * this.k * (3 - 2 * this.k);
    for (let h = 0, o = 0; h < N; h++, o += 4) { q0.set(q[a + o] * s, q[a + o + 1] * s, q[a + o + 2] * s, q[a + o + 3] * s); q1.set(q[b + o] * s, q[b + o + 1] * s, q[b + o + 2] * s, q[b + o + 3] * s); q0.slerp(q1, u); if (k < 1) { q1.copy(q0); q0.fromArray(this.ant, o).slerp(q1, k); } q0.toArray(A, o); this.B[h]?.quaternion.copy(q0); }
    const T = c.t, o = N * 4, e = this.py / (this.sx === 'f_' ? .919 : .895); for (let d = 0; d < 3; d++) { let v = (T[i * 3 + d] * (1 - u) + T[j * 3 + d] * u) * e; if (k < 1) v = this.ant[o + d] + (v - this.ant[o + d]) * k; A[o + d] = v; } this.pel.position.fromArray(A, o);
    if (this.tabla) { const v = this.n === 'anota' || this.n === 'muestra'; this.tabla.visible = v && this.g.visible; if (v) { this.g.updateMatrixWorld(true); this.mano.getWorldPosition(v1); this.tabla.position.copy(v1); this.tabla.rotation.set(.5, this.g.rotation.y, 0, 'YXZ'); const y = this.g.rotation.y; this.tabla.position.x += Math.sin(y) * .1 - Math.cos(y) * .06; this.tabla.position.z += Math.cos(y) * .1 + Math.sin(y) * .06; this.tabla.position.y += .04; } }
  }
}
