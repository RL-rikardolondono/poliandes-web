// Cuerpo articulado (human-muscle-rig, CC BY 4.0): mueve cada articulación y pinta los músculos que trabajan
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const Q=THREE.Quaternion,V=THREE.Vector3,G=Math.PI/180;
export class Rig{
  constructor(meta){this.J=meta;this.g=new THREE.Group();}
  async abre(buf,dec){const l=new GLTFLoader();l.setMeshoptDecoder({supported:true,ready:Promise.resolve(),decodeGltfBuffer:dec});const g=await l.parseAsync(buf,'');this.g.add(g.scene);const J=this.J,p=J.palette;this.clips=g.animations;this.hue={};this.data=new Uint8Array(p.width*p.height*4);
    const t=this.pal=new THREE.DataTexture(this.data,p.width,p.height,THREE.RGBAFormat);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;
    const m=[];g.scene.traverse(o=>{if(o.isBone)this.hue[o.name]=o;if(o.isSkinnedMesh)m.push(o);});
    m.forEach((o,i)=>{o.frustumCulled=false;const id=(o.material.name||o.name).toLowerCase(),hue=/bone/.test(id);o.material=new THREE.MeshPhysicalMaterial({map:t,roughness:hue?.62:.46,metalness:0,envMapIntensity:.6,clearcoat:hue?0:.18,clearcoatRoughness:.5,side:THREE.DoubleSide});
      if(!hue)o.material.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP0;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP0=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vP0;float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`).replace('#include <map_fragment>',`#include <map_fragment>
{float f=nn(vec3(vP0.x*850.,vP0.y*30.,vP0.z*850.));diffuseColor.rgb*=.80+.34*f;}`);};});
    this.rest={};for(const k in this.hue)this.rest[k]=this.hue[k].position.clone();this.mix=new THREE.AnimationMixer(g.scene);this.mal=m;this.jt={};for(const j of J.joints)this.jt[j.name]=j;this.pinta({});}
  celda(c,rgb){const p=this.J.palette;for(let r=0;r<p.rows;r++){const f=p.shadeMin+(1-p.shadeMin)*r/(p.rows-1);for(let k=0;k<p.cellPixels;k++){const i=(r*p.width+c*p.cellPixels+k)*4;this.data.set([rgb[0]*f,rgb[1]*f,rgb[2]*f,255],i);}}}
  pinta(on,deep=false){const C={bones:[232,222,198],muscles:[158,62,54],connective:[226,214,188],shell:[214,170,146]},hay=Object.keys(on).length;for(const l of this.J.layers)for(let c=l.cells[0];c<=l.cells[1];c++)this.celda(c,l.id==='muscles'&&hay?[176,142,134]:C[l.id]);for(const q of this.J.patches)if(on[q.covering]||q.deep.some(d=>on[d])){const v=Math.max(on[q.covering]||0,...q.deep.map(d=>(on[d]||0)*.99));this.celda(q.cell,v>.7?[235,60,34]:[245,160,48]);}for(const s of this.J.structures){const v=on[s.id];let c=C[s.layer];if(s.layer==='muscles'&&hay&&!v)c=[176,142,134];if(v)c=v>.7?[235,60,34]:[245,160,48];this.celda(s.cell,c);}this.pal.needsUpdate=true;this.on=on;}
  // reglas de INTEGRATION.md: eje × ángulo en el orden del catálogo, huesos intermedios, ritmo escapular y clavícula
  rot(n,a){const j=this.jt[n],q=new Q();for(const k in j.dof)if(a[k])q.multiply(new Q().setFromAxisAngle(new V(...j.dof[k]).normalize(),a[k]*G));return q;}
  pose(A){const L={},D=this.J.drivers;for(const j of this.J.joints)L[j.name]=A[j.name]?this.rot(j.name,A[j.name]):new Q();
    const SR=D.shoulder_rhythm;for(const s of['r','l']){const ar='upper_arm_'+s,sc='scapula_'+s;if(A[ar]){const el=new V(...this.jt['forearm_'+s].position).sub(new V(...this.jt[ar].position)).normalize(),d=el.clone().applyQuaternion(L[ar]),up=Math.acos(Math.max(-1,Math.min(1,-d.y)))/G,b=Math.max(0,-Math.asin(Math.max(-1,Math.min(1,d.z)))/G),r=x=>Math.max(0,Math.min(SR.limit,(x-SR.from)*SR.share)),u=r(up)-2*r(b);const a={...(A[sc]||{})};a.upward=(a.upward||0)+u;L[sc]=this.rot(sc,a);L[ar].premultiply(L[sc].clone().invert());}
      for(const f of D.follow){const jn=f.joint+'_'+s,of=f.of+'_'+s,p=new V(...f.point);if(s==='l')p.x*=-1;const o=new V(...this.jt[of].position),c=new V(...this.jt[jn].position),p2=p.clone().sub(o).applyQuaternion(L[of]).add(o);L[jn]=new Q().setFromUnitVectors(p.clone().sub(c).normalize(),p2.sub(c).normalize());}}
    // el brazo se calcula en su postura original y se pasa a la postura del cuerpo nuevo
    const Gi=this.J.giro||{};for(const k in Gi){const [p,q]=Gi[k];L[k]=new Q(...p).multiply(L[k]).multiply(new Q(...q));}
    for(const j of this.J.joints)if(j.ease)L[j.name]=new Q().slerp(L[j.ease.of],j.ease.share);
    for(const k in L)if(this.hue[k])this.hue[k].quaternion.copy(L[k]);this.hue.root.position.copy(this.rest.root);}
  clip(n){this.mix.stopAllAction();this.act=null;if(!n)return;const c=this.clips.find(c=>c.name===n);if(c){this.act=this.mix.clipAction(c);this.act.play();}}
  centro(n){const b=this.hue[n],v=new V();b.updateWorldMatrix(true,false);return b.getWorldPosition(v);}
}
