// the bedroom's sound: his snoring, the alarm clock, crickets behind the window. and the end: a scream into a pillow, feathers, an orchestra, a neighbour
import {Snd,sat,rnd,buf,nz,bp,lp,norm,env} from './sound.js'; import {AT} from './world.js'; import {CHAIN} from './sleeper.js'; import {add} from './man.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},TAU=Math.PI*2;
// in: a loose palate, flapping 50 to 60 times a second. it stumbles, every second flap is weaker, and most of it is low, down in his throat
const snoreB=(c,seed)=>buf(c,1.55,(d,r,n)=>{const R=rnd(seed),A=[[bp(r,112,3.2),2.1],[bp(r,238,4.6),2.9],[bp(r,600,4.2),1.15],[bp(r,1480,3),.50],[bp(r,2650,2),.26]],air=bp(r,1700,.6),low=lp(r,420),W=[...Array(12)].map(()=>.62+.76*R());let p=0,g=0,z=0,odd=0;for(let i=0;i<n;i++){const t=i/r,u=i/n,f=(47+15*u+4*Math.sin(u*8+seed))*(1+.085*z);p+=f/r;if(p>1){p-=1;z=R()*2-1;odd^=1;g=(.55+.45*R())*(odd?1:.72)}const x=R()*2-1,k=p*r/f,pl=(Math.exp(-k/(r*.0011))-.35*Math.exp(-k/(r*.0042)))*g*(1+.5*x),h=u*10.99,j=h|0,v=W[j]+(W[j+1]-W[j])*(h-j),e=ss(0,.11,u)*(1-ss(.84,1,u))*v;let y=0;for(const [q,m] of A)y+=q(pl)*m;d[i]=(y*3.1+air(x)*(.13+.26*Math.exp(-p*4))+low(x)*.10)*e}norm(d)});
// out: through loose lips. a small pop, a flutter, then only air
const blowB=(c,seed)=>buf(c,1.75,(d,r,n)=>{const R=rnd(seed+7),A=[[bp(r,470+40*(seed&1),2.4),1.25],[bp(r,1180+130*(seed&1),2.6),1.0],[bp(r,2850,1.3),.62],[bp(r,5200,.9),.20]],l=lp(r,190);let q=0,s=0;for(let i=0;i<n;i++){const t=i/r,u=i/n,x=R()*2-1;q+=(19+5*Math.sin(u*9))/r;s+=((R()*2-1)-s)*.0009;const fl=1-.75*Math.pow(.5+.5*Math.sin(TAU*q),3)*(1-ss(.10,.34,u)),e=ss(0,.045,u)*Math.pow(1-u,1.25)*fl*(1+5*s);let y=0;for(const [f,m] of A)y+=f(x)*m;d[i]=y*e+l(x)*Math.exp(-t/.030)*2.4}norm(d)});
const pillowB=(c)=>buf(c,.60,(d,r)=>{const R=rnd(15),a=lp(r,300),b=bp(r,820,.8),h=bp(r,2600,.8);for(let i=0;i<d.length;i++){const t=i/r,x=R()*2-1;d[i]=Math.tanh((a(x)*Math.exp(-t/.060)*5.2+Math.sin(TAU*(74*t-1.2*Math.exp(-t/.02)))*Math.exp(-t/.085)*.9+b(x)*(1-Math.exp(-t/.004))*Math.exp(-t/.075)*.85+h(x)*Math.exp(-t/.16)*.10)*1.3)}norm(d)});
const clothB=(c)=>buf(c,.80,(d,r,n)=>{const R=rnd(19),a=bp(r,1250,.7),l=lp(r,420);let e=0,g=0,s=0;for(let i=0;i<n;i++){const u=i/n;if(--s<0){s=(.02+.06*R())*r|0;g=.2+.8*R()}e+=(g-e)*.0012;const x=R()*2-1;d[i]=(a(x)*.9+l(x)*1.5)*e*Math.sin(Math.PI*Math.pow(u,.7))}norm(d)});
// the springs under him
const creakB=(c)=>buf(c,.95,(d,r,n)=>{const R=rnd(27);for(const [t0,L,f0,f1,f2,v] of [[0,.26,410,640,520,1],[.20,.30,560,450,700,.7],[.55,.34,480,610,390,.55]]){let p=0,q=0;for(let i=0;i<L*r;i++){const u=i/(L*r),f=u<.5?mix(f0,f1,u*2):mix(f1,f2,u*2-1);p+=f*(1+.03*Math.sin(u*40))/r;q+=(58+22*u)/r;const k=t0*r+i|0;if(k<n)d[k]+=(Math.sin(TAU*p)+.5*Math.sin(TAU*2.76*p)+.28*Math.sin(TAU*5.2*p))*(.45+.55*Math.pow(.5+.5*Math.sin(TAU*q),2))*Math.sin(Math.PI*u)*v*(.9+.2*R())}}norm(d)});
// linen that gives up
const ripB=(c)=>buf(c,.75,(d,r,n)=>{const R=rnd(88),a=bp(r,2300,.9),b=bp(r,760,.8),l=lp(r,210);let g=0,p=0;for(let i=0;i<n;i++){const t=i/r,x=R()*2-1;p+=(420-300*cl(t/.2))/r;if(p>1){p-=1;g=.4+.6*R()}g*=Math.exp(-1/(r*.0022));d[i]=Math.tanh((a(x)*g*3.4*Math.exp(-t/.09)+b(x)*Math.exp(-t/.10)*1.6+l(x)*Math.exp(-t/.13)*5.5+Math.sin(TAU*(62*t-2.2*Math.exp(-t/.03)))*Math.exp(-t/.20)*1.2)*1.3)}norm(d)});
const CLOCK=[-.765,.665,.705],FEET=[0,-.94,.69];
export class Night extends Snd{
  // four walls, a carpet and a duvet
  walls(c){const r=c.sampleRate,n=r*.52|0,b=c.createBuffer(2,n,r);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch),R=rnd(ch?5151:1717);let l=0,m=0;const kl=1-Math.exp(-TAU*380/r),km=1-Math.exp(-TAU*2200/r);for(let i=0;i<n;i++){const x=R()*2-1,t=i/r;l+=kl*(x-l);m+=km*(x-m);d[i]=Math.min(1,t/.004)*Math.min(1,(n-i)/(.1*r))*(l*4.2*Math.exp(-t*9)+(m-l)*1.3*Math.exp(-t*11)+(x-m)*.30*Math.exp(-t*21))*.55}for(const [t,g] of [[.0047,.55],[.0081,.42],[.0123,.36],[.0176,.27],[.0251,.18]])d[((t+ch*.0013)*r)|0]+=g}return b}
  bank(){const b=super.bank();delete b.pen;b.bald=b.slap;b.paper=[pillowB];b.rustle=[clothB];return Object.assign(b,{sn0:[snoreB,11],sn1:[snoreB,26],wh0:[blowB,1],wh1:[blowB,2],creak:[creakB],rip:[ripB]})}
  own_(loop,c,G,F){
    // his nose
    {const g=this.ng=G(0),w=G(.40);this.np=this.pan(0);g.connect(this.np).connect(this.world);g.connect(w).connect(this.wet)}}
  // his breath, his clock
  spot({g,t,s,f,m,on,th,dead,win,head}){let a=this.at(CLOCK);s(this.cg.gain,win?0:.017,.8);
    a=this.at(head);const near=ss(.85,.06,a.l),q=m.on_||0,i=Math.max(0,m.air)||0,o=Math.max(0,-m.air)||0,w=Math.cos(m.t*1.9);s(this.ng.gain,dead||win?0:q*mix(.30,1,a.k),.05);if(this.np.pan)s(this.np.pan,a.pan,.1);
    s(this.bg.gain,dead||win?0:(i*.16+o*.12)*near*near+(1-q)*Math.abs(w)*.045*near*(th?0:1),.05);s(this.bf.frequency,q>.5?(i>0?760+700*i:470):w>0?820:520,.08);if(this.bpn.pan)s(this.bpn.pan,a.pan,.1);
    if(t>this.nx-.12){const q=Math.max(t,this.nx);if((!win||g.u>g.WT.calm)&&!dead)this.shot(this.n,{P:CLOCK,g:.30*(this.mz?.35:1),wet:.5,t:q,off:.1,dur:.026,f:['bandpass',(this.tk=!this.tk)?3300:2600,7],bus:this.amb});this.nx=q+.5*[1,1,.86,.72,.60,.48][g.stage||0]}}
  nose(b,T,g){if(!this.ng)return;const c=this.c,s=c.createBufferSource(),o=this.G(g);s.buffer=b;s.playbackRate.value=b.duration/T*(.96+.08*Math.random());s.connect(o).connect(this.ng);s.start()}
  ev(n,d,g){this.g=g;if(!this.rm)return;const c=this.c,t=c.currentTime,B=this.b,H=this.head,r=(a=.94,b=1.06)=>a+(b-a)*Math.random(),feet=add(AT,FEET),bed=add(AT,[0,-.1,.5]);
    if(n==='snore')this.nose(B[Math.random()<.5?'sn0':'sn1'],d.T,1.05*r(.82,1.1));
    else if(n==='whistle')this.nose(B[Math.random()<.5?'wh0':'wh1'],d.T,.55*r(.75,1.15));
    else if(n==='wakeup'){this.shot(B.sn1,{P:H,g:1.15,wet:.5,rate:1.55,off:.55,dur:.42});this.shot(this.v.gasp,{P:H,g:.9,wet:.4,rate:1.2,t:t+.30});this.shot(B.creak,{P:bed,g:.34,wet:.6,rate:r(),t:t+.42});this.shot(B.rustle,{P:bed,g:.5,wet:.4,t:t+.36})}
    else if(n==='click'){const P=add(AT,CHAIN);for(const [x,f,v] of [[0,2300,1.3],[.012,3900,.9],[.075,1800,.9],[.088,3300,.6]])this.shot(this.n,{P,g:v,wet:.5,t:t+x,off:.4+x,dur:.016,f:['bandpass',f,6]});this.tone(t+.09,[[0,2650],[.35,2630]],[[0,1e-4],[.002,.018,1],[.35,1e-4]],{bus:this.world})}
    else if(n==='lie'){this.shot(B.creak,{P:bed,g:.42,wet:.6,rate:.9});this.shot(B.paper,{P:bed,g:.40,wet:.4,rate:.8,t:t+.45});this.shot(B.rustle,{P:bed,g:.55,wet:.4,t:t+.30})}
    else if(n==='chew'){this.shot(B.slurp,{g:.55,wet:.2,rate:r(.62,.75),off:.12,dur:.15,f:['lowpass',1500,.7]});this.tone(t+.02,[[0,190],[.07,120]],[[0,1e-4],[.01,.14,1],[.09,1e-4]])}
    else if(n==='gulp'){this.tone(t,[[0,150],[.09,330],[.20,95]],[[0,1e-4],[.02,.55,1],[.10,.42],[.22,1e-4]],{wet:.3});this.tone(t+.16,[[0,95],[.2,52]],[[0,1e-4],[.01,.5,1],[.22,1e-4]])}
    else if(n==='gone'){this.air(t,[[0,1e-4],[.07,.9,1],[.13,1e-4]],[[0,700],[.12,3200]],{g:.9,wet:.2,bus:this.fx});this.tone(t+.10,[[0,420],[.11,85]],[[0,1e-4],[.006,.75,1],[.14,1e-4]],{bus:this.fx});this.shot(B.paper,{g:.55,wet:.2,rate:.62,t:t+.12,bus:this.fx,f:['lowpass',500,.6]})}
    else if(n==='gasp'){this.shot(this.v.gasp,{P:H,g:.70,wet:.5,rate:1.25,far:.3});this.shot(B.creak,{P:bed,g:.4,wet:.6,rate:1.15,t:t+.10})}
    else if(n==='muffle')this.pillow(t);
    else if(n==='burst')this.finale(t,g);
    else if(n==='scream'){}
    else if(n==='wind'){const L=d||.3,k=this.at(H).k;this.air(t,[[0,1e-4],[L*.85,.42,1],[L,1e-4]],[[0,1100],[L,3000]],{P:H,g:2.3*Math.max(1,.55/k),wet:.5,q:1.6})}
    else if(n==='whoosh'&&d.k==='feet')this.air(t,[[0,1e-4],[.10,.95,1],[.15,1e-4]],[[0,380],[.11,2100],[.15,900]],{P:feet,g:1.0,wet:.4,q:.8});
    else if(n==='slap'&&d.k==='feet'&&!d.kill){this.shot(B.clap,{P:d.P,g:1.3,wet:.9,rate:.72,far:.6});this.shot(B.slap,{P:d.P,g:.6,wet:.6,rate:.85,t:t+.012,far:.6})}
    else super.ev(n,d,g)}
  // his alarm clock
  late(t){for(let k=0;k<3;k++)for(let i=0;i<4;i++)this.tone(t+k*.62+i*.105,[[0,2050],[.05,2050]],[[0,1e-4],[.004,.10,1],[.052,.09,1],[.062,1e-4]],{type:'square',bus:this.world,wet:.35})}
  death(t,d){super.death(t,d);if(d.paper)this.shot(this.b.paper,{g:1.2,wet:.6,rate:.8,t,bus:this.fx})}
  homed(h,fx){this.shot(this.b.paper,{g:.95,wet:.6,rate:.82,t:h,...fx});this.shot(this.b.creak,{g:.20,wet:.6,t:h+.03,...fx});for(const x of [.16,.23])this.shot(this.n,{g:.5,wet:.4,t:h+x,off:x,dur:.016,f:['bandpass',2600,6],...fx})}
  // he knows what his mother would say, so he does it into the pillow
  pillow(t){const c=this.c,F=this.F,G=this.G,T=1.05,fx={bus:this.fx,wbus:this.wetF||=(()=>{const w=G(1);w.connect(this.rv);return w})()};this.live=this.live||[];if(this.v.scream){const s=c.createBufferSource(),q=F('lowpass',300,.8),o=G(0),w=G(.4);s.buffer=this.v.scream;env(s.playbackRate,t,[[0,.84],[T,1.14,1]]);env(q.frequency,t,[[0,280],[.45,430],[T,1150]]);env(o.gain,t,[[0,1e-4],[.07,1.35,1],[T,2.0,1],[T+.05,1e-4]]);s.connect(q).connect(o).connect(this.fx);o.connect(w).connect(fx.wbus);s.start(t);s.stop(t+T+.1);this.live.push(s)}
    this.live.push(this.air(t,[[0,1e-4],[T*.6,.10,1],[T,.34,1],[T+.05,1e-4]],[[0,130],[T,900]],{...fx,wet:.3}))}
  finale(t0,g){const c=this.c,W=g.WT,L=this.live=[],K=x=>{if(x)L.push(x);return x},G=this.G,F=this.F,fx={bus:this.fx,wbus:this.wetF||=(()=>{const w=G(1);w.connect(this.rv);return w})()};this.fin=t0;
    K(this.shot(this.b.rip,{g:1.35,wet:.8,t:t0,...fx}));K(this.tone(t0,[[0,120],[.20,38],[1.9,26]],[[0,1e-4],[.004,.95,1],[.4,.60],[2.2,1e-4]],{...fx,wet:.25}));K(this.air(t0,[[0,1e-4],[.004,.50,1],[.12,.24],[1.2,1e-4]],[[0,4200],[.6,300],[1.2,220]],{...fx,wet:.6,type:'lowpass',q:.5}));
    // what is left of his scream comes out, and sinks with the time
    if(this.v.scream){const s=c.createBufferSource(),o=G(0),w=G(.8),n=60,cv=new Float32Array(n),D=2.6;for(let i=0;i<n;i++)cv[i]=mix(.26,1.05,ss(.1,1,g.speed(i/(n-1)*D)));s.buffer=this.v.scream;s.playbackRate.setValueCurveAtTime(cv,t0,D);env(o.gain,t0,[[0,.95],[W.slow1,.70,1],[W.slow1+.7,.40,1],[D-.1,1e-4]]);s.connect(o).connect(this.fx);o.connect(w).connect(fx.wbus);s.start(t0,.92);s.stop(t0+D);K(s)}
    // feathers make almost no sound
    {const s=K(c.createBufferSource()),q=F('bandpass',1900,.6),o=G(0),w=G(.8);s.buffer=this.b.flap;s.loop=true;s.playbackRate.value=.34;env(o.gain,t0,[[0,1e-4],[1.0,.18,1],[W.up-.4,.24,1],[W.up+.5,1e-4]]);s.connect(q).connect(o).connect(this.fx);o.connect(w).connect(fx.wbus);s.start(t0);s.stop(t0+W.up+.7)}
    // the orchestra has the last word: its biggest chord comes when the feathers fall
    const b0=t0+W.beat,big=g.son.music&&this.mu?this.mu.end(g.P.id,t0,this.fx,fx.wbus,L):null;this.kicks=big||[[W.beat,1]];if(!big)K(this.air(b0-.80,[[0,1e-4],[.77,.36],[.80,1e-4]],[[0,180],[.80,3400]],{...fx,wet:.5}));
    // behind the wall somebody has work tomorrow
    const w0=t0+W.sorry+1.75;for(const [x,v] of [[0,1],[.19,.85],[.40,1.1]]){K(this.tone(w0+x,[[0,132],[.05,74],[.18,58]],[[0,1e-4],[.004,.62*v,1],[.20,1e-4]],{...fx,wet:.5}));K(this.air(w0+x,[[0,1e-4],[.002,.55*v,1],[.02,.16],[.09,1e-4]],[[0,520],[.09,260]],{...fx,wet:.6,type:'lowpass',q:.6}))}}
}
