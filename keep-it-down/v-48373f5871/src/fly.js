// you: a mosquito. where you look is yours, always and at once. she goes where you send her, forward, back, sideways, up, and when you let go she stands still in the air.
// what she flies into she sits down on. there she stays, and walks where you want, until you take off
import {add,sub,mul,dot,len,nz,cross,lerp,cl,ss,perp,q3,cols,slerp} from './man.js';
import {AT,OFF} from './world.js';
const X=Math.exp,S=Math.sin,C=Math.cos,o=(x0,x1,y0,y1,z0,z1)=>[x0+OFF[0],x1+OFF[0],y0+OFF[1],y1+OFF[1],z0,z1];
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
  // what his own search gets wrong must not throw her through the room: while he moves fast it can name a place far outside the radius. and "inside him" is only true straight behind his skin: not beside the edge of his book or his quilt, and not under the desk when the book lies on top of it
  any(p,max,all=0){let a=this.m.near(p,max,all);if(a){if(Math.abs(a.d)>max+.01)a=null;else if(a.d<-.012&&(dot(sub(p,a.p),a.n)>.75*a.d||this.s&&this.s.ray(p,mul(sub(a.p,p),-1/a.d),-a.d)<-a.d-.004))a.d=-a.d}if(!this.s||a&&a.d<=.0005)return a;return this.s.near(p,a?Math.min(max,a.d):max)||a}
  reset(p=FROM,yaw=YAW){Object.assign(this,{p:p.slice(),v:[0,0,0],yaw,pitch:-.06,roll:0,wy:0,wp:0,on:null,t:0,nr:null,free:0,mixT:9,mixD:.3,qF:null,pF:null,spin:0,look:[0,0],tan:null,rise:.2,spd:0,q:[0,0,0,1],cam:p.slice(),bump:0,near:9,said:0,into:0,loose:0,ah:.5,gh:0,jp:null,stk:0,pp:null,jam:0,nb:0,way_:[],wt:0,wq:null,back:this.back||0});this.view(0)}
  fwd(y=this.yaw,p=this.pitch){const c=Math.cos(p);return [Math.sin(y)*c,Math.cos(y)*c,Math.sin(p)]}
  // whatever goes wrong in there: she stays where she was, she never disappears
  step(dt,inp){const {p,yaw,pitch,roll}=this;this.step_(dt,inp);if(!(Math.abs(this.p[0]+this.p[1]+this.p[2]+this.v[0]+this.v[1]+this.v[2]+this.yaw+this.pitch+this.cam[0])<1e6)){Object.assign(this,{p,yaw,pitch,roll,v:[0,0,0],wy:0,wp:0,spin:0,spd:0,on:null,nr:null,qF:null});this.lost=(this.lost||0)+1;this.view(0)}}
  // inp: turn = how far the view turns now, mv = right, forward, up (-1..1), hop = take off, ret = that press is still held: away from here, help = a thumb or keys alone, veins = places worth flying to
  step_(dt,inp){
    this.t+=dt;this.free=Math.max(0,this.free-dt);this.mixT+=dt;const m=this.m,mv=inp.mv||[0,0,0],[ty,tp]=inp.turn||[0,0];let p0=this.p;
    this.own=Math.abs(ty)+Math.abs(tp)>2e-4?0:(this.own||0)+dt; // since when you haven't turned
    this.yaw+=ty;this.pitch=cl(this.pitch+tp,-1.45,1.45);{const k=1-X(-dt*13),r=dt>0?1/dt:0;this.wy+=(cl(ty*r,-6,6)-this.wy)*k;this.wp+=(cl(tp*r,-5,5)-this.wp)*k}
    if(this.on&&this.on.r.b){const b=this.on.r.b;if(b.on||b.hold||b.shot||!b.show||Math.abs(b.ro[2])+Math.abs(b.ro[3])>.35)this.off()} // what I sit on has just been moved
    if(this.on&&inp.hop&&this.on.time>.08){this.leave(1,this.way(mv),inp.from);p0=this.p} // from here on she flies: this is where the flight starts, not the place where her eyes were
    if(this.on){const a=this.on;a.time+=dt;if(dt>0)this.walk(dt,mv,inp);const P=m.attP(a.r),n=m.attN(a.r);a.P=P;a.n=n;if(Math.abs(ty)+Math.abs(tp)>2e-4||a.cu===undefined||a.pace>.05)a.cu=-dot(this.fwd(),n);else if(dt>0){const F=this.fwd(),c=-dot(F,n),w=Math.min(.38,a.cu);if(c<w){const G=nz(add(F,n,-Math.min(1,(w-c)*2.2)*(1-X(-dt*7))));this.yaw=Math.atan2(G[0],G[1]);this.pitch=cl(Math.asin(cl(G[2],-1,1)),-1.45,1.45)}}
      const np=add(P,n,H0);this.v=dt>0?mul(sub(np,this.p),1/dt):[0,0,0];this.p=np;this.spd=0;this.roll*=X(-dt*8);this.spin*=X(-dt*5);this.stk=this.into=0;return this.view(dt)}
    const F=this.fwd(),l=Math.min(1,Math.hypot(...mv)),wy=l>.03?this.way(mv):null,h=!!wy; let near=m.near(this.p,.6);this.nr=near;let d=near?Math.max(0,near.d):.6;const dm=near?d:.8;
    let f=h?wy:inp.ret?nz(add(add(mul(F,-.75),[0,0,1],.45),near&&d<.25?near.n:[0,0,0],.6)):F;const go=h||inp.ret,pw=h?l:1;
    // only a little help, and never with your view: right in front of a good place her course bends towards it
    if(h&&mv[1]>.25&&inp.veins){let b=1,bv=null,bl=0;for(const v of inp.veins){const w=sub(v.P,this.p),L=len(w);if(L>(inp.help?.80:.40)||L<.004||dot(v.n,w)>.25*L)continue;const a=Math.acos(cl(dot(f,w)/L,-1,1))/(inp.help?cl(.070/L,.30,.95):cl(.034/L,.12,.60));if(a<b){b=a;bv=nz(w);bl=L}}
      if(bv&&this.s&&bl>.10&&this.s.ray(this.p,bv,bl-.05)<bl-.06)bv=inp.help?nz(add(bv,[0,0,1],1.2)):null; // the bed or the desk is in between: over it
      if(bv)f=nz(lerp(f,bv,Math.min(1,(1-b)*1.3)*(inp.help?.90:.60)))}
    for(const b of BOX){const x=Math.max(b[0]-this.p[0],0,this.p[0]-b[1]),y=Math.max(b[2]-this.p[1],0,this.p[1]-b[3]),z=Math.max(b[4]-this.p[2],0,this.p[2]-b[5]);d=Math.min(d,Math.hypot(x,y,z)+.05)} this.near=d;
    // quick in the open, careful close to him or to a wall. getting away is always fast
    const to=near?dot(f,nz(sub(near.p,this.p))):1,fled=this.left&&this.t-this.left.t<.8,esc=inp.danger||fled,dd=dm+(esc?1:.22)*(1-ss(-.25,.55,to)),V=go?Math.min(.40+1.45*ss(.03,.75,dd),esc?9:.42+1.55*ss(.04,.50,this.ah=this.s?this.s.ray(this.p,f,.55):.55))*pw*(inp.slow||1):0;
    if(go)this.v=lerp(this.v,mul(f,V),1-X(-dt*(fled&&!h?7:17)));else this.v=mul(this.v,X(-dt*(this.free>0?5:13))); this.spd=len(this.v);if(inp.wind)this.v=add(this.v,inp.wind,dt);
    this.roll+=(cl(dot(this.v,[C(this.yaw),-S(this.yaw),0])*.045+this.wy*.012,-.08,.08)-this.roll)*(1-X(-dt*9));this.spin*=X(-dt*4);
    const t=this.t,bk=ss(.02,.25,d)*(go?.25:.6),bob=[S(t*2.1)*.010+S(t*5.3)*.004,S(t*1.7+1)*.008,S(t*2.7+2)*.014+S(t*6.1)*.005]; this.p=add(this.p,add(this.v,bob,bk),dt);
    // walls, the desk, things on it
    for(let i=0;i<3;i++){const a=LIM[i*2],b=LIM[i*2+1],wa=WALL[i*2],wb=WALL[i*2+1];if(this.p[i]<a+wa)this.v[i]+=(a+wa-this.p[i])*9*dt;if(this.p[i]>b-wb)this.v[i]-=(this.p[i]-b+wb)*9*dt;this.p[i]=cl(this.p[i],a,b)}
    let inb=0;for(const b of BOX){const r=.018,c=[cl(this.p[0],b[0],b[1]),cl(this.p[1],b[2],b[3]),cl(this.p[2],b[4],b[5])];let w=sub(this.p,c),l=len(w);if(l>r)continue;if(l<1e-6){if(p0[0]>b[0]&&p0[0]<b[1]&&p0[1]>b[2]&&p0[1]<b[3]&&p0[2]>b[4]&&p0[2]<b[5])inb=1;let bi=0,bd=9;[this.p[0]-b[0],b[1]-this.p[0],this.p[1]-b[2],b[3]-this.p[1],b[4]<0?9:this.p[2]-b[4],b[5]-this.p[2]].forEach((q,i)=>{if(q<bd){bd=q;bi=i}});const n=[0,0,0];n[bi>>1]=bi&1?1:-1;this.p=add(this.p,n,bd+r);w=n}else{w=mul(w,1/l);this.p=add(this.p,w,r-l)} const q=dot(this.v,w);if(q<0){this.v=add(this.v,w,-q);if(h&&inp.help&&Math.abs(w[2])<.6)this.p[2]+=.42*dt}}
    // nothing solid can be flown through, however hard the wind blows. only when she was in the middle of the desk top or the mattress already (inb) she comes out at once: there the fine shape must not hold her in
    if(this.s&&!inb){const w=sub(this.p,p0),l=len(w);if(l>1e-5){const u=mul(w,1/l),r=this.s.ray(p0,u,l+.007);if(r<l+.007){this.p=add(p0,u,Math.max(0,r-.007));const s=this.s.near(this.p,.03);if(s){const q=dot(this.v,s.n);if(q<0)this.v=add(this.v,s.n,-q)}else this.v=mul(this.v,.5)}}}
    // him, and everything she can sit on: only when she flies into it
    near=this.any(this.p,.12);const mvd=this.pp?len(sub(this.p,this.pp))/Math.max(dt,1e-4):9;this.pp=this.p.slice();this.stk=h&&near&&near.d<.030&&mvd<.10*l&&dot(f,near.n)<-.2?(this.stk||0)+dt:0;if(near){const skin=near.kind<=1,at=-dot(f,near.n),mg=h&&at>0?.010:.016;
      if(h&&skin&&this.free<=0&&(near.d<.022&&at>.34||near.d<.0145&&at>.10)){if(this.land(near,inp.veins))return this.view(dt)}
      if(!skin&&near.kind!==3&&this.free<=0){if(h&&near.d<.018&&at>.42)this.into+=dt;else this.into=0;if(this.into>.06||this.stk>.18){this.into=this.stk=0;if(this.land(near,null))return this.view(dt)}}
      // what pushes her away must not push her through the next thing: squeezed between the radio and the desk she stays in the gap, she does not end up inside the wood
      if(near.d<mg){const want=mg-near.d;let e=want;if(this.s){const r=this.s.ray(this.p,near.n,e+.006);if(r<e+.006)e=Math.max(0,r-.006)}this.p=add(this.p,near.n,e);const q=dot(this.v,near.n);if(q<0)this.v=add(this.v,near.n,-q);if(h&&near.kind===3&&this.t-this.said>3){this.said=this.t;this.cloth=3}
        // squeezed between two things, in a fold of the curtain for example, nothing can push her free: half a second of that, and she goes back the way she came
        if(e<want-1e-6){if((this.jam+=dt)>.5)this.back_()}else{this.jam=Math.max(0,this.jam-dt*.5);this.room()}}else{this.jam=0;this.room()}}else{this.into=this.jam=0;this.room()}
    this.nb=Math.max(0,this.nb-dt*.4);
    // she pushes and pushes and stays on the spot, and there is something close on every side: shut in. then out to the nearest open place
    if((this.wt+=dt)>.8){if(this.wq&&len(mv)>.3&&len(sub(this.p,this.wq))<.03&&this.shut_())this.back_(1);this.wt=0;this.wq=this.p.slice()}
    this.view(dt)}
  far_(){const W=this.way_,l=W[W.length-1];if(l&&len(sub(l,this.p))>.08)this.way_=[]}
  // the places behind her where she had room, a centimetre apart
  room(){const W=this.way_,l=W[W.length-1];if(!l||len(sub(l,this.p))>.010){W.push(this.p.slice());if(W.length>90)W.shift()}}
  // back along them: a centimetre and a half, and twice as far every time she is squeezed again soon after. so a narrow gap costs next to nothing, and out of a pocket she always comes
  shut_(){if(!this.s)return false;for(let i=0;i<14;i++){const z=1-(i+.5)/7,q=Math.sqrt(1-z*z);if(this.s.ray(this.p,[q*C(i*2.4),q*S(i*2.4),z],.10)>=.10)return false}return true}
  back_(shut=0){const W=this.way_,p=this.p,d=.015*Math.pow(2,Math.min(5,Math.round(this.nb)));let q=null;while(W.length&&!(q&&len(sub(q,p))>=d))q=W.pop();this.jam=0;if(shut||!q||len(sub(q,p))<Math.min(d,.10)&&d>.05)q=this.open_(p)||q;if(!q)return;this.nb=Math.round(this.nb)+1;W.push(q);this.p=q.slice();this.v=[0,0,0];this.cut(.12+Math.min(.2,len(sub(q,p))))}
  // no way back is known: the nearest place around her with room on all sides
  open_(p){for(let l=.03+.03*Math.round(this.nb);l<.5;l+=.03)for(let i=0;i<26;i++){const z=1-(i+.5)/13,r=Math.sqrt(1-z*z),c=add(p,[r*C(i*2.4),r*S(i*2.4),z],l);if(c[0]<LIM[0]||c[0]>LIM[1]||c[1]<LIM[2]||c[1]>LIM[3]||c[2]<LIM[4]||c[2]>LIM[5]||BOX.some(b=>c[0]>b[0]-.02&&c[0]<b[1]+.02&&c[1]>b[2]-.02&&c[1]<b[3]+.02&&c[2]>b[4]-.02&&c[2]<b[5]+.02)||this.any(c,.032))continue;const a=this.m.near(c,.5);if(a&&a.d<0||this.in_(c))continue;return c}return null} // the last two: not deep inside him either
  in_(p){const m=this.m,q=sub(p,m.at);return [[m.tk,m.M[1]],[m.hk,m.M[3]]].some(([T,M])=>{if(!T)return false;const x=q[0]-M[3],y=q[1]-M[7],z=q[2]-M[11],a=M[0]*x+M[4]*y+M[8]*z,b=M[1]*x+M[5]*y+M[9]*z-T.cy,r=m.far(T,a,b,M[2]*x+M[6]*y+M[10]*z);return r>0&&r>Math.hypot(a,b)-.004})}
  // which way that is in the room: forward goes where you look, up and down too
  way(mv){const w=add(add(mul(this.fwd(),mv[1]),[C(this.yaw),-S(this.yaw),0],mv[0]),[0,0,1],mv[2]||0),l=len(w);return l>.015?mul(w,1/l):null} // null: up and down at the same time, for example
  // on foot. up in the picture is up on his cheek. what brought her here doesn't count: first let go, then walk
  walk(dt,mv,inp){const a=this.on,m=this.m,l=Math.min(1,Math.hypot(mv[0],mv[1]));if(!a.let){if(l<.2)a.let=1;else{a.still=(a.still||0)+dt;return}}
    a.pace=(a.pace||0)+((l<.12?0:l)-(a.pace||0))*(1-X(-dt*(l<.12?22:16)));if(l<.12&&a.pace<.05){a.pace=0;a.still=(a.still||0)+dt;return}
    if(l>=.12){const n=a.n,F=this.fwd(),R=[C(this.yaw),-S(this.yaw),0],U=cross(R,F),k=Math.max(.06,-dot(F,n)),one=(v)=>{const w=add(add(mul(v,k),F,dot(v,n)),n,0),q=add(w,n,-dot(w,n));return len(q)<.02?perp(U,n):nz(q)};const w=add(mul(one(U),mv[1]),one(R),mv[0]);if(len(w)>.05)a.go=nz(add(w,n,-dot(w,n)))}
    if(!a.go)return;a.still=0;a.steps=(a.steps||0)+dt;const v=(a.skin?.062:.085)*a.pace*(inp.slow||1),d0=perp(a.go,a.n),r0=cross(a.n,d0);
    // straight on, and if that doesn't work along the edge
    for(const s of [0,.5,-.5,1.05,-1.05]){const g=add(mul(d0,C(s)),r0,S(s)),q=this.foot(a,g,v*dt*(s?.8:1));if(!q)continue;const same=!q.fix===!a.r.fix&&q.space===a.r.space&&q.b===a.r.b;if(same&&!inp.fixed)Object.assign(a.r,q);else a.r=q;a.fix=!!q.fix;a.skin=!q.fix&&q.kind<=1;a.P=m.attP(a.r);a.n=m.attN(a.r);a.bite=null;a.dry=0;a.vein=null;a.moved=(a.moved||0)+v*dt;
      const k=1-X(-dt*13),th=Math.atan2(dot(cross(this.tan,g),a.n),dot(this.tan,g))*k,c=C(th);this.tan=perp(add(mul(this.tan,c),cross(a.n,this.tan),S(th)),a.n);if(s)a.go=g;return}
    a.pace=0}
  // the next step from there: is there something to stand on?
  foot(a,g,e){for(const z of [.004,-.006]){const q=this.any(add(add(a.P,g,e+(z<0?.003:0)),a.n,z),.020);if(!q||q.kind===3||q.kind===2)continue;const r=q.fix||q.space!==0||q.kind!==12&&q.kind!==13?q:{d:q.d,p:q.p,n:q.n,kind:99,space:9,fix:1,i:-1},P=this.m.attP(r);if(len(sub(P,a.P))>.012+e*3)continue;if((r.space===1||r.space===2)&&r.kind<=1&&this.m.attN(r)[2]<-.55&&P[2]<.86)continue;if(r.fix&&(z<0||!this.open(a,P,r.n)))continue;return r}return null} // the second try looks from below, that is for the round shapes of his body: in furniture it would find the inside of a board
  // on furniture: from where she stands to the next step nothing solid lies in between. else that step is the back of the table top, and she would hang under its surface with her eyes in the wood
  open(a,P,n){if(!this.s)return true;const A=add(a.P,a.n,.004),w=sub(add(P,n,.004),A),l=len(w);return l<1e-5||this.s.ray(A,mul(w,1/l),l)>=l}
  // is there room for her to land there? not under the rim of the saucer, not between his hand and the desk: there her eyes would be inside the wood
  fits(P,n){return !this.s||this.s.ray(add(P,n,.002),n,.020)>=.020}
  land(r,veins){if(!r.fix&&r.space===0&&(r.kind===12||r.kind===13))r={d:r.d,p:r.p,n:r.n,kind:99,space:9,fix:1,i:-1}; // his chair and his book are furniture
    // squeezed in between his hand and the desk his own thumb would hide the hand that is coming: she settles on the back of his hand instead
    if(!r.fix&&(r.space===1||r.space===2)&&r.kind<=1&&this.m.J.kn&&r.p[2]<.838&&this.m.attN(r)[2]<.05){const c=add(this.m.palm[r.space===1?'r':'l'],this.m.at);for(const k of [0,.35,.7,1]){const q=this.m.near([r.p[0]+(c[0]-r.p[0])*k,r.p[1]+(c[1]-r.p[1])*k,Math.max(r.p[2],c[2])+.075],.12);if(q&&q.space===r.space&&q.kind<=1&&this.m.attN(q)[2]>.55){r=q;break}}}
    if(!this.fits(r.p,r.n||this.m.attN(r)))return false;
    let v=null,b=.045;const P=r.p,skin=!r.fix&&r.kind<=1;if(veins)for(const q of veins){const d=len(sub(q.P,P));if(d<b){b=d;v=q}} this.on={r,skin,fix:!!r.fix,vein:v,time:0,still:0,got:0,P,n:r.n||this.m.attN(r)};this.cut(.20);const f=this.fwd();this.tan=perp(len(perp0(f,this.on.n))<.2?rotq(this.q,[0,1,0]):f,this.on.n);this.landed=true;return true}
  // how far she would see from there, looking that way (up to .26 m)
  sees(P,n,tan){let p=add(add(P,n,H0),tan,-BACK);const f=nz(add(mul(tan,.94),n,.34));let c=this.any(p,.05,1);if(c&&c.d<.0105)p=add(p,c.n,.0105-c.d);p=add(p,f,.020);let t=.020;for(let i=0;i<9&&t<.26;i++){c=this.any(p,.07,1);const d=c?c.d:.07;if(d<.0055)break;const s=Math.max(.006,d*.92);p=add(p,f,s);t+=s}return Math.min(t,.26)}
  // a pillow or a beard right in front of her eyes: she turns to where there is something to see
  turn(P,n,tan,least=.13){let b=this.sees(P,n,tan),B=tan;if(b<least){const r=cross(tan,n);let bs=b;for(const a of [.6,-.6,1.2,-1.2,1.9,-1.9,2.6,-2.6,3.14]){const t=add(mul(tan,Math.cos(a)),r,Math.sin(a)),s=this.sees(P,n,t),k=s-.014*Math.abs(a);if(k>bs+.02){bs=k;b=s;B=t}}}return {tan:B,see:b}}
  // take off: where you push. if you only press, away from the hand that is coming, or backwards out of the picture
  leave(k=1,dir=null,from=null){const a=this.on;if(!a)return;this.on=null;const n=a.n;let t=dir&&len(perp0(dir,n))>.25?nz(perp0(dir,n)):null,o=.62;
    if(dir&&!t)o=dot(dir,n)>0?1.2:.62;if(!t&&from){const d=perp0(sub(a.P,from),n);if(len(d)>.012)t=nz(d)}if(!t){const d=perp0(mul(this.fwd(),-1),n);t=len(d)>.15?nz(d):mul(this.tan,-1)}
    let e=.020;if(this.s){const r=this.s.ray(add(a.P,n,.002),n,.024);if(r<.024)e=Math.max(.002,r-.004)} /* his hand may have come down on the desk with her under it */ this.p=add(add(a.P,n,e),t,.003);this.v=mul(nz(add(mul(t,.86),n,o)),(a.skin?1.55:1.15)*k);this.cut(.28);this.free=.24;this.left=a.skin?{t:this.t,time:a.time,got:a.got,P:a.P}:null;this.into=this.stk=this.jam=0;this.far_()} // she walked on, or he carried her: the place where she last had room is far away now, and no way out any more
  // thrown off: the thing under my feet is gone
  off(){const a=this.on;if(!a)return;this.on=null;this.p=this.cam.slice();this.cut(.12);this.left={t:this.t,time:1,got:0,P:a.P};this.v=[(Math.random()-.5)*.7,-.3,1];this.free=.3;this.spin+=(Math.random()<.5?-1:1)*2;this.jam=0;this.far_()}
  push(v,spin=1){this.v=add(this.v,v);this.spin+=spin}
  cut(d){this.qF=this.q.slice();this.pF=this.cam.slice();this.mixT=0;this.mixD=d}
  view(dt){const F=this.fwd(),R=[C(this.yaw),-S(this.yaw),0],U=cross(R,F),c=C(this.roll+this.spin),s=S(this.roll+this.spin);this.q=camQ(F,add(mul(U,c),R,s));
    let p=this.p;if(this.on)p=add(add(this.on.P,this.on.n,H0),F,-this.back);const e=ss(0,1,this.mixT/this.mixD);if(e<1&&this.pF)p=lerp(this.pF,p,e);this.cam=p}
}
const perp0=(v,n)=>add(v,n,-dot(v,n));
export {rotq,perp0,BOX,LIM};
