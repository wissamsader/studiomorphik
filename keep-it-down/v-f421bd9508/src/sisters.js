// my sisters. they come when there is enough blood in the air, fly around his head, bite him too and keep his hands busy
import {add,sub,mul,dot,len,nz,cross,lerp,cl,ss,perp,slerp,q3,cols,mp} from './man.js'; import {AT} from './world.js'; import {Moz,U,FEED,NECK} from './moz.js'; import {Chase,pose,rot,qmul,qinv,ID} from './chase.js';
const S=Math.sin,C=Math.cos,X=Math.exp,R=Math.random,rr=(a,b)=>a+(b-a)*R(),mix=(a,b,t)=>a+(b-a)*t;
class Sister{
  constructor(w,of,i,glow){this.i=i;this.m=new Moz(w,null,{of});this.m.U.uGl.value=glow||1;this.man=w.man;this.w={u:{uMzA:{value:{set(){}}}}};this.fly={on:null,pitch:0,wy:0,nr:null};this.gone()}
  near(p,max){return this.man.near(p,max)}
  gone(){this.cut();this.mode='away';this.on=null;this.fly.on=null;this.m.show(false);this.full=0;this.spd=0;this.back=0}
  // through the window, or from between the shelves
  come(P_,wait=0){this.gone();this.mode='wait';this.back=wait;const d=P_.door;this.p=add(add(AT,d),[rr(-.15,.15),rr(-.25,.25),rr(-.15,.15)]);this.v=[0,0,0];this.a=[0,0,0];this.yaw=Math.atan2(-d[0],-d[1]);this.a0=rr(0,6.28);this.dir=R()<.5?-1:1;this.b=[.1,0];this.bv=[0,0]}
  leave(k){this.on=null;this.fly.on=null;this.mode='off';this.T=rr(.5,.9);this.v=k}
  // which way she flies. speed is her own, she never hangs in the air for long
  step(dt,h,sis){const g=sis.g,P_=g.P,man=this.man;this.t=(this.t||this.i*7.3)+dt;const t=this.t;if(this.mode==='away')return;if(g.mode==='win'||g.mode==='won'||g.mode==='back'){if(this.mode==='wait'){this.gone();return}if(this.mode!=='out'){this.on=null;this.fly.on=null;this.mode='out';this.T=1.6}}
    if(this.mode==='wait'){this.back-=dt;if(this.back>0)return;this.mode='in';this.m.show(true);sis.arrive(this)}
    const H=P_.face(man),lie=g.mind.lying?1:0;let to=null,vm=.85,key='fly';
    if(this.mode==='out'){this.T-=dt;to=add(AT,P_.door);vm=2.4;if(this.T<0){this.gone();return}}
    if(this.mode==='in'||this.mode==='orbit'||this.mode==='off'){this.a0+=this.dir*dt*(1.15+.35*S(t*.9+this.i));const a=this.a0,i=this.i;to=add(H,[(.40+.07*i)*C(a),-.12+(.30+.05*i)*S(a),(lie?.30:.12)+.13*S(a*1.7+i*2)+.05*S(t*3.1)]);if(this.mode==='in'){vm=1.35;if(len(sub(to,this.p))<.25){this.mode='orbit';this.T=rr(1.2,3.2)}}else if(this.mode==='off'){this.T-=dt;vm=1.7;if(this.T<0){this.mode='orbit';this.T=rr(3.5,7.5)}}else if((this.T-=dt)<0&&g.mode==='play'){const v=sis.place(this);if(v){this.v0=v;this.mode='go';this.T=3.2}else this.T=1}}
    else if(this.mode==='go'){const v=this.v0,P=man.attP(v.r),n=man.attN(v.r),d=sub(this.p,P),z=dot(d,n),side=len(sub(d,mul(n,z)));this.T-=dt;to=add(P,n,side>.022?.060:.004);vm=mix(.22,.80,ss(.02,.25,len(d)));if(this.T<0||g.mode!=='play'||dot(d,n)<-.02){this.mode='orbit';this.T=rr(1,3)}else if(len(d)<.015){this.mode='sit';this.time=0;const f=nz(this.v);this.tan=perp(len(f)>.1?add(f,[rr(-.4,.4),rr(-.4,.4),0]):[0,0,1],n);this.on=this.fly.on={r:v.r,P,n,skin:1,time:0,got:0};this.T=rr(3.2,5.2);this.dp=null}}
    else if(this.mode==='fall'){this.T-=dt;this.v[2]-=2.6*dt;this.v=mul(this.v,X(-dt*.5));this.sp=(this.sp||0)+dt*17;if(this.T<0){this.come(P_,rr(5,9));return}}
    if(this.mode==='sit'){const a=this.on;a.time+=dt;a.P=man.attP(a.r);a.n=man.attN(a.r);if(a.time>.35&&!a.bite)a.bite=g.bite(a.r,1);if(a.time>.5&&a.time<3.6){this.full=Math.min(1,this.full+dt*.20);if(a.bite)a.bite.left=Math.max(0,a.bite.left-dt*2.2);if((a.got+=dt*.75)>=1&&g.mode==='play'){a.got-=1;g.gain(1)}}key='sit';
      const h_=g.mind.threat;if(h_&&h_.r===a.r&&h_.hit&&!this.luck){this.luck=R()<.62?1:2;if(this.luck===1)this.leave(add(mul(a.n,1.5),[rr(-.8,.8),rr(-.5,.2),.5]));}else if(!h_&&a.time>this.T||g.mode!=='play'&&a.time>.6)this.leave(add(mul(a.n,.7),[rr(-.4,.4),rr(-.4,.1),.3]));if(!this.on){this.luck=0;key='fly'}}
    if(key==='fly'){if(to){const d=sub(to,this.p),l=len(d),w=mul(d,Math.min(vm,l*(this.mode==='go'?5.5:3.4)+.03)/(l||1)),n1=.10*(this.mode==='go'?.25:1);const v0=this.v;this.v=add(lerp(this.v,w,1-X(-dt*(this.mode==='off'?2.2:5.5))),[S(t*7.1+this.i)*n1,C(t*6.3+this.i*2)*n1,S(t*9.7)*n1*.8],dt*9);const q=mul(sub(this.v,v0),1/Math.max(dt,1e-3));this.a=lerp(this.a,q,1-X(-dt*10))}
      this.p=add(this.p,this.v,dt);{const c=sub(this.p,add(H,[0,.09,0])),l=len(c);if(l<.155&&this.mode!=='go'&&this.mode!=='fall')this.p=add(this.p,mul(c,(.155-l)/(l||1)))}{const c=sub(this.p,g.fly.p),l=len(c);if(l<.055&&this.mode!=='go')this.p=add(this.p,mul(c,(.055-l)/(l||1)),.5)}}
    this.spd=len(this.v);this.look(g,dt,h,key)}
  // how her body follows
  look(g,dt,h,key){const t=this.t,v=this.v,M=this.m;let tp,tq,n=[0,0,1],P=null;
    if(key==='sit'){const a=this.on;P=a.P;n=a.n;const tan=this.tan=perp(this.tan,n),pu=this.push=ss(.06,.80,a.time),be=mix(-.08,-.26,pu)+.02*S(t*2.2),hp=mix(-.26,-.56,pu),hz=mix(1.98,1.46,pu)+.26*this.full,q=[0,FEED[1]-NECK[1],FEED[2]-NECK[2]],My=NECK[1]+q[1]*C(hp)-q[2]*S(hp),Mz=NECK[2]+q[1]*S(hp)+q[2]*C(hp),fw=add(mul(tan,C(be)),n,S(be)),up=add(mul(n,C(be)),tan,-S(be)),r=cross(fw,up);tp=add(add(P,n,hz*U),tan,-(My*C(be)-Mz*S(be)+mix(1.02,.40,pu))*U);tq=q3(cols(r,fw,up));this.hp=hp;this.b=[.1,0];this.bv=[0,0];this.reach=1;if(!this.dp){this.dp=sub(this.p,tp);this.dq=qmul(this.q,qinv(tq));this.d0=0}this.d0+=h;const k=1-ss(0,.24,this.d0);this.p=add(tp,this.dp,k);this.q=k>0?qmul(slerp(ID,this.dq,k),tq):tq;this.alarm+=((g.mind.threat?1:0)-this.alarm)*(1-X(-dt*8))}
    else{const l=Math.hypot(v[0],v[1]);if(l>.06){const y=Math.atan2(v[0],v[1]),d=Math.atan2(S(y-this.yaw),C(y-this.yaw));this.fly.wy=cl(d*6,-5,5);this.yaw+=d*(1-X(-dt*7))}const y=this.yaw,F=[S(y),C(y),0],Rr=[C(y),-S(y),0];this.spring(this.b,this.bv,[cl(.10-.16*dot(v,F)-.02*dot(this.a,F),-.9,.9),cl(.22*this.fly.wy*(.4+l)+.03*dot(this.a,Rr),-.95,.95)],13,.5,h);const f=this.mode==='fall'?this.sp:0;this.q=pose(y+S(t*1.9)*.03+f*.7,this.b[0]+S(t*2.6)*.03+f,this.b[1]+S(t*2.1+1)*.05);const go=this.mode==='go'?ss(.10,.025,len(sub(this.p,this.man.attP(this.v0.r)))):0;this.reach+=(go-this.reach)*(1-X(-h*12));this.push=0;this.dp=null;this.alarm*=X(-dt*3);if(this.mode==='orbit'||this.mode==='off')this.full=Math.max(0,this.full-dt*.03)}
    M.place(this.p,this.q);const vb=M.dirIn(v),ab=M.dirIn(this.a),gz=M.dirIn([0,0,-1]);this.move({hold:0,mode:'play',sip:key==='sit'&&this.on.time>.5&&this.on.time<3.6?1:0,fly:this.fly},key,dt,h,t,n,P,ab,vb,gz,key==='sit'&&g.mind.threat&&g.mind.threat.r===this.on.r&&(g.mind.threat.wind||g.mind.threat.hit))}
}
for(const k of ['spring','move','foot','cut'])Sister.prototype[k]=Chase.prototype[k];
export class Sisters{
  constructor(g,w,of,glow){this.g=g;this.S=of?[0,1,2].map(i=>new Sister(w,of,i,glow)):[];for(const s of this.S)w.scene.add(s.m.group)}
  get all(){return this.S}
  cut(){for(const s of this.S)s.gone()}
  many(){return this.S.reduce((n,s)=>n+(s.mode!=='away'?1:0),0)}
  // at least k of them
  call(k){let w=0;for(const s of this.S)if(this.many()<k&&s.mode==='away'){s.come(this.g.P,w);w+=rr(.5,1.1)}}
  arrive(s){if(!this.met){this.met=1}}
  // a good place that nobody has: bare skin, in front of her
  place(s){const g=this.g,L=g.veins.filter(v=>{const y=v.r.space===0&&g.m.P[v.r.i*3+1]<-.5;if(y||g.bitten(v.r))return false;const d=sub(s.p,v.P);return dot(d,v.n)>.25*len(d)&&this.S.every(q=>q===s||!(q.v0===v&&(q.mode==='go'||q.mode==='sit')))});return L.length?L[R()*L.length|0]:null}
  step(dt){for(const s of this.S)s.step(dt,dt,this)}
  // his hand came down here. some are quick, some are not
  hit(P){for(const s of this.S)if(s.mode==='sit'&&len(sub(s.on.P,P))<.055){s.on=null;s.fly.on=null;s.luck=0;s.mode='fall';s.T=1.5;s.sp=0;s.v=[rr(-.25,.25),-.45,.35];return s}return null}
}
