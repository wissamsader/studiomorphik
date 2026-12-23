// the human: one mesh, 54 bones, 11,526 hairs. he faces -Y, X is his left
import * as T from '../lib/three.module.min.js';
import {light,probe,DEF} from './light.glsl.js'; import {envG} from './hall.js';
const D2R=Math.PI/180;
// ------------------------------------------------------------------ small vectors
export const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]),nz=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const perp=(v,n)=>nz(add(v,n,-dot(v,n)));
// 3x4 matrices, rows
const I=()=>new Float64Array([1,0,0,0,0,1,0,0,0,0,1,0]);
const mm=(a,b)=>{const o=new Float64Array(12);for(let r=0;r<3;r++)for(let c=0;c<4;c++)o[r*4+c]=a[r*4]*b[c]+a[r*4+1]*b[4+c]+a[r*4+2]*b[8+c]+(c===3?a[r*4+3]:0);return o};
export const mp=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3],m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]],md=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2],m[4]*p[0]+m[5]*p[1]+m[6]*p[2],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]],mi=(m,p)=>{const x=p[0]-m[3],y=p[1]-m[7],z=p[2]-m[11];return[m[0]*x+m[4]*y+m[8]*z,m[1]*x+m[5]*y+m[9]*z,m[2]*x+m[6]*y+m[10]*z]},mid=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]];
export const rotA=(a,t)=>{const [x,y,z]=nz(a),c=Math.cos(t),s=Math.sin(t),k=1-c;return[c+x*x*k,x*y*k-z*s,x*z*k+y*s,y*x*k+z*s,c+y*y*k,y*z*k-x*s,z*x*k-y*s,z*y*k+x*s,c+z*z*k]};
const about=(p,r)=>new Float64Array([r[0],r[1],r[2],p[0]-(r[0]*p[0]+r[1]*p[1]+r[2]*p[2]),r[3],r[4],r[5],p[1]-(r[3]*p[0]+r[4]*p[1]+r[5]*p[2]),r[6],r[7],r[8],p[2]-(r[6]*p[0]+r[7]*p[1]+r[8]*p[2])]);
const r3=(a,b)=>{const o=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)o.push(a[r*3]*b[c]+a[r*3+1]*b[3+c]+a[r*3+2]*b[6+c]);return o};
export const RX=t=>rotA([1,0,0],t),RY=t=>rotA([0,1,0],t),RZ=t=>rotA([0,0,1],t),eul=(p,y,r)=>r3(RZ(y),r3(RX(p),RY(r)));
export const cols=(a,b,c)=>[a[0],b[0],c[0],a[1],b[1],c[1],a[2],b[2],c[2]],tr=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]],fr=(a,h)=>{a=nz(a);h=perp(h,a);return cols(a,h,cross(a,h))};
const q3=m=>{const t=m[0]+m[4]+m[8];let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(m[7]-m[5])/s,(m[2]-m[6])/s,(m[3]-m[1])/s,s/4]}else if(m[0]>m[4]&&m[0]>m[8]){const s=Math.sqrt(1+m[0]-m[4]-m[8])*2;q=[s/4,(m[1]+m[3])/s,(m[2]+m[6])/s,(m[7]-m[5])/s]}else if(m[4]>m[8]){const s=Math.sqrt(1+m[4]-m[0]-m[8])*2;q=[(m[1]+m[3])/s,s/4,(m[5]+m[7])/s,(m[2]-m[6])/s]}else{const s=Math.sqrt(1+m[8]-m[0]-m[4])*2;q=[(m[2]+m[6])/s,(m[5]+m[7])/s,s/4,(m[3]-m[1])/s]}return q};
const qm=q=>{const [x,y,z,w]=q;return[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]};
const slerp=(a,b,t)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=1;if(d<0){d=-d;s=-1}let k0=1-t,k1=t*s;if(d<.9995){const o=Math.acos(d),n=Math.sin(o);k0=Math.sin((1-t)*o)/n;k1=Math.sin(t*o)/n*s}const q=[a[0]*k0+b[0]*k1,a[1]*k0+b[1]*k1,a[2]*k0+b[2]*k1,a[3]*k0+b[3]*k1],l=Math.hypot(...q);return q.map(x=>x/l)};
// ------------------------------------------------------------------ hands: how far each finger is bent, thumb first, in degrees
export const POSE={flat:[[2,2,2],[3,3,2],[1,3,2],[2,4,2],[4,5,3]],slap:[[-6,0,0],[-7,2,2],[-9,2,2],[-8,3,2],[-5,3,2]],rest:[[5,8,8],[14,18,10],[16,20,12],[20,22,14],[22,24,14]],pen:[[26,16,18],[42,46,26],[50,54,28],[64,66,34],[72,70,36]],fist:[[42,34,30],[72,88,52],[76,90,54],[78,90,54],[80,88,50]],claw:[[8,14,24],[28,48,40],[26,50,42],[28,50,42],[32,48,40]],point:[[36,30,26],[2,4,3],[74,88,52],[78,90,54],[80,88,50]],pinch:[[18,20,22],[34,44,28],[20,30,18],[16,24,14],[14,20,12]]};
const mixP=(a,b,t)=>a.map((f,i)=>f.map((x,j)=>x+(b[i][j]-x)*t));
// ------------------------------------------------------------------ shaders
const SKIN=/*glsl*/`
uniform float uPuff,uSm; uniform vec3 uH;
vec3 face(vec3 p){ vec3 h=p-uH; if(h.z<-.04||h.z>.20||h.y>.03)return vec3(0.); vec3 a=vec3(abs(h.x),h.yz),c=a-vec3(.058,-.064,.062); float s=sign(h.x),k=exp(-dot(c,c)/.00125)*uPuff; vec3 o=vec3(.80*s,-.42,.10)*.0175*k; c=a-vec3(.030,-.094,.047); k=exp(-dot(c,c)/.00026)*uSm; o+=vec3(.0055*s,.0025,.0105)*k; c=a-vec3(.050,-.080,.088); k=exp(-dot(c,c)/.0006)*max(uSm,0.); o+=vec3(.0030*s,-.0035,.0055)*k; return o; }
uniform vec4 uB[NB3]; vec3 bp(float i,vec4 p){int b=int(i+.5)*3;return vec3(dot(uB[b],p),dot(uB[b+1],p),dot(uB[b+2],p));}
`;
const vsM=/*glsl*/`precision highp float; precision highp int;
in vec3 position,aN; in vec2 aK,aT; in vec4 aC,aB,aW; uniform mat4 viewMatrix,projectionMatrix; ${SKIN}
uniform vec4 uBu[10],uHi; uniform float uHt,uBre;
#ifdef ROOM
uniform float uTime; uniform vec4 uPil; // pillow: x how full (0 normal, <0 flat), y shaking
#endif
out vec3 vP,vN,vR,vA,vO; out vec4 vC; out vec2 vT; flat out int vK,vS;
#ifndef DEPTH
${probe}
#endif
void main(){ float kd=aK.x*255.,sp=aT.y*255.; vec3 p=position*1.6,n=aN; vec3 r=p+vec3(sp*10.,0.,0.); vK=int(kd+.5); vS=int(sp+.5);
#ifdef ROOM
  if(sp<.5){ if(kd<1.5)p+=face(p); if(kd>15.5&&kd<16.5&&p.y>-.5)p+=n*uBre*.0060*smoothstep(.62,.95,p.z); if(kd>16.5&&kd<18.5&&aB.x*255.<.5){vec3 d=(p-vec3(0.,.085,.65))*vec3(1.,.8,1.); p.z+=uBre*.017*exp(-dot(d,d)/.045);} }
  else if(sp>2.5){ float f=uPil.x; p.z*=f<0.?1.+f*.90:1.+f*.85; p.xy*=1.-.07*max(f,0.); p.z+=max(f,0.)*.010*sin(p.x*31.+uTime*50.)*sin(p.y*37.+uTime*43.)*uPil.y; if(f<0.)p.z+=-f*.020*sin(p.x*17.+p.y*9.)+f*(.10*p.y*p.y); }
#else
  if(sp<.5){ if(kd<1.5)p+=face(p); if(kd>3.5&&kd<6.5)p+=n*uBre*.0055*smoothstep(.62,.95,p.z); }
#endif
  if(kd<1.5){ for(int i=0;i<10;i++){float d=distance(r,uBu[i].xyz);p+=n*uBu[i].w*.0046*exp(-d*d/.0000720);} }
  { float d=distance(r,uHi.xyz),t=uHt; if(t>0.&&t<1.6&&d<.4){ float A=uHi.w; p-=n*A*.0125*exp(-d*d/.0026)*exp(-t*10.); p+=n*A*.0085*sin(d*135.-t*46.)*exp(-d*9.5)*exp(-t*4.2)*(1.-exp(-t*26.))*(kd<1.5?1.:.5); } }
  vec4 q=vec4(p,1.),m=vec4(n,0.); vec3 w=bp(aB.x*255.,q)*aW.x,u=bp(aB.x*255.,m)*aW.x; if(aW.y>0.){w+=bp(aB.y*255.,q)*aW.y;u+=bp(aB.y*255.,m)*aW.y;} if(aW.z>0.){w+=bp(aB.z*255.,q)*aW.z;u+=bp(aB.z*255.,m)*aW.z;} if(aW.w>0.){w+=bp(aB.w*255.,q)*aW.w;u+=bp(aB.w*255.,m)*aW.w;}
  vP=w; vN=normalize(u); vR=r; vO=aN; vC=aC; vT=vec2(aK.y,aT.x);
#ifndef DEPTH
  vA=ambient(w,vN);
#endif
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
export const lampG=/*glsl*/`
#ifdef ROOM
uniform vec3 uLa,uLc;
#ifdef CAPS
uniform vec4 uCa[10],uCb[10]; // his arms, hands, head and pillow as simple rods, only for the shadows they throw
float rods(vec3 p){ vec3 l=uLa-p; float D=length(l); l/=D; float k=1.; for(int i=0;i<10;i++){ float r=uCa[i].w; if(r<=0.)continue; vec3 a=uCa[i].xyz-p,e=uCb[i].xyz-uCa[i].xyz; float ee=dot(e,e)+1e-6,el=dot(e,l),al=dot(a,l),ae=dot(a,e); float s=clamp((el*al-ae)/max(ee-el*el,1e-5),0.,1.); vec3 c=a+e*s; float q=clamp(dot(c,l),0.,D); s=clamp((q*el-ae)/ee,0.,1.); c=a+e*s; q=clamp(dot(c,l),0.,D); float d=length(c-l*q),w=.075*q/D+.004; float v=smoothstep(r-w,r+w,d); k*=mix(1.,v,smoothstep(r*1.3,r*2.6,q)*smoothstep(D,D-.10,q)); } return k; }
#else
float rods(vec3 p){return 1.;}
#endif
float shadeG(vec3 e){ return .20+.80*(smoothstep(-.40,-.66,e.z)+.65*smoothstep(.60,.84,e.z)); } // most light leaves the shade at the bottom and the top, a little goes through the cloth
vec3 near2(vec3 p,vec3 n,float wr){ if(uLc.x<.0004)return vec3(0.); vec3 d=uLa-p; float r=dot(d,d)+.010; d/=sqrt(r); return uLc*shadeG(-d)*max((dot(n,d)+wr)/(1.+wr),0.)/r*rods(p); }
#else
uniform vec3 uBn,uBc,uLa,uLc; // light thrown back by the paper, and the desk lamp under its shade
vec3 near2(vec3 p,vec3 n,float wr){ vec3 d=uBn-p; float r=dot(d,d)+.02; d/=sqrt(r); vec3 o=uBc*max(-d.z,0.)*max((dot(n,d)+wr)/(1.+wr),0.)/r; d=uLa-p; r=dot(d,d)+.004; d/=sqrt(r); return o+uLc*smoothstep(-.05,.75,d.z)*max((dot(n,d)+wr)/(1.+wr),0.)/r; }
#endif
`;
const fsM=/*glsl*/`precision highp float; precision highp int; precision highp sampler2D;
in vec3 vP,vN,vR,vA,vO; in vec4 vC; in vec2 vT; flat in int vK,vS; out vec4 o; uniform vec3 cameraPosition; uniform float uClip,uRed,uSweat,uPup,uTime,uSense; uniform sampler2D uSk,uVn,uGr,uCov;
#ifdef ROOM
uniform sampler2D uWa; int kin(){return vK;} int kR;
#define vK kR
#endif
uniform vec4 uBu[10],uVe[16],uHp[4],uSpl,uOc[2]; uniform vec3 uHx[4],uHy[4],uH,uEc[2],uGz[2];
${light}${envG}${lampG}
float cap2(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a,q=p-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float handS(vec2 p){ vec2 q=abs(p-vec2(-.030,0.))-vec2(.036,.032); float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.012; d=min(d,cap2(p,vec2(.018,.0345),vec2(.096,.0415),.0100)); d=min(d,cap2(p,vec2(.022,.011),vec2(.110,.0127),.0104)); d=min(d,cap2(p,vec2(.018,-.0125),vec2(.101,-.0184),.0099)); d=min(d,cap2(p,vec2(.008,-.034),vec2(.072,-.0450),.0088)); return min(d,cap2(p,vec2(-.052,.036),vec2(.024,.092),.0125)); }
void main(){
#ifdef ROOM
  kR=kin(); bool fold=vS==0&&(kR==17||kR==18); if(fold)kR=vC.r>.5?18:17;
#endif
  if(uClip>.5&&vP.z<0.)discard; vec3 N=normalize(vN); if(!gl_FrontFacing)N=-N; vec3 V=normalize(cameraPosition-vP),Ng=N; float dist=length(cameraPosition-vP); vec3 c=vC.rgb*vC.rgb;
#ifdef ROOM
  if(fold)c=vec3(.76,.74,.69)*(.80+.20*smoothstep(.0,.03,abs(vC.r-.5)));
#endif
 float ao=vT.x,thin=vT.y,rough=.6,f0=.04,spk=1.,wr=0.,lod=4.5; vec3 em=vec3(0.),R=reflect(-V,N); bool skin=vK==0||vK==1||vK==14; float wet=0.,vk=0.;
  if(vS<1){ for(int i=0;i<2;i++){vec3 d=uOc[i].xyz-vP;float r=uOc[i].w,q=dot(d,d);ao*=1.-.85*clamp(r*r/max(q,r*r*.5),0.,1.)*clamp(dot(N,d)/sqrt(q)+.35,0.,1.);} }
  if(skin){
    f0=.030; rough=vK==1?.34:.46; wr=.30; float nf=smoothstep(.42,.10,dist); vec3 w=abs(vO); w=w*w*w; w/=w.x+w.y+w.z; vec3 q=vR*41.; vec3 tx=texture(uSk,q.yz).rgb,ty=texture(uSk,q.xz).rgb,tz=texture(uSk,q.xy).rgb; vec3 t3=tx*w.x+ty*w.y+tz*w.z;
    if(nf>0.&&vK!=14){ vec3 g=(vec3(0.,tx.rg-.5)*w.x+vec3(ty.r-.5,0.,ty.g-.5)*w.y+vec3(tz.rg-.5,0.)*w.z)*2.; vec3 nr=normalize(vO),ax=cross(nr,Ng); float cc=dot(nr,Ng); g=g*cc+cross(ax,g)+ax*dot(ax,g)/(1.+max(cc,-.98)); N=normalize(N-(g-Ng*dot(g,Ng))*.62*nf); }
    c*=mix(1.,.62+.62*t3.b,.45+.55*nf); vec3 b3=vec3(texture(uVn,vR.yz*6.).g*w.x+texture(uVn,vR.xz*6.).g*w.y+texture(uVn,vR.xy*6.).g*w.z); c*=mix(vec3(1.),vec3(1.10,.88,.86),(b3.x-.5)*1.3);
    float hd=vS==0&&vR.z>1.12?1.:0.; c=mix(c,vec3(.66,.115,.075)*(.75+.5*b3.x),uRed*hd*.62);
    for(int i=0;i<10;i++){ float d=distance(vR,uBu[i].xyz); if(d<.045&&uBu[i].w>0.){ float k=uBu[i].w; c=mix(c,vec3(.70,.10,.075),k*.75*exp(-d*d/.00022)); c=mix(c,vec3(.86,.42,.33),k*.5*exp(-d*d/.000012)); rough=mix(rough,.28,k*exp(-d*d/.0001)); } }
    for(int i=0;i<4;i++)if(uHp[i].w>0.){ vec3 d=vR-uHp[i].xyz; if(dot(d,d)<.024){ float s=handS(vec2(dot(d,uHx[i]),dot(d,uHy[i])))+(b3.x-.5)*.004; float m=smoothstep(.0045,-.0035,s)*(.72+.28*smoothstep(-.002,-.010,-s*-1.)); c=mix(c,c*vec3(1.05,.30,.27)+vec3(.05,0.,0.),m*uHp[i].w); } }
    if(uSense>0.)for(int i=0;i<16;i++){ float w0=uVe[i].w; if(w0>0.){ float d=distance(vR,uVe[i].xyz); if(d<.040){ vec3 v3=vec3(texture(uVn,vR.yz*13.).r*w.x+texture(uVn,vR.xz*13.).r*w.y+texture(uVn,vR.xy*13.).r*w.z); float far=smoothstep(.16,.9,dist),g=smoothstep(mix(.034,.040,far),.0,d),be=.5+.5*sin(uTime*5.2+float(i)*1.7),k=clamp(g*(v3.x*1.5+.45*g)*(.80+.35*be)+far*smoothstep(.030,.016,d)*(.55+.30*be),0.,1.)*w0*uSense; vk=max(vk,k); } } }
    spk=1.+wet; lod=3.6; if(vK==14){rough=.22;lod=2.6;}
  } else if(vK==2){ c*=.8; ao*=.35; rough=.25; wr=.2; }
  else if(vK==3){ int e=vR.x>0.?0:1; vec3 d=normalize(vR-uEc[e]); float r=length(d.xz)*step(d.y,0.)+step(0.,d.y)*2.,a=atan(d.x,d.z); float fib=texture(uGr,vec2(a*.8,r*.35)).r,ir=smoothstep(.548,.520,r),pu=smoothstep(.0,.022,uPup-r); vec3 sc=mix(vec3(.78,.74,.68),vec3(.72,.40,.34),smoothstep(.55,1.05,r)*.45+uRed*.25); float vn=texture(uVn,d.xz*vec2(.55,.55)+.3).r; sc=mix(sc,vec3(.66,.12,.09),vn*(.12+.65*uRed)*smoothstep(.55,.85,r)); vec3 ic=mix(vec3(.055,.135,.155),vec3(.22,.36,.33),fib*.9)*(1.3-.9*smoothstep(.30,.54,r)); ic=mix(ic,vec3(.32,.24,.10),smoothstep(.34,.20,r)*.5); c=mix(sc,ic,ir); c=mix(c,vec3(.006),pu); c=mix(c,vec3(.015,.03,.035),smoothstep(.470,.535,r)*ir*.8); rough=.06; f0=.045; lod=.8; wr=.15; ao=.86*mix(.30,1.,smoothstep(.80,.05,d.z))*mix(.72,1.,smoothstep(1.,.45,abs(d.x))); spk=1.4; }
  else if(vK==4){ vec3 w=abs(vO); float g=texture(uGr,(w.y>.5?vR.xz:w.x>.5?vR.yz:vR.xy)*26.).b; float nf=smoothstep(.6,.1,dist); c*=mix(1.,.80+.36*g,nf); rough=.85; wr=.12; if(vS==0||true)c*=1.-.10*smoothstep(.35,.5,abs(fract((w.x>w.y?vR.y:vR.x)*62.)-.5))*vec3(1.,.72,.5); }
  else if(vK==5){ float a=atan(vR.x,-(vR.y-.02)); vec2 k=vec2(a*.165/.0062,vR.z/.0046); float s=abs(fract(k.x)-.5)*2.; float row=fract(k.y+s*.85); float h=sqrt(max(0.,1.-pow(row*2.-1.,2.)))*(1.-pow(abs(s*2.-1.),3.)*.55); vec2 fw=fwidth(k); h=mix(h,.62,smoothstep(.35,.9,max(fw.x,fw.y))); vec2 dm=vec2(a*.165,vR.z-.80); vec2 z=abs(fract(vec2(dm.x/.060+dm.y/.094,dm.x/.060-dm.y/.094))-.5); float di=step(.5,fract(floor(dm.x/.060+dm.y/.094)*.5+floor(dm.x/.060-dm.y/.094)*.5)*2.); c=mix(c,vec3(.075,.165,.105),di*.75); float ln=smoothstep(.020,.012,min(abs(fract(dm.x/.060+dm.y/.094+.5)-.5),abs(fract(dm.x/.060-dm.y/.094+.5)-.5))); c=mix(c,vec3(.46,.32,.12),ln*.8); c*=.42+.92*h; ao*=.55+.6*h; rough=.95; wr=.22; }
  else if(vK==6){ vec2 g=vR.xz/.0125; g.x+=.5*mod(floor(g.y),2.); float d=length(fract(g)-.5); c=mix(c,vec3(.80,.72,.56),smoothstep(.235,.195,d)); rough=.38; f0=.06; lod=3.; }
  else if(vK==7){ float g=texture(uGr,vR.xz*9.).b; c*=.7+.6*g; rough=.95; wr=.2; }
  else if(vK==8){ rough=.18; f0=.9; lod=1.6; }
  else if(vK==10){ rough=.18; ao*=.75; lod=2.5; wr=.2; }
  else if(vK==11){ rough=.34; lod=3.; float g=texture(uGr,vR.xy*5.).b; c*=.75+.5*g; }
  else if(vK==12){ rough=.9; wr=.15; if(vS==0&&N.z>.5){ vec2 u=vec2(fract((vR.x+.185)/.185),(vR.y+.555)/.262); float q=texture(uCov,vec2(u.x,u.y)).b; bool left=vR.x<0.; float wl=left?smoothstep(.0,.0,1.):1.; c=mix(c,vec3(.035,.035,.07),(1.-q)*.78*wl); } else if(vS==3){ float a=atan(vR.z,vR.x-30.); vec2 u=vec2(vR.y*3.2+.1,a*.42); float q=texture(uCov,u).b; c=mix(c,vec3(.10),(1.-q)*.85*step(abs(N.y),.5)); } c*=.9+.2*texture(uGr,vR.xy*7.).b; }
  else if(vK==13){ float g=texture(uGr,vec2(vR.x*1.3+vR.y*.9,vR.z*.5)).r; c*=mix(.5,1.6,g); rough=.4; }
  else if(vK==15){ rough=.10; lod=1.8; }
#ifdef ROOM
  else if(vK==16){ // pyjamas: stripes that follow the body
    float g=texture(uGr,vR.xz*22.+vR.y*9.).b,nf=smoothstep(.7,.12,dist); float s; vec3 q=vR-vec3(float(vS)*10.,0.,0.); if(vS>0){ vec3 e=q-vec3(-.27,0.,0.); float du=dot(e,vec3(-.17365,0.,.98481)); s=(du>e.x?atan(q.y,dot(e,vec3(.98481,0.,.17365))):atan(q.y,q.z))*4.1380; } else if(q.y<-.55)s=q.x/.0125; else s=atan(q.x,-(q.y-.02))*13.369; float w=fwidth(s),k=fract(s*.5); float a1=smoothstep(.10-w,.10+w,k)*smoothstep(.44+w,.44-w,k),l1=smoothstep(.62-w,.62+w,k)*smoothstep(.68+w,.68-w,k),l2=smoothstep(.86-w,.86+w,k)*smoothstep(.92+w,.92-w,k); float fl=smoothstep(1.2,.4,w); c=mix(c,vec3(.115,.205,.305),a1*fl+(1.-fl)*.34); c=mix(c,vec3(.52,.10,.075),(l1+l2)*fl*.9); c*=mix(1.,.78+.40*g,nf); rough=.9; wr=.16; }
  else if(vK==17){ // the duvet: a patchwork, every square from another shirt
    float ax=abs(vR.x),sx=sign(vR.x)*(min(ax,.56)+max(0.,.50-vR.z)*smoothstep(.50,.56,ax)); vec2 u=vec2(sx+.09,vR.y-.026)/.18,ce=floor(u),f=fract(u); float h=fract(sin(dot(ce,vec2(127.1,311.7)))*43758.5453),h2=fract(h*57.31+ce.x*.173),h3=fract(h*131.7+ce.y*.377); vec3 A=h<.18?vec3(.50,.275,.060):h<.34?vec3(.34,.065,.040):h<.50?vec3(.60,.52,.38):h<.66?vec3(.060,.105,.185):h<.82?vec3(.150,.215,.125):vec3(.42,.20,.15); vec3 Bk=h<.34?vec3(.66,.56,.40):h<.50?vec3(.40,.11,.07):h<.82?vec3(.62,.54,.40):vec3(.70,.58,.42);
    vec2 p2=(f-.5)*.18; float pw=max(fwidth(p2.x),fwidth(p2.y)),m=0.; if(h2<.20){ vec2 q=p2/.0165; q.x+=.5*mod(floor(q.y),2.); float w=pw/.0165; m=smoothstep(.27+w,.27-w,length(fract(q)-.5)); } else if(h2<.38){ float q=(h3<.5?p2.x:p2.y)/.0110,w=pw/.0110; m=smoothstep(.24+w,.24-w,abs(fract(q)-.5)); } else if(h2<.56){ vec2 q=p2/.0150; float w=pw/.0150; vec2 e=smoothstep(vec2(.25+w),vec2(.25-w),abs(fract(q)-.5)); m=.5*(e.x+e.y); } else if(h2<.80)m=texture(uWa,p2/.082+h3).r; m*=smoothstep(.009,.003,pw); c=mix(A,Bk,m*.85); float g=texture(uGr,vR.xy*17.).b; vec2 st=abs(f-.5); float ed=max(st.x,st.y); c*=1.-.55*smoothstep(.475,.497,ed); float sq=abs(ed-.452)*.18; c=mix(c,vec3(.66,.58,.44),smoothstep(.0011+pw*.7,.0003,sq)*step(.42,fract((st.x>st.y?f.y:f.x)*19.))*smoothstep(.004,.0015,pw)); c*=mix(1.,.80+.36*g,smoothstep(.9,.2,dist)); rough=.92; wr=.20; }
  else if(vK==18){ float g=texture(uGr,(abs(vO.z)>.5?vR.xy:vR.xz)*18.).b; c*=mix(1.,.86+.24*g,smoothstep(.7,.15,dist)); rough=.9; wr=.22; }
  else if(vK==19){ vec3 h=vR-uH; float a=atan(h.x,-(h.y-.03)),l=h.z*.9+h.y*.4; vec2 k=vec2(a*17.,l/.0062); float s=abs(fract(k.x)-.5)*2.,row=fract(k.y+s*.8); float hh=sqrt(max(0.,1.-pow(row*2.-1.,2.)))*(1.-pow(abs(s*2.-1.),3.)*.5); vec2 fw=fwidth(k); hh=mix(hh,.62,smoothstep(.30,.8,max(fw.x,fw.y))); c*=.45+.88*hh; float g=texture(uGr,vR.xz*30.+vR.y*11.).b; c*=.82+.36*g; rough=.95; wr=.26; }
#endif
  if(uSpl.w>0.&&(skin||vS==3)&&!((vS==1||vS==2)&&vO.z>.10)){ // on the palm, not through the hand
 float d=distance(vR,uSpl.xyz); if(d<uSpl.w*3.){ float r=uSpl.w*(.80+.75*(texture(uVn,vR.xz*9.+vR.y*5.).g-.35)+.5*(texture(uSk,vR.xz*3.1+vR.yy*2.).b-.4)); float m=smoothstep(r,r*.80,d); c=mix(c,vec3(.23,.006,.006),m*.95); rough=mix(rough,.12,m); wet=m; vec3 ds=vR-uSpl.xyz; vec2 q=(vS==0?ds.xz:ds.xy)/.0115; float a=min(min(cap2(q,vec2(0.),vec2(-.62,.10),.13),length(q-vec2(.13,-.02))-.17),length(q-vec2(.38,-.06))-.10),l=cap2(q,vec2(.42,-.07),vec2(.86,-.24),.020); l=min(l,min(cap2(q,vec2(.15,.05),vec2(.46,.52),.030),cap2(q,vec2(.46,.52),vec2(.92,.44),.020))); l=min(l,min(cap2(q,vec2(.08,.05),vec2(.02,.66),.030),cap2(q,vec2(.02,.66),vec2(-.34,.98),.020))); l=min(l,min(cap2(q,vec2(0.,.03),vec2(-.48,.60),.030),cap2(q,vec2(-.48,.60),vec2(-1.02,.52),.020))); l=min(l,min(cap2(q,vec2(.15,-.1),vec2(.40,-.62),.030),cap2(q,vec2(.40,-.62),vec2(.16,-.98),.020))); l=min(l,min(cap2(q,vec2(.05,-.1),vec2(-.22,-.62),.030),cap2(q,vec2(-.22,-.62),vec2(-.72,-.70),.020))); vec2 w1=mat2(.86,-.5,.5,.86)*(q-vec2(-.34,.30)),w2=mat2(.80,.6,-.6,.80)*(q-vec2(-.30,-.34)); float wg=min(length(w1/vec2(.52,.17)),length(w2/vec2(.50,.15))); c=mix(c,vec3(.34,.24,.19),smoothstep(1.05,.92,wg)*(.30+.35*smoothstep(.80,.98,wg))); float h=smoothstep(.022,-.012,min(a,l)); c=mix(c,vec3(.014,.009,.008),h); rough=mix(rough,.45,h); } }
  if(wet>0.)spk=1.+wet;
  // light: the hall, the paper and the lamp, the sun
  float nl=dot(N,S),nv=max(dot(N,V),0.); if(uMzO>.5)ao*=mozNear(vP); vec3 L=vA*ao+near2(vP,N,wr)*(.35+.65*ao); float su=windowSun(vP,.060,1.),me=1.; vec3 D=vec3(0.),spc=vec3(0.);
  if(su>0.){ float sh=nl>-.42?bookShade(vP+Ng*.0022+S*.0030):0.; if(uMe.w>0.&&sh>0.){ vec3 d=uMe.xyz-vP; float tt=dot(d,S); if(tt>0.&&tt<.25){ float r=length(d-S*tt); me=1.-.72*smoothstep(uMe.w*(1.+tt*8.),uMe.w*.45,r); } } sh*=me; vec3 w3=skin?vec3(.40,.16,.09):vec3(wr); vec3 df=max((nl+w3)/((1.+w3)*(1.+w3)),0.); D=uSunCol*su*sh*df; vec3 H=normalize(V+S); float nh=max(dot(N,H),0.),e=mix(260.,8.,sqrt(rough)); spc=uSunCol*su*sh*max(nl,0.)*pow(nh,e)*(e+8.)*.040*(f0+.05*pow(max(1.-max(dot(V,H),0.),0.),5.))*spk*(skin?1.7:1.);
    if(thin>.02&&skin){ float t2=bookShade(vP+S*(.016+.012*(1.-thin))-Ng*.0); em+=c*vec3(1.35,.24,.075)*uSunCol*su*t2*thin*thin*(.30+.9*max(-nl,0.))*.85; } }
  float fr=f0+(1.-f0)*pow(max(1.-nv,0.),5.)*(1.-rough)*.75; vec3 E=env(R,lod)*clamp(ao*1.25-.10,0.,1.); if(vK==8){o=vec4(clamp(c*(L*.30+D*.35)+c*1.5*E*fr+spc*c*8.+em,0.,400.),1.);return;}
  vec3 q=c*(L+D)*(1.-fr*.5)+E*fr*spk+spc+em; if(vk>0.){ float l=dot(q,vec3(.3,.6,.1)); q=mix(q,vec3(1.45,.022,.014)*(.20+.95*l),min(vk*.95,.95)); } o=vec4(clamp(q,0.,400.),1.); }`;
const depthFS=`precision highp float; out vec4 o; void main(){o=vec4(1.);}`;
const vsH=/*glsl*/`precision highp float; precision highp int;
in vec2 position; in vec3 hP,hD,hE; in vec2 hL; in float hS; in vec2 hB; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 cameraPosition; uniform float uPx,uWig,uFull,uHt,uTime; uniform vec4 uHi; uniform float uHc; ${SKIN} out vec3 vP,vT,vA; out vec2 vU; ${probe}
void main(){ vec3 r=hP*1.6; float L=hL.x*255./255.*.040,w0=hL.y*.0005,t=position.y; vec3 d=normalize(hD),c=r+d*L*t+hE*2.*.5*t*t*L; vec3 tg=normalize(d+hE*2.*t); float hs=fract(sin(dot(hP,vec3(127.1,311.7,74.7)))*43758.5453);
  if(hP.z*1.6>1.1&&L>.012)c+=vec3(sin(uTime*31.+hs*6.),0.,cos(uTime*27.+hs*4.))*uWig*L*.16*t*t; { vec3 rr=r+vec3(hB.y*255.*10.,0.,0.); float dd=distance(rr,uHi.xyz); if(uHt>0.&&uHt<1.6)c+=(d*.5+vec3(sin(hs*40.),cos(hs*30.),.3))*uHi.w*L*.5*sin(uHt*44.-dd*60.)*exp(-uHt*4.5)*exp(-dd*9.)*t; }
  float b=hB.x*255.; if(hB.y*255.<.5)c+=face(r); vec3 w=bp(b,vec4(c,1.)),T3=normalize(bp(b,vec4(tg,0.))); float dist=length(cameraPosition-w); float pw=dist*uPx,wd=w0*(1.-.86*t*t); float k=w0*2./max(pw*1.0,1e-6); // thinner than a pixel: fewer, wider hairs with the same cover
#ifdef DEPTH
  k=1.; wd*=2.2; vec3 vw=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
#else
  vec3 vw=normalize(cameraPosition-w); if(k<1.){ float keep=max(k,.10); if(hs>keep*1.15+.02){gl_Position=vec4(2.,2.,2.,0.);return;} wd=max(wd,pw*.5*min(1.,k/keep+.35)); }
  if(uHc>0.)wd*=smoothstep(uHc*.70,uHc,dist); // from behind: no hair between the camera and the mosquito
#endif
  if(L<.0045&&dist>.35){gl_Position=vec4(2.,2.,2.,0.);return;}
  vec3 sd=normalize(cross(T3,vw)); w+=sd*position.x*wd; vP=w; vT=T3; vU=vec2(t,hS); vA=ambient(w,normalize(vw+T3*.2))*.62+ambient(w,vec3(0.,0.,1.))*.30; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
const fsH=/*glsl*/`precision highp float; precision highp int; precision highp sampler2D; in vec3 vP,vT,vA; in vec2 vU; out vec4 o; uniform vec3 cameraPosition; uniform float uClip; ${light}${lampG}
void main(){ if(uClip>.5&&vP.z<0.)discard; vec3 T3=normalize(vT),V=normalize(cameraPosition-vP); vec3 c=mix(vec3(.085,.034,.016),vec3(.30,.150,.070),vU.y); c=mix(c,vec3(.36,.30,.25),step(.86,vU.y)*.8); float root=mix(.42,1.,smoothstep(0.,.45,vU.x)); float su=windowSun(vP,.060,1.); if(su>0.)su*=bookShade(vP+S*.0060); float tl=dot(T3,S),sl=sqrt(max(0.,1.-tl*tl)); vec3 H=normalize(V+S); float th=dot(T3,H),sp=pow(sqrt(max(0.,1.-th*th)),70.); vec3 n=normalize(V-T3*dot(V,T3)); vec3 bl=near2(vP,n,.5);
  float back=pow(max(dot(-V,S),0.),3.); o=vec4(c*(vA*root+bl*root+uSunCol*su*(sl*.42+back*1.5))+uSunCol*su*sp*.045*root,1.); o.rgb=clamp(o.rgb,0.,400.); }`;
export const manBin=async (base,file='man.bin')=>{const buf=await (await fetch(base+file)).arrayBuffer(),hl=new DataView(buf).getUint32(0,true);return {buf,off:4+hl,J:JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl)))}};
export class Man{
  constructor({buf,off,J},shared,common,tex,at,{hairs=1}={}){
    this.J=J;this.at=at;this.B=J.bones;this.bed=J.lie!==undefined;const NB=this.nb=this.bed?61:54;this.cp=1; const arm=J.parts.filter(p=>p.s===1),nv0=J.nv,ni0=J.ni,av=arm.reduce((s,p)=>s+p.v[1],0),ai=arm.reduce((s,p)=>s+p.i[1],0),nv=nv0+av,ni=ni0+ai; const R=new ArrayBuffer(nv*28),u8=new Uint8Array(R),i16=new Int16Array(R); u8.set(new Uint8Array(buf,off,nv0*28)); const ix=new Uint32Array(ni),ib=off+nv0*28; ix.set(new Uint16Array(buf.slice(ib,ib+ni0*2)));
    let v=nv0,k=ni0; for(const p of arm){const [a,n]=p.v,[s,m]=p.i; u8.copyWithin(v*28,a*28,(a+n)*28); for(let i=v;i<v+n;i++){i16[i*14+1]*=-1;i16[i*14+5]*=-1;u8[i*28+15]=2;for(let b=20;b<24;b++)if(u8[i*28+b]>=5)u8[i*28+b]+=19} for(let j=0;j<m;j+=3){ix[k+j]=ix[s+j]-a+v;ix[k+j+1]=ix[s+j+2]-a+v;ix[k+j+2]=ix[s+j+1]-a+v} v+=n;k+=m}
    // spaces: 0 body, 1 right arm, 2 left arm (its mirror), 3 newspaper, 4 pen
    for(let i=0;i<nv0;i++){const s=u8[i*28+15];if(s>1)u8[i*28+15]=s+1}
    this.nv=nv;this.ix=ix; const g=this.geo=new T.BufferGeometry(),A=new T.InterleavedBuffer(i16,14),C=new T.InterleavedBuffer(u8,28); g.setAttribute('position',new T.InterleavedBufferAttribute(A,3,0,true));g.setAttribute('aK',new T.InterleavedBufferAttribute(C,2,6,true));g.setAttribute('aN',new T.InterleavedBufferAttribute(A,3,4,true));g.setAttribute('aT',new T.InterleavedBufferAttribute(C,2,14,true));g.setAttribute('aC',new T.InterleavedBufferAttribute(C,4,16,true));g.setAttribute('aB',new T.InterleavedBufferAttribute(C,4,20,true));g.setAttribute('aW',new T.InterleavedBufferAttribute(C,4,24,true)); g.setIndex(new T.BufferAttribute(ix,1));
    // the same points for feeling: rest place, bones, who owns them
    const P=this.P=new Float32Array(nv*3),Nn=this.N=new Float32Array(nv*3); this.K=new Uint8Array(nv);this.S=new Uint8Array(nv);this.b=new Uint8Array(nv*4);this.w=new Float32Array(nv*4); const own=Array.from({length:NB},()=>[]); for(let i=0;i<nv;i++){for(let a=0;a<3;a++){P[i*3+a]=i16[i*14+a]/32767*1.6;Nn[i*3+a]=i16[i*14+4+a]/32767} this.K[i]=u8[i*28+6];this.S[i]=u8[i*28+15];let m=0;for(let a=0;a<4;a++){this.b[i*4+a]=u8[i*28+20+a];this.w[i*4+a]=u8[i*28+24+a]/255;if(this.w[i*4+a]>this.w[i*4+m])m=a} own[this.b[i*4+m]].push(i)}
    this.own=own.map(l=>{if(!l.length)return null;const c=[0,0,0];for(const i of l)for(let a=0;a<3;a++)c[a]+=P[i*3+a]/l.length;let r=0;for(const i of l)r=Math.max(r,Math.hypot(P[i*3]-c[0],P[i*3+1]-c[1],P[i*3+2]-c[2]));return {l:Uint32Array.from(l),c,r}});
    const cnt=new Uint32Array(nv+1);for(const i of ix)cnt[i+1]++;for(let i=0;i<nv;i++)cnt[i+1]+=cnt[i];const at_=cnt.slice(),adj=new Uint32Array(ix.length);for(let j=0;j<ix.length;j++)adj[at_[ix[j]]++]=j/3|0;this.ac=cnt;this.adj=adj;
    const z4=n=>Array.from({length:n},()=>new T.Vector4(0,0,0,0)),z3=n=>Array.from({length:n},()=>new T.Vector3()),W3=a=>new T.Vector3(...a); this.M=Array.from({length:NB},I); this.uB=new Float32Array(NB*12).fill(1e-9); const H=J.H,U=this.U={...common,uB:{value:this.uB},uH:{value:W3(H)},uBu:{value:z4(10)},uVe:{value:z4(16)},uHp:{value:z4(4)},uHx:{value:z3(4)},uHy:{value:z3(4)},uHi:{value:new T.Vector4(0,0,0,0)},uHt:{value:9},uSpl:{value:new T.Vector4(0,0,0,0)},uOc:{value:z4(2)},uPuff:{value:0},uSm:{value:0},uBre:{value:0},uRed:{value:0},uSweat:{value:0},uPup:{value:.22},uSense:{value:1},uSk:{value:tex.skin},uVn:{value:tex.veins},uCov:{value:tex.cover},uEc:{value:[1,-1].map(s=>W3([H[0]+J.eye[0]*s,H[1]+J.eye[1],H[2]+J.eye[2]]))},uGz:{value:z3(2)},uBn:{value:new T.Vector3()},uBc:{value:new T.Vector3()},uLa:{value:new T.Vector3()},uLc:{value:new T.Vector3()},uPx:{value:.001},uWig:{value:0},uHc:{value:0}}; if(this.bed){U.uPil={value:new T.Vector4(0,0,0,0)};U.uWa={value:tex.wall};U.uCa={value:z4(10)};U.uCb={value:z4(10)};this.tl=[.6,.3,-.6];this.tv=[0,0,0];this.foot=[0,0];this.flap=0}
    const mk=(vs,fs,o={})=>new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:vs,fragmentShader:fs,uniforms:U,side:T.DoubleSide,...o,defines:{...DEF,NB3:NB*3,...(o.defines||{})}}); this.mesh=new T.Mesh(g,mk(vsM,fsM)); this.mesh.frustumCulled=false; this.shMesh=new T.Mesh(g,mk(vsM,depthFS,{defines:{DEPTH:1}})); this.shMesh.frustumCulled=false;
    // hair
    const hb=ib+ni0*2+(ni0*2%4?2:0),nh=J.nh,hs=new Uint8Array(buf,hb,nh*20),left=[];for(let i=0;i<nh;i++)if(hs[i*20+16]===1)left.push(i); const keep=Math.floor((nh+left.length)*hairs),hr=new Uint8Array((nh+left.length)*20);hr.set(hs);{const s=new Int16Array(hr.buffer),d=new Int8Array(hr.buffer);left.forEach((i,j)=>{const a=nh+j;hr.copyWithin(a*20,i*20,i*20+20);s[a*10+1]*=-1;d[a*20+9]*=-1;d[a*20+13]*=-1;hr[a*20+15]+=19;hr[a*20+16]=2})} const hg=new T.InstancedBufferGeometry(),q=[],hi=[],sg=4;for(let i=0;i<=sg;i++){q.push(-1,i/sg,1,i/sg);if(i<sg){const k=i*2;hi.push(k,k+1,k+3,k,k+3,k+2)}} hg.setAttribute('position',new T.BufferAttribute(new Float32Array(q),2));hg.setIndex(hi);
    // shuffle, so that fewer hairs still cover everything
    {const n=nh+left.length,o=new Uint8Array(n*20);let a=n;const r=(()=>{let s=9;return()=>(s=Math.imul(s,1103515245)+12345>>>0)/4294967296})(),p=Uint32Array.from({length:n},(_,i)=>i);while(a>1){const j=r()*a--|0;[p[a],p[j]]=[p[j],p[a]]}for(let i=0;i<n;i++)o.set(hr.subarray(p[i]*20,p[i]*20+20),i*20);hr.set(o)}
    const h16=new T.InstancedInterleavedBuffer(new Int16Array(hr.buffer),10),h8=new T.InstancedInterleavedBuffer(hr,20),hd=new T.InstancedInterleavedBuffer(new Int8Array(hr.buffer),20); hg.setAttribute('hP',new T.InterleavedBufferAttribute(h16,3,0,true));hg.setAttribute('hL',new T.InterleavedBufferAttribute(h8,2,6,true));hg.setAttribute('hD',new T.InterleavedBufferAttribute(hd,3,8,true));hg.setAttribute('hS',new T.InterleavedBufferAttribute(h8,1,11,true));hg.setAttribute('hE',new T.InterleavedBufferAttribute(hd,3,12,true));hg.setAttribute('hB',new T.InterleavedBufferAttribute(h8,2,15,true));hg.instanceCount=keep;
    hg.boundingSphere=new T.Sphere(new T.Vector3(0,0,1.2),1);this.hair=new T.Mesh(hg,mk(vsH,fsH));this.hair.frustumCulled=false;this.shHair=new T.Mesh(hg,mk(vsH,depthFS,{defines:{DEPTH:1}}));this.shHair.frustumCulled=false;
    // how he sits. everything below is moved by the game
    const L=()=>({T:[0,0,0],q:[0,0,0,1],c:POSE.rest}); this.arm={r:L(),l:L()}; this.s={lean:9,yaw:0,side:0,hp:14,hy:0,hr:0}; this.e={bl:0,br:0,tl:0,tr:0,lu:-20,ll:24,jaw:0,puff:0,red:0,bulge:1,pup:.22,gl:0,wig:0,smile:0}; this.gaze=[0,-.45,.8]; this.look=[0,0]; this.shake=[0,0,0]; this.vs=[0,0,0]; this.held='desk'; this.pen='hand'; this.breath=0;
  }
  // where the palm goes (man space): T palm centre, n back of the hand, f finger direction
  static q(n,f){f=perp(f,n);return q3(cols(f,cross(n,f),n))}
  setArm(k,T_,n,f,pose){const a=this.arm[k];a.T=T_;a.q=Man.q(n,f);a.c=typeof pose==='string'?POSE[pose]:pose}
  solve(){
    const M=this.M,J=this.J,B=this.B,s=this.s,e=this.e,H=J.H,d=D2R,sh=this.shake; M[0]=I(); M[1]=about(J.hips,eul(s.lean*d,s.yaw*d,s.side*d)); M[2]=mm(M[1],about(J.neck,eul((s.hp*.35-s.lean*.45*this.cp)*d+sh[0]*.4,s.hy*.35*d+sh[1]*.4,s.hr*.35*d+sh[2]*.4))); M[3]=mm(M[2],about(H,eul((s.hp*.65-s.lean*.45*this.cp)*d+sh[0]*.6,s.hy*.65*d+sh[1]*.6,s.hr*.65*d+sh[2]*.6))); const jp=add(H,J.jaw); M[4]=mm(M[3],about(jp,RX(e.jaw*d)));
    // eyes look at a point, lids follow
    for(const [n,k] of [['L',1],['R',-1]]){const c=add(H,[J.eye[0]*k,J.eye[1],J.eye[2]]),g=nz(sub(mi(M[3],this.gaze),c)),y=cl(Math.atan2(g[0],-g[1]),-.72,.72),p=cl(-Math.atan2(g[2],Math.hypot(g[0],g[1])),-.55,.62),b=e.bulge,ex=e.ex?e.ex[k>0?0:1]:0; const E=about(c,r3(RZ(y),RX(p)).map(x=>x*b)); M[B['eye'+n]]=mm(M[3],E); const lu=e.lu+ex-(p>0?0:-p/d*.30)+(p>0?p/d*.42:0),ll=e.ll+(p>0?p/d*.35:p/d*.15); M[B['lidU'+n]]=mm(M[3],about(c,RX(Math.min(lu,ll-1)*d).map(x=>x*b)));M[B['lidL'+n]]=mm(M[3],about(c,RX(ll*d).map(x=>x*b)));
      const bc=add(H,[.038*k,-.100,.170]),h=k>0?e.bl:e.br,t=(k>0?e.tl:-e.tr); const X=about(bc,RY(t*d));X[3]+=0;X[7]+=.10*h*.0;X[11]+=h; M[B['brow'+n]]=mm(M[3],X)}
    this.palm={}; this.wr={};
    if(this.bed)this.bedBones();else{
    M[B.glasses]=mm(M[3],about(add(H,[0,-.10,.13]),eul(e.gl*d,0,e.gl*.7*d)));
    for(const k of ['r','l'])this.armIK(k);
    // the pen: in his fingers, or on the page
    M[B.pen]=this.pen==='hand'?mm(M[8],new Float64Array([...(()=>{const z=nz([-.70,.20,.68]),x=perp([0,1,0],z),y=cross(z,x),t=[.152,.030,-.050];return[x[0],y[0],z[0],t[0],x[1],y[1],z[1],t[1],x[2],y[2],z[2],t[2]]})()])):(()=>{const z=nz([.55,.83,0]),x=[0,0,1],y=cross(z,x),t=[.03,-.50,.8205];return new Float64Array([x[0],y[0],z[0],t[0],x[1],y[1],z[1],t[1],x[2],y[2],z[2],t[2]])})();
    M[B.held]=this.held==='hand'?mm(M[8],new Float64Array([1,0,0,.088,0,1,0,-.02,0,0,1,-.040])):new Float64Array([.30,.954,0,.42,-.954,.30,0,-.47,0,0,1,.8235]);
    }
    const u=this.uB,o=this.at; for(let i=0;i<this.nb;i++){const m=M[i];for(let r=0;r<3;r++){const a=i*12+r*4;u[a]=m[r*4];u[a+1]=m[r*4+1];u[a+2]=m[r*4+2];u[a+3]=m[r*4+3]+o[r]}} if(u[0]===0)u[0]=1e-9;
    const U=this.U; U.uPuff.value=e.puff;U.uSm.value=e.smile;U.uRed.value=e.red;U.uPup.value=e.pup;U.uBre.value=this.breath;U.uWig.value=e.wig; ['r','l'].forEach((k,i)=>{const p=add(this.palm[k],o);U.uOc.value[i].set(p[0],p[1],p[2],.062)});
  }
  // the bones only the bed has: the tail of the nightcap, the pillow, the feet, the edge of the duvet
  bedBones(){const M=this.M,J=this.J,B=this.B,H=J.H,s=this.s,d=D2R; for(const k of ['r','l'])this.armIK(k);
    const c0=add(H,J.cap0),c1=add(H,J.cap1),cd=nz(J.capd),tg=nz(mid(M[3],this.tl)),ax=cross(cd,tg),ph=Math.acos(cl(dot(cd,tg),-1,1)); if(len(ax)>1e-4&&ph>1e-3){M[51]=mm(M[3],about(c0,rotA(ax,ph*.55)));M[53]=mm(M[51],about(c1,rotA(ax,ph*.45)))}else{M[51]=M[3];M[53]=M[3]}
    ['R','L'].forEach((n,i)=>{const a=J.ank[i],t=J.toe[i],f=this.foot[i],w=this.toes?this.toes[i]:0,ro=this.roll?this.roll[i]:0;M[B['foot'+n]]=about(a,eul(f*8*d,(f*5*(i?-1:1)+ro)*d,0));const F=M[B['foot'+n]];M[B['toes'+n]]=mm(F,about(t.slice(0,3),rotA(t.slice(3),w*24*d)));M[B['big'+n]]=mm(F,about(t.slice(0,3),rotA(t.slice(3),-w*17*d)))});
    M[60]=about([0,.0,.70],RX(this.flap*d)); const h=this.held; if(h==='hand'||h==='both'){const m=this.PM||(this.PM=I()); M[52]=m}else M[52]=this.pil||new Float64Array([1,0,0,0,0,.8988,-.4384,.745,0,.4384,.8988,.600]);
  }
  // rods for the shadows he throws in the light of his lamp
  rods(){const U=this.U,o=this.at,A=U.uCa.value,C=U.uCb.value,M=this.M,J=this.J,H=J.H;let i=0;const put=(a,b,r)=>{A[i].set(a[0]+o[0],a[1]+o[1],a[2]+o[2],r);C[i].set(b[0]+o[0],b[1]+o[1],b[2]+o[2],0);i++};
    for(const [k,b0] of [['r',5],['l',24]]){const X=M[b0+3],S=k==='r'?[.176*-1,.015,1.03]:[.176,.015,1.03],s=mp(M[1],S),w=this.wr[k],e=mp(M[b0+1],[-.27,0,0]);put(s,e,.052);put(e,w,.036);put(mp(X,[.030,0,-.010]),mp(X,[.150,0,-.012]),.036)}
    put(mp(M[3],add(H,[0,.02,.05])),mp(M[3],add(H,[0,.02,.20])),.112);put(mp(M[1],[0,.02,.75]),mp(M[1],[0,.02,.98]),.15); if(this.held==='hand'||this.held==='both')put(mp(M[52],[-.20,0,0]),mp(M[52],[.20,0,0]),.13);else put([0,0,-9],[0,0,-9],0); while(i<10)put([0,0,-9],[0,0,-9],0)}
  armIK(k){
    const side=k==='l'?1:-1,b0=k==='l'?24:5,M=this.M,J=this.J,a=this.arm[k],R=qm(a.q),L=.27,off=[.082,0,-.0185]; const S=mp(M[1],[J.shoulder[0]*side,J.shoulder[1],J.shoulder[2]]); let W=sub(a.T,[R[0]*off[0]+R[2]*off[2],R[3]*off[0]+R[5]*off[2],R[6]*off[0]+R[8]*off[2]]); let f=sub(W,S),D=len(f); if(D>2*L*.998){W=add(S,mul(f,2*L*.998/D));D=2*L*.998} D=Math.max(D,.13); f=nz(f);
    const pole=a.pole||[side*1,.42,-.62],an=Math.acos(cl(D/(2*L),-1,1)),p=perp(pole,f),E=add(add(S,mul(f,Math.cos(an)*L)),mul(p,Math.sin(an)*L)),u=nz(sub(S,E)),w=nz(sub(W,E)); let h=nz(cross(u,w)); if(side>0)h=mul(h,-1); const hb=[0,1,0],Eb=[-L,0,0];
    const put=(i,Fb,Ft,ob,ot)=>{const r=r3(Ft,tr(Fb));M[i]=new Float64Array([r[0],r[1],r[2],ot[0]-(r[0]*ob[0]+r[1]*ob[1]+r[2]*ob[2]),r[3],r[4],r[5],ot[1]-(r[3]*ob[0]+r[4]*ob[1]+r[5]*ob[2]),r[6],r[7],r[8],ot[2]-(r[6]*ob[0]+r[7]*ob[1]+r[8]*ob[2])])};
    put(b0,fr(J.ua,hb),fr(u,h),Eb,E); put(b0+1,fr([1,0,0],hb),fr(w,h),Eb,E); const X=M[b0+3]=new Float64Array([R[0],R[1],R[2],W[0],R[3],R[4],R[5],W[1],R[6],R[7],R[8],W[2]]); const y=[R[1],R[4],R[7]],hy=perp(y,w),ang=Math.atan2(dot(cross(h,hy),w),dot(h,hy)),rt=rotA(w,ang*.55),ht=[rt[0]*h[0]+rt[1]*h[1]+rt[2]*h[2],rt[3]*h[0]+rt[4]*h[1]+rt[5]*h[2],rt[6]*h[0]+rt[7]*h[1]+rt[8]*h[2]]; put(b0+2,fr([1,0,0],hb),fr(w,ht),[0,0,0],W);
    for(let j=0;j<5;j++){let P=X;for(let i=0;i<3;i++){const g=J.fingers[j*3+i],m=side>0?-1:1;P=mm(P,about([g.p[0],g.p[1]*m,g.p[2]],rotA(side>0?[-g.a[0],g.a[1],-g.a[2]]:g.a,a.c[j][i]*D2R)));M[b0+4+j*3+i]=P}}
    this.palm[k]=add(W,[R[0]*off[0]+R[2]*off[2],R[3]*off[0]+R[5]*off[2],R[6]*off[0]+R[8]*off[2]]); this.wr[k]=W; this[k+'N']=[R[2],R[5],R[8]]; this[k+'F']=[R[0],R[3],R[6]];
  }
  // a skinned point and its normal, world space
  pt(i){const P=this.P,b=this.b,w=this.w,p=[P[i*3],P[i*3+1],P[i*3+2]],o=[0,0,0];for(let a=0;a<4;a++){const k=w[i*4+a];if(!k)continue;const q=mp(this.M[b[i*4+a]],p);o[0]+=q[0]*k;o[1]+=q[1]*k;o[2]+=q[2]*k}return add(o,this.at)}
  nr(i){const P=this.N,b=this.b,w=this.w,p=[P[i*3],P[i*3+1],P[i*3+2]],o=[0,0,0];for(let a=0;a<4;a++){const k=w[i*4+a];if(!k)continue;const q=md(this.M[b[i*4+a]],p);o[0]+=q[0]*k;o[1]+=q[1]*k;o[2]+=q[2]*k}return nz(o)}
  // the nearest piece of him to a point in the world. all: also what he holds in his hand
  near(p,max=.5,all=0){
    const q=sub(p,this.at),P=this.P; let best=max*max,bi=-1; for(let k=0;k<this.nb;k++){const o=this.own[k];if(!o||(this.bed?k===52&&this.held!=='bed':k>=B0)&&!(all&&k===this.B.held))continue;const l=mi(this.M[k],q),dx=l[0]-o.c[0],dy=l[1]-o.c[1],dz=l[2]-o.c[2],d=Math.hypot(dx,dy,dz)-o.r;if(d>0&&d*d>best)continue;const L=o.l;for(let n=0;n<L.length;n++){const i=L[n]*3,x=P[i]-l[0],y=P[i+1]-l[1],z=P[i+2]-l[2],e=x*x+y*y+z*z;if(e<best){best=e;bi=L[n]}}}
    if(bi<0)return null; let r=null; for(let j=this.ac[bi];j<this.ac[bi+1];j++){const t=this.adj[j]*3,A=this.pt(this.ix[t]),B_=this.pt(this.ix[t+1]),C=this.pt(this.ix[t+2]),c=closest(p,A,B_,C),d=len(sub(p,c.p));if(!r||d<r.d)r={d,p:c.p,t,u:c.u,v:c.v}} if(!r)return null; const i=this.ix[r.t+(r.u>.5?1:r.v>.5?2:0)]; r.kind=this.K[bi];r.space=this.S[bi];r.i=bi; r.n=this.attN(r); if(dot(r.n,sub(p,r.p))<0)r.d=-r.d; return r}
  attP(r){const A=this.pt(this.ix[r.t]),B_=this.pt(this.ix[r.t+1]),C=this.pt(this.ix[r.t+2]);return add(add(mul(A,1-r.u-r.v),mul(B_,r.u)),mul(C,r.v))}
  attN(r){const A=this.nr(this.ix[r.t]),B_=this.nr(this.ix[r.t+1]),C=this.nr(this.ix[r.t+2]);return nz(add(add(mul(A,1-r.u-r.v),mul(B_,r.u)),mul(C,r.v)))}
  // the same point on the model at rest: marks on the skin are kept there
  rest(r){const P=this.P,g=i=>{const k=this.ix[r.t+i]*3;return[P[k],P[k+1],P[k+2]]},o=add(add(mul(g(0),1-r.u-r.v),mul(g(1),r.u)),mul(g(2),r.v));return[o[0]+r.space*10,o[1],o[2]]}
  // a world direction, turned into the resting model at that point
  restDir(r,d){const i=this.ix[r.t],b=this.b,w=this.w;let m=0;for(let a=1;a<4;a++)if(w[i*4+a]>w[i*4+m])m=a;return nz(mid(this.M[b[i*4+m]],d))}
  spot(rest,space){let best=1e9,bi=0;const P=this.P;for(let i=0;i<this.nv;i++){if(this.S[i]!==space||this.K[i]>1)continue;const e=(P[i*3]-rest[0])**2+(P[i*3+1]-rest[1])**2+(P[i*3+2]-rest[2])**2;if(e<best){best=e;bi=i}}return {t:this.adj[this.ac[bi]]*3,u:this.ix[this.adj[this.ac[bi]]*3+1]===bi?1:0,v:this.ix[this.adj[this.ac[bi]]*3+2]===bi?1:0,space,i:bi}}
}
const B0=52;
function closest(p,a,b,c){const ab=sub(b,a),ac=sub(c,a),ap=sub(p,a),d1=dot(ab,ap),d2=dot(ac,ap);if(d1<=0&&d2<=0)return{p:a,u:0,v:0};const bp=sub(p,b),d3=dot(ab,bp),d4=dot(ac,bp);if(d3>=0&&d4<=d3)return{p:b,u:1,v:0};const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0){const u=d1/(d1-d3);return{p:add(a,ab,u),u,v:0}}const cp=sub(p,c),d5=dot(ab,cp),d6=dot(ac,cp);if(d6>=0&&d5<=d6)return{p:c,u:0,v:1};const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0){const v=d2/(d2-d6);return{p:add(a,ac,v),u:0,v}}const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const w=(d4-d3)/((d4-d3)+(d5-d6));return{p:add(b,sub(c,b),w),u:1-w,v:w}}const n=1/(va+vb+vc),u=vb*n,v=vc*n;return{p:add(add(a,ab,u),ac,v),u,v}}
export {slerp,qm,q3,mixP,perp,mm,about,I,r3};
