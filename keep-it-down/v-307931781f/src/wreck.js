// what gets broken tonight. he hits his own desk, throws his own cup, and the shelves answer
import {AT} from './world.js'; import {add,sub,mul,dot,len,nz,cl,ss} from './man.js';
const R=Math.random,rr=(a,b)=>a+(b-a)*R();
export class Wreck{
  constructor(g){this.g=g;this.L=g.loose;this.B=g.w.b;this.lib=!!this.B.loosen;this.clear()}
  // now: the clock of everything that comes down. it starts with the first thing that falls
  clear(){this.q=[];this.now=-1;this.T0=0;this.down=0;this.gone=new Set();this.flick=0;this.rows=0;this.tl=0;this.lk=0}
  // the lamp after a blow: -1 dark, 0 as always
  get fl(){const f=this.flick,t=this.g.t;return f>0?-(Math.sin(t*97)+Math.sin(t*61)>.25?1:.12)*Math.min(1,f*2.4):0}
  tidy(){this.clear();this.L.home();this.B.tidy?.();const u=this.g.w.u;u.uT.value=-1;if(u.uT0)u.uT0.value=0}
  at(t,f){this.q.push([t,f])}
  step(dt){const g=this.g;if(this.q.length){for(const e of this.q)e[0]-=dt;const d=this.q.filter(e=>e[0]<=0);if(d.length){this.q=this.q.filter(e=>e[0]>0);if(g.mode==='play')for(const e of d)e[1]()}}
    if(this.now>=0&&g.u<0&&g.mode!=='back'){this.now+=dt;g.w.u.uT.value=this.now}this.flick=Math.max(0,this.flick-dt);this.L.step(dt,g)}
  // some of the books come down. want(b): how much later this one, or nothing
  books(want,src,o={}){if(!this.lib)return 0;if(this.now<0)this.now=.001;const n=this.B.loosen(this.now,want,src,{seed:1+(R()*1e6|0),...o});this.down+=n;if(n>20)this.g.hear('heap',{P:o.P||src,n,row:o.row,t:o.t});return n}
  // one single book, close behind him. it takes its time
  single(){const s=R()<.5?1:-1,y=AT[1]+rr(3.2,5),z=rr(1.5,2.4);let b=null,m=9;for(const q of this.B.list){if(q.f>1||q.up||(q.f?-1:1)!==s)continue;const d=Math.abs(q.y-y)+Math.abs(q.z+q.h/2-z);if(d<m){m=d;b=q}}this.side=s;this.from=b;if(b)this.books(q=>q===b?0:null,add(AT,[0,0,1.2]));return b}
  // a whole shelf goes, one book after the other, away from him down the hall
  row(n=130,v=11){const b=this.from||this.single();if(!b)return 0;const y0=b.y,f=b.f,z0=b.z;return this.books((q,r)=>{if(q.f!==f||q.up||Math.abs(q.z-z0)>.2||q.y<y0-.4)return null;const t=(q.y-y0)/v;return r()<.30?t+r()*.10:null},add(AT,[0,0,1.2]),{max:n,row:1,P:[b.x,b.y,1.2]})}
  // around one place: the nearest first, and it spreads
  heap(P,n,rad=2.4,v=3.2,t0=0){const s=P[0]<AT[0]?-1:1;return this.books((q,r)=>{if(q.f>1)return null;const x=q.f?-1:1;if(x!==s)return null;const d=Math.hypot(q.y-P[1],(q.z+q.h/2-cl(P[2],.6,3.2))*.8);return d>rad||r()<d/rad*.55?null:t0+d/v+r()*.22},P,{max:n})}
  // ------------------------------------------------------------ what happened
  ev(n,d){const g=this.g,L=this.L,A=g.air,f=g.fly,play=g.mode==='play';
    if(n==='slam'&&d.soft){ // the mattress: the night table jumps, the picture swings, the first feathers come out
      const k=d.k;for(const p of d.at){A.puff(p,4,.13,.5,1.2,.26);g.w.poof?.(g.t,add(p,[0,0,.05]),[p[0]<AT[0]?-.12:.12,-.10,.42],k>.8?34:16)}
      L.blow([-.90,.78,.655],.50*k,.62);L.blow([1.0,-.18,.05],.5*k,.45);const b=L.nudge('portrait',(this.tl?-1:1)*1.5*k,this.tl||(this.tl=(R()<.5?-1:1)*rr(.060,.085)));if(b&&k>.8)g.ev('knock',{P:b.x.slice(),k:'frame',v:1.6,n:'portrait'});this.flick=Math.max(this.flick,.5);g.fx.shake=Math.max(g.fx.shake,.65*k);
      if(this.now<0)this.now=.001;if(!this.lk){this.lk=1;this.B.leak(g.tier.lite?70:170,add(AT,[0,-.05,1.55]))}
      if(play&&f.on&&f.on.fix&&len(sub(f.p,d.P))<1.2){f.on=null;f.p=f.cam.slice();f.cut(.12);f.left={t:f.t,time:1,got:0,P:d.P};f.v=[rr(-.3,.3),-.3,1.0];f.free=.35;f.spin+=(R()<.5?-1:1)*2.2}}
    else if(n==='slam'){for(const p of d.at)A.puff(p,d.k>1?9:7,.24,1.1,1.7,.42);L.blow(d.P,d.k||1,1.6);this.flick=.7;g.fx.shake=Math.max(g.fx.shake,1.1);g.fx.ca=.006;
      if(play&&f.on&&f.on.fix){f.on=null;f.p=f.cam.slice();f.cut(.12);f.left={t:f.t,time:1,got:0,P:d.P};f.v=[rr(-.3,.3),-.5,1.0];f.free=.35;f.spin+=(R()<.5?-1:1)*2.2}else if(play&&!f.on){const w=sub(f.p,d.P),l=len(w);f.push(mul(nz(add(w,[0,0,.4])),1.1*ss(1.3,.15,l)),0)}}
    else if(n==='slap'&&!d.air&&!d.kill&&d.n&&d.n[2]>.8&&d.P[2]<1.0){A.puff(d.P,4,.13,.7,1.1,.30);L.blow(d.P,.62,.75);this.flick=Math.max(this.flick,.22)}
    else if(n==='smash'){A.puff(d.P,5,.10,.8,.8,.30);this.gone.add(d.n||'cup')}
    else if(n==='one'){this.single()}
    else if(n==='row'){this.row()}
    else if(n==='slap'&&d.paper&&!this.lib){g.w.poof?.(g.t,d.P,[0,-.15,.35],40);this.flick=Math.max(this.flick,.2)}
    else if(n==='sweep'&&!this.lib){g.w.poof?.(g.t,d.P,[(d.P[0]-AT[0])*.5,-.35,.25],60);L.blow([-.90,.78,.655],.8,.62);L.nudge('portrait',(R()<.5?-1:1)*1.4);this.flick=Math.max(this.flick,.45);g.fx.shake=Math.max(g.fx.shake,.5)}
    else if(n==='sweep'){L.sweep(d.P,1);for(let i=0;i<5;i++)A.puff(add(d.P,[-.6+.3*i,0,0]),3,.16,.9,1.3,.34);this.at(.9,()=>{for(const s of [-1,1])this.heap([AT[0]+s*4.6,AT[1]+3.5,1.9],s<0?700:420,7.5,5.2,s<0?0:.5)})}}
  // something heavy met the floor, a wall or a shelf
  landed(b,hit,first){const g=this.g;if(first&&b.n==='clock'&&b.thrown)g.ev('ring',{P:b.x});g.air.puff(b.x,first?6:3,.09+.035*Math.min(4,hit),.55+.12*hit,1.2,.30);if(first&&b.n){this.gone.add(b.n);if(b.thrown){b.thrown=0;this.answer(b.x.slice())}}}
  // he threw it, it landed. silence. then the shelf
  answer(P){if(!this.lib)return;const k=this.g.stage,n=k>=5?620:k>=4?340:150;this.at(.35,()=>{this.heap([P[0]<AT[0]?-4.6:4.6,P[1],1.9],n,k>=5?4.2:2.8,k>=5?4.4:3.4)})}
  // ------------------------------------------------------------ the end takes over
  // the time on the books' clock at which the big fall begins. those that are down already stay where they are
  last(){this.T0=this.lib&&this.now>=0?this.now+5:0;return this.T0}
}
