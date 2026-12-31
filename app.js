const TEL="573145040830", MAIL="info@wgturf.com", KEY="wgturf-lista";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const por=id=>ITEMS.find(i=>i.id===id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const llano=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const X='<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15"/></svg>';
let S={items:{},datos:{}};
try{const g=JSON.parse(localStorage.getItem(KEY));if(g&&g.items){for(const k in g.items)if(!por(k))delete g.items[k];S={items:g.items,datos:g.datos||{}}}}catch{}
const guardar=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
let cat="Todo",ab=null,tm;
const aviso=t=>{const a=$("#aviso");a.textContent=t;a.classList.add("on");clearTimeout(tm);tm=setTimeout(()=>a.classList.remove("on"),2200)};
const boton=(id,cl="")=>`<button type="button" class="btn ${cl} ${S.items[id]?"si":""}" data-add="${id}" aria-pressed="${!!S.items[id]}" aria-label="${S.items[id]?"Quitar de la lista":"Agregar a la lista"}: ${esc(por(id).n)}">${S.items[id]?"En su lista":cl.includes("big")?"Agregar a mi lista":"Agregar"}</button>`;

function refrescar(){
  const n=Object.keys(S.items).length;$$("[data-num]").forEach(e=>e.textContent=n);
  $("#barra").hidden=!n;document.body.classList.toggle("con",!!n&&innerWidth<=640);
  $$("[data-add]").forEach(b=>{b.outerHTML=boton(b.dataset.add,b.classList.contains("big")?"big":"")});
  $$("[data-tras]").forEach(b=>b.hidden=!S.items[b.dataset.tras]);
  $$("[data-pack]").forEach(b=>{const t=PACKS[b.dataset.pack].ids.every(i=>S.items[i]);b.textContent=t?"Ver mi lista":"Agregar los tres";});
}
function pintar(){
  const q=llano($("#q").value.trim());
  const r=ITEMS.filter(i=>(cat==="Todo"||i.cat===cat)&&(!q||q.split(/\s+/).every(p=>llano([i.n,i.t,i.q,i.cat,...i.v,...i.si].join(" ")).includes(p))));
  $("#cuenta").textContent=r.length===1?"1 resultado":r.length+" resultados";
  $("#grid").innerHTML=r.map(i=>`<article class="card"><img src="img/${i.img}.jpg" alt="" loading="lazy" width="900" height="675"><div class="c"><small>${i.cat}</small><h3><button type="button" data-ver="${i.id}">${esc(i.n)}</button></h3><p>${esc(i.t)}</p><div class="f"><span aria-hidden="true">Ver si le conviene</span>${boton(i.id)}</div></div></article>`).join("")
   ||`<div class="vacio"><h3>No encontramos ese producto</h3><button type="button" class="btn" data-limpiar>Ver todo el catálogo</button></div>`;
  $$("#chips button").forEach(b=>b.setAttribute("aria-pressed",b.textContent===cat));
}
const actual=d=>{const c=d.querySelector(".cinta");return c.clientWidth?Math.round(c.scrollLeft/c.clientWidth):0};
function marcar(d){const k=actual(d),u=d.querySelectorAll(".cinta img").length-1;d.querySelectorAll("[data-mini]").forEach((b,j)=>j===k?b.setAttribute("aria-current","true"):b.removeAttribute("aria-current"));const a=d.querySelector(".izq"),s=d.querySelector(".der");if(a){a.classList.toggle("fin",k===0);s.classList.toggle("fin",k===u)}}
function irFoto(d,k){const c=d.querySelector(".cinta");c.scrollTo({left:k*c.clientWidth,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}
function ficha(id){
  const i=por(id),d=$("#ficha");if(!i)return;ab=id;
  const li=a=>a.map(x=>`<li>${esc(x)}</li>`).join("");
  const F=FOTOS[id],n=ITEMS.indexOf(i),m=F.length>1,ant=ITEMS[(n+ITEMS.length-1)%ITEMS.length],sig=ITEMS[(n+1)%ITEMS.length];
  const fl=g=>`<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${g?"M7 3l6 6-6 6":"M11 3L5 9l6 6"}"/></svg>`;
  d.innerHTML=`<div class="fbar"><span>${i.cat}</span><button type="button" class="texto" data-comp>Compartir</button><button type="button" class="x" data-cerrar aria-label="Cerrar">${X}</button></div>
  <div class="cab"><div class="gal"><div class="vista"><div class="cinta" ${m?`tabindex="0" role="group" aria-label="Fotos de ${esc(i.n)}"`:""}>${F.map((f,k)=>`<img src="img/${f[0]}.jpg" alt="${esc(f[1])}" width="1200" height="900" ${k?'loading="lazy"':""}>`).join("")}</div>
  ${m?`<button type="button" class="x fl izq" data-foto="-1" aria-label="Foto anterior">${fl(0)}</button><button type="button" class="x fl der" data-foto="1" aria-label="Foto siguiente">${fl(1)}</button>`:""}</div>
  ${m?`<div class="minis">${F.map((f,k)=>`<button type="button" data-mini="${k}" aria-label="Ver foto ${k+1} de ${F.length}" ${k?"":'aria-current="true"'}><img src="img/${f[0]}.jpg" alt=""></button>`).join("")}</div>`:""}</div>
  <div class="tx"><h2 id="ft">${esc(i.n)}</h2><p class="lead">${esc(i.t)}</p><p>${esc(i.q)}</p><ul class="vent">${li(i.v)}</ul>
  <div class="acts">${boton(id,"big")}<button type="button" class="btn big linea" data-lista data-tras="${id}" ${S.items[id]?"":"hidden"}>Ver mi lista</button></div></div></div>
  <div class="det"><h3>¿Es lo que su campo necesita?</h3><div><h4>Le conviene si</h4><ul>${li(i.si)}</ul></div><div class="no"><h4>Quizá no lo necesita si</h4><ul>${li(i.no)}</ul></div></div>
  <div class="junto"><h3>Se complementa con</h3><div>${i.con.map(c=>`<article><img src="img/${por(c).img}.jpg" alt="" loading="lazy" width="1200" height="900"><h4><button type="button" data-ver="${c}">${esc(por(c).n)}</button></h4>${boton(c)}</article>`).join("")}</div></div>
  <nav class="otros" aria-label="Otros productos"><button type="button" data-ver="${ant.id}"><small>Anterior</small>${esc(ant.n)}</button><button type="button" data-ver="${sig.id}"><small>Siguiente</small>${esc(sig.n)}</button></nav>`;
  const ci=d.querySelector(".cinta");ci.scrollLeft=0;ci.addEventListener("scroll",()=>marcar(d),{passive:true});marcar(d);
  if(!d.open)d.showModal();d.scrollTop=0;
  if(location.hash!=="#p-"+id)history.replaceState(null,"","#p-"+id);
}
function lista(){
  const d=$("#lista"),ids=Object.keys(S.items);
  const cab=`<div class="h"><h2 id="lt">Mi lista</h2><button type="button" class="x" data-cerrar aria-label="Cerrar">${X}</button></div>`;
  d.innerHTML=ids.length?`<form novalidate>${cab}<div class="b">${ids.map(id=>{const i=por(id);return`<div class="it"><div class="r"><img src="img/${i.img}.jpg" alt=""><h3>${esc(i.n)}</h3><button type="button" class="quitar" data-quitar="${id}" aria-label="Quitar ${esc(i.n)}">Quitar</button></div>${i.campos.map((c,k)=>`<label>${c} <i>(opcional)</i><input data-c="${id}|${k}" value="${esc(S.items[id][k]||"")}"></label>`).join("")}</div>`}).join("")}
  <div class="datos"><h3>Sus datos</h3><label>Nombre<input data-d="nombre" autocomplete="name" value="${esc(S.datos.nombre||"")}" aria-describedby="en"><span class="err" id="en"></span></label><label>Club o empresa <i>(opcional)</i><input data-d="club" autocomplete="organization" value="${esc(S.datos.club||"")}"></label><label>Comentario <i>(opcional)</i><textarea rows="3" data-d="nota">${esc(S.datos.nota||"")}</textarea></label></div></div>
  <div class="p"><button class="btn big">Pedir cotización por WhatsApp</button><button type="button" class="link" style="background:none;border:0;cursor:pointer" data-mail>Enviar por correo</button><p>Se abre el mensaje ya escrito y usted lo envía. Pedir la cotización no lo compromete a comprar.</p></div></form>`
  :`<form>${cab}<div class="b nada"><h3>Su lista está vacía</h3><p>Agregue lo que quiera cotizar.</p><button type="button" class="btn" data-cerrar>Ver catálogo</button></div></form>`;
  if(!d.open)d.showModal();
}
function mensaje(){
  const D=S.datos,L=[`Hola, soy ${D.nombre.trim()}${D.club?.trim()?" de "+D.club.trim():""}. Quiero cotizar:`,""];
  Object.keys(S.items).forEach((id,n)=>{const i=por(id);L.push(`${n+1}. ${i.n}`);i.campos.forEach((c,k)=>{const v=(S.items[id][k]||"").trim();if(v)L.push(`   ${c}: ${v}`)})});
  if(D.nota?.trim())L.push("","Comentario: "+D.nota.trim());return L.join("\n");
}
function enviar(por){
  if(!S.datos.nombre?.trim()){$("#en").textContent="Escriba su nombre para saber quién pide.";const c=$('[data-d="nombre"]');c.setAttribute("aria-invalid","true");c.focus();return}
  const m=encodeURIComponent(mensaje());
  if(por==="mail")location.href=`mailto:${MAIL}?subject=${encodeURIComponent("Solicitud de cotización")}&body=${m}`;
  else window.open(`https://wa.me/${TEL}?text=${m}`,"_blank","noopener");
}
document.addEventListener("click",async e=>{
  const b=e.target.closest("button");
  if(e.target.tagName==="DIALOG"){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();return}
  if(!b)return;const s=b.dataset;
  if(s.add){const id=s.add,dl=b.closest("dialog");if(S.items[id]){delete S.items[id];aviso("Quitado de su lista")}else{S.items[id]={};aviso("Agregado a su lista")}guardar();
    const z=dl||b.closest(".card");refrescar();z?.querySelector(`[data-add="${id}"]`)?.focus()}
  else if(s.pack){const ids=PACKS[s.pack].ids;if(ids.every(i=>S.items[i]))return lista();ids.forEach(i=>S.items[i]??={});guardar();refrescar();aviso("Agregados a su lista")}
  else if(s.ver){ficha(s.ver);$("#ficha [data-cerrar]").focus({preventScroll:true})}
  else if(s.mini)irFoto(b.closest("dialog"),+s.mini);
  else if(s.foto){const d=b.closest("dialog");irFoto(d,actual(d)+ +s.foto)}
  else if("lista" in s)lista();
  else if(s.quitar){delete S.items[s.quitar];guardar();refrescar();lista();$("#lista [data-cerrar]").focus()}
  else if("cerrar" in s)b.closest("dialog").close();
  else if("limpiar" in s){cat="Todo";$("#q").value="";pintar()}
  else if(s.cat){cat=s.cat;pintar()}
  else if("tour" in s)tour();
  else if("mail" in s)enviar("mail");
  else if("comp" in s){const i=por(ab),url=location.href;if(navigator.share)navigator.share({title:i.n,text:i.t,url}).catch(()=>{});else try{await navigator.clipboard.writeText(url);b.textContent="Enlace copiado"}catch{b.textContent="Copie el enlace del navegador"}}
});
$("#lista").addEventListener("submit",e=>{e.preventDefault();if(Object.keys(S.items).length)enviar()});
$("#lista").addEventListener("input",e=>{const s=e.target.dataset;if(s.c){const[i,k]=s.c.split("|");S.items[i][k]=e.target.value}if(s.d){S.datos[s.d]=e.target.value;if(s.d==="nombre"){$("#en").textContent="";e.target.removeAttribute("aria-invalid")}}guardar()});
$("#ficha").addEventListener("close",()=>{ab=null;if(location.hash.startsWith("#p-"))history.replaceState(null,"",location.pathname+location.search)});
$("#q").addEventListener("input",pintar);
addEventListener("resize",()=>document.body.classList.toggle("con",!$("#barra").hidden&&innerWidth<=640));
async function tour(){try{(await import("./recorrido.js?v=8")).abrir()}catch(e){console.error(e);$("#tour").close();aviso("Este dispositivo no pudo abrir el recorrido")}}
const ruta=()=>{if(location.hash==="#campo")return tour();if(location.hash.startsWith("#p-"))ficha(location.hash.slice(3))};addEventListener("hashchange",ruta);

$("#chips").innerHTML=["Todo",...CATS].map(c=>`<button type="button" data-cat="${c}">${c}</button>`).join("");
$("#packs").innerHTML=PACKS.map((p,k)=>`<article class="pack"><img src="img/${p.img}.jpg" alt="" loading="lazy"><h3>${p.n}</h3><p>${p.d}</p><ul>${p.ids.map(i=>`<li><button type="button" data-ver="${i}">${por(i).n}</button></li>`).join("")}</ul><button type="button" class="btn linea" data-pack="${k}"></button></article>`).join("");
$("#proy").innerHTML=PROY.map(p=>`<div><img src="img/${p[0]}.jpg" alt="" loading="lazy"><h3>${p[1]}</h3><p>${p[2]}</p></div>`).join("");
pintar();refrescar();ruta();
