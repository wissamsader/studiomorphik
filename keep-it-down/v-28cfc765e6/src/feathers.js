// feathers. every number a feather needs is worked out from the time alone, so they can fly home again
import * as T from '../lib/three.module.min.js';
import {light,probe,DEF} from './light.glsl.js'; import {lampG} from './man.js'; import {rng} from './books.js';
const R5=7; // rows along the quill
function quill(){const p=[],ix=[];for(let i=0;i<=R5;i++){p.push(-1,i/R5,1,i/R5);if(i<R5){const k=i*2;ix.push(k,k+1,k+3,k,k+3,k+2)}}const g=new T.InstancedBufferGeometry();g.boundingSphere=new T.Sphere(new T.Vector3(0,0,1),9);g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),2));g.setIndex(ix);return g}
const head=/*glsl*/`precision highp float; precision highp int; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 uEye,uFwd; uniform float uTime; out vec3 vP,vN,vA; out vec2 vU; out vec2 vK; ${probe}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);} mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);} mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}`;
const shape=/*glsl*/`vec3 l=vec3(position.x*W,(position.y-.45)*LE,0.); float cy=position.y-.45; float cur=CU*LE; l.z=cur*cy*cy-abs(position.x)*abs(position.x)*W*.30; vec3 n=normalize(vec3(position.x*W*.6/max(W,1e-4),-2.*CU*cy,1.));`;
const vsF=/*glsl*/`in vec2 position; in vec4 a,b; uniform float uT,uBeat,uBeatV,uClr; uniform vec4 uSrc; uniform vec3 uGo;
// how high the thing under it is: bed, night table, chair, floor
float under(vec2 p){ float bx=step(abs(p.x),.585),by=step(-.76,p.y)*step(p.y,1.44); float leg=exp(-p.x*p.x/.075)*smoothstep(-.80,-.55,p.y)*smoothstep(.62,.25,p.y); float h=mix(.012,.615+.205*leg,bx*by); if(abs(p.x+.90)<.22&&abs(p.y-.78)<.21)h=.655; if(abs(p.x-1.12)<.20&&abs(p.y-1.10)<.20)h=max(h,.47); return h; }
void main(){ float t=uT-b.w*uSrc.w; if(t<=0.){gl_Position=vec4(2.,2.,2.,0.);return;}
  float k=2.4+2.2*b.x,ex=1.-exp(-k*t); float z0=a.z*2.-1.,an=a.w*6.2831853,rr=sqrt(max(0.,1.-z0*z0)); vec3 dir=normalize(vec3(rr*cos(an),rr*sin(an),z0)+uGo); float sp=(uSrc.w<.1?1.6+5.*a.x:1.4+13.2*pow(a.x,.46))*length(uGo+vec3(0.,0.,.0001)); vec3 p=uSrc.xyz+vec3(b.x-.5,(b.y-.5)*.6,b.z-.5)*vec3(.34,.22,.22)+dir*sp/k*ex;
  float vt=.20+.34*b.z*b.z+.10*a.y; p.z-=vt*max(0.,t-ex/k); vec2 lim=vec2(1.93,2.02),q=p.xy-vec2(0.,-.48); q=q/pow(1.+pow(abs(q/lim),vec2(5.)),vec2(.2)); p.xy=q+vec2(0.,-.48); float top=2.62-.10*b.x; p.z=p.z>1.6?1.6+(p.z-1.6)/pow(1.+pow((p.z-1.6)/(top-1.6),4.),.25):p.z;
  float w=1.3+1.6*b.x,ph=b.y*6.28; float h=under(p.xy)+.004+.050*a.y*a.y*b.x; float g=smoothstep(.0,.30,p.z-h)*smoothstep(0.,.8,t); p.x+=sin(t*w+ph)*.17*g; p.y+=cos(t*w*.83+ph*1.7)*.13*g; h=under(p.xy)+.004+.050*a.y*a.y*b.x; p.z=max(p.z,h); g=smoothstep(.0,.10,p.z-h);
  float dd=distance(p.xy,vec2(0.,.5)),bt=uBeat-dd*.03; if(bt>0.){ float bv=uBeatV*(.25+b.w*.9)*(g<.5?1.:.35); p.z+=bv*.085*(1.-exp(-14.*bt))*exp(-bt*3.2)*3.; g=max(g,.5*exp(-bt*3.)*smoothstep(0.,.05,bt)); }
  float spin=exp(-t*1.3); mat3 R=rz(b.w*6.28+t*(.9*(b.x-.5))*g)*rx(((sin(t*w+ph+1.)*.85+(b.x>.75?t*3.:0.))*g+spin*(8.*b.y))*step(.001,g)+(1.-g)*(b.y-.5)*.5)*ry((cos(t*w*.7+b.z*6.28)*.8)*g+(1.-g)*(b.z-.5)*.7);
  float S1=.62+.75*a.y*a.y+.2*b.x,LE=.080*S1,W=.0125*S1*(.85+.5*b.z),CU=(.55+.9*b.x)*(b.y>.5?1.:-.6); ${shape}
  vec3 e=p-uEye; float qd=length(e); if(qd<uClr){vec3 lt=e-uFwd*dot(e,uFwd); p+=lt/max(length(lt),.05)*(uClr-qd)*.6+e/max(qd,.06)*max(0.,uClr*.30-qd);}
  float grow=smoothstep(0.,.10,t)*mix(.26,1.,smoothstep(.12,.62,qd)); vP=R*l*grow+p; vN=R*n; vU=vec2(position.x,position.y); vK=vec2(b.x,b.w); vA=ambient(vP,vN)*.62+ambient(vP,-vN)*.38; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const vsS=/*glsl*/`in vec2 position; in vec4 a,b; in vec3 c; uniform float uShow; void main(){ if(b.w>uShow){gl_Position=vec4(2.,2.,2.,0.);return;} float LE=.078*(.6+.7*b.x),W=.0112*(.6+.7*b.x),CU=.9; ${shape} vec3 z=normalize(c+vec3(b.xyz-.5)*.9),x=normalize(cross(vec3(b.y-.5,b.z-.5,.4),z)),y=cross(z,x); mat3 R=mat3(x,y,z); vec3 p=a.xyz+c*.004+y*LE*.32; vP=R*l+p; vN=R*n; vU=position; vK=vec2(b.x,b.y); vA=ambient(vP,vN)*.62+ambient(vP,-vN)*.38; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const fsF=/*glsl*/`precision highp float; precision highp int; precision highp sampler2D; in vec3 vP,vN,vA; in vec2 vU,vK; out vec4 o; uniform vec3 cameraPosition; ${light}${lampG}
void main(){ float y=vU.y,x=abs(vU.x); float w=smoothstep(.04,.20,y)*(.70+.30*smoothstep(.10,.50,y))*sqrt(max(0.,1.-pow(max(0.,(y-.50)/.50),2.3))); float sd=vK.x*31.+sign(vU.x)*2.7,dn=smoothstep(.40,.10,y); float bar=sin((y*30.-x*8.+vK.x*20.)*2.),q1=y-x*.10; float nt=smoothstep(.035,.0,abs(fract(q1*(2.1+1.6*vK.y)+sd)-.5)*.5); float fz=.5+.5*sin(q1*61.+sd*7.)*sin(q1*37.+sd*3.); float e=w*(1.-.34*nt)*(1.-(.035+.40*dn)*fz*smoothstep(.2,1.,x)); float q=.07*(1.-y)+.012; float al=max(smoothstep(0.,-fwidth(x)*1.4-.02,x-e),smoothstep(q+fwidth(x),q,x)*step(.0,y)); if(al<.35)discard;
  vec3 N=normalize(vN),V=normalize(cameraPosition-vP); if(!gl_FrontFacing)N=-N; vec3 c=mix(vec3(.82,.80,.76),vec3(.60,.52,.42),step(.93,vK.x)*.6)*(.88+.12*bar*smoothstep(.1,.5,x)); c=mix(c,vec3(.74,.62,.44),smoothstep(q*1.5,q*.4,x)*.8); float nl=dot(N,S),f=nl*dot(N,V)>0.||nl>0.?1.:.5; float s=windowSun(vP,.02,1.); if(s>0.)s*=manShade(vP+N*.006); vec3 l=near2(vP,N,.55)+near2(vP,-N,.3)*.45; o=vec4(c*(vA+uSunCol*s*(abs(nl)*.75+.12)*f+l),1.); o.rgb=clamp(o.rgb,0.,400.); }`;
const inst=(g,N,seed)=>{const R=rng(seed),a=new Float32Array(N*4),b=new Float32Array(N*4);for(let i=0;i<N;i++){a.set([R(),R(),R(),R()],i*4);b.set([R(),R(),R(),R()],i*4)}g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.setAttribute('b',new T.InstancedBufferAttribute(b,4));g.instanceCount=N;return {a,b}};
const mat=(vs,un)=>new T.RawShaderMaterial({glslVersion:T.GLSL3,defines:{...DEF},vertexShader:head+vs,fragmentShader:fsF,uniforms:un,side:T.DoubleSide});
export class Feathers{
  // small: a handful that leaves the pillow when it hits something
  constructor(shared,N,small=0){this.n=N;const g=quill();inst(g,N,small?5:17);const u=this.U={...shared,uSrc:{value:new T.Vector4(0,.40,1.45,small?.05:.20)},uGo:{value:new T.Vector3(0,-.10,.42)}};if(small){u.uT={value:-1};u.uClr={value:.05};u.uBeat={value:0};u.uBeatV={value:0};this.t0=-99}this.mesh=new T.Mesh(g,mat(vsF,u));this.mesh.frustumCulled=false;this.last=9;this.small=small}
  // the pillow bursts at src. pow: how hard
  // a few hundred of them, long before the pillow bursts
  leak(n,src,T=30){this.U.uSrc.value.set(src[0],src[1],src[2],T);this.U.uGo.value.set(0,-.05,.10);this.mesh.geometry.instanceCount=Math.min(this.n,n)}
  tidy(){this.mesh.geometry.instanceCount=this.n;this.U.uSrc.value.w=.20;this.U.uGo.value.set(0,-.10,.42)}
  drop(pow,src){this.tidy();this.U.uSrc.value.set(src[0],src[1],src[2],this.U.uSrc.value.w);if(this.mesh.geometry.instanceCount)return this.n===8000?24000:this.n;return 0}
  hit(t,src,go,n=this.n){this.t0=t;this.U.uSrc.value.set(src[0],src[1],src[2],.05);this.U.uGo.value.set(...go);this.mesh.geometry.instanceCount=Math.min(this.n,n)}
  tick(t){const k=t-this.t0;this.U.uT.value=k<9&&k>0?k:-1;this.mesh.visible=k>0&&k<9}
}
// feathers that stay on him, so that he ends up looking like a chicken
export class Stuck{
  constructor(shared,N){this.n=N;const g=quill();inst(g,N,29);this.a=g.getAttribute('a');this.a.setUsage(T.DynamicDrawUsage);this.c=new T.InstancedBufferAttribute(new Float32Array(N*3),3);this.c.setUsage(T.DynamicDrawUsage);g.setAttribute('c',this.c);this.U={...shared,uShow:{value:0}};this.mesh=new T.Mesh(g,mat(vsS,this.U));this.mesh.frustumCulled=false;this.mesh.visible=false}
  // choose places: head, cap, shoulders, moustache
  pick(man){const R=rng(77),L=[];const P=man.P,N=man.N,H=man.J.H;let g=0;while(L.length<this.n&&g++<60000){const i=R()*man.nv|0,s=man.S[i],k=man.K[i];if(s===3||k===2||k===3||k===17)continue;const x=P[i*3]-H[0],y=P[i*3+1]-H[1],z=P[i*3+2]-H[2],nz=N[i*3+2],ny=N[i*3+1];const head=s===0&&z>-.06;if(s===0&&!head&&!(P[i*3+2]>.86&&k===16))continue;if(P[i*3+1]<-.5)continue;if(head&&ny>.35)continue;if(!head&&nz<.1&&R()<.6)continue;if(head&&Math.abs(x)<.062&&y<-.05&&z>.105&&z<.175)continue;if(s>0&&R()<.55)continue;if(L.some(j=>Math.hypot(P[j*3]-P[i*3],P[j*3+1]-P[i*3+1],P[j*3+2]-P[i*3+2])<.035))continue;L.push(i)}this.l=L}
  tick(man,T_){const on=T_>.02;this.mesh.visible=on;if(!on)return;if(!this.l)this.pick(man);const a=this.a.array,c=this.c.array;this.l.forEach((i,j)=>{const p=man.pt(i),n=man.nr(i);a[j*4]=p[0];a[j*4+1]=p[1];a[j*4+2]=p[2];c[j*3]=n[0];c[j*3+1]=n[1];c[j*3+2]=n[2]});this.a.needsUpdate=this.c.needsUpdate=true;this.U.uShow.value=Math.min(1,Math.max(0,(T_-.5)/1.2))}
}
