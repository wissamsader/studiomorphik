// the same man, in bed. asleep he only feels and hears. every slap that misses wakes him a little more. awake he pulls the lamp chain and comes for you with his pillow
import {add,sub,mul,dot,len,nz,cross,lerp,cl,ss,slerp,mp,md,mid,mixP,mm,Man,POSE} from './man.js';
import {AT} from './world.js'; import {Mind,FACES as F,par,CUP,WRAP,SD,rr} from './mind.js';
const R=Math.random,X=Math.exp,D=Math.PI/180;
Object.assign(F,{sleep:{bl:.002,br:.002,tl:3,tr:3,lu:30,ll:31,jaw:9,puff:0,red:.05,bulge:1,pup:.3,wig:0,smile:.12},dream:{bl:-.004,br:-.005,tl:-9,tr:-8,lu:33,ll:28,jaw:3,puff:.25,red:.16,bulge:1,pup:.3,wig:.7,smile:-.35},sour:{bl:.006,br:.007,tl:4,tr:4,lu:36,ll:24,jaw:5,puff:.1,red:.40,bulge:1,pup:.3,wig:.5,smile:-.75},sweet:{bl:.006,br:.006,tl:5,tr:5,lu:30,ll:31,jaw:2,puff:0,red:.10,bulge:1,pup:.3,wig:0,smile:.95},squint:{bl:-.002,br:.005,tl:-11,tr:-4,lu:-6,ll:13,jaw:1.5,puff:.1,red:.26,bulge:1.02,pup:.12,wig:.2,smile:-.45},heavy:{bl:.007,br:.007,tl:8,tr:8,lu:14,ll:27,jaw:3,puff:0,red:.12,bulge:1,pup:.25,wig:0,smile:-.2}});
const FLAT=mixP(POSE.flat,POSE.rest,.45); // palms on the pillow
export const CHAIN=[-.832,.310,.800]; // the end of the lamp chain, in his space
const LIE=[-70,0,0],LHD=[18,9,0],BEDP=new Float64Array([1,0,0,0,0,.8988,-.4384,.745,0,.4384,.8988,.600]); // lying, his head, the pillow under it
const mixM=(a,b,t)=>{const o=new Float64Array(12),c=i=>[[a[i],a[i+4],a[i+8]],[b[i],b[i+4],b[i+8]]];let x=nz(lerp(...c(0),t)),z=lerp(...c(2),t);z=nz(add(z,x,-dot(z,x)));const y=cross(z,x);for(let i=0;i<3;i++){o[i*4]=x[i];o[i*4+1]=y[i];o[i*4+2]=z[i];o[i*4+3]=a[i*4+3]+(b[i*4+3]-a[i*4+3])*t}return o};
const frame=(x,y,c)=>{const z=cross(x,y);return new Float64Array([x[0],y[0],z[0],c[0],x[1],y[1],z[1],c[1],x[2],y[2],z[2],c[2]])};
export class Sleeper extends Mind{
  reset(){super.reset();const m=this.m;Object.assign(this,{lying:1,wk:0,lamp:this.rules&&this.rules.lamp?1:0,ph:rr(.5,.9),air:0,face:'sleep',e:{...F.sleep},status:'He is asleep.',mode:'sleep',hd:LHD.slice(),HD:LHD.slice(),bd:LIE.slice(),BD:LIE.slice(),roll:[0,0],ROLL:[0,0],pl:[0,0],PL:[0,0],toe:[0,0],TOE:[0,0],TL:[.75,.30,-.55],tv:[0,0,0],pilV:0,talk:R()*3|0,up:0,mouth:0,wink:0,wk_:0,hush:0,say1:0});this.club={len:.31,s:.56,r:.145,slow:1.55};this.sulk=['please','shh','asleep','quiet','please'];this.armed='He has a pillow.';
    m.held='bed';m.pil=BEDP;m.pen='hand';m.tl=this.TL.slice();m.cp=0;m.foot=[0,0];m.toes=[0,0];m.roll=[0,0];m.pull=[0,0];m.flap=0;m.U.uPil.value.set(0,0,0,0);if(!this.mo)this.findMouth();this.gz=[0,-.2,2];this.GZ=()=>this.ahead();
    for(const k of ['r','l']){const l=this.lieHand(k);Object.assign(m.arm[k],{T:l.T,q:l.q,c:l.c,pole:l.pole})}m.solve();super.begin()}
  begin(){}
  // the middle of his open mouth, on the resting model
  findMouth(){const m=this.m;let c=[0,0,0],n=0;for(let i=0;i<m.nv;i++)if(m.K[i]===2){c=add(c,[m.P[i*3],m.P[i*3+1],m.P[i*3+2]]);n++}this.mo=n?mul(c,1/n):add(m.J.H,[0,-.12,.095]);this.mo[1]=-.128}
  ahead(){return mp(this.m.M[3],add(this.m.J.H,[0,-2,.13]))}
  u_(v){return md(this.m.M[1],v)} // a direction that belongs to his chest
  // ------------------------------------------------------------ one step
  step(dt,fly){this.dt=dt;this.t+=dt;this.fly=fly;const m=this.m,p=sub(fly.p,AT);this.fv=dt>0?lerp(this.fv,mul(sub(p,this.fp),1/Math.max(dt,1e-4)),.3):this.fv;this.fp=p;
    const hp=mp(m.M[3],add(m.J.H,[0,-.05,.13])),d=sub(p,hp),l=len(d),f=md(m.M[3],[0,-1,-.08]);this.dist=l;this.ear=Math.min(...[1,-1].map(s=>len(sub(p,mp(m.M[3],add(m.J.H,[.115*s,.03,.12]))))));this.hears=!fly.on&&!fly.gone&&fly.spd>.28;
    this.sees=this.up&&!fly.gone&&l<1.32&&dot(d,f)/l>.36; if(this.sees){this.tp=p;this.tv=this.fv}else this.tv=[0,0,0];
    this.breathe(dt); this.main.next(); this.apply(dt);
    // the open mouth
    if(this.lying&&this.mode!=='dead'&&!this.dead&&!fly.on&&!fly.gone&&this.air>.22&&this.jaw>6){const w=mp(m.M[4],this.mo),e=len(sub(p,w));if(e<.026){this.dead={k:'r',by:'gulp'};this.threat=null;this.ev('gone')}}}
  // in: he pulls you towards his mouth. out: he blows you away
  breathe(dt){const T=this.lying?4.7:3.2;if(this.hush>0){this.hush-=dt;this.ph=.93}else this.ph=(this.ph+dt/T)%1;const p=this.ph,q=this.lying&&this.mode==='sleep'?1:0;this.on_=(this.on_??1)+(q-(this.on_??1))*(1-X(-dt*5));const i=p<.38?Math.sin(p/.38*Math.PI):0,o=p>.46&&p<.90?Math.sin((p-.46)/.44*Math.PI):0;this.air=(i-o)*this.on_;this.chest=p<.42?ss(0,.42,p):1-ss(.46,.96,p);
    if(q&&!this.fly?.gone){if(i>0&&!this.sn){this.sn=1;this.ev('snore',{T:T*.38})}if(o>0&&!this.wh){this.wh=1;this.ev('whistle',{T:T*.44})}}if(!i)this.sn=0;if(!o)this.wh=0}
  wind(w){if(!this.lying||Math.abs(this.air)<.02)return null;const m=this.m,o=add(mp(m.M[4],this.mo),AT),d=sub(o,w),l=len(d);if(l>.42||l<1e-4)return null;if(this.air>0)return mul(d,this.air*(4.6*X(-l*l/.0125)+1.2*X(-l*l/.05))/l);const out=md(m.M[3],nz([0,-1,-.12])),c=-dot(d,out)/l;return mul(out,-this.air*6.5*ss(.35,.9,c)*X(-l*l/.055))}
  apply(dt){const m=this.m,e=this.e,T=F[this.face],k=1-X(-dt*this.fr),h0=dt;for(const n in T)e[n]+=(T[n]-e[n])*k;
    this.nb-=dt;if(this.nb<0){this.nb=rr(1.6,4.8);this.bk=0}if(this.bk!==undefined){this.bk+=dt/.17;this.blink=this.bk<1?Math.sin(Math.PI*this.bk):0;if(this.bk>=1)this.bk=undefined}
    const out=m.e;Object.assign(out,e);out.red=Math.min(1,e.red+this.blood*.0024);if(this.up)out.lu=e.lu+(42-e.lu)*this.blink;const sn=this.on_*(this.lying?1:0),a=this.air;out.jaw=this.jaw=e.jaw+sn*(a>0?7*a:3.2*a);if(this.hush>0){const u=this.say1-this.hush;out.jaw+=5*Math.abs(Math.sin(u*8.3))*ss(0,.06,u)*ss(.12,.35,this.hush)}if(a<0&&sn>.05){out.puff=Math.max(out.puff,-a*.62*sn);out.wig=Math.max(out.wig,-a*1.5*sn)}out.bl+=sn*Math.max(0,a)*.004;out.br+=sn*Math.max(0,a)*.004;
    const g=this.GZ?this.GZ():this.gz;this.gz=lerp(this.gz,g,1-X(-dt*22));m.gaze=this.gz;this.wk_+=(this.wink-this.wk_)*(1-X(-h0*9));out.ex=this.wk_>.01?[-58*this.wk_*(this.wside||0),-58*this.wk_*(1-(this.wside||0))]:null; const sp=(x,v,t,w)=>{for(let i=0;i<x.length;i++){const a=(t[i]-x[i])*w*w-2*w*v[i];v[i]+=a*dt;x[i]+=v[i]*dt}},n=Math.max(1,Math.ceil(dt/.012)),h=dt;dt/=n;this.rv=this.rv||[0,0];this.ov=this.ov||[0,0];for(let i=0;i<n;i++){sp(this.hd,this.hv,this.HD,this.hw||7);sp(this.bd,this.bv,this.BD,this.bw||5);sp(this.roll,this.rv,this.ROLL,this.rw||9);sp(this.toe,this.ov,this.TOE,14);for(let j=0;j<3;j++){this.shv[j]+=(-this.shk[j]*620-this.shv[j]*17)*dt;this.shk[j]+=this.shv[j]*dt}}
    const b=this.t,c=this.chest;m.breath=c;m.s.hp=this.hd[0]+(c-.5)*-2.2*(this.lying?1:.3);m.s.hy=this.hd[1]+Math.sin(b*.63)*.6;m.s.hr=this.hd[2];m.s.lean=this.bd[0]-(c-.5)*(this.lying?1.6:.7);m.s.yaw=this.bd[1];m.s.side=this.bd[2];m.shake=this.shk.slice();m.cp=ss(-62,-18,this.bd[0]);m.roll=this.roll;m.toes=this.toe;for(let i=0;i<2;i++)this.pl[i]+=(this.PL[i]-this.pl[i])*(1-X(-h*(this.PL[i]?8:5)));m.pull=this.pl;const tw=Math.sin(b*.7)*.5+Math.sin(b*1.9)*.25;m.foot=[tw*.35,-tw*.3];m.flap=(1-m.cp)*0+m.cp*-9;
    // the tail of his nightcap hangs, wherever his head is
    {const w=this.TL,g=this.up?[.35,.55,-.75]:[.75,.30,-.55],acc=sub(g,m.tl),v=m.tv;for(let i=0;i<3;i++){v[i]+=(acc[i]*70-v[i]*7+(this.shv[2]*(i===0?.5:0)+(this.hv[1]*D)*(i===0?-5:0)))*h;m.tl[i]+=v[i]*h}}
    this.ht+=h;m.U.uHt.value=this.ht;this.hands(h);this.pillow(h)}
  // ------------------------------------------------------------ hands with nothing better to do
  lieHand(k){const c=(this.chest||0)*.012;const f=(W,F_,N)=>{const q=Man.q(N,F_);return {T:add(W,this.qmv(q,[.082,0,-.0185])),q}};return k==='r'?{...f([-.170,.130,.925+c],[1,-.35,-.18],[.1,-.05,1]),c:[[5,8,8],[14,18,10],[16,20,12],[20,22,14],[22,24,14]],pole:[-1,.1,-.5]}:{...f([.395,.02,.600],[.25,-1,-.05],[.1,0,1]),c:[[10,12,10],[18,24,14],[20,26,16],[24,28,18],[26,30,18]],pole:[1,.2,-.2]}}
  lapHand(k){const s=SD[k];return {T:[s*.205,-.235,.835],q:Man.q([.10*s,-.10,1],[-.45*s,-1,-.12]),c:POSE.rest,pole:[s,.35,-.35]}}
  hands(dt){const m=this.m;for(const k of ['r','l']){if(this.own[k])continue;const a=m.arm[k];let to;if(this.lying)to=this.lieHand(k);else if(k==='r'&&m.held==='hand')to={T:[-.26,-.30,1.00],q:this.stick(nz([-.10,-.42,.90]),[.2,-.8,-.4]).q,c:POSE.fist,pole:[-1,.3,-.5]};else to=this.lapHand(k);to.T=this.give(k,to.T,dt);const s=1-X(-dt*(this.gv[k]>.01?14:this.lying?3.6:6.5));a.T=lerp(a.T,to.T,s);a.q=slerp(a.q,to.q,s);a.c=mixP(a.c,to.c,1-X(-dt*7));a.pole=a.pole?lerp(a.pole,to.pole,s):to.pole}}
  // ------------------------------------------------------------ the pillow: under his head, in his fist, or against his face
  grip(){const h=this.m.M[8];return h?mm(h,new Float64Array([0,-1,0,.088,1,0,0,.305+.02*Math.sin(this.t*9),0,0,1,-.045])):BEDP}
  pillow(dt){const m=this.m,p=this.pt;if(!p){if(m.held==='hand')m.PM=this.grip();return}p.t+=dt;const u=ss(0,1,p.t/p.d),b=typeof p.to==='function'?p.to():p.to;const M_=mixM(p.from,b,u);if(p.up)M_[11]+=p.up*Math.sin(Math.PI*u);if(p.side)M_[3]+=p.side*Math.sin(Math.PI*Math.pow(u,p.late));m.held='both';m.PM=M_;if(p.t>=p.d){this.pt=null;m.held=p.then;if(p.then==='both')m.PM=b}}
  move(to,d,then,up=0,side=0,late=1){const m=this.m,from=Float64Array.from(m.held==='bed'?BEDP:m.PM||BEDP);this.pt={from,to,d,t:0,then,up,side:from[3]>.08?side:-side,late}} // side: around his head, not through it
  // ------------------------------------------------------------ hitting: the same as at his desk, but his chest decides where forward is
  hit(r,k){if(this.far(r))return this.hitFoot(r,k);const P=sub(this.m.attP(r),AT),n=this.m.attN(r),s=SD[k],e=add(this.sh(k),this.u_([s*.20,-.18,0]));let f=add(sub(P,e),n,-dot(sub(P,e),n));if(len(f)<.06)f=add([-s,0,0],n,-dot([-s,0,0],n));f=nz(f);return {P,n,f,T:add(P,n,.004),q:Man.q(n,f)}}
  raise(r,k,far=1){if(this.far(r))return this.raiseFoot(r,k,far);const h=this.hit(r,k),s=SD[k],o=sub(add(this.sh(k),this.u_([s*.26,-.36,.30])),h.P);let t=add(o,h.n,-dot(o,h.n));t=len(t)<.05?[s,0,0]:nz(t);return this.up_(h,k,t,far,this.lying?.84:.93)}
  meet(b){return this.lying?[SD[b]*.09,.13,1.0]:[SD[b]*.03,-.34,1.05]}
  foot(r){return r.space===0&&this.m.K[r.i]<=1&&this.m.P[r.i*3+1]<-.5}
  far(r){return !this.lying&&!r.fix&&this.foot(r)}
  hitFoot(r,k){const P=sub(this.m.attP(r),AT),n=this.m.attN(r),s=SD[k];let f=[-s,0,-.45];f=add(f,n,-dot(f,n));f=nz(len(f)<.2?[0,0,-1]:f);const q=Man.q(n,f);return {P,n,f,T:add(P,n,.004),q}}
  raiseFoot(r,k,w=1){const h=this.hitFoot(r,k),s=SD[k];let T=add(add(h.P,h.n,.130*w),[s*.055*w,-.02,.175*w]);const q=Man.q(nz(sub(T,h.P)),h.f),o=this.m.short(k,T,q);if(o>0)T=add(T,nz(sub(this.sh(k),T)),o+.004);return {T,q,t:[0,0,1],P:h.P}}

  feel(){return this.up?super.feel():(this.nslap===0?2.9:lerp([2.2],[1.05],this.lvl())[0]*rr(.80,1.2))}
  tired(){return cl(this.wk,0,1)}
  // half asleep: the hand finds the itch by itself
  *pat(r){if(this.foot(r)){yield* this.kick(r);return}const m=this.m,first=this.nslap===0,L=this.lvl(),z=this.tired();this.nslap++;const k=this.pick(r);this.mode='itch';this.status='Something tickles.';this.face='dream';this.fr=7;this.ev('feel');
    for(let t=first?.85:.36;t>0;t-=this.dt){this.need(r,k);this.e.wig=.6+.4*Math.sin(this.t*30);if(!this.still(r)&&t<.25){this.wk+=.05;return}yield}
    if(!this.still(r))return;
    this.own[k]=true;this.mode='raise';this.status='His hand is up.';this.ev('raise');this.threat={k,r,t:0,s:this.her(r)&&!this.me(r)};const s=SD[k],a=m.arm[k],jerk=this.nslap>2&&R()<.15+.10*L,rt=lerp([.80],[.46],Math.max(L,z*.7))[0]*(first?1.3:jerk?.75:1);a.pole=[s,.15,-.35];let gone=0;
    yield* this.arm(k,()=>this.raise(r,k),rt,POSE.slap,{lift:this.u_([s*.10,-.10,0]),stop:()=>{this.need(r,k);if(!this.still(r))gone+=this.dt;return false}});
    if(gone&&R()<.42){this.own[k]=false;this.threat=null;this.wk+=.06;this.status='He forgot why.';this.face='sleep';this.fr=4;return}
    let aim=first?1.0:jerk?.02:rr(.08,.78)*lerp([1],[.68],L)[0];if(gone)aim=.10;for(let t=0;t<aim;t+=this.dt){this.need(r,k);const u=this.raise(r,k),w=.010*(1-z*.6);a.T=add(lerp(a.T,u.T,1-X(-this.dt*9)),[Math.sin(this.t*5.1)*w*.2,Math.sin(this.t*3.7)*w*.2,Math.sin(this.t*6.3)*w*.2]);a.q=slerp(a.q,u.q,1-X(-this.dt*9));if(!this.still(r))aim=Math.min(aim,t+.12);yield}
    const pb=lerp([.32],[.20],L)[0]*(first?1.5:1);this.ev('wind',pb);this.threat.wind=1;yield* this.arm(k,()=>{this.need(r,k);return this.raise(r,k,1.2)},pb,POSE.slap,{ease:x=>1-(1-x)*(1-x)});
    this.mode='strike';this.ev('whoosh',{k});this.threat.hit=1;yield* this.arm(k,()=>this.hit(r,k),.125,r.space?WRAP:CUP,{ease:x=>x*x});
    const h=this.hit(r,k);a.T=h.T;a.q=h.q;const P=add(h.P,AT),d=len(sub(this.fly.p,P)),far=m.short(k,h.T,h.q)>.05,kill=!far&&(this.me(r)||d<.062);if(!far){this.ev('slap',{P,n:h.n,kill,k});this.strikeMark(r,h,k,1)}if(kill){this.dead={k,by:'slap',r};this.threat=null;return}if(d<.34)this.ev('close',{d,P});
    this.threat=null;this.misses++;this.wk+=this.rules.nap;this.mode='ouch';this.status=far?'He cannot reach you there.':'He hit himself.';this.face='hit';this.fr=40;yield* this.wait(.10);this.face='sour';this.fr=12;for(let t=0;t<.42;t+=this.dt){const q=this.hit(r,k);a.T=q.T;a.q=q.q;yield}
    this.ev('say',['ow','ah','ow2'][this.nslap%3]);yield* this.wait(.30);this.own[k]=false;if(this.wk<1){this.say_();this.face='dream';this.fr=3}yield* this.wait(.5)}
  say_(){const k=['over','five','mother','over2'][this.talk++%4];this.hush=this.say1={over:1.70,five:1.98,mother:1.48,over2:1.44}[k];this.ev('say',k)}
  // asleep: the toes feel you first, then the whole foot kicks. it throws you off, it doesn't kill
  *kick(r){const m=this.m,L=this.lvl(),i=m.P[r.i*3]<0?0:1,s=i?1:-1;this.mode='itch';this.status='His toes feel something.';this.face='dream';this.fr=5;for(let t=0,T=this.nfeet?.55:.85;t<T;t+=this.dt){this.TOE=[0,0];this.TOE[i]=.9*Math.sin(this.t*19);if(!this.me(r)){this.wk+=.04;this.TOE=[0,0];return}yield}
    this.nfeet=1;this.mode='raise';this.status='He kicks!';this.TOE[i]=-1;this.rw=15;this.ROLL=[0,0];this.ROLL[i]=-26*s;yield* this.wait(.17);this.ev('whoosh',{k:'feet'});this.rw=38;this.TOE[i]=1.25;this.ROLL[i]=40*s;yield* this.wait(.05);
    if(this.me(r)){const P=add(this.m.attP(r),[0,0,0]),n=this.m.attN(r);this.ev('kick',{P,v:add(mul(n,1.5),[s*-.35,-1.0,.75])})}yield* this.wait(.12);this.misses++;this.wk+=this.rules.nap*.85;this.rw=12;for(let t=0;t<.7;t+=this.dt){this.ROLL[i]=Math.sin(t*20)*12*(1-t/.7);yield}this.rw=5;this.ROLL=[0,0];this.TOE=[0,0];if(!this.up&&this.wk<1)this.say_();yield* this.wait(.25)}
  // awake: he leans forward until his hands reach his feet. you see the hand come from above
  *bend(r){const x=this.m.P[r.i*3];this.mode='aim';this.status='He pulls his foot in.';this.face='hunt';this.fr=10;this.bw=6.5;this.BD=[63,cl(-x*70,-9,9),0];this.PL=x<0?[1,0]:[0,1];const at=()=>sub(this.m.attP(r),AT);for(let t=0;t<.60;t+=this.dt){this.lookAt(at(),.75);if(!this.still(r))break;yield}}
  sit(){this.BD=[2,0,0];this.bw=6;this.PL=[0,0]}
  // ------------------------------------------------------------ his night
  grow(k){this.stage=k;if(k===1&&this.lying)this.wk=Math.max(this.wk,.40);if(k>=3)this.rules.paper=0;if(k>=5)this.fury=1}
  *life(){while(true)for(const f of ['sleep','wake','hunt','more','toBed']){if(f==='toBed')while(this.fury&&!this.dead){yield* this.wait(.5);if(!this.dead)yield* this.hunt()}yield* this[f]();while(this.dead)yield}}
  *more(){for(let n=0;n<2&&!this.dead&&R()<.40+.35*this.lvl();n++)yield* this.hunt()}
  *sleep(){this.lying=1;this.up=0;this.BD=LIE;this.HD=LHD;this.GZ=()=>this.ahead();this.bw=5;let itch=0,feel=this.feel();while(true){const f=this.fly,dt=this.dt,w=this.wk;this.mode='sleep';this.face='sleep';this.fr=3.2;this.status=w<.34?'He is asleep.':w<.67?'He sleeps lightly now.':'One more and he wakes up.';
      const on=this.on;if(w>=1)return; if(on){itch+=dt*(on.skin?1:.35);if(itch>feel){itch=0;yield* this.pat(on.r);if(this.dead)return;feel=this.feel();continue}}else itch=Math.max(0,itch-dt*1.2);
      this.calm-=dt;const loud=this.hears&&this.calm<=0?ss(.30,.07,this.ear)*(f.spd>.6?1.25:.8):0;if(loud>.25){this.buzz=(this.buzz||0)+dt;this.e.wig=Math.max(this.e.wig,.5)}else this.buzz=0;this.wk=cl(w+dt*(loud*this.rules.nap*1.5-(loud<.05?.022:0)),0,1.2);if(this.buzz>1.1&&w<1){this.buzz=-1.6;this.face='dream';this.hush=this.say1=.8;this.ev('say','shh')}yield}}
  *wake(){const m=this.m;this.mode='wake';this.status='He is awake.';this.threat=null;this.own.r=this.own.l=false;this.face='heavy';this.fr=14;this.ev('wakeup');yield* this.wait(.30);this.face='shock';this.fr=22;this.lying=0;this.up=0;this.GZ=()=>this.ahead();
    if(this.lamp<.5){this.BD=[-44,0,13];this.bw=6.5;this.HD=[8,-34,0];yield* this.wait(.30);yield* this.chain(1)}else yield* this.wait(.15);
    this.up=1;this.BD=[-5,0,0];this.bw=6;this.face='squint';this.fr=9;this.HD=[8,0,0];this.GZ=()=>[.1,-1.2,1.3];yield* this.wait(.55);if(this.wokeN)this.said1=1;this.wokeN=(this.wokeN||0)+1;if(this.wokeN>1)this.ev('say','where')}
  // the lamp
  *chain(on){const m=this.m,at=(dz)=>{const q=Man.q([.10,.10,1],[-.94,.10,-.30]);return {T:add(add(CHAIN,[0,0,dz]),this.qmv(q,[-.090,0,.012])),q}};this.own.r=true;m.arm.r.pole=[-.5,-.2,-.8];yield* this.arm('r',()=>at(.004),.46,POSE.point);yield* this.wait(.06);yield* this.arm('r',()=>at(-.045),.10,POSE.point);this.ev('click',{on});this.lamp=on;yield* this.wait(.10);this.own.r=false}
  *toBed(){this.mode='lie';this.status='He tries to sleep.';this.face='heavy';this.fr=5;this.up=0;if(!this.rules.lamp){this.BD=[-44,0,13];this.HD=[8,-34,0];this.GZ=()=>CHAIN;yield* this.wait(.42);yield* this.chain(0)}this.lying=1;this.bw=3.6;this.BD=LIE;this.HD=LHD;this.GZ=()=>this.ahead();this.wk=.26;this.calm=2.2;this.ev('lie');yield* this.wait(1.0);this.face='sleep';this.fr=2.4;yield* this.wait(.5)}
  // awake: the slaps, claps and swings he already knows. only his feet are too far away for his hands
  *slap(r,quick=1){if(!r.fix&&this.foot(r)){yield* this.bend(r);if(!this.still(r)){this.sit();return}yield* super.slap(r,.12);if(this.dead)return;this.sit();return}yield* super.slap(r,quick)}
  drop(){} fix(){return this.wait(.1)}
  *grab(){this.own.r=true;this.status='He takes his pillow.';this.mode='grab';this.face='hunt';this.BD=[-14,0,0];yield* this.arm('r',()=>({T:[-.34,.26,.88],q:this.stick(nz([.25,.95,.05]),[.4,-.1,-.9]).q}),.40,POSE.claw);this.ev('rustle');this.move(()=>this.grip(),.42,'hand',.22,.44,1.6);this.BD=[-4,0,0];yield* this.arm('r',()=>({T:[-.27,-.28,1.08],q:this.stick(nz([-.12,-.20,.97]),[.2,-.9,0]).q}),.50,POSE.fist);this.own.r=false;this.status='He has a pillow.'}
  *put(){const m=this.m;if(m.held!=='hand')return;this.own.r=true;this.move(BEDP,.55,'bed',.25,.44,1.1);this.ev('rustle');yield* this.arm('r',()=>({T:[-.32,.20,.90],q:this.stick(nz([.25,.95,.05]),[.4,-.1,-.9]).q}),.50,POSE.fist);this.own.r=false}
  // ------------------------------------------------------------ endings
  *gloat(){const m=this.m,d=this.dead;
    if(d.by==='paper'){ // he shows you his pillow
      this.own.r=this.own.l=true;this.face='hit';this.fr=30;yield* this.wait(.34);this.face='aim';this.fr=6;this.BD=[3,0,0];this.HD=[13,0,0];this.GZ=()=>[0,-.46,1.03];
      const show=()=>frame([1,0,0],[0,.24,1],[0,-.355,.925]),side=s=>{const c=m.PM||BEDP;return {T:mp(c,[s*.350,.035,-.012]),q:Man.q(nz(md(c,[s,0,.10])),nz(md(c,[-s*.10,.46,.88])))}};
      this.move(show,.62,'both',.10);yield* par(this.arm('r',()=>side(-1),.66,FLAT),this.arm('l',()=>side(1),.66,FLAT));const keep=function*(T){for(let t=0;t<T;t+=this.dt){m.held='both';m.PM=show();this.grab2(side,FLAT,14);yield}}.bind(this);
      this.face='puzzle';yield* keep(.45);this.face='glad';this.fr=7;this.ev('say','got');yield* keep(.75);this.GZ=()=>this.lens||[.05,-1.2,1.35];this.HD=[2,0,5];this.wside=1;this.wink=1;yield* keep(1.5);this.wink=0;while(true)yield* keep(1)}
    if(d.by!=='gulp'&&!this.lying){yield* super.gloat();return}this.mode='dead';
    if(d.by==='gulp'){this.face='dream';this.fr=30;this.e.jaw=0;this.on_=0;yield* this.wait(.42);this.face='sweet';this.fr=9;for(let i=0;i<4;i++){for(let t=0;t<.30;t+=this.dt){this.e.jaw=6*Math.sin(t/.30*Math.PI);this.e.wig=.6;yield}this.ev('chew')}this.ev('gulp');this.HD=[14,9,0];yield* this.wait(.2);this.HD=LHD;yield* this.wait(.35);this.ev('say','crunch');while(true)yield}
    const k=d.k,s=SD[k],a=m.arm[k];this.own.r=this.own.l=true;this.face='hit';this.fr=30;yield* this.wait(.34);this.face='sweet';this.fr=5;const o=k==='l'?'r':'l',l=this.lieHand(o);a.pole=[s,.15,-.35];const T=[s>0?.165:-.125,.10,1.200],n=nz([-.42,.32,-.80]);yield* par(this.arm(k,()=>({T,q:Man.q(n,[.05*s,.85,.35])}),.75,POSE.slap,{lift:[s*.05,-.05,.03]}),this.arm(o,()=>l,.7,l.c));this.GZ=()=>a.T;this.wside=s>0?1:0;this.wink=1;yield* this.wait(.55);this.face='sweet';this.ev('say','got');yield* this.wait(1.5);this.wink=0;this.GZ=()=>this.ahead();while(true)yield}
  // full. he sits up, takes his pillow so that nobody hears him, and screams into it
  *scream(){const m=this.m,H=m.J.H;this.mode='win';this.threat=null;this.status='';this.own.r=this.own.l=true;this.face='shock';this.fr=24;this.ev('gasp');this.lying=0;this.up=0;this.bw=9;this.hw=9;this.ROLL=[0,0];this.TOE=[-1,-1];this.GZ=()=>[.02,-1,1.4];
    if(this.lamp<.5){this.BD=[-36,0,12];this.HD=[4,-30,0];yield* this.wait(.16);this.own.r=false;yield* this.chain(1);this.own.r=true}this.BD=[-3,0,0];this.HD=[-4,0,0];
    const face=(y=0,z=0)=>frame([1,0,0],[0,.05,1],add(mp(m.M[3],add(H,[0,-.205,.075])),[0,y,z])),hold=s=>{const c=m.PM||BEDP,f=m.U.uPil.value.x,K=1+(f<0?.90:.85)*f,q=1-.07*Math.max(f,0),h=(x,y)=>K*(.0035+.092*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(x)/.335,2.6))*Math.max(0,1-Math.pow(Math.abs(y)/.215,2.6)))),x=s*.195,y=-.020,z=h(x,y),fx=-s*.24,fy=.97;return {T:mp(c,[x*q,y*q,z+.021]),q:Man.q(nz(md(c,[-(h(x+.03,y)-h(x-.03,y))/.06,-(h(x,y+.05)-h(x,y-.05))/.10,1])),nz(md(c,[fx,fy,(h(x+fx*.10,y+fy*.10)-z)/.10])))}};
    this.move(()=>face(-.10,-.02),.46,'both',.20);this.ev('rustle');yield* par(this.arm('r',()=>hold(-1),.46,FLAT),this.arm('l',()=>hold(1),.46,FLAT));this.face='shock';this.ev('inhale');this.HD=[-10,0,0];for(let t=0;t<.40;t+=this.dt){m.held='both';m.PM=face(-.10+.03*ss(0,.4,t),-.02);this.grab2(hold,FLAT);yield}
    this.face='scream';this.fr=26;this.HD=[4,0,0];this.BD=[3,0,0];this.ev('muffle');const T=1.05;for(let t=0;t<T;t+=this.dt){const u=t/T;m.PM=face(-.075+.075*ss(0,.12,t)-.05*u*u,0);m.U.uPil.value.set(-.12*ss(0,.12,t)+1.30*Math.pow(u,1.7),Math.min(1,u*1.3),0,0);this.shk[1]=Math.sin(this.t*60)*.014*(1+u);this.shk[2]=Math.sin(this.t*47)*.014*(1+u);this.grab2(hold,FLAT);yield}
    this.ev('burst');m.U.uPil.value.set(-.94,0,0,0);this.HD=[-14,0,0];this.shv=add(this.shv,[-9,2,3]);const low=()=>frame([1,0,0],[0,.30,1],[0,-.355,.835]),top=s=>({T:[s*.235,-.318,.990],q:Man.q([s*.35,-.80,.45],[-s*.50,-.15,.55])});
    for(let t=0;t<2.2;t+=this.dt){const u=ss(0,.9,t);m.PM=mixM(face(-.06,0),low(),u);this.grab2(hold,FLAT);yield}this.face='puzzle';this.fr=6;this.HD=[-6,0,0];
    for(let t=0,n=0;t<2.8;t+=this.dt){n-=this.dt;if(n<0){n=rr(.45,.9);this.lookAt([rr(-1.1,1.1),-1,rr(1.4,2.3)],.6)}m.PM=low();this.grab2(top,CUP,8);yield}
    // his mother saw it
    this.face='sorry';this.fr=5;this.hw=4;this.BD=[-2,26,0];this.HD=[-26,54,0];this.GZ=()=>[0,1.1,1.85];for(let t=0;t<.8;t+=this.dt){m.PM=low();this.grab2(top,CUP,8);yield}this.ev('say','smother');while(true){m.PM=low();this.grab2(top,CUP,8);yield}}
  grab2(f,c=CUP,rate=30){const m=this.m;for(const [k,s] of [['r',-1],['l',1]]){const p=f(s),a=m.arm[k],q=1-X(-this.dt*rate);a.T=lerp(a.T,p.T,q);a.q=slerp(a.q,p.q,q);a.c=mixP(a.c,c,q);a.pole=[s,.2,-.55]}}
}
