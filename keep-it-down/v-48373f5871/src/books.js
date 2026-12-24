import * as T from '../lib/three.module.min.js';
import {light,probe} from './light.glsl.js'; import {Shelves} from './lod.js';
export const G=9.81;
const B=5,ROWS=8,LZ0=.32,LP=.45,UZ0=4.64,UP=.415,CX=5.50,CXU=5.62;
export function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// one book: x thickness -.5..+.5, y from the spine 0..1, z height 0..1. part: 0 spine 1 cover 2 paper edge 3 inner page 4 cover edge
function bookGeo(lite){
  const p=[],n=[],q=[],ix=[]; let k=0;
  const quad=(P,N,part,side)=>{P.forEach((v,i)=>{p.push(...v);n.push(...N);q.push(part,side,[0,1,1,0][i],[0,0,1,1][i])});ix.push(k,k+1,k+2,k,k+2,k+3);k+=4};
  const S=lite?2:4;
  for(let i=0;i<S;i++){const a=-1+2*i/S,b=-1+2*(i+1)/S,f=u=>-(1-u*u); const na=Math.atan2(a*1.1,1),nb=Math.atan2(b*1.1,1);
    const P=[[a*.5,f(a),0],[b*.5,f(b),0],[b*.5,f(b),1],[a*.5,f(a),1]],u=[(a+1)/2,(b+1)/2,(b+1)/2,(a+1)/2]; P.forEach((v,j)=>{const an=(j==0||j==3)?na:nb;p.push(...v);n.push(Math.sin(an),-Math.cos(an),0);q.push(0,0,u[j],[0,0,1,1][j])});ix.push(k,k+1,k+2,k,k+2,k+3);k+=4}
  for(const s of [-1,1]){
    const o=s*.5,flip=P=>s>0?P:[P[1],P[0],P[3],P[2]];
    quad(flip([[o,0,0],[o,1,0],[o,1,1],[o,0,1]]),[s,0,0],1,s);
    if(!lite){const i=s*.38; quad(flip([[o,1,0],[i,1,0],[i,1,1],[o,1,1]]),[0,1,0],4,s); quad(flip([[i,0,1],[o,0,1],[o,1,1],[i,1,1]].map(v=>v)),[0,0,1],4,s); quad(flip([[o,0,0],[i,0,0],[i,1,0],[o,1,0]]),[0,0,-1],4,s)}
    const e=s*(lite?.5:.40),y1=lite?1:.965,z0=lite?0:.014,z1=1-z0;
    quad(flip([[e,y1,z0],[0,y1,z0],[0,y1,z1],[e,y1,z1]]),[0,1,0],2,s); quad(flip([[0,0,z1],[e,0,z1],[e,y1,z1],[0,y1,z1]]),[0,0,1],2,s); if(!lite)quad(flip([[e,0,z0],[0,0,z0],[0,y1,z0],[e,y1,z0]]),[0,0,-1],2,s);
    const m=lite?1:3; for(let i=0;i<m;i++){const a=y1*i/m,b=y1*(i+1)/m; const P=flip([[0,b,z0],[0,a,z0],[0,a,z1],[0,b,z1]]); quad(P,[-s,0,0],3,s); const w=q.length-16; for(let j=0;j<4;j++){q[w+j*4+2]=P[j][1]/y1;q[w+j*4+3]=(P[j][2]-z0)/(z1-z0)}}
  }
  const g=new T.InstancedBufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3)); g.setAttribute('aN',new T.BufferAttribute(new Float32Array(n),3)); g.setAttribute('aQ',new T.BufferAttribute(new Float32Array(q),4)); g.setIndex(ix); return g}
// the shelves, filled the way real ones are: sets of volumes, singles, gaps, a leaning one here and there
export function fill({bays=[-2,6],end=true,back=true,thick=1,seed=11}={}){
  const R=rng(seed),L=[]; const row=(fn,a0,a1,z0,h,yaw,front)=>{let y=a0+.004;
    while(y<a1-.024){const set=1+Math.floor(Math.pow(R(),2.2)*13),id=Math.floor(R()*64),w=(.022+.040*Math.pow(R(),1.5))*thick,hh=h*(.64+.30*R()),d=.17+.10*R(),t=.72+.5*R(),r0=R()*.016;
      if(R()<.05)y+=.03+.10*R();
      for(let i=0;i<set&&y+w<a1;i++){if(set>3&&R()<.035){y+=w;continue} L.push(fn(y+w/2,z0,w*.965,hh*(set>1?1:.97+.03*R()),d,id,t*(.94+.12*R()),r0+R()*.006,0)); y+=w}
      if(R()<.045&&y<a1-.16){const an=.14+.12*R(),w2=.03*thick; L.push(fn(y+w2/2+Math.sin(an)*h*.42,z0,w2,h*.78,.2,Math.floor(R()*64),t,.01,-an)); y+=.10+.06*R()}}};
  for(let k=bays[0];k<=bays[1];k++)for(const s of [1,-1])for(const [z0,pit,cx] of [[LZ0,LP,CX],[UZ0,UP,CXU]])for(let r=0;r<ROWS;r++)for(let c=0;c<3;c++){const y=k*B+.33+c*1.4667; row((yy,z,w,h,d,id,t,o,a)=>({x:s*(cx+.034+o),y:yy,z,w,h,d,id,t,a,f:s>0?0:1,up:z0>4}),y,y+1.4067,z0+r*pit,pit-.035,0)}
  if(end)for(const s of [1,-1])for(const [x0,x1,z0,pit] of [[1.72,5.30,LZ0,LP],[3.10,5.35,UZ0,UP]])for(let r=0;r<ROWS;r++){const c=(x0+x1)/2; for(const [a,b] of [[x0,c-.03],[c+.03,x1]]){const lo=s>0?a:-b,hi=s>0?b:-a; row((xx,z,w,h,d,id,t,o,an)=>({x:xx,y:34.60+o,z,w,h,d,id,t,a:an,f:2,up:z0>4}),lo,hi,z0+r*pit,pit-.035,0);if(back)row((xx,z,w,h,d,id,t,o,an)=>({x:-xx,y:-9.60-o,z,w,h,d,id,t,a:an,f:3,up:z0>4}),lo,hi,z0+r*pit,pit-.035,0)}}
  return L}
const HOME=[-Math.PI/2,Math.PI/2,0,Math.PI];   // turn about Z so the spine looks into the hall (spine points to -Y at rest)
const bookVS=/*glsl*/`
precision highp float; precision highp int;
in vec3 position,aN; in vec4 aQ; in vec4 iA,iB; in vec2 iG;
#ifdef STILL
const vec4 iC=vec4(1e9,0.,0.,0.),iD=vec4(0.),iE=vec4(0.,0.,1.,0.),iF=vec4(0.);
#else
in vec4 iC,iD,iE,iF;
#endif
uniform mat4 viewMatrix,projectionMatrix; uniform vec3 cameraPosition; uniform float uT,uRat,uBeat,uBeatV,uTime,uCreep; uniform vec3 uRad,uEye,uFwd; uniform float uClr; uniform float uMode;
out vec3 vP,vN,vQ; out vec2 vU; flat out vec4 vI; out vec3 vA; out float vAO;
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 aa(vec3 u,float a){float c=cos(a),s=sin(a),t=1.-c;return mat3(t*u.x*u.x+c,t*u.x*u.y+s*u.z,t*u.x*u.z-s*u.y,t*u.x*u.y-s*u.z,t*u.y*u.y+c,t*u.y*u.z+s*u.x,t*u.x*u.z+s*u.y,t*u.y*u.z-s*u.x,t*u.z*u.z+c);}
float h1(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
#ifndef DEPTH
uniform vec3 uSH[27];
vec3 sh9(int o,vec3 n){return max(vec3(0.),uSH[o]*.886227+uSH[o+1]*1.023328*n.y+uSH[o+2]*1.023328*n.z+uSH[o+3]*1.023328*n.x+uSH[o+4]*.858086*n.x*n.y+uSH[o+5]*.858086*n.y*n.z+uSH[o+6]*(.743125*n.z*n.z-.247708)+uSH[o+7]*.858086*n.x*n.z+uSH[o+8]*.429043*(n.x*n.x-n.y*n.y));}
vec3 ambient(vec3 p,vec3 n){float h=p.z; return h<5.?mix(sh9(0,n),sh9(9,n),clamp((h-1.4)/3.6,0.,1.)):mix(sh9(9,n),sh9(18,n),clamp((h-5.)/5.5,0.,1.));}
#endif
void main(){
  // iA home xyz, facing+lean | iB w,h,d, spine id + seed fraction | iC start, slide time, flight time, drag | iD dx,dy,vz, slide length | iE axis, angle | iF yaw, rest kind, wing beat, rest height | iG tint, hash
  float t=uT-iC.x;
#ifdef STILL
  const bool fly=false;
#else
  bool fly=t>0.&&iC.z>0.;
#endif
  float fc=floor(iA.w),lean=(fract(iA.w)-.5)*2.; float side=fc<.5?-1.:fc<1.5?1.:0.; vec3 dir=fc<1.5?vec3(side,0.,0.):vec3(0.,fc<2.5?-1.:1.,0.);
  if(uMode>.5&&!fly){gl_Position=vec4(2.,2.,2.,0.);return;}
  mat3 Rh=rz(fc<.5?-1.5707963:fc<1.5?1.5707963:fc<2.5?0.:3.1415927)*ry(lean); vec3 c=iA.xyz; mat3 R=Rh; float op=0.,ao=1.,rest=0.;
  float seed=iG.y; vec3 sz=iB.xyz;
  if(fly){
    float s=min(t/iC.y,1.),tau=clamp(t-iC.y,0.,iC.z); c+=dir*iD.w*s*s;
    float g=iC.w>.001?(1.-exp(-iC.w*tau))/(1.-exp(-iC.w*iC.z)):tau/iC.z; c.xy+=iD.xy*g; c.z+=iD.z*tau-4.905*tau*tau;
    float f=clamp((max(t-iC.y*.35,0.))/(iC.z+iC.y*.65),0.,1.); mat3 Rr=iF.y<.5?rz(iF.x)*ry(1.5707963*(iF.y<.25?1.:-1.)):iF.y<1.5?rz(iF.x)*rx(1.5707963):rz(iF.x)*rx(-1.5707963);
    R=aa(iE.xyz,iE.w*(1.-f))*Rr;
    float w=smoothstep(.02,.22,f)*smoothstep(1.,.86,f); float ro=iF.y<.5?0.:iF.y<1.5?1.42:1.16; op=w*iF.z*(.52+.48*sin(t*(13.+9.*seed)+seed*40.))+smoothstep(.80,1.,f)*ro;
    float ta=t-iC.y-iC.z; rest=step(0.,ta); if(rest>.5){
      float v=.55+.7*seed,tb=2.*v/9.81; if(ta<tb){c.z+=v*ta-4.905*ta*ta; R=aa(vec3(cos(seed*50.),sin(seed*50.),0.),.22*sin(3.14159*ta/tb))*R;}
      float dd=distance(c.xy,uRad.xy); float bt=uBeat-dd*.0085; float bv=uBeatV*(.35+.9*h1(seed*91.7+floor(uTime*.01)))/(1.+dd*.045); float tl=2.*bv/9.81; if(bt>0.&&bt<tl){c.z+=bv*bt-4.905*bt*bt; R=aa(normalize(vec3(cos(seed*70.),sin(seed*70.),.3)),(.25+.5*seed)*bv*.22*sin(3.14159*bt/tl))*R; op+=(iF.y<.5?.5*step(.6,seed):-.25)*sin(3.14159*bt/tl)*min(1.,bv*.5);}
    }
  }else{ // the ones still standing: they rattle, and creep out
    float k=uRat*(.25+.75*seed); c+=dir*(uCreep*(.012+.085*seed*seed)); c.xy+=vec2(sin(uTime*(61.+30.*seed)+seed*90.),cos(uTime*(53.+40.*seed)+seed*70.))*.0032*k; c.z+=abs(sin(uTime*(47.+20.*seed)+seed*50.))*.007*k;
  }
  op=max(op,0.);
  // the book itself: two halves that swing around the spine
  vec3 p=position,n=aN; float part=aQ.x,sd=aQ.y,w=sz.x,hh=sz.y,d=sz.z,ca=cos(op),sa=sin(op); vec3 l,ln;
  if(part<.5){l=vec3(p.x*w*ca,-.5*w*sa+p.y*w*.24*(1.-.5*sa),p.z*hh);ln=n;}
  else{vec2 q=vec2(p.x*w,p.y*d),e=vec2(q.x*ca+sd*q.y*sa,-sd*q.x*sa+q.y*ca); if(part>2.5&&part<3.5)e+=vec2(-sd*ca,sa)*sin(p.y*3.14159)*.11*sa*d; l=vec3(e,p.z*hh); ln=vec3(n.x*ca+sd*n.y*sa,-sd*n.x*sa+n.y*ca,n.z);}
  vec3 mid=vec3(0.,d*.5,hh*.5),wp=c+Rh*mid+R*(l-mid);
  if(fly){vec3 e=(c+Rh*mid)-uEye; float q=length(e); if(q<uClr){vec3 lt=e-uFwd*dot(e,uFwd); wp+=lt/max(length(lt),.06)*(uClr-q)*.62+e/max(q,.1)*max(0.,uClr*.35-q);}} // nothing blocks the view
  vP=wp; vN=R*ln; vQ=vec3(part,sd,part<.5?p.z:0.); vU=aQ.zw; vI=vec4(iB.w,iG.x,fly?1.:0.,seed); vAO=1.;
  if(!fly){float up=step(4.5,iA.z),pit=up>.5?.415:.45,z0=up>.5?4.64:.32; float r=fract((iA.z+.02-z0)/pit); float zz=clamp((wp.z-iA.z)/(pit-.035),0.,1.); vAO=mix(1.,.30,smoothstep(.45,1.,zz))*(part<.5?1.-.35*abs(p.x*2.)*abs(p.x*2.):part>1.5&&part<2.5?.35:.30);}
  else if(rest>.5)vAO=mix(.55,1.,smoothstep(.0,.30,wp.z))*(n.z>-.5?1.:.5);
#ifndef DEPTH
  vA=ambient(wp,normalize(vN));
#endif
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`;
const bookFS=/*glsl*/`
precision highp float; precision highp int; precision highp sampler2D;
in vec3 vP,vN,vQ; in vec2 vU; flat in vec4 vI; in vec3 vA; in float vAO; out vec4 o;
uniform sampler2D uSp,uGo,uCov,uFs,uFu,uFl; uniform vec3 uFm; uniform vec3 cameraPosition; uniform float uClip;
${light}
void main(){
#ifndef NOCLIP
  if(uClip>.5&&vP.z<.0)discard;
#endif
  float id=floor(vI.x); vec2 cell=vec2(mod(id,32.),floor(id/32.)); vec3 N=normalize(vN); vec3 V=normalize(cameraPosition-vP); vec3 c; float gl=0.,pap=0.; float part=vQ.x;
  vec3 lea=textureLod(uSp,vec2((cell.x+.5)/32.,1.-(cell.y+.36)/2.),4.5).rgb; lea*=lea;
  if(part<.5){vec2 u=vec2((cell.x+.03+.94*vU.x)/32.,1.-(cell.y+(1.-vU.y)*.996+.002)/2.); vec3 s=texture(uSp,u,-.6).rgb; c=s*s; gl=texture(uGo,u,-.6).r;}
  else if(part<1.5){vec3 q=texture(uCov,vU).rgb; c=lea*q.r*1.45; float kd=mod(id*1.7,4.); vec2 ce=abs(vU-.5); gl=q.g*.8*(kd<1.?1.:kd<2.?step(.30,max(ce.x,ce.y*.86)):kd<3.?step(max(ce.x,ce.y*.86),.30)*.8:.0); if(kd>=3.)c*=1.-.35*q.g; c=mix(c,vec3(.62,.40,.13),gl);}
  else if(part<2.5){float ln=.86+.14*sin(vU.x*170.+vU.y*3.); c=vec3(.74,.64,.46)*ln; pap=.4;}
  else if(part<3.5){float q=texture(uCov,vU).b; c=mix(vec3(.80,.72,.56),vec3(.16,.13,.10),(1.-q)*.85); pap=1.;}
  else c=lea*.8;
  c*=vI.y;
  if(!gl_FrontFacing)N=-N;
  vec3 L=vA;
  if(vI.z<.5&&vP.y<34.5&&vP.y>-9.55){ // still on the shelf: the light that was measured in front of it
    float sd=vP.x>0.?0.:.5,up=step(4.5,vP.z); vec2 u=vec2(fract(vP.y/5.)*.5+sd,(up>.5?(vP.z-4.64)/3.32:(vP.z-.32)/3.6)*.5+up*.5); u.x=clamp(u.x,sd+.002,sd+.498); vec3 a=texture(uFs,u).rgb,b=texture(uFu,u).rgb,d=texture(uFl,u).rgb; L=a*a*uFm.x*uSkyW+b*b*uFm.y*uSunW+d*d*uFm.z*uLampW; }
  L*=vAO;
  float nl=dot(N,S); float su=0.; if(vP.x<2.6||vP.z>5.){ su=windowSun(vP,.02+max(0.,(9.-vP.z))*.0035,1.); if(su>0.&&vI.z>.5)su*=bookShade(vP+N*.012);}
  vec3 D=uSunCol*su*(max(nl,0.)+pap*.30*max(-nl,0.)*vec3(1.,.72,.42));
  vec3 H=normalize(V+S); float sp=pow(max(dot(N,H),0.),mix(28.,90.,gl))*mix(.10,1.4,gl); float fr=pow(max(1.-max(dot(N,V),0.),0.),4.);
  vec3 col=c*(L+D)+uSunCol*su*sp*mix(vec3(1.),vec3(1.,.72,.34),gl)*step(0.,nl)*.35+L*(gl*.9*vec3(1.,.74,.36)+fr*.10*(1.-pap));
  o=vec4(clamp(col,0.,400.),1.);
}`;
const depthFS=`precision highp float; out vec4 o; void main(){o=vec4(1.);}`;
export class Books{
  constructor(list,shared,tex,{lite=false,cells=0}={}){
    const N=this.n=list.length; this.list=list; this.U=shared; const a=(k)=>new Float32Array(N*k); this.A=a(4);this.Bb=a(4);this.C=a(4);this.D=a(4);this.E=a(4);this.F=a(4);this.Gg=a(2);
    const R=rng(5); list.forEach((b,i)=>{this.A.set([b.x,b.y,b.z,b.f+.5+b.a/2],i*4);this.Bb.set([b.w,b.h,b.d,b.id+.5],i*4);b.s=R();this.Gg.set([b.t,b.s],i*2);this.C[i*4]=1e9});
    this.dn=new Uint8Array(N); this.dyn=[]; const mk=(geo)=>{const at=(n,arr,k,d)=>{const x=new T.InstancedBufferAttribute(arr,k);if(d){x.setUsage(T.DynamicDrawUsage);this.dyn.push(x)}geo.setAttribute(n,x)}; at('iA',this.A,4);at('iB',this.Bb,4);at('iC',this.C,4,1);at('iD',this.D,4,1);at('iE',this.E,4,1);at('iF',this.F,4,1);at('iG',this.Gg,2);geo.instanceCount=N;return geo};
    this.geo=mk(bookGeo(lite)); const u={...shared,uSp:{value:tex.spines},uGo:{value:tex.gold},uCov:{value:tex.cover},uFs:{value:tex.front_sky},uFu:{value:tex.front_sun},uFl:{value:tex.front_lamp},uFm:{value:tex.frontMax},uMode:{value:0},uClip:{value:0}};
    this.mat=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:bookVS,fragmentShader:bookFS,uniforms:u,side:T.DoubleSide}); this.mesh=new T.Mesh(this.geo,this.mat); this.mesh.frustumCulled=false;
    this.lgeo=lite?this.geo:(()=>{const g=bookGeo(true);for(const k of ['iA','iB','iC','iD','iE','iF','iG'])g.setAttribute(k,this.geo.getAttribute(k));g.instanceCount=N;return g})();
    this.shMat=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:bookVS,fragmentShader:depthFS,uniforms:{...u,uMode:{value:1}},defines:{DEPTH:1},side:T.DoubleSide}); this.shMesh=new T.Mesh(this.lgeo,this.shMat); this.shMesh.frustumCulled=false;
    this.miMat=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:bookVS,fragmentShader:bookFS,uniforms:{...u,uClip:{value:1}},side:T.DoubleSide}); this.miMesh=new T.Mesh(this.lgeo,this.miMat); this.miMesh.frustumCulled=false;
    if(cells){const c=this.cells=new Shelves(this,(defines,clip)=>new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:bookVS,fragmentShader:bookFS,uniforms:clip?{...u,uClip:{value:1}}:u,defines,side:T.DoubleSide}),this.geo);this.mesh=c.on;this.miMesh=c.mi;this.shMesh=c.mv[2];this.mat=c.mv[0].material;this.miMat=c.mv[1].material}
  }
  // the hit. pow 0..1 decides how far it reaches, every number a book needs for its flight is worked out once, here
  drop(pow,src,seed=1,at=0){for(const _ of this.fall(pow,src,seed,1e9,at));return this.count}
  // the same in slices of n books, so that no single picture has to wait for all of them
  // at: when it starts on the books' own clock. whatever lies on the floor already stays there
  *fall(pow,src,seed,n,at=0){
    const R=rng(seed*7919+13),{list,C}=this; let cnt=0,last=0; const reach=pow>=.985?1e9:2.2+Math.pow(pow,1.7)*44,front=20;
    for(let i=0;i<list.length;i++){if(i%n===n-1)yield;const b=list[i],j=i*4;if(this.dn[i]){cnt++;continue}const dx=b.x-src[0],dy=b.y-src[1],dz=b.z-src[2],dist=Math.hypot(dx,dy,dz*.8); const near=1-dist/reach; if(near<=0||R()>Math.min(1,near*3.2+.05)){C[j]=1e9;C[j+2]=0;continue}
      const late=R()<.12; let t0=Math.max(0,dist/front-.20)+R()*.16+(late?.35+R()*2.2:0); const str=(late?.35:1)*(.55+.45*Math.min(1,near*2))*(.6+.4*pow);
      last=Math.max(last,this.launch(i,at+t0,late,str,dy,src,pow,R)-at);cnt++}
    for(const d of this.dyn){d.clearUpdateRanges?.();d.needsUpdate=true} this.count=cnt; this.last=last}
  // the flight of one book: everything it needs is worked out here, once. gives back when it lies still
  launch(i,t0,late,str,dy,src,pow,R){const {list,C,D,E,F}=this,b=list[i],j=i*4,f=b.f;
      const vs=(late?1.2+R()*1.5:5.5+R()*6)*(.6+.5*str); const cx=b.x+(f===0?b.d/2:f===1?-b.d/2:0),yd=f===2?-1:f===3?1:0,cy=b.y-yd*b.d/2,slide=yd?(b.up?.40+.2*R():1.5):(b.up?Math.abs(cx)-5.18+R()*.12:Math.abs(cx)-4.28+R()*.14),t1=2*slide/vs;
      const sx=f===0?-1:f===1?1:0, ex=cx+sx*slide, ey=cy+yd*slide;
      let Lx=(R()+R()+R()-1.5)/1.5*3.9+(-ex)*.10, Ly=ey+(R()-.5)*5+(yd?yd*(1+R()*9):(dy<0?-1:1)*Math.max(0,1-Math.abs(dy)/30)*2.4*str); if(late){Lx=ex*(b.up?.80:.88)+(-ex)*R()*.3;Ly=ey+(R()-.5)*1.2+yd} Lx=Math.max(-4.55,Math.min(4.55,Lx)); if(Ly<src[1]+1.2&&Ly>src[1]-1.5&&Math.abs(Lx)<1.7)Lx=(Lx<0?-1:1)*(1.9+R()*2.2); Ly=Math.max(-9.6,Math.min(33.6,Ly));
      const kr=R(),kind=kr<.5?(R()<.5?.1:.4):kr<.78?1:2; const pile=Math.pow(R(),1.6)*.34*Math.max(.25,1-Math.abs(Lx)/5.2)*Math.min(1,pow*1.1); const Lz=kind<.5?b.w*.5+pile:kind<1.5?b.d*.5+b.w*.62+pile:b.w*.5-b.d*.10+pile;
      const zS=b.z+b.h*.5, top=b.up?12.6:12.0; let H=late?zS+.05+R()*.25+(b.up?.9:0):zS+(b.up?.9:.3)+(top-zS-1)*Math.pow(R(),1.35)*str; H=Math.max(H,Lz+.12); const vz=Math.sqrt(2*G*Math.max(.01,H-zS)),TT=vz/G+Math.sqrt(2*G*(H-Lz))/G;
      const DX=Lx-ex,DY=Ly-ey,main=yd?Math.abs(DY):Math.abs(DX); let k=main>.05?vs/main:.0; k=Math.min(k,3.2); if(k*TT<1.05)k=0; // speed keeps on after the slide, then the air takes it
      this.top_=Math.max(this.top_||0,t0+t1+TT);C[j]=t0;C[j+1]=t1;C[j+2]=TT;C[j+3]=k; D[j]=DX;D[j+1]=DY;D[j+2]=vz;D[j+3]=slide;
      const yaw=R()*6.2832; F[j]=yaw;F[j+1]=kind;F[j+2]=R()<.62?.35+R()*1.0:0;F[j+3]=Lz;
      qh.setFromAxisAngle(Z,HOME[f]);q2.setFromAxisAngle(Y,b.a);qh.multiply(q2); qr.setFromAxisAngle(Z,yaw); if(kind<.5)q2.setFromAxisAngle(Y,Math.PI/2*(kind<.25?1:-1));else q2.setFromAxisAngle(X,Math.PI/2*(kind<1.5?1:-1)); qr.multiply(q2).invert(); q.copy(qh).multiply(qr); if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w); let an=2*Math.acos(Math.min(1,q.w)); const s=Math.sqrt(Math.max(1e-9,1-q.w*q.w)); ax.set(q.x/s,q.y/s,q.z/s); if(s<1e-4)ax.set(1,0,0); const turns=late?0:Math.floor(R()*2.6)*(R()<.5?-1:1); an+=turns*6.2832; E[j]=ax.x;E[j+1]=ax.y;E[j+2]=ax.z;E[j+3]=an; return t0+t1+TT}
  // a few of them, while the round goes on. now: the books' own clock. want(b): how much later this one goes, or nothing at all
  loosen(now,want,src,{max=1e9,seed=1}={}){const R=rng(seed*7919+13),L=[];this.list.forEach((b,i)=>{if(this.dn[i])return;const t=want(b,R);if(t!==null&&t!==undefined)L.push([t,i])});L.sort((a,b)=>a[0]-b[0]);L.length=Math.min(L.length,max);let lo=1e9,hi=-1,end=now;
    for(const [t,i] of L){const b=this.list[i],dy=b.y-src[1];this.dn[i]=1;end=Math.max(end,this.launch(i,now+t,b.up?R()<.45:R()<.8,.30+.35*R(),dy,src,.5,R));lo=Math.min(lo,i);hi=Math.max(hi,i)}
    if(hi>=0)for(const d of this.dyn){d.clearUpdateRanges?.();d.addUpdateRange?.(lo*4,(hi-lo+1)*4);d.needsUpdate=true}this.still=Math.max(this.still||0,end+.4);this.down=(this.down||0)+L.length;return L.length}
  // before everything runs backwards: what fell early flies home together with the others
  rise(at){let any=0;for(let i=0;i<this.n;i++)if(this.dn[i]){this.C[i*4]=at+.35*this.list[i].s;any=1}if(any)for(const d of this.dyn){d.clearUpdateRanges?.();d.needsUpdate=true}}
  // a new day: all of them on the shelf
  tidy(){for(let i=0;i<this.n;i++){this.C[i*4]=1e9;this.C[i*4+2]=0}this.dn.fill(0);this.down=0;this.still=0;for(const d of this.dyn){d.clearUpdateRanges?.();d.needsUpdate=true}}
}
const m=new T.Matrix4(),q=new T.Quaternion(),qh=new T.Quaternion(),qr=new T.Quaternion(),ax=new T.Vector3(),Z=new T.Vector3(0,0,1),Y=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0),q2=new T.Quaternion();
