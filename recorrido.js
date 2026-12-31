// Recorrido por el campo: caminar, volar el dron, regar, cortar y tomar una muestra de suelo.
import * as T from "./lib/three.module.min.js";
import {movil,uni,altura,regar,cortar,medidas,crear,cortadora,dron,unir,cil,troncos,dLago,dGreen,fx,AGUA} from "./mundo.js?v=6";
const quieto=matchMedia("(prefers-reduced-motion:reduce)").matches,OJO=1.7,PI=Math.PI;
const D=document.getElementById("tour"),$=s=>D.querySelector(s),C=(v,a=0,b=1)=>v<a?a:v>b?b:v,sua=x=>x*x*(3-2*x);
const ASP=[[-10,31,16],[14,27,15],[-9,6,16],[11,12,15],[-15,-14,15],[4,-14,16],[-6,-47,15],[13,-41,15]];
// at: donde queda la persona; mira: hacia donde mira; e: etiqueta
const LUG=[
{id:"dron",n:"Dron",at:[4,45],mira:[6,38],e:[6.2,1.1,39.5],h:"Hay zonas secas en la calle y en el green",d:"Vuele el dron para ver cuáles son.",ids:["salud","mapeo","direccion"]},
{id:"riego",n:"Riego",at:[3.5,17.2],mira:[11,12],e:[11,1.3,12],h:"Ocho aspersores cubren este hoyo",d:"Préndalos y el césped seco se recupera.",ids:["turbinas","ihs","icdhp","pilot","riego"]},
{id:"corte",n:"Corte",at:[-7.6,29.5],mira:[-3.6,23],e:[-3.2,2.6,23],h:"La calle está sin cortar",d:"Súbase a la cortadora y deje las franjas.",ids:["cuchillas","molinetes","nueva"]},
{id:"suelo",n:"Suelo",at:[1.2,-38.4],mira:[1.2,-43],e:[1.2,1.3,-42.2],h:"El green se seca antes que lo demás",d:"Tome una muestra y mire las capas.",ids:["lab","plan"]},
{id:"plano",n:"Bunker",at:[8.5,3],mira:[15.5,-3.5],e:[15.5,1.2,-3],h:"El bunker se dibuja antes de construirlo",d:"Mire el hoyo desde arriba, con sus curvas de nivel.",ids:["diseno","obra"]},
{id:"taller",n:"Taller",at:[27.5,29.5],mira:[41,28],e:[33.5,4.7,28],h:"El taller guarda máquinas y repuestos",d:"Cada equipo tiene su hoja de vida y su mantenimiento.",ids:["gestion","filtros","reacond","super","mantenimiento"]}];
let ren,scn,sol,cu,pasto,cam,raf=0,ult=0,abierto=false,listo=false,modo="pie",cerca=null,fijo=null;
let x=1,z=47.5,yaw=0,pit=-.06,paso=0,meta=null,trab=0,mez=null,osc=0;
const tec=new Set(),man=[0,0],pos=new T.Vector3(),mir=new T.Vector3(),v=new T.Vector3(),des={p:new T.Vector3(),l:new T.Vector3()};
let mq,maq={x:-3.4,z:23,a:.12,v:0,auto:null},dr,vuelo=null,asp=[],turb,sonda,muestra,sT=-1,etis=[],verMapa=false,verPlano=false,tReg=0,tMed=0;

function chorro(X,Z,r){
 const N=movil?600:1800,s=new Float32Array(N*3);for(let i=0;i<N*3;i++)s[i]=Math.random();const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(s,3));
 const u={t:uni.t,k:{value:0},r:{value:r},e:{value:ren.getPixelRatio()*(movil?.8:1)}};
 const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:`uniform float t,k,r,e;varying float a;void main(){float f=fract(position.x+t*.62);float b=floor(position.y*2.)*3.14159+t*.55-f*.4+(position.z-.5)*(.06+.3*f);
  float d=f*r*(.9+.1*position.z)*k;vec3 q=vec3(cos(b)*d,.18+f*(1.-f)*r*.8*k+(fract(position.y*17.)-.5)*.5*f*f,sin(b)*d);a=k*(1.-f*.7)*.6;vec4 v=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=e*clamp((30.+f*85.)/-v.z,1.4,13.);}`,
  fragmentShader:"varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.92,.96,1.,a*(1.-smoothstep(.1,.5,d)));}"}));
 m.position.set(X,altura(X,Z),Z);m.frustumCulled=false;m.visible=false;scn.add(m);return{m,u,x:X,z:Z,r,on:false,k:0}}
const carta=(t,al)=>{const q=t.image.width/t.image.height,m=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true}));m.scale.set(al*q,al,1);m.center.set(.5,0);return m};
async function montar(){
 ren=new T.WebGLRenderer({canvas:$("canvas"),antialias:!movil||devicePixelRatio<2,powerPreference:"high-performance"});ren.setPixelRatio(Math.min(devicePixelRatio,movil?1.6:1.75));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;
 const car=new T.TextureLoader(),tx=u=>car.loadAsync(u).then(t=>{t.colorSpace=T.SRGBColorSpace;return t});
 const [ci,logo,tt]=await Promise.all([tx(`tour/riego${movil?"-m":""}.webp`),tx("img/logo.png"),tx("tour/s-turbina.webp")]);ci.mapping=T.EquirectangularReflectionMapping;ci.wrapS=T.RepeatWrapping;
 ({scn,sol,cu,pasto}=crear(ren,ci,logo));cam=new T.PerspectiveCamera(62,1,.08,900);
 mq=cortadora();scn.add(mq);dr=dron();scn.add(dr);dr.position.set(6.2,altura(6.2,39.5)+.3,39.5);
 asp=ASP.map(a=>chorro(...a));const ta=new T.Mesh(unir(ASP.map(([X,Z])=>[cil(.13,.13,.05,X,altura(X,Z)+.015,Z),0x15181a])),new T.MeshLambertMaterial({vertexColors:true}));scn.add(ta);
 turb=carta(tt,1.15);turb.position.set(11,altura(11,12)-1.3,12);turb.visible=false;scn.add(turb);
 // sonda de suelo y muestra con capas
 const gx=1.2,gz=-42.2,gy=altura(gx,gz);sonda=new T.Group();const pz=new T.Mesh(unir([[cil(.035,.03,1.1,0,.55,0),0xc9cdd0],[cil(.02,.02,.5,0,1.1,0,0,0,PI/2),0x17191a]]),new T.MeshStandardMaterial({vertexColors:true,metalness:.6,roughness:.3}));pz.castShadow=true;sonda.add(pz);sonda.position.set(gx,gy,gz);scn.add(sonda);
 const cp=[[.03,0x4f8a2c],[.06,0x5b4427],[.2,0xb99f6d],[.09,0x8c7a5a],[.12,0x8f918f]];let h=.5;const L=cp.map(([a,c])=>{h-=a;return[cil(.06,.06,a,0,h+a/2,0,0,0,0,28),c]});muestra=new T.Mesh(unir(L),new T.MeshLambertMaterial({vertexColors:true}));muestra.castShadow=true;muestra.visible=false;muestra.position.set(gx,gy,gz);scn.add(muestra);
 $(".paradas").innerHTML=LUG.map((l,i)=>`<button type="button" data-ir="${i}">${l.n}</button>`).join("");
 const ca=$(".etiquetas");etis=LUG.map((l,i)=>{const b=document.createElement("button");b.type="button";b.className="eti";b.dataset.ir=i;b.innerHTML=`<span>${l.n}<small></small></span>`;ca.append(b);return{b,l,s:b.querySelector("small"),v:new T.Vector3(l.e[0],altura(l.e[0],l.e[2])+l.e[1],l.e[2])}});
 entradas();yaw=Math.atan2(-(6-x),-(30-z));colocar(1);listo=true;
}
const medir=()=>{const c=$(".lienzo");if(!ren||!c.clientWidth)return;ren.setSize(c.clientWidth,c.clientHeight,false);cam.aspect=c.clientWidth/c.clientHeight;cam.fov=cam.aspect<1?74:62;cam.updateProjectionMatrix()};
const guia=t=>{const g=$(".guia");if(t)g.textContent=t;g.classList.toggle("fuera",!t)};
function entradas(){
 const c=$(".lienzo");let on=null,px,py,mv=0;
 c.addEventListener("pointerdown",e=>{if(on!==null)return;on=e.pointerId;px=e.clientX;py=e.clientY;mv=0;c.setPointerCapture(on)});
 c.addEventListener("pointermove",e=>{if(e.pointerId!==on)return;const q=cam.fov*PI/180/c.clientHeight*1.25,a=e.clientX-px,b=e.clientY-py;px=e.clientX;py=e.clientY;mv+=Math.abs(a)+Math.abs(b);if(modo==="maquina")osc+=a*q;else{yaw+=a*q;pit=C(pit+b*q,-1.2,.7)}});
 c.addEventListener("pointerup",e=>{if(e.pointerId!==on)return;on=null;if(mv<7&&modo==="pie"){const r=c.getBoundingClientRect(),p=tocar((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);if(p){meta=p;trab=0;guia("")}}});
 c.addEventListener("pointercancel",()=>on=null);
 const T1={ArrowUp:"w",ArrowDown:"s",ArrowLeft:"a",ArrowRight:"d"};
 D.addEventListener("keydown",e=>{const k=T1[e.key]||e.key.toLowerCase();if("wasd".includes(k)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();tec.add(k);meta=null;guia("")}else if(k==="shift")tec.add(k)});
 D.addEventListener("keyup",e=>tec.delete(T1[e.key]||e.key.toLowerCase()));addEventListener("blur",()=>tec.clear());
 const m=$(".mando"),pu=m.firstElementChild;let id=null;const mo=e=>{const r=m.getBoundingClientRect();let a=(e.clientX-r.left)/r.width*2-1,b=(e.clientY-r.top)/r.height*2-1;const l=Math.max(1,Math.hypot(a,b));a/=l;b/=l;man[0]=a;man[1]=-b;pu.style.transform=`translate(${a*38}px,${b*38}px)`;meta=null;guia("")},fi=()=>{id=null;man[0]=man[1]=0;pu.style.transform=""};
 m.addEventListener("pointerdown",e=>{id=e.pointerId;m.setPointerCapture(id);mo(e)});m.addEventListener("pointermove",e=>e.pointerId===id&&mo(e));m.addEventListener("pointerup",fi);m.addEventListener("pointercancel",fi);
 D.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const s=b.dataset;if(s.ir)ir(+s.ir);else if(s.ac){guia("");ACC[s.ac]?.()}});
 D.addEventListener("close",()=>{abierto=false;tec.clear();cancelAnimationFrame(raf)});addEventListener("resize",medir);
}
function tocar(a,b){v.set(a,b,.5).unproject(cam).sub(cam.position).normalize();for(let d=1;d<70;d+=.35){const X=cam.position.x+v.x*d,Y=cam.position.y+v.y*d,Z=cam.position.z+v.z*d;if(Y<altura(X,Z))return dLago(X,Z)>.5?[X,Z]:null}return null}
// la camara pasa de una vista a otra sin saltos
const pasar=(s=1.4)=>{mez={p:pos.clone(),l:mir.clone(),t:0,s:quieto?.01:s}};
function ir(i){const l=LUG[i];salir(true);verMapa=verPlano=false;turb.sube=false;const d=Math.hypot(l.at[0]-x,l.at[1]-z);pasar(C(d/22,.9,2.6));mez.alto=C((d-12)/9,0,6);x=l.at[0];z=l.at[1];yaw=Math.atan2(x-l.mira[0],z-l.mira[1]);pit=-.13;meta=null;guia("");fijo=l;panel(l)}
function salir(sin){if(modo==="maquina"){x=maq.x+Math.cos(maq.a)*1.6;z=maq.z-Math.sin(maq.a)*1.6;yaw=maq.a;pit=-.1;maq.auto=null}if(modo!=="pie"&&!sin)pasar();if(modo==="dron"){vuelo=null;x=LUG[0].at[0];z=LUG[0].at[1];yaw=0;uni.barrido.value=-90}modo="pie";sT=-1;man[0]=man[1]=0;mando()}
const mando=()=>$(".mando").hidden=!movil||modo==="dron"||modo==="plano"||modo==="sonda";
const bt=(a,t,p)=>`<button type="button" data-ac="${a}" ${p===undefined?"":`aria-pressed="${p}"`}>${t}</button>`;
function panel(l,h,d,b){
 cerca=l;$("[data-h]").textContent=h??l?.h??"Un hoyo completo para recorrer";$("[data-d]").textContent=d??l?.d??"Acérquese a un punto o elíjalo arriba.";
 const n=asp.filter(a=>a.on).length;
 b??={dron:bt("volar","Volar el dron")+bt("mapa","Mapa de salud",verMapa),riego:bt("todos",n===8?"Apagar todos":"Prender los ocho",n===8)+bt("turbina","Ver la turbina",turb.sube===true)+bt("mapa","Mapa de salud",verMapa),corte:bt("subir","Subirse a la cortadora"),suelo:bt("sonda","Tomar la muestra"),plano:bt("plano","Ver el plano",verPlano),taller:""}[l?.id]??"";
 $(".ctl").innerHTML=b;$(".prod").innerHTML=(l?.ids||[]).map(i=>`<button type="button" data-ver="${i}">${ITEMS.find(q=>q.id===i).n}</button>`).join("");
 D.querySelectorAll(".paradas button").forEach((q,i)=>LUG[i]===l?q.setAttribute("aria-current","location"):q.removeAttribute("aria-current"));
}
const ACC={
 volar(){pasar(1.2);modo="dron";vuelo={t:0};verMapa=true;uni.barrido.value=70;mando();panel(LUG[0],"Volando sobre el hoyo","Rojo es césped seco. Verde es césped sano.",bt("bajar","Bajar"))},
 bajar(){salir();verMapa=false;panel(LUG[0],"Ya sabe dónde está seco","Ahora prenda los aspersores y mire cómo se recupera el césped.",bt("aregar","Ir a regar")+bt("mapa","Mapa de salud",verMapa))},
 aregar(){ir(1)},mapa(){verMapa=!verMapa;uni.barrido.value=-90;panel(cerca)},
 todos(){const v=!asp.every(a=>a.on);asp.forEach(a=>a.on=v);panel(LUG[1],v?"Los ocho aspersores están regando":null,v?"Cada uno cubre su radio y se maneja por separado.":null)},
 turbina(){turb.sube=!turb.sube;if(turb.sube){pasar(1.3);x=8.9;z=13.9;yaw=Math.atan2(x-11+(cam.aspect<1?0:.55),z-12+(cam.aspect<1?0:.6));pit=cam.aspect<1?-.42:-.3;meta=null;fijo=LUG[1]}panel(LUG[1],turb.sube?"La turbina se revisa desde arriba":null,turb.sube?"Los módulos quedan dentro, bajo la tapa. No hay que excavar.":null)},
 subir(){pasar(1.2);modo="maquina";osc=0;maq.auto=null;mando();panel(LUG[2],"Usted maneja",movil?"Use el control redondo para avanzar y girar.":"Avance y gire con las flechas o con W, A, S, D.",bt("auto","Que corte sola",false)+bt("bajarse","Bajarse"));guia(movil?"":"Flechas para manejar");setTimeout(()=>guia(""),3500)},
 auto(){const v=!maq.auto;maq.auto=v?ruta():null;panel(LUG[2],v?"La cortadora hace las franjas":"Usted maneja",v?"Va y vuelve, y cada pasada queda en sentido contrario.":"Siga donde quedó.",bt("auto","Que corte sola",v)+bt("bajarse","Bajarse"))},
 bajarse(){salir();panel(LUG[2],"Así queda la calle","El corte limpio depende de cuchillas y molinetes en buen estado.")},
 sonda(){pasar(1);modo="sonda";sT=0;mando();panel(LUG[3],"La sonda entra en el green","La muestra sale con las capas del suelo.",bt("listoS","Volver al green"))},
 listoS(){salir();panel(LUG[3])},
 plano(){if(modo==="plano"){verPlano=false;salir();panel(LUG[4],"Este bunker estaba en el plano","Diseño, movimiento de tierra y construcción los hace el mismo equipo.")}else{pasar(1.8);modo="plano";verPlano=true;mando();panel(LUG[4],"Así se ve el hoyo en el plano","Las curvas muestran el relieve y hacia dónde corre el agua.",bt("plano","Volver al campo"))}}
};
function ruta(){const R=[];[-8,-4.6,-1.2,2.2,5.6,8.6].forEach((o,i)=>{const P=[];for(let q=43;q>=-33;q-=3)P.push([fx(q)+o,q]);if(i%2)P.reverse();R.push(...P)});return{R,i:0}}
const giro=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
function libre(X,Z,r){if(dLago(X,Z)<.6||Math.hypot(X,Z)>74)return false;for(const t of troncos)if(Math.hypot(X-t[0],Z-t[1])<t[2]+r)return false;if(X>33.4&&X<47&&Math.abs(Z-28)<8.2&&(Math.abs(Math.abs(Z-28)-7)<.5||X>44.5))return false;return true}
function andar(dt){
 if(modo!=="pie"){if(modo==="plano"){const a=cam.aspect<1;des.p.set(15,a?46:32,a?26:18);des.l.set(a?6:5,0,a?-2:-9)}return}
 let f=(tec.has("w")?1:0)-(tec.has("s")?1:0)+man[1],l=(tec.has("d")?1:0)-(tec.has("a")?1:0)+man[0];const m=Math.hypot(f,l);
 let dx=0,dz=0,s=(tec.has("shift")?8:4.6);if(m>.08){const k=Math.min(1,m)/m;f*=k;l*=k;dx=-Math.sin(yaw)*f+Math.cos(yaw)*l;dz=-Math.cos(yaw)*f-Math.sin(yaw)*l;fijo=null}
 else if(meta){const a=meta[0]-x,b=meta[1]-z,d=Math.hypot(a,b);if(d<.4)meta=null;else{dx=a/d;dz=b/d;s=6;fijo=null}}
 if(dx||dz){const a=x+dx*s*dt,b=z+dz*s*dt,x0=x,z0=z;if(libre(a,b,.3)){x=a;z=b}else if(libre(a,z,.3))x=a;else if(libre(x,b,.3))z=b;const h=Math.hypot(x-x0,z-z0);paso+=h;if(meta&&h<s*dt*.3&&(trab+=dt)>.5)meta=null}
 const h=altura(x,z)+OJO+(quieto?0:Math.sin(paso*3.6)*.025);des.p.set(x,h,z);des.l.set(x-Math.sin(yaw)*Math.cos(pit)*10,h+Math.sin(pit)*10,z-Math.cos(yaw)*Math.cos(pit)*10)}
function manejar(dt){
 let g=(tec.has("w")?1:0)-(tec.has("s")?1:0)+man[1],l=(tec.has("a")?1:0)-(tec.has("d")?1:0)-man[0],tope=6.5;
 if(modo!=="maquina")g=l=0;
 if(maq.auto&&modo==="maquina"){const A=maq.auto,p=A.R[A.i];if(!p){maq.auto=null;panel(LUG[2],"La calle quedó cortada","Las franjas salen del sentido de cada pasada.",bt("bajarse","Bajarse"))}else{const d=Math.hypot(p[0]-maq.x,p[1]-maq.z),e=giro(maq.a,Math.atan2(maq.x-p[0],maq.z-p[1]));if(d<2.2)A.i++;g=Math.abs(e)>1?.35:1;l=C(e*2.4,-1.6,1.6);tope=11}}
 maq.v+=((g>0?g*tope:g*2.6)-maq.v)*Math.min(1,dt*2.4);maq.a+=C(l,-1.6,1.6)*dt*1.15*C(Math.abs(maq.v)/2.2,0,1)*Math.sign(maq.v||1);
 const X=maq.x-Math.sin(maq.a)*maq.v*dt,Z=maq.z-Math.cos(maq.a)*maq.v*dt;if(libre(X,Z,.9)||maq.auto){maq.x=X;maq.z=Z}else maq.v*=-.2;
 if(Math.abs(maq.v)>.3&&maq.v>0&&modo==="maquina")cortar(maq.x-Math.sin(maq.a)*1.1,maq.z-Math.cos(maq.a)*1.1,1.95,Math.cos(maq.a));
 const s=Math.sin(maq.a),c=Math.cos(maq.a),y=altura(maq.x,maq.z),ad=altura(maq.x-s,maq.z-c)-altura(maq.x+s,maq.z+c),la=altura(maq.x+c,maq.z-s)-altura(maq.x-c,maq.z+s);
 mq.position.set(maq.x,y,maq.z);mq.rotation.set(Math.atan(ad/2),maq.a,Math.atan(la/2),"YXZ");mq.userData.r.forEach(([q,r])=>q.rotation.x-=maq.v*dt/r);if(modo==="maquina")mq.userData.m.forEach(q=>q.rotation.x-=dt*(5+Math.abs(maq.v)*4));
 if(modo==="maquina"){osc*=Math.pow(.35,dt*C(Math.abs(maq.v)/3));const a=maq.a+osc*-1,d=cam.aspect<1?7.6:6.2;const px=maq.x+Math.sin(a)*d,pz=maq.z+Math.cos(a)*d;des.p.set(px,Math.max(altura(px,pz)+1.2,y+3.1),pz);des.l.set(maq.x-s*3,y+.7,maq.z-c*3)}}
function volar(dt){
 const y0=altura(6.2,39.5)+.3;if(!vuelo){dr.position.lerp(v.set(6.2,y0,39.5),Math.min(1,dt*2));dr.rotation.set(0,0,0);if(dr.position.y>y0+.2)dr.userData.h.forEach(h=>h.rotation.y+=dt*38);return}
 const t=vuelo.t+=dt*(quieto?3:1),s=sua(C(t/2.5)),q=sua(C((t-1.6)/11)),X=6.2+(fx(46-104*q)*.6-6.2)*q*(1-q)*3+(-2-6.2)*q,Z=39.5+(s*8)-104*q;
 dr.position.set(X,y0+s*19+q*3,Z);dr.rotation.x=-.16*Math.sin(PI*q);dr.userData.h.forEach(h=>h.rotation.y+=dt*46);uni.barrido.value=t<1.8?70:Z-9;
 const fin=sua(C((t-12)/3));des.p.set(X+2.5*(1-fin)-fin*4,y0+s*23.5+1.5+q*3+fin*24,Z+13+fin*36);des.l.set(X*.6,1,Z-15+fin*32);if(fin>0)uni.barrido.value=Math.min(uni.barrido.value,-90*fin+Z*(1-fin));
 if(t>15&&!vuelo.fin){vuelo.fin=true;panel(LUG[0],"Lo rojo necesita agua primero","Está en la calle y en el green.",bt("bajar","Bajar")+bt("aregar","Ir a regar"))}}
function sondear(dt){const g=LUG[3].e,y=altura(g[0],g[2]);if(sT<0){sonda.position.y=y;sonda.rotation.z=.0;muestra.visible=false;return}
 sT+=dt;const b=sua(C((sT-.6)/1.1))-sua(C((sT-2)/1.2)),m=sua(C((sT-2)/1.3));sonda.position.y=y-b*.62;sonda.position.x=g[0]+.34*sua(C((sT-3.2)/.8));muestra.visible=sT>1.9;muestra.position.y=y-.5+m*.78;muestra.rotation.y+=dt*.7;
 const p=cam.aspect<1?2:1.55;des.p.set(g[0]-.5,y+.85,g[2]+p);des.l.set(g[0]+(cam.aspect<1?0:-.32),y+.42-(cam.aspect<1?.35:0),g[2]);if(sT>3.6&&!sonda.dicho){sonda.dicho=true;panel(LUG[3],"Césped, raíz, arena y grava","El laboratorio mide cómo pasa el agua por cada capa.",bt("listoS","Volver al green"))}if(sT<1)sonda.dicho=false}
function colocar(dt){
 let p=des.p,l=des.l;if(mez){mez.t+=dt/mez.s;const k=sua(C(mez.t));pos.lerpVectors(mez.p,p,k);mir.lerpVectors(mez.l,l,k);if(mez.alto)pos.y+=Math.sin(PI*k)*mez.alto;if(mez.t>=1)mez=null}
 else if(modo==="pie"||modo==="sonda"){pos.copy(p);mir.copy(l)}else{const k=1-Math.exp(-dt*5);pos.lerp(p,k);mir.lerp(l,k)}
 const s=altura(pos.x,pos.z)+.35;if(pos.y<s)pos.y=s;cam.position.copy(pos);cam.lookAt(mir)}
// baja la calidad si el equipo no alcanza
let nq=0,sq=0,cal=0;function calidad(r){if(r>.2||mez)return;sq+=r;if(++nq<45)return;const m=sq/nq;nq=sq=0;if(m<.03||cal>3)return;cal++;
 if(cal===1)ren.setPixelRatio(Math.min(1,devicePixelRatio));if(cal===2)pasto.geometry.instanceCount*=.45;if(cal===3){sol.castShadow=false}if(cal===4)ren.setPixelRatio(.7);medir()}
function cuadro(ms){raf=requestAnimationFrame(cuadro);const t=ms/1000,r=t-ult;ult=t;calidad(r);simular(C(r,0,.08));pintar()}
function simular(dt){uni.t.value=(uni.t.value+dt)%3600;uni.viento.value=quieto?.1:1;
 const libreT=!document.querySelector("#ficha[open],#lista[open]");if(!libreT)tec.clear();
 andar(dt);manejar(dt);volar(dt);sondear(dt);colocar(dt);
 tReg+=dt;const mo=tReg>.12;asp.forEach(a=>{a.k=C(a.k+(a.on?dt/1.6:-dt*1.5));a.m.visible=a.k>0;a.u.k.value=sua(a.k);if(mo&&a.k>.6)regar(a.x,a.z,a.r,tReg*.055)});if(mo)tReg=0;
 const ty=altura(11,12);turb.visible=turb.position.y>ty-1.2;turb.position.y+=((turb.sube?ty+.12:ty-1.3)-turb.position.y)*Math.min(1,dt*3);
 uni.mapa.value+=((verMapa&&modo!=="sonda"?1:0)-uni.mapa.value)*Math.min(1,dt*4);uni.plano.value+=((verPlano?1:0)-uni.plano.value)*Math.min(1,dt*3);
 uni.ojo.value.set(pos.x+(mir.x-pos.x)*(modo==="maquina"?.9:.45)*(modo==="pie"?1.2:1)*(modo==="sonda"?0:1),0,pos.z+(mir.z-pos.z)*(modo==="maquina"?.9:.45)*(modo==="pie"?1.2:1)*(modo==="sonda"?0:1));
 const f=modo==="dron"?0:14;v.copy(mir).sub(pos).setY(0).normalize();sol.target.position.set(pos.x+v.x*f,0,pos.z+v.z*f);sol.position.copy(sol.target.position).add(v.set(-38,46,26));cu.position.copy(cam.position);
 if((tMed+=dt)>.5){tMed=0;const m=medidas();$("[data-agua]").style.transform=`scaleX(${m.agua.toFixed(3)})`;$("[data-corte]").style.transform=`scaleX(${m.corte.toFixed(3)})`}
 if(modo==="pie"&&!mez&&!fijo){let b=null,bd=8.5;for(const l of LUG){const d=Math.min(Math.hypot(l.at[0]-x,l.at[1]-z),Math.hypot(l.e[0]-x,l.e[2]-z));if(d<bd){bd=d;b=l}}if(b!==cerca)panel(b)}
}
function pintar(){
 ren.render(scn,cam);
 const c=$(".lienzo"),W=c.clientWidth,A=c.clientHeight,ver=modo==="pie"&&!mez,pa=movil&&W<760?A-$(".abajo").offsetHeight-8:A;const ya=[];etis.forEach(e=>e.d=Math.hypot(e.v.x-x,e.v.z-z));etis.sort((a,b)=>a.d-b.d).forEach(e=>{v.copy(e.v).project(cam);const d=e.d,X=(v.x+1)/2*W,Y=(1-v.y)/2*A,ok=ver&&v.z<1&&X>50&&X<W-50&&Y>110&&Y<pa&&d>2.2&&!(e.l===cerca&&d<9)&&!ya.some(q=>Math.abs(q[0]-X)<92&&Math.abs(q[1]-Y)<76);if(ok)ya.push([X,Y]);e.b.style.visibility=ok?"visible":"hidden";if(ok){e.b.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-100%)`;e.b.style.zIndex=999-Math.round(d);const m=Math.round(d)+" m";if(e.s.textContent!==m)e.s.textContent=m}});
}
export async function abrir(){
 if(!D.open)D.showModal();abierto=true;if(!listo){$(".carga").hidden=false;await new Promise(r=>setTimeout(r,60));if(!ren)await montar();if(!abierto)return}
 medir();mando();if(!cerca&&modo==="pie"){panel(null);guia(movil?"Arrastre para mirar. Use el control para caminar.":"Arrastre para mirar. Camine con las flechas o haga clic en el césped.")}
 cancelAnimationFrame(raf);ult=performance.now()/1000;des.p.set(x,altura(x,z)+OJO,z);raf=requestAnimationFrame(cuadro);$(".carga").hidden=true;
}
export const _p={get e(){return{x,z,modo,maq,vuelo,m:medidas(),ren:ren?.info.render}},ACC,ir,asp,avanza(s){for(let i=0;i<s*60;i++)simular(1/60);pintar()}};
