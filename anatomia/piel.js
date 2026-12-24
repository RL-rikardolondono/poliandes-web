// Piel de los cuerpos nuevos: tono, poros, cabello, ojos y rostro (imágenes generadas con IA, proyectadas sin deformarlas)
import * as THREE from 'three';
export const CARA={m:{x:'c',o:[.0286,1.6258,.1276],R:.01385,j:.939,s:1.381,g:16},f:{x:'f',o:[.0276,1.4967,.1125],R:.01218,j:.838,s:1.271,g:18}};
const PINTA=`#include <color_fragment>
 vec3 dF=vP-vec3(0.,uY,1.15);vec2 uvF=vec2((450.+2552.077*dF.x/-dF.z-155.)/590.,1.-(450.-2552.077*dF.y/-dF.z-90.)/590.);float wF=vK<3.5&&uM<.5&&vP.y>uY-.12&&uvF.x>0.&&uvF.x<1.&&uvF.y>0.&&uvF.y<1.?((vK>.5&&vK<1.5)?texture2D(uMa,uvF).g*smoothstep(uO.z-.105,uO.z-.045,vP.z):texture2D(uMa,uvF).r):0.;if(vP.z<uO.z-.12)wF=0.;if(vK>.5&&vK<1.5&&uM<.5&&vP.y>uY&&vP.z>uO.z-.07&&uvF.y<1.&&max(texture2D(uMa,uvF).b,texture2D(uMa,vec2((2.*450.-2.*155.)/590.-uvF.x,uvF.y)).b)>.5)discard;if(vK<.5)wF*=max(smoothstep(.16,.46,normalize(vNw).z),smoothstep(.033,.024,abs(vP.x))*step(uY-.052,vP.y)*step(vP.y,uY+.004)*step(uO.z-.03,vP.z));vec3 cF=texture2D(uFo,uvF).rgb;
 // imagen girada: el lado izquierdo directo y el derecho en espejo
 {float lx=vP.x<0.?-1.:1.;vec3 pL=vec3(abs(vP.x),vP.yz),eL=vec3(sin(uGi),0.,cos(uGi)),dL=pL-vec3(0.,uY,.02)-1.1*eL;float zL=-dot(dL,eL);vec2 uvL=vec2((450.+2552.077*dot(dL,vec3(eL.z,0.,-eL.x))/zL-150.)/640.,1.-(450.-2552.077*dL.y/zL-90.)/640.);
  if(uM<.5&&vK<1.5&&vP.y>uY-.16&&uvL.x>0.&&uvL.x<1.&&uvL.y>0.&&uvL.y<1.){vec4 mL=texture2D(uMl,uvL);vec3 nL=normalize(vNw);nL.x*=lx;vec3 cL=texture2D(uFl,uvL).rgb;float cab=step(.5,vK);
   float la=mix(smoothstep(.46,.76,nL.x)*smoothstep(.030,.046,pL.x),smoothstep(.046,.066,pL.x),cab),bu=mix(smoothstep(.10,.34,dot(nL,eL)),smoothstep(uO.z-.118,uO.z-.070,vP.z),cab)*mix(mL.r,mL.g,cab)*la;
   if(cab>.5&&pL.x>.056&&mL.b>.5&&vP.z>uO.z-.115&&vP.y>uY-.03&&vP.y<uY+mix(.075,.062,uF))discard;
   float t=max(wF,bu);cF=mix(cF,cL,t>0.?clamp(bu/max(t,1e-4),0.,1.)*la:0.);wF=t;}}
 if(vK>4.5&&uM<.5)discard;
 float ve=abs(fb(vP*5.+fb(vP*3.)*2.2)-.47);vec3 ma=mix(vec3(.60,.61,.62),vec3(.845,.83,.80),smoothstep(0.,.035,ve)*.35+.65);ma*=.96+.06*ns(vP*160.);
 // piel: tono dorado con variación, poros y pecas finas
 float n1=fb(vP*9.),n2=ns(vP*55.);vec3 pi=mix(mix(vec3(.545,.275,.178),vec3(.62,.335,.225),n1*1.15),mix(vec3(.55,.285,.19),vec3(.63,.35,.24),n1*1.15),uF);pi*=.95+.09*n2;
 float ax=abs(vP.x);vec2 e=vec2(ax-uO.x,vP.y-uO.y);float fr=smoothstep(uO.z-.014,uO.z+.006,vP.z)*step(vK,.5);
 float la=vK<.5?vQ/255.:0.,al2=step(uAlt.y+.06,vP.y),cu=vK<.5?vR*al2:0.;
 float ru=exp(-pow(length((e-vec2(.013,-.033))/vec2(.021,.016)),2.))*.55+exp(-pow(length(vec2(vP.x,e.y+.040)/vec2(.013,.012)),2.))*.45;pi=mix(pi,vec3(.60,.20,.135),ru*fr*mix(.35,.5,uF));
 float pk=smoothstep(.80,.90,ns(vP*620.))*smoothstep(.35,.65,ns(vP*70.+9.));pi=mix(pi,vec3(.33,.135,.07),pk*.42*uF*fr*exp(-pow(length(vec2(vP.x,e.y+.030)/vec2(.050,.022)),2.)));
 // barba corta en el hombre
 float ba=(1.-uF)*step(vK,.5)*smoothstep(-.036,-.052,e.y+.25*max(0.,ax-.030))*smoothstep(uO.z-.115,uO.z-.075,vP.z+.35*max(0.,-.05-e.y))*smoothstep(-.158,-.128,e.y);ba=max(ba*(1.-smoothstep(.012,.0,length(vec2(max(0.,ax-.006),e.y+.052)))*.35),(1.-uF)*exp(-pow((e.y+.0545)/.0065,2.))*smoothstep(.030,.022,ax)*fr);
 float pu=ns(vP*vec3(2300.,1500.,2300.));pi=mix(pi,vec3(.150,.088,.052),ba*(1.-smoothstep(.05,.3,la))*(.13+.16*smoothstep(.46,.72,pu)));
 float li=smoothstep(.10,.42,la)*fr;pi=mix(pi,mix(vec3(.46,.165,.130),vec3(.56,.185,.155),uF),li*mix(.8,.9,uF));pi*=1.-.10*li*ns(vP*vec3(1300.,90.,300.));
 float ar=smoothstep(.15,.85,vR)*(1.-al2);if(vK<.5)pi=mix(pi,vec3(.36,.155,.10),ar*.72);
 float t=clamp((e.x+.0195)/.042,0.,1.);float cy=mix(((-17.9953*t+(9.1475))*t+(6.4194))*t+(9.6000),((-26.8440*t+(20.6571))*t+(3.8071))*t+(14.8040),uF)*.001;float an=mix(.0054,.0034,uF)*(1.-.62*t*t);float ce=smoothstep(1.3,.2,abs(e.y-cy)/max(an,1e-5))*smoothstep(-.0215,-.014,e.x)*step(e.x,.0225)*fr;vec3 cP=mix(vec3(.140,.088,.054),vec3(.20,.128,.078),uF);pi=mix(pi,cP,ce*.42);
 vec3 d=vec3(e,vP.z-uO.z);float r=length(d);float pa=smoothstep(uR+mix(.0015,.0030,step(0.,e.y)),uR+.0007,r)*fr;pi=mix(pi,vec3(.06,.028,.02),pa*(e.y>0.?.9:.35));
 // cuero cabelludo y cabello
 vec3 h0=mix(vec3(.040,.023,.013),vec3(.23,.135,.066),uF),h1=mix(vec3(.165,.098,.056),vec3(.60,.395,.21),uF);pi=mix(pi,mix(h0*1.3,mix(h0,h1,.45),uF),cu*step(vK,.5));
 if(vK>.5&&vK<1.5){float ra=smoothstep(uO.y+.12,uO.y-.10,vP.y);pi=mix(h0,h1,clamp(vR*.85+.25*ns(vP*30.)-.12+.28*ra*uF,0.,1.));}
 if(vK>4.5&&vK<5.5)pi=cP*.8;if(vK>5.5)pi=vec3(.045,.028,.020);
 // ojos: esclera, iris claro con fibras, pupila y brillo
 if(vK>1.5&&vK<3.5){float g=acos(clamp(d.z/r,-1.,1.));vec3 es=vec3(.66,.63,.60);es=mix(es,vec3(.56,.33,.28),smoothstep(.50,1.15,g));float an2=atan(d.y,d.x);float fi=ns(vec3(cos(an2)*13.,sin(an2)*13.,g*9.))*.6+ns(vec3(cos(an2)*30.,sin(an2)*30.,g*5.))*.4;
  vec3 i0=mix(vec3(.055,.075,.050),vec3(.060,.095,.105),uF),i1=mix(vec3(.27,.31,.20),vec3(.31,.41,.41),uF);vec3 ir=mix(i0,i1,smoothstep(.25,.75,fi));ir=mix(ir,vec3(.30,.19,.07),smoothstep(.27,.17,g)*.7);ir*=mix(1.,.18,smoothstep(.30,.385,g));es=mix(ir,es,smoothstep(.372,.405,g));es=mix(vec3(.003),es,smoothstep(.115,.135,g));vec2 br=vec2(vP.x-sign(vP.x)*uO.x+.0023,e.y-.0028);es+=vec3(1.1)*smoothstep(.0012,.0006,length(br));pi=es*mix(.5,1.,smoothstep(.0052,.0005,e.y));}
 float o=mix(.55,1.,smoothstep(.05,.9,vA));if(vK>1.5&&vK<3.5)o=max(o,mix(.93,.5,uM));if(vK>4.5)o=1.;vec3 to=mix(mix(vec3(.58,.25,.16),vec3(1.),o),mix(vec3(.62,.55,.47),vec3(1.),o),uM);if(vK>.5&&vK<1.5)to=vec3(mix(.55,1.,vA));diffuseColor.rgb=mix(pi,ma,uM)*to*mix(.78,1.,o);`;
const PORO=`#include <normal_fragment_maps>
 if(vK<.5&&uM<.5){float ds=length(vViewPosition),am=smoothstep(1.7,.35,ds);if(am>.01){float al=(ns(vP*1400.)*.55+ns(vP*620.)*.45)*.00010+ns(vP*vec3(300.,300.,300.))*.00010;vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec3 r1=cross(py,normal),r2=cross(normal,px);float de=dot(px,r1);vec3 gr=sign(de)*(dFdx(al)*r1+dFdy(al)*r2);normal=normalize(abs(de)*normal-gr*am*.8);}}`;
const RUIDO=`varying float vA;varying float vK;varying float vQ;varying float vR;varying vec3 vP;varying vec3 vNw;uniform sampler2D uFo;uniform sampler2D uMa;uniform sampler2D uFl;uniform sampler2D uMl;uniform float uGi;uniform float uY;uniform vec3 uO;uniform float uR;uniform float uF;uniform vec3 uAlt;
 float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fb(vec3 p){return ns(p)*.5+ns(p*2.1)*.25+ns(p*4.3)*.125+ns(p*8.7)*.0625;}
#define uM 0.
varying float vSel;uniform float uPul,uAte;`;
const TL=new THREE.TextureLoader(),FT={},tex=(x,al)=>FT[x]??=['r_'+x+'.jpg','m_'+x+'.png','l_'+x+'.jpg','n_'+x+'.png'].map(n=>{const t=TL.load('piel_'+n+'?v=25',al);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;return t;});
export function piel(u,sx,GL_V,GL_P,GL_E,plano,al,envMap){const c=CARA[sx],T=tex(c.x,al),U={...u,uFo:{value:T[0]},uMa:{value:T[1]},uFl:{value:T[2]},uMl:{value:T[3]},uGi:{value:c.g*Math.PI/180},uY:{value:c.o[1]-.03},uO:{value:new THREE.Vector3(...c.o)},uR:{value:c.R},uF:{value:sx==='f'?1:0},uAlt:{value:new THREE.Vector3(c.j,c.s,0)}};
  const m=new THREE.MeshPhysicalMaterial({envMap,roughness:.52,clearcoat:.12,clearcoatRoughness:.55,envMapIntensity:.8,side:THREE.DoubleSide,clippingPlanes:[plano]});m.forceSinglePass=true;m.clipShadows=true;m.shadowSide=THREE.DoubleSide;m.userData.u=U;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aK;attribute float aQ;varying float vA;varying float vK;varying float vQ;varying float vR;varying vec3 vP;varying vec3 vNw;\n'+GL_V).replace('#include <begin_vertex>','#include <begin_vertex>\n'+GL_P+'vSel=ej.w;vA=aAo;vK=floor(aK/256.+.001);vR=mod(aK,256.)/255.;vQ=aQ;vP=position*uEsc+uMn;vNw=normal;').replace('#include <project_vertex>','#include <project_vertex>\nif(cc.a<.5)gl_Position=vec4(2.,2.,2.,1.);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+RUIDO).replace('#include <color_fragment>',PINTA+'\n if(!gl_FrontFacing&&vK<.5){diffuseColor.rgb*=.45;wF=0.;}').replace('#include <normal_fragment_maps>',PORO).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(uM<.5){if(vK>1.5&&vK<3.5)roughnessFactor=.08;else if(vK>.5)roughnessFactor=.42;else{roughnessFactor=mix(.50,.38,smoothstep(.1,.42,vK<.5?vQ/255.:0.));roughnessFactor+=.10*(ns(vP*300.)-.5);if(vP.y>uAlt.y+.06)roughnessFactor=mix(roughnessFactor,.95,vR);}}').replace('#include <colorspace_fragment>',`#include <colorspace_fragment>
// cabello de la mujer: de la sien hacia atrás la foto toma el tono del cabello propio, para que no quede una mancha gris sobre la oreja
if(uF>.5&&wF>0.){float hm=vK>.5&&vK<1.5?1.:cu*step(vK,.5);if(hm>0.){vec3 lz=vec3(.3,.59,.11);float lc=dot(cF,lz),at=mix(.30,1.,smoothstep(uO.z-.026,uO.z-.074,vP.z));vec3 bz=vK<.5?vec3(.66,.55,.38):gl_FragColor.rgb;cF=mix(cF,bz*clamp(.62+.75*lc,.78,1.08),at*hm);}}
gl_FragColor.rgb=mix(gl_FragColor.rgb,cF*((vK>.5&&vK<1.5)?.90+.2*vR:1.),wF*.94);
if(uAte>0.)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(dot(gl_FragColor.rgb,vec3(.33)))*.35+.52,uAte*(1.-step(.5,vSel)));
if(vSel>.5)gl_FragColor.rgb=mix(gl_FragColor.rgb,vSel>.75?vec3(.15,.70,.42):vec3(.18,.56,.96),.50+.12*uPul);`);};
  return m;}
