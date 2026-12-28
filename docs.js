// Lista automáticamente los archivos de cada carpeta de "documentos" del repositorio en GitHub.
(function(){
  var REPO="RL-rikardolondono/poliandes-web";
  var listas=document.querySelectorAll("ul.docs[data-carpeta]");
  listas.forEach(function(ul){
    var c=ul.getAttribute("data-carpeta"), k="pd_"+c, cache=null;
    try{cache=JSON.parse(sessionStorage.getItem(k)||"null")}catch(e){}
    if(cache&&Date.now()-cache.t<600000){pintar(ul,cache.d);return}
    fetch("https://api.github.com/repos/"+REPO+"/contents/documentos/"+c+"?ref=main").then(function(r){return r.ok?r.json():null}).then(function(j){
      if(!Array.isArray(j))return;
      var d=j.filter(function(x){return x.type==="file"&&!/^(LEEME|README)/i.test(x.name)&&x.name.charAt(0)!=="."}).map(function(x){return x.name});
      try{sessionStorage.setItem(k,JSON.stringify({t:Date.now(),d:d}))}catch(e){}
      pintar(ul,d);
    }).catch(function(){});
  });
  function pintar(ul,nombres){
    if(!nombres.length){ul.innerHTML='<li style="color:var(--suave)">Pronto publicaremos documentos en esta sección.</li>';return}
    var c=ul.getAttribute("data-carpeta");
    ul.innerHTML=nombres.map(function(n){
      var ext=(n.split(".").pop()||"").toUpperCase().slice(0,4);
      var t=n.replace(/\.[^.]+$/,"").replace(/[_]+/g," ");
      var u="/documentos/"+c+"/"+encodeURIComponent(n);
      return '<li><a href="'+u+'" target="_blank" rel="noopener"><span class="ic">'+ext+'</span><span>'+t.replace(/</g,"&lt;")+'</span></a></li>';
    }).join("");
  }
})();
// Carga también el contenido editable (noticias, eventos, videos y galería).
(function(){if(document.querySelector("[data-bloque]")||document.querySelector(".video-tapa")){var s=document.createElement("script");s.src="/contenido.js";s.defer=true;document.head.appendChild(s)}})();
// Enlace de ingreso del equipo al panel, al final del pie de página (si la página aún no lo tiene).
(function(){var c=document.querySelector("footer .cred");if(!c)return;if(!c.querySelector('a[href="/admin/"]')){c.insertAdjacentHTML("beforeend",' · © 2026 POLIANDES · <a class="ingresar" href="/admin/" rel="nofollow">Ingresar (equipo)</a>')}if(!c.querySelector('a[href*="agenda-ia"]')){c.insertAdjacentHTML("beforeend",' · <a class="ingresar" href="https://agenda-ia.skynetgenesis.com/" target="_blank" rel="nofollow noopener">Agenda-IA (funcionarios)</a>')}})();

// Menú «Biblioteca» → biblioteca propia del sitio (que destaca la Biblioteca Real); pie: Biblioteca Real directa.
(function(){var B="https://biblioteca.fundacionreinaelizabeth.com/",L="/biblioteca.html";var v=document.querySelectorAll('a[href="/institucional.html#bibliotecas"]');for(var i=0;i<v.length;i++){v[i].setAttribute("href",L)}if(!document.getElementById("css-menu-bib")){var st=document.createElement("style");st.id="css-menu-bib";st.textContent="@media(min-width:1181px){.marca{flex-shrink:0}}@media(min-width:1181px) and (max-width:1440px){nav.menu>a,nav.menu .dd>button{padding:10px 5px;font-size:.84rem}.marca{font-size:1.1rem}}";document.head.appendChild(st)}var m=document.getElementById("menu");if(m&&!document.getElementById("dd-bib")){m.insertBefore(Object.assign(document.createElement("div"),{className:"dd",id:"dd-bib",innerHTML:'<button>Bibliotecas ▾</button><div class="sub"><a data-bib="1" href="'+L+'"><b>Biblioteca POLIANDES</b></a><a data-bibreal="1" href="'+B+'" target="_blank" rel="noopener"><b>Biblioteca Real</b></a></div>'}),m.querySelector(".dd.der"))}var c=document.querySelector("footer .cred");if(c&&!c.querySelector('a[href*="biblioteca.fundacionreinaelizabeth"]')){c.insertAdjacentHTML("beforeend",' · <a class="ingresar" href="'+B+'" target="_blank" rel="noopener">Biblioteca Real</a>')}var P={"/veterinaria.html":"veterinaria","/preescolar.html":"preescolar","/administracion-finanzas.html":"administracion","/maquinaria-pesada.html":"maquinaria","/estudios-biblicos.html":"biblicos","/diplomado-vih.html":"diplomados","/diplomado-autismo.html":"diplomados","/diplomado-docencia.html":"diplomados"};var s=P[location.pathname],f=document.querySelector("footer");if(s&&f&&!document.getElementById("bib-prog")){f.insertAdjacentHTML("beforebegin",'<section id="bib-prog"><div class="wrap"><div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between;background:#fff;border:1px solid #D9E4EE;border-left:5px solid #4A9BE8;border-radius:12px;padding:18px 22px"><div><b style="color:#1866B0;font-size:1.15rem">📚 Biblioteca del programa</b><br><span style="color:#5F6B7A">Libros, manuales y guías gratuitos escogidos para este programa.</span></div><a href="/biblioteca.html#'+s+'" style="background:#4A9BE8;color:#16263F;font-weight:700;padding:11px 18px;border-radius:10px;text-decoration:none">Ver la biblioteca →</a></div></div></section>')}})();

// Enlace a la Biblioteca Digital de la Real Academia Española (RAE) en el pie.
(function(){var R="https://rae.es/biblioteca-digital";var c=document.querySelector("footer .cred");if(c&&!c.querySelector('a[href*="rae.es/biblioteca-digital"]')){c.insertAdjacentHTML("beforeend",' · <a class="ingresar" href="'+R+'" target="_blank" rel="noopener">Biblioteca Digital RAE</a>')}})();

// Desde el 1 ene 2027 00:00 (hora Colombia) el campus virtual de POLIANDES es AcademIA: los enlaces al Moodle llevan al portal (SkyNet Genesis, 22 dic 2026).
(function(){
  function cambiar(){
    if(Date.now()<Date.UTC(2027,0,1,5,0,0)) return;
    document.querySelectorAll('a[href*="campusvirtualpoliandes"]').forEach(function(a){
      a.href="https://academia-etdh.skynetgenesis.com/?portal=poliandes";
    });
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",cambiar); else cambiar();
})();

// Menú «Administrativo»: documentos privados de la institución (solo rectoría, entra con el usuario de rectoría de AcademIA). SkyNet Genesis, 23 dic 2026.
(function(){
  function poner(){
    var der=document.querySelector("#menu .dd.der"); if(!der||document.getElementById("dd-adm")) return;
    der.insertAdjacentHTML("beforebegin",'<div class="dd" id="dd-adm"><button>Administrativo ▾</button><div class="sub" style="left:auto;right:0;min-width:280px"><a href="https://academia-etdh.skynetgenesis.com/administrativo.html"><b>Documentos administrativos</b><small style="display:block;font-size:.78rem;opacity:.75">Privado · solo rectoría (usuario de AcademIA)</small></a><a href="https://academia-etdh.skynetgenesis.com/administrativo.html#manual"><b>Manual de marca</b><small style="display:block;font-size:.78rem;opacity:.75">Privado · sellos, colores, letras y textos</small></a><a href="https://academia-etdh.skynetgenesis.com/administrativo.html#pizarra"><b>Pizarra del equipo</b><small style="display:block;font-size:.78rem;opacity:.75">Privado · fechas y tareas del semestre</small></a></div></div>');
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",poner); else poner();
})();

/* Campus Virtual 27 (AcademIA) + menú que siempre cabe en pantalla — 23 dic 2026 */
(function(){
var A="https://academia-etdh.skynetgenesis.com/";
function css(){if(document.getElementById("css-cv27"))return;var s=document.createElement("style");s.id="css-cv27";s.textContent=
"nav.menu .dd>button.cv27{background:#FFC83D;color:#16263F;font-weight:700}"+
"nav.menu .dd>button.cv27:hover{background:#FFC83D;filter:brightness(1.06)}"+
"#menu .sub a[data-crono] small{display:block;font-size:.78rem;color:var(--suave);font-weight:400}#dd-cv27 .sub a small{display:block;font-size:.78rem;color:var(--suave);font-weight:400}"+
"header.top .wrap{max-width:100%}"+
"html.m1 nav.menu>a,html.m1 nav.menu .dd>button{padding:9px 5px;font-size:.8rem}html.m1 .marca{font-size:1.05rem}html.m1 .marca small{font-size:.6rem}"+
"html.m2 .hamb{display:block}html.m2 nav.menu{display:none;position:absolute;top:64px;left:0;right:0;background:var(--azul);flex-direction:column;align-items:stretch;padding:8px 16px 16px;max-height:calc(100vh - 64px);overflow:auto}"+
"html.m2 nav.menu.abierto{display:flex}html.m2 .dd .sub{position:static;box-shadow:none;background:rgba(255,255,255,.08);display:block}html.m2 .dd .sub a{color:#fff}html.m2 .dd .sub a small{color:rgba(255,255,255,.75)!important}"+
"html.m2 nav.menu .dd.der{order:-1;margin-bottom:6px}html.m2 nav.menu .dd>button.cta,html.m2 nav.menu .dd>button.cv27{margin:0;width:100%;text-align:left}html.m2 #dd-cv27{order:-2;margin-bottom:6px}@media(max-width:1180px){#dd-cv27{order:-2;margin-bottom:6px}nav.menu .dd>button.cv27{margin:0;width:100%;text-align:left}#dd-cv27 .sub a small{color:rgba(255,255,255,.75)}}";
document.head.appendChild(s)}
function poner(){var m=document.getElementById("menu");if(!m||document.getElementById("dd-cv27"))return;
var der=m.querySelector(".dd.der");if(der){var bt=der.querySelector("button");if(bt)bt.textContent="Funcionarios ▾";
[].slice.call(der.querySelectorAll(".sub a")).forEach(function(a){var h=a.getAttribute("href")||"";if(!/ingreso=|agenda-ia|funcionarios\.html/.test(h))a.remove()});
var fd=der.querySelector('a[href*="ingreso="] b');if(fd)fd.textContent="Entrar a AcademIA (docentes y funcionarios)"}
var CRONO='/documentos/calendario/Cronograma%20acad%C3%A9mico%20POLIANDES%202027.pdf',cl='<a data-crono="1" href="'+CRONO+'" target="_blank" rel="noopener"><b>📅 Cronograma académico 2027</b><small>PDF · fechas de todo el año</small></a>';
[].slice.call(m.querySelectorAll('.dd')).forEach(function(dd){var b=dd.querySelector('button'),sb=dd.querySelector('.sub');if(!b||!sb||sb.querySelector('[data-crono]'))return;if(/^(Estudiantes|Funcionarios|Administrativo)/.test(b.textContent.trim()))sb.insertAdjacentHTML('afterbegin',cl)});
[].slice.call(m.querySelectorAll('.dd:not(.der) .sub a[href$="?portal=poliandes"]')).forEach(function(a){if(/Portal del estudiante/.test(a.textContent))a.textContent="Campus Virtual 2027 · Portal del estudiante"});
var sal=m.querySelector(':scope>a[href="/profesionales-salud.html"]'),of=m.querySelector(".dd .sub");if(sal&&of){sal.remove();of.insertAdjacentHTML("beforeend",'<a href="/profesionales-salud.html">Cursos de salud</a>')}
var adm=document.getElementById("dd-adm"),bib=document.getElementById("dd-bib");if(adm&&bib)m.insertBefore(adm,m.querySelector(".dd.der"));
m.querySelector(".dd.der").insertAdjacentHTML("beforebegin",'<div class="dd" id="dd-cv27"><button class="cv27">Campus Virtual 27 ▾</button><div class="sub">'+
'<a href="'+A+'?portal=poliandes"><b>Estudiantes</b><small>Entrar al campus virtual 2027 (AcademIA)</small></a>'+
'<a href="'+A+'?ingreso=poliandes"><b>Docentes y funcionarios</b><small>Entrar a AcademIA POLIANDES</small></a></div></div>')}
function ajustar(){var h=document.documentElement,w=document.querySelector("header.top .wrap");if(!w)return;
h.classList.remove("m1","m2");if(window.innerWidth<=1180)return;
var f=function(){var d=document.querySelector("#menu .dd.der");return d&&d.getBoundingClientRect().right>w.getBoundingClientRect().right-4};if(f()){h.classList.add("m1");if(f())h.classList.add("m2")}}
function ir(){css();poner();ajustar();setTimeout(ajustar,400);setTimeout(ajustar,1500)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ir);else ir();
window.addEventListener("resize",ajustar);window.addEventListener("load",ajustar);
})();

/* 27 dic 2026: «Campus virtual 2026» (Moodle) solo hasta el 31 dic 2026 y botón AcademIA al lado */
(function(){var AC="https://academia-etdh.skynetgenesis.com/?ingreso=poliandes";function nuevo(cls){var b=document.createElement("a");b.id="btnAcademia";b.className=cls;b.href=AC;b.textContent="AcademIA";return b;}
function go(){var fin=new Date()>=new Date("2027-01-01T00:00:00-05:00");document.querySelectorAll('a[href*="campusvirtualpoliandes"]').forEach(function(a){var esBtn=a.classList.contains("btn");if(esBtn&&!document.getElementById("btnAcademia"))a.insertAdjacentElement("afterend",nuevo(a.className));if(fin){a.remove();return;}if(a.textContent.trim()==="Campus virtual")a.textContent="Campus virtual 2026";});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();})();

/* 28 dic 2026: UNA sola entrada «Entrar a AcademIA» (estudiantes, docentes y funcionarios) y el Moodle 2026 oculto (solo rectoría). SkyNet Genesis. */
(function(){var U="https://academia-etdh.skynetgenesis.com/?portal=poliandes",T="Entrar a AcademIA";
function go(){
document.querySelectorAll('a[href*="campusvirtualpoliandes"]').forEach(function(a){a.remove()});
document.querySelectorAll('a[href*="academia-etdh.skynetgenesis.com"]').forEach(function(a){var h=a.getAttribute("href")||"";
if(/matricula|administrativo|antiguo/.test(h))return;
if(!/[?&](portal|ingreso)=|\.com\/?$/.test(h))return;
a.href=U;if(/egresad/i.test(a.textContent))return;
var b=a.querySelector("b");if(b){b.textContent=T;var s=a.querySelector("small");if(s)s.textContent="Estudiantes, docentes y funcionarios"}
else if(a.id==="btnAcademia"||a.classList.contains("btn")||a.children.length===0)a.textContent=T;
else{var w=document.createTreeWalker(a,NodeFilter.SHOW_TEXT),n,f=0;while(n=w.nextNode()){if(!f&&n.nodeValue.trim()){n.nodeValue=T;f=1}else if(f&&!/^\s*$/.test(n.nodeValue)&&!(n.parentNode&&n.parentNode.tagName==="SMALL"))n.nodeValue=""}}});
document.querySelectorAll(".sub,p,div.botones,.acciones").forEach(function(c){var vistos=0;[].slice.call(c.querySelectorAll(':scope>a')).forEach(function(a){if(a.getAttribute("href")===U&&/Entrar a AcademIA/.test(a.textContent)){if(vistos)a.remove();vistos++}})});
document.querySelectorAll("p,li").forEach(function(e){if(/campus virtual actual \(Moodle\)/i.test(e.textContent)&&e.textContent.length<400)e.textContent="Después de matricularse en línea, toque «Entrar a AcademIA» y entre con su número de documento y la contraseña que creó. Desde AcademIA abre su campus virtual."});
var cv=document.getElementById("dd-cv27");if(cv&&!cv.dataset.uno){cv.dataset.uno=1;var sb=cv.querySelector(".sub");if(sb)sb.remove();var bt=cv.querySelector("button");if(bt){bt.textContent=T;bt.addEventListener("click",function(){location.href=U})}}
}
function ir(){go();setTimeout(go,50);setTimeout(go,600)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ir);else ir();})();
