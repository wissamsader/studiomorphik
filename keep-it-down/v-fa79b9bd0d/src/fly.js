// you: a mosquito. hold to fly where you point, touch skin to drink, let go to jump off. anything else is a place to sit: she stays until you press again
import {add,sub,mul,dot,len,nz,cross,lerp,cl,ss,perp,q3,cols,slerp} from './man.js';
import {AT,OFF} from './world.js';
const X=Math.exp,o=(x0,x1,y0,y1,z0,z1)=>[x0+OFF[0],x1+OFF[0],y0+OFF[1],y1+OFF[1],z0,z1];
// his desk: the top, the boards under it, four legs. under it there is room
let BOX=[o(-1.35,1.35,-5.85,-4.87,.75,.80),...[1,-1].flatMap(s=>[o(-1.15,1.15,-5.36+s*.388-.020,-5.36+s*.388+.020,.648,.76),o(s*1.208-.020,s*1.208+.020,-5.69,-5.03,.648,.76),...[1,-1].map(k=>o(s*1.18-.050,s*1.18+.050,-5.36+k*.36-.050,-5.36+k*.36+.050,-1,.76))])];
let LIM=[-5.50,5.50,AT[1]-3.6,AT[1]+3.4,.010,3.3],WALL=[0,0,.4,.4,0,.4],FROM=[AT[0]-.15,AT[1]-1.5,1.42],YAW=.08;
const LIB={box:BOX,lim:LIM,wall:WALL,from:FROM,yaw:YAW};
// where flying is possible: things in the way, walls, how soft the walls are, where I come in
export const space=(s=LIB)=>{BOX=s.box.map(b=>[b[0]+.008,b[1]-.008,b[2]+.008,b[3]-.008,b[4]<0?b[4]:b[4]+.008,b[5]-.008]);LIM=s.lim;WALL=s.wall;FROM=s.from;YAW=s.yaw};
export const camQ=(f,up)=>{f=nz(f);let r=cross(f,up);r=len(r)<1e-3?[1,0,0]:nz(r);const u=cross(r,f);return q3(cols(r,u,mul(f,-1)))};
const rotq=(q,v)=>{const [x,y,z,w]=q,t=mul(cross([x,y,z],v),2);return add(add(v,t,w),cross([x,y,z],t))};
export const H0=.0150,BACK=.0290; // sitting: how high the eyes are over the skin, and how far behind the needle
export class Fly{
  constructor(man,solid=null){this.m=man;this.s=solid;this.reset()}
  // the nearest thing she could sit on: him, or anything in the room
  any(p,max,all=0){const a=this.m.near(p,max,all);if(!this.s||a&&a.d<=.0005)return a;return this.s.near(p,a?Math.min(max,a.d):max)||a}
  reset(p=FROM,yaw=YAW){Object.assign(this,{p:p.slice(),v:[0,0,0],yaw,pitch:-.06,roll:0,wy:0,wp:0,on:null,t:0,nr:null,free:0,mixT:9,mixD:.3,qF:null,pF:null,spin:0,look:[0,0],tan:null,rise:.2,spd:0,q:[0,0,0,1],cam:p.slice(),bump:0,near:9,said:0,into:0,loose:0,ah:.5,gh:0,jp:null,stk:0,pp:null});this.view(0)}
  fwd(y=this.yaw,p=this.pitch){const c=Math.cos(p);return [Math.sin(y)*c,Math.cos(y)*c,Math.sin(p)]}
  // whatever goes wrong in there: she stays where she was, she never disappears
  step(dt,inp){const {p,yaw,pitch,roll}=this;this.step_(dt,inp);if(!(Math.abs(this.p[0]+this.p[1]+this.p[2]+this.v[0]+this.v[1]+this.v[2]+this.yaw+this.pitch+this.cam[0])<1e6)){Object.assign(this,{p,yaw,pitch,roll,v:[0,0,0],wy:0,wp:0,spin:0,spd:0,on:null,nr:null,qF:null});this.lost=(this.lost||0)+1;this.view(0)}}
  // inp: ax, ay = angles from the middle of the picture to the pointer, hold, veins = places worth flying to
  step_(dt,inp){
    this.t+=dt;this.free=Math.max(0,this.free-dt);this.mixT+=dt;const m=this.m,p0=this.p;this.jammed(dt,inp);
    if(this.on&&this.on.r.b){const b=this.on.r.b;if(b.on||b.hold||b.shot||!b.show||Math.abs(b.ro[2])+Math.abs(b.ro[3])>.35)this.off()} // what I sit on has just been moved
    if(this.on){const a=this.on;a.time+=dt;const P=m.attP(a.r),n=m.attN(a.r);a.P=P;a.n=n;const np=add(P,n,H0);this.v=dt>0?mul(sub(np,this.p),1/dt):[0,0,0];this.p=np;const k=1-X(-dt*6);this.look[0]+=(cl(inp.ax*.75,-.60,.60)-this.look[0])*k;this.look[1]+=(cl(inp.ay*.6,-.22,.30)-this.look[1])*k;if(a.skin){if(!inp.hold)this.leave()}else{if(!inp.hold)a.free=1;else if(a.free&&a.time>.12)this.leave();else a.keep=(a.keep||0)+dt;
        const s=cl((Math.abs(inp.ax)<.12?0:inp.ax-Math.sign(inp.ax)*.12)*(inp.hold?0:1.9),-2.2,2.2)*dt;if(s&&this.on){const r=cross(this.tan,n);this.tan=perp(add(mul(this.tan,Math.cos(s)),r,Math.sin(s)),n);a.own=1}}return this.view(dt)}
    let {ax,ay}=inp;const h=inp.hold&&this.free<=0; let near=m.near(this.p,.6);this.nr=near;let d=near?Math.max(0,near.d):.6;const dm=near?d:.8;
    if(h&&inp.veins){const f=this.fwd(this.yaw+ax,cl(this.pitch+ay,-1.4,1.4));let b=1,bv=null,bl=0;for(const v of inp.veins){const w=sub(v.P,this.p),l=len(w);if(l>(inp.help?1.1:.75)||l<.004||dot(v.n,w)>.25*l)continue;const a=Math.acos(cl(dot(f,w)/l,-1,1))/(inp.help?cl(.075/l,.36,1.15):cl(.045/l,.26,.95));if(a<b){b=a;bv=nz(w);bl=l}} if(bv&&this.s&&bl>.10&&this.s.ray(this.p,bv,bl-.05)<bl-.06)bv=nz(add(bv,[0,0,1],1.2)); // the bed or the desk is in between: over it
      if(bv){const k=Math.min(1,(1-b)*(inp.help?1.25:1))*(inp.help?.88:.75),y=Math.atan2(bv[0],bv[1]),p=Math.asin(cl(bv[2],-1,1));let dy=y-this.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));ax+=(dy-ax)*k;ay+=(p-this.pitch-ay)*k}}
    const dz=h?.02:.16,g=a=>Math.abs(a)<dz?0:a-Math.sign(a)*dz,k=(h?3.5:2.0)*(inp.gain||1),s=1-X(-dt*(h?11:7)),px=inp.px||0,py=inp.py||0; let ty=k*g(ax)+Math.sign(px)*2.3*ss(.50,1,Math.abs(px))*(h?1:.6),tp=k*.95*g(ay)+Math.sign(py)*1.1*ss(.55,1,Math.abs(py))*(h?1:.5);
    // let go and it turns back to him by itself
    if(!inp.hold&&inp.him){const w=sub(inp.him,this.p),l=len(w);let dy=Math.atan2(w[0],w[1])-this.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const dp=Math.asin(cl(w[2]/l,-1,1))-this.pitch,q=ss(.30,.75,Math.hypot(dy,dp*.8));ty=ty*(1-q)+q*cl(dy*3.2,-3.6,3.6);tp=tp*(1-q)+q*cl(dp*2.6,-2,2)}
    this.wy+=(ty-this.wy)*s;this.wp+=(tp-this.wp)*s; this.yaw+=this.wy*dt;this.pitch=cl(this.pitch+this.wp*dt,-1.35,1.35);if(!inp.hold)this.pitch*=X(-dt*.35);
    this.roll+=(cl(this.wy*.16,-.42,.42)-this.roll)*(1-X(-dt*6));this.spin*=X(-dt*2.6);
    for(const b of BOX){const x=Math.max(b[0]-this.p[0],0,this.p[0]-b[1]),y=Math.max(b[2]-this.p[1],0,this.p[1]-b[3]),z=Math.max(b[4]-this.p[2],0,this.p[2]-b[5]);d=Math.min(d,Math.hypot(x,y,z)+.05)} this.near=d;
    // slow only when heading for something: getting away is always fast
    const f=this.fwd(this.yaw+(h?ax*.9:0),cl(this.pitch+(h?ay*.9:0),-1.45,1.45)),to=near?dot(f,nz(sub(near.p,this.p))):1,dd=dm+(inp.danger||(this.left&&this.t-this.left.t<.9)?1:.15)*(1-ss(-.25,.55,to)),esc=inp.danger||(this.left&&this.t-this.left.t<.9),V=h?Math.min(.24+1.55*ss(.02,.80,dd),esc?9:.34+1.6*ss(.04,.50,this.ah=this.s?this.s.ray(this.p,f,.55):.55)):0; if(h)this.v=lerp(this.v,mul(f,V),1-X(-dt*6.5));else this.v=mul(this.v,X(-dt*3.4)); this.spd=len(this.v);if(inp.wind)this.v=add(this.v,inp.wind,dt);
    const t=this.t,bob=[Math.sin(t*2.1)*.020+Math.sin(t*5.3)*.008,Math.sin(t*1.7+1)*.014,Math.sin(t*2.7+2)*.026+Math.sin(t*6.1)*.010],bk=ss(.02,.25,d); this.p=add(this.p,add(this.v,bob,bk),dt);
    // walls, the desk, things on it
    for(let i=0;i<3;i++){const a=LIM[i*2],b=LIM[i*2+1],wa=WALL[i*2],wb=WALL[i*2+1];if(this.p[i]<a+wa)this.v[i]+=(a+wa-this.p[i])*9*dt;if(this.p[i]>b-wb)this.v[i]-=(this.p[i]-b+wb)*9*dt;this.p[i]=cl(this.p[i],a,b)}
    for(const b of BOX){const r=.018,c=[cl(this.p[0],b[0],b[1]),cl(this.p[1],b[2],b[3]),cl(this.p[2],b[4],b[5])];let w=sub(this.p,c),l=len(w);if(l>r)continue;if(l<1e-6){let bi=0,bd=9;[this.p[0]-b[0],b[1]-this.p[0],this.p[1]-b[2],b[3]-this.p[1],b[4]<0?9:this.p[2]-b[4],b[5]-this.p[2]].forEach((q,i)=>{if(q<bd){bd=q;bi=i}});const n=[0,0,0];n[bi>>1]=bi&1?1:-1;this.p=add(this.p,n,bd+r);w=n}else{w=mul(w,1/l);this.p=add(this.p,w,r-l)} const q=dot(this.v,w);if(q<0){this.v=add(this.v,w,-q);if(h&&Math.abs(w[2])<.6)this.p[2]+=.42*dt}}
    // nothing solid can be flown through, however hard the wind blows
    if(this.s&&!(this.gh>0)){const w=sub(this.p,p0),l=len(w);if(l>1e-5){const u=mul(w,1/l),r=this.s.ray(p0,u,l+.007);if(r<l+.007){this.p=add(p0,u,Math.max(0,r-.007));this.v=mul(this.v,.5)}}}
    // him
    near=this.gh>0?m.near(this.p,.12):this.any(this.p,.12);this.loose=inp.hold?0:this.loose+dt;const mv=this.pp?len(sub(this.p,this.pp))/Math.max(dt,1e-4):9;this.pp=this.p.slice();this.stk=h&&near&&near.d<.030&&mv<.14?(this.stk||0)+dt:0;if(near){const skin=near.kind<=1,mg=h?.010:.022,at=-dot(f,near.n),spot=h&&skin&&this.free<=0&&near.d<.024&&at>.30;
      if(h&&skin&&(spot||near.d<.0155)&&this.free<=0){this.land(near,inp.veins);return this.view(dt)}
      // everything that isn't bare skin: she sits down when she flies into it, or when you let go close to it
      if(!skin&&near.kind!==3&&this.free<=0){if(h&&near.d<.017&&at>.42)this.into+=dt;else this.into=0;const rest=!h&&this.loose>.10&&near.d<.050&&this.spd<.9&&!inp.danger;if(rest){this.v=add(this.v,near.n,-dt*5);if(near.d>.013)this.p=add(this.p,near.n,-Math.min(dt*.16,near.d-.012))}if(this.into>.07||this.stk>.20||rest&&near.d<.0145){this.into=this.stk=0;this.land(near,null);return this.view(dt)}if(rest)return this.view(dt)}
      if(near.d<mg){this.p=add(this.p,near.n,mg-near.d);const q=dot(this.v,near.n);if(q<0)this.v=add(this.v,near.n,-q*(skin?1:1.05));if(h&&near.kind===3&&this.t-this.said>3){this.said=this.t;this.cloth=3}}}else this.into=0;
    this.view(dt)}
  // squeezed into a corner she can't get out of: after a while she slips through, upwards
  jammed(dt,inp){this.gh=Math.max(0,(this.gh||0)-dt);if(this.gh>0){if(!this.on)this.v=[this.v[0]*.9,this.v[1]*.9,1.0];return}if(this.on&&this.on.skin||!this.jp||len(sub(this.p,this.jp))>.11){this.jp=this.p.slice();this.jt=this.jh=0;return}this.jt+=dt;if(inp.hold)this.jh+=dt;if(this.jt>3.4&&this.jh>this.jt*.42){if(this.on)this.leave(.3);this.gh=.55;this.free=.55;this.jp=null}}
  land(r,veins){if(!r.fix&&r.space===0&&(r.kind===12||r.kind===13))r={d:r.d,p:r.p,n:r.n,kind:99,space:9,fix:1,i:-1}; // his chair and his book are furniture
    // squeezed in between his hand and the desk his own thumb would hide the hand that is coming: she settles on the back of his hand instead
    if(!r.fix&&(r.space===1||r.space===2)&&r.kind<=1&&this.m.J.kn&&r.p[2]<.838&&this.m.attN(r)[2]<.05){const c=add(this.m.palm[r.space===1?'r':'l'],this.m.at);for(const k of [0,.35,.7,1]){const q=this.m.near([r.p[0]+(c[0]-r.p[0])*k,r.p[1]+(c[1]-r.p[1])*k,Math.max(r.p[2],c[2])+.075],.12);if(q&&q.space===r.space&&q.kind<=1&&this.m.attN(q)[2]>.55){r=q;break}}}
    let v=null,b=.045;const P=r.p,skin=!r.fix&&r.kind<=1;if(veins)for(const q of veins){const d=len(sub(q.P,P));if(d<b){b=d;v=q}} this.on={r,skin,fix:!!r.fix,vein:v,time:0,got:0,P,n:r.n||this.m.attN(r)};this.cut(.24);this.look=[0,0];const f=this.fwd();this.tan=perp(len(perp0(f,this.on.n))<.2?rotq(this.q,[0,1,0]):f,this.on.n);if(skin){const w=this.turn(P,this.on.n,this.tan),k=dot(w.tan,this.tan);if(k<.95){this.tan=w.tan;this.cut(k<.2?.46:.34)}}this.landed=true;this.wy=this.wp=0}
  // how far she would see from there, looking that way (up to .26 m)
  sees(P,n,tan){let p=add(add(P,n,H0),tan,-BACK);const f=nz(add(mul(tan,.94),n,.34));let c=this.any(p,.05,1);if(c&&c.d<.0105)p=add(p,c.n,.0105-c.d);p=add(p,f,.020);let t=.020;for(let i=0;i<9&&t<.26;i++){c=this.any(p,.07,1);const d=c?c.d:.07;if(d<.0055)break;const s=Math.max(.006,d*.92);p=add(p,f,s);t+=s}return Math.min(t,.26)}
  // a pillow or a beard right in front of her eyes: she turns to where there is something to see
  turn(P,n,tan,least=.13){let b=this.sees(P,n,tan),B=tan;if(b<least){const r=cross(tan,n);let bs=b;for(const a of [.6,-.6,1.2,-1.2,1.9,-1.9,2.6,-2.6,3.14]){const t=add(mul(tan,Math.cos(a)),r,Math.sin(a)),s=this.sees(P,n,t),k=s-.014*Math.abs(a);if(k>bs+.02){bs=k;b=s;B=t}}}return {tan:B,see:b}}
  // jump off: away from where it was looking, that is where the hand comes from
  leave(k=1){const a=this.on;if(!a)return;if(!a.skin){ // up, and to where it was looking
      this.on=null;const f=rotq(this.q,[0,0,-1]);this.p=add(add(a.P,a.n,.030),this.tan,-.012);this.v=add(mul(f,.55*k),a.n,.55*k);this.cut(.30);this.yaw=Math.atan2(f[0],f[1]);this.pitch=cl(Math.asin(cl(f[2]*.6+a.n[2]*.15,-1,1)),-1.1,1.1);this.roll=0;this.free=.34;this.left=null;this.rise=.2;return}
    this.on=null;this.p=this.cam.slice();const f=rotq(this.q,[0,0,-1]);this.v=mul(nz(add(mul(this.tan,-.80),a.n,.62)),1.55*k);this.cut(.42);const g=nz(sub(add(a.P,a.n,.05),add(this.p,this.v,.25)));this.yaw=Math.atan2(g[0],g[1]);this.pitch=cl(Math.asin(cl(g[2],-1,1)),-1.1,1.1);this.roll=0;this.free=.30;this.left={t:this.t,time:a.time,got:a.got,P:a.P};this.rise=.2}
  // thrown off: the thing under my feet is gone
  off(){const a=this.on;if(!a)return;this.on=null;this.p=this.cam.slice();this.cut(.12);this.left={t:this.t,time:1,got:0,P:a.P};this.v=[(Math.random()-.5)*.7,-.3,1];this.free=.3;this.spin+=(Math.random()<.5?-1:1)*2}
  push(v,spin=1){this.v=add(this.v,v);this.spin+=spin}
  cut(d){this.qF=this.q.slice();this.pF=this.cam.slice();this.mixT=0;this.mixD=d}
  aimAt(w,dt,rise=.42){ // turn towards something while sitting (the hand that is coming)
    if(!this.on)return;const n=this.on.n,t=perp0(sub(w,this.p),n);if(len(t)>.02){const a=Math.atan2(dot(cross(this.tan,nz(t)),n),dot(this.tan,t)/len(t)),s=cl(a*(1-X(-dt*8)),-5.5*dt,5.5*dt),c=Math.cos(s);this.tan=perp(add(mul(this.tan,c),cross(n,this.tan),Math.sin(s)),n)}this.rise+=(rise-this.rise)*(1-X(-dt*5))}
  view(dt){let q,p=this.p;if(this.on){const n=this.on.n;this.tan=perp(this.tan,n);const r=cross(this.tan,n),[lx,ly]=this.look;let f=add(mul(this.tan,Math.cos(lx)),r,Math.sin(lx));const pt=cl(this.rise+ly,-.7,1.2);f=add(mul(f,Math.cos(pt)),n,Math.sin(pt));const w=.45*ss(-.6,0,n[2]);q=camQ(f,nz(add(mul(n,1-w),[0,0,1],w)));p=add(add(this.on.P,n,H0),this.tan,-BACK);const c=this.any(p,.05);if(c&&c.d<.0105)p=add(p,c.n,.0105-c.d)}
    else{const f=this.fwd(),c=Math.cos(this.roll+this.spin),s=Math.sin(this.roll+this.spin);const r=nz(cross(f,[0,0,1])),u=cross(r,f);q=camQ(f,add(mul(u,c),r,s))}
    const e=ss(0,1,this.mixT/this.mixD);if(e<1&&this.qF){q=slerp(this.qF,q,e);if(this.on)p=lerp(this.pF,p,e)}this.q=q;this.cam=p}
}
const perp0=(v,n)=>add(v,n,-dot(v,n));
export {rotq,perp0,BOX,LIM};
