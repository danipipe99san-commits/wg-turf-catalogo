// Recorrido 360 simulado. yaw/pitch en grados: yaw 0 es el centro de la foto, pitch negativo mira al suelo.
import * as T from "./lib/three.module.min.js";
const H=1.7, R=Math.PI/180, movil=matchMedia("(max-width:760px)").matches, quieto=matchMedia("(prefers-reduced-motion:reduce)").matches;
const ESC=[
{id:"salud",n:"Diagnóstico",h:"Amanecer. El césped está seco, ¿por qué?",d:"El mapa muestra dónde actuar primero.",capa:"Mapa de salud",yaw:12,pitch:-9,
 p:[{id:"salud",y:-6,p:-24,s:"s-salud",a:.85},{id:"lab",y:33,p:-25,s:"s-lab",a:.75},{id:"direccion",y:-58,p:-15},{id:"plan",y:78,p:-13},{id:"mapeo",y:148,p:-14},{id:"mantenimiento",y:-125,p:-15}]},
{id:"riego",n:"Riego",h:"Media mañana. El agua llega a donde hace falta.",d:"Cada aspersor cubre un radio y se controla por separado.",capa:"Aspersores",yaw:-18,pitch:-10,
 p:[{id:"turbinas",y:-14,p:-27,s:"s-turbina",a:1.35},{id:"riego",y:-62,p:-13},{id:"icdhp",y:48,p:-37},{id:"pilot",y:104,p:-13},{id:"ihs",y:142,p:-24,s:"s-ihs",a:.7},{id:"obra",y:-150,p:-11}]},
{id:"corte",n:"Corte",h:"Atardecer. Un corte parejo, listo para mañana.",d:"Cuchillas, molinetes y máquinas en buen estado dejan estas franjas.",capa:"Patrón de corte",yaw:-72,pitch:-10,
 p:[{id:"cuchillas",y:-92,p:-27,s:"s-cuchilla",a:.75},{id:"molinetes",y:-55,p:-24,s:"s-molinete",a:.8},{id:"super",y:-10,p:-11},{id:"nueva",y:38,p:-13},{id:"reacond",y:82,p:-16},{id:"gestion",y:130,p:-14},{id:"filtros",y:-140,p:-20}]}
];
const dir=(y,p)=>new T.Vector3(-Math.cos(y*R)*Math.cos(p*R),Math.sin(p*R),-Math.sin(y*R)*Math.cos(p*R));
const suelo=(y,p)=>{const d=dir(y,p);return d.multiplyScalar(H/-d.y)};
const RUIDO=`float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
const VS="varying vec2 w;void main(){w=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
// En el disco del suelo: x=x del mundo, y=-z del mundo.
const FS={
salud:RUIDO+`uniform float t,k;varying vec2 w;void main(){float r=length(w),y=degrees(atan(w.y,-w.x));
 float lago=smoothstep(-88.,-68.,y)*(1.-smoothstep(38.,58.,y));float lim=mix(15.,5.6,lago);
 float v=n(w*.42+3.)*.65+n(w*1.1)*.35;vec3 c=v<.5?mix(vec3(.87,.18,.1),vec3(.98,.76,.12),smoothstep(.22,.5,v)):mix(vec3(.98,.76,.12),vec3(.1,.68,.25),smoothstep(.5,.72,v));
 vec2 g=abs(fract(w*1.)-.5);float l=smoothstep(.47,.5,max(g.x,g.y));float a=(.42+l*.3)*(1.-smoothstep(lim*.72,lim,r))*smoothstep(.9,1.8,r);
 float f=k*17.;a*=1.-smoothstep(f-.4,f,r);a+=.8*exp(-pow((r-f)*2.5,2.))*step(k,.99)*(1.-smoothstep(lim*.8,lim,r));gl_FragColor=vec4(c,a);}`,
corte:`uniform float t,k;varying vec2 w;void main(){float r=length(w),y=degrees(atan(w.y,-w.x));
 float q=dot(w,normalize(vec2(.35,1.)));float b=smoothstep(-.06,.06,sin(q*3.14159/.95)*.5);
 float a=(1.-smoothstep(6.5,8.5,r))*smoothstep(1.3,2.2,r)*smoothstep(-158.,-140.,y)*(1.-smoothstep(-34.,-16.,y));
 float av=dot(w,normalize(vec2(1.,-.35)));a*=smoothstep(av-1.,av,mix(-10.,11.,k));
 gl_FragColor=vec4(mix(vec3(.02,.14,.03),vec3(.62,.9,.35),b),a*mix(.3,.24,b));}`};
const ASP=[[-44,-14.5,4.6],[-88,-14,5.2],[125,-14,4.6],[178,-13,5]];
let ren,scn,cam,esf,grupo,act=-1,yaw=0,pit=0,fov=72,vy=0,vp=0,raf=0,t0=0,capa=true,k=0,uni=[],eti=[],abierto=false,giro=null,base=null,ultimo=0,vistos=new Set(),turno=0;
const D=document.getElementById("tour"),$=s=>D.querySelector(s),cache={},car=new T.TextureLoader();
const tex=u=>cache[u]??=car.loadAsync(u).then(x=>{x.colorSpace=T.SRGBColorSpace;return x}).catch(e=>{delete cache[u];throw e});
const pano=e=>tex(`tour/${e.id}${movil?"-m":""}.webp`);

function montar(){
  ren=new T.WebGLRenderer({canvas:$("canvas"),antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));
  scn=new T.Scene();cam=new T.PerspectiveCamera(fov,1,.1,200);
  const c=$(".lienzo");let px=0,py=0,on=null;
  c.addEventListener("pointerdown",e=>{on=e.pointerId;px=e.clientX;py=e.clientY;vy=vp=0;c.setPointerCapture(on);$(".guia").classList.add("fuera")});
  c.addEventListener("pointermove",e=>{if(e.pointerId!==on)return;const q=fov/c.clientHeight,dx=(px-e.clientX)*q,dy=(e.clientY-py)*q;px=e.clientX;py=e.clientY;yaw+=dx;if(!giro)pit+=dy;if(giro&&base!==null)base+=dx;vy=dx;vp=dy});
  const fin=()=>on=null;c.addEventListener("pointerup",fin);c.addEventListener("pointercancel",fin);
  c.addEventListener("wheel",e=>{e.preventDefault();fov=Math.max(40,Math.min(82,fov+e.deltaY*.03))},{passive:false});
  D.addEventListener("keydown",e=>{const m={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,4],ArrowDown:[0,-4]}[e.key];if(m){e.preventDefault();yaw+=m[0];pit+=m[1]}});
  D.addEventListener("close",()=>{abierto=false;cancelAnimationFrame(raf);quitarGiro();turno++});
  D.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const s=b.dataset;
    if(s.ir)ir(+s.ir);
    else if("capa" in s){capa=!capa;k=quieto&&capa?1:0;b.setAttribute("aria-pressed",capa)}
    else if("giro" in s)giro?quitarGiro():ponerGiro();
    else if(s.ver){vistos.add(s.ver);b.classList.add("visto");contar()}});
  addEventListener("resize",medir);
}
const medir=()=>{const c=$(".lienzo");if(!c.clientWidth)return;ren.setSize(c.clientWidth,c.clientHeight,false);cam.aspect=c.clientWidth/c.clientHeight;cam.updateProjectionMatrix()};
const contar=()=>{const n=new Set(ESC.flatMap(e=>e.p.map(p=>p.id)));$("[data-cuenta]").textContent=`${vistos.size} de ${n.size} productos vistos`};

function agua(y,p,r){
  const N=movil?700:1300,s=new Float32Array(N*3);for(let i=0;i<N*3;i++)s[i]=Math.random();
  const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(s,3));
  const u={t:{value:0},k:{value:0},r:{value:r},e:{value:ren.getPixelRatio()}};uni.push(u);
  const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,
   vertexShader:`uniform float t,k,r,e;varying float a;void main(){float f=fract(position.x+t*.55);float b=floor(position.y*3.)*2.0944+t*.5-f*.35+(position.z-.5)*.13*(1.+f);
    float d=f*r*(.86+.14*position.z);vec3 q=vec3(cos(b)*d,.12+f*(1.-f)*r*1.15+(fract(position.y*17.)-.5)*.22*f,sin(b)*d);a=k*(1.-f*.65)*.75;
    vec4 v=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=e*clamp((10.+f*26.)/-v.z,1.5,9.);}`,
   fragmentShader:"varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.93,.98,1.,a*(1.-smoothstep(.15,.5,d)));}"}));
  m.position.copy(suelo(y,p));m.frustumCulled=false;grupo.add(m);
  const o=new T.Mesh(new T.RingGeometry(r*.988,r,128),new T.MeshBasicMaterial({color:0x8fdcff,transparent:true,opacity:.75,depthWrite:false,side:T.DoubleSide}));
  o.rotation.x=-Math.PI/2;o.position.copy(m.position);grupo.add(o);
  const f=new T.Mesh(new T.CircleGeometry(r,64),new T.MeshBasicMaterial({color:0x2aa7e0,transparent:true,opacity:.14,depthWrite:false}));f.rotation.x=-Math.PI/2;f.position.copy(m.position);grupo.add(f);
  uni.push({k:{set value(v){o.material.opacity=.75*v;f.material.opacity=.14*v;o.scale.setScalar(.2+.8*v);f.scale.setScalar(.2+.8*v)}},t:{}});
}
async function poner(e,mio){
  const g=new T.Group();grupo=g;scn.add(g);uni=[];
  if(FS[e.id]){const u={t:{value:0},k:{value:0}};uni.push(u);const m=new T.Mesh(new T.CircleGeometry(18,96),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:VS,fragmentShader:FS[e.id]}));m.rotation.x=-Math.PI/2;m.position.y=-H;g.add(m)}
  else ASP.forEach(a=>agua(...a));
  const caja=$(".etiquetas");caja.innerHTML="";
  eti=e.p.map(p=>{const i=ITEMS.find(x=>x.id===p.id),b=document.createElement("button");b.type="button";b.dataset.ver=p.id;b.className="eti"+(vistos.has(p.id)?" visto":"")+(p.s?" con-foto":"");b.innerHTML=`<span></span>`;b.firstChild.textContent=i.n;caja.append(b);
    const v=suelo(p.y,p.p);if(p.s)v.y+=p.a+.06;return{b,v}});
  const sig=(act+1)%ESC.length,b=document.createElement("button");b.type="button";b.className="eti paso";b.dataset.ir=sig;b.innerHTML="<span></span>";b.firstChild.textContent=`${sig?"Caminar a":"Volver a"} ${ESC[sig].n.toLowerCase()}`;caja.append(b);eti.push({b,v:suelo(e.yaw+(movil?13:34),movil?-37:-38)});
  await Promise.all(e.p.filter(p=>p.s).map(async p=>{const x=await tex(`tour/${p.s}.webp`).catch(()=>null);if(!x||mio!==turno)return;const q=x.image.width/x.image.height,v=suelo(p.y,p.p);
    const s=new T.Mesh(new T.PlaneGeometry(p.a*q,p.a),new T.MeshBasicMaterial({map:x,transparent:true,depthWrite:false}));s.position.copy(v);s.position.y+=p.a/2;s.lookAt(0,s.position.y,0);s.renderOrder=2;g.add(s);
    const o=new T.Mesh(new T.CircleGeometry(.5,40),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.3,depthWrite:false}));o.rotation.x=-Math.PI/2;o.scale.set(p.a*q*.75,p.a*.22,1);o.rotation.z=-Math.atan2(v.z,v.x)+Math.PI/2;o.position.copy(v);o.renderOrder=1;g.add(o)}));
}
const anim=(ms,f)=>new Promise(r=>{if(quieto){f(1);return r()}const a=performance.now();const s=()=>{const x=Math.min(1,(performance.now()-a)/ms);f(x*x*(3-2*x));x<1&&abierto?requestAnimationFrame(s):r()};s()});
async function ir(n){
  const mio=++turno,e=ESC[n];$(".carga").hidden=false;$(".fallo").hidden=true;let x;
  try{x=await pano(e)}catch{if(mio===turno){$(".carga").hidden=true;$(".fallo").hidden=false;$(".fallo button").dataset.ir=n}return}
  if(mio!==turno||!abierto)return;$(".carga").hidden=true;
  $(".etiquetas").innerHTML="";eti=[];
  const viejos=scn.children.slice();
  const m=new T.Mesh(new T.SphereGeometry(100,96,48).scale(-1,1,1),new T.MeshBasicMaterial({map:x,transparent:true,opacity:0,depthWrite:false,depthTest:false}));m.renderOrder=-1;
  const f0=fov;if(viejos.length)await anim(420,v=>fov=f0-24*v);
  if(mio!==turno)return;
  act=n;scn.add(m);if(!giro){yaw=e.yaw;pit=e.pitch-(movil?11:0)}else base=null;vy=vp=0;
  const g=viejos.filter(o=>o.isGroup);g.forEach(o=>scn.remove(o));
  $("[data-h]").textContent=e.h;$("[data-d]").textContent=e.d;$("[data-capa]").textContent=e.capa;
  D.querySelectorAll(".paradas button").forEach((b,i)=>i===n?b.setAttribute("aria-current","step"):b.removeAttribute("aria-current"));
  await anim(viejos.length?600:350,v=>{m.material.opacity=v;fov=(viejos.length?56:62)+(72-(viejos.length?56:62))*v});
  viejos.forEach(o=>{scn.remove(o);o.traverse(q=>{q.geometry?.dispose();q.material?.dispose()})});
  if(mio!==turno){return}
  k=quieto?1:0;poner(e,mio);pano(ESC[(n+1)%3]).catch(()=>{});
}
const v3=new T.Vector3(),eul=new T.Euler(),q1=new T.Quaternion(-Math.SQRT1_2,0,0,Math.SQRT1_2),q0=new T.Quaternion(),qz=new T.Vector3(0,0,1),eje=new T.Vector3(0,1,0);
function cuadro(ms){
  raf=requestAnimationFrame(cuadro);const t=ms/1000,dt=Math.min(.05,t-ultimo);ultimo=t;
  if(!giro){yaw+=vy*.5;pit+=vp*.5;const f=Math.pow(.02,dt);vy*=f;vp*=f;if(Math.abs(vy)<.01)vy=0;if(Math.abs(vp)<.01)vp=0}
  pit=Math.max(-65,Math.min(55,pit));
  if(giro?.alpha!=null){const g=giro;eul.set(g.beta*R,g.alpha*R,-g.gamma*R,"YXZ");cam.quaternion.setFromEuler(eul).multiply(q1).multiply(q0.setFromAxisAngle(qz,-(screen.orientation?.angle||0)*R));
    v3.set(0,0,-1).applyQuaternion(cam.quaternion);const y=Math.atan2(-v3.z,-v3.x)/R;if(base===null)base=ESC[Math.max(act,0)].yaw-y;cam.quaternion.premultiply(q0.setFromAxisAngle(eje,-base*R))}
  else cam.lookAt(dir(yaw,pit));
  const fv=cam.aspect<1?Math.min(88,fov+8):fov;if(cam.fov!==fv){cam.fov=fv;cam.updateProjectionMatrix()}
  k=Math.max(0,Math.min(1,k+(capa?dt/1.8:-dt*3)));const s=k*k*(3-2*k);uni.forEach(u=>{u.k.value=s;if(!quieto)u.t.value=t%1000});
  ren.render(scn,cam);cam.updateMatrixWorld();
  const c=$(".lienzo"),W=c.clientWidth,A=c.clientHeight;
  eti.forEach(({b,v})=>{v3.copy(v).applyMatrix4(cam.matrixWorldInverse);const ok=v3.z<-.1;v3.copy(v).project(cam);const x=(v3.x+1)/2*W,y=(1-v3.y)/2*A,en=ok&&x>-60&&x<W+60&&y>40&&y<A+40;
    b.style.visibility=en?"visible":"hidden";if(en)b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`});
}
const oir=e=>{if(e.alpha!=null)giro={alpha:e.alpha,beta:e.beta,gamma:e.gamma}};
async function ponerGiro(){const b=$("[data-giro]");try{if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=="granted")throw 0;base=null;addEventListener("deviceorientation",oir);b.setAttribute("aria-pressed","true");$(".guia").classList.add("fuera");setTimeout(()=>{if(!giro&&abierto){quitarGiro();b.textContent="Sin sensor de giro"}},1500)}catch{b.textContent="Giro no permitido"}}
function quitarGiro(){removeEventListener("deviceorientation",oir);if(giro){const d=cam.getWorldDirection(new T.Vector3());yaw=Math.atan2(-d.z,-d.x)/R;pit=Math.asin(d.y)/R}giro=null;$("[data-giro]").setAttribute("aria-pressed","false")}
export function abrir(){
  if(!D.open)D.showModal();abierto=true;
  if(!ren)montar();medir();contar();
  $("[data-giro]").hidden=!(matchMedia("(pointer:coarse)").matches&&"DeviceOrientationEvent" in window&&isSecureContext);
  cancelAnimationFrame(raf);ultimo=performance.now()/1000;raf=requestAnimationFrame(cuadro);ir(Math.max(act,0));
}
