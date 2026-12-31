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
const boton=(id,cl="")=>`<button type="button" class="btn ${cl} ${S.items[id]?"si":""}" data-add="${id}" aria-pressed="${!!S.items[id]}" aria-label="${S.items[id]?"Quitar de la lista":"Agregar a la lista"}: ${esc(por(id).n)}">${S.items[id]?"En su lista":"Agregar"}</button>`;

function refrescar(){
  const n=Object.keys(S.items).length;$$("[data-num]").forEach(e=>e.textContent=n);
  $("#barra").hidden=!n;document.body.classList.toggle("con",!!n&&innerWidth<=640);
  $$("[data-add]").forEach(b=>{b.outerHTML=boton(b.dataset.add,b.classList.contains("big")?"big":"")});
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
function ficha(id){
  const i=por(id),d=$("#ficha");if(!i)return;ab=id;
  const li=a=>a.map(x=>`<li>${esc(x)}</li>`).join("");
  d.innerHTML=`<button type="button" class="x" data-cerrar aria-label="Cerrar">${X}</button><div class="cab"><img src="img/${i.img}.jpg" alt="${esc(i.n)}"><div class="tx"><small>${i.cat}</small><h2 id="ft">${esc(i.n)}</h2><p class="lead">${esc(i.t)}</p><p>${esc(i.q)}</p><div class="acts">${boton(id,"big")}<button type="button" class="btn big linea" data-comp>Compartir</button></div></div></div>
  <div class="det"><div><h3>Ventajas</h3><ul>${li(i.v)}</ul></div><div><h3>Le conviene si</h3><ul>${li(i.si)}</ul></div><div class="no"><h3>Quizá no lo necesita si</h3><ul>${li(i.no)}</ul></div></div>
  <div class="junto"><h3>Se complementa con</h3><div>${i.con.map(c=>`<button type="button" data-ver="${c}"><img src="img/${por(c).img}.jpg" alt="">${esc(por(c).n)}</button>`).join("")}</div></div>`;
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
  else if(s.ver)ficha(s.ver);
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
async function tour(){try{(await import("./recorrido.js")).abrir()}catch(e){console.error(e);$("#tour").close();aviso("Este dispositivo no pudo abrir el recorrido")}}
const ruta=()=>{if(location.hash==="#campo")return tour();if(location.hash.startsWith("#p-"))ficha(location.hash.slice(3))};addEventListener("hashchange",ruta);

$("#chips").innerHTML=["Todo",...CATS].map(c=>`<button type="button" data-cat="${c}">${c}</button>`).join("");
$("#packs").innerHTML=PACKS.map((p,k)=>`<article class="pack"><img src="img/${p.img}.jpg" alt="" loading="lazy"><h3>${p.n}</h3><p>${p.d}</p><ul>${p.ids.map(i=>`<li><button type="button" data-ver="${i}">${por(i).n}</button></li>`).join("")}</ul><button type="button" class="btn linea" data-pack="${k}"></button></article>`).join("");
$("#proy").innerHTML=PROY.map(p=>`<div><img src="img/${p[0]}.jpg" alt="" loading="lazy"><h3>${p[1]}</h3><p>${p[2]}</p></div>`).join("");
pintar();refrescar();ruta();
