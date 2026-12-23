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
(function(){var B="https://biblioteca.fundacionreinaelizabeth.com/",L="/biblioteca.html";var v=document.querySelectorAll('a[href="/institucional.html#bibliotecas"]');for(var i=0;i<v.length;i++){v[i].setAttribute("href",L)}if(!document.getElementById("css-menu-bib")){var st=document.createElement("style");st.id="css-menu-bib";st.textContent="@media(min-width:1181px){.marca{flex-shrink:0}}@media(min-width:1181px) and (max-width:1440px){nav.menu>a,nav.menu .dd>button{padding:10px 5px;font-size:.84rem}.marca{font-size:1.1rem}}";document.head.appendChild(st)}var m=document.getElementById("menu");if(m&&!m.querySelector("a[data-bib]")){var a=document.createElement("a");a.href=L;a.setAttribute("data-bib","1");a.textContent="Biblioteca";if(location.pathname==L||location.pathname==L.replace(/\/$/,"")){a.className="activo"}m.insertBefore(a,m.querySelector(".dd.der"))}if(m&&!m.querySelector("a[data-bibreal]")){var r=document.createElement("a");r.href=B;r.target="_blank";r.rel="noopener";r.setAttribute("data-bibreal","1");r.textContent="Biblioteca Real";m.insertBefore(r,m.querySelector(".dd.der"))}var c=document.querySelector("footer .cred");if(c&&!c.querySelector('a[href*="biblioteca.fundacionreinaelizabeth"]')){c.insertAdjacentHTML("beforeend",' · <a class="ingresar" href="'+B+'" target="_blank" rel="noopener">Biblioteca Real</a>')}var P={"/veterinaria.html":"veterinaria","/preescolar.html":"preescolar","/administracion-finanzas.html":"administracion","/maquinaria-pesada.html":"maquinaria","/estudios-biblicos.html":"biblicos","/diplomado-vih.html":"diplomados","/diplomado-autismo.html":"diplomados","/diplomado-docencia.html":"diplomados"};var s=P[location.pathname],f=document.querySelector("footer");if(s&&f&&!document.getElementById("bib-prog")){f.insertAdjacentHTML("beforebegin",'<section id="bib-prog"><div class="wrap"><div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between;background:#fff;border:1px solid #D9E4EE;border-left:5px solid #4A9BE8;border-radius:12px;padding:18px 22px"><div><b style="color:#1866B0;font-size:1.15rem">📚 Biblioteca del programa</b><br><span style="color:#5F6B7A">Libros, manuales y guías gratuitos escogidos para este programa.</span></div><a href="/biblioteca.html#'+s+'" style="background:#4A9BE8;color:#16263F;font-weight:700;padding:11px 18px;border-radius:10px;text-decoration:none">Ver la biblioteca →</a></div></div></section>')}})();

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
    der.insertAdjacentHTML("beforebegin",'<div class="dd" id="dd-adm"><button>Administrativo ▾</button><div class="sub"><a href="https://academia-etdh.skynetgenesis.com/administrativo.html"><b>Documentos administrativos</b><small>Privado · solo rectoría (usuario de AcademIA)</small></a></div></div>');
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",poner); else poner();
})();
