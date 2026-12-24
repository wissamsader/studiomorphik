// the human: one mesh, 54 bones, 11,526 hairs. he faces -Y, X is his left
import {bin,maybe} from './small.js'; import * as T from '../lib/three.module.min.js'; import {Light,only} from './lod.js';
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
// how far each finger bends: three joints, and how far it goes sideways (plus = towards the thumb). pen, grip and pole come out of blender/grip.py: there the skin really touches the pen, the paper and the stick
export const POSE={flat:[[4,8,6,2],[2,6,4,2],[1,7,4,0],[2,8,5,-2],[4,10,6,-5]],slap:[[-6,2,-4,14],[-8,6,3,6],[-9,6,3,1],[-9,7,4,-5],[-7,9,5,-13]],rest:[[8,10,14,0],[14,30,13,4],[15,34,15,1],[17,35,16,-3],[20,32,15,-8]],air:[[10,14,18,0],[24,28,14,2],[30,34,16,0],[34,38,18,-2],[34,36,18,-6]],pen:[[27.6,17.7,35,-5.2],[44.9,64.4,1.6,10],[62.5,56.5,25.5,-1.6],[57.4,57.7,27.7,.1],[58.1,52,26,-4]],grip:[[30.7,25,37.4,3.3],[43.7,53,32.3,0],[64.4,52.3,35.3,0],[68.2,44.8,35.7,0],[63,24.2,28.9,0]],pole:[[8.7,17.9,43.9,-6],[56.5,91.2,34.2,0],[87.4,83.7,50.4,0],[93.7,74.5,54.3,0],[86.1,52.8,45,0]],fist:[[42,34,30,0],[72,88,52,0],[78,90,54,0],[80,90,54,0],[82,88,50,0]],claw:[[4,18,26,10],[16,44,32,6],[14,48,34,1],[16,48,34,-5],[20,46,32,-12]],point:[[32,26,34,0],[4,8,5,0],[70,84,46,0],[76,88,50,0],[78,84,46,0]],pinch:[[24,16,20,0],[44,46,14,2],[34,38,20,0],[28,34,18,-3],[24,30,16,-8]]};
const mixP=(a,b,t)=>a.map((f,i)=>[0,1,2,3].map(j=>{const x=f[j]||0;return x+((b[i][j]||0)-x)*t}));
// ------------------------------------------------------------------ shaders
const SKIN=/*glsl*/`
uniform float uPuff,uSm,uJw; uniform vec3 uH;
uniform vec3 uMc;
vec3 face(vec3 p){ vec3 h=p-uH; if(h.z<-.04||h.z>.20||h.y>.03)return vec3(0.); vec3 a=vec3(abs(h.x),h.yz),c=a-vec3(.058,-.064,.062); float s=sign(h.x),k=exp(-dot(c,c)/.00125)*uPuff; vec3 o=vec3(.80*s,-.42,.10)*.0175*k; c=a-uMc; k=exp(-dot(c,c)/.00026)*uSm; o+=vec3(.0055*s,.0025,.0105)*k; c=a-uMc; k=exp(-dot(c,c)/.00042)*uJw; o+=vec3(-.0036*clamp(h.x/.014,-1.,1.),-.0010,.0010)*k; c=a-vec3(.050,-.080,.088); k=exp(-dot(c,c)/.0006)*max(uSm,0.); o+=vec3(.0030*s,-.0035,.0055)*k; return o; }
uniform vec2 uFx; // how far the right and the left elbow are closed. closed, it gets narrower, the cloth is tight and the bone shows
void elbow(inout vec3 p,inout vec3 n,float s){ float f=s<1.5?uFx.x:uFx.y; vec3 q=p-vec3(-.27,0.,0.); float d=dot(q,q); if(f<=0.||d>.045)return; const vec3 B=vec3(-.64279,0.,-.76604),M=vec3(.76604,0.,-.64279); float e=dot(q,B),m=dot(q,M),k=1.-.20*f*exp(-d/.0072),a=.0120*f*exp(-m*m/.00085-q.y*q.y/.00050)*smoothstep(.015,.045,e);
  p.y*=k; p+=B*a; n.y/=k; n=normalize(n+a*(M*(2.*m/.00085)+vec3(0.,2.*q.y/.00050,0.))*dot(n,B)); }
uniform highp sampler2D uB; // his bones, three texels each: a table has no limit, uniforms do (a phone may offer only 256)
vec4 bn(int i){return texelFetch(uB,ivec2(i,0),0);} vec3 bp(float i,vec4 p){int b=int(i+.5)*3;return vec3(dot(bn(b),p),dot(bn(b+1),p),dot(bn(b+2),p));}
`;
// the arm turns around the middle of its joints: a bent finger or a twisted wrist stays as thick as it is
const ARMV=/*glsl*/`
const vec3 JT[15]=vec3[15](JTS);
vec3 jt(float b,float s){ int i=int(b+.5)-(s<1.5?9:28); return i<0||i>14?vec3(0.):JT[i]*vec3(1.,s<1.5?1.:-1.,1.); }
bool armSkin(inout vec3 p,vec3 n,float s,vec4 b,vec4 W,out vec3 w,out vec3 u){ float ua=s<1.5?5.:24.;
#ifdef SHB
  bool sh=b.x>SHB;
#else
  const bool sh=false;
#endif
  if(!sh&&(abs(b.x-ua)<.5&&W.x>0.||abs(b.w-ua)<.5&&W.w>0.))return false; bool fi=!sh&&b.y>ua+3.5&&W.y>0.; const vec3 UX=vec3(-.17364818,0.,.98480775); vec3 c=sh?vec3(-.27,0.,0.)+UX*clamp(dot(p+vec3(.27,0.,0.),UX),0.,.27):vec3(clamp(p.x,-.27,0.),0.,0.);
  if(fi){ float k1=W.y*W.x+1e-4,k2=W.z*(W.x+W.y),k3=W.w*(W.x+W.y+W.z); c=(jt(b.y,s)*k1+(W.z>0.?jt(b.z,s)*k2:vec3(0.))+(W.w>0.?jt(b.w,s)*k3:vec3(0.)))/(k1+k2+k3); }
  vec4 r0=vec4(0.),r1=r0,r2=r0; for(int i=0;i<4;i++){ float k=W[i]; if(k<=0.)continue; int q=int(b[i]+.5)*3; r0+=bn(q)*k; r1+=bn(q+1)*k; r2+=bn(q+2)*k; }
  vec3 x=vec3(r0.x,r1.x,r2.x),z=vec3(r0.z,r1.z,r2.z); if(fi)p+=n*max(0.,1.-dot(x,x))*mix(-.0010,.0036,smoothstep(-.2,.7,n.z)); x=normalize(x); z=normalize(z-x*dot(x,z)); vec3 y=cross(z,x),d=p-c; vec4 c1=vec4(c,1.);
  w=vec3(dot(r0,c1),dot(r1,c1),dot(r2,c1))+x*d.x+y*d.y+z*d.z; u=x*n.x+y*n.y+z*n.z; return true; }
`;
const vsM=/*glsl*/`precision highp float; precision highp int;
in vec3 position,aN; in vec2 aK,aT; in vec4 aC,aB,aW; uniform mat4 viewMatrix,projectionMatrix; ${SKIN}${ARMV}
uniform vec4 uBi[24],uHi; uniform int uBiN; uniform float uHt,uBre;
#ifdef ROOM
uniform float uTime; uniform vec4 uPil; uniform vec2 uQu,uPb; // pillow: x how full (0 normal, <0 flat), y shaking. uQu: how far the quilt has slid into his lap, how deep his head lies in the pillow
void two(inout vec3 p,inout vec3 n,float t){ if(t<=0.)return; vec4 b=floor(aB*255.+.5),w=floor(aW*255.+.5); vec3 q=vec3(b.x+b.y*256.,b.z+b.w*256.,w.x+w.y*256.); q-=step(vec3(32767.5),q)*65536.; q*=SCL/32767.; vec2 e=w.zw/127.5-1.; vec3 m=vec3(e,1.-abs(e.x)-abs(e.y)); if(m.z<0.)m.xy=(1.-abs(m.yx))*vec2(m.x<0.?-1.:1.,m.y<0.?-1.:1.); p=mix(p,q,t); n=normalize(mix(n,normalize(m),t)); }
#endif
out vec3 vP,vN,vR,vA,vO; out vec4 vC; out vec2 vT; flat out int vK,vS;
#ifndef DEPTH
${probe}
#endif
// his chest fills: one push for everything that lies on it, so a shirt stays under its jacket
vec3 breath(vec3 p,float k){ if(k<3.5||k>12.5&&k<13.5)return vec3(0.); vec2 o=p.xy-vec2(0.,.05); float d=length(o); return vec3(o*vec2(.7,1.)/.135*uBre*.0048*smoothstep(.62,.93,p.z)*smoothstep(1.115,1.0,p.z)*smoothstep(.32,.25,d),0.); }
void main(){ float kd=aK.x*255.,sp=aT.y*255.; vec3 p=position*SCL,n=aN; vec3 r=p+vec3(sp*10.,0.,0.); vK=int(kd+.5); vS=int(sp+.5);
#ifdef ROOM
  if(sp<.5){ if(kd<2.5)p+=face(p); if((kd>9.5&&kd<10.5||kd>23.5&&kd<24.5)&&p.z>uH.z){float s=smoothstep(0.,.35,uJw)*smoothstep(.0120,.0200,abs(p.x-uH.x));p.y+=.0060*s;if(p.z-uH.z<uMc.z)p.z-=.0035*s;} if(kd>15.5&&kd<16.5||kd>9.5&&kd<10.5||kd>18.5&&kd<19.5)p+=breath(p,kd)*1.25; if(kd>16.5&&kd<17.5){ two(p,n,uQu.x); vec2 d=(p.xy-vec2(0.,.11))*vec2(1.,.8); p.z+=uBre*.013*(1.-uQu.x)*exp(-dot(d,d)/.040);} }
  else if(sp>2.5){ two(p,n,uQu.y); float f=uPil.x; p.z*=f<0.?1.+f*.90:1.+f*.85; p.xy*=1.-.07*max(f,0.); p.z+=max(f,0.)*.010*sin(p.x*31.+uTime*50.)*sin(p.y*37.+uTime*43.)*uPil.y; if(f<0.)p.z+=-f*.020*sin(p.x*17.+p.y*9.)+f*(.10*p.y*p.y); float s=max(0.,p.x+.30); p.zy+=uPb*s*s; p.x-=.667*dot(uPb,uPb)*s*s*s; n=normalize(n-vec3(2.*s*dot(uPb,n.zy),0.,0.)); } // in his fist it is soft and comes after the hand
#else
  if(sp<.5){ if(kd<2.5)p+=face(p); if((kd>9.5&&kd<10.5||kd>23.5&&kd<24.5)&&p.z>uH.z){float s=smoothstep(0.,.35,uJw)*smoothstep(.0120,.0200,abs(p.x-uH.x));p.y+=.0060*s;if(p.z-uH.z<uMc.z)p.z-=.0035*s;} p+=breath(p,kd); }
#endif
  if(kd<1.5){ for(int i=0;i<24;i++){if(i>=uBiN)break;float d=distance(r,uBi[i].xyz);p+=n*uBi[i].w*.0026*exp(-d*d/.0000420);} }
  { float d=distance(r,uHi.xyz),t=uHt; if(t>0.&&t<1.6&&d<.4){ float A=uHi.w; p-=n*A*.0125*exp(-d*d/.0026)*exp(-t*10.); p+=n*A*.0085*sin(d*135.-t*46.)*exp(-d*9.5)*exp(-t*4.2)*(1.-exp(-t*26.))*(kd<1.5?1.:.5); } }
  if(sp>.5&&sp<2.5)elbow(p,n,sp);
  vec3 w,u;
#ifdef ROOM
  if(sp>2.5||sp<.5&&kd>16.5&&kd<17.5){ float b=sp>2.5?52.:0.; w=bp(b,vec4(p,1.)); u=bp(b,vec4(n,0.)); } else
#endif
  if(!(sp>.5&&sp<2.5&&armSkin(p,n,sp,aB*255.,aW,w,u))){ vec4 q=vec4(p,1.),m=vec4(n,0.); w=bp(aB.x*255.,q)*aW.x;u=bp(aB.x*255.,m)*aW.x; if(aW.y>0.){w+=bp(aB.y*255.,q)*aW.y;u+=bp(aB.y*255.,m)*aW.y;} if(aW.z>0.){w+=bp(aB.z*255.,q)*aW.z;u+=bp(aB.z*255.,m)*aW.z;} if(aW.w>0.){w+=bp(aB.w*255.,q)*aW.w;u+=bp(aB.w*255.,m)*aW.w;} }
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
vec3 near2(vec3 p,vec3 n,float wr){ if(uLc.x<.0004)return vec3(0.); vec3 d=uLa-p; float r=dot(d,d)+.010; d/=sqrt(r); r+=.30*exp(-r*1.2); return uLc*shadeG(-d)*max((dot(n,d)+wr)/(1.+wr),0.)/r*rods(p); }
// the shine of the lamp: a shade is a big light, so its shine is wide and soft
vec3 near2s(vec3 p,vec3 n,vec3 v,float e,float f0){ if(uLc.x<.0004)return vec3(0.); vec3 d=uLa-p; float r=dot(d,d)+.010; d/=sqrt(r); r+=.30*exp(-r*1.2); float nl=dot(n,d); if(nl<=0.)return vec3(0.); vec3 h=normalize(v+d); float q=e/(1.+e*.020); return uLc*shadeG(-d)*rods(p)/r*nl*pow(max(dot(n,h),0.),q)*(q+8.)*.040*(f0+(1.-f0)*pow(max(1.-dot(v,h),0.),5.)); }
#else
uniform vec3 uBn,uBc,uLa,uLc; // light thrown back by the paper, and the desk lamp under its shade
vec3 near2(vec3 p,vec3 n,float wr){ vec3 d=uBn-p; float r=dot(d,d)+.02; d/=sqrt(r); vec3 o=uBc*max(-d.z,0.)*max((dot(n,d)+wr)/(1.+wr),0.)/r; d=uLa-p; r=dot(d,d)+.004; d/=sqrt(r); return o+uLc*smoothstep(-.05,.75,d.z)*max((dot(n,d)+wr)/(1.+wr),0.)/r; }
vec3 near2s(vec3 p,vec3 n,vec3 v,float e,float f0){ if(uLc.x<.0004)return vec3(0.); vec3 d=uLa-p; float r=dot(d,d)+.004; d/=sqrt(r); float nl=dot(n,d); if(nl<=0.)return vec3(0.); vec3 h=normalize(v+d); float q=e/(1.+e*.012); return uLc*smoothstep(-.05,.75,d.z)/r*nl*pow(max(dot(n,h),0.),q)*(q+8.)*.040*(f0+(1.-f0)*pow(max(1.-dot(v,h),0.),5.)); }
#endif
`;
const fsM=/*glsl*/`precision highp float; precision highp int; precision highp sampler2D;
in vec3 vP,vN,vR,vA,vO; in vec4 vC; in vec2 vT; flat in int vK,vS; out vec4 o; uniform vec3 cameraPosition; uniform float uClip,uRed,uSweat,uPup,uTime,uCut; uniform vec3 uSkm; uniform vec3 uIr[2],uPj[2]; uniform sampler2D uSk,uVn,uGr,uCov,uHd,uCl,uPo,uFc;
#ifdef ROOM
uniform sampler2D uWa; uniform vec2 uQu; int kin(){return vK;} int kR;
#define vK kR
#endif
uniform vec4 uBi[24],uHp[4],uSpl,uOc[2]; uniform int uBiN; uniform vec3 uHx[4],uHy[4],uH,uEc[2],uGz[2];
${light}${envG}${lampG}${probe}
// a slope on the skin at rest, turned into the same slope on the skin as it lies now
vec3 slope(vec3 g,vec3 n){ vec3 a=dFdx(vP),b=dFdy(vP),r1=cross(b,n),r2=cross(n,a); float d=dot(a,r1); return (dot(g,dFdx(vR))*r1+dot(g,dFdy(vR))*r2)*sign(d)/max(abs(d),1e-14); }
#ifdef V2
uniform vec4 uSb; uniform float uSl; // stubble: colour and how much; the height of his mouth
#define LIZ uLi.z
#ifdef ROOM
#define MOU .16
#else
#define MOU 1.
#endif
uniform float uRe; uniform vec3 uLp[25],uLq; uniform vec4 uLi; // his lips from left to right: upper edge, lower edge, the line between. uLi: half width, strength, how far the mouth is open
uniform vec4 uHm[3],uEz,uLr; uniform vec3 uEy[17]; uniform mat3 uEr[2]; // the head put back to rest; eye: place and half width; lids: how far they have turned; the eye put back to rest
vec3 lipAt(float x){ float u=clamp(x/uLi.x*.5+.5,0.,.9999)*24.; int i=int(u); return mix(uLp[i],uLp[i+1],fract(u)); }
// how much light gets into the open mouth
float mouthIn(vec3 h){ return mix(.05,.92,uLi.z)*exp(-max(0.,h.y+.0925)/.0250); }
vec3 inHead(vec3 p){ vec4 w=vec4(p,1.); return vec3(dot(uHm[0],w),dot(uHm[1],w),dot(uHm[2],w))-uH; }
#ifdef SOFT
float manSoft(vec3 p,float lo,float hi){ vec4 c=uNsM*vec4(p,1.); vec3 q=c.xyz*.5+.5; if(any(lessThan(q.xy,vec2(.004)))||any(greaterThan(q.xy,vec2(.996)))||q.z>1.)return mozShade(p); vec2 h=q.xy*vec2(textureSize(uNsT,0))-.5,f=fract(h); ivec2 b=ivec2(floor(h)); float s=0.,rg=2./length(vec3(uNsM[0].z,uNsM[1].z,uNsM[2].z)); for(int y=-2;y<=3;y++)for(int x=-2;x<=3;x++){float w=(x<-1?1.-f.x:x>2?f.x:1.)*(y<-1?1.-f.y:y>2?f.y:1.); s+=w*(1.-smoothstep(lo,hi,(q.z-texelFetch(uNsT,b+ivec2(x,y),0).r)*rg));} return s/25.*mozShade(p);}
#else
float manSoft(vec3 p,float lo,float hi){ vec4 c=uNsM*vec4(p,1.); vec3 q=c.xyz*.5+.5; if(any(lessThan(q.xy,vec2(.004)))||any(greaterThan(q.xy,vec2(.996)))||q.z>1.)return mozShade(p); vec2 h=q.xy*vec2(textureSize(uNsT,0))-.5,f=fract(h); ivec2 b=ivec2(floor(h)); float s=0.,rg=2./length(vec3(uNsM[0].z,uNsM[1].z,uNsM[2].z)); for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){float w=(x<0?1.-f.x:x>1?f.x:1.)*(y<0?1.-f.y:y>1?f.y:1.); s+=w*(1.-smoothstep(lo,hi,(q.z-texelFetch(uNsT,b+ivec2(x,y),0).r)*rg));} return s/9.*mozShade(p);}
#endif
#endif
#ifndef V2
#define LIZ 0.
#define MOU 1.
#endif
#ifdef V2
#define SKG 2.2
// skin shines twice: a wide soft sheen that the pores break up, and a little of a sharper one on top
float skinS(vec3 g,vec3 n,vec3 h,float r){ float e=mix(26.,9.,clamp((r-.25)*2.2,0.,1.)),q=mix(150.,46.,clamp((r-.25)*2.2,0.,1.)),a=max(dot(normalize(mix(g,n,.85)),h),0.),b=max(dot(normalize(mix(g,n,.55)),h),0.); return (.82*pow(a,e)*(e+8.)+.18*pow(b,q)*(q+8.))*.040; }
#else
#define SKG 1.7
#endif
float cap2(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a,q=p-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float handS(vec2 p){ vec2 q=abs(p-vec2(-.030,0.))-vec2(.036,.032); float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.012; d=min(d,cap2(p,vec2(.018,.0345),vec2(.096,.0415),.0100)); d=min(d,cap2(p,vec2(.022,.011),vec2(.110,.0127),.0104)); d=min(d,cap2(p,vec2(.018,-.0125),vec2(.101,-.0184),.0099)); d=min(d,cap2(p,vec2(.008,-.034),vec2(.072,-.0450),.0088)); return min(d,cap2(p,vec2(-.052,.036),vec2(.024,.092),.0125)); }
void main(){
#ifdef ROOM
  kR=kin(); vec2 qg=vC.gb*255.; bool fold=vS==0&&kR==17; if(fold&&qg.y>QBD+.35)kR=18; if(kR==37)kR=18; // the quilt: which column and row of its grid
#endif
  if(uClip>.5&&vP.z<0.)discard; vec3 N=normalize(vN);
#ifdef ROOM
  if(!fold) // the quilt knows its upper side, also where it lies upside down
#endif
  if(gl_FrontFacing==(uClip>.5))N=-N;
  vec3 V=normalize(cameraPosition-vP),Ng=N; float dist=length(cameraPosition-vP),fwA=fwidth(vC.a),fa=1.,gr=0.; vec2 dA=vec2(dFdx(vC.a),dFdy(vC.a)); vec3 pX=dFdx(vP),pY=dFdy(vP); vec3 c=vC.rgb*vC.rgb;
#ifdef ROOM
  if(fold&&kR==18){ float q=qg.y-QBD,w=fwidth(q)+.02; c=vec3(.66,.645,.60)*(.72+.28*smoothstep(.35,1.1,q)); c=mix(c,uPj[0]*.9+.05,(smoothstep(.16+w,.16,abs(q-2.6))+.7*smoothstep(.07+w,.07,abs(q-3.25)))*.8/(1.+w*3.)); } // the turned down sheet has a woven border
#endif
 float ao=vT.x,thin=vT.y,rough=.6,f0=.04,spk=1.,wr=0.,lod=4.5; vec3 em=vec3(0.),R=reflect(-V,N); bool ins=false; float wet=0.,dk_=1.;
#ifdef V2
  { vec3 h=vR-uH; ins=(vK==0||vK==1)&&vS==0&&gl_FrontFacing==(uClip>.5)&&h.y<.02&&abs(h.x)<.085&&abs(h.z-uSl)<.05; } // the cheek seen from inside is not skin
#endif
  bool skin=!ins&&(vK==0||vK==1||vK==14);
#ifdef ROOM
  if(vS==3)ao=mix(thin,ao,uQu.y); else if(fold||kin()==37)ao=mix(ao,thin,uQu.x);
#endif
  if(vS<1){ for(int i=0;i<2;i++){vec3 d=uOc[i].xyz-vP;float r=uOc[i].w,q=dot(d,d);ao*=1.-.85*clamp(r*r/max(q,r*r*.5),0.,1.)*clamp(dot(N,d)/sqrt(q)+.35,0.,1.);} }
  if(skin){
    c*=uSkm; if(vK==1)c*=uSkm; f0=.030; rough=vK==1?.34:.46; wr=.30; 
#ifdef V2
    float px=length(fwidth(vR)),nf=smoothstep(.0016,.0004,px);
#else
    float nf=smoothstep(.42,.10,dist);
#endif
    vec3 w=abs(vO); w=w*w*w; w/=w.x+w.y+w.z; float cav=0.;
#ifdef V2
    // a face is not a hand: its own pores, and his own wrinkles
    vec3 hv=vR-uH; bool hdk=vS==0&&vK!=14&&hv.z>-.078; float qs=hdk?45.45:41.,ph=atan(hv.x,.020-hv.y),ps=.62,frk=0.; vec3 q=vR*qs,qx=dFdx(vR)*qs,qy=dFdy(vR)*qs,tx,ty,tz; vec2 fu=vec2(ph*.5,(hv.z-.110)/.190); fu=fu*1.8/(1.+.8*abs(fu)); vec2 fx=dFdx(fu)*.5,fy=dFdy(fu)*.5;
    if(hdk){ tx=textureGrad(uPo,q.yz,qx.yz,qy.yz).rgb; ty=textureGrad(uPo,q.xz,qx.xz,qy.xz).rgb; tz=textureGrad(uPo,q.xy,qx.xy,qy.xy).rgb; nf=smoothstep(.0012,.00020,px); vec3 e=vR-uEc[vR.x>0.?0:1],n=hv-vec3(0.,-.112,.076); ps=(.42+.62*exp(-dot(n,n)/.0011)+.18*smoothstep(.150,.175,hv.z))*(1.-.62*exp(-dot(e*vec3(.8,.5,1.),e*vec3(.8,.5,1.))/.00042)); if(vK==1)ps*=.30; }
    else { tx=textureGrad(uSk,q.yz,qx.yz,qy.yz).rgb; ty=textureGrad(uSk,q.xz,qx.xz,qy.xz).rgb; tz=textureGrad(uSk,q.xy,qx.xy,qy.xy).rgb; }
    vec3 t3=tx*w.x+ty*w.y+tz*w.z;
#else
    float ps=.62; vec3 q=vR*41.; vec3 tx=texture(uSk,q.yz).rgb,ty=texture(uSk,q.xz).rgb,tz=texture(uSk,q.xy).rgb; vec3 t3=tx*w.x+ty*w.y+tz*w.z;
#endif
    if(nf>0.&&vK!=14){ vec3 g=(vec3(0.,tx.rg-.5)*w.x+vec3(ty.r-.5,0.,ty.g-.5)*w.y+vec3(tz.rg-.5,0.)*w.z)*2.; g=slope(g,Ng); float gl=length(g); g*=min(1.,1.6/max(gl,1e-5)); N=normalize(N-g*ps*nf); }
#ifdef V2
    if(hdk&&max(abs(fu.x),abs(fu.y))<.985){ vec3 f=textureGrad(uFc,.5+.5*fu,fx,fy).rgb; vec2 e=f.rg*2.-1.; e*=abs(e)*1.2; vec3 g=slope(vec3(e.x*cos(ph),e.x*sin(ph),e.y),Ng); float gl=length(g); g*=min(1.,1.5/max(gl,1e-5)); N=normalize(N-g); cav=clamp((.5-f.b)*2.-.03,0.,1.)*.62; frk=clamp((f.b-.5)*2.-.03,0.,1.); }
#endif
    if((vS==1||vS==2)&&vK==0){ float sd=vS==1?1.:-1.; vec2 hq=vec2(vR.x-10.*float(vS),vR.y*sd); if(hq.x>-.080){ vec2 uv=vec2((hq.x+.085)/.300,(hq.y+.0775)/.1875); vec3 a=texture(uHd,vec2(uv.x,1.-.5*uv.y)).rgb,b=texture(uHd,vec2(uv.x,.5-.5*uv.y)).rgb; vec3 h=mix(b,a,smoothstep(-.10,.10,vO.z)); float k=smoothstep(.05,.40,abs(vO.z))*smoothstep(-.080,-.066,hq.x); vec3 g=slope(vec3((h.rg-.5)*2.*vec2(1.,sd),0.),Ng)*k; float gl=length(g); g*=min(1.,1.4/max(gl,1e-5)); N=normalize(N-g*1.15); cav=clamp((.5-h.b)*2.2,0.,1.)*k; } }
#ifdef V2
    c*=mix(1.,.73+.44*t3.b,.45+.55*nf);
#else
    c*=mix(1.,.62+.62*t3.b,.45+.55*nf);
#endif
    vec3 b3=vec3(texture(uVn,vR.yz*6.).g*w.x+texture(uVn,vR.xz*6.).g*w.y+texture(uVn,vR.xy*6.).g*w.z); c*=mix(vec3(1.),vec3(1.10,.88,.86),(b3.x-.5)*1.3);
    float hd=vS==0&&vR.z>1.12?1.:0.; 
#ifdef V2
    { vec3 q1=vR*8.5; vec2 m1=vec2(texture(uCl,q1.yz*.6).b,texture(uGr,q1.yz).g)*w.x+vec2(texture(uCl,q1.xz*.6).b,texture(uGr,q1.xz).g)*w.y+vec2(texture(uCl,q1.xy*.6).b,texture(uGr,q1.xy).g)*w.z; c*=mix(vec3(1.05,.95,.93),vec3(.95,1.02,1.03),smoothstep(.35,.75,m1.y))*(.90+.20*m1.x); rough=clamp(rough+.10-.22*t3.b*nf,.30,.70);
      vec3 h=vR-uH; float hx=abs(h.x); if(vS==0&&vK==0&&uSb.w>0.){ float be=smoothstep(uSl+.028,uSl+.008,h.z-.42*max(0.,hx-.030))*smoothstep(-.050,-.022,h.z)*smoothstep(.040,.005,h.y)*(1.-.75*exp(-dot(h-vec3(0.,-.115,uSl+.024),h-vec3(0.,-.115,uSl+.024))/.00020)); float d1=texture(uSk,q.yz*3.3).b*w.x+texture(uSk,q.xz*3.3).b*w.y+texture(uSk,q.xy*3.3).b*w.z; c=mix(c,c*uSb.rgb,be*uSb.w*(.55+.75*nf*smoothstep(.52,.28,d1))); }
      if(vS==0&&h.y<-.055&&abs(h.x)<uLi.x+.006&&abs(h.z-uSl)<.030){ vec3 g=lipAt(h.x); float cr=smoothstep(uLi.x+.0006,uLi.x-.0040,abs(h.x)),w0=(m1.x-.5)*.0010+(t3.b-.5)*.0007,z=h.z+w0,b=clamp(px*.6,.00045,.0030),m=smoothstep(-b,b,g.x-z)*smoothstep(-b,b,z-g.y)*cr,up=smoothstep(-.0004,.0004,h.z-g.z),sd=abs(h.z-g.z);
        float li=texture(uGr,vec2(h.x*34.,h.z*3.)).b,mid=exp(-h.x*h.x/.00012)*(1.-up); vec3 lc=uLq*mix(1.,.80,up)*(1.+.22*mid)*(.86+.26*li)*(.90+.20*b3.x); lc=mix(lc,vec3(.50,.13,.105)*(.6+.8*max(uLq.r,.25)),.30*exp(-sd/.0022)); c=mix(c,lc,m*uLi.y); c*=1.+.10*exp(-pow((z-g.x-.0011)/.0009,2.))*cr; rough=mix(rough,mix(.36,.20,exp(-sd/.0020)*uLi.z),m); f0=mix(f0,.036,m);
        float sh=exp(-pow(sd/.00085,2.))*smoothstep(uLi.x+.0012,uLi.x-.0030,abs(h.x))*(1.-uLi.z); c*=1.-.62*sh; float near=smoothstep(.0095,.0040,sd)*cr; cav*=1.-near; ao=mix(ao,max(ao,mix(mix(.42,.80,smoothstep(.0003,.0030,sd)),mix(.90,.70,up),uLi.z)),near); ao*=1.-.45*sh; float ro=mix(.78,1.,uLi.z)*exp(-sd*sd/.0000130)*smoothstep(uLi.x+.0040,uLi.x-.0020,abs(h.x)); Ng=normalize(Ng-uHm[1].xyz*1.35*ro); N=normalize(N-uHm[1].xyz*1.35*ro); } }
    if(vS==0&&hv.y<-.050&&abs(hv.z-uEz.z)<.014){ float tt=(abs(hv.x)-uEz.x)/uEz.w; if(abs(tt)<1.08){ // the wet edge of the lids: thin and pink, light goes right through it
      float u=clamp(tt*.5+.5,0.,.9999)*16.; int i=int(u); vec3 ey=mix(uEy[i],uEy[i+1],fract(u)); bool lo=hv.z<(ey.x+ey.y)*.5; float g=lo?hv.z-ey.y:ey.x-hv.z,m=smoothstep(-.0011,-.0004,g)*smoothstep(.10,.55,lo?vO.z:-vO.z);
      c=mix(c,c*1.22+vec3(.075,.022,.017),m); ao=mix(ao,max(ao,lo?.66:.42),m); cav*=1.-m; N=normalize(N+V*1.6*m); Ng=normalize(Ng+V*1.6*m); rough=mix(rough,.17,m); f0=mix(f0,.042,m); } }
    float kd=mix(.40,1.,smoothstep(.05,.30,dot(c,vec3(.3,.6,.1)))); // blood shows less through dark skin
    c*=mix(vec3(1.),vec3(.64,.43,.30),frk*.80);
    if(cav>0.){ c*=mix(vec3(1.),mix(vec3(.40,.34,.33),vec3(.66,.40,.36),kd),cav*.85); ao*=1.-.35*cav; }
    if(uRed*hd>.01){ vec3 h=vR-uH,a=vec3(abs(h.x),h.yz),e=a-vec3(.050,-.082,.048),f=h-vec3(0.,-.120,.074),i=a-vec3(.080,.012,.085),j=h-vec3(0.,-.085,.150); float fm=clamp(exp(-dot(e,e)/.0011)+exp(-dot(f,f)/.0005)+exp(-dot(i,i)/.0010)+.6*exp(-dot(j,j)/.0018),0.,1.); c=mix(c,(c*vec3(1.16,.55,.50)+vec3(.020,.001,.001))*(.82+.36*b3.x),uRed*kd*(.42+.53*fm)); }
#else
    c=mix(c,vec3(.66,.115,.075)*(.75+.5*b3.x),uRed*hd*.62);
#endif

#ifdef V2
    float bare=vS==0?1.-.9*vC.a:1.;
#else
    float bare=1.;
#endif
    if(uBiN>0&&bare>.12){ vec3 bg=vec3(0.),rc=c*vec3(1.32,.40,.36)+vec3(.050,.003,.002); float k1=0.,k2=0.; for(int i=0;i<24;i++){ if(i>=uBiN)break; vec3 e=vR-uBi[i].xyz; float d2=dot(e,e); if(d2<.0009){ float A=uBi[i].w,hh=exp(-d2/.0000360); bg-=e*(A*.0034*hh/.0000180); k1=max(k1,A*exp(-d2/.0000900)); k2=max(k2,min(1.,A*4.)*exp(-d2/.0000028)); } }
      if(k1>.004){ vec3 nr=normalize(vO),ax=cross(nr,Ng); float cc=dot(nr,Ng); vec3 g2=bg*cc+cross(ax,bg)+ax*dot(ax,bg)/(1.+max(cc,-.98)); N=normalize(N-(g2-Ng*dot(g2,Ng))); c=mix(c,rc,bare*clamp(k1*(.70+.75*b3.x),0.,.92)); c=mix(c,vec3(.150,.006,.005),bare*k2*.92); rough=mix(rough,.36,k1*.8); } }
    for(int i=0;i<4;i++)if(uHp[i].w>0.){ vec3 d=vR-uHp[i].xyz; if(dot(d,d)<.024){ float s=handS(vec2(dot(d,uHx[i]),dot(d,uHy[i])))+(b3.x-.5)*.012; float m=smoothstep(.0075,-.0055,s)*(.62+.38*b3.x)*(.75+.25*smoothstep(-.012,-.002,s)); c=mix(c,c*vec3(1.14,.46,.42)+vec3(.030,.001,.001),m*uHp[i].w*bare*mix(.62,1.,kd)); } }
    spk=1.+wet; lod=3.6; if(vK==14){rough=.24;lod=2.6;spk=1.25;}
  }
#ifdef V2
  else if(vK==2||vK==24||ins){ if(ins)c=vec3(.235,.044,.038); vec3 h=vR-uH; float g=texture(uGr,vR.xy*41.+vR.z*23.).b,g2=texture(uVn,vR.xy*13.).g; c*=(.72+.50*g)*(.86+.28*g2); ao=max(ao*.45,mouthIn(h)); bool cor=h.y<-.055&&h.z>.080; if(cor){ao=max(ao,.42);c=mix(c,c*vec3(1.0,.80,.78),g2);} rough=cor?.20+.10*g:.36+.16*g; wr=.25; spk=.85; { vec2 b=vec2(texture(uGr,vR.xy*160.).r,texture(uGr,vR.xy*160.+.37).r)-.5; N=normalize(N+vec3(b,0.)*(cor?.10:.55)*smoothstep(.55,.60,vC.r)); } // the tongue is wet but not smooth
    if(h.y>-.066&&h.z<.07&&vC.r<.55){ // the back of the mouth: the arch, what hangs from it, and the way down
      vec3 q=inHead(vP); q.z-=uSl; vec2 a=vec2(q.x,q.z+.0165)/vec2(.0098,.0112); float r=length(a),dk=smoothstep(1.06,.80,r),x=abs(q.x),u=length(vec2(x,q.z-clamp(q.z,-.0128,-.0050)))-(.0017+.0009*smoothstep(-.006,-.0125,q.z)),b=smoothstep(.0007,-.0004,u);
      c=vec3(.42,.125,.105)*(.80+.40*g)*(1.+.35*exp(-pow((r-1.16)/.10,2.))); c=mix(c,vec3(.055,.010,.009),dk); c=mix(c,vec3(.50,.155,.130)*(.75+.5*smoothstep(-.0012,-.0002,-u-.0016+x*.4)),b*uLi.z); ao=max(ao,.17*uLi.z); } }
#else
  else if(vK==2){ ao=max(ao*.50,.085); rough=.25; wr=.2; }
#endif
#ifdef V2
  else if(vK==3){ int e=vR.x>0.?0:1; float si=e==0?1.:-1.; vec4 wp=vec4(vP,1.); vec3 hq=vec3(dot(uHm[0],wp),dot(uHm[1],wp),dot(uHm[2],wp))-uH;
    // where on the ball, seen from the lids as they are now: du under the upper one, dl over the lower one (metres)
    float ex=hq.x*si-uEz.x,tt=ex/uEz.w,u=clamp(tt*.5+.5,0.,.9999)*16.; int i=int(u); vec3 ey=mix(uEy[i],uEy[i+1],fract(u)); vec2 zz=ey.xy-uEz.z,tu=e==0?uLr.xy:uLr.zw; float rr=sqrt(max(uRe*uRe-ex*ex,uRe*uRe*.12)),ph=atan(hq.z-uEz.z,uEz.y-hq.y),lat=ey.z,du=(asin(clamp(zz.x/rr,-1.,1.))-tu.x*lat-ph)*rr,dl=(ph-asin(clamp(zz.y/rr,-1.,1.))+tu.y*lat)*rr;
    if(abs(tt)>1.02||du<-.0010||dl<-.0010)discard;
    vec3 p0=(vR-uEc[e])/uRe,d=normalize(p0); float rs=length(d.xz)+step(0.,d.y)*2.,co=smoothstep(.56,.44,rs*uRe/.0138); vec3 n0=normalize(mix(d,normalize(p0+vec3(0.,.50,0.)),co)); N=normalize(n0*uEr[e]); Ng=N;
    // the iris lies behind the clear front of the eye: the ray is bent before it gets there
    vec3 ve=uEr[e]*V,tr=refract(-ve,n0,.7485),q=d; if(rs*uRe<.00828&&tr.y>.05)q=p0+tr*max(0.,(-.862-p0.y)/tr.y); float iz=1.13*uRe/.0138,r=min(length(q.xz)*iz,.60),a=atan(q.x,q.z),fw_=length(fwidth(d.xz))*1.1;
    float fib=texture(uGr,vec2(a*.8,r*.35)).r,f2=texture(uGr,vec2(a*2.07+.3,r*.16)).b,ir=smoothstep(.566,.500,rs*iz+(fib-.5)*.014),pu=smoothstep(-.004-fw_,.016+fw_,uPup-r+(f2-.5)*.010);
    float nas=smoothstep(-.26,-.80,tt),tem=smoothstep(.45,1.05,tt); vec3 sc=mix(vec3(.490,.455,.415),vec3(.44,.190,.150),nas*nas*.92+tem*.34+uRed*.22); float vn=texture(uVn,d.xz*.55+.3).r,v2=texture(uVn,d.xz*1.45+.71).r; sc*=.93+.12*v2; sc*=mix(vec3(1.),vec3(.94,.97,1.03),smoothstep(.62,.50,rs)); sc=mix(sc,vec3(.55,.085,.060),clamp((vn*.60+v2*v2*.75)*(.24+nas*1.0+tem*1.0+.75*uRed),0.,.75));
    float co1=exp(-pow((r-uPup-.055)/.045,2.)); vec3 ic=mix(uIr[0],uIr[1],clamp(fib*.75+f2*.45-.12,0.,1.))*(1.25-.85*smoothstep(.32,.545,r)); ic=mix(ic,vec3(.32,.22,.09)*(.6+.8*fib),co1*.50); ic*=.80+.55*smoothstep(.45,.75,f2); ic*=mix(.60,1.45,clamp(.5-q.z*1.15,0.,1.)); vec3 Se=uEr[e]*S; ic*=1.+1.1*clamp(-dot(normalize(q.xz+1e-4),Se.xz),0.,1.)*smoothstep(.10,.45,r)*clamp(-Se.y+.55,0.,1.);
    c=mix(sc,ic,ir); c=mix(c,vec3(.005),pu*ir); c=mix(c,ic*.18+vec3(.004),smoothstep(.455,.530,rs*iz)*ir*.80); rough=mix(.16,.06,co); f0=.045; lod=mix(3.2,.8,co); wr=.34; spk=1.4;
    ao=.96*mix(.13,1.,smoothstep(-.0006,.0062,du))*mix(.50,1.,smoothstep(-.0005,.0021,dl))*mix(.46,1.,smoothstep(1.02,.62,abs(tt)));
    float wl=exp(-pow((dl+.00022)/.00022,2.))*(1.-smoothstep(.70,1.,abs(tt))); em+=ambient(vP,vec3(0.,-.3,.95))*wl*.20; R=reflect(-V,N);
    // a window he looks at: the light that makes an eye alive
    { const vec3 W0=vec3(-.4082,-.7746,.4835),W1=vec3(.8847,-.4662,0.); vec3 W2=cross(W0,W1); W2*=sign(W2.z); float k=dot(R,W0); if(k>.3){ vec2 w=vec2(dot(R,W1),dot(R,W2))/k; w*=1.22; float z=.040+fw_*1.6,h=w.y>.18?length(vec2(w.x,(w.y-.18)))-.27:max(abs(w.x)-.27,-w.y-.36); float m=smoothstep(z,-z,h)*smoothstep(.012,.012+z,abs(w.x))*smoothstep(.012,.012+z,abs(w.y+.06)); em+=ambient(vP,W0)*m*(.10+1.05*co)*smoothstep(-.0004,.0022,du); } }
  }
#else
  else if(vK==3){ int e=vR.x>0.?0:1; vec3 d=normalize(vR-uEc[e]); float r=length(d.xz)*step(d.y,0.)+step(0.,d.y)*2.,a=atan(d.x,d.z);
    float fib=texture(uGr,vec2(a*.8,r*.35)).r,ir=smoothstep(.548,.520,r),pu=smoothstep(.0,.022,uPup-r); vec3 sc=mix(vec3(.66,.62,.57),vec3(.60,.33,.28),smoothstep(.55,1.05,r)*.45+uRed*.25); float vn=texture(uVn,d.xz*vec2(.55,.55)+.3).r; sc=mix(sc,vec3(.66,.12,.09),vn*(.12+.65*uRed)*smoothstep(.55,.85,r)); vec3 ic=mix(uIr[0],uIr[1],fib*.9)*(1.3-.9*smoothstep(.30,.54,r)); ic=mix(ic,vec3(.32,.24,.10),smoothstep(.34,.20,r)*.5); c=mix(sc,ic,ir); c=mix(c,vec3(.006),pu); c=mix(c,vec3(.015,.03,.035),smoothstep(.470,.535,r)*ir*.8); rough=.06; f0=.045; lod=.8; wr=.15; ao=.86*mix(.30,1.,smoothstep(.80,.05,d.z))*mix(.72,1.,smoothstep(1.,.45,abs(d.x))); spk=1.4; }
#endif
  else if(vK==4){ vec3 w=abs(vO); float g=texture(uGr,(w.y>.5?vR.xz:w.x>.5?vR.yz:vR.xy)*26.).b; float nf=smoothstep(.6,.1,dist); rough=.88; wr=.14;
#ifdef V2
    }
#else
    c*=mix(1.,.80+.36*g,nf); c*=1.-.10*smoothstep(.35,.5,abs(fract((w.x>w.y?vR.y:vR.x)*62.)-.5))*vec3(1.,.72,.5); }
#endif
  else if(vK==5){ float a=atan(vR.x,-(vR.y-.02)); vec2 k=vec2(a*.165/.0062,vR.z/.0046); float s=abs(fract(k.x)-.5)*2.; float row=fract(k.y+s*.85); float h=sqrt(max(0.,1.-pow(row*2.-1.,2.)))*(1.-pow(abs(s*2.-1.),3.)*.55); vec2 fw=fwidth(k); h=mix(h,.62,smoothstep(.35,.9,max(fw.x,fw.y))); vec2 dm=vec2(a*.165,vR.z-.80); vec2 z=abs(fract(vec2(dm.x/.060+dm.y/.094,dm.x/.060-dm.y/.094))-.5); float di=step(.5,fract(floor(dm.x/.060+dm.y/.094)*.5+floor(dm.x/.060-dm.y/.094)*.5)*2.); c=mix(c,vec3(.075,.165,.105),di*.75); float ln=smoothstep(.020,.012,min(abs(fract(dm.x/.060+dm.y/.094+.5)-.5),abs(fract(dm.x/.060-dm.y/.094+.5)-.5))); c=mix(c,vec3(.46,.32,.12),ln*.8); c*=.42+.92*h; ao*=.55+.6*h; rough=.95; wr=.22; }
  else if(vK==6){ vec2 g=vR.xz/.0125; g.x+=.5*mod(floor(g.y),2.); float d=length(fract(g)-.5); c=mix(c,vec3(.80,.72,.56),smoothstep(.235,.195,d)); c*=.86+.28*texture(uGr,vR.xz*31.).b; rough=.74; spk=.45; wr=.14; }
  else if(vK==7){ float g=texture(uGr,vR.xz*9.).b; c*=.7+.6*g; rough=.95; wr=.2; }
  else if(vK==8){ rough=.18; f0=.9; lod=1.6; }
  else if(vK==10){ rough=.18; ao=max(ao*.75,.20); lod=2.5; wr=.2;
#ifdef V2
    vec3 h=vR-uH; if(vS==0&&h.z>0.&&h.z<.07&&h.y<-.03){ float lw=step(h.z,uSl); ao=max(ao*.4,1.10*mouthIn(h))*(1.-.62*smoothstep(.15,.9,lw>.5?N.z:-N.z)); { float q=smoothstep(-.0915,-.064,h.y); dk_=mix(1.,.30,q); ao*=mix(1.,.80,q*lw); c*=mix(vec3(1.),vec3(.66,.46,.38),q); } float g=texture(uGr,vR.xz*37.).b; c*=.90+.18*g; rough=.34; lod=4.4; wr=.55; spk=.75*dk_; }
#endif
  }
  else if(vK==11){ rough=.34; lod=3.; float g=texture(uGr,vR.xy*5.).b; c*=.75+.5*g; }
  else if(vK==12){ rough=.9; wr=.15; if(vS==0&&N.z>.5){ vec2 u=vec2(fract((vR.x+.185)/.185),(vR.y+.555)/.262); float q=texture(uCov,vec2(u.x,u.y)).b; bool left=vR.x<0.; float wl=left?smoothstep(.0,.0,1.):1.; c=mix(c,vec3(.035,.035,.07),(1.-q)*.78*wl); } else if(vS==3){ float a=atan(vR.z,vR.x-30.); vec2 u=vec2(vR.y*3.2+.1,a*.42); float q=texture(uCov,u).b; c=mix(c,vec3(.10),(1.-q)*.85*step(abs(N.y),.5)); } c*=.9+.2*texture(uGr,vR.xy*7.).b; }
  else if(vK==13){ float g=texture(uGr,vec2(vR.x*1.3+vR.y*.9,vR.z*.5)).r; c*=mix(.5,1.6,g); rough=.4; }
  else if(vK==15){ rough=.10; lod=1.8; }
#ifdef V2
  else if(vK==20||vK==32){ vec3 w=abs(vO); vec2 u=w.y>.55?vR.xz:w.x>.6?vR.yz:vR.xy; if(vS==1||vS==2){ vec3 q=vR-vec3(float(vS)*10.,0.,0.),e=q-vec3(-.27,0.,0.); float du=dot(e,vec3(-.17365,0.,.98481)); u=du>e.x?vec2(atan(q.y,dot(e,vec3(.98481,0.,.17365)))*.055,du):vec2(atan(q.y,q.z)*.050,-q.x); } float g=texture(uGr,u*24.).b,g2=texture(uCl,u*3.3+.37).b,nf=smoothstep(.75,.12,dist); if(vK==32){ vec2 k=u/vec2(.0092,.0031); float s=abs(fract(k.x)-.5)*2.,h=fract(k.y+s*1.5); vec2 fw=fwidth(k); h=mix(smoothstep(.18,.42,h)*smoothstep(1.,.74,h),.55,smoothstep(.3,.9,max(fw.x,fw.y))); c*=.62+.72*h; c=mix(c,c*vec3(1.6,1.05,.55),smoothstep(.70,.86,texture(uGr,u*13.).g)*.8); c*=.78+.44*g2; } else c*=.88+.24*g2; c*=mix(1.,.72+.52*g,nf); rough=.92; wr=.20; }
  else if(vK==22||vK==34){ float g=texture(uGr,vR.xz*7.+vR.y*3.).b; c*=.90+.18*g; rough=vK==22?.42:.34; f0=.045; lod=vK==22?3.2:2.8; wr=.10; }
  else if(vK==23){ float u=vC.a*2.-1.,s=abs(u),v=vT.y,nf=smoothstep(.55,.10,dist); rough=.72; f0=.035; wr=.40; if(v>.499&&v<.501&&s<.01)c*=.5; else { // one feather, cut out of a strip: a round tip, and barbs that part here and there
      float id=fract((vC.r*3.17+vC.g*5.71+vC.b*7.93)*61.7),W=min(1.,.52+1.5*v)*sqrt(max(0.,1.-pow(clamp((v-.48)/.52,0.,1.),2.3))),bt=(v-.34*s)*44.+id*31.,b0=fract(bt),bh=fract(sin(floor(bt)*12.9898+id*78.233)*43758.5453),gp=fract(sin(floor(bt*.17+.5)*41.31+id*11.7)*9431.71);
      W*=1.-(.03+.11*bh)*mix(.45,1.,nf)-.20*step(.84,gp)*smoothstep(.15,.5,v); fa=clamp((W-s)/max(fwA*2.,.004)+.5,0.,1.); float sr=s/max(W,.05),l=max(c.r,c.g),k=step(l,.06);
      if(k>.5)c=mix(c,vec3(.66,.62,.55),smoothstep(.46,.78,sr)*step(v,.99)*smoothstep(.20,.5,v)*step(1.05,vR.z-uH.z+.74)*step(vR.y,uH.y+.05));
      c*=mix(1.,.84+.22*smoothstep(.05,.45,b0)*smoothstep(1.,.62,b0)+.08*(bh-.5),nf); c=mix(c,c*1.18+.012,smoothstep(.075,.02,s)*.6*nf); c*=mix(.46,1.04,smoothstep(.0,.58,v)); c*=1.-.16*smoothstep(.70,1.,sr); if(k>.5&&max(c.r,c.g)<.10){rough=.40;gr=1.;} }
#ifdef A2C
    if(fa<.05)discard;
#else
    if(fa<.5)discard; fa=1.;
#endif
  }
  else if(vK==26){ vec2 k=(vS==0&&vR.z<.40?(vR.y>-.425?vec2(atan(abs(vR.x)-.112,-(vR.y+.383))*.040,vR.z):vec2(atan(abs(vR.x)-.112-.12*(-.385-vR.y),vR.z-.028)*.040,vR.y)):vS==0&&vR.z<1.12?vR.xz:vec2(atan(vR.x-uH.x,-(vR.y-uH.y-.02))*.10,vR.z))/vec2(.0050,.0038); float s=abs(fract(k.x)-.5)*2.,row=fract(k.y+s*.8),h=sqrt(max(0.,1.-pow(row*2.-1.,2.)))*(1.-pow(abs(s*2.-1.),3.)*.5); vec2 fw=fwidth(k); h=mix(h,.62,smoothstep(.35,.9,max(fw.x,fw.y))); c*=.42+.92*h; ao*=.6+.5*h; rough=.95; wr=.24; }
  else if(vK==29){ rough=.05; f0=.05; lod=1.2; spk=1.6; }
  else if(vK==30){ vec3 q=vR*95.; float b=texture(uSk,q.yz).b; c*=.72+.50*b; rough=.40; f0=.035; wr=.36; }
  else if(vK==31){ float g=texture(uGr,vR.yz*11.).b; c*=.8+.4*g; rough=.30; f0=.045; lod=3.; }
  else if(vK==36){ float g=texture(uGr,vR.xz*27.+vR.y*19.).b,g2=texture(uGr,vR.xz*9.+vR.y*7.).r; c=mix(vec3(.010,.006,.004),vec3(.085,.042,.013),smoothstep(.42,.66,g))*(.5+g2); rough=.80; ao*=.34; wr=.2; }
  else if(vK==33){ float g=texture(uGr,vR.xy*31.+vR.z*17.).b,g2=texture(uGr,vR.xz*12.+vR.y*5.).b; c*=.45+.9*g*g2*1.6; rough=.96; wr=.20; ao*=.75; }
#endif
#ifdef ROOM
  else if(vK==16){ // pyjamas: stripes that follow the body
    float g=texture(uGr,vR.xz*22.+vR.y*9.).b,nf=smoothstep(.7,.12,dist); float s; vec3 q=vR-vec3(float(vS)*10.,0.,0.); if(vS>0){ vec3 e=q-vec3(-.27,0.,0.); float du=dot(e,vec3(-.17365,0.,.98481)); s=(du>e.x?atan(q.y,dot(e,vec3(.98481,0.,.17365))):atan(q.y,q.z))*4.1380; } else if(vC.a>.5&&q.z<.655)s=atan(abs(q.x)-.094,q.z-.566)*6.8; else if(q.y<-.55)s=q.x/.0125; else s=atan(q.x,-(q.y-.02))*13.369; float w=fwidth(s),k=fract(s*.5); float a1=smoothstep(.10-w,.10+w,k)*smoothstep(.44+w,.44-w,k),l1=smoothstep(.62-w,.62+w,k)*smoothstep(.68+w,.68-w,k),l2=smoothstep(.86-w,.86+w,k)*smoothstep(.92+w,.92-w,k); float fl=smoothstep(1.2,.4,w); c=mix(c,uPj[0],a1*fl+(1.-fl)*.34); c=mix(c,uPj[1],(l1+l2)*fl*.9); c*=mix(1.,.78+.40*g,nf); rough=.9; wr=.16; }
  else if(vK==17){ // the duvet: a patchwork, every square from another shirt
    vec2 u=qg/QCL,ce=floor(u),f=fract(u); float h=fract(sin(dot(ce,vec2(127.1,311.7)))*43758.5453),h2=fract(h*57.31+ce.x*.173),h3=fract(h*131.7+ce.y*.377); vec3 A=h<.18?vec3(.50,.275,.060):h<.34?vec3(.34,.065,.040):h<.50?vec3(.60,.52,.38):h<.66?vec3(.060,.105,.185):h<.82?vec3(.150,.215,.125):vec3(.42,.20,.15); vec3 Bk=h<.34?vec3(.66,.56,.40):h<.50?vec3(.40,.11,.07):h<.82?vec3(.62,.54,.40):vec3(.70,.58,.42);
    vec2 p2=(f-.5)*.18; float pw=max(fwidth(p2.x),fwidth(p2.y)),m=0.; if(h2<.20){ vec2 q=p2/.0165; q.x+=.5*mod(floor(q.y),2.); float w=pw/.0165; m=smoothstep(.27+w,.27-w,length(fract(q)-.5)); } else if(h2<.38){ float q=(h3<.5?p2.x:p2.y)/.0110,w=pw/.0110; m=smoothstep(.24+w,.24-w,abs(fract(q)-.5)); } else if(h2<.56){ vec2 q=p2/.0150; float w=pw/.0150; vec2 e=smoothstep(vec2(.25+w),vec2(.25-w),abs(fract(q)-.5)); m=.5*(e.x+e.y); } else if(h2<.80)m=texture(uWa,p2/.082+h3).r; m*=smoothstep(.009,.003,pw); c=mix(A,Bk,m*.85); float g=texture(uGr,vR.xy*17.).b; vec2 st=abs(f-.5); float ed=max(st.x,st.y); c*=1.-.55*smoothstep(.475,.497,ed); float sq=abs(ed-.452)*.18; c=mix(c,vec3(.66,.58,.44),smoothstep(.0011+pw*.7,.0003,sq)*step(.42,fract((st.x>st.y?f.y:f.x)*19.))*smoothstep(.004,.0015,pw)); c*=mix(1.,.80+.36*g,smoothstep(.9,.2,dist)); c=mix(vec3(dot(c,vec3(.34,.56,.10))),c,.56)*vec3(.80,.79,.80); rough=.92; wr=.20; }
  else if(vK==18){ float g=texture(uGr,(abs(vO.z)>.5?vR.xy:vR.xz)*18.).b; c*=mix(1.,.86+.24*g,smoothstep(.7,.15,dist)); rough=.9; wr=.22; }
  else if(vK==19){ vec3 h=vR-uH; float a=atan(h.x,-(h.y-.03)),l=h.z*.9+h.y*.4; vec2 k=vec2(a*17.,l/.0062); float s=abs(fract(k.x)-.5)*2.,row=fract(k.y+s*.8); float hh=sqrt(max(0.,1.-pow(row*2.-1.,2.)))*(1.-pow(abs(s*2.-1.),3.)*.5); vec2 fw=fwidth(k); hh=mix(hh,.62,smoothstep(.30,.8,max(fw.x,fw.y))); c*=.45+.88*hh; float g=texture(uGr,vR.xz*30.+vR.y*11.).b; c*=.82+.36*g; rough=.95; wr=.26; }
#endif
#ifdef V2
  if(vK==4||vK==7||vK==16||vK==18||vK==20){ vec3 w=abs(vO); w=w*w*w; w/=w.x+w.y+w.z; vec3 q=vR*2.7+vec3(.13*float(vK)); vec3 tx=texture(uCl,q.yz).rgb,ty=texture(uCl,q.xz).rgb,tz=texture(uCl,q.xy).rgb; vec3 g=((vec3(0.,tx.rg-.5)*w.x+vec3(ty.r-.5,0.,ty.g-.5)*w.y+vec3(tz.rg-.5,0.)*w.z)*2.); g=slope(g,Ng); float gl=length(g); g*=min(1.,1./max(gl,1e-5)); N=normalize(N-g*(vK==18?.55:vK==4||vK==16?.45:.62)); c*=.90+.20*(tx.b*w.x+ty.b*w.y+tz.b*w.z); }
#endif
  // threads: what cloth looks like when you are this small
  if(vK==4||vK==7||vK>=16&&vK<=18||vK==20||vK==32){ vec3 w=abs(vO); vec2 u=w.y>.55?vR.xz:w.x>.6?vR.yz:vR.xy,k=u/(vK==7||vK==32||vK==17?.00125:.00095),fw=fwidth(k); float on=smoothstep(.60,.14,max(fw.x,fw.y)); if(on>0.){ vec2 s=abs(sin(3.14159*(k+(vec2(texture(uCl,u*2.1).b,texture(uCl,u*2.1+.37).b)-.5)*.9))); float h=mod(floor(k.x)+floor(k.y),2.)>.5?s.x*(.60+.40*s.y):s.y*(.60+.40*s.x); h*=.80+.40*texture(uGr,u*47.).b; c*=mix(1.,.44+1.02*h,on); ao*=mix(1.,.66+.42*h,on); } }
#ifdef V2
  // the edge of a collar, a lapel, a hem: a line of stitches 5 mm in, the edge itself a little worn and lighter
  if(vC.a>.004&&(vK==4||vK==20||vK==32||vK==16&&(vS>0||vR.z>.655))){ float d=(1.-vC.a)*10.,w=fwA*10.,on=smoothstep(1.6,.5,w),g=exp(-pow((d-5.2)/max(.62,w*.8),2.)),s=abs(fract(vT.y*2.)-.5)*2.,hole=smoothstep(.62,.95,s); vec3 r1=cross(pY,N),r2=cross(N,pX); float det=dot(pX,r1); vec3 q=(dA.x*r1+dA.y*r2)/(abs(det)<1e-12?1e-12:det); float ql=length(q); if(ql>1e-3){ q/=ql; float b=-(d-5.2)/.38*exp(-pow((d-5.2)/.62,2.))*.55*on-.55*smoothstep(1.6,.0,d); N=normalize(N-q*b*(1.-.35*hole)); } c*=1.-.42*g*on*(.35+.65*hole); c*=1.+.16*smoothstep(1.3,.2,d); ao*=1.-.30*g*on;
#ifdef ROOM
    if(vK==16)c=mix(c,uPj[1],smoothstep(2.1+w,2.1-w,d)); /* piping */
#endif
  }
#endif
  if(uSpl.w>0.&&(skin||vS==3)&&!((vS==1||vS==2)&&vO.z>.10)){ // on the palm, not through the hand
 float d=distance(vR,uSpl.xyz); if(d<uSpl.w*3.){ float r=uSpl.w*(.80+.75*(texture(uVn,vR.xz*9.+vR.y*5.).g-.35)+.5*(texture(uSk,vR.xz*3.1+vR.yy*2.).b-.4)); float m=smoothstep(r,r*.80,d); c=mix(c,vec3(.23,.006,.006),m*.95); rough=mix(rough,.12,m); wet=m; vec3 ds=vR-uSpl.xyz; vec2 q=(vS==0?ds.xz:ds.xy)/.0115; float a=min(min(cap2(q,vec2(0.),vec2(-.62,.10),.13),length(q-vec2(.13,-.02))-.17),length(q-vec2(.38,-.06))-.10),l=cap2(q,vec2(.42,-.07),vec2(.86,-.24),.020); l=min(l,min(cap2(q,vec2(.15,.05),vec2(.46,.52),.030),cap2(q,vec2(.46,.52),vec2(.92,.44),.020))); l=min(l,min(cap2(q,vec2(.08,.05),vec2(.02,.66),.030),cap2(q,vec2(.02,.66),vec2(-.34,.98),.020))); l=min(l,min(cap2(q,vec2(0.,.03),vec2(-.48,.60),.030),cap2(q,vec2(-.48,.60),vec2(-1.02,.52),.020))); l=min(l,min(cap2(q,vec2(.15,-.1),vec2(.40,-.62),.030),cap2(q,vec2(.40,-.62),vec2(.16,-.98),.020))); l=min(l,min(cap2(q,vec2(.05,-.1),vec2(-.22,-.62),.030),cap2(q,vec2(-.22,-.62),vec2(-.72,-.70),.020))); vec2 w1=mat2(.86,-.5,.5,.86)*(q-vec2(-.34,.30)),w2=mat2(.80,.6,-.6,.80)*(q-vec2(-.30,-.34)); float wg=min(length(w1/vec2(.52,.17)),length(w2/vec2(.50,.15))); c=mix(c,vec3(.34,.24,.19),smoothstep(1.05,.92,wg)*(.30+.35*smoothstep(.80,.98,wg))); float h=smoothstep(.022,-.012,min(a,l)); c=mix(c,vec3(.014,.009,.008),h); rough=mix(rough,.45,h); } }
  if(wet>0.)spk=1.+wet; else if(!skin&&rough>.84)spk*=.22; // wool and cotton don't shine
#ifdef V2
  { vec3 na=dFdx(Ng),nb=dFdy(Ng); float va=min((dot(na,na)+dot(nb,nb))*.5,.18); if(!skin&&vK!=3&&rough<.6){ float r4=rough*rough; rough=sqrt(sqrt(r4*r4+va)); lod=mix(lod,max(lod,4.),smoothstep(.02,.12,va)); } } // a wire thinner than a pixel shines softly, not in dots
#endif
  // light: the hall, the paper and the lamp, the sun
  float nl=dot(N,S),nv=max(dot(N,V),0.); if(uMzO>.5)ao*=mozNear(vP); vec3 A0=vA;
#ifdef V2
  if(skin)A0*=clamp(ambient(vP,mix(Ng,N,.80))/max(ambient(vP,Ng),vec3(1e-4)),.45,1.7);
#endif
#ifdef V2
  if(vK==4||vK==7||vK==16||vK==18||vK==20)A0*=clamp(ambient(vP,N)/max(ambient(vP,Ng),vec3(1e-4)),.45,1.7);
#endif
#ifdef ROOM
  { float k=clamp(uLc.x*.5,0.,1.),q=.5+.5*dot(N,vec3(-.30,-.86,-.41)); A0*=1.+.35*k; A0+=uLc*vec3(.150,.172,.205)*q*q*smoothstep(.62,.95,vP.z); } // the lamp also lights the bed and the wall, and they light his face
#endif
  { vec3 dx=dFdx(N),dy=dFdy(N); float vr=min(.5*(dot(dx,dx)+dot(dy,dy)),.55); rough=min(1.,sqrt(rough*rough+vr*(skin?1.4:1.))); }
  vec3 aA=2.0404*c-.3324,aB=-4.7951*c+.6417,aC=2.7552*c+.6903,aM=max(vec3(ao),((ao*aA+aB)*ao+aC)*ao);
  vec3 nr=near2(vP,N,wr);
#ifdef V2
  if(skin)nr=mix(nr,near2(vP,Ng,wr),vec3(.55,.30,.12));
#endif
  vec3 L=A0*aM+nr*(vK==3?ao*sqrt(ao):.35+.65*ao); float su=windowSun(vP,.060,1.),me=1.; vec3 D=vec3(0.),spc;
#ifdef V2
  if(skin)spc=(near2s(vP,normalize(mix(Ng,N,.85)),V,mix(30.,10.,clamp((rough-.25)*2.2,0.,1.)),f0)*.82+near2s(vP,normalize(mix(Ng,N,.55)),V,mix(170.,50.,clamp((rough-.25)*2.2,0.,1.)),f0)*.18)*spk*1.9*(.3+.7*ao); else
#endif
  spc=near2s(vP,N,V,mix(260.,8.,sqrt(rough)),f0)*spk*(skin?1.35:.8)*(.3+.7*ao);
  if(su>0.){ 
#ifdef V2
    float sh=nl>-.42?flyShade(vP)*(skin?manSoft(vP+Ng*.0022+S*.0030,.0004,.0070):manSoft(vP+Ng*.0022+S*.0030,.0002,.0030)):0.;
#else
    float sh=nl>-.42?bookShade(vP+Ng*.0022+S*.0030):0.;
#endif
    if(uMe.w>0.&&sh>0.){ vec3 d=uMe.xyz-vP; float tt=dot(d,S); if(tt>0.&&tt<.25){ float r=length(d-S*tt); me=1.-.72*smoothstep(uMe.w*(1.+tt*8.),uMe.w*.45,r); } } sh*=me; if(vK==2||vK==24||ins)sh*=ins?.10*LIZ:mix(smoothstep(.12,.55,vT.x),MOU,LIZ); else if(vK==10)sh*=mix(.30+.70*smoothstep(.15,.60,vT.x),1.,LIZ)*dk_; if(uCut>0.&&vK==0&&(vS==1||vS==2))sh*=smoothstep(-.048,-.030,vR.x-10.*float(vS)); // no moon inside a mouth, no sun up a sleeve
#ifdef V2
 vec3 w3=skin?vec3(.105,.066,.054):vec3(wr);
#else
 vec3 w3=skin?vec3(.40,.16,.09):vec3(wr);
#endif
 vec3 n3=vec3(nl);
#ifdef V2
 if(skin){ float ng=dot(Ng,S); n3=vec3(mix(nl,ng,.72),mix(nl,ng,.36),mix(nl,ng,.12)); } // red light goes further in the skin and comes out softer
#endif
 vec3 df=max((n3+w3)/((1.+w3)*(1.+w3)),0.); D=uSunCol*su*sh*df;
#ifdef V2
    if(skin)D=uSunCol*su*df*mix(vec3(sh),pow(vec3(sh),vec3(.60,1.,1.12)),.9);
#ifdef ROOM
    if(skin)D*=mix(vec3(.54,.43,.36),vec3(.86,.80,.76),smoothstep(.06,.34,dot(c,vec3(.3,.6,.1)))); // blue light on brown skin adds up to grey: the eye does not see it that way
#else
    D*=.72;
#endif
#endif
    vec3 H=normalize(V+S); float fk=f0+.05*pow(max(1.-max(dot(V,H),0.),0.),5.);
#ifdef V2
    if(skin)spc+=uSunCol*su*sh*max(nl,0.)*skinS(Ng,N,H,rough)*fk*spk*SKG; else
#endif
    { float nh=max(dot(skin?normalize(mix(Ng,N,.45)):N,H),0.),e=mix(260.,8.,sqrt(skin?max(rough,.40):rough)); spc+=uSunCol*su*sh*max(nl,0.)*pow(nh,e)*(e+8.)*.040*fk*spk*(skin?SKG:1.); }
    if(thin>.02&&skin){ float t2=bookShade(vP+S*(.016+.012*(1.-thin))-Ng*.0); float ve=texture(uVn,vR.yz*9.+.3).r; em+=c*vec3(1.35,.24,.075)*uSunCol*su*t2*thin*thin*(.30+.9*max(-nl,0.))*.46*(1.15-.65*ve)*(.35+.65*ao); } }
  float fr=f0+(1.-f0)*pow(max(1.-nv,0.),5.)*(1.-rough)*.75; vec3 E=env(R,lod)*clamp(ao*1.25-.10,0.,1.); if(vK==8){o=vec4(clamp(c*(L*.30+D*.35)+c*1.5*E*fr+spc*c*8.+em,0.,400.),1.);return;}
  
#ifdef V2
  if(skin)E=env(R,6.2)*clamp(ao*1.25-.10,0.,1.)*.30; else if(vK==2||vK==24||ins)E*=MOU*.35*(nv*.7+.3); else if(vK==10)E*=dk_; // in there it does not see the window
#endif
  vec3 q=c*(L+D)*(1.-fr*.5)+E*fr*spk+spc+em; if(gr>.5)q+=vec3(.05,.62,.34)*E*smoothstep(.15,.75,nv)*.10; /* black feathers shine green */ o=vec4(clamp(q,0.,400.),fa); }`;
const depthFS=`precision highp float; out vec4 o; void main(){o=vec4(1.);}`;
const vsH=/*glsl*/`precision highp float; precision highp int;
in vec2 position; in vec3 hP,hD,hE; in vec2 hL; in float hS; in vec2 hB; in vec3 hX; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 cameraPosition; uniform float uPx,uWig,uFull,uHt,uTime; uniform vec4 uHi; uniform float uHc; uniform vec3 uSkc; ${SKIN} out vec3 vP,vT,vA,vX,vW; out vec2 vU; out float vSh; ${probe}
#ifdef FZ
uniform vec2 uFz;
#endif
#ifdef V2
uniform vec4 uEz; uniform vec3 uEy[17]; float lw=1.;
vec3 bh(float i,vec4 p){ return lw<1.?mix(bp(3.,p),bp(i,p),lw):bp(i,p); } // a lash goes with its own piece of the lid
#else
#define bh bp
#endif
void main(){ vec3 r=hP*SCL; vSh=smoothstep(.006,.022,hL.x*.040); float L=hL.x*
#ifdef FZ
.008
#else
.040
#endif
,w0=hL.y*.0005,t=position.y; vec3 d=normalize(hD),c=r+d*L*t+hE*2.*.5*t*t*L; vec3 tg=normalize(d+hE*2.*t); float hs=fract(sin(dot(hP,vec3(127.1,311.7,74.7)))*43758.5453);
  if(hP.z*SCL>1.1&&L>.012)c+=vec3(sin(uTime*31.+hs*6.),0.,cos(uTime*27.+hs*4.))*uWig*L*.16*t*t; { vec3 rr=r+vec3(hB.y*255.*10.,0.,0.); float dd=distance(rr,uHi.xyz); if(uHt>0.&&uHt<1.6)c+=(d*.5+vec3(sin(hs*40.),cos(hs*30.),.3))*uHi.w*L*.5*sin(uHt*44.-dd*60.)*exp(-uHt*4.5)*exp(-dd*9.)*t; }
  float b=hB.x*255.; if(hB.y*255.<.5)c+=face(r); else if(hB.y*255.<2.5){vec3 e=r,en=vec3(0.,0.,1.);elbow(e,en,hB.y*255.);c+=e-r;} 
#ifdef V2
  if(b>44.5&&b<48.5){ float q=clamp((abs(r.x)-uEz.x)/uEz.w*.5+.5,0.,.9999)*16.; int i=int(q); lw=mix(uEy[i].z,uEy[i+1].z,fract(q)); }
#endif
  vec3 w=bh(b,vec4(c,1.)),T3=normalize(bh(b,vec4(tg,0.))); float dist=length(cameraPosition-w),dr=length(cameraPosition-bh(b,vec4(r,1.))); float pw=dist*uPx,wd=w0*(1.-.86*t*t); float k=w0*2./max(dr*uPx,1e-6); /* one decision for the whole hair, made at its root */ // thinner than a pixel: fewer, wider hairs with the same cover
#ifdef DEPTH
  k=1.; wd*=2.2; vX=vec3(0.); vec3 vw=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
#else
#ifdef FZ
  // the finest hair of all: only close to her eyes. it grows in with nearness, so nothing pops up
  vec3 vw=normalize(cameraPosition-w); float cv=1.; { float z=smoothstep(uFz.y,uFz.x,dr); if(z<=.02){gl_Position=vec4(2.,2.,2.,0.);return;} w=mix(bh(b,vec4(r,1.)),w,z); float m=pw*.62; cv=min(1.,w0*(1.-.80*t*t)/m)*z; wd=max(wd,m); vSh=cv; }
#else
  vec3 vw=normalize(cameraPosition-w); if(k<HAR&&hB.y*255.>.5&&hB.y*255.<2.5){gl_Position=vec4(2.,2.,2.,0.);return;} /* on a small screen the hair on his arms would only be black dots */ k/=HMS; bool ar=hB.y*255.>.5&&hB.y*255.<2.5||L<.0042; float cv=1.; if(k<.34&&ar&&hs>smoothstep(.10,.34,k)){gl_Position=vec4(2.,2.,2.,0.);return;} /* from further away nobody sees them */ if(k<1.&&ar){ cv=.16+.84*k*k; wd=max(wd,pw*HMS*.40); if(hs>max(k,.30)*1.1+.15){gl_Position=vec4(2.,2.,2.,0.);return;} } /* fine hair on an arm: thin and see-through, no black strokes */ else if(k<1.){ float keep=max(k,.10); if(hs>keep*1.15+.02){gl_Position=vec4(2.,2.,2.,0.);return;} wd=max(wd,pw*HMS*.5*min(1.,k/keep+.35)); }
#endif
  if(uHc>0.)wd*=smoothstep(uHc*.70,uHc,dist); // from behind: no hair between the camera and the mosquito
#endif
#ifndef FZ
  if(L<.0045&&dr>.35){gl_Position=vec4(2.,2.,2.,0.);return;}
#endif
#ifdef DEPTH
  if(L<.0125){gl_Position=vec4(2.,2.,2.,0.);return;} // a brow or a lash is too fine to throw a shadow of its own
#endif
  float K=1.; if(w0<.0003&&L>.0055&&hB.y*255.<.5&&b<4.5){ K=clamp(floor(w0*2./.000085+.5),2.,5.); wd*=1.30; } vW=vec3(position.x,K,hs); // one ribbon is a few real hairs
  vec3 sd=normalize(cross(T3,vw)); w+=sd*position.x*wd; vP=w; vT=T3; vX=hX*hX;
#if !defined(DEPTH)&&!defined(FZ)
  vX=mix(uSkc,vX,cv);
#endif
  vU=vec2(t,hS); vA=ambient(w,normalize(vw+T3*.2))*.62+ambient(w,vec3(0.,0.,1.))*.30; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
const fsH=/*glsl*/`precision highp float; precision highp int; precision highp sampler2D; in vec3 vP,vT,vA,vX,vW; in vec2 vU; in float vSh; out vec4 o; uniform vec3 cameraPosition; uniform float uClip; ${light}${lampG}
void main(){ if(uClip>.5&&vP.z<0.)discard; vec3 T3=normalize(vT),V=normalize(cameraPosition-vP); vec3 c=mix(vec3(.085,.034,.016),vec3(.30,.150,.070),vU.y); c=mix(c,vec3(.36,.30,.25),step(.86,vU.y)*.8);
#ifdef V2
  c=vX;
#endif
  float hk=1.;
#ifdef V2
  hk=clamp(.10+2.4*max(c.r,c.g),0.,1.)*mix(.06,.42,vSh);
#endif
  // the ribbon falls apart into single hairs: each wanders on its own, has its own tone, and thins out towards its tip
  float al=1.,rid=fract(vW.z*7.31),off=0.,g=(vW.x*.5+.5)*vW.y,fw=fwidth(g);
#ifndef FZ
  if(vW.y>1.5){ float best=9.,cov=0.; for(int j=-1;j<=1;j++){ float i=floor(g)+float(j); if(i<0.||i>=vW.y)continue; float r1=fract(sin(i*12.9898+vW.z*78.233)*43758.5453),r2=fract(r1*91.71+.13),cc=i+.5+(r1-.5)*.9+.5*sin(vU.x*(2.5+5.*r2)+r1*6.2832)*vU.x,hw=mix(.44,.15,vU.x*vU.x),dd=abs(g-cc); cov=max(cov,clamp((hw-dd)/max(fw,.02)+.5,0.,1.)); if(dd<best){best=dd;rid=r1;off=clamp((g-cc)/hw,-1.,1.);} }
    float un=smoothstep(.45,1.1,fw); al=mix(cov,mix(.86,.30,vU.x*vU.x),un); off*=1.-un; rid=mix(rid,fract(vW.z*7.31),un); c*=.70+.60*rid; }
  else if(vW.y>.5&&vSh<.5)al=mix(1.,.45,vU.x*vU.x);
#ifdef A2C
  if(al<.06)discard;
#else
  if(al<.42)discard;
#endif
#endif
  float root=mix(.42,1.,smoothstep(0.,.45,vU.x)); float su=windowSun(vP,.060,1.); if(su>0.)su*=bookShade(vP+S*.0060); float tl=dot(T3,S),sl=sqrt(max(0.,1.-tl*tl)); vec3 H=normalize(V+S); float th=dot(T3,H),
#ifdef V2
  sp=0.;
#else
  sp=pow(sqrt(max(0.,1.-th*th)),70.);
#endif
  vec3 n=normalize(V-T3*dot(V,T3)); n=normalize(n*sqrt(max(.05,1.-off*off*.85))+normalize(cross(T3,V))*off*.92); vec3 bl=near2(vP,n,.5); vec3 s2=vec3(0.);
#ifdef V2
  { float a1=dot(normalize(T3+n*(-.07+(rid-.5)*.16)),H),a2=dot(normalize(T3+n*(.13+(rid-.5)*.22)),H); sp=pow(sqrt(max(0.,1.-a1*a1)),64.)*1.35; s2=c*pow(sqrt(max(0.,1.-a2*a2)),13.)*.52; } // two lights on a hair: white near the root, its own colour further out
#endif
  float back=pow(max(dot(-V,S),0.),3.);
#ifdef FZ
  { float bk=pow(max(dot(-V,S),0.),2.); float fk=min(1.,.05+1.4*c.r); vec3 q=c*(vA*root*1.15+bl*root+uSunCol*su*(sl*.55+bk*2.2))+(uSunCol*su*sp*.030+vA*pow(1.-abs(dot(n,vec3(0.,0.,1.))),2.)*.05)*fk; o=vec4(clamp(q,0.,60.),vSh*mix(.95,.35,vU.x)); return; }
#endif
  o=vec4(c*(vA*root+bl*root+uSunCol*su*(sl*.42+back*1.5))+uSunCol*su*(sp*.045*hk+s2*vSh)*root,al); o.rgb=clamp(o.rgb,0.,400.); }`;
// real hair keeps company: every hair on the head leans towards a neighbour, so it falls into locks instead of standing like a brush
function locks(h,n,scale){const P=new Int16Array(h.buffer,h.byteOffset,n*10),D=new Int8Array(h.buffer,h.byteOffset,n*20),k=scale/32767,C=.0052,G=new Map(),is=i=>(h[i*20+16]&7)===0&&h[i*20+15]===3&&h[i*20+6]>76&&h[i*20+7]<150,key=(a,b,c)=>a*1048576+b*1024+c+5e8,c=x=>Math.floor(x/C),r=i=>[P[i*10]*k,P[i*10+1]*k,P[i*10+2]*k],L=i=>h[i*20+6]/255*.040;
  const at=(i,t)=>{const p=r(i),l=L(i),o=i*20,m=Math.hypot(D[o+8],D[o+9],D[o+10])||1;return p.map((v,j)=>v+D[o+8+j]/m*l*t+D[o+12+j]/127*l*t*t)};
  for(let i=0;i<n;i++)if(is(i)){const p=r(i),q=key(c(p[0]),c(p[1]),c(p[2]));if(!G.has(q))G.set(q,i)}
  const E=new Float32Array(n*3);for(let i=0;i<n;i++){if(!is(i))continue;const p=r(i);let b=-1,bd=1;for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){const g=G.get(key(c(p[0])+x,c(p[1])+y,c(p[2])+z));if(g===undefined||g===i)continue;const q=r(g),d=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);if(d<bd){bd=d;b=g}}if(b<0||bd>.008)continue;const l=L(i),q=r(b),g=at(b,Math.min(1,l/L(b))),me=at(i,1),w=.42+.36*((i*7919%97)/97);for(let j=0;j<3;j++)E[i*3+j]=Math.max(-.40,Math.min(.40,(g[j]+(p[j]-q[j])*.28-me[j])*w/l))}
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){const o=i*20+12+j;D[o]=Math.max(-127,Math.min(127,Math.round(D[o]+E[i*3+j]*127)))}}
// the bees: one little body drawn hundreds of times. they walk about on him, and when he hits something they go up like a cloud
const vsB=/*glsl*/`precision highp float; precision highp int;
in vec3 position,aN; in float aM,aS; in vec2 aU; in vec3 iP; in vec2 iB; in vec4 iQ; in vec2 iS; uniform mat4 viewMatrix,projectionMatrix; uniform float uTime,uMad; ${SKIN} out vec3 vP,vN,vA; flat out int vM; out vec4 vU; out float vZ;
#ifndef DEPTH
${probe}
#endif
vec3 rq(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){ int m=int(aM*255.+.5); float s=iS.y,h=fract(s*57.31+iP.x*913.),h2=fract(s*131.7+iP.z*517.),t=uTime*(.55+.7*h)+s*40.; vec3 p=position*BSC,n=aN;
  float go=sin(t*.83)+.55*sin(t*.31+h*9.),st=abs(cos(t*.83)); float buzz=max(step(.80,h2)*step(.2,sin(t*.7+h*20.)),step(.05,uMad));
  if(m==6){ float a=aS*(.22*buzz*sin(uTime*170.+s*80.)); vec3 r=vec3(aS*.00115,.0002,.00145),q=p-r; float c=cos(a),k=sin(a); q=vec3(c*q.x+k*q.z,q.y,c*q.z-k*q.x); p=q+r+vec3(aS*.0009*buzz*aU.x,0.,0.); }
  if(m==4)p.y+=.0008*sin(uTime*9.*(.6+h)+position.y*40.+aS*1.6)*st*aU.x; if(m==1)p.z+=.0004*sin(uTime*5.+s*30.)*aU.x;
  float tw=(.55*sin(t*.27+h2*7.)+.25*sin(t*.9))*.8,c=cos(tw),k=sin(tw); p=vec3(c*p.x-k*p.y,k*p.x+c*p.y,p.z);n=vec3(c*n.x-k*n.y,k*n.x+c*n.y,n.z); p.xy+=vec2(-k,c)*go*.0034;
  vec4 q=normalize(iQ); p=rq(q,p)*(.90+.22*h2);n=rq(q,n); vec3 up=rq(q,vec3(0.,0.,1.)); vec3 b=iP*SCL;
  if(uMad>0.){ float l=uMad*(.25+h)*(.75+.25*sin(uTime*7.+s*50.)); b+=(up*.055+vec3(sin(uTime*(5.+4.*h)+s*60.),cos(uTime*(4.+5.*h2)+s*70.),.6+sin(uTime*6.+h*40.))*.030)*l; }
  p+=b; vec3 w=mix(bp(iB.x*255.,vec4(p,1.)),bp(iB.y*255.,vec4(p,1.)),iS.x),u=mix(bp(iB.x*255.,vec4(n,0.)),bp(iB.y*255.,vec4(n,0.)),iS.x);
  vP=w;vN=normalize(u);vM=m;vU=vec4(aU.x,aU.y,h,h2);vZ=position.z*BSC*1000.;
#ifndef DEPTH
  vA=ambient(w,vN);
#endif
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
const fsB=/*glsl*/`precision highp float; precision highp int; precision highp sampler2D; in vec3 vP,vN,vA; flat in int vM; in vec4 vU; in float vZ; out vec4 o; uniform vec3 cameraPosition; uniform float uClip; uniform sampler2D uGr; ${light}${envG}${lampG}
void main(){ if(uClip>.5&&vP.z<0.)discard; vec3 N=normalize(vN),V=normalize(cameraPosition-vP); if(!gl_FrontFacing)N=-N; vec3 c=vec3(.040,.020,.010); float ro=.5,f0=.04,fz=0.,al=1.; float g=texture(uGr,vU.xy*vec2(1.3,2.7)+vU.zw).b;
  float dk=mix(.10,1.,smoothstep(-2.4,1.3,vZ)); // between the bees it is dark
  if(vM==0){ float f=texture(uGr,vU.xy*vec2(5.1,3.3)+vU.zw).b*.6+texture(uGr,vU.yx*vec2(9.7,6.1)+vU.wz).g*.4; c=mix(vec3(.050,.025,.010),vec3(.27,.150,.046),smoothstep(.36,.64,f))*(.70+.5*vU.w); fz=1.; ro=.95; }
  else if(vM==1){ float f=fract(vU.x*5.2-.10),b=smoothstep(.40,.52,f)*smoothstep(1.,.90,f)*step(.12,vU.x); b=max(b,smoothstep(.80,.90,vU.x)); vec3 am=mix(vec3(.50,.215,.030),vec3(.36,.135,.022),vU.z); c=mix(am,vec3(.022,.012,.007),b); c=mix(c,vec3(.42,.29,.13),smoothstep(.12,.0,f)*.50*step(.12,vU.x))*.74; ro=.30; fz=.22; }
  else if(vM==2){ c=mix(vec3(.030,.016,.008),vec3(.19,.110,.040),g*.5); fz=.4; ro=.7; }
  else if(vM==7){ c=mix(vec3(.10,.052,.018),vec3(.56,.36,.13),vU.x)*(.7+.6*vU.y); ro=.9; }
  else if(vM==3){ c=vec3(.012,.007,.005); ro=.16; }
  else if(vM==6){ float ve=smoothstep(.10,.02,abs(fract(vU.y*3.1+vU.x*.6)-.5))+smoothstep(.06,.0,vU.y)+smoothstep(.05,.0,abs(fract(vU.x*2.6+vU.y)-.5)); ve=clamp(ve,0.,1.); c=mix(vec3(.150,.125,.090),vec3(.070,.036,.016),ve); al=.15+.50*ve; ro=.10; f0=.07; }
  float nv=max(dot(N,V),0.),nl=dot(N,S),wr=.25; vec3 L=(vA*.85+near2(vP,N,wr))*dk; float su=windowSun(vP,.060,1.); if(su>0.)su*=bookShade(vP+N*.0015+S*.0030); su*=mix(.35,1.,dk); vec3 D=uSunCol*su*max((nl+wr)/((1.+wr)*(1.+wr)),0.)*(vM==0||vM==2?.34:.62); vec3 H=normalize(V+S); float nh=max(dot(N,H),0.),e=mix(200.,8.,sqrt(ro)); vec3 sp=uSunCol*su*max(nl,0.)*pow(nh,e)*(e+8.)*.040*f0; float fr=f0+(1.-f0)*pow(1.-nv,5.)*(1.-ro)*.6; vec3 E=env(reflect(-V,N),3.4);
  vec3 q=c*(L+D)+E*fr*.6+sp; q+=fz*pow(1.-nv,2.2)*vec3(.50,.34,.14)*(L+D)*.55; if(vM==7)q=c*(L+uSunCol*su*(.20+.9*pow(max(dot(-V,S),0.),2.))); if(vM==6){ vec3 ir=.62+.38*cos(6.2832*(vec3(0.,.33,.67)+vU.y*1.3+nv*1.9+vU.z*2.)); q=c*(L+D*.55)+(E*(f0+pow(1.-nv,4.)*.5)*ir*.75+sp*ir*1.6)/al; } o=vec4(clamp(q,0.,400.),al); }`;
export const manBin=async (base,file='man.bin',lod=0)=>{const [buf,lb]=await Promise.all([bin(base+file),lod?maybe(base+file.replace('.bin','.lod')):null]),hl=new DataView(buf).getUint32(0,true),o={buf,off:4+hl,J:JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl)))}; if(o.J.bees)o.bee=await manBin(base,'bee.bin',lod); o.lod=lb; return o};
export class Man{
  constructor({buf,off,J,bee,lod},shared,common,tex,at,{hairs=1,soft=0,fine=1,arm:bare=0,aa=0}={}){
    this.J=J;this.at=at;this.B=J.bones;this.bed=J.lie!==undefined;const NB=this.nb=J.nb||(this.bed?61:54),v2=this.v2=J.v===2;this.cp=1; const arm=J.parts.filter(p=>p.s===1),nv0=J.nv,ni0=J.ni,av=arm.reduce((s,p)=>s+p.v[1],0),ai=arm.reduce((s,p)=>s+p.i[1],0),nv=nv0+av,ni=ni0+ai; const R=new ArrayBuffer(nv*28),u8=new Uint8Array(R),i16=new Int16Array(R); u8.set(new Uint8Array(buf,off,nv0*28)); const ix=new Uint32Array(ni),ib=off+nv0*28; const iz=J.ix||2;ix.set(iz===4?new Uint32Array(buf.slice(ib,ib+ni0*4)):new Uint16Array(buf.slice(ib,ib+ni0*2)));
    let v=nv0,k=ni0; for(const p of arm){const [a,n]=p.v,[s,m]=p.i; u8.copyWithin(v*28,a*28,(a+n)*28); for(let i=v;i<v+n;i++){i16[i*14+1]*=-1;i16[i*14+5]*=-1;u8[i*28+15]=2;for(let b=20;b<24;b++){const q=u8[i*28+b];if(J.sb&&q>=J.sb)u8[i*28+b]=q+5;else if(q>=5)u8[i*28+b]=q+19}} for(let j=0;j<m;j+=3){ix[k+j]=ix[s+j]-a+v;ix[k+j+1]=ix[s+j+2]-a+v;ix[k+j+2]=ix[s+j+1]-a+v} v+=n;k+=m}
    // spaces: 0 body, 1 right arm, 2 left arm (its mirror), 3 newspaper, 4 pen
    for(let i=0;i<nv0;i++){const s=u8[i*28+15];if(s>1)u8[i*28+15]=s+1}
    this.nv=nv;this.ix=ix; const g=this.geo=new T.BufferGeometry(),A=new T.InterleavedBuffer(i16,14),C=new T.InterleavedBuffer(u8,28); g.setAttribute('position',new T.InterleavedBufferAttribute(A,3,0,true));g.setAttribute('aK',new T.InterleavedBufferAttribute(C,2,6,true));g.setAttribute('aN',new T.InterleavedBufferAttribute(A,3,4,true));g.setAttribute('aT',new T.InterleavedBufferAttribute(C,2,14,true));g.setAttribute('aC',new T.InterleavedBufferAttribute(C,4,16,true));g.setAttribute('aB',new T.InterleavedBufferAttribute(C,4,20,true));g.setAttribute('aW',new T.InterleavedBufferAttribute(C,4,24,true)); g.setIndex(new T.BufferAttribute(ix,1));
    // the same points for feeling: rest place, bones, who owns them
    const gh=new Uint8Array(nv);for(const p of J.parts)if(p.g||p.m)gh.fill(p.m?2:1,p.v[0],p.v[0]+p.v[1]); const P=this.P=new Float32Array(nv*3),Nn=this.N=new Float32Array(nv*3); this.K=new Uint8Array(nv);this.S=new Uint8Array(nv);this.b=new Uint8Array(nv*4);this.w=new Float32Array(nv*4); const own=Array.from({length:NB},()=>[]); for(let i=0;i<nv;i++){for(let a=0;a<3;a++){P[i*3+a]=i16[i*14+a]/32767*(J.scale||1.6);Nn[i*3+a]=i16[i*14+4+a]/32767} this.K[i]=u8[i*28+6];this.S[i]=u8[i*28+15];if(gh[i]===2)continue;let m=0;for(let a=0;a<4;a++){this.b[i*4+a]=u8[i*28+20+a];this.w[i*4+a]=u8[i*28+24+a]/255;if(this.w[i*4+a]>this.w[i*4+m])m=a} if(!gh[i])own[this.b[i*4+m]].push(i)}
    // cloth with two shapes (the quilt, the pillow): the second one lives where the bones would be
    this.two=[]; if(this.bed)for(const p of J.parts)if(p.m){const [v0,n]=p.v,Q=new Float32Array(n*3),M=new Float32Array(n*3),B2=p.s===2?52:0,sc=(J.scale||1.6)/32767,s16=(a,b)=>{const x=a+b*256;return x>32767?x-65536:x}; for(let j=0;j<n;j++){const o=(v0+j)*28+20;for(let a=0;a<3;a++)Q[j*3+a]=s16(u8[o+a*2],u8[o+a*2+1])*sc;let x=u8[o+6]/127.5-1,y=u8[o+7]/127.5-1;const z=1-Math.abs(x)-Math.abs(y);if(z<0){const t=x;x=(1-Math.abs(y))*(x<0?-1:1);y=(1-Math.abs(t))*(y<0?-1:1)}const l=Math.hypot(x,y,z)||1;M[j*3]=x/l;M[j*3+1]=y/l;M[j*3+2]=z/l;const i=v0+j;this.b.set([B2,0,0,0],i*4);this.w.set([1,0,0,0],i*4)} this.two.push({v0,n,Q,M,s:p.s,B:B2})}
    for(const q of this.two){const l=Uint32Array.from({length:q.n},(_,j)=>q.v0+j),A2=new Float32Array(nv*3);A2.set(q.Q,q.v0*3);q.at=[P,A2].map(X=>{const c=[0,0,0];for(const i of l)for(let a=0;a<3;a++)c[a]+=X[i*3+a]/l.length;let r=0;for(const i of l)r=Math.max(r,Math.hypot(X[i*3]-c[0],X[i*3+1]-c[1],X[i*3+2]-c[2]));return {l,c,r,g:cells(l,X),P:X}})}
    this.qu=[0,0]; this.own=own.map(l=>{if(!l.length)return null;const c=[0,0,0];for(const i of l)for(let a=0;a<3;a++)c[a]+=P[i*3+a]/l.length;let r=0;for(const i of l)r=Math.max(r,Math.hypot(P[i*3]-c[0],P[i*3+1]-c[1],P[i*3+2]-c[2]));const L=Uint32Array.from(l);return {l:L,c,r,g:l.length>160?cells(L,P):null}});
    const cnt=new Uint32Array(nv+1);for(const i of ix)cnt[i+1]++;for(let i=0;i<nv;i++)cnt[i+1]+=cnt[i];const at_=cnt.slice(),adj=new Uint32Array(ix.length);for(let j=0;j<ix.length;j++)adj[at_[ix[j]]++]=j/3|0;this.ac=cnt;this.adj=adj;
    const z4=n=>Array.from({length:n},()=>new T.Vector4(0,0,0,0)),z3=n=>Array.from({length:n},()=>new T.Vector3()),W3=a=>new T.Vector3(...a); this.M=Array.from({length:NB},I); this.uB=new Float32Array(NB*12).fill(1e-9); const H=J.H,U=this.U={...common,uCut:{value:J.cut===undefined?0:1},uB:{value:this.bt=new T.DataTexture(this.uB,NB*3,1,T.RGBAFormat,T.FloatType)},uFx:{value:new T.Vector2(0,0)},uH:{value:W3(H)},uBi:{value:z4(24)},uBiN:{value:0},uHp:{value:z4(4)},uHx:{value:z3(4)},uHy:{value:z3(4)},uHi:{value:new T.Vector4(0,0,0,0)},uHt:{value:9},uSpl:{value:new T.Vector4(0,0,0,0)},uOc:{value:z4(2)},uPuff:{value:0},uSm:{value:0},uBre:{value:0},uRed:{value:0},uSweat:{value:0},uPup:{value:.22},uSk:{value:tex.skin},uVn:{value:tex.veins},uHd:{value:tex.hand},uCl:{value:tex.cloth},uPo:{value:tex.pore},uFc:{value:tex['relief_'+J.id]},uCov:{value:tex.cover},uEc:{value:[1,-1].map(s=>W3([H[0]+J.eye[0]*s,H[1]+J.eye[1],H[2]+J.eye[2]]))},uGz:{value:z3(2)},uBn:{value:new T.Vector3()},uBc:{value:new T.Vector3()},uLa:{value:new T.Vector3()},uLc:{value:new T.Vector3()},uPx:{value:.001},uSkc:{value:new T.Vector3(.4,.25,.18)},uSkm:{value:new T.Vector3(...(!this.bed&&{lawn:[.64,.69,.78],bees:[.90,.93,.98]}[J.id]||[1,1,1]))},uWig:{value:0},uHc:{value:0},uMc:{value:new T.Vector3(...(v2?[J.mc[0]+.002,J.mc[1],J.mc[2]-.004]:[.030,-.094,.047]))},uSb:{value:new T.Vector4(...(J.stub||[1,1,1,0]))},uSl:{value:J.slit||.05},uJw:{value:0},uRe:{value:J.re||.0138},uLp:{value:(J.lp||Array(25).fill([0,0,0])).map(W3)},uLq:{value:W3(J.lipc||[.45,.17,.13])},uLi:{value:new T.Vector4((J.mw||[.028])[0],J.lips||.75,0,0)},uHm:{value:z4(3)},uEz:{value:new T.Vector4(J.eye[0],J.eye[1],J.eye[2],J.hw||.016)},uLr:{value:new T.Vector4(0,0,0,0)},uEy:{value:(J.ey||Array(17).fill([0,0])).map(a=>new T.Vector3(a[0],a[1],a[2]??1))},uEr:{value:[new T.Matrix3(),new T.Matrix3()]},uIr:{value:(J.iris||[[.055,.135,.155],[.22,.36,.33]]).map(W3)},uPj:{value:(J.pj||[[.115,.205,.305],[.52,.10,.075]]).map(W3)}}; if(this.bed){U.uQu={value:new T.Vector2(0,1)};U.uPb={value:new T.Vector2(0,0)};U.uPil={value:new T.Vector4(0,0,0,0)};U.uWa={value:tex.wall};U.uCa={value:z4(10)};U.uCb={value:z4(10)};this.tl=[.6,.3,-.6];this.tv=[0,0,0];this.foot=[0,0];this.flap=0}
    const mk=(vs,fs,o={})=>new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:vs,fragmentShader:fs,uniforms:U,side:T.DoubleSide,...o,defines:{...DEF,...(J.band?{QBD:J.band.toFixed(1),QCL:J.cel.toFixed(1)}:{}),NB3:NB*3,...(J.sb?{SHB:(J.sb+1.5).toFixed(1)}:{}),SCL:(J.scale||1.6).toFixed(3),HMS:fine.toFixed(2),HAR:bare.toFixed(2),JTS:J.fingers.map(f=>'vec3('+f.p.map(x=>x.toFixed(5)).join(',')+')').join(','),...(v2?{V2:1}:{}),...(v2&&soft?{SOFT:1}:{}),...(o.defines||{})}}); const cut={defines:{A2C:1},alphaToCoverage:true,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}; this.mesh=new T.Mesh(g,mk(vsM,fsM,aa&&J.parts.some(p=>p.n==='feathers')?cut:{})); this.mesh.frustumCulled=false; this.shMesh=new T.Mesh(g,mk(vsM,depthFS,{defines:{DEPTH:1}})); this.shMesh.frustumCulled=false;
    if(lod)this.light=new Light(this,lod,g,[0,1,2].map(s=>mk(vsM,only(fsM,s),s===1&&aa&&J.parts.some(p=>p.n==='feathers')?cut:{})));
    // hair
    const hb=ib+ni0*iz+(ni0*iz%4?2:0),nh=J.nh,hs=new Uint8Array(buf.slice(hb,hb+nh*20)),left=[],two=[]; this.hc=new Uint8Array(nv); {let n=0;const s=[0,0,0];for(let i=0;i<nv;i+=7)if(this.S[i]===1&&this.K[i]===0){for(let j=0;j<3;j++){const v=u8[i*28+16+j]/255;s[j]+=v*v}n++}if(n)U.uSkc.value.set(s[0]/n,s[1]/n,s[2]/n)}
    if(v2){const G=new Map(),c=.006,key=(x,y,z)=>x*1048576+y*1024+z+5e8,hp=new Int16Array(hs.buffer),P=this.P,k=(J.scale||1.6)/32767,f=x=>Math.floor(x/c);for(let i=0;i<nh;i++){if(hs[i*20+16]&7)continue;const q=key(f(hp[i*10]*k),f(hp[i*10+1]*k),f(hp[i*10+2]*k));G.set(q,(G.get(q)||0)+1)}for(let i=0;i<nv;i++){if(this.K[i]>1)continue;let n=0;if(this.S[i]===0&&P[i*3+2]>1.0){const x=f(P[i*3]),y=f(P[i*3+1]),z=f(P[i*3+2]);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let d=-1;d<2;d++)n+=G.get(key(x+a,y+b,z+d))||0}this.hc[i]=u8[i*28+19]=cl((n-9)/26,0,1)*255}}
if(v2)for(let i=0;i<nh;i++)if(hs[i*20+16]===0&&hs[i*20+6]/255*.040<.0044)hs[i*20+6]=hs[i*20+7]=0; // lonely stubble looks like ants: the fuzz does it better
if(v2)locks(hs,nh,J.scale||1.6);
for(let i=0;i<nh;i++){if(hs[i*20+16]===1)left.push(i);if(hs[i*20+16]&8){hs[i*20+16]&=7;if(hairs>.8)two.push(i)}} const ntot=nh+left.length+two.length,keep=Math.floor(ntot*hairs),hr=new Uint8Array(ntot*20);hr.set(hs);{const s=new Int16Array(hr.buffer),d=new Int8Array(hr.buffer);left.forEach((i,j)=>{const a=nh+j;hr.copyWithin(a*20,i*20,i*20+20);s[a*10+1]*=-1;d[a*20+9]*=-1;d[a*20+13]*=-1;hr[a*20+15]+=19;hr[a*20+16]=2});let sd=7;const rn=()=>((sd=Math.imul(sd,1664525)+1013904223>>>0)/4294967296-.5)*2;two.forEach((i,j)=>{const a=nh+left.length+j;hr.copyWithin(a*20,i*20,i*20+20);const L=hr[a*20+6]/255*.040,k=Math.min(.0011,L*.16)/(J.scale||1.6)*32767;for(let q=0;q<3;q++){s[a*10+q]+=Math.round(rn()*k);d[a*20+8+q]=Math.max(-127,Math.min(127,d[a*20+8+q]+rn()*9));d[a*20+12+q]=Math.max(-127,Math.min(127,d[a*20+12+q]+rn()*7))}hr[a*20+11]=hr[a*20+11]*.7+Math.abs(rn())*76;hr[a*20+6]=Math.max(1,hr[a*20+6]*(1+rn()*.14))})} const hg=new T.InstancedBufferGeometry(),q=[],hi=[],sg=4;for(let i=0;i<=sg;i++){q.push(-1,i/sg,1,i/sg);if(i<sg){const k=i*2;hi.push(k,k+1,k+3,k,k+3,k+2)}} hg.setAttribute('position',new T.BufferAttribute(new Float32Array(q),2));hg.setIndex(hi);
    // shuffle, so that fewer hairs still cover everything
    {const n=ntot,o=new Uint8Array(n*20);let a=n;const r=(()=>{let s=9;return()=>(s=Math.imul(s,1103515245)+12345>>>0)/4294967296})(),p=Uint32Array.from({length:n},(_,i)=>i);while(a>1){const j=r()*a--|0;[p[a],p[j]]=[p[j],p[a]]}for(let i=0;i<n;i++)o.set(hr.subarray(p[i]*20,p[i]*20+20),i*20);hr.set(o)}
    const h16=new T.InstancedInterleavedBuffer(new Int16Array(hr.buffer),10),h8=new T.InstancedInterleavedBuffer(hr,20),hd=new T.InstancedInterleavedBuffer(new Int8Array(hr.buffer),20); hg.setAttribute('hP',new T.InterleavedBufferAttribute(h16,3,0,true));hg.setAttribute('hL',new T.InterleavedBufferAttribute(h8,2,6,true));hg.setAttribute('hD',new T.InterleavedBufferAttribute(hd,3,8,true));hg.setAttribute('hS',new T.InterleavedBufferAttribute(h8,1,11,true));hg.setAttribute('hE',new T.InterleavedBufferAttribute(hd,3,12,true));hg.setAttribute('hB',new T.InterleavedBufferAttribute(h8,2,15,true));hg.setAttribute('hX',new T.InterleavedBufferAttribute(h8,3,17,true));hg.instanceCount=keep;
    hg.boundingSphere=new T.Sphere(new T.Vector3(0,0,1.2),1);this.hair=new T.Mesh(hg,mk(vsH,fsH,aa?cut:{}));this.hair.frustumCulled=false;this.shHair=new T.Mesh(hg,mk(vsH,depthFS,{defines:{DEPTH:1}}));this.shHair.frustumCulled=false; this.light?.locks(hg); if(v2)this.fuzzy(hg,mk,fine>1?1500:3600);
    if(J.bees){ const nb=J.bees,a0=hb+nh*20,ia=new Uint8Array(buf.slice(a0,a0+nb*16)),bj=bee.J,vb=bee.buf.slice(bee.off,bee.off+bj.nv*16),bi=new Uint16Array(bee.buf.slice(bee.off+bj.nv*16,bee.off+bj.nv*16+bj.ni*2)),wh=new Uint8Array(vb); const b16=new T.InterleavedBuffer(new Int16Array(vb),8),b8=new T.InterleavedBuffer(new Uint8Array(vb),16),bs=new T.InterleavedBuffer(new Int8Array(vb),16),j16=new T.InstancedInterleavedBuffer(new Int16Array(ia.buffer),8),j8=new T.InstancedInterleavedBuffer(ia,16),js=new T.InstancedInterleavedBuffer(new Int8Array(ia.buffer),16),n=this.beeN=Math.floor(nb*Math.min(1,.35+.65*hairs)); U.uMad={value:0};
      const geo=w=>{const q=new T.InstancedBufferGeometry(),l=[];for(let i=0;i<bi.length;i+=3)if(Math.max(5,wh[bi[i]*16+6])===w)l.push(bi[i],bi[i+1],bi[i+2]);q.setIndex(l);q.setAttribute('position',new T.InterleavedBufferAttribute(b16,3,0,true));q.setAttribute('aN',new T.InterleavedBufferAttribute(bs,3,8,true));q.setAttribute('aM',new T.InterleavedBufferAttribute(b8,1,6,true));q.setAttribute('aU',new T.InterleavedBufferAttribute(b8,2,11,true));q.setAttribute('aS',new T.InterleavedBufferAttribute(bs,1,7,false));q.setAttribute('iP',new T.InterleavedBufferAttribute(j16,3,0,true));q.setAttribute('iB',new T.InterleavedBufferAttribute(j8,2,6,true));q.setAttribute('iQ',new T.InterleavedBufferAttribute(js,4,8,true));q.setAttribute('iS',new T.InterleavedBufferAttribute(j8,2,12,true));q.instanceCount=n;q.boundingSphere=new T.Sphere(new T.Vector3(0,0,1.2),1);return q},gb=geo(5),gw=geo(6),df={BSC:(bj.scale/1000).toFixed(4)};
      const b=new T.Mesh(gb,mk(vsB,fsB,{defines:df})),w=new T.Mesh(gw,mk(vsB,fsB,{defines:df,transparent:true,depthWrite:false})),s=new T.Mesh(gb,mk(vsB,depthFS,{defines:{...df,DEPTH:1}})); b.renderOrder=-2;w.renderOrder=0; for(const q of [b,w,s])q.frustumCulled=false; this.bees=b;this.beeW=w; this.mesh.add(b,w);this.shMesh.add(s); if(this.light&&bee.lod)this.light.swarm(bee,b,s,ia,n,wh);
      if(hairs>.8){const gh=geo(7),f=new T.Mesh(gh,mk(vsB,fsB,{defines:df}));f.frustumCulled=false;f.renderOrder=-1;f.onBeforeRender=(r,sc,cam)=>{const m=this.M[3],H=J.H,c=cam.position,d=Math.hypot(...[c.x,c.y,c.z].map((v,i)=>v-this.at[i]-m[i*4]*H[0]-m[i*4+1]*H[1]-m[i*4+2]*H[2]-m[i*4+3]));gh.instanceCount=d<.42?n:0};this.beeH=f;this.mesh.add(f)} /* their fur, only for her eyes */ }
    this.fx=[0,0]; this.shape();
    // how he sits. everything below is moved by the game
    const L=()=>({T:[0,0,0],q:[0,0,0,1],c:POSE.rest}); this.arm={r:L(),l:L()}; this.s={lean:9,yaw:0,side:0,hp:14,hy:0,hr:0}; this.e={bl:0,br:0,tl:0,tr:0,lu:-20,ll:24,jaw:0,puff:0,red:0,bulge:1,pup:.22,gl:0,wig:0,smile:0}; this.gaze=[0,-.45,.8]; this.look=[0,0]; this.shake=[0,0,0]; this.vs=[0,0,0]; this.held='desk'; this.pen='hand'; this.breath=0; this.leg=[[0,0],[0,0]];
  }
  // fuzz: thin hairs and stubble around one place on his skin, always the same ones at the same place
  fuzzy(hg,mk,max){const J=this.J,b=new Uint8Array(max*20),g=new T.InstancedBufferGeometry(),A=(k,n,o,z=1,B)=>g.setAttribute(k,new T.InterleavedBufferAttribute(B,n,o,!!z)); g.setAttribute('position',hg.getAttribute('position'));g.setIndex(hg.getIndex()); const i16=new T.InstancedInterleavedBuffer(new Int16Array(b.buffer),10),u8=new T.InstancedInterleavedBuffer(b,20),i8=new T.InstancedInterleavedBuffer(new Int8Array(b.buffer),20); A('hP',3,0,1,i16);A('hL',2,6,1,u8);A('hD',3,8,1,i8);A('hS',1,11,1,u8);A('hE',3,12,1,i8);A('hB',2,15,1,u8);A('hX',3,17,1,u8); g.instanceCount=0;g.boundingSphere=new T.Sphere(new T.Vector3(0,0,1.2),1); this.U.uFz={value:new T.Vector2(.040,.078)};
    const m=new T.Mesh(g,mk(vsH,fsH,{defines:{FZ:1},transparent:true,depthWrite:true,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})); m.frustumCulled=false;m.renderOrder=1;m.visible=false; this.mesh.add(m); this.fz={m,g,b,s:new Int16Array(b.buffer),d:new Int8Array(b.buffer),bufs:[i16,u8,i8],max,seen:new Uint32Array(this.ix.length/3),st:0,at:null};
    const mix=(a,b,t)=>a+(b-a)*t,c=this.U.uSkc.value,l=.3*c.x+.6*c.y+.1*c.z,k=cl((l-.05)/.30,0,1); this.fz.c=[mix(.075,.70,k),mix(.046,.55,k),mix(.030,.40,k)]; const sb=J.stub||[0,0,0,0]; this.fz.sc=J.id==='lawn'?[.13,.36,.05]:J.id==='hen'?[.34,.135,.045]:[.030,.020,.016]; this.fz.sw=J.id==='lawn'?.55:sb[3]}
  fuzz(r){const F=this.fz;if(!F)return;if(!r||r.fix||r.t===undefined){F.m.visible=false;F.at=null;return} const c=this.rest(r),R=.056;c[0]-=r.space*10;if(F.at&&F.at.s===r.space&&Math.hypot(c[0]-F.at.c[0],c[1]-F.at.c[1],c[2]-F.at.c[2])<.012){F.m.visible=true;return}
    F.at={c,s:r.space};const {ix,P,N,K,S,b,w,hc,ac,adj}=this,H=this.J.H,seen=F.seen,st=++F.st,sc=32767/(this.J.scale||1.6),q=[r.t/3|0],sp=r.space,sl=this.U.uSl.value,out=F.b,s16=F.s,d8=F.d,max=F.max,far=(i)=>Math.hypot(P[i*3]-c[0],P[i*3+1]-c[1],P[i*3+2]-c[2]); let n=0;seen[q[0]]=st;
    for(let h=0;h<q.length&&n<max;h++){const t=q[h],a=ix[t*3],e=ix[t*3+1],f=ix[t*3+2]; for(const v of [a,e,f])if(far(v)<R)for(let k=ac[v];k<ac[v+1];k++){const u=adj[k];if(seen[u]!==st){seen[u]=st;q.push(u)}}
      if(K[a]!==0||S[a]!==sp||hc[a]>110)continue; let bo=0;for(let k=1;k<4;k++)if(w[a*4+k]>w[a*4+bo])bo=k;bo=b[a*4+bo];if(sp===0&&bo>=43&&bo<=48)continue;
      const p=i=>[P[i*3],P[i*3+1],P[i*3+2]],A=p(a),E=p(e),G=p(f),nn=cross(sub(E,A),sub(G,A)),ar=len(nn)*.5; let sd=Math.imul(t+1,2654435761)>>>0;const rn=()=>{sd^=sd<<13;sd>>>=0;sd^=sd>>>17;sd^=sd<<5;sd>>>=0;return sd/4294967296};rn();rn();
      const x=(A[0]+E[0]+G[0])/3-(sp?0:H[0]),y=(A[1]+E[1]+G[1])/3-(sp?0:H[1]),z=(A[2]+E[2]+G[2])/3-(sp?0:H[2]); let D,be=0,L0=1;
      if(sp){if(N[a*3+2]<-.15&&x>-.09)continue;D=x>.055?9e4:26e4;L0=1.15}else{const hx=Math.abs(x);D=62e4;if(z>-.09)be=ss(sl+.030,sl+.010,z-.42*Math.max(0,hx-.030))*ss(-.050,-.022,z)*ss(.040,.005,y);const lx=x,ly=y+.115,lz=z-sl;if(lx*lx/.00065+ly*ly/.0006+lz*lz/.000045<1)continue;L0=z>.125?.75:1+.35*ss(.040,.066,hx)*ss(.10,.05,z)}
      const N0=ar*D,cnt=Math.floor(N0+rn()),o=(w1)=>w1; for(let j=0;j<cnt&&n<max;j++){let u=rn(),v=rn();if(u+v>1){u=1-u;v=1-v}const k0=1-u-v,X=[0,1,2].map(i=>A[i]*k0+E[i]*u+G[i]*v),M=nz([0,1,2].map(i=>N[a*3+i]*k0+N[e*3+i]*u+N[f*3+i]*v)),di=Math.hypot(X[0]-c[0],X[1]-c[1],X[2]-c[2]),pk=rn(),r1=rn(),r2=rn(),r3_=rn(),r4=rn(),r5=rn();if(di>R||pk>1-.72*ss(.016,R,di))continue;
        const hx=X[0]-(sp?0:H[0]),hz=X[2]-(sp?0:H[2]),stu=be>0&&r5<be*F.sw*.62,dn=sp?[1,(sp===1?-.45:.45),0]:hz>.128?[hx*6,-.2,1]:[cl(hx*14,-.5,.5),.22,-1],tk=nz(sub(dn,mul(M,dot(dn,M)))),up=stu?.95:.50,dd=nz([0,1,2].map(i=>M[i]*up+tk[i]*(stu?.55:.86)+((i?i>1?r3_:r2:r1)-.5)*(stu?.45:.62))),l=stu?(this.J.id==='lawn'?.0012+.0016*r4:.0004+.0009*r4):(.0009+.0014*r4*r4+.0005*r1)*L0,wd=stu?(this.J.id==='lawn'?.000085:.000052):.000019+.000010*r2,co=stu?F.sc:F.c,va=.72+.5*r3_,bn=stu?.05:.34;
        const i=n*20;for(let m=0;m<3;m++){s16[n*10+m]=Math.round((X[m]-M[m]*.00006)*sc);d8[i+8+m]=dd[m]*127;d8[i+12+m]=cl(tk[m]*bn-M[m]*bn*.7+((m?m>1?r1:r4:r2)-.5)*.22,-1,1)*127;out[i+17+m]=Math.min(255,Math.sqrt(co[m]*va)*255)} out[i+6]=cl(l/.008,.02,1)*255;out[i+7]=cl(wd/.0005,.01,1)*255;out[i+11]=r2*255;out[i+15]=bo;out[i+16]=sp;n++}}
    F.g.instanceCount=n;F.n=n;for(const u of F.bufs)u.needsUpdate=true;F.m.visible=n>0}
  // where the palm goes (man space): T palm centre, n back of the hand, f finger direction
  static q(n,f){f=perp(f,n);return q3(cols(f,cross(n,f),n))}
  setArm(k,T_,n,f,pose){const a=this.arm[k];a.T=T_;a.q=Man.q(n,f);a.c=typeof pose==='string'?POSE[pose]:pose}
  solve(){
    const M=this.M,J=this.J,B=this.B,s=this.s,e=this.e,H=J.H,d=D2R,sh=this.shake; M[0]=I(); const ro=s.roll||0,hy=s.hy-ro*.85; M[1]=about(J.hips,ro?r3(eul(s.lean*d,s.yaw*d,s.side*d),RZ(ro*d)):eul(s.lean*d,s.yaw*d,s.side*d)); if(this.bed)M[1][11]-=(J.sink||0)*(1-this.cp); M[2]=mm(M[1],about(J.neck,eul((s.hp*.35-s.lean*.45*this.cp)*d+sh[0]*.4,hy*.35*d+sh[1]*.4,s.hr*.35*d+sh[2]*.4))); M[3]=mm(M[2],about(H,eul((s.hp*.65-s.lean*.45*this.cp)*d+sh[0]*.6,hy*.65*d+sh[1]*.6,s.hr*.65*d+sh[2]*.6))); const jp=add(H,J.jaw); M[4]=mm(M[3],about(jp,RX((e.jaw+(J.jaw0||0))*d)));
    // eyes look at a point, lids follow
    for(const [n,k] of [['L',1],['R',-1]]){const c=add(H,[J.eye[0]*k,J.eye[1],J.eye[2]]),g=nz(sub(mi(M[3],this.gaze),c)),y=cl(Math.atan2(g[0],-g[1]),-.61,.61),p=cl(-Math.atan2(g[2],Math.hypot(g[0],g[1])),-.50,.56),b=e.bulge,ex=e.ex?e.ex[k>0?0:1]:0; const E=about(c,r3(RZ(y),RX(p)).map(x=>x*b)); M[B['eye'+n]]=mm(M[3],E); const [U0,L0,GM=U0-L0]=J.lid||[0,0]; const lu=e.lu+ex-(p>0?0:-p/d*.30)+(p>0?p/d*.42:0),ll=e.ll+(p>0?p/d*.35:p/d*.15); const full=ll+L0+GM+.6,tu=Math.min(full,Math.min(lu,ll-1)+U0+ss(ll-8,ll-1,lu)*Math.max(0,full-ll+1-U0)); /* closed means closed, from corner to corner */ M[B['lidU'+n]]=mm(M[3],about(c,RX(tu*d).map(x=>x*b)));M[B['lidL'+n]]=mm(M[3],about(c,RX((ll+L0)*d).map(x=>x*b)));{const i=k>0?0:1,W=M[B['eye'+n]],r=1/b,q=this.U.uLr.value;this.U.uEr.value[i].set(W[0]*r,W[4]*r,W[8]*r,W[1]*r,W[5]*r,W[9]*r,W[2]*r,W[6]*r,W[10]*r);q.setComponent(i*2,tu*d);q.setComponent(i*2+1,(ll+L0)*d)}
      const bc=add(H,J.browp?[J.browp[0]*k,J.browp[1],J.browp[2]]:[.038*k,-.100,.170]),h=k>0?e.bl:e.br,t=(k>0?e.tl:-e.tr); const X=about(bc,RY(t*d));X[3]+=0;X[7]+=.10*h*.0;X[11]+=h; M[B['brow'+n]]=mm(M[3],X)}
    if(!this.bed&&J.kn)['R','L'].forEach((n,i)=>{const s=i?1:-1,[k,a]=this.leg[i],K=M[B['knee'+n]]=about([J.kn[0]*s,J.kn[1],J.kn[2]],RX(k*d));M[B['ank'+n]]=mm(K,about([J.an[0]*s,J.an[1],J.an[2]],RX(a*d)))}); // under the desk
    this.palm={}; this.wr={}; if(this.v2)this.props();
    if(this.bed)this.bedBones();else{
    M[B.glasses]=mm(M[3],about(add(H,[0,-.10,.13]),eul(e.gl*d,0,e.gl*.7*d)));
    for(const k of ['r','l'])this.armIK(k);
    // the pen: in his fingers, or on the page
    M[B.pen]=this.pen==='hand'?mm(M[8],new Float64Array([...(()=>{const z=nz([.015,.216,.976]),x=perp([0,1,0],z),y=cross(z,x),t=[.100,.0186,-.0915];return[x[0],y[0],z[0],t[0],x[1],y[1],z[1],t[1],x[2],y[2],z[2],t[2]]})()])):(()=>{const z=nz([.55,.83,0]),x=[0,0,1],y=cross(z,x),t=[.03,-.50,.8205];return new Float64Array([x[0],y[0],z[0],t[0],x[1],y[1],z[1],t[1],x[2],y[2],z[2],t[2]])})();
    M[B.held]=this.held==='hand'?mm(M[8],J.id==='sound'?POLE:NEWS):new Float64Array([.30,.954,0,.42,-.954,.30,0,-.47,0,0,1,.8235]);
    }
    const u=this.uB,o=this.at; for(let i=0;i<this.nb;i++){const m=M[i];for(let r=0;r<3;r++){const a=i*12+r*4;u[a]=m[r*4];u[a+1]=m[r*4+1];u[a+2]=m[r*4+2];u[a+3]=m[r*4+3]+o[r]}} this.bt.needsUpdate=true;
    const U=this.U; U.uFx.value.set(this.fx[0],this.fx[1]);U.uPuff.value=e.puff;U.uSm.value=e.smile;U.uJw.value=cl(e.jaw/20,0,1);U.uLi.value.z=ss(.6,7,e.jaw);{const m=M[3],t=[m[3]+o[0],m[7]+o[1],m[11]+o[2]];for(let i=0;i<3;i++)U.uHm.value[i].set(m[i],m[4+i],m[8+i],-(m[i]*t[0]+m[4+i]*t[1]+m[8+i]*t[2]))}U.uRed.value=e.red;U.uPup.value=e.pup;U.uBre.value=this.breath;U.uWig.value=e.wig; ['r','l'].forEach((k,i)=>{const p=add(this.palm[k],o);U.uOc.value[i].set(p[0],p[1],p[2],.062)});
  }
  // the strange thing about him: a hen, a mower ... pr holds what the game or the clock says
  props(){const M=this.M,J=this.J,B=this.B,H=J.H,d=D2R,p=this.pr||(this.pr={y:0,p:0,r:0,b:0,m:0}); M[51]=M[3];
    if(J.id==='hen'){M[B.pa]=mm(M[3],about(add(H,[0,.03,.262]),eul(p.b*d,p.b*.6*d,p.r*d)));
      // at night she sleeps standing on the bed, the way hens do. when he sits up she hops back
      if(this.bed&&this.cp<.999){const s=ss(.10,.90,this.cp),A=M[B.pa],b=add(H,[0,.03,.250]),R0=RZ(-1.12),q=slerp(q3(Array.from(R0)),q3([A[0],A[1],A[2],A[4],A[5],A[6],A[8],A[9],A[10]]),s),R=qm(q),P=add(lerp([.035,1.018,1.224],mp(A,b),s),[0,-.05,.15],Math.sin(Math.PI*s)),o=sub(P,[R[0]*b[0]+R[1]*b[1]+R[2]*b[2],R[3]*b[0]+R[4]*b[1]+R[5]*b[2],R[6]*b[0]+R[7]*b[1]+R[8]*b[2]]);M[B.pa]=new Float64Array([R[0],R[1],R[2],o[0],R[3],R[4],R[5],o[1],R[6],R[7],R[8],o[2]])}
      M[B.pb]=mm(M[B.pa],about(add(H,[0,-.066,.362]),eul(p.p*d,p.y*d,p.r*1.5*d)))}
    else if(J.id==='lawn'){M[B.pa]=mm(M[3],about(add(H,[J.mow[0],J.mow[1],J.mow[2]]),RX(p.m*d)))}
    else for(const k of ['pa','pb','pc'])if(B[k]<this.nb)M[B[k]]=M[3];
  }
  // the bones only the bed has: the tail of the nightcap, the pillow, the feet, the edge of the duvet
  bedBones(){const M=this.M,J=this.J,B=this.B,H=J.H,s=this.s,d=D2R; for(const k of ['r','l'])this.armIK(k);
    const c0=add(H,J.cap0),c1=add(H,J.cap1),cd=nz(J.capd),tg=nz(mid(M[3],this.tl)),ax=cross(cd,tg),ph=Math.acos(cl(dot(cd,tg),-1,1)); if(!this.v2&&len(ax)>1e-4&&ph>1e-3){M[51]=mm(M[3],about(c0,rotA(ax,ph*.55)));M[53]=mm(M[51],about(c1,rotA(ax,ph*.45)))}else{M[51]=M[3];M[53]=M[3]}
    ['R','L'].forEach((n,i)=>{const a=J.ank[i],t=J.toe[i],f=this.foot[i],w=this.toes?this.toes[i]:0,ro=this.roll?this.roll[i]:0;const F=M[B['foot'+n]]=about(a,eul(f*8*d,(f*5*(i?-1:1)+ro)*d,0)),u=this.pull?this.pull[i]:0;F[7]+=u*.215;F[11]+=u*.080; /* he pulls the foot towards him */ M[B['toes'+n]]=mm(F,about(t.slice(0,3),rotA(t.slice(3),w*24*d)));M[B['big'+n]]=mm(F,about(t.slice(0,3),rotA(t.slice(3),-w*17*d)))});
    M[60]=about([0,.0,.70],RX(this.flap*d)); const h=this.held; if(h==='hand'||h==='both'){const m=this.PM||(this.PM=I()); M[52]=m}else M[52]=this.pil;
    this.U.uQu.value.set(this.qu[0],this.qu[1]);
  }
  // rods for the shadows he throws in the light of his lamp
  rods(){const U=this.U,o=this.at,A=U.uCa.value,C=U.uCb.value,M=this.M,J=this.J,H=J.H;let i=0;const put=(a,b,r)=>{A[i].set(a[0]+o[0],a[1]+o[1],a[2]+o[2],r);C[i].set(b[0]+o[0],b[1]+o[1],b[2]+o[2],0);i++};
    for(const [k,b0] of [['r',5],['l',24]]){const X=M[b0+3],S=k==='r'?[.176*-1,.015,1.03]:[.176,.015,1.03],s=mp(M[J.sb?J.sb+(k==='r'?0:1):1],S),w=this.wr[k],e=mp(M[b0+1],[-.27,0,0]);put(s,e,.052);put(e,w,.036);put(mp(X,[.030,0,-.010]),mp(X,[.150,0,-.012]),.036)}
    put(mp(M[3],add(H,[0,.02,.05])),mp(M[3],add(H,[0,.02,.20])),.112);put(mp(M[1],[0,.02,.75]),mp(M[1],[0,.02,.98]),.15); if(this.held==='hand'||this.held==='both')put(mp(M[52],[-.20,0,0]),mp(M[52],[.20,0,0]),.13);else put([0,0,-9],[0,0,-9],0); while(i<10)put([0,0,-9],[0,0,-9],0)}
  // how much is missing until the palm can be at T
  short(k,T,q){const J=this.J,S=mp(this.M[1],[J.shoulder[0]*(k==='l'?1:-1),J.shoulder[1],J.shoulder[2]]),R=qm(q),a=.082,c=-.0185,W=sub(T,[R[0]*a+R[2]*c,R[3]*a+R[5]*c,R[6]*a+R[8]*c]);return Math.max(0,len(sub(W,S))-.5389)}
  // how far his clothes and his head reach, slice by slice in 48 directions: no arm of his goes through them
  shape(){const NA=48,no=new Uint8Array(this.nv);for(const q of this.two)no.fill(1,q.v0,q.v0+q.n); const mk=(z0,nz,cy,rm,xm,ok)=>{const dz=.02,R=new Float32Array(nz*NA);
      for(let i=0;i<this.nv;i++){if(this.S[i]||no[i])continue;const x=this.P[i*3],y=this.P[i*3+1]-cy,z=(this.P[i*3+2]-z0)/dz,r=Math.hypot(x,y);if(z<0||z>=nz||r>rm||Math.abs(x)>xm||!ok(-1,this.K[i]))continue;let k=0;for(let a=0;a<4;a++)if(ok(this.b[i*4+a],0))k+=this.w[i*4+a];if(k<.9)continue;const o=(z|0)*NA+Math.floor((Math.atan2(y,x)/6.283186+1)%1*NA)%NA;if(r>R[o])R[o]=r}
      for(let n=0;n<12;n++){const Q=R.slice();let h=0;for(let s=0;s<nz;s++)for(let t=0;t<NA;t++){const o=s*NA+t;if(Q[o])continue;h++;R[o]=Math.max(Q[s*NA+(t+1)%NA],Q[s*NA+(t+NA-1)%NA],s?Q[o-NA]:0,s<nz-1?Q[o+NA]:0)}if(!h)break}
      const Q=R.slice();for(let s=0;s<nz;s++)for(let t=0;t<NA;t++)R[s*NA+t]=.5*Q[s*NA+t]+.25*(Q[s*NA+(t+1)%NA]+Q[s*NA+(t+NA-1)%NA]); return {z0,dz,nz,cy,R}};
    this.tk=mk(.70,20,.02,.23,.185,(b,k)=>b<0?k!==99:b<=1);this.hk=mk(1.08,21,.0,.16,.16,(b,k)=>b<0?k<2||k===3:b>1&&b<5)}
  far(T_,x,y,z){const n=T_.nz,v=(z-T_.z0)/T_.dz-.5;if(v<=-1||v>=n)return 0;const s=cl(v,0,n-1),i=Math.min(n-1,s|0),i1=Math.min(n-1,i+1),fs=s-i,a=(Math.atan2(y,x)/6.283186+1)%1*48-.5,j=(Math.floor(a)+48)%48,j1=(j+1)%48,ft=a-Math.floor(a),R=T_.R;return Math.min(1,v+1,n-v)*((R[i*48+j]*(1-ft)+R[i*48+j1]*ft)*(1-fs)+(R[i1*48+j]*(1-ft)+R[i1*48+j1]*ft)*fs)}
  // a point stays outside, m metres from the cloth or the skin. sd: whose hand it is, the way leads around that shoulder
  push(T_,M,p,m,sd){const q=mi(M,p),x=q[0],y=q[1]-T_.cy,K=.008;if(this.far(T_,x,y,q[2])+m-Math.hypot(x,y)<=-K)return p;let dx=x+sd*.05,dy=y;const l=Math.hypot(dx,dy)||1e-6;dx/=l;dy/=l;let t=0;for(let i=0;i<5;i++){const a=x+dx*t,b=y+dy*t;t+=this.far(T_,a,b,q[2])+m-Math.hypot(a,b)}const s=t<=-K?0:t>=K?t:(t+K)**2/(4*K);return mp(M,[x+dx*s,y+dy*s+T_.cy,q[2]])}
  out(p,m,sd){return this.push(this.hk,this.M[3],this.push(this.tk,this.M[1],p,m,sd),m,sd)}
  // on its way to another place the hand makes a bow around him
  around(k,T_,q,free){const sd=k==='l'?1:-1,R=qm(q),W=sub(T_,[R[0]*.082-R[2]*.0185,R[3]*.082-R[5]*.0185,R[6]*.082-R[8]*.0185]),m=.012+.042*free,d=sub(this.out(W,m,sd),W),p=add(T_,d);return this.out(p,m-.010,sd)}
  // what his wrist would have to do with the elbow at E: bent back (+) or in (-), sideways, and how far the forearm is turned (0 palm up, 90 thumb up, 180 palm down)
  wrist(k,S,E,W,R){const s=k==='l'?-1:1,w=nz(sub(W,E)),x=[R[0],R[3],R[6]],y=[R[1],R[4],R[7]],z=[R[2],R[5],R[8]],h=nz(cross(sub(E,S),w)),wx=dot(w,x),wy=dot(w,y),wz=dot(w,z),hy=perp(y,w);let t=-s*Math.atan2(dot(cross(h,hy),w),dot(h,hy));if(t<-1.5708)t+=6.28319;return {b:Math.atan2(-wz,Math.hypot(wx,wy)*(wx<0?-1:1)),s:-s*wy,a:Math.atan2(-wy,wx),f:Math.hypot(wx,wy),t,w,wx}}
  // how much further than a person can: nothing inside the comfortable range, then more and more
  strain(k,S,E,W,R){const q=this.wrist(k,S,E,W,R),o=(v,l)=>Math.max(0,v-l),a=Math.asin(cl(q.s,-1,1)),A=o(a,.30)+o(-a,.42),B=o(q.b,.95)+o(-q.b,1.0),C=o(q.t,2.75)+o(-q.t,-.15);if(k==='r'&&this.held==='hand')return 5*A*A;return 5*A*A+3.5*B*B+1.6*C*C+(q.wx<0?1.2*q.wx*q.wx:0)}
  // the elbow goes where his body leaves room for it, and where his wrist does not have to break
  room(k,S,f,p,an,W,R,still){const a=this.arm[k],L=.27,c=Math.cos(an)*L,s=Math.sin(an)*L,b=cross(f,p),At=w=>add(add(add(S,mul(f,c)),mul(p,Math.cos(w)*s)),mul(b,Math.sin(w)*s)),
      low=e=>this.bed?Math.max(0,.615-e[2]):e[1]<-.27?Math.max(0,.845-e[2]):0,e0=At(0),l0=low(e0),
      pen=w=>{const e=w?At(w):e0;let q=0;for(let i=0;i<6;i++){const u=[.62,.85,0,.3,.6,.85][i],P=i<2?lerp(S,e,u):lerp(e,W,u);for(let j=0;j<2;j++){const T_=j?this.hk:this.tk,r=mi(this.M[j?3:1],P),d=this.far(T_,r[0],r[1]-T_.cy,r[2]);if(d>0){const z=d+.012-Math.hypot(r[0],r[1]-T_.cy);if(z>0)q+=z*z}}}const g=low(e)-l0;return (q+(g>0?g*g:0))*15000};
    if(still)return a.phi?At(a.phi):e0;const now=a.phi||0,p0=pen(0),st_=w=>this.strain(k,S,w?At(w):e0,W,R),LS=[st_(-.75),st_(.75)],str=w=>w>.75?Math.max(LS[1],st_(w)):w<-.75?Math.max(LS[0],st_(w)):st_(w); /* for the wrist alone the elbow goes 43 degrees at most: a shoulder has its limits too */ let w=0;
    if(p0<=0&&(!now||pen(now)<=0)){ /* nothing in the way: only the wrist asks, and that is quick to answer */
      if(now||str(0)>.0004){let best=1e9;const try_=v=>{let c=str(v)+(v*v+.4*(v-now)**2)/1.7;if(c<best&&(c+=v?pen(v):0)<best){best=c;w=v}};try_(cl(now,-.9,.9));for(let i=-4;i<5;i++)try_(i*.2);for(let h=.1;h>.01;h/=2)for(const v of [w-h,w+h])try_(v);if(Math.abs(w)<.004)w=0}}
    else{let best=1e9;const C=w=>pen(w)+str(w)+(w*w+.4*(w-now)**2)/1.7;const live=this.sdt!==undefined,c0=live?now:0,q0=live?pen(now):p0;for(const g of [1,-1]){let top=q0;for(let i=g>0?0:1;i<27;i++){const v=c0+g*i*.2;if(Math.abs(v)>2.6)break;const q=pen(v),c=q+str(v)+(v*v+.4*(v-now)**2)/1.7+(live?1.5*Math.max(0,top-Math.max(q,q0)):0);if(q>top)top=q;if(c<best){best=c;w=v}}} /* not through him to the other side */ for(let h=.1;h>.01;h/=2)for(const v of [w-h,w+h]){const c=C(v);if(c<best){best=c;w=v}}if(p0<=0&&Math.abs(w)<.004)w=0}
    if(this.sdt===undefined)a.phi=w;else{const m=this.sdt*(11+1500*(a.in||0));a.phi=now+cl((w-now)*(1-Math.exp(-this.sdt*(24+2200*(a.in||0)))),-m,m)} /* an elbow does not teleport */ if(Math.abs(a.phi)<.002)a.phi=0;a.in=p0>0||a.phi?Math.sqrt(pen(a.phi)/15000):0;return a.phi?At(a.phi):e0} /* in: how much of the arm is still inside him, he has to help with the other one */
  // from the palm back to the shoulder: where the wrist, the shoulder and the line between them are
  plan(k,T_,q,mat){const side=k==='l'?1:-1,J=this.J,L=.27,S0=[J.shoulder[0]*side,J.shoulder[1],J.shoulder[2]],of=R=>[R[0]*.082-R[2]*.0185,R[3]*.082-R[5]*.0185,R[6]*.082-R[8]*.0185];let R=mat?q:qm(q),W=sub(T_,of(R)),C=this.M[1],bend=0,ac=0;
    if(this.tk){const W1=this.out(W,.012,side);if(W1!==W&&len(sub(W1,W))>1e-6){const v0=sub(T_,W),v1=sub(T_,W1),x=cross(v0,v1),s=len(x),g=Math.min(.52,Math.atan2(s,dot(v0,v1)));if(s>1e-7){const n=mul(x,1/s);bend=dot(n,[R[1],R[4],R[7]])*g;R=r3(rotA(n,g),R);W=this.out(sub(T_,of(R)),.012,side)}else W=W1}} /* the heel of the hand lifts, the palm stays, the fingers lie flat again */
    if(J.sb){const g=mid(C,sub(W,mp(C,S0))),D1=len(g)||1,up=ss(-.30,.85,g[2]/D1),fw=ss(.34,.52,D1)*ss(.2,.95,-g[1]/D1);ac=ss(-.04,.28,-J.shoulder[0]-side*g[0])*ss(1.0,.55,g[2]/D1);C=mm(C,about([.022*side,0,1.050],r3(RY(-side*(.30*up+.17*ss(.50,1.,g[2]/D1))),RZ(-side*(.16*fw+.36*ac)))))}
    const S=mp(C,S0);let f=sub(W,S),D=len(f);if(D>2*L*.998){W=add(S,mul(f,2*L*.998/D));D=2*L*.998}D=Math.max(D,.13);f=nz(f);return {side,R,W,C,S,f,D,ac,bend,an:Math.acos(cl(D/(2*L),-1,1))}}
  // if the palm were there: how much of the arm would be inside him, and where should the elbow go
  clash(k,T_,q){const a=this.arm[k],P=this.plan(k,T_,q),p=perp(a.pole||[P.side,.42,-.62],P.f),keep=[a.phi,a.in,this.sdt];a.phi=0;this.sdt=undefined;const E=this.room(k,P.S,P.f,p,P.an,P.W,P.R),o={in:a.in,turn:a.phi!==0,pole:nz(sub(E,add(P.S,mul(P.f,Math.cos(P.an)*.27))))};[a.phi,a.in,this.sdt]=keep;return o}
  armIK(k){
    const J=this.J,M=this.M,a=this.arm[k],b0=k==='l'?24:5,L=.27,off=[.082,0,-.0185],pole=a.pole||[(k==='l'?1:-1),.42,-.62];let P=this.plan(k,a.T,a.q),pp=perp(pole,P.f); /* when the arm points where the elbow should point, that direction turns over at once: the elbow follows at its own speed */
    if(this.sdt!==undefined&&a.pp){const p0=perp(a.pp,P.f),d=Math.atan2(dot(cross(p0,pp),P.f),dot(p0,pp)),m=this.sdt*12;if(Math.abs(d)>m){const Q=rotA(P.f,Math.sign(d)*m);pp=[Q[0]*p0[0]+Q[1]*p0[1]+Q[2]*p0[2],Q[3]*p0[0]+Q[4]*p0[1]+Q[5]*p0[2],Q[6]*p0[0]+Q[7]*p0[1]+Q[8]*p0[2]]}} a.pp=pp;
    const Q0=P.R;let more=0,E=a.hard?0:this.room(k,P.S,P.f,pp,P.an,P.W,P.R,1);
    // what is still too much for the wrist: the hand turns on the spot around the middle of its palm, first flat, then it lifts. something in his fist just rolls in it
    if(!a.hard){const sg=k==='l'?-1:1,so=(v,l,m)=>v>l?v-l-(v-l)/(1+(v-l)/m):0,R0=qm(a.q),tool=k==='r'&&this.held==='hand',z=[R0[2],R0[5],R0[8]],sl=.297,ax=nz(add(mul([R0[0],R0[3],R0[6]],Math.sin(sl)),[R0[1],R0[4],R0[7]],Math.cos(sl))),
      put=c=>{let R=R0;if(c[2])R=r3(rotA(ax,c[2]),R);if(c[0])R=r3(rotA(z,c[0]),R);if(c[1])R=r3(rotA([R[1],R[4],R[7]],c[1]),R);P=this.plan(k,a.T,R,1);E=this.room(k,P.S,P.f,perp(pp,P.f),P.an,P.W,P.R,1)},c=[0,0,0],q0=this.wrist(k,P.S,E,P.W,P.R),fade=ss(-.92,-.45,q0.wx);
      for(let i=0;i<3;i++){const q=i?this.wrist(k,P.S,E,P.W,P.R):q0;let d=0;
        if(tool){const X=[P.R[0],P.R[3],P.R[6]],Y=[P.R[1],P.R[4],P.R[7]],f=add(mul(X,Math.cos(sl)),Y,-Math.sin(sl)),g=add(q.w,ax,-dot(q.w,ax)),l=len(g),was=a.cor?a.cor[2]:0;d=Math.atan2(dot(cross(f,g),ax),dot(f,g));if(!i){if(d-was>3.6)d-=6.28319;else if(was-d>3.6)d+=6.28319}d=(so(d,.60,.25)-so(-d,.60,.25))*ss(.1,.4,l);c[2]=cl(c[2]+d,-2.8,2.8)}
        else{const al=Math.asin(cl(q.s,-1,1)),d1=(so(al,.36,.20)-so(-al,.50,.22))*ss(.15,.5,q.f)*(q.wx<0?-1:1)*sg,d2=so(q.b,1.05,.32)-so(-q.b,1.12,.32);c[0]=cl(c[0]-d1,-.75,.75);c[1]=cl(c[1]+d2,-.85,.85);d=Math.abs(d1)+Math.abs(d2)} if(Math.abs(d)<.002)break;put(c)}
      const o=a.cor||(a.cor=[0,0,0]),v=this.sdt===undefined?1:1-Math.exp(-this.sdt*20);for(let i=0;i<3;i++){const g=c[i]*(i<2?fade:1);o[i]+=(g-o[i])*v;if(Math.abs(o[i])<1e-4)o[i]=0}put(o);more=o[1]}
    E=this.room(k,P.S,P.f,perp(pp,P.f),P.an,P.W,Q0); /* the elbow comes last: it has to know where the wrist really is */
    const {side,R,W,C,S,f,an,ac}=P,bend=P.bend+(a.flat||0)*more;a.ac=ac;if(J.sb)M[J.sb+(side>0?1:0)]=C;
    const u=nz(sub(S,E)),w=nz(sub(W,E)); this.fx[side>0?1:0]=ss(1.50,.62,Math.acos(cl(dot(u,w),-1,1))); const h=nz(cross(u,w)); /* the left arm is a mirror image (y), its elbow closes the same way as the right one */ const hb=[0,1,0],Eb=[-L,0,0];
    const put=(i,Fb,Ft,ob,ot)=>{const r=r3(Ft,tr(Fb));M[i]=new Float64Array([r[0],r[1],r[2],ot[0]-(r[0]*ob[0]+r[1]*ob[1]+r[2]*ob[2]),r[3],r[4],r[5],ot[1]-(r[3]*ob[0]+r[4]*ob[1]+r[5]*ob[2]),r[6],r[7],r[8],ot[2]-(r[6]*ob[0]+r[7]*ob[1]+r[8]*ob[2])])};
    put(b0,fr(J.ua,hb),fr(u,h),Eb,E); put(b0+1,fr([1,0,0],hb),fr(w,h),Eb,E); if(J.sb)this.shoulder(k,C,S,E,u,h); const X=M[b0+3]=new Float64Array([R[0],R[1],R[2],W[0],R[3],R[4],R[5],W[1],R[6],R[7],R[8],W[2]]); const y=[R[1],R[4],R[7]],hy=perp(y,w),an0=Math.atan2(dot(cross(h,hy),w),dot(h,hy)),ang=side>0?(an0<-1.5708?an0+6.28319:an0):(an0>1.5708?an0-6.28319:an0),rt=rotA(w,ang*.55),ht=[rt[0]*h[0]+rt[1]*h[1]+rt[2]*h[2],rt[3]*h[0]+rt[4]*h[1]+rt[5]*h[2],rt[6]*h[0]+rt[7]*h[1]+rt[8]*h[2]]; put(b0+2,fr([1,0,0],hb),fr(w,ht),[0,0,0],W);
    const FA=this.fa||(this.fa=[0,1,2,3,4].map(j=>{const g=J.fingers[j*3],h=J.fingers[j*3+1];return nz(cross(nz(sub(h.p,g.p)),g.a))})); // sideways
    for(let j=0;j<5;j++){let P=X;for(let i=0;i<3;i++){const g=J.fingers[j*3+i],m=side>0?-1:1,p=[g.p[0],g.p[1]*m,g.p[2]];if(i===0&&a.c[j][3]){const v=FA[j];P=mm(P,about(p,rotA(side>0?[-v[0],v[1],-v[2]]:v,a.c[j][3]*D2R)))}P=mm(P,about(p,rotA(side>0?[-g.a[0],g.a[1],-g.a[2]]:g.a,a.c[j][i]*D2R-(i===0&&bend?bend*(j?1:.4):0))));M[b0+4+j*3+i]=P}}
    this.palm[k]=add(W,[R[0]*off[0]+R[2]*off[2],R[3]*off[0]+R[5]*off[2],R[6]*off[0]+R[8]*off[2]]); this.wr[k]=W; this[k+'N']=[R[2],R[5],R[8]]; this[k+'F']=[R[0],R[3],R[6]];
  }
  // between the seam of the sleeve and the elbow: the chest and the collarbone as the sleeve knows them, the arm that only swings, and two steps of its turn
  shoulder(k,C,S,E,u,h){const M=this.M,J=this.J,l=k==='l',T_=(this.tb||(this.tb={r:J.tb,l:J.tb.map((v,i)=>[-1,1,-1,-1,1,-1,1,1,1,-1,1,1][i]*v)}))[k],b=J.sb+(l?7:2),A=M[b+1]=mm(C,T_),u0=md(A,J.ua),x=cross(u0,u),s=len(x),Q=s>1e-6?rotA(x,Math.atan2(s,dot(u0,u))):RX(0); M[b]=mm(M[1],T_);
    const W=M[b+2]=mm(about(S,Q),A),h0=[W[1],W[5],W[9]]; let t=Math.atan2(dot(cross(h0,h),u),dot(h0,h)); this.tau=this.tau||{};this.tau[k]=t; for(let i=1;i<3;i++)M[b+2+i]=mm(about(E,rotA(u,t*i/3)),W)}
  // the closed elbow, the same as in the shader
  elb(p,f){const x=p[0]+.27,y=p[1],z=p[2],d=x*x+y*y+z*z;if(f<=0||d>.045)return;const e=-.64279*x-.76604*z,m=.76604*x-.64279*z,a=.0120*f*Math.exp(-m*m/.00085-y*y/.00050)*ss(.015,.045,e);p[1]*=1-.20*f*Math.exp(-d/.0072);p[0]-=.64279*a;p[2]-=.76604*a}
  // a skinned point and its normal, world space
  // the arm turns around the middle of its joints, the same as in the shader
  arm_(i,p,n,s){const b=this.b,w=this.w,k=i*4,ua=s===1?5:24,sh=this.J.sb&&b[k]>this.J.sb+1;if(!sh&&(b[k]===ua&&w[k]>0||b[k+3]===ua&&w[k+3]>0))return null;const fi=!sh&&b[k+1]>ua+3&&w[k+1]>0;let c=[Math.max(-.27,Math.min(0,p[0])),0,0];if(sh){const t=cl(-.17364818*(p[0]+.27)+.98480775*p[2],0,.27);c=[-.27-.17364818*t,0,.98480775*t]}const jt=q=>{const g=this.J.fingers[q-ua-4];return g?[g.p[0],s===1?g.p[1]:-g.p[1],g.p[2]]:[0,0,0]};
    if(fi){const W0=w[k],W1=w[k+1],W2=w[k+2],W3=w[k+3],k1=W1*W0+1e-4,k2=W2*(W0+W1),k3=W3*(W0+W1+W2);c=mul(jt(b[k+1]),k1);if(W2>0)c=add(c,jt(b[k+2]),k2);if(W3>0)c=add(c,jt(b[k+3]),k3);c=mul(c,1/(k1+k2+k3))}
    const m=[0,0,0,0,0,0,0,0,0,0,0,0];for(let a=0;a<4;a++){const q=w[k+a];if(!q)continue;const X=this.M[b[k+a]];for(let j=0;j<12;j++)m[j]+=X[j]*q} if(fi&&p!==n){const e=Math.max(0,1-(m[0]*m[0]+m[4]*m[4]+m[8]*m[8])),N=this.N,nn=[N[i*3],N[i*3+1],N[i*3+2]];p=add(p,nn,e*(-.0010+.0046*ss(-.2,.7,nn[2])))}
    const x=nz([m[0],m[4],m[8]]),z0=[m[2],m[6],m[10]],z=nz(add(z0,x,-dot(x,z0))),y=cross(z,x),q=v=>add(add(mul(x,v[0]),y,v[1]),z,v[2]);return p===n?q(n):add(mp(m,c),q(sub(p,c)))}
  mo_(i,n){for(const t of this.two)if(i>=t.v0&&i<t.v0+t.n){const k=t.B===52?this.qu[1]:this.qu[0],A=n?this.N:this.P,C=n?t.M:t.Q,j=(i-t.v0)*3;return [0,1,2].map(a=>A[i*3+a]*(1-k)+C[j+a]*k)}return null}
  pt(i){const P=this.P,b=this.b,w=this.w,p=this.bed&&this.mo_(i,0)||[P[i*3],P[i*3+1],P[i*3+2]],o=[0,0,0],s=this.S[i];if(s===1||s===2){this.elb(p,this.fx[s-1]);const q=this.arm_(i,p,null,s);if(q)return add(q,this.at)}for(let a=0;a<4;a++){const k=w[i*4+a];if(!k)continue;const q=mp(this.M[b[i*4+a]],p);o[0]+=q[0]*k;o[1]+=q[1]*k;o[2]+=q[2]*k}return add(o,this.at)}
  nr(i){const P=this.N,b=this.b,w=this.w,p=this.bed&&this.mo_(i,1)||[P[i*3],P[i*3+1],P[i*3+2]],o=[0,0,0],s=this.S[i];if(s===1||s===2){const q=this.arm_(i,p,p,s);if(q)return nz(q)}for(let a=0;a<4;a++){const k=w[i*4+a];if(!k)continue;const q=md(this.M[b[i*4+a]],p);o[0]+=q[0]*k;o[1]+=q[1]*k;o[2]+=q[2]*k}return nz(o)}
  // the nearest piece of him to a point in the world. all: also what he holds in his hand
  near(p,max=.5,all=0){
    const q=sub(p,this.at),P=this.P; let best=max*max,bi=-1; const Z=this.q_||(this.q_=[]);let nq=0;for(let k=0;k<this.nb;k++){const o=this.own[k];if(!o||(this.bed?k===52&&this.held!=='bed':this.v2?k===B0||k===B0+1:k>=B0)&&!(all&&k===this.B.held))continue;const l=mi(this.M[k],q),d=Math.hypot(l[0]-o.c[0],l[1]-o.c[1],l[2]-o.c[2])-o.r;if(d>0&&d*d>best)continue;const z=Z[nq]||(Z[nq]={});nq++;z.o=o;z.l=l;z.d=d} if(this.bed)for(const t of this.two){if(t.B===52&&this.held!=='bed'&&!all)continue;const o=t.at[(t.B===52?this.qu[1]:this.qu[0])>.5?1:0],l=mi(this.M[t.B],q),d=Math.hypot(l[0]-o.c[0],l[1]-o.c[1],l[2]-o.c[2])-o.r;if(d>0&&d*d>best)continue;const z=Z[nq]||(Z[nq]={});nq++;z.o=o;z.l=l;z.d=d} for(let a=1;a<nq;a++)for(let b=a;b>0&&Z[b].d<Z[b-1].d;b--){const z=Z[b];Z[b]=Z[b-1];Z[b-1]=z} for(let a=0;a<nq;a++){const {o,l,d}=Z[a];if(d>0&&d*d>best)break;if(o.g){const w=seek(o.g,o.P||P,l,best);if(w[1]>=0){best=w[0];bi=w[1]}continue}const L=o.l;for(let n=0;n<L.length;n++){const i=L[n]*3,x=P[i]-l[0],y=P[i+1]-l[1],z=P[i+2]-l[2],e=x*x+y*y+z*z;if(e<best){best=e;bi=L[n]}}}
    if(bi<0)return null; let r=null; for(let j=this.ac[bi];j<this.ac[bi+1];j++){const t=this.adj[j]*3,A=this.pt(this.ix[t]),B_=this.pt(this.ix[t+1]),C=this.pt(this.ix[t+2]),c=closest(p,A,B_,C),d=len(sub(p,c.p));if(!r||d<r.d)r={d,p:c.p,t,u:c.u,v:c.v}} if(!r)return null; const i=this.ix[r.t+(r.u>.5?1:r.v>.5?2:0)]; r.kind=this.K[bi];if(r.kind<=1&&this.hc[bi]>120)r.kind=40;r.space=this.S[bi];r.i=bi; r.n=this.attN(r); if(dot(r.n,sub(p,r.p))<0)r.d=-r.d; return r}
  attP(r){if(r.fix)return r.p;const A=this.pt(this.ix[r.t]),B_=this.pt(this.ix[r.t+1]),C=this.pt(this.ix[r.t+2]);return add(add(mul(A,1-r.u-r.v),mul(B_,r.u)),mul(C,r.v))}
  attN(r){if(r.fix)return r.n;const A=this.nr(this.ix[r.t]),B_=this.nr(this.ix[r.t+1]),C=this.nr(this.ix[r.t+2]);return nz(add(add(mul(A,1-r.u-r.v),mul(B_,r.u)),mul(C,r.v)))}
  // the same point on the model at rest: marks on the skin are kept there
  rest(r){if(r.fix)return[900,0,0];const P=this.P,g=i=>{const k=this.ix[r.t+i]*3;return[P[k],P[k+1],P[k+2]]},o=add(add(mul(g(0),1-r.u-r.v),mul(g(1),r.u)),mul(g(2),r.v));return[o[0]+r.space*10,o[1],o[2]]}
  // a world direction, turned into the resting model at that point
  restDir(r,d){const i=this.ix[r.t],b=this.b,w=this.w;let m=0;for(let a=1;a<4;a++)if(w[i*4+a]>w[i*4+m])m=a;return nz(mid(this.M[b[i*4+m]],d))}
  // is it bare skin there, with nothing in front of it?
  open(r){if(this.hc[r.i]>70)return false;const P=this.attP(r),n=this.attN(r),q=this.near(add(P,n,.012),.03,1);return !!q&&q.kind<=1&&q.d>.006}
  spot(rest,space){let best=1e9,bi=0;const P=this.P;for(let i=0;i<this.nv;i++){if(this.S[i]!==space||this.K[i]>1)continue;const e=(P[i*3]-rest[0])**2+(P[i*3+1]-rest[1])**2+(P[i*3+2]-rest[2])**2;if(e<best){best=e;bi=i}}return {t:this.adj[this.ac[bi]]*3,u:this.ix[this.adj[this.ac[bi]]*3+1]===bi?1:0,v:this.ix[this.adj[this.ac[bi]]*3+2]===bi?1:0,space,i:bi}}
}
const B0=52;
// one bone's points in little boxes: the nearest one is found without asking all of them
function cells(l,P){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const i of l)for(let a=0;a<3;a++){const x=P[i*3+a];if(x<lo[a])lo[a]=x;if(x>hi[a])hi[a]=x}const c=Math.max(.010,Math.cbrt((hi[0]-lo[0]+.01)*(hi[1]-lo[1]+.01)*(hi[2]-lo[2]+.01)/l.length*2.5)),n=[0,1,2].map(a=>Math.floor((hi[a]-lo[a])/c)+1),st=new Uint32Array(n[0]*n[1]*n[2]+1),id=new Uint32Array(l.length);l.forEach((i,j)=>{const k=Math.floor((P[i*3]-lo[0])/c)+n[0]*(Math.floor((P[i*3+1]-lo[1])/c)+n[1]*Math.floor((P[i*3+2]-lo[2])/c));id[j]=k;st[k+1]++});for(let i=0;i<st.length-1;i++)st[i+1]+=st[i];const at=st.slice(),it=new Uint32Array(l.length);l.forEach((i,j)=>{it[at[id[j]]++]=i});return {c,lo,n,st,it}}
function seek(g,P,l,best){let bi=-1;const {c,lo,n,st,it}=g;for(let r=c;;r*=2.6){const R=Math.min(r,Math.sqrt(best)),x0=Math.max(0,Math.floor((l[0]-R-lo[0])/c)),x1=Math.min(n[0]-1,Math.floor((l[0]+R-lo[0])/c)),y0=Math.max(0,Math.floor((l[1]-R-lo[1])/c)),y1=Math.min(n[1]-1,Math.floor((l[1]+R-lo[1])/c)),z0=Math.max(0,Math.floor((l[2]-R-lo[2])/c)),z1=Math.min(n[2]-1,Math.floor((l[2]+R-lo[2])/c));
  for(let z=z0;z<=z1;z++){const dz=Math.max(lo[2]+z*c-l[2],0,l[2]-lo[2]-(z+1)*c);for(let y=y0;y<=y1;y++){const dy=Math.max(lo[1]+y*c-l[1],0,l[1]-lo[1]-(y+1)*c),dd=dz*dz+dy*dy;if(dd>=best)continue;for(let x=x0,k=x0+n[0]*(y+n[1]*z);x<=x1;x++,k++){const a=st[k],b=st[k+1];if(a===b)continue;const dx=Math.max(lo[0]+x*c-l[0],0,l[0]-lo[0]-(x+1)*c);if(dd+dx*dx>=best)continue;for(let j=a;j<b;j++){const i=it[j]*3,p=P[i]-l[0],q=P[i+1]-l[1],s=P[i+2]-l[2],e=p*p+q*q+s*s;if(e<best){best=e;bi=it[j]}}}}}
  if(best<=R*R||R<r||x0===0&&y0===0&&z0===0&&x1===n[0]-1&&y1===n[1]-1&&z1===n[2]-1)return [best,bi]}}
export function closest(p,a,b,c){const ab=sub(b,a),ac=sub(c,a),ap=sub(p,a),d1=dot(ab,ap),d2=dot(ac,ap);if(d1<=0&&d2<=0)return{p:a,u:0,v:0};const bp=sub(p,b),d3=dot(ab,bp),d4=dot(ac,bp);if(d3>=0&&d4<=d3)return{p:b,u:1,v:0};const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0){const u=d1/((d1-d3)||1);return{p:add(a,ab,u),u,v:0}}const cp=sub(p,c),d5=dot(ab,cp),d6=dot(ac,cp);if(d6>=0&&d5<=d6)return{p:c,u:0,v:1};const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0){const v=d2/((d2-d6)||1);return{p:add(a,ac,v),u:0,v}}const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const w=(d4-d3)/((d4-d3)+(d5-d6)||1);return{p:add(b,sub(c,b),w),u:1-w,v:w}}const n=1/((va+vb+vc)||1),u=vb*n,v=vc*n;return{p:add(add(a,ab,u),ac,v),u,v}} // (a triangle may have two corners in one place)
// what he hits with lies slanted across his palm, like in a real grip
const slant=(deg,x,z)=>{const c=Math.cos(deg*D2R),s=Math.sin(deg*D2R);return new Float64Array([c,s,0,x,-s,c,0,-.02,0,0,1,z])},NEWS=slant(16,.086,-.0405),POLE=slant(18,.084,-.0275);
export {slerp,qm,q3,mixP,perp,mm,about,I,r3};
