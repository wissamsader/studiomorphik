// Teta and the cousins: posing, looking, talking, throwing.
import * as T from 'three';
import {thing} from './world.js';
import {CREW} from './eco.js';
const R=Math.PI/180, sp=(o,k,to,dt,s=90,d=11)=>{ const v=o['v'+k]||0, a=(to-(o[k]||0))*s-v*d; o['v'+k]=v+a*dt; o[k]=(o[k]||0)+o['v'+k]*dt; return o[k]; };
const SX=[.92,.92,1.58,1.62,2.35,2.27,3.13,2.92];
export const seat=i=>new T.Vector3((i%2?-1:1)*SX[i],0,-1.55);
const baked=i=>new T.Vector3((i%2?-1:1)*(.92+.60*(i>>1)),0,-1.55); // where the model file puts them
export class Teta{
  constructor(w){ const B=w.B.chars, M=w.M.chars, P=this.p={}, g=this.g=new T.Group(); w.s.add(g);
    for(const k of Object.keys(B)) if(k.startsWith('teta_')||k.startsWith('mouth_')) P[k]=thing(B[k],M);
    this.head=P.teta_head; g.add(P.teta_body,P.teta_armL,P.teta_armR,P.teta_throw,this.head); P.teta_throw.visible=false;
    for(const k in P) if(/eye|pupil|lid|brow|mouth/.test(k)){ P[k].position.sub(this.head.home); P[k].home=P[k].position.clone(); this.head.add(P[k]); }
    this.s={}; this.look=new T.Vector3(0,.8,.2); this.mood=0; this.blink=2; this.talk=0; this.mouth('frown'); this.squint=0; this.react=null; this.t=0; this.nod=0; this.shakeH=0; this.jump=0; }
  mouth(m){ if(this.m===m) return; this.m=m; for(const k of['frown','flat','open','smile']) this.p['mouth_'+k].visible=(k===m); }
  say(sec,env){ this.talk=sec; this.env=env||''; this.tk=0; } // env: how open the mouth is, 20 values a second, taken from the recording
  act(a,sec=1){ this.react={a,t:sec,T:sec}; if(a==='nod') this.nod=sec; if(a==='no') this.shakeH=sec; if(a==='jump') this.jump=1; }
  throwAt(cb){ this.thr={t:0,cb}; }
  tick(dt,time){ const s=this.s,P=this.p,H=this.head,real=dt; this.t+=dt; dt=Math.min(dt,.033); let mo=0; if(this.talk>0){ this.talk-=real; this.tk+=real; if(this.env){ const u=this.tk*20,i=u|0,a=+(this.env[i]||0),b=+(this.env[i+1]||0); mo=(a+(b-a)*(u-i))/9; } else mo=Math.sin(this.t*23)+Math.sin(this.t*31)*.6>-.1?.85:0; } const m=this.mood, r=this.react; if(r){ r.t-=dt; if(r.t<=0) this.react=null; } const a=r?r.a:'';
    // where she looks
    const e=H.home.clone().setY(H.home.y+.2), d=this.look.clone().sub(e), yaw=Math.atan2(d.x,d.z), pit=Math.atan2(-d.y,Math.hypot(d.x,d.z)); const hy=T.MathUtils.clamp(yaw*.62,-.75,.75), hp=T.MathUtils.clamp(pit*.42-.10,-.25,.45);
    let ny=0,nr=0; if(this.nod>0){ this.nod-=dt; ny=Math.sin(this.nod*13)*.13; } if(this.shakeH>0){ this.shakeH-=dt; nr=Math.sin(this.shakeH*15)*.22; }
    H.rotation.set(sp(s,'hx',hp+ny+(a==='lean'?.22:0)-mo*.045,dt,120,15),sp(s,'hy',hy+nr,dt,110,14),sp(s,'hz',(a==='doubt'?.16:0)+Math.sin(this.t*.8)*.012,dt)); 
    const br=Math.sin(this.t*1.7)*.006; this.g.position.y=br+(this.jump>0?Math.sin(this.jump*Math.PI)*.10:0); this.jump=Math.max(0,this.jump-dt*2.6); this.g.scale.set(1+br*.5,1,1); H.position.z=H.home.z+sp(s,'lz',a==='lean'?.20:0,dt,80,13); H.position.y=H.home.y-(a==='lean'?.03:0)*1;
    for(const k of['L','R']){ const q=k==='L'?-1:1, u=P['teta_pupil'+k]; u.rotation.y=T.MathUtils.clamp((yaw-H.rotation.y)*.9,-.55,.55); u.rotation.x=T.MathUtils.clamp((pit-H.rotation.x)*.8,-.4,.42);
      let lid=[-14,-20,-26,-30,-44][m]; if(a==='squint'||a==='lean'||a==='doubt') lid=8+(a==='doubt'&&q>0?-38:0); if(a==='wide') lid=-62; if(a==='happy') lid=64; if(this.blink<.13) lid=64; if(a==='shut') lid=66; P['teta_lid'+k].rotation.x=-0+sp(s,'l'+k,lid,dt,this.blink<.13?900:240,this.blink<.13?42:26)*R*1; u.visible=s['l'+k]<44;
      let ba=[-19,-14,-6,3,9][m], bh=[-.017,-.012,-.004,.006,.014][m]; if(a==='squint'||a==='lean'){ba=-24;bh=-.024;} if(a==='doubt'){ba=q>0?14:-22;bh=q>0?.034:-.022;} if(a==='wide'){ba=8;bh=.042;} if(a==='happy'){ba=12;bh=.026;} if(a==='mad'){ba=-30;bh=-.026;} const b=P['teta_brow'+k]; b.rotation.z=sp(s,'ba'+k,-ba*q,dt,210,20)*R; b.position.y=b.home.y+sp(s,'bh'+k,bh*100,dt,210,20)/100+(this.talk>0?Math.sin(this.t*17)*.003:0); }
    this.blink-=dt; if(this.blink<0) this.blink=2.2+Math.random()*3.4;
    if(this.talk>0){ this.mouth(mo>.12?'open':(m>2?'smile':'flat')); P.mouth_open.scale.y=.42+.78*mo; } else P.mouth_open.scale.y=1, this.mouth(a==='happy'?'smile':a==='mad'||a==='wide'?'open':['frown','frown','flat','smile','smile'][m]);
    if(this.thr){ const h=this.thr; h.t+=dt; P.teta_armR.visible=false; P.teta_throw.visible=true; const t=h.t; const k=t<.14?-.55*(t/.14):t<.24?-.55+1.75*((t-.14)/.10):1.2-1.2*Math.min(1,(t-.24)/.30); P.teta_throw.rotation.x=k; if(!h.f&&t>.19){ h.f=1; const v=new T.Vector3(.26,.62,.05).applyEuler(P.teta_throw.rotation).add(P.teta_throw.home); h.cb(v); } if(t>.55){ this.thr=null; P.teta_armR.visible=true; P.teta_throw.visible=false; } } }
}
export class Crew{
  constructor(w){ const B=w.B.chars,M=w.M.chars; this.w=w; this.a=CREW.map((c,i)=>{ const g=new T.Group(), p={}; for(const k of['body','head','eyes','shut','handL','handR']){ const e=B[c.id+'_'+k]; if(e){ p[k]=thing(e,M); p[k].position.sub(new T.Vector3(e.o.p[0],0,e.o.p[2])).setY(e.o.p[1]); p[k].home=p[k].position.clone(); } }
      const base=seat(i), bk=baked(i); for(const k in p){ const e=B[c.id+'_'+k]; p[k].position.set(e.o.p[0]-bk.x,e.o.p[1],e.o.p[2]-bk.z); p[k].home=p[k].position.clone(); }
      g.add(p.body,p.head,p.handL,p.handR); p.handR.rotation.order='YXZ'; p.body.scale.x=.95; for(const k of['eyes','shut']) if(p[k]){ p[k].position.sub(p.head.home); p.head.add(p[k]); } if(p.shut) p.shut.visible=false; g.position.copy(base); if(i===4) g.scale.x=.93; g.visible=false; w.s.add(g);
      const ph=thing(w.B.props.phone,w.M.props); ph.position.set(-.02,p.head.home.y+.0,.36); ph.rotation.set(.16,0,.08); ph.visible=false; g.add(ph); return {i,g,p,ph,s:{},st:'work',in:0,hit:0,ph0:Math.random()*6,look:0,top:p.head.home.y+.46,base,bk,work:0}; }); }
  show(i,now){ const c=this.a[i]; if(c.g.visible) return; c.g.visible=true; c.in=now?1:0; }
  set(i,st){ const c=this.a[i]; c.st=st; c.ph.visible=st==='phone'; if(c.p.shut){ c.p.shut.visible=st==='sleep'; c.p.eyes.visible=st!=='sleep'; } }
  hit(i,dir){ const c=this.a[i]; c.hit=1; c.dir=dir; this.set(i,'work'); }
  tick(dt,busy,time){ dt=Math.min(dt,.033); for(const c of this.a){ if(!c.g.visible) continue; const s=c.s,p=c.p,b=busy[c.i]; c.in=Math.min(1,c.in+dt*1.5); const e=c.in<1?1-Math.pow(1-c.in,3)*(1+Math.sin(c.in*9)*.25):1; c.g.position.y=(e-1)*1.1+Math.sin(time*2.1+c.ph0)*.006; const fast=b.boost>0?2.6:1; c.work+=(c.st==='work'?dt*fast:0);
      const w=c.work*5.2+c.ph0, on=c.st==='work'?1:0; const h1=Math.sin(w), h2=Math.cos(w); p.handL.position.set(p.handL.home.x+.03+h1*.012*on,p.handL.home.y+Math.max(0,h2)*.022*on,p.handL.home.z+.02+h2*.055*on); p.handR.position.set(p.handR.home.x-.03-h1*.012*on,p.handR.home.y+Math.max(0,h2)*.022*on,p.handR.home.z+.02+h2*.055*on);
      if(c.st==='phone'){ p.handR.position.set(.06,p.head.home.y-.10,.34); p.handR.rotation.set(-1.1,Math.PI,0); } else p.handR.rotation.set(p.handR.rotation.x*.8,0,0);
      c.hit=Math.max(0,c.hit-dt*1.5); const wh=c.hit>0?Math.sin((1-c.hit)*15)*c.hit*c.hit:0; const hx=c.st==='sleep'?.62+Math.sin(time*1.4+c.i)*.05:c.st==='phone'?.16:.20+Math.sin(w*.5)*.03; p.head.rotation.set(sp(s,'x',hx,dt,70,12)+Math.abs(wh)*-.35,sp(s,'y',c.st==='phone'?-.12:Math.sin(time*.45+c.ph0*2)*.16,dt,50,11)+wh*.9*(c.dir||1),sp(s,'z',c.st==='sleep'?.24:0,dt,60,12)+wh*.55*(c.dir||1)); p.body.rotation.x=.02+Math.sin(w)*.012*on; p.body.scale.y=1+(c.st==='sleep'?Math.sin(time*1.6)*.014:0); } }
}
