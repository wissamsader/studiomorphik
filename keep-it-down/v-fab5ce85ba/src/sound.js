// all sound is made here and nobody ever talks: what you hear of him is air, his hands and his chair. three places: the hall with him in it, me (wings, blood, needle), and the end
import {AT} from './world.js'; import {add,sub,mp,len} from './man.js'; import {CRASH,crash} from './crash.js';
export const BPM=104,Q=60/BPM,BAR=Q*4;
export const D8=[1,0,0,1,1,0,0,0],T8=[0,1,0,0,0,0,1,0],cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},TAU=Math.PI*2;
export const sat=(k)=>{const c=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;c[i]=Math.tanh(x*k)/Math.tanh(k)}return c};
export const rnd=s=>{let a=s;return()=>{a=Math.imul(a,1103515245)+12345|0;return(a>>>16&32767)/32768}};
// ------------------------------------------------------------ sounds written sample by sample
export const buf=(c,s,f,ch=1)=>{const r=c.sampleRate,n=r*s|0,b=c.createBuffer(ch,n,r);for(let k=0;k<ch;k++)f(b.getChannelData(k),r,n,k);return b};
export const nz=(c,s)=>buf(c,s,d=>{const R=rnd(1234567);for(let i=0;i<d.length;i++)d[i]=R()*2-1});
export const bp=(r,f,q)=>{let a=0,b=0;const w=2*Math.sin(Math.PI*Math.min(f/r,.24)),k=1/q;return x=>{a+=w*b;const h=x-a-k*b;b+=w*h;return b*k}};
export const lp=(r,f)=>{let y=0;const k=1-Math.exp(-TAU*f/r);return x=>y+=k*(x-y)};
export const norm=(d,p=.95)=>{let m=0;for(const x of d)m=Math.max(m,Math.abs(x));if(m)for(let i=0;i<d.length;i++)d[i]*=p/m};
// a flat hand on skin. bald: the hollow knock of a head
const slapB=(c,bald,seed)=>buf(c,.42,(d,r)=>{const R=rnd(seed),a=bp(r,1050,1.6),b=bp(r,2600,1.4),e=lp(r,620);for(let i=0;i<d.length;i++){const t=i/r,n=R()*2-1;let y=n*Math.exp(-t/.0011)*.8+a(n)*Math.exp(-t/.020)*2.6+b(n)*Math.exp(-t/.011)*2.0+e(n)*Math.exp(-t/.055)*1.3+Math.sin(TAU*(92*t-1.5*Math.exp(-t/.014)))*Math.exp(-t/.052)*.85;if(bald)y+=(Math.sin(TAU*338*t)*.55+Math.sin(TAU*521*t+.6)*.34+Math.sin(TAU*812*t)*.16)*Math.exp(-t/.036)*(1-Math.exp(-t/.0008));d[i]=Math.tanh(y*1.5)}norm(d)});
const clapB=(c)=>buf(c,.30,(d,r)=>{const R=rnd(77),a=bp(r,1500,1.5),b=bp(r,2700,1.8),k=[0,.0045,.0105];for(let i=0;i<d.length;i++){const t=i/r,n=R()*2-1;let e=0;k.forEach((s,j)=>{if(t>=s)e+=Math.exp(-(t-s)/(j===2?.026:.0022))*(j===2?1:.7)});d[i]=Math.tanh((a(n)*2.4+b(n)*1.7+n*.12)*e*1.6)}norm(d)});
const paperB=(c,hit)=>buf(c,hit?.40:.85,(d,r,n)=>{const R=rnd(hit?5:9),a=lp(r,3600),h=bp(r,3300,.8),l=lp(r,500);for(let i=0;i<n;i++){const t=i/r,x=R()*2-1;d[i]=hit?Math.tanh((a(x)*Math.exp(-t/.020)*2.2+l(x)*Math.exp(-t/.045)*2.6+Math.sin(TAU*118*t)*Math.exp(-t/.040)*.5)*1.4):h(x)*.10*Math.sin(Math.PI*t/.85)}const M=hit?26:210;for(let j=0;j<M;j++){const p=(hit?.02+R()*.26:Math.pow(R(),.8)*.80)*r|0,v=(hit?.35:.75)*R()**2,f=1500+R()*4200;for(let i=0;i<260&&p+i<n;i++)d[p+i]+=Math.sin(i*f/r*TAU)*Math.exp(-i/(22+R()*2))*v*(R()*.6+.7)}norm(d)});
const splatB=(c)=>buf(c,.34,(d,r)=>{const R=rnd(31);let a=0,b=0;for(let i=0;i<d.length;i++){const t=i/r,f=260+2600*Math.exp(-t/.030),w=2*Math.sin(Math.PI*f/r),x=(R()*2-1)*(Math.exp(-t/.034)+.35*Math.exp(-Math.pow((t-.085)/.016,2))+.22*Math.exp(-Math.pow((t-.15)/.013,2)));a+=w*b;const h=x-a-.22*b;b+=w*h;d[i]=Math.tanh(a*1.8)}norm(d)});
const slurpB=(c)=>buf(c,.62,(d,r)=>{const R=rnd(63),q=bp(r,1300,1.2),z=bp(r,2900,1.5);let g=0,p=0;for(let i=0;i<d.length;i++){const t=i/r;p+=(27+9*Math.sin(t*31)+R()*14)/r;if(p>1){p-=1;g=.55+.45*R()}g*=Math.exp(-1/(r*.011));const x=R()*2-1;d[i]=(q(x)*1.6+z(x)*.8)*(g+.10)*Math.min(1,t/.03)*Math.min(1,(.62-t)/.12)}norm(d)});
const penB=(c)=>buf(c,2,(d,r)=>{const R=rnd(21),a=bp(r,3900,1.1),b=bp(r,1700,1.4);let e=0,g=1,s=0;for(let i=0;i<d.length;i++){if(--s<0){s=(.018+R()*.075)*r|0;g=.25+.75*R()}e+=(g-e)*.004;const x=R()*2-1;d[i]=(a(x)+b(x)*.5)*e*(.7+.3*Math.sin(i/r*TAU*46))}for(let i=0;i<400;i++){const k=i/400;d[i]*=k;d[d.length-1-i]*=k}norm(d,.8)});
// my wings: a tone, not a hiss. 2 seconds, joins itself without a seam
const wingB=(c)=>buf(c,2,(d,r)=>{const A=[1,.62,.48,.30,.20,.14,.09,.06,.04,.03],R=rnd(3),P=A.map(()=>R()*TAU),L=A.map((_,k)=>[1+(R()*7|0),R()*TAU,.10+.05*k]),n=lp(r,2600);for(let i=0;i<d.length;i++){const t=i/r,f=.10*Math.sin(TAU*5*t)+.07*Math.sin(TAU*11*t+1)+.05*Math.sin(TAU*17*t+2);let y=0;for(let k=0;k<A.length;k++)y+=A[k]*(1+L[k][2]*Math.sin(TAU*L[k][0]*t/1+L[k][1]))*Math.sin((k+1)*(TAU*330*t+f)+P[k]);d[i]=y+n(R()*2-1)*.22}norm(d)});
const flapB=(c)=>buf(c,1.6,(d,r)=>{const R=rnd(52),q=bp(r,2100,.8);let g=0,p=0;for(let i=0;i<d.length;i++){p+=(21+16*R())/r;if(p>1){p-=1;g=.3+.7*R()}g*=Math.exp(-1/(r*.013));d[i]=q(R()*2-1)*g}for(let i=0;i<600;i++){const k=i/600;d[i]*=k;d[d.length-1-i]*=k}norm(d)});
// two crickets under the window. 3.2 seconds, joins itself
const crickB=(c)=>buf(c,3.2,(d,r)=>{for(const [per,f,o,v,n,gap] of [[.64,4300,.05,1,3,.031],[.80,3880,.37,.55,4,.027]])for(let k=0;k*per<3.19;k++){const a=v*(.75+.25*Math.sin(k*2.4+o*9));for(let j=0;j<n;j++){const s=((k*per+o+j*gap)*r)|0,L=(.019*r)|0;for(let i=0;i<L;i++){const q=(s+i)%d.length,e=Math.sin(Math.PI*i/L);d[q]+=Math.sin(TAU*f*i/r+Math.sin(TAU*190*i/r)*.5)*e*e*a*(.6+.4*j/n)}}}norm(d,.7)});
// ------------------------------------------------------------ air through a man: no words, no voice
// a filter whose pitch slides while it runs
const slide=(r,q)=>{let a=0,b=0;const k=1/q;return (x,f)=>{const w=2*Math.sin(Math.PI*Math.min(f/r,.24));a+=w*b;const h=x-a-k*b;b+=w*h;return b*k}};
// startled: a short breath in, it stops because he holds it
const gaspB=(c)=>buf(c,.46,(d,r,n)=>{const R=rnd(17),a=slide(r,1.5),b=slide(r,1.9),e=bp(r,3500,1.1),l=lp(r,260);let z=0;for(let i=0;i<n;i++){const t=i/r,u=t/.34,x=R()*2-1;z+=((R()*2-1)-z)*.004;const E=t<.34?Math.pow(u,.7)*(.55+.45*u):Math.exp(-(t-.34)/.012);d[i]=(a(x,620+420*u)*1.5+b(x,1500+750*u)*1.15+e(x)*.42+l(x)*.9)*E*(1+z*1.6)}norm(d,.8)});
// it hurts: air drawn in between the teeth
const teethB=(c)=>buf(c,.44,(d,r,n)=>{const R=rnd(23),a=slide(r,1.6),b=slide(r,1.3),e=bp(r,2500,1.4);let z=0;for(let i=0;i<n;i++){const t=i/r,u=t/.44,x=R()*2-1;z+=((R()*2-1)-z)*.006;d[i]=(a(x,4700+1500*u)*1.3+b(x,7300+900*u)*.75+e(x)*.20)*Math.min(1,t/.030)*Math.pow(1-u,.55)*(1+z*2.2)}norm(d,.8)});
// annoyed: out through the nose
const huffB=(c,s)=>buf(c,.52,(d,r,n)=>{const R=rnd(s),a=bp(r,430,1.0),b=bp(r,1050,1.3),e=bp(r,2300,1.0),l=lp(r,190);let z=0;for(let i=0;i<n;i++){const t=i/r,x=R()*2-1;z+=((R()*2-1)-z)*.003;d[i]=(a(x)*1.25+b(x)*.62+e(x)*.20+l(x)*1.5)*Math.min(1,t/.045)*Math.exp(-Math.max(0,t-.05)/.135)*(1+z*2)}norm(d,.8)});
// he opens his mouth, and a storm comes out
const galeB=(c)=>buf(c,3.4,(d,r,n)=>{const R=rnd(91),h=[slide(r,8),slide(r,10),slide(r,9)],l=lp(r,170),m=bp(r,620,.6),e=bp(r,3000,.55);let z=0,y=0;for(let i=0;i<n;i++){const t=i/r,x=R()*2-1;z+=((R()*2-1)-z)*.0009;y+=(z-y)*.0006;const g=1+y*26,f=430+150*Math.sin(t*2.3+.4)+90*Math.sin(t*5.1+1)+900*y,E=Math.min(1,t/.05)*(t>2.6?Math.pow(Math.max(0,1-(t-2.6)/.8),1.3):1);d[i]=Math.tanh((l(x)*5.2+m(x)*1.5+e(x)*.42+(h[0](x,f)*.95+h[1](x,f*1.52+60)*.60+h[2](x,f*2.36)*.34)*1.5)*Math.max(.25,g)*1.1)*E}norm(d)});
// ------------------------------------------------------------ the tune on his desk radio
export function env(g,t,pts){g.setValueAtTime(pts[0][1],t+pts[0][0]);for(const [dt,v,l] of pts.slice(1))l?g.linearRampToValueAtTime(v,t+dt):g.exponentialRampToValueAtTime(Math.max(v,1e-4),t+dt)}
export function dum(c,o,t,v=1){const s=c.createOscillator(),g=c.createGain();s.frequency.setValueAtTime(150,t);s.frequency.exponentialRampToValueAtTime(52,t+.055);s.frequency.exponentialRampToValueAtTime(43,t+.40);env(g.gain,t,[[0,1e-4],[.003,v,1],[.16,v*.72],[.50,1e-4]]);s.connect(g).connect(o);s.start(t);s.stop(t+.55);const b=c.createOscillator(),h=c.createGain();b.type='triangle';b.frequency.setValueAtTime(210,t);b.frequency.exponentialRampToValueAtTime(98,t+.05);env(h.gain,t,[[0,1e-4],[.002,v*.45,1],[.12,1e-4]]);b.connect(h).connect(o);b.start(t);b.stop(t+.14)}
export function tek(c,o,n,t,v=1,f=2350){const s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();s.buffer=n;q.type='bandpass';q.frequency.value=f;q.Q.value=1.6;env(g.gain,t,[[0,1e-4],[.001,v*.95,1],[.018,v*.30],[.11,1e-4]]);s.connect(q).connect(g).connect(o);s.start(t,(t*7.3)%.8);s.stop(t+.13);for(const [m,a] of [[1,.34],[1.59,.20],[2.31,.12]]){const w=c.createOscillator(),h=c.createGain();w.frequency.setValueAtTime(f*.19*m*1.08,t);w.frequency.exponentialRampToValueAtTime(f*.19*m,t+.02);env(h.gain,t,[[0,1e-4],[.001,v*a,1],[.085,1e-4]]);w.connect(h).connect(o);w.start(t);w.stop(t+.1)}}
export function jing(c,o,n,t,v){const s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();s.buffer=n;q.type='highpass';q.frequency.value=Math.min(7600,c.sampleRate*.4);env(g.gain,t,[[0,1e-4],[.002,v,1],[.045,1e-4]]);s.connect(q).connect(g).connect(o);s.start(t,(t*3.1)%.7);s.stop(t+.06)}
const B=293.66,N={d:B,e:B*2**(1.5/12),f:B*2**(3/12),g:B*2**(5/12),a:B*2**(7/12),c:B*2**(-2/12)},R1='d.efede.ddefgfe.d.efedc.ddfedcd.',R2='a.gfe.fgagfed.c.defgfed.edcdd...';
export function reed(c,o,t,f,l,v){const g=c.createGain(),q=c.createBiquadFilter(),q2=c.createBiquadFilter();q.type='bandpass';q.frequency.value=1150;q.Q.value=.9;q2.type='peaking';q2.frequency.value=2500;q2.gain.value=7;env(g.gain,t,[[0,1e-4],[.008,v,1],[l*.8,v*.75],[l,1e-4]]);for(const d of [-9,7]){const s=c.createOscillator();s.type='sawtooth';s.frequency.setValueAtTime(f*1.045,t);s.frequency.exponentialRampToValueAtTime(f,t+.03);s.detune.value=d;s.connect(q);s.start(t);s.stop(t+l+.02)}q.connect(q2).connect(g).connect(o)}
// bars: one entry for every two bars. d: drums thin or full, r: which melody, b: bass
async function tune(rate,ch,bars){const L=BAR*2*bars.length,c=new OfflineAudioContext(ch,Math.round(L*rate),rate),n=nz(c,1),o=c.createGain(),w=c.createWaveShaper(),lo=c.createGain();o.gain.value=.9;w.curve=sat(1.9);w.oversample='2x';lo.connect(w).connect(o);o.connect(c.destination);const E=Q/2;
  bars.forEach(({d:full,r,b:bass},z)=>{const T0=z*BAR*2;for(let b=0;b<2;b++)for(let i=0;i<8;i++){const t=T0+b*BAR+i*E;if(D8[i])dum(c,lo,t,i?.86:1);if(T8[i])tek(c,o,n,t,.62);if(full){if(i===5)tek(c,o,n,t,.26,2900);if(i===7||(b&&i===3)){tek(c,o,n,t,.22,2700);tek(c,o,n,t+E/2,.30,3000)}if(b&&i===7)tek(c,o,n,t+E*.75,.2,3200)}else if(i===7)tek(c,o,n,t+E/2,.2,2900);for(let k=0;k<2;k++)jing(c,o,n,t+k*E/2+(k?E*.04:0),full?(k?.05:.10):(k?.018:.05))}
    if(r)[...(r===1?R1:R2)].forEach((x,i)=>{if(x!=='.')reed(c,o,T0+i*Q/4,N[x],Q/4*.92,i%4===0?.13:.095)});
    if(bass)for(let b=0;b<2;b++)for(const [i,l,f] of [[0,3,36.7],[3,1,36.7],[4,2.4,41.2]]){const t=T0+b*BAR+i*E,q=c.createOscillator(),g=c.createGain(),h=c.createBiquadFilter();q.type='sawtooth';q.frequency.value=f*2;h.type='lowpass';h.frequency.setValueAtTime(260,t);h.frequency.exponentialRampToValueAtTime(95,t+l*E*.9);env(g.gain,t,[[0,1e-4],[.012,.20,1],[l*E*.8,.14],[l*E*.98,1e-4]]);q.connect(h).connect(g).connect(lo);q.start(t);q.stop(t+l*E)}});
  return c.startRendering()}
function hallIR(c,sec){const r=c.sampleRate,n=r*sec|0,b=c.createBuffer(2,n,r);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch),R=rnd(ch?98765:4321);let l=0,m=0;const kl=1-Math.exp(-TAU*420/r),km=1-Math.exp(-TAU*2600/r),z=.4*r;for(let i=0;i<n;i++){const x=R()*2-1,t=i/r;l+=kl*(x-l);m+=km*(x-m);d[i]=Math.min(1,t/.012)*Math.min(1,(n-i)/z)*(l*4.6*Math.exp(-t*1.55)+(m-l)*1.1*Math.exp(-t*2.5)+(x-m)*.42*Math.exp(-t*5.5))*.5}for(const [t,g] of [[.021,.5],[.034,.38],[.055,.3],[.083,.22]])d[((t+ch*.004)*r)|0]+=g}return b}
const HUFF={not:1,where:1,quiet:1,work:1,face:1,please:1,five:1,mother:1,crunch:1},RADIO=[.62,-5.23,.90],MOUTH=[0,-.150,.02];
export class Snd{
  constructor(ctx,{lite=false,who='sound'}={}){const c=this.c=ctx;this.who=who;this.ready=false;this.live=[];const G=v=>{const g=c.createGain();g.gain.value=v;return g},F=(t,f,q=.5)=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b};this.G=G;this.F=F;
    const m=this.master=G(.78),cp=c.createDynamicsCompressor(),pg=G(1/3),lim=c.createWaveShaper(),cv=new Float32Array(4097);for(let i=0;i<4097;i++){const x=(i/2048-1)*3,a=Math.abs(x);cv[i]=Math.sign(x)*(a<.6?a:.6+.35*Math.tanh((a-.6)/.35))}lim.curve=cv;cp.threshold.value=-9;cp.ratio.value=7;cp.attack.value=.002;cp.release.value=.14;cp.knee.value=6;const hp=F('highpass',27,.7);m.connect(hp).connect(cp).connect(pg).connect(lim).connect(c.destination);
    // everything in the hall goes through one filter: time slows down, sound goes under water
    this.sl=F('lowpass',20000,.4);this.slW=F('lowpass',20000,.4);this.sl.connect(m);const rv=c.createConvolver();rv.buffer=this.walls(c,lite);const rg=G(.55);this.slW.connect(rv);rv.connect(rg).connect(m);this.rv=rv;
    this.world=G(1);this.world.connect(this.sl);this.wet=G(1);const wh=F('highpass',210,.5);this.wet.connect(wh).connect(this.slW);this.amb=G(1);this.am=F('lowpass',20000,.3);this.amb.connect(this.am).connect(this.sl);this.me=G(1);this.me.connect(m);this.fx=G(1);const fo=G(.72);this.fx.connect(fo).connect(m)}
  walls(c,lite){return hallIR(c,lite?2.2:3.6)}
  bank(){return {slap:[slapB,0,41],bald:[slapB,1,42],clap:[clapB],paper:[paperB,1],rustle:[paperB,0],splat:[splatB],slurp:[slurpB],pen:[penB],wing:[wingB],flap:[flapB],crick:[crickB],gasp:[gaspB],teeth:[teethB],huff0:[huffB,41],huff1:[huffB,58],gale:[galeB],...CRASH}}
  wr(n,d,g){this.g=g;crash(this,n,d,g)}
  tunes(r){return [tune(24000,1,[{d:0},{d:0,r:1},{d:0,b:1},{d:1,r:2}]),tune(r,2,[{d:1,r:1,b:1}])]}
  async load(){const c=this.c,B=this.bank();this.n=nz(c,2);this.b={};this.v={};for(const k in B){const [f,...a]=B[k];this.b[k]=f(c,...a);if(!c.startRendering)await new Promise(r=>setTimeout(r,8))}
    this.v={gasp:this.b.gasp,scream:this.b.gale};[this.A,this.T]=await Promise.all(this.tunes(c.sampleRate));this.ready=true;if(this.want&&!this.gone)this.room()}
  // ------------------------------------------------------------ where a sound is, heard from my head
  at(P){const e=this.g?.eye;if(!e||!P)return {k:.7,pan:0,l:.5};const d=sub(P,e.p),[x,y,z,w]=e.q,r=[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w)],l=Math.hypot(...d)||1e-3;return {l,k:1/(1+Math.pow(l/.55,1.2)),pan:cl((d[0]*r[0]+d[1]*r[1]+d[2]*r[2])/l*.8*Math.min(1,l/.08),-1,1)}}
  pan(v){const p=this.c.createStereoPanner?this.c.createStereoPanner():this.G(1);if(p.pan)p.pan.value=v;return p}
  // one sound, once. P: place, g: loudness, wet: how much hall, bus: where it goes
  shot(b,{P,g=1,wet=.3,rate=1,t=this.c.currentTime,off=0,dur=0,f=null,bus=this.world,wbus=this.wet,far=1}={}){if(!b)return null;const c=this.c,s=c.createBufferSource();s.buffer=b;s.playbackRate.value=rate;const a=this.at(P),k=P?mix(1,a.k,far):1;let n=s;if(f){const q=this.F(...f);n.connect(q);n=q}const o=this.G(g*k),p=this.pan(P?a.pan:0);n.connect(o).connect(p).connect(bus);if(wet){const w=this.G(g*wet*(.45+.55*k));n.connect(w).connect(wbus)}s.start(t,off);if(dur)s.stop(t+dur);return s}
  // moving air: a noise whose colour slides. pts: [[time, loudness]], fs: [[time, Hz]]
  air(t,pts,fs,{P,g=1,wet=.3,q=1.1,type='bandpass',bus=this.world,wbus=this.wet}={}){const c=this.c,s=c.createBufferSource(),f=this.F(type,fs[0][1],q),e=this.G(0),a=this.at(P),k=P?a.k:1,p=this.pan(P?a.pan:0),L=pts[pts.length-1][0];s.buffer=this.n;s.loop=true;env(f.frequency,t,fs);env(e.gain,t,pts.map(([x,v,l])=>[x,Math.max(1e-4,v*g*k),l]));s.connect(f).connect(e).connect(p).connect(bus);if(wet){const w=this.G(wet);e.connect(w).connect(wbus)}s.start(t,Math.random());s.stop(t+L+.02);return s}
  tone(t,fs,pts,{type='sine',bus=this.me,wet=0,wbus=this.wet}={}){const c=this.c,s=c.createOscillator(),e=this.G(0);s.type=type;env(s.frequency,t,fs);env(e.gain,t,pts);s.connect(e).connect(bus);if(wet){const w=this.G(wet);e.connect(w).connect(wbus)}s.start(t);s.stop(t+pts[pts.length-1][0]+.02);return s}
  // ------------------------------------------------------------ what never stops
  room(){this.want=1;if(this.rm||this.gone||!this.ready||(this.c.state==='suspended'&&!this.c.startRendering))return;const c=this.c,t=c.currentTime,G=this.G,F=this.F;this.rm=1;const loop=(b,rate=1)=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=rate;s.start(t+.03);this.loops.push(s);return s};this.loops=[];
    const a=G(.050);loop(this.n).connect(F('lowpass',170)).connect(a);a.connect(this.amb);this.own_(loop,c,G,F);
    {const f=this.bf=F('bandpass',620,1.3),g=this.bg=G(0);this.bpn=this.pan(0);loop(this.n,.9).connect(f).connect(g).connect(this.bpn).connect(this.amb)}
    // the night outside
    {const g=this.cg=G(0),w=G(.8);loop(this.b.crick).connect(g).connect(this.amb);g.connect(w).connect(this.wet)}
    // my wings
    {const s=this.w1=loop(this.b.wing),f=this.wf=F('lowpass',1700,.7),g=this.wg=G(0),p=this.wp=this.pan(0);s.connect(f).connect(g).connect(p).connect(this.me)}
    // blood going up the needle
    {const s=loop(this.n,1.3),f=F('bandpass',900,2.2),g=this.sg=G(0);s.connect(f).connect(g).connect(this.me)}
    // my sisters: the same song, a little higher
    this.sq=[0,1].map(i=>{const s=loop(this.b.wing,1.17+.14*i),f=F('bandpass',1250+320*i,.7),g=G(0),p=this.pan(0);s.connect(f).connect(g).connect(p).connect(this.amb);return {s,g,p}});
    this.nx=t+.6;this.hb=.2;this.gu=0}
  // he goes home, or I do: everything here falls silent for good
  leave(){this.gone=1;const t=this.c.currentTime;this.master.gain.setTargetAtTime(0,t,.09);for(const s of [...(this.loops||[]),...this.live])try{s.stop(t+.7)}catch(e){}setTimeout(()=>{try{this.master.disconnect()}catch(e){}},900);this.rm=0}
  // what only this place has
  own_(loop,c,G,F){
    // the radio: no bass, no treble, a little broken
    {const h=F('highpass',430,.9),l=F('lowpass',2500,1.1),k=c.createWaveShaper(),g=this.rg=G(0);k.curve=sat(3);this.rp=this.pan(0);const s=loop(this.A);s.connect(h).connect(l).connect(k).connect(g).connect(this.rp).connect(this.amb);const w=G(.35);g.connect(w).connect(this.wet)}
    {const g=this.pg=G(0);this.pp=this.pan(0);loop(this.b.pen).connect(g).connect(this.pp).connect(this.amb)}
  }
  again(){const t=this.c.currentTime;for(const s of this.live)try{s.stop(t+.05)}catch(e){}this.live=[];this.fin=0;this.hushT=0;for(const b of [this.fx,this.world])b.gain.setTargetAtTime(1,t,.02)}
  frame(g,dt){this.g=g;if(!this.rm)return;if((this.od=!this.od)){this.dd=dt;return}dt+=this.dd||0;const c=this.c,t=c.currentTime,s=(a,v,k=.05)=>a.setTargetAtTime(v,t,k),f=g.fly,m=g.mind,play=g.mode==='play',on=play&&f.on,sk=on&&!f.on.fix,th=play&&m.mine,b=g.blood/100,ts=g.ts,dead=g.mode==='dead',u=g.u??-1,win=g.mode==='win'||g.mode==='won';
    const head=add(AT,mp(m.m.M[3],add(m.m.J.H,MOUTH))),hand=add(AT,m.m.arm.r.T);this.head=head;
    // slow motion and the moment I die both close the ears
    let F=20000;if(play&&ts<.97)F=520*Math.pow(38,cl((ts-.2)/.8));if(dead)F=240*Math.pow(83,ss(.20,1.0,g.tm));if(win&&u>=0){const v=g.speed(u);F=v<.97?330*Math.pow(60,ss(.1,1,v)):20000}s(this.sl.frequency,F,.03);s(this.slW.frequency,Math.max(600,F),.03);
    // a hand in the air: the whole library holds its breath
    const hush=th?.30:win&&(u>=0?u<g.WT.calm:g.tm>.3)?0:1;s(this.amb.gain,hush*(sk?.8:1),hush<1?.07:.35);s(this.am.frequency,th?900:sk?3200:20000,.12);
    // wings
    const sp=f.spd,fly=(play&&!on)||(g.mode==='win'&&u<0)?1:0,zip=f.left&&f.t-f.left.t<.35?.30*(1-(f.t-f.left.t)/.35):0;const wv=g.son&&!g.son.buzz?0:1;s(this.wg.gain,wv*fly*(.050+.055*cl(sp/1.5)),fly?.05:.010);s(this.w1.playbackRate,(.90+.36*cl(sp/1.6)+zip+.05*cl(Math.abs(f.wy)/4))*(1-.26*b)*mix(.42,1,cl((ts-.2)/.8))*(1+.014*Math.sin(t*23)+.010*Math.sin(t*37)),.035);s(this.wf.frequency,1250+1500*cl(sp/1.5),.08);if(this.wp.pan)s(this.wp.pan,cl(-f.wy*.10,-.4,.4),.1);
    {const L=(g.sis?.all||[]).filter(q=>q.mode!=='away'&&q.mode!=='wait').sort((a,b)=>len(sub(a.p,f.p))-len(sub(b.p,f.p)));this.sq.forEach((o,i)=>{const q=L[i];if(!q||q.mode==='sit'||!(play||dead)){s(o.g.gain,0,.05);return}const a=this.at(q.p);s(o.g.gain,wv*(q.mode==='fall'?.5:1)*(.15*ss(.80,.03,a.l)+.016),.05);s(o.s.playbackRate,(1.17+.14*i)*(.94+.16*cl(q.spd))*mix(.45,1,cl((ts-.2)/.8)),.05);if(o.p.pan)s(o.p.pan,a.pan,.06)})}
    this.spot({g,dt,t,s,f,m,play,on,th,dead,win,u,head,hand});
    // his heart, when I sit on him. mine, when a hand comes
    if(sk||th){this.hb-=dt*(th?(th.wind?2.7:2.2):1.15+m.lvl()*.7);if(this.hb<=0){this.hb=1;const v=(sk?.42:.24)*(th?1.25:.85);this.tone(t,[[0,72],[.05,52],[.14,44]],[[0,1e-4],[.010,v,1],[.16,1e-4]]);this.tone(t+.13,[[0,62],[.05,46],[.12,40]],[[0,1e-4],[.010,v*.62,1],[.13,1e-4]])}}else this.hb=.15;
    // drinking: every gulp a little higher, like a glass that fills up
    s(this.sg.gain,on&&g.sip?.030:0,.03);if(on&&g.sip){this.gu-=dt;if(this.gu<=0){this.gu=mix(.24,.12,cl(f.on.time/3.5));this.gulp(t,g.blood)}}else this.gu=.02}
  // the radio, the pen, his breath, the clock: each from its own place
  spot({g,t,s,f,m,on,dead,win,head,hand}){let a=this.at([RADIO[0]+AT[0],RADIO[1]-5+5+0,RADIO[2]]);a=this.at([AT[0]+.70,AT[1]-.53,.86]);s(this.rg.gain,.50*mix(.42,1,a.k)*(g.L?.dark?.75:1),.1);s(this.cg.gain,win?0:{day:0,dusk:.012,ember:.018,night:.034}[g.L?.mood]||0,.8);if(this.rp.pan)s(this.rp.pan,a.pan,.1);a=this.at(hand);s(this.pg.gain,m.ink>0&&m.mode==='work'&&m.m.pen==='hand'&&!dead&&!win?.11*a.k*(on&&f.on.r.space===1?1.8:1):0,.018);if(this.pp.pan)s(this.pp.pan,a.pan,.1);
    a=this.at(head);const br=Math.cos(m.t*1.55),near=ss(1.2,.10,a.l);s(this.bg.gain,(br>0?.050:.036)*Math.abs(br)*near*(m.mode==='raise'||m.mode==='itch'?0:1)*(1+m.lvl()*1.2),.08);s(this.bf.frequency,br>0?820:520,.1);if(this.bpn.pan)s(this.bpn.pan,a.pan,.1);
    // the clock on the wall
    if(t>this.nx-.12){const q=Math.max(t,this.nx);if(!win&&!dead)this.shot(this.n,{g:.13,wet:1.5,t:q,off:.1,dur:.035,f:['bandpass',(this.tk=!this.tk)?2100:1650,6],bus:this.amb});this.nx=q+[1,1,.86,.72,.60,.48][g.stage||0]}}
  gulp(t,b,v=.17){const f=165*Math.pow(2,b/100*1.55);this.tone(t,[[0,f*.72],[.030,f*1.22],[.085,f*.95]],[[0,1e-4],[.008,v,1],[.045,v*.5],[.095,1e-4]]);this.tone(t,[[0,f*1.9],[.03,f*2.9]],[[0,1e-4],[.005,v*.16,1],[.05,1e-4]])}
  // where he used to say something: pain goes in through his teeth, annoyance out through his nose. now and then, not every time
  mutter(k,t){if(k==='ow'||k==='ow2'||k==='ah')this.shot(this.b.teeth,{P:this.head,g:.62,wet:.35,rate:.93+.14*Math.random(),far:.6,t:t+.07});else if(HUFF[k]&&t>(this.hf||0)){this.hf=t+3.5;this.shot(this.b[Math.random()<.5?'huff0':'huff1'],{P:this.head,g:.75,wet:.30,rate:.90+.18*Math.random(),far:.6,t})}}
  // ------------------------------------------------------------ what happens
  ev(n,d,g){this.g=g;if(!this.rm)return;const t=this.c.currentTime,B_=this.b,r=(a=.94,b=1.06)=>a+(b-a)*Math.random(),f=g.fly,hand=k=>k==='feet'?add(AT,[0,-.35,.15]):add(AT,(g.m.arm[k]||g.m.arm.r).T),desk=add(AT,[-.02,-.50,.83]);
    if(n==='slap'){if(d.kill)return this.death(t,d);const bald=!d.paper&&g.m&&d.P[2]>1.36&&!d.air,h=d.P[2]>1.2&&!d.paper;this.shot(d.paper?B_.paper:bald?B_.bald:B_.slap,{P:d.P,g:1.25,wet:1.15,rate:r(),far:.6});this.tone(t,[[0,98],[.09,44]],[[0,1e-4],[.003,.55*this.at(d.P).k,1],[.20,1e-4]],{bus:this.world})}
    else if(n==='clap'){if(d.kill)return this.death(t,d);this.shot(B_.clap,{P:d.P,g:1.15,wet:1.3,rate:r(),far:.6})}
    else if(n==='close'){this.tone(t,[[0,92],[.42,30]],[[0,1e-4],[.012,.42,1],[.5,1e-4]]);for(let i=0;i<3;i++)this.gulp(t+.10+i*.09,g.blood+8+i*9,.13);const n=Math.min(5,(g.mul||0)+1),B=this.b||this.B;for(let i=0;i<(n>1?2:1);i++)if(B?.h_glass)this.shot(B.h_glass,{g:.30+.05*n,rate:.92*Math.pow(2,[0,0,3,5,7,10][n]/12)*(i?1.5:1),wet:.55,off:0,t:t+.03+i*.07})}
    else if(n==='whoosh'){const P=hand(d.k),L=d.k==='paper'?.15:.13;this.air(t,[[0,1e-4],[L*.8,.95,1],[L+.05,1e-4]],[[0,320],[L,1900],[L+.05,700]],{P,g:d.k==='paper'?1.1:.85,wet:.5,q:.8})}
    else if(n==='raise')this.air(t,[[0,1e-4],[.09,.20,1],[.20,.10,1],[.30,.17,1],[.44,1e-4]],[[0,900],[.2,1700],[.44,800]],{P:hand('l'),g:1.8,wet:.4,q:.6});
    else if(n==='wind'){const L=d||.3;this.air(t,[[0,1e-4],[L*.85,.42,1],[L,1e-4]],[[0,1100],[L,3000]],{P:this.head,g:2.1,wet:.5,q:1.6})}
    else if(n==='say')this.mutter(d,t);
    else if(n==='rustle')this.shot(B_.rustle,{P:hand('r'),g:.42,wet:.45,rate:r(.9,1.15)});
    else if(n==='drop'){for(const [x,v] of [[.10,.5],[.21,.32],[.29,.2],[.35,.12]])this.shot(this.n,{P:desk,g:v,wet:.8,t:t+x,off:.3+x,dur:.03,f:['bandpass',2300+900*x,7]})}
    else if(n==='pick')this.shot(this.n,{P:desk,g:.3,wet:.6,off:.2,dur:.03,f:['bandpass',1900,6]});
    else if(n==='tick'){for(const x of [0,.07])this.shot(this.n,{P:this.head,g:.4,wet:.4,t:t+x,off:.5,dur:.02,f:['bandpass',4200,8]})}
    else if(n==='sniff'){for(const x of [0,.20])this.air(t+x,[[0,1e-4],[.09,.30,1],[.13,1e-4]],[[0,1500],[.13,2900]],{P:this.head,wet:.4,q:1.4})}
    else if(n==='land'){for(let i=0;i<5;i++)this.shot(this.n,{g:.10+.08*Math.random(),wet:0,t:t+i*.013+.006*Math.random(),off:Math.random(),dur:.006,f:['highpass',3500,.7],bus:this.me});this.tone(t+.09,[[0,520],[.05,260]],[[0,1e-4],[.004,.10,1],[.06,1e-4]])}
    else if(n==='stage')this.strike(t,d);
    else if(n==='gust'){const L=d;this.air(t,[[0,1e-4],[L*.32,.60,1],[L*.6,.42,1],[L,1e-4]],[[0,240],[L*.35,640],[L*.7,420],[L,220]],{g:1.0,wet:.55,q:.55});this.air(t+.1,[[0,1e-4],[L*.4,.10,1],[L*.9,1e-4]],[[0,1500],[L*.4,2900],[L*.9,1700]],{g:1,wet:.4,q:2.6});for(let i=0;i<16;i++)this.shot(this.n,{g:.05+.09*Math.random(),wet:.5,t:t+.35+Math.random()*(L-.6),off:Math.random(),dur:.012+.02*Math.random(),f:['bandpass',2600+3200*Math.random(),2.2]})}
    else if(n==='faint')this.tone(t,[[0,560],[.75,130]],[[0,1e-4],[.04,.20,1],[.8,1e-4]],{type:'triangle'});
    else if(n==='second')this.shot(this.n,{g:.34,wet:.9,off:.1,dur:.03,f:['bandpass',d%2?2100:1650,6]});
    else if(n==='late')this.late(t);
    else if(n==='splash')this.shot(B_.splat,{P:d.P,g:.55,wet:.5,rate:1.35});
    else if(n==='dry')this.shot(B_.slurp,{g:.34,wet:0,rate:r(1.05,1.2),bus:this.me});
    else if(n==='full'){this.gulp(t+.22,100,.20);for(const [x,k] of [[.34,1],[.46,1.5]])this.shot(B_.h_glass,{g:.42,rate:1.12*k,wet:.55,off:0,t:t+x})}
    else if(n==='inhale')this.shot(this.v.gasp,{P:this.head,g:.85,wet:.6,far:.3});
    else if(n==='scream')this.finale(t,g);
    else if(n==='back')this.rewind(t,d)}
  // the time is over
  late(t){this.strike(t,3);this.strike(t+.55,1)}
  // the clock strikes: something new begins
  strike(t,k){const f=[0,196,233.1,174.6,220,155.6][k]||196;for(const [m,a,l] of [[.5,.16,3.2],[1,.22,2.4],[1.19,.12,1.6],[1.5,.07,1.2],[2,.09,1.0],[2.74,.05,.6],[4.07,.03,.35]])this.tone(t,[[0,f*m*1.004],[.05,f*m]],[[0,1e-4],[.004,a,1],[l*.3,a*.4],[l,1e-4]],{bus:this.world,wet:.8});this.shot(this.n,{g:.22,wet:.9,t,off:.4,dur:.02,f:['bandpass',2600,3]})}
  // the tape runs backwards and all the books go home. D: how long
  rewind(t,D){const c=this.c;for(const s of this.live)try{s.stop(t+.06)}catch(e){}this.live=[];this.fx.gain.setTargetAtTime(1,t,.02);const fx={bus:this.fx,wbus:this.wetF||this.wet};
    if(!this.Tr){const a=this.T,b=c.createBuffer(a.numberOfChannels,a.length,a.sampleRate);for(let k=0;k<a.numberOfChannels;k++){const x=a.getChannelData(k),y=b.getChannelData(k);for(let i=0,n=x.length;i<n;i++)y[i]=x[n-1-i]}this.Tr=b}
    {const s=c.createBufferSource(),q=this.F('lowpass',3800,.5),o=this.G(0),w=this.G(.35);s.buffer=this.Tr;s.loop=true;env(s.playbackRate,t,[[0,.30],[D*.50,2.1],[D*.94,1.1]]);env(o.gain,t,[[0,1e-4],[.12,.80,1],[D*.82,1.15,1],[D*.95,1e-4]]);s.connect(q).connect(o).connect(this.fx);o.connect(w).connect(fx.wbus);s.start(t);s.stop(t+D)}
    {const s=c.createBufferSource(),o=this.G(0),w=this.G(.5);s.buffer=this.b.flap;s.loop=true;env(s.playbackRate,t,[[0,.7],[D*.9,2.6]]);env(o.gain,t,[[0,1e-4],[D*.4,.16,1],[D*.9,.42,1],[D*.98,1e-4]]);s.connect(o).connect(this.fx);o.connect(w).connect(fx.wbus);s.start(t);s.stop(t+D)}
    this.air(t,[[0,1e-4],[D*.6,.16,1],[D*.94,.50,1],[D*.97,1e-4]],[[0,220],[D*.95,2900]],{...fx,wet:.4});
    this.homed(t+D*.955,fx)}
  homed(h,fx){this.tone(h,[[0,120],[.10,50],[.5,38]],[[0,1e-4],[.004,.85,1],[.14,.4],[.5,1e-4]],{...fx,wet:.3});for(let i=0;i<9;i++)this.shot(this.b.slap,{g:i?.10+.16*Math.random():.65,wet:.9,rate:.42+.25*Math.random(),t:h+(i?-.10+.22*Math.random():0),f:['lowpass',1100,.5],...fx})}
  // the hand lands on me: one hit, then nothing, then the room again without me in it
  death(t,d){const m=this.fx;this.shot(d.by==='clap'?this.b.clap:d.by==='thrown'?this.b['h_'+d.k]||this.b.slap:this.b.slap,{g:1.5,wet:.9,rate:.72,bus:m,f:['lowpass',2400,.5]});this.tone(t,[[0,105],[.10,46],[.7,27]],[[0,1e-4],[.002,1.15,1],[.18,.55],[.75,1e-4]],{bus:m});this.shot(this.b.splat,{g:.75,wet:.35,t:t+.27,rate:.9+.2*Math.random(),bus:m});this.tone(t+.05,[[0,3150],[1.3,3090]],[[0,1e-4],[.03,.022,1],[1.3,1e-4]],{bus:m})}
  // he screams, 31,903 books leave the shelves, time stops, comes back with the whole hall as the radio, and he is sorry
  finale(t0,g){const c=this.c,W=g.WT,L=this.live=[],K=x=>{if(x)L.push(x);return x},fx={bus:this.fx,wbus:this.wetF||=(()=>{const w=this.G(1);w.connect(this.rv);return w})()},R=rnd(91);this.fin=t0;
    {const s=c.createBufferSource(),o=this.G(1),w=this.G(1),n=90,cv=new Float32Array(n),D=W.up+1.2;s.buffer=this.v.scream;if(s.buffer){for(let i=0;i<n;i++){const u=i/(n-1)*D,v=g.speed(u);cv[i]=mix(.30,1,ss(.1,1,v))}s.playbackRate.setValueCurveAtTime(cv,t0,D);env(o.gain,t0,[[0,1.05],[W.slow1,.80,1],[W.up-.6,.62,1],[W.up,1,1]]);w.gain.value=1.1;s.connect(o).connect(this.fx);o.connect(w).connect(fx.wbus);s.start(t0);K(s)}}
    const h=t0+.10;K(this.tone(h,[[0,128],[.22,38],[2.2,25]],[[0,1e-4],[.004,1.05,1],[.5,.72],[2.6,1e-4]],{...fx,wet:.35}));K(this.air(h,[[0,1e-4],[.003,.62,1],[.10,.30],[1.3,1e-4]],[[0,5200],[.7,240],[1.3,200]],{...fx,wet:.9,type:'lowpass',q:.5}));
    // under water: pages, a low chord
    {const s=K(c.createBufferSource()),q=this.F('bandpass',1500,.7),o=this.G(0),w=this.G(.8);s.buffer=this.b.flap;s.loop=true;s.playbackRate.value=.40;env(o.gain,h,[[0,1e-4],[.9,.20,1],[W.up-.4,.24,1],[W.up+.5,1e-4]]);s.connect(q).connect(o).connect(this.fx);o.connect(w).connect(fx.wbus);s.start(h);s.stop(h+W.up+.7)}
    for(const [f,a] of [[55,.17],[82.4,.11],[110.6,.055],[164.2,.03]])K(this.tone(h,[[0,f*1.02],[W.up,f*.94]],[[0,1e-4],[.8,a,1],[W.up-.5,a,1],[W.up-.05,1e-4]],{...fx,type:'triangle',wet:.5}));
    const b0=t0+W.beat;K(this.air(b0-.95,[[0,1e-4],[.92,.42],[.95,1e-4]],[[0,180],[.95,3400]],{...fx,wet:.5}));
    // the tune, big
    {const s=K(c.createBufferSource()),o=this.G(2.1),w=this.G(.22);s.buffer=this.T;s.connect(o).connect(this.fx);o.connect(w).connect(fx.wbus);s.start(b0);s.stop(b0+BAR*2);const e=b0+BAR*2,x=K(this.G(1));x.connect(this.fx);const y=this.G(.8);x.connect(y).connect(fx.wbus);dum(c,x,e,1.2);tek(c,x,this.n,e,.7);this.kicks=[];for(let b=0;b<2;b++)D8.forEach((v,j)=>{if(v)this.kicks.push([W.beat+b*BAR+j*Q/2,j?.6:1])});this.kicks.push([W.beat+BAR*2,1.6])}
    // books hit the floor for a while. the last one waits until he has said sorry
    const th=(t,v,k)=>K(this.air(t,[[0,1e-4],[.002,v,1],[.03,v*.3],[.13,1e-4]],[[0,260*k],[.13,200*k]],{...fx,wet:.55,type:'lowpass',q:.5}));for(let i=0;i<150;i++){const u=(R()+R())/2;th(t0+W.up+.1+u*3.9,.10+.5*R()**2,.8+3.2*R())} th(t0+W.sorry+1.35,.9,2.6);th(t0+W.sorry+1.46,.35,3.4)}
}
