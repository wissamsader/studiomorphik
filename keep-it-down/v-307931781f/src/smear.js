// what moves fast leaves a trace, like on film. a small picture of how far every place has moved since the last one (the camera from the depth, his arms and what he throws as capsules),
// then the longest move of every neighbourhood, then the trace itself. when nothing is fast, nothing is drawn and nothing is paid
import * as T from '../lib/three.module.min.js';
import {add,sub,mp,len} from './man.js';
const SHIFT=new T.Matrix4().makeTranslation(.03,.01,0),NM=12,CAM=.30,OBJ=.80; // how long the shutter is open, as a part of one picture at 60 a second: for turning my head, for things
export function smears(P,m){
  P.vel=m(`uniform sampler2D uZ; uniform mat4 uIV,uPV,uCV; uniform vec2 uNF,uSz,uK; uniform float uR; uniform int uN; uniform vec4 uA[${NM}],uB[${NM}],uX[${NM*3}];
    void main(){ ivec2 b=ivec2(gl_FragCoord.xy)*4,z=ivec2(textureSize(uZ,0))-1; float n=1.; for(int i=0;i<4;i++)n=min(n,texelFetch(uZ,min(b+ivec2(1+(i&1)*2,1+(i>>1)*2),z),0).r); if(n<.0011){o=vec4(0.,0.,-1.,0.);return;}
      vec4 h=uIV*vec4(u*2.-1.,n*2.-1.,1.); vec3 p=h.xyz/h.w,q=p; bool mv=false; for(int i=0;i<uN;i++){ vec3 a=uA[i].xyz,d=uB[i].xyz-a; float t=clamp(dot(p-a,d)/max(dot(d,d),1e-9),0.,1.); vec3 e=p-a-d*t; if(dot(e,e)<uA[i].w*uA[i].w){ vec4 w=vec4(p,1.); q=vec3(dot(uX[i*3],w),dot(uX[i*3+1],w),dot(uX[i*3+2],w)); mv=true; break; } }
      vec4 c=uPV*vec4(p,1.); vec2 v=vec2(0.); if(c.w>1e-4){ vec2 s=c.xy/c.w*.5+.5; v=(u-s)*uK.x; if(mv){ vec4 g=uPV*vec4(q,1.); if(g.w>1e-4)v+=(s-(g.xy/g.w*.5+.5))*uK.y; } }
      v*=uSz*.5; float l=length(v); if(l>uR)v*=uR/l; o=vec4(v,uNF.x*uNF.y/(uNF.y-n*(uNF.y-uNF.x)),mv?1.:0.); }`,{uZ:{value:null},uIV:{value:new T.Matrix4()},uPV:{value:new T.Matrix4()},uCV:{value:new T.Matrix4()},uNF:{value:new T.Vector2()},uSz:{value:new T.Vector2()},uK:{value:new T.Vector2()},uR:{value:40},uN:{value:0},uA:{value:Array.from({length:NM},()=>new T.Vector4())},uB:{value:Array.from({length:NM},()=>new T.Vector4())},uX:{value:Array.from({length:NM*3},()=>new T.Vector4())}});
  P.tmax=m(`uniform sampler2D uV; uniform int uS; void main(){ ivec2 b=ivec2(gl_FragCoord.xy)*uS,z=textureSize(uV,0)-1; vec2 w=vec2(0.); float l=0.; for(int y=0;y<uS;y++)for(int x=0;x<uS;x++){ vec2 v=texelFetch(uV,min(b+ivec2(x,y),z),0).xy; float k=dot(v,v); if(k>l){l=k;w=v;} } o=vec4(w,0.,0.); }`,{uV:{value:null},uS:{value:10}});
  P.nmax=m(`uniform sampler2D uV; void main(){ ivec2 b=ivec2(gl_FragCoord.xy),z=textureSize(uV,0)-1; vec2 w=vec2(0.); float l=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 v=texelFetch(uV,clamp(b+ivec2(x,y),ivec2(0),z),0).xy; float k=dot(v,v); if(k>l){l=k;w=v;} } o=vec4(w,0.,0.); }`,{uV:{value:null}});
  P.trace=m(`uniform sampler2D uA,uZ,uV,uM; uniform vec2 uNF; uniform float uFr;
    float lin(float n){return uNF.x*uNF.y/(uNF.y-n*(uNF.y-uNF.x));}
    float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
    float cone(float d,float v){return clamp(1.-d/v,0.,1.);} float cyl(float d,float v){return 1.-smoothstep(.95*v,1.05*v,d);}
    void main(){ ivec2 ip=ivec2(gl_FragCoord.xy); vec2 sz=vec2(textureSize(uA,0)); vec4 c=texelFetch(uA,ip,0); o=c; float j=ign(gl_FragCoord.xy+uFr*5.588),j2=ign(gl_FragCoord.yx+31.7);
      vec2 w=texture(uM,u+(vec2(j,j2)-.5)*.6/vec2(textureSize(uM,0))).xy; float lw=length(w); if(lw<.7)return; float n0=texelFetch(uZ,ip,0).r; if(n0<.0011)return;
      float zx=lin(n0); vec4 q=texture(uV,u); float lx=max(q.z<0.?lw:length(q.xy),.5),k=1./lx; vec3 s=min(c.rgb,vec3(40.))*k;
      for(int i=0;i<SMP;i++){ float t=mix(-1.,1.,(float(i)+j+.5)/float(SMP)); vec2 y=gl_FragCoord.xy+w*t; vec2 uy=y/sz; if(uy.x<0.||uy.y<0.||uy.x>1.||uy.y>1.)continue; vec4 g=texture(uV,uy); if(g.z<0.&&texelFetch(uZ,ivec2(y),0).r<.0011)continue; float zy=g.z<0.?zx:g.z,d=abs(t)*lw,ly=max(g.z<0.?0.:length(g.xy),.5),e=.05*min(zx,zy)+.004,f=clamp(1.-(zy-zx)/e,0.,1.),b=clamp(1.-(zx-zy)/e,0.,1.);
        float a=f*cone(d,ly)+b*cone(d,lx)+cyl(d,ly)*cyl(d,lx)*2.; s+=min(textureLod(uA,uy,0.).rgb,vec3(40.))*a; k+=a; }
      o=vec4(s/k,c.a); }`.replaceAll('SMP','15'),{uA:{value:null},uZ:{value:null},uV:{value:null},uM:{value:null},uNF:{value:new T.Vector2()},uFr:{value:0}});
  P.pv=new T.Matrix4();P.po=new T.Vector3();P.pq=new T.Quaternion();P.cv=new T.Matrix4();P.shut=1;P.mv=[];
}
export function smearSize(P,w,h,rt){for(const k of ['va','vt','vn','mb'])P[k]?.dispose();const N={minFilter:T.NearestFilter,magFilter:T.NearestFilter},s=Math.max(3,Math.round(h/108));P.ts=s;P.va=rt(Math.ceil(w/4),Math.ceil(h/4),N);P.vt=rt(Math.ceil(w/4/s),Math.ceil(h/4/s),N);P.vn=rt(Math.ceil(w/4/s),Math.ceil(h/4/s),N);P.mb=rt(w,h);P.seen=0}
// gives back the picture to go on with: with traces, or as it was
export function smear(P,cam,fr){const C=P.cv.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse),now=performance.now(),dt=P.sdt||Math.min(.05,Math.max(.004,(now-(P.tl||0))/1000));P.tl=now;
  const d=P.po.distanceTo(cam.position),a=2*Math.acos(Math.min(1,Math.abs(P.pq.dot(cam.quaternion)))),jump=!P.seen||P.lk===1||d>.30||a>.7;P.seen=1;let on=P.shut&&(P.force||(!jump&&(P.mv.length||a*P.h/2/Math.tan(cam.fov*Math.PI/360)>2||d>.0012)));
  let out=P.main.texture;if(on){const k=Math.min(2.2,Math.max(.3,1/60/dt)),U=P.vel.uniforms,R=P.ts*4;U.uZ.value=P.main.depthTexture;U.uIV.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse);U.uPV.value.copy(jump?C:P.pv);if(P.force)U.uPV.value.premultiply(SHIFT);U.uNF.value.set(cam.near,cam.far);U.uSz.value.set(P.w,P.h);U.uK.value.set(CAM*k,OBJ*k);U.uR.value=R;
    const M=P.mv,n=Math.min(NM,M.length);U.uN.value=n;for(let i=0;i<n;i++){const q=M[i];U.uA.value[i].set(q.a[0],q.a[1],q.a[2],q.r);U.uB.value[i].set(q.b[0],q.b[1],q.b[2],0);for(let r=0;r<3;r++)U.uX.value[i*3+r].set(q.X[r*4],q.X[r*4+1],q.X[r*4+2],q.X[r*4+3])}
    P.pass(P.vel,P.va);const t=P.tmax.uniforms;t.uV.value=P.va.texture;t.uS.value=P.ts;P.pass(P.tmax,P.vt);P.nmax.uniforms.uV.value=P.vt.texture;P.pass(P.nmax,P.vn);
    const g=P.trace.uniforms;g.uA.value=P.main.texture;g.uZ.value=P.main.depthTexture;g.uV.value=P.va.texture;g.uM.value=P.vn.texture;g.uNF.value.set(cam.near,cam.far);g.uFr.value=fr%64;P.pass(P.trace,P.mb);out=P.mb.texture}
  P.pv.copy(C);P.po.copy(cam.position);P.pq.copy(cam.quaternion);return out}
// what moved since the last picture. M: bone matrices (3 rows of 4), in his own space
const inv=m=>{const R=[m[0],m[4],m[8],m[1],m[5],m[9],m[2],m[6],m[10]],t=[m[3],m[7],m[11]],p=i=>-(R[i]*t[0]+R[i+1]*t[1]+R[i+2]*t[2]);return[R[0],R[1],R[2],p(0),R[3],R[4],R[5],p(3),R[6],R[7],R[8],p(6)]};
const mm=(a,b)=>{const o=[];for(let r=0;r<3;r++)for(let c=0;c<4;c++)o.push(a[r*4]*b[c]+a[r*4+1]*b[4+c]+a[r*4+2]*b[8+c]+(c===3?a[r*4+3]:0));return o};
const rigid=(q,x)=>{const [a,b,c,w]=q;return[1-2*(b*b+c*c),2*(a*b-c*w),2*(a*c+b*w),x[0],2*(a*b+c*w),1-2*(a*a+c*c),2*(b*c-a*w),x[1],2*(a*c-b*w),2*(b*c+a*w),1-2*(a*a+b*b),x[2]]};
export class Moves{
  list(g,AT){const m=g.m,M=m.M,H=m.J.H,L=[],P=this.o||{},N={};
    // mat now, two ends in the space of the thing, how thick. at: his place in the room
    const put=(id,mat,a,b,r,at=AT)=>{N[id]=Array.from(mat);const o=P[id];if(!o)return;const A=mp(mat,a),B=mp(mat,b),v=Math.max(len(sub(mp(o,a),A)),len(sub(mp(o,b),B)));if(v<.0012||v>.5)return;const X=mm(o,inv(mat));for(let k=0;k<3;k++)X[k*4+3]+=at[k]-(X[k*4]*at[0]+X[k*4+1]*at[1]+X[k*4+2]*at[2]);L.push({a:add(A,at),b:add(B,at),r,X,v})},O=[0,0,0];
    if(g.ch&&g.ch.k>.02&&g.ch.p)put('me',rigid([0,0,0,1],g.ch.p),O,[0,0,.001],.024,O);
    if(g.loose)g.loose.B.forEach((b,i)=>{if(b.show&&(b.hold||b.on&&len(b.v)>.35)&&L.length<5)put('b'+i,rigid(b.q,b.x),O,[0,0,.001],b.r*1.1,O)});
    if(m.held==='hand'||m.held==='both')put('held',M[52],[-.21,0,0],[.21,0,0],.20);
    for(const [k,b,s] of [['r',5,-1],['l',24,1]]){put('h'+k,M[b+3],[.02,0,-.010],[.175,0,-.012],.052);put('f'+k,M[b+1],[-.27,0,0],[-.03,0,0],.060);put('u'+k,M[b],[-.27,0,0],add([-.27,0,0],m.J.ua,.25),.078)}
    put('head',M[3],add(H,[0,.0,.06]),add(H,[0,.0,g.who==='hen'?.46:.20]),.165);
    this.o=N;return L}
}
