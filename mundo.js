// El campo: relieve, zonas, cesped, agua, arboles y maquinas. Todo en metros; -z es hacia el green.
import * as T from "./lib/three.module.min.js";
export const movil=matchMedia("(max-width:760px),(pointer:coarse)").matches;
export const LADO=320,N=257,ZONA=160,M=512,AGUA=-.5;
const L=(a,b,t)=>a+(b-a)*t,C=(v,a=0,b=1)=>v<a?a:v>b?b:v,S=(a,b,v)=>{v=C((v-a)/(b-a));return v*v*(3-2*v)};
let sem=7;export const az=()=>{sem=(sem*16807)%2147483647;return(sem-1)/2147483646};
const hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const ru=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return L(L(hs(i,j),hs(i+1,j),f),L(hs(i,j+1),hs(i+1,j+1),f),g)};
export const fx=z=>8*Math.sin((z+8)/27);
const CALLE=[];for(let z=42;z>=-30;z-=3)CALLE.push([fx(z),z]);
const seg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=C(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
const linea=(x,z,P)=>{let d=1e9;for(let i=1;i<P.length;i++)d=Math.min(d,seg(x,z,P[i-1],P[i]));return d};
const mancha=(x,z,cx,cz,rx,rz,o)=>{const a=Math.atan2((z-cz)/rz,(x-cx)/rx),r=Math.hypot((x-cx)/rx,(z-cz)/rz);return(r-1-.13*Math.sin(a*3+o)-.07*Math.sin(a*5+o*2))*Math.min(rx,rz)};
const CAMINO=[[24,66],[27,44],[24,26],[25,8],[27,-12],[25,-34],[20,-62]];
// distancias con signo: negativo es adentro
export const dGreen=(x,z)=>mancha(x,z,4,-46,11,9,1),dCalle=(x,z)=>Math.min(linea(x,z,CALLE)-9.5-1.2*Math.sin(z*.21),Math.max(Math.abs(x)-4.5,Math.abs(z-56)-3.5)),
 dArena=(x,z)=>Math.min(mancha(x,z,-11,-39,4.6,3.6,.4),mancha(x,z,19,-46,3.6,5,2),mancha(x,z,15.5,-3,3.4,5.6,3.4)),dLago=(x,z)=>mancha(x,z,-38,-12,17,27,.8),dCamino=(x,z)=>linea(x,z,CAMINO)-1.5;
function crudo(x,z){
 let h=1.5+.75*Math.sin(x*.05+1)*Math.cos(z*.041)+.4*Math.sin(x*.1+z*.08)+.25*(ru(x*.12,z*.12)-.5);
 const r=Math.hypot(x,z);h+=Math.pow(C((r-72)/70),2)*11+S(60,100,r)*1.6*ru(x*.05+9,z*.05);
 const g=dGreen(x,z);h=L(h,2.3+(z+46)*-.03+.12*Math.sin(x*.35),1-S(-1,7,g));
 h=L(h,1.9,1-S(0,4,Math.max(Math.abs(x)-4.5,Math.abs(z-56)-3.5)));h=L(h,1.7,1-S(0,6,Math.max(Math.abs(x-41)-8,Math.abs(z-28)-7)));
 const a=dArena(x,z);h+=-.85*(1-S(-2.4,.1,a))+.22*(1-S(0,2.2,Math.abs(a-.7)));
 return L(h,-2.4,1-S(-4.5,5,dLago(x,z)));
}
const H=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=crudo((i/(N-1)-.5)*LADO,(j/(N-1)-.5)*LADO);
export function altura(x,z){const u=C((x/LADO+.5)*(N-1),0,N-1.001),v=C((z/LADO+.5)*(N-1),0,N-1.001),i=u|0,j=v|0,f=u-i,g=v-j;return L(L(H[j*N+i],H[j*N+i+1],f),L(H[(j+1)*N+i],H[(j+1)*N+i+1],f),g)}
const wrapT=(t,l=T.LinearFilter)=>{t.minFilter=t.magFilter=l;t.generateMipmaps=false;t.needsUpdate=true;return t};
// Zonas (fijas) y estado (cambia): R agua, G corte, B sentido del corte
export const zonas=new Uint8Array(M*M*4),estado=new Uint8Array(M*M*4);let porCortar=0,cortado=0;
const enc=d=>Math.round(C(.5-d/8)*255);
for(let j=0;j<M;j++)for(let i=0;i<M;i++){const k=(j*M+i)*4,x=((i+.5)/M-.5)*ZONA,z=((j+.5)/M-.5)*ZONA,g=dGreen(x,z),c=dCalle(x,z);
 zonas[k]=enc(g);zonas[k+1]=enc(c);zonas[k+2]=enc(dArena(x,z));zonas[k+3]=enc(dCamino(x,z));
 const seco=Math.max(Math.exp(-(((x-4)**2)/90+((z-14)**2)/130)),Math.exp(-(((x-1)**2)/70+((z+45)**2)/50)),.75*Math.exp(-(((x+6)**2)/60+((z+16)**2)/80)));
 estado[k]=C(.8-.75*seco*(.6+.7*ru(x*.35,z*.35))-.22*ru(x*.1+5,z*.1))*255;estado[k+2]=128;estado[k+3]=255;if(Math.min(g,c)<0&&dArena(x,z)>0)porCortar++}
const agua0=(()=>{let s=0,n=0;for(let k=0;k<M*M;k++)if(zonas[k*4]>127||zonas[k*4+1]>127){s+=estado[k*4];n++}return s/n/255})();
export const medidas=()=>{let s=0,n=0;for(let k=0;k<M*M;k+=3)if(zonas[k*4]>127||zonas[k*4+1]>127){s+=estado[k*4];n++}return{agua:C((s/n/255-agua0)/(.93-agua0)/.82),corte:C(cortado/porCortar/.75)}};
export const tE=wrapT(new T.DataTexture(estado,M,M)),tZ=wrapT(new T.DataTexture(zonas,M,M));
const hf=new Uint16Array(N*N);for(let i=0;i<N*N;i++)hf[i]=T.DataUtils.toHalfFloat(H[i]);const tH=wrapT(new T.DataTexture(hf,N,N,T.RedFormat,T.HalfFloatType));
const disco=(x,z,r,f)=>{const q=M/ZONA,ci=(x/ZONA+.5)*M,cj=(z/ZONA+.5)*M,R=r*q;for(let j=Math.max(0,cj-R|0);j<Math.min(M,cj+R+1);j++)for(let i=Math.max(0,ci-R|0);i<Math.min(M,ci+R+1);i++){const d=Math.hypot(i+.5-ci,j+.5-cj)/R;if(d<1)f((j*M+i)*4,d)}tE.needsUpdate=true};
export const regar=(x,z,r,v)=>disco(x,z,r,(k,d)=>{const top=245*Math.min(1,(1-d)*3.2);if(estado[k]<top)estado[k]=Math.min(top,estado[k]+v*255*(1-d*d*.5))});
export const cortar=(x,z,r,sen)=>disco(x,z,r,(k,d)=>{if(d>.94)return;if(estado[k+1]<200&&(zonas[k]>127||zonas[k+1]>127)&&zonas[k+2]<128)cortado++;estado[k+1]=255;estado[k+2]=sen>0?225:31});
export const uni={t:{value:0},tZ:{value:tZ},tE:{value:tE},tH:{value:tH},mapa:{value:0},barrido:{value:-90},plano:{value:0},ojo:{value:new T.Vector3()},viento:{value:1}};
const COLOR=`
uniform sampler2D tZ,tE;uniform float mapa,barrido,plano,t;
float hsh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*13.7);}
float rui(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),f.x),f.y);}
vec4 zon(vec2 p){vec4 z=texture2D(tZ,p/${ZONA}.+.5);z=smoothstep(.485,.515,z);vec2 b=step(abs(p),vec2(${ZONA/2-1}.));return z*b.x*b.y;}
vec4 est(vec2 p){vec4 e=texture2D(tE,p/${ZONA}.+.5);vec2 b=step(abs(p),vec2(${ZONA/2-1}.));return mix(vec4(.72,0.,.5,1.),e,b.x*b.y);}
vec3 cesped(vec2 p,vec4 z,vec4 e){
 float g=rui(p*.16)*.6+rui(p*.7)*.4,cu=max(z.x,z.y);
 vec3 c=mix(vec3(.075,.150,.026),vec3(.120,.205,.040),g);
 vec3 f=mix(vec3(.105,.215,.036),vec3(.135,.262,.046),g);c=mix(c,mix(mix(c,f,.45),f,e.y),z.y);
 c=mix(c,mix(vec3(.150,.285,.058),vec3(.170,.315,.066),g),z.x);
 c*=1.+(e.z-.5)*.62*e.y*cu;
 float se=1.-smoothstep(.12,.72,e.x+(g-.5)*.16);c=mix(c,mix(vec3(.36,.27,.085),vec3(.47,.37,.14),g),se*.82);
 return c*(1.-.14*smoothstep(.8,.97,e.x));}
`,CAPAS=`
vec3 capas(vec3 c,vec2 p,vec4 z,vec4 e,float al){
 if(mapa>.001){float v=clamp(e.x*1.12+(rui(p*.5)-.5)*.2,0.,1.);vec3 m=v<.45?mix(vec3(.62,.03,.02),vec3(.9,.48,.03),smoothstep(.12,.45,v)):mix(vec3(.9,.48,.03),vec3(.03,.36,.07),smoothstep(.45,.78,v));
  float on=step(barrido,p.y)*step(max(abs(p.x),abs(p.y)),78.);c=mix(c,m,on*mapa*.72*(1.-z.w));c+=vec3(.25,.9,.6)*exp(-abs(p.y-barrido)*1.6)*mapa*step(-78.,barrido);}
 if(plano>.001){float w=fwidth(al),q=abs(fract(al*4.-.5)-.5)/max(w*4.,1e-4),q1=abs(fract(al-.5)-.5)/max(w,1e-4);vec2 gr=abs(fract(p/5.-.5)-.5)/fwidth(p/5.);
  vec3 m=mix(vec3(.02,.075,.12),c,.2);m=mix(m,vec3(.16,.32,.42),.35*(1.-min(min(gr.x,gr.y),1.)));m=mix(m,vec3(.6,.85,.95),max(.45*(1.-smoothstep(.4,1.4,q)),1.-smoothstep(.8,2.,q1)));
  vec4 b=texture2D(tZ,p/${ZONA}.+.5);vec4 l=1.-smoothstep(.0,.012,abs(b-.5));m=mix(m,vec3(1.,.82,.3),l.z);m=mix(m,vec3(.45,1.,.5),max(l.x,l.y));c=mix(c,m,plano);}
 return c;}
`;
let nC=0;const colgar=(m,vs,fs)=>{const id='c'+nC++;m.customProgramCacheKey=()=>id;m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);vs&&vs(s);fs&&fs(s)};return m};
function terreno(){
 const g=new T.PlaneGeometry(LADO,LADO,N-1,N-1);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,H[i]);g.computeVertexNormals();
 const m=colgar(new T.MeshLambertMaterial(),s=>{s.vertexShader="varying vec3 vW;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvW=position;")},s=>{
  s.fragmentShader="varying vec3 vW;\n"+COLOR+CAPAS+s.fragmentShader.replace("#include <color_fragment>",`vec2 P=vW.xz;vec4 Z=zon(P),E=est(P);float D=length(vW-cameraPosition),ce=1.-smoothstep(6.,45.,D);vec3 c=cesped(P,Z,E);
   float de=rui(P*9.)*.5+rui(P*31.)*.5;c*=mix(1.,.62+.76*de,mix(.35,.9,ce)*(1.-.55*Z.x));
   vec3 ar=vec3(.68,.58,.40)*(.9+.12*rui(P*3.)+.12*(de-.5))*(1.+.05*sin(dot(P,vec2(.8,.6))*24.)*ce);float bo=texture2D(tZ,P/${ZONA}.+.5).z;c=mix(c,ar,Z.z);c*=1.-.35*smoothstep(.46,.5,bo)*(1.-smoothstep(.5,.53,bo))*step(max(abs(P.x),abs(P.y)),78.);
   c=mix(c,vec3(.40,.38,.34)*(.85+.3*de),Z.w);c=mix(vec3(.13,.10,.05)*(.7+.6*de),c,smoothstep(${AGUA-.25},${AGUA+.45},vW.y));
   diffuseColor.rgb=capas(c,P,Z,E,vW.y);`)});
 const q=new T.Mesh(g,m);q.receiveShadow=true;return q}
function hierba(){
 const n=movil?26000:80000,r=movil?9:14,v=[];for(let b=0;b<3;b++){const a=b*2.1,x=Math.cos(a)*.03,z=Math.sin(a)*.03,w=.011;v.push(x-Math.cos(a+1)*w,0,z-Math.sin(a+1)*w,x+Math.cos(a+1)*w,0,z+Math.sin(a+1)*w,x*2.1,1,z*2.1)}
 const g=new T.InstancedBufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setAttribute("normal",new T.Float32BufferAttribute(v.map((_,i)=>i%3===1?1:0),3));
 const o=new Float32Array(n*4);for(let i=0;i<n;i++){o[i*4]=az()*r*2;o[i*4+1]=az()*r*2;o[i*4+2]=az();o[i*4+3]=az()*6.283}g.setAttribute("sit",new T.InstancedBufferAttribute(o,4));g.instanceCount=n;
 const m=colgar(new T.MeshLambertMaterial({side:T.DoubleSide}),s=>{s.vertexShader=`attribute vec4 sit;uniform sampler2D tH;uniform vec3 ojo;uniform float viento;varying vec3 vC;`+COLOR+s.vertexShader.replace("#include <begin_vertex>",`
  vec2 P=ojo.xz+mod(sit.xy-ojo.xz,${r*2}.)-${r}.;vec4 Z=zon(P),E=est(P);float d=length(P-ojo.xz);
  float al=mix(.17,mix(.095,.034,E.y),Z.y);al=mix(al,mix(.05,.02,E.y),Z.x);al*=(.55+.9*sit.z)*(1.-smoothstep(${r*.6},${r}.,d))*(1.-Z.z)*(1.-Z.w)*(1.-step(33.6,P.x)*step(P.x,46.)*step(abs(P.y-28.),7.1));
  float hy=texture2D(tH,(P/${LADO}.+.5)*${N-1}./${N}.+.5/${N}.).r;al*=smoothstep(${AGUA+.1},${AGUA+.6},hy);
  float ca=cos(sit.w),sa=sin(sit.w);vec3 q=position;q.xz=mat2(ca,sa,-sa,ca)*q.xz*(1.+al*4.);float on=sin(t*1.9+P.x*.7+P.y*.5)+.5*sin(t*3.7+P.x*2.);q.xz+=q.y*al*(.28+.16*on*viento)*vec2(.8,.6)*q.y;
  vec3 transformed=vec3(P.x+q.x,hy+q.y*al-.006,P.y+q.z);vC=capas2(cesped(P,Z,E)*(.62+.85*position.y)*(.82+.36*sit.z),P,E);`).replace("void main() {",`vec3 capas2(vec3 c,vec2 p,vec4 e){float v=clamp(e.x*1.12,0.,1.);vec3 m=v<.45?mix(vec3(.62,.03,.02),vec3(.9,.48,.03),smoothstep(.12,.45,v)):mix(vec3(.9,.48,.03),vec3(.03,.36,.07),smoothstep(.45,.78,v));c=mix(c,m,step(barrido,p.y)*mapa*.7);return mix(c,vec3(.03,.09,.13),plano*.9);}\nvoid main() {`)},
  s=>{s.fragmentShader="varying vec3 vC;\n"+s.fragmentShader.replace("#include <color_fragment>","diffuseColor.rgb=vC;").replace("#include <normal_fragment_begin>","vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;")});
 const q=new T.Mesh(g,m);q.frustumCulled=false;q.receiveShadow=true;return q}
function lago(cielo){
 const g=new T.CircleGeometry(38,64);g.rotateX(-Math.PI/2);
 const m=new T.ShaderMaterial({transparent:true,uniforms:{t:uni.t,tH:uni.tH,ci:{value:cielo}},vertexShader:"varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
 fragmentShader:`uniform float t;uniform sampler2D tH,ci;varying vec3 w;
 float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*13.7);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float o(vec2 p){return n(p*.9+t*.25)*.5+n(p*2.3-t*.35)*.3+n(p*5.1+vec2(t*.5,-t*.3))*.2;}
 void main(){vec3 v=normalize(w-cameraPosition);float d=length(w-cameraPosition),k=.30*exp(-d*.05)+.012;float a=o(w.xz),e=.15;vec3 N=normalize(vec3(-(o(w.xz+vec2(e,0))-a)*k,e,-(o(w.xz+vec2(0,e))-a)*k));
 vec3 r=reflect(v,N);r.y=abs(r.y)+.015;vec2 u=vec2(atan(r.z,r.x)/6.28318+.5,asin(clamp(r.y,-1.,1.))/3.14159+.5);vec3 s=textureLod(ci,u,1.5).rgb;
 float F=.05+.95*pow(1.-max(dot(-v,N),0.),4.);float p=${AGUA}-texture2D(tH,(w.xz/${LADO}.+.5)*${N-1}./${N}.+.5/${N}.).r;vec3 c=mix(mix(vec3(.10,.13,.07),vec3(.018,.05,.045),smoothstep(0.,1.4,p)),s*.95,F);
 float es=smoothstep(.13,.0,p+.05*sin(t*1.2+a*9.));c+=es*.18;gl_FragColor=vec4(c,smoothstep(-.01,.10,p)*mix(.8,.97,F));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const q=new T.Mesh(g,m);q.position.set(-38,AGUA,-12);return q}
// Une geometrias con color por vertice
export function unir(L){const P=[],Q=[],U=[],K=[],I=[];for(const[g,c]of L){const b=P.length/3,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,k=new T.Color(c??0xffffff);for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));Q.push(n.getX(i),n.getY(i),n.getZ(i));U.push(u?u.getX(i):0,u?u.getY(i):0);K.push(k.r,k.g,k.b)}
 if(g.index)for(const i of g.index.array)I.push(b+i);else for(let i=0;i<p.count;i++)I.push(b+i)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(Q,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setAttribute("color",new T.Float32BufferAttribute(K,3));g.setIndex(I);return g}
const mov=(g,x=0,y=0,z=0,a=0,b=0,c=0)=>{if(a)g.rotateX(a);if(b)g.rotateY(b);if(c)g.rotateZ(c);return g.translate(x,y,z)};
export const caja=(w,h,d,x,y,z,r=.04,a=0,b=0,c=0)=>{const s=new T.Shape(),W=w/2-r,H=h/2-r;s.moveTo(-W,-H);s.lineTo(W,-H);s.lineTo(W,H);s.lineTo(-W,H);const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelSize:r,bevelThickness:r,bevelSegments:2});g.translate(0,0,-(d-2*r)/2);return mov(g,x,y,z,a,b,c)};
export const cil=(r,r2,h,x,y,z,a=0,b=0,c=0,n=20)=>mov(new T.CylinderGeometry(r,r2,h,n),x,y,z,a,b,c);
const lienzo=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const follaje=(map,col)=>colgar(new T.MeshLambertMaterial({map,alphaTest:.45,side:T.DoubleSide,color:col,vertexColors:true}),s=>{s.vertexShader="uniform float t;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 #ifdef USE_INSTANCING
 float fz=instanceMatrix[3].x+instanceMatrix[3].z;transformed.xz+=(.05*sin(t*1.1+fz+position.y)+.02*sin(t*3.1+position.x*4.))*smoothstep(1.,7.,position.y);
 #endif`)},s=>{s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_begin>","vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;")});
export const troncos=[];
function arboles(scn){
 const hojas=lienzo(256,256,c=>{for(let i=0;i<330;i++){const a=az()*6.283,r=Math.sqrt(az())*112,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,l=22+az()*30;c.save();c.translate(x,y);c.rotate(az()*6.283);c.fillStyle=`hsl(${72+az()*24} ${26+az()*16}% ${l+6}%)`;c.beginPath();c.ellipse(0,0,5+az()*6,2.4+az()*2.6,0,0,6.3);c.fill();c.restore()}});
 const palma=lienzo(128,256,c=>{c.strokeStyle="#7d8a45";c.lineWidth=4;c.beginPath();c.moveTo(64,256);c.lineTo(64,4);c.stroke();for(let y=8;y<250;y+=5){const w=58*Math.pow(Math.sin(Math.min(1,(y+12)/190)*1.57),.7)*(y>200?1-(y-200)/70:1);for(const s of[-1,1]){c.strokeStyle=`hsl(${82+az()*18} 38% ${24+az()*20}%)`;c.lineWidth=3.6;c.beginPath();c.moveTo(64,y);c.lineTo(64+s*w,y-20-az()*7);c.stroke()}}});
 const corteza=new T.MeshLambertMaterial({color:0x6b5a45}),pon=(g,m,L)=>{const q=new T.InstancedMesh(g,m,L.length);L.forEach((a,i)=>q.setMatrixAt(i,a));q.castShadow=true;q.frustumCulled=false;scn.add(q)};
 const copa=(n,rx,ry,y0)=>{const L=[];const gr=[[0,0,0,1],[.55,-.15,.25,.62],[-.5,-.1,-.3,.66],[.1,-.2,-.6,.58],[-.25,.25,.5,.6]];for(let i=0;i<n;i++){const G=gr[i%5],a=az()*6.283,u=az()*1.7-.7,s=Math.sqrt(Math.max(0,1-u*u)),k=.72+az()*.28,x=(G[0]+Math.cos(a)*s*G[3]*k)*rx,z=(G[2]+Math.sin(a)*s*G[3]*k)*rx,y=(G[1]+u*G[3]*k)*ry,q=new T.PlaneGeometry(rx*.85,rx*.85);q.rotateZ(az()*6);q.rotateX(az()*2-1);q.rotateY(az()*6.283);q.translate(x,y+y0,z);const N=new T.Vector3(x/rx,y/ry+.25,z/rx).normalize(),nn=q.attributes.normal;for(let j=0;j<4;j++)nn.setXYZ(j,N.x,N.y,N.z);const lu=.5+.5*C((y/ry+.8)/1.5)*(.8+.3*az());L.push([q,new T.Color(lu,lu,lu)])}return unir(L)};
 const tipos=[[copa(105,3.7,2.7,5.7),unir([[cil(.16,.3,4.4,0,2.1,0,0,0,0,9)],[cil(.07,.13,2.8,.8,4.6,.3,.2,0,-.6,7)],[cil(.07,.13,2.8,-.8,4.6,-.3,-.25,0,.6,7)]]),0xa9b98a],[copa(95,2.7,3.6,5.6),unir([[cil(.12,.24,4.4,0,2.1,0,0,0,0,9)]]),0x93ad80]];
 const libre=(x,z)=>dCalle(x,z)>5&&dGreen(x,z)>8&&dArena(x,z)>4&&dLago(x,z)>6&&dCamino(x,z)>2.5&&!(Math.abs(x-41)<13&&Math.abs(z-28)<12);
 const lug=[];const mete=(x,z,s)=>{if(libre(x,z)&&!lug.some(l=>Math.hypot(l[0]-x,l[1]-z)<(l[2]+s)*2.1))lug.push([x,z,s])};
 for(const[x,z]of[[-15,22],[-17,33],[17,40],[17,14],[-15,-55],[-3,-62],[12,-64],[33,-30],[34,-46],[33,2],[36,-14],[-20,48],[15,58],[-13,62]])mete(x,z,.95+az()*.35);
 for(let i=0;i<1500&&lug.length<(movil?120:200);i++){const a=az()*6.283,r=50+Math.pow(az(),.8)*66;mete(Math.cos(a)*r,Math.sin(a)*r,.9+az()*.75)}
 const mt=(x,z,s,b=.25)=>new T.Matrix4().compose(new T.Vector3(x,altura(x,z)-.1,z),new T.Quaternion().setFromEuler(new T.Euler(0,az()*6.283,0)),new T.Vector3(s,s*(1-b/2+az()*b),s));
 lug.forEach(l=>troncos.push([l[0],l[1],.6]));tipos.forEach(([c,t,k],i)=>{const m=lug.filter((_,j)=>j%5<2===!!i).map(l=>mt(...l));pon(c,follaje(hojas,k),m);pon(t,corteza,m)});
 // palmas junto al lago y el green
 const fr=[];for(let i=0;i<14;i++){const q=new T.PlaneGeometry(1.25,3.7,2,8);q.translate(0,1.85,0);const p=q.attributes.position,e=.25+(i%3)*.42+az()*.15;for(let j=0;j<p.count;j++){const y=p.getY(j),k=y/3.7,x=p.getX(j);p.setXYZ(j,x,y*(.75-e*.38)-k*k*(1.3+e*1.75)-Math.abs(x)*.45,y*Math.cos(e*.35)*(1-.18*k))}q.rotateY(i*2.4);q.translate(0,8.1,0);q.computeVertexNormals();const n=q.attributes.normal;for(let j=0;j<n.count;j++)n.setXYZ(j,p.getX(j)*.25,.9,p.getZ(j)*.25);fr.push([q,new T.Color(1,1,1).multiplyScalar(.72+.28*(i%3)/2)])}
 const tr=new T.CylinderGeometry(.13,.2,8.2,9,10);tr.translate(0,4.1,0);const P=[];for(const[x,z]of[[-15.5,-4],[-17,3],[-14.5,-22],[-13,-47],[21,-57],[-18,12],[18,51],[31,17],[-52,16],[-58,-20],[-55,-32],[-45,-43],[30,-22]])if(dLago(x,z)>1){P.push(mt(x,z,.85+az()*.4,.2));troncos.push([x,z,.4])}
 pon(unir(fr),follaje(palma,0xc4cf9b),P);pon(tr,new T.MeshLambertMaterial({color:0x8d8069}),P);
}
export const metal=(c,r=.45,m=.1)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const VC=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.12});
export function cortadora(col=0xb3161b){
 const g=new T.Group(),n=0x17191a,gr=0x4a4e50,c=col;
 const cu=new T.Mesh(unir([[caja(.95,.16,1.95,0,.5,.1,.05),n],[caja(.92,.52,.95,0,.86,.78,.12),c],[caja(.84,.1,.8,0,1.15,.76,.05),c],[caja(.7,.3,.04,0,.84,1.27,.02),n],[caja(1.02,.08,.62,0,.6,-.72,.03),c],
  [caja(.52,.12,.5,0,.88,.05,.05),n],[caja(.52,.56,.12,0,1.17,.31,.05,.14),n],[caja(.1,.05,.42,.33,1.04,.08,.02),n],[caja(.1,.05,.42,-.33,1.04,.08,.02),n],[caja(.24,.42,.2,0,.85,-.72,.05,-.35),c],[cil(.025,.025,.42,0,1.12,-.62,-.55),n],
  [cil(.035,.035,1.25,.44,1.6,.42),n],[cil(.035,.035,1.25,-.44,1.6,.42),n],[caja(.95,.07,.07,0,2.22,.42,.03),n],[caja(.2,.12,.05,.3,.68,-1.04,.02),0xf4f0d8],[caja(.2,.12,.05,-.3,.68,-1.04,.02),0xf4f0d8]]),VC);cu.castShadow=true;g.add(cu);
 const vo=new T.Mesh(new T.TorusGeometry(.17,.02,8,24),metal(n));vo.position.set(0,1.32,-.5);vo.rotation.x=-1;g.add(vo);
 g.userData={r:[],m:[]};const llanta=(r,w)=>unir([[cil(r,r,w,0,0,0,0,0,Math.PI/2,26),0x141414],[cil(r*.55,r*.55,w+.03,0,0,0,0,0,Math.PI/2,18),0xd9d4c4],[caja(w+.05,r*.9,.05,0,0,0,.01),gr]]);
 for(const[x,z,r,w]of[[.58,-.42,.33,.3],[-.58,-.42,.33,.3],[0,1.12,.27,.26]]){const q=new T.Mesh(llanta(r,w),VC);q.position.set(x,r,z);q.castShadow=true;g.add(q);g.userData.r.push([q,r])}
 // tres unidades de corte con molinete helicoidal
 for(const[x,z]of[[.83,-1.22],[-.83,-1.22],[0,-1.42+2.0]]){const u=new T.Group();u.position.set(x,.17,z);const b=new T.Mesh(unir([[caja(.04,.25,.4,.42,.04,0,.015),c],[caja(.04,.25,.4,-.42,.04,0,.015),c],[caja(.82,.04,.34,0,.19,.05,.015),c],[cil(.045,.045,.84,0,-.11,-.2,0,0,Math.PI/2,12),gr],[cil(.055,.055,.84,0,-.1,.2,0,0,Math.PI/2,12),gr],[caja(.82,.03,.07,0,-.09,.03,.01),0xc9cccd],[caja(.06,.06,.5,0,.24,.3,.02),n]]),VC);b.castShadow=true;u.add(b);
  const H=[];for(let k=0;k<8;k++){const q=new T.PlaneGeometry(.8,.035,14,1),p=q.attributes.position;for(let j=0;j<p.count;j++){const a=k*.785+p.getX(j)*1.15,r=.075+p.getY(j);p.setXYZ(j,p.getX(j),Math.sin(a)*r,Math.cos(a)*r)}q.computeVertexNormals();H.push([q,0x2a2d2e])}
  const m=new T.Mesh(unir(H),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.7,roughness:.35}));u.add(m);g.userData.m.push(m);g.add(u)}
 return g}
export function dron(){const g=new T.Group(),L=[[caja(.34,.13,.46,0,0,0,.05),0xe9ecec],[caja(.2,.05,.26,0,.08,0,.02),0x2a2d2e],[mov(new T.SphereGeometry(.07,16,12),0,-.12,-.18),0x111213]];const h=[];
 for(const[x,z]of[[1,1],[1,-1],[-1,1],[-1,-1]]){L.push([caja(.62,.045,.06,x*.27,.03,z*.27,.015,0,-x*z*Math.PI/4),0xe9ecec],[cil(.04,.04,.1,x*.48,.07,z*.48),0x2a2d2e],[caja(.03,.2,.03,x*.17,-.14,z*.15,.01),0x2a2d2e])}
 const c=new T.Mesh(unir(L),VC);c.castShadow=true;g.add(c);for(const[x,z]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const q=new T.Mesh(caja(.52,.008,.035,0,0,0,.003),metal(0x17191a));q.position.set(x*.48,.13,z*.48);g.add(q);h.push(q)}g.userData.h=h;g.scale.setScalar(1.7);return g}
function taller(scn,logo){
 const g=new T.Group(),ve=0x23402c,cl=0xe8e6dc,W=14,Dp=9;const L=[[caja(W,.16,Dp+2,0,.02,-.6,.02),0x8f8d86],[caja(W,3.6,.16,0,1.8,Dp/2,.02),cl],[caja(.16,3.6,Dp,W/2,1.8,0,.02),cl],[caja(.16,3.6,Dp,-W/2,1.8,0,.02),cl],[caja(W,.75,.2,0,3.55,-Dp/2,.02),ve]];
 for(const x of[-W/2,-W/6,W/6,W/2])L.push([caja(.2,3.6,.2,x,1.8,-Dp/2,.02),ve]);const te=.17;for(const s of[1,-1])L.push([caja(W+1.2,.1,Dp/2+.95,0,4.42,s*(Dp/4+.12),.02,s*te),0x6f7a72]);
 for(let i=0;i<=26;i++)for(const s of[1,-1])L.push([caja(.05,.06,Dp/2+.95,-W/2-.5+i*(W+1)/26,4.5,s*(Dp/4+.12),.01,s*te),0x5f6a62]);
 for(let k=0;k<3;k++){L.push([caja(3.6,.06,.6,4.6,.7+k*.75,4.05,.01),0x8a6b46]);for(let i=0;i<7;i++){const c=[0xe0a92c,0xf0efe8,0x1d6f9b,0xb3161b][Math.floor(az()*4)];L.push([az()>.5?cil(.13,.13,.34,3.1+i*.5,.91+k*.75,4.05):caja(.3,.34,.3,3.1+i*.5,.91+k*.75,4.05,.02),c])}}
 for(const x of[2.9,6.3])L.push([caja(.06,2.5,.6,x,1.3,4.05,.01),0x3a3d3e]);L.push([caja(2.4,.08,.8,-4.9,.95,3.8,.02),0x8a6b46]);for(const x of[-6,-3.8])L.push([caja(.1,.9,.7,x,.5,3.8,.01),0x3a3d3e]);
 const m=new T.Mesh(unir(L),new T.MeshLambertMaterial({vertexColors:true}));m.castShadow=m.receiveShadow=true;g.add(m);
 const a=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map:logo,transparent:true}));logo.colorSpace=T.SRGBColorSpace;const q=logo.image?logo.image.width/logo.image.height:1.8;a.scale.set(1.9*q,1.9,1);const pl=new T.Mesh(caja(1.9*q+.5,2.2,.06,0,0,0,.02),new T.MeshLambertMaterial({color:0xffffff}));pl.position.set(0,2.3,4.38);a.position.set(0,2.3,4.33);a.rotation.y=Math.PI;g.add(pl,a);
 const v=cortadora(0x2c6b2f);v.position.set(-4.7,.1,.2);v.rotation.y=.25;const w=cortadora(0xc9721c);w.position.set(4.2,.1,.2);w.rotation.y=-.15;g.add(v,w);
 g.position.set(41,altura(41,28)+.02,28);g.rotation.y=Math.PI/2;scn.add(g)}
function detalles(scn){
 const gy=altura(6,-48),b=new T.Mesh(unir([[cil(.018,.018,2.3,0,1.15,0,0,0,0,8),0xf5f3ea],[cil(.054,.054,.012,0,.008,0,0,0,0,20),0x0c0f0b]]),new T.MeshLambertMaterial({vertexColors:true}));b.position.set(6,gy,-48);b.castShadow=true;scn.add(b);
 const f=new T.PlaneGeometry(.62,.42,10,1);f.translate(.31,0,0);const bm=colgar(new T.MeshLambertMaterial({color:0xd8232a,side:T.DoubleSide}),s=>{s.vertexShader="uniform float t;\n"+s.vertexShader.replace("#include <begin_vertex>","vec3 transformed=position;transformed.z+=sin(position.x*9.-t*6.)*.07*position.x*1.6;")});const q=new T.Mesh(f,bm);q.position.set(6,gy+2.05,-48);q.castShadow=true;scn.add(q);
 for(const x of[-2.6,2.6]){const m=new T.Mesh(new T.SphereGeometry(.09,16,12),metal(0xf4f4f0));m.position.set(x,altura(x,53)+.08,53);m.castShadow=true;scn.add(m)}
 const bo=new T.Mesh(new T.SphereGeometry(.022,12,8),metal(0xffffff));bo.position.set(2.6,altura(2.6,-43)+.022,-43);scn.add(bo);
}
export function crear(ren,cielo,logo){
 const scn=new T.Scene();scn.fog=new T.Fog(0xb9c6c4,60,330);
 const pm=new T.PMREMGenerator(ren);scn.environment=pm.fromEquirectangular(cielo).texture;scn.environmentIntensity=.75;pm.dispose();
 const cu=new T.Mesh(new T.SphereGeometry(600,64,32).scale(-1,1,1),new T.MeshBasicMaterial({map:cielo,fog:false,depthWrite:false}));cu.renderOrder=-10;cu.frustumCulled=false;scn.add(cu);
 const sol=new T.DirectionalLight(0xfff0d8,3.1);sol.castShadow=true;sol.shadow.mapSize.setScalar(movil?1024:2048);Object.assign(sol.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:140});sol.shadow.bias=-.0006;sol.shadow.normalBias=.06;scn.add(sol,sol.target,new T.HemisphereLight(0xcfe0ee,0x55603a,1.7));
 const pasto=hierba();scn.add(terreno(),pasto,lago(cielo));arboles(scn);taller(scn,logo);detalles(scn);
 return{scn,sol,cu,pasto}}
