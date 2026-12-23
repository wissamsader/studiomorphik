// looking from behind: how the mosquito leans and brakes like a small helicopter, where its legs go, and the camera that follows it
import {add,sub,mul,dot,len,nz,cross,lerp,cl,ss,perp,slerp,q3,cols,qm} from './man.js'; import {AT} from './world.js'; import {Moz,U,FEED,NECK} from './moz.js'; import {camQ,BOX,LIM} from './fly.js';
const X=Math.exp,S=Math.sin,C=Math.cos,mix=(a,b,t)=>a+(b-a)*t,wrap=a=>Math.atan2(S(a),C(a)),ID=[0,0,0,1];
const qmul=(a,b)=>{const [x,y,z,w]=a,[p,q,r,s]=b,o=[w*p+x*s+y*r-z*q,w*q-x*r+y*s+z*p,w*r+x*q-y*p+z*s,w*s-x*p-y*q-z*r],l=Math.hypot(...o)||1;return o.map(v=>v/l)},qinv=q=>[-q[0],-q[1],-q[2],q[3]],rot=(q,v)=>{const [x,y,z,w]=q,t=mul(cross([x,y,z],v),2);return add(add(v,t,w),cross([x,y,z],t))};
const face=(y,p)=>[S(y)*C(p),C(y)*C(p),S(p)],pose=(y,p,r)=>{const f=face(y,p),a=[C(y),-S(y),0],b=cross(a,f),c=C(r),s=S(r);return q3(cols(add(mul(a,c),b,-s),f,add(mul(b,c),a,s)))};
// where the feet are (right side). hanging in the air, reaching for the skin, and for the back pair: up in the air while it bites
const AIR=[[[1.02,1.55,-1.20],[.86,1.28,-2.75],[.55,.5,1]],[[1.92,-.20,-1.15],[1.98,-.92,-2.72],[.45,0,1]],[[1.26,-2.38,-.62],[1.66,-4.22,-.30],[.5,-.1,1]]],REACH=[[[1.0,2.25,-1.15],[1.05,3.05,-2.05]],[[1.95,.35,-1.5],[2.15,.55,-3.0]],[[1.35,-2.1,-1.25],[1.75,-3.5,-1.9]]],STAND=[[1.22,1.95],[1.95,-.35]],UP=[[1.12,-2.30,.72],[1.52,-3.72,2.05],[.6,-.1,1]];
export {pose,rot,qmul,qinv,ID,REACH};
export class Chase{
  constructor(w,data,o){this.w=w;this.m=new Moz(w,data,o);this.man=w.man;this.k=0;this.ok=0;this.m.U.uGl.value=o.glow||1;this.cut()}
  near(p,max,all){return this.fly?this.fly.any(p,max,all):this.man.near(p,max,all)}
  // forget everything: the next picture starts from nothing
  cut(){Object.assign(this,{key:null,p:[0,0,0],q:ID,v:[0,0,0],a:[0,0,0],dp:[0,0,0],dq:ID,d0:9,dT:1,cdp:[0,0,0],cdq:ID,c0:9,cT:1,b:[.1,0],bv:[0,0],ab:[-.22,0],av:[0,0],sw:[0,0,0],sv:[0,0,0],hd:[0,0],cy:0,cp:0,L:.6,off:[0,0,0],lag:[0,0,0],cam:null,fold:0,full:0,feet:[0,0,0,0].map(()=>null),reach:0,rub:0,idle:0,thr:0,az:.42,bp:0,pp:0,push:0,ev:[0,0,0],alarm:0,hq:null,hs:0,hz:0,sn:0,el:.44,bk:null,cn:null,kh:0,ep:null,sl:9,sh:0})}
  spring(x,v,to,w,z,h){for(let n=Math.max(1,Math.ceil(h/.012)),d=h/n;n--;)for(let i=0;i<x.length;i++){v[i]+=((to[i]-x[i])*w*w-2*z*w*v[i])*d;x[i]+=v[i]*d}}
  // c: the picture as it would be without me. returns the picture to show
  frame(g,dt,c){this.fly=g.fly;
    if(this.ok===1&&(g.mode!=='play'||g.view)){this.ok=2;const B=qm(c.q);this.m.place(add(c.p,[B[2],B[5],B[8]],.5),ID);this.show(true);return c} // drawn once behind the camera, so that the first switch doesn't stumble
    const to=g.view&&this.ok>1?1:0;if(this.k!==to)this.k=cl(this.k+Math.sign(to-this.k)*dt/(g.mode==='play'?.42:.5));if(this.k<=0){if(this.on){this.on=false;this.m.show(false);this.man.U.uHc.value=0}this.key=null;return c}
    const f=g.fly,t=g.t,h=Math.max(1e-4,dt*g.ts),play=g.mode==='play',dead=g.mode==='dead',key=play?(f.on?'sit':'fly'):dead?'dead':'esc',tall=ss(1.25,.55,g.asp),e=1-Math.pow(1-this.k,3);
    if(this.key==='dead'&&key!=='dead'||!this.key){this.cut();if(key==='fly'||key==='sit'){this.cy=f.yaw;this.cp=f.pitch}} const was=this.key;
    if(dead){this.key='dead';const hold=g.tm<.16;this.show(hold&&g.tm<-.15&&!!was);if(hold&&this.p){const s=ss(-.22,.16,g.tm),b=nz(sub(c.p,this.p)),p=this.clear(add(c.p,b,.085*s),this.p,dt);return {...c,p,near:.006,focus:.20,ap:.00036,bb:0}}this.man.U.uHc.value=0;return c}
    this.show(key==='esc'||e>.20);
    // ---------------------------------------------------------------- where the body wants to be
    let tp,tq,v,n=[0,0,1],P=null;const blood=Math.pow(cl(g.blood/(g.need||100)),.80);this.full+=(blood-this.full)*(1-X(-dt*5));const th=play?g.mind.mine:null,wind=th&&(th.wind||th.hit);this.alarm+=((th?1:0)-this.alarm)*(1-X(-dt*8));
    if(key==='fly'){v=f.v;const y=f.yaw,F=[S(y),C(y),0],R=[C(y),-S(y),0],sp=len(v),vf=dot(v,F),af=dot(this.a,F),al=dot(this.a,R),near=f.nr?Math.max(0,f.nr.d):9;const flare=g.hold?ss(.16,.03,near)*.34:0;
      this.spring(this.b,this.bv,[cl(.10-.17*vf-.020*af+.40*f.pitch*Math.min(1,sp/.6)+flare,-.95,.95),cl(.25*f.wy*(.35+Math.min(1,sp/1.1))+.030*al,-.95,.95)],15,.52,h);const s=f.spin||0;tp=f.p.slice();tq=pose(y+S(t*1.9)*.03+s*.12,this.b[0]+S(s*1.7)*.35+S(t*2.6)*.025,this.b[1]+s*1.4+S(t*2.1+1)*.045);
      this.reach+=((g.hold&&near<.09?ss(.09,.022,near):0)-this.reach)*(1-X(-h*13));this.push=0;if(f.nr)n=f.nr.n}
    else if(key==='sit'){const a=f.on;P=a.P;n=a.n;const tan=perp(f.tan,n);v=[0,0,0];const pu=this.push=a.skin?ss(.06,.80,a.time):0,be=mix(-.08,-.26,pu)+.02*S(t*2.2),hp=mix(-.26,-.56,pu),hz=mix(1.98,1.46,pu)+.26*this.full+(g.sip?.022*S(this.pp*2):0),q=[0,FEED[1]-NECK[1],FEED[2]-NECK[2]],My=NECK[1]+q[1]*C(hp)-q[2]*S(hp),Mz=NECK[2]+q[1]*S(hp)+q[2]*C(hp),fw=add(mul(tan,C(be)),n,S(be)),up=add(mul(n,C(be)),tan,-S(be)),r=cross(fw,up),j=wind?.00010:.00003*this.alarm;
      tp=add(add(P,n,hz*U),tan,-(My*C(be)-Mz*S(be)+mix(1.02,.40,pu))*U);tp=add(tp,[S(t*71)*j,S(t*83+1)*j,S(t*77+2)*j]);tq=q3(cols(r,fw,up));this.hp=hp;this.b=[.1,0];this.bv=[0,0];this.reach=1}
    else{ // the camera leads (title, his scream, the way back) and I fly along
      const B=qm(c.q),F=[-B[2],-B[5],-B[8]],y=Math.atan2(F[0],F[1]),p0=this.ep||c.p,cv=mul(sub(c.p,p0),1/Math.max(dt,1e-3));this.ep=c.p.slice();if(len(cv)<9&&this.key==='esc')this.ev=lerp(this.ev,cv,1-X(-dt*7));const l=rot(qinv(c.q),this.ev),big=g.mode==='title';let o=big?lerp([.0262,-.0012,-.0630],[.0080,-.0100,-.098],tall):lerp([.0175,-.0085,-.082],[.0060,-.0125,-.120],tall);
      const u=g.u??-1,blow=(g.mode==='win'||g.mode==='won')&&u>0?X(-u*1.1)*Math.min(1,u*9):0;o=[o[0]+cl(-l[0]*.008,-.012,.012)+S(t*1.3)*.0030+blow*S(t*31)*.008+.050*(1-e),o[1]+cl(-l[1]*.007,-.007,.009)+S(t*2.3)*.0022+blow*(.010+S(t*27)*.006)-.055*(1-e),o[2]+cl(l[2]*.004,-.012,.030)+blow*.022+.050*(1-e)];
      tp=add(c.p,rot(c.q,o));v=this.ev;const Fh=[S(y),C(y),0],Rh=[C(y),-S(y),0],vf=cl(dot(v,Fh),-2,2),af=cl(dot(this.a,Fh),-14,14);let yy=y+(big?-.50:.10)+S(t*.7)*.10;if(big&&g.P){const w=sub(g.P.face(this.man),tp);yy=Math.atan2(w[0],w[1])+.16*S(t*.6)+.22}
      this.spring(this.b,this.bv,[cl(.10-.13*vf-.016*af,-.8,.8),cl(.22*dot(v,Rh)+.012*cl(dot(this.a,Rh),-20,20),-.8,.8)],11,.5,h);tq=pose(yy+blow*S(t*23)*.5,this.b[0]+S(t*2.1)*.04+blow*(.5+S(t*29)*.5),this.b[1]+S(t*1.7)*.07+blow*S(t*19)*.9);this.push=0;this.reach*=X(-h*6)}
    // the old place melts into the new one
    if(key!==this.key){if(this.key){this.dp=sub(this.p,tp);this.dq=qmul(this.q,qinv(tq));this.d0=0;this.dT=key==='sit'?.26:this.key==='sit'?.17:.75;if(len(this.dp)>1.5){this.d0=9}}}
    this.d0+=h;const k0=1-ss(0,1,this.d0/this.dT);this.p=add(tp,this.dp,k0);this.q=k0>0?qmul(slerp(ID,this.dq,k0),tq):tq;
    // what pulls at it
    {const d=mul(sub(v,this.v),1/h),l=len(d);this.a=lerp(this.a,l>26?mul(d,26/l):d,1-X(-h*16));this.v=v.slice()} const M=this.m;M.place(this.p,this.q);const ab=M.dirIn(this.a),vb=M.dirIn(v),gz=M.dirIn([0,0,-1]);
    this.move(g,key,dt,h,t,n,P,ab,vb,gz,wind);
    // ---------------------------------------------------------------- the camera
    let cp,cq,fov,near=.012,focus=c.focus,ap=c.ap*.75;
    if(key==='fly'){if(this.key!=='fly'&&this.key!=='sit'){this.cy=f.yaw;this.cp=f.pitch}else if(this.key==='sit'&&this.cam){const F=rot(this.cam.q,[0,0,-1]);this.cy=Math.atan2(F[0],F[1]);this.cp=Math.asin(cl(F[2],-1,1))}
      const kk=1-X(-dt*9.5);this.cy+=wrap(f.yaw-this.cy)*kk;this.cp+=(f.pitch*.94-this.cp)*kk;const F=face(this.cy,this.cp),R=[C(this.cy),-S(this.cy),0],Uc=cross(R,F),sp=f.spd,D=mix(.062,.094,tall)*(1+.12*Math.min(1,sp/1.7)+.32*Math.min(1,this.thr)),hh=mix(.0112,.0185,tall)*(1+.2*Math.min(1,this.thr));this.thr+=((th?1:0)-this.thr)*(1-X(-dt*(th?6:2.5)));
      this.lag=lerp(this.lag,mul(this.a,-.00085),1-X(-dt*9));const ll=len(this.lag);if(ll>.012)this.lag=mul(this.lag,.012/ll); const d=f.nr?Math.max(0,f.nr.d):.6;this.L=mix(this.L,cl(d*1.15,.11,1.2),1-X(-dt*6));
      cp=add(add(add(this.p,F,-D),Uc,hh),this.lag);cp=this.clear(cp,this.p,dt);const T=add(this.p,f.fwd(),this.L);fov=mix(54,66,tall)+sp*3;cq=this.aim(cp,T,this.p,add(Uc,R,S(this.b[1]*.20)),fov,g.asp,.50,.50);const e2=len(sub(cp,g.P.face(this.man)));focus=cl(Math.min(d*1.25+D,e2-.06),.10,3);ap=.00055}
    else if(key==='sit'){const lk=[g.ptr[0],g.ptr[1]];if(this.key!=='sit'){this.cn=n;this.hq=null;this.kh=0;const b=this.cam&&this.key==='fly'?sub(this.cam.p,P):mul(f.tan,-1),t0=perp(f.tan,n);this.bk=len(sub(b,mul(n,dot(b,n))))>.004?perp(b,n):mul(t0,-1);this.az=this.side(P,n,t0,cross(t0,n));this.hs=0;this.el=cl(Math.asin(cl(dot(nz(b),n),-1,1)),.2,.8)}n=this.cn=nz(lerp(this.cn,n,1-X(-dt*11)));const tan=perp(f.tan,n),r=cross(tan,n),w=.45*ss(-.6,0,n[2]),up=nz(add(mul(n,1-w),[0,0,1],w));this.thr+=((th?1:0)-this.thr)*(1-X(-dt*(th?6:2.2)));const hq=th?th.Q?th.Q():th.W?th.W():add(AT,this.man.palm[th.k]):null,far=!!hq&&len(sub(hq,P))>.10;if(far)this.hq=hq;this.kh+=((far?1:0)-this.kh)*(1-X(-dt*(far?6:2.2)));const k2=ss(0,1,this.kh);
      const B0=add(P,n,.0062);const az=this.az+cl(lk[0]*.55,-.55,.55);let to=add(mul(tan,-C(az)),r,S(az)),qk=3.6;if(far){const q=nz(sub(this.hq,B0)),fl=sub(q,mul(n,dot(q,n)));if(len(fl)>.28){const b=mul(nz(fl),-1),s=cross(n,b);if(!this.hs)this.hs=dot(this.bk,s)>=0?1:-1;to=add(mul(b,C(.42)),s,S(.42)*this.hs)}qk=6.5}else this.hs=0;this.bk=this.turn(this.bk,to,n,qk,8,dt);
      const el=mix(this.el+=(mix(.44+.12*this.full+cl(-lk[1]*.22,-.2,.2),.17,k2)-this.el)*(1-X(-dt*7)),.62,this.hz),hz=this.hz+=((th&&th.hit?1:0)-this.hz)*(1-X(-dt*24)),D=mix(.046,.060,tall)*(1+.14*this.full)+.038*k2+.105*hz,bk=this.bk,B=add(add(P,n,.0062),tan,-.0050);
      cp=add(add(B,bk,C(el)*D),n,S(el)*D);cp=this.clear(cp,B,dt,n);const T0=add(add(B,n,.0030),tan,.0040);let T=T0;if(this.hq&&k2>0)T=add(cp,lerp(nz(sub(T0,cp)),nz(sub(this.hq,cp)),.88*k2));fov=mix(50,62,tall)+13*k2;cq=this.aim(cp,T,T0,up,fov,g.asp,mix(.5,.36,tall),.45);focus=this.fo=mix(this.fo||.1,th?.17:.095,1-X(-dt*5));ap=mix(.00050,.00036,k2)}
    else{cp=c.p;cq=c.q;fov=c.fov;near=Math.min(c.near,.012);this.off=[0,0,0];ap=c.ap*(g.mode==='title'?1.7:1)}
    if(key!==this.key){if(this.key&&this.cam){this.cdp=sub(this.cam.p,cp);this.cdq=qmul(this.cam.q,qinv(cq));this.cf=this.cam.fov-fov;this.c0=0;this.cT=key==='sit'?.50:this.key==='sit'?.34:key==='fly'?.85:.01;if(len(this.cdp)>1.5||this.cT<.05)this.c0=9}this.key=key}
    this.c0+=dt;const k1=1-ss(0,1,this.c0/this.cT);if(k1>0){cp=add(cp,this.cdp,k1);cq=qmul(slerp(ID,this.cdq,k1),cq);fov+=this.cf*k1;near=.006}
    if(key!=='esc'){cp=this.sight(this.apart(this.over(cp,this.p),this.p),this.p,dt,th&&th.hit);near=Math.min(near,len(sub(cp,this.p))*.3)}
    if(key!=='esc'){const F=rot(cq,[0,0,-1]);cq=this.aim(cp,add(cp,F),this.p,rot(cq,[0,1,0]),fov,g.asp,key==='sit'?mix(.62,.40,tall):.62,key==='sit'?.46:.56)}
    this.man.U.uHc.value=len(sub(cp,this.p))*.80*e;this.cam={p:cp,q:cq,fov}; if(e<1&&key!=='esc'){cp=lerp(c.p,cp,e);cq=slerp(c.q,cq,e);fov=mix(c.fov,fov,e);near=.0036;focus=mix(c.focus,focus,e);ap=mix(c.ap,ap,e)} const o=this.w.p;o.own=.7;return {p:cp,q:cq,fov,near,focus,ap,bb:0}}
  show(on){if(on!==this.on){this.on=on;this.m.show(on)}}
  // turn the flat direction b towards w, around n: a share of the way, never faster than max
  turn(b,w,n,rate,max,dt){b=perp(b,n);w=perp(w,n);let a=Math.atan2(dot(cross(b,w),n),dot(b,w));if(Math.abs(a)>2.4&&this.sn)a=Math.abs(a)*this.sn;else this.sn=Math.sign(a);a=cl(a*(1-X(-dt*rate)),-max*dt,max*dt);return nz(add(mul(b,C(a)),cross(n,b),S(a)))}
  // look at T, but only so far that I stay in the picture
  aim(cp,T,me,up,fov,asp,lx,ly){const a=nz(sub(T,cp)),b=nz(sub(me,cp)),k=Math.tan(fov*Math.PI/360),q=u=>camQ(lerp(a,b,u),up),ok=z=>{const v=rot(qinv(z),b);return v[2]<-.05&&Math.abs(v[0]/(-v[2]*k*asp))<=lx&&Math.abs(v[1]/(-v[2]*k))<=ly};let z=q(0);if(ok(z))return z;let lo=0,hi=1;for(let i=0;i<11;i++){const m=(lo+hi)/2;ok(q(m))?hi=m:lo=m}return q(hi)}
  // not into his skin, his desk or a wall. what is in the way pushes the camera, softly
  clear(c,from,dt,n=null){let q=c.slice();for(let i=0;i<2;i++){const r=this.near(q,.05);if(r&&r.d<.024)q=add(q,r.n,Math.min(.05,.024-r.d))}{const m=lerp(from,q,.55),r=this.near(m,.03);if(r&&r.d<.012)q=add(q,r.n,Math.min(.03,(.012-r.d)*1.8))}
    for(const b of BOX){const w=.014,o=[q[0]-b[0]+w,b[1]+w-q[0],q[1]-b[2]+w,b[3]+w-q[1],q[2]-b[4]+w,b[5]+w-q[2]];if(Math.min(...o)<=0)continue;let j=-1,m=9;o.forEach((x,i)=>{if(x<m&&!(i===4&&b[4]<0)){m=x;j=i}});q[j>>1]+=j&1?m:-m}
    for(let k=0;k<3;k++)q[k]=cl(q[k],LIM[k*2]+(k===2?.008:.012),LIM[k*2+1]-.012);const d=sub(q,c),up=len(d)>len(this.off);this.off=lerp(this.off,d,1-X(-dt*(up?26:7)));return add(c,this.off)}
  // never through the desk or the mattress, not even for one picture while the view swings from sitting to flying: the line between us bends over the edge
  over(c,me){const b=BOX[0];let o=-9;for(let k=0;k<3;k++)o=Math.max(o,b[k*2]-me[k],me[k]-b[k*2+1]);if(o<=.0005)return c;const w=Math.min(.013,o*.6);let lo=0,hi=1,ax=2,sg=1;
    for(let k=0;k<3;k++){const d=me[k]-c[k],x=b[k*2]-w,y=b[k*2+1]+w;if(Math.abs(d)<1e-7){if(c[k]<=x||c[k]>=y)return c;continue}const u=(x-c[k])/d,v=(y-c[k])/d;lo=Math.max(lo,Math.min(u,v));if(Math.max(u,v)<hi){hi=Math.max(u,v);ax=k;sg=d>0?1:-1}if(lo>=hi)return c}
    if(hi>=1)return c;const q=c.slice();q[ax]+=((sg>0?b[ax*2+1]+w:b[ax*2]-w)-(c[ax]+(me[ax]-c[ax])*lo))/(1-lo);if(ax<2){const d=sub(q,me),h=Math.hypot(d[0],d[1]),m=.05;if(h<m)q[2]=Math.max(q[2],me[2]+Math.sqrt(m*m-h*h))}return q}
  // never through my own body: when the camera has to change sides it goes over my back
  apart(c,me){const r=sub(c,me),d=len(r),m=.040;if(d>=m)return c;const q=add(r,[0,0,1],(m-d)*1.1),l=len(q)||1;return add(me,q,(.030+6.25*d*d)/l)}
  // something solid between us (his arm, his pillow, a fold)? then come in front of it: in quickly, back out slowly. not while he strikes: that hand is what you came to see
  sight(c,me,dt,hit){const d=sub(c,me),L=len(d);if(L<.0285)return c;const u=mul(d,1/L);let s=hit?9:.015;while(s<L){const r=this.near(add(me,u,s),.045,1),e=r?r.d:.045;if(e<.0015)break;s+=Math.max(.005,e*.85)}
    const A=s<L?Math.max(.0285,s-.006):9;if(A<this.sl+.002)this.sh=.24;else this.sh-=dt;if(A<this.sl){const o=Math.min(this.sl,L);this.sl=o+(A-o)*(1-X(-dt*34))}else if(this.sl<L&&this.sh<=0)this.sl+=(Math.min(A,L*1.02)-this.sl)*(1-X(-dt*4));if(this.sl>=L*.997){this.sl=9;return c}return add(me,u,this.sl)}
  // sitting: look over its right or its left shoulder, wherever there is room
  side(P,n,tan,r){const at=s=>{const q=add(add(add(P,tan,-C(.45)*.066),r,S(.45)*.074*s),n,.036),a=this.near(q,.05);return a?a.d:.05};const a=at(1),b=at(-1),c=this.cam?dot(sub(this.cam.p,P),r):0;return (Math.abs(a-b)<.012?(c>=0?1:-1):a>b?1:-1)*.46}
  // from the middle of the picture to the pointer, measured where I fly and not where the camera is
  steer(g){const q=g.eye.q,f=g.fly,k=Math.tan(g.eye.fov*Math.PI/360),F=rot(q,[0,0,-1]),T=add(f.p,f.fwd(),this.L),w=rot(q,[g.ptr[0]*k*g.asp,g.ptr[1]*k,-1]),s=Math.max(.05,dot(sub(T,g.eye.p),F)),x=sub(add(g.eye.p,w,s),f.p),l=len(x)||1;return[wrap(Math.atan2(x[0],x[1])-f.yaw),Math.asin(cl(x[2]/l,-1,1))-f.pitch]}
  // ------------------------------------------------------------------ legs, belly, head, wings
  move(g,key,dt,h,t,n,P,ab,vb,gz,wind){const M=this.m,Un=M.U,sit=key==='sit',f=g.fly,fast=cl(len(vb)/1.7);
    // the belly hangs, swings, and gets heavy
    const w=this.full,om=mix(10,6.5,w);this.spring(this.ab,this.av,sit?[mix(-.16,-.05,this.push)-.10*w,0]:[cl(-.52-.22*w-this.b[0]*.8+(key==='fly'?-f.pitch*.35:0)-ab[2]*.012+ab[1]*.012,-1.25,.35),cl(-(f.wy||0)*.10*(key==='fly'?1:0)+ab[0]*.014+gz[0]*.35,-.7,.7)],om,.32,h);this.pp+=h*(g.sip&&sit?15:0);Un.uAb.value.set(this.ab[0],-.16-.12*w+S(t*1.9)*.03+cl(this.av[0]*-.03,-.25,.25),this.ab[1],w);Un.uAp.value.set(g.sip&&sit?1:0,this.pp,0,0);
    // the head stays level while the body tilts
    const hy=sit?.10*S(t*.9)*(1-this.push):cl((g.hold&&key==='fly'?this.ax||0:0)*.5+S(t*.8)*.10,-.6,.6),hp=sit?this.hp:cl(-this.b[0]*.55+(key==='fly'?cl((this.ay||0)*.4+f.pitch*.3,-.35,.35):0)-.05,-.6,.6),kh=1-X(-h*12);this.hd[0]+=(hy-this.hd[0])*kh;this.hd[1]+=(hp-this.hd[1])*(sit?1:kh);const [a,b]=this.hd,cy=C(a),sy=-S(a),cx=C(b),sx=S(b),R=[cy,-sy*cx,sy*sx,sy,cy*cx,-cy*sx,0,sx,cx],hd=p=>{const q=[p[0],p[1]-NECK[1],p[2]-NECK[2]];return[R[0]*q[0]+R[1]*q[1]+R[2]*q[2],NECK[1]+R[3]*q[0]+R[4]*q[1]+R[5]*q[2],NECK[2]+R[6]*q[0]+R[7]*q[1]+R[8]*q[2]]};{const o=hd([0,0,0]);Un.uHd.value.set(R[0],R[1],R[2],o[0],R[3],R[4],R[5],o[1],R[6],R[7],R[8],o[2],0,0,0,1)}
    // legs dangle behind every move
    this.spring(this.sw,this.sv,[cl(-vb[0]*.40-ab[0]*.045,-1.3,1.3),cl(-vb[1]*.62-ab[1]*.045,-1.5,1.1),cl(-vb[2]*.40-ab[2]*.035,-.9,1.1)],11,.30,h);const sw=this.sw,rc=this.reach;
    this.idle=key==='fly'&&!g.hold&&len(vb)<.25||key==='esc'&&g.mode==='title'?this.idle+dt:0;const rubT=this.idle>.9&&S(t*.55+1)>-.35?1:0;this.rub+=(rubT-this.rub)*(1-X(-dt*5));
    for(let l=0;l<6;l++){const s=l&1?-1:1,i=l>>1,m=v=>[v[0]*s,v[1],v[2]];
      if(sit&&i<2){this.foot(l,i,s,n,h,t,wind)}
      else if(sit){const q=S(t*1.6+l)*.10,j=wind?S(t*60+l)*.05:0,u=ss(.05,.55,f.on.time),A0=REACH[2][0],E0=REACH[2][1],A=lerp(A0,UP[0],u),E=lerp(E0,UP[1],u);M.leg(l,m([A[0]+q*.4,A[1],A[2]+q+j]),m([E[0]+q,E[1]+q*.6,E[2]+q*1.6+j*2]),m(UP[2]),.34)}
      else{this.feet[l]=null;const z=AIR[i],r=REACH[i],kp=[.85,1,1.12][i],wo=S(t*1.7+l*1.9)*.07;let A=lerp(z[0],r[0],rc),E=lerp(z[1],r[1],rc),po=z[2];A=[A[0]*s,A[1]+wo*.5,A[2]+wo];E=[E[0]*s,E[1]+wo,E[2]+wo*1.8];A=add(A,sw,.42*kp);E=add(E,sw,.95*kp);
        if(i===0&&this.rub>.01){const k=this.rub,o=S(t*17)*.17*s;A=lerp(A,[.50*s,2.02+o*.6,-.62],k);E=lerp(E,[-.05*s,2.62+o*1.4,-.72+.05*s],k)}
        M.leg(l,A,E,m(po),i===2?-.10+.25*rc:.22*(1-rc))}}
    // feelers, palps, needle
    const al=this.alarm,wv=cl(vb[1]*.16+ab[1]*.010,-.3,.42);for(const s of [1,-1]){const q=[];for(let i=0;i<6;i++){const u=i/5,z=S(t*(5+s*.6)+u*2.2)*.035*u*(1+2*al);q.push(hd([s*(.125+.60*Math.pow(u,1.15)),1.40+1.22*u-(.30+wv)*u*u-al*.25*u*u,-.005+(.42+.42*al)*u+.16*u*u+z]))}M.strand(s>0?6:7,q,[0,-.5,.86]);const p=[];for(let i=0;i<6;i++){const u=i/5;p.push(hd([s*(.095+.055*u),1.40+.62*u,-.225-.075*u-.03*u*u]))}M.strand(s>0?8:9,p,[0,.2,1])}
    const mo=hd(FEED),LN=2.15;let N_=[],Sx=[];if(sit&&f.on.skin){const c=M.in(P),d=sub(c,mo),D=len(d),bow=Math.sqrt(Math.max(0,LN*LN-D*D))*.40,B=nz(perp([0,-1,-.30],nz(d)));for(let i=0;i<6;i++){const u=i/5;N_.push(add(lerp(mo,c,u),B,bow*S(Math.PI*Math.pow(u,.85))));Sx.push(add(lerp(mo,add(c,nz(d),.12),u),B,.05*S(Math.PI*u)))}}else{const d=sub(hd(add(FEED,[0,.93,-.36])),mo),dn=nz(d);for(let i=0;i<6;i++){const u=i/5,q=add(add(mo,dn,LN*u),sw,.05*u*u);q[2]-=.12*u*u*(1-rc);N_.push(q);Sx.push(add(mo,dn,.2*u))}}
    M.strand(10,N_,[1,0,.05]);M.strand(11,Sx,[1,0,.05]);Un.uSty.value=sit?this.push:0;Un.uFlow.value+=((g.sip&&sit?1:0)-Un.uFlow.value)*(1-X(-dt*8));
    // wings: a shimmer in the air, folded on the back when it sits, half open when the hand is up
    const fo=sit&&f.on.time>.16?(wind?.55:1):0;this.fold+=(fo-this.fold)*(1-X(-h*(fo>this.fold?16:30)));const W=ss(0,1,this.fold),A=mix(.80,1.02,fast);this.bp+=h*(47+9*fast);Un.uBeatP.value=this.bp;for(let k=0;k<4;k++)for(const s of [0,1]){const p=this.bp+k*1.571+s*.35,x=S(p),z=C(p),tw=wind?S(t*90+s)*.10*(1-W):0;Un.uWg.value[k+s*4].set(mix(-.08+A*x,-1.36+tw,W),mix(.17+.10*Math.abs(x)+.05*fast,.045+.17*w+(s?0:.018)-.10*this.ab[0],W),mix(.75*z,.10,W),k?(1-W)*.23:mix(.23,1,W))}Un.uFan.value.set(-.08,A,.22+.05*fast,1-W);
    // the skin close to it: warm light from below, and a soft dark spot under it
    const d=sit?0:key==='fly'&&f.nr?Math.max(0,f.nr.d):9,close=ss(.055,.008,d);Un.uSk4.value.set(n[0],n[1],n[2],close);const q=sit?add(P,n,.004):add(this.p,n,-.004),ua=this.w.u.uMzA.value;ua.set(q[0],q[1],q[2],.62*ss(.06,.010,d))}
  // four feet stand on him, wherever he moves. when it turns they make small steps
  foot(l,i,s,n,h,t,wind){const skin=this.fly.on&&this.fly.on.skin,M=this.m,man=this.man,nb=nz(M.dirIn(n)),D=STAND[i];let F=this.feet[l];
    const want=()=>{let g0=M.out([D[0]*s,D[1],-1.55]);let r=this.near(g0,.030);if(!r||skin&&r.kind>1&&r.kind!==14){g0=M.out([D[0]*s*.72,D[1]*.72,-1.55]);r=this.near(g0,.030)}return r?{r}:{w:g0}},pos=q=>q.r?add(man.attP(q.r),man.attN(q.r),.0002):q.w;
    if(!F){F=this.feet[l]={to:want(),from:M.out([REACH[i][1][0]*s,REACH[i][1][1],REACH[i][1][2]]),k:0,T:.13+.03*l}} F.k=Math.min(1,F.k+h/F.T);let W=pos(F.to);
    if(F.k>=1){const g0=M.out([D[0]*s,D[1],-1.55]),d=sub(g0,W),e=len(add(d,n,-dot(d,n)));if(e>.0042&&!this.feet.some((q,j)=>q&&j!==l&&q.k<.6)){const o=W;F.to=want();F.from=o;F.k=0;F.T=.085;W=pos(F.to)}}
    if(F.k<1){const u=ss(0,1,F.k);W=add(lerp(F.from,W,u),n,S(Math.PI*u)*.0035)} const E=M.in(W),H=M.hipAt(l),bk=sub(H,E),fl=nz(add(bk,nb,-dot(bk,nb))),j=wind?S(t*66+l*2)*.03:0,A=add(add(E,fl,.86),nb,.30+j);M.leg(l,A,E,add(mul(nb,1.2),[s*.55,i?-.1:.35,0]),0,mul(nb,-.10))}
}
