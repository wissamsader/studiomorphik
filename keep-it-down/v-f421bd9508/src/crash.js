// everything that drops, tips over and breaks. written sample by sample, like the rest
import {add} from './man.js'; import {AT} from './world.js';
const TAU=Math.PI*2,rnd=s=>{let a=s;return()=>{a=Math.imul(a,1103515245)+12345|0;return(a>>>16&32767)/32768}},R=Math.random,rr=(a,b)=>a+(b-a)*R();
const make=(c,s,ch,f)=>{const r=c.sampleRate,n=r*s|0,b=c.createBuffer(ch,n,r);for(let k=0;k<ch;k++){const d=b.getChannelData(k);f(d,r,n,k);let m=0;for(const x of d)m=Math.max(m,Math.abs(x));if(m)for(let i=0;i<n;i++)d[i]*=.92/m}return b};
// the same for the long ones: a few milliseconds of work, then the next picture, then more
const rest=c=>c.startRendering||typeof setTimeout==='undefined'?null:new Promise(r=>setTimeout(r,4));
const makeL=async(c,s,ch,f)=>{const r=c.sampleRate,n=r*s|0,b=c.createBuffer(ch,n,r);for(let k=0;k<ch;k++){const d=b.getChannelData(k);await f(d,r,n,k);let m=0;for(const x of d)m=Math.max(m,Math.abs(x));if(m)for(let i=0;i<n;i++)d[i]*=.92/m;await rest(c)}return b};
const bp=(r,f,q)=>{let a=0,b=0;const w=2*Math.sin(Math.PI*Math.min(f/r,.24)),k=1/q;return x=>{a+=w*b;const h=x-a-k*b;b+=w*h;return b*k}};
// m: how it rings [Hz, seconds, loudness]. b: the thud under it. n: the scratch at the first moment
const K={wood:{m:[[172,.070,.9],[318,.055,.7],[547,.040,.5],[905,.028,.3]],b:[92,.075,.9],n:[1400,.010,.9]},brass:{m:[[612,.50,.42],[1478,.38,.40],[2644,.26,.28],[4120,.18,.18],[5730,.12,.09]],b:[160,.030,.5],n:[3200,.006,.6]},
  tin:{m:[[388,.085,.6],[871,.10,.5],[1534,.085,.40],[2483,.065,.28],[3420,.05,.2]],b:[130,.05,.7],n:[2200,.018,.8]},book:{m:[[118,.06,.7],[205,.045,.4]],b:[70,.090,1],n:[850,.030,1]},
  china:{m:[[1655,.12,.5],[2983,.10,.45],[4426,.075,.32],[6120,.05,.2]],b:[240,.02,.35],n:[4200,.005,.6]},glass:{m:[[2350,.24,.45],[3910,.20,.4],[5620,.14,.3],[7680,.09,.2]],b:[300,.015,.25],n:[5200,.005,.6]},
  stick:{m:[[1240,.022,.6],[2360,.018,.5],[3890,.012,.3]],b:[400,.010,.2],n:[2600,.005,.5]},bell:{m:[[1910,.62,.36],[2735,.50,.32],[3985,.36,.22],[5240,.24,.14],[410,.07,.5]],b:[150,.03,.5],n:[2600,.010,.6]},
  soft:{m:[],b:[84,.085,1],n:[380,.045,.6]},frame:{m:[[240,.060,.6],[430,.050,.5],[2900,.070,.14],[4700,.050,.10]],b:[115,.055,.7],n:[1700,.012,.7]}};
// one ringing tone, added to y from sample i0 on: a*e^(-t/s)*sin(w*t+p). every sample follows from the two before it, that is twenty times quicker than asking for a sine each time
const ring=(y,r,f,s,a,p,i0=0,n=y.length)=>{const w=TAU*f/r,k=Math.exp(-1/(r*s)),c=2*k*Math.cos(w),q=k*k;let x1=a*Math.sin(p-w)/k,x0=a*Math.sin(p);n=Math.min(n,i0+(r*s*14|0));for(let i=i0;i<n;i++){y[i]+=x0;const x=c*x0-q*x1;x1=x0;x0=x}};
const strike=(d,r,at,k,v,f0,R_)=>{const Q=K[k],o=at*r|0;let L=.12;for(const m of Q.m)L=Math.max(L,m[1]*6);const n=Math.min(d.length-o,L*r|0),g=bp(r,Q.n[0]*f0,1.1),ph=R_()*TAU,W=Q.m.flatMap(([f,t,a])=>{const x=f*f0*(.985+.03*R_());return[[x,t,a*.62,R_()*TAU],[x*(1.004+.006*R_()),t*.8,a*.38,R_()*TAU]]}),y=new Float64Array(Math.max(0,n));for(const [f,s,a,p] of W)ring(y,r,f,s,a,p);
  {const e=Q.b[1],f=Q.b[0]*f0,i1=Math.min(n,.09*r|0);for(let i=0;i<i1;i++){const t=i/r;y[i]+=Q.b[2]*Math.exp(-t/e)*Math.sin(TAU*(f*t-.8*Math.exp(-t/.010))+ph)}if(i1<n)ring(y,r,f,e,Q.b[2]*Math.exp(-i1/r/e),TAU*f*i1/r+ph,i1)}
  const kn=Math.exp(-1/(r*Q.n[1]));let en=Q.n[2]*2.4;const na=.0007*r;for(let i=0;i<n;i++){const z=g(R_()*2-1);if(en>1e-7){y[i]+=z*en;en*=kn}d[o+i]+=y[i]*v*(i<na?i/na:1)}};
export const hitB=(c,k)=>make(c,Math.max(.3,...K[k].m.map(m=>m[1]*5)),1,(d,r)=>strike(d,r,0,k,1,1,rnd(91+k.length*7+k.charCodeAt(0))));
// a cup that is not a cup anymore
export const smashB=(c,k)=>makeL(c,1.15,2,async(d,r,n,ch)=>{const Q=rnd(17+ch*5),e=bp(r,5200,.7);for(let i=0;i<r*.12;i++)d[i]+=e(Q()*2-1)*2.2*Math.exp(-i/r/.016);strike(d,r,0,k,1.1,.8,Q);for(let j=0;j<38;j++){const u=Math.pow(Q(),1.7),t=.008+u*.80;strike(d,r,t,k,(.62*Math.pow(1-u,1.3)+.05)*(.4+.6*Q()),.75+1.0*Q(),Q);if(j%5===4)await rest(c)}});
// hundreds of books, far away and all at once
export const fallB=(c)=>makeL(c,3.4,2,async(d,r,n,ch)=>{const Q=rnd(311+ch*37),a=bp(r,2100,.7),l=bp(r,240,.8),kg=Math.exp(-1/(r*.010));let g=0,p=0;for(let i=0;i<n;i++){const t=i/r,e=Math.min(1,t/.7)*Math.pow(Math.max(0,1-t/3.4),1.3);p+=(38+30*Q())/r;if(p>1){p-=1;g=.3+.7*Q()}g*=kg;const x=Q()*2-1;d[i]=(a(x)*g*.22+l(x)*.10)*e}
  await rest(c);for(let j=0;j<190;j++){if(j%30===29)await rest(c);const u=Q(),t=.10+2.7*Math.pow(u,.8)*(.8+.2*Q()),o=t*r|0,f=210+520*Q()*Q(),s=.022+.05*Q(),v=(.25+.75*Q()*Q())*Math.min(1,.25+t/.8)*(1-.55*u),q=bp(r,f,.9),w=52+60*Q(),m=Math.max(0,Math.min(Math.ceil(s*6*r),n-o)),y=new Float64Array(m),ke=Math.exp(-1/(r*s));let en=2.6;ring(y,r,w,s*1.3,.8,0);for(let i=0;i<m;i++){y[i]+=q(Q()*2-1)*en;en*=ke;d[o+i]+=v*y[i]*(i<.001*r?i/(.001*r):1)}}});
export const CRASH={...Object.fromEntries(Object.keys(K).map(k=>['h_'+k,[hitB,k]])),smash:[smashB,'china'],shatter:[smashB,'glass'],fall:[fallB]};
// what happened, and how it sounds. s: the sound engine
export function crash(s,n,d,g){if(!s.rm)return;const c=s.c,t=c.currentTime,B=s.b;
  if(n==='slam'&&d.soft){const P=d.P,k=d.k||1;s.shot(B.h_soft,{P,g:1.7*k,rate:.72,wet:.7,far:.4});s.shot(B.h_soft,{P,g:.8*k,rate:1.2,wet:.4,far:.4,t:t+.02});s.tone(t,[[0,74],[.12,38],[.4,30]],[[0,1e-4],[.004,.42*k,1],[.12,.15],[.42,1e-4]],{bus:s.world});if(B.rustle)s.shot(B.rustle,{P,g:.6*k,wet:.4,t:t+.02,rate:.8});
    const T=add(AT,[-.9,.35,.55]);for(let i=0;i<5;i++)s.shot(B[['h_glass','h_bell','h_stick','h_glass','h_bell'][i]],{P:T,g:rr(.10,.26)*k,rate:rr(.9,1.2),wet:.5,t:t+rr(.02,.30)});for(let i=0;i<3;i++)s.tone(t+.05+i*.11,[[0,310+90*i],[.09,250+70*i]],[[0,1e-4],[.02,.035*k,1],[.12,1e-4]],{type:'triangle',bus:s.world,wet:.3})}
  else if(n==='ring'){for(let i=0;i<26;i++)s.shot(B.h_bell,{P:d.P,g:.42*(1-i/40),rate:1.10+.02*(i%2),wet:.7,far:.5,t:t+.10+i*.047})}
  else if(n==='slam'){const P=d.P;s.shot(B.h_wood,{P,g:1.9*(d.k||1),rate:.58,wet:1.5,far:.45});s.shot(B.h_wood,{P,g:.9,rate:.92,wet:.8,far:.45,t:t+.012});s.tone(t,[[0,86],[.10,46],[.5,33]],[[0,1e-4],[.003,.9*s.at(P).k+.12,1],[.14,.35],[.55,1e-4]],{bus:s.world});s.shot(B.rustle,{P,g:.8,wet:.7,t:t+.03,rate:.9});
    for(let i=0;i<7;i++)s.shot(B[['h_china','h_brass','h_tin','h_stick','h_china','h_stick','h_brass'][i]],{P:add(P,[rr(-.6,.6),rr(-.1,.1),0]),g:rr(.10,.30),rate:rr(.85,1.25),wet:.6,t:t+rr(.02,.42)})}
  else if(n==='knock'){const b=B['h_'+d.k];if(b)s.shot(b,{P:d.P,g:Math.min(.95,.10+.20*d.v)*(d.k==='stick'?.45:d.k==='soft'?.7:1),rate:rr(.86,1.16),wet:.75,far:.8})}
  else if(n==='smash'){s.shot(d.k==='glass'?B.shatter:B.smash,{P:d.P,g:.95,rate:rr(.92,1.06),wet:1.1,far:.6})}
  else if(n==='take'){const b=B['h_'+d.k];if(b)for(const [x,v] of [[0,.22],[.07,.12]])s.shot(b,{P:d.P,g:v,rate:rr(1,1.2),wet:.4,t:t+x})}
  else if(n==='toss'){s.air(t,[[0,1e-4],[.07,.9,1],[.34,1e-4]],[[0,420],[.10,1500],[.34,480]],{P:d.P,g:1.35,wet:.5,q:.9});if(d.k==='book')s.shot(B.flap,{P:d.P,g:.8,wet:.4,dur:.5,rate:1.3})}
  else if(n==='bonk'){s.death(t,{by:'thrown',k:d.k})}
  else if(n==='sweep'){s.shot(B.rustle,{P:d.P,g:1.1,wet:.7,rate:.8});s.air(t,[[0,1e-4],[.16,.7,1],[.42,1e-4]],[[0,260],[.2,1100],[.42,420]],{P:d.P,g:1.2,wet:.5,q:.7});for(let i=0;i<9;i++)s.shot(B[['h_china','h_tin','h_brass','h_book','h_stick'][i%5]],{P:add(d.P,[-.6+i*.15,0,0]),g:rr(.15,.4),rate:rr(.8,1.2),wet:.7,t:t+.03+i*.035})}
  // one single book, in a very quiet hall
  else if(n==='one'){const b=g.wr&&g.wr.from;if(!b)return;const P=[b.x*.7,b.y,.05],a=t+(g.wr.oneT||1.15);s.shot(B.rustle,{P:[b.x,b.y,b.z],g:.5,wet:1,far:.25,t:t+.15,rate:1.2,dur:.4});s.shot(B.h_book,{P,g:.75,wet:1.5,far:.18,t:a});s.shot(B.h_book,{P,g:.28,wet:.8,far:.18,t:a+.11,rate:1.3});s.shot(B.h_wood,{P,g:.25,wet:1.1,far:.2,t:a,rate:.8})}
  else if(n==='heap'){const k=Math.min(1,d.n/900);s.shot(B.fall,{P:d.P,g:(.55+.9*k)*(d.row?.75:1),wet:1.5,far:.16,rate:d.n<200?1.12:.94,t:t+(d.t||.55)});if(d.n>500)s.shot(B.fall,{P:add(d.P,[0,6,0]),g:.5+.5*k,wet:1.8,far:.14,rate:.8,t:t+(d.t||.55)+.5});for(let i=0;i<8;i++)s.shot(B.h_book,{P:add(d.P,[rr(-2,2),i*(d.row?2.4:.5),-1]),g:rr(.5,1.1),wet:1.6,far:.2,rate:rr(.8,1.2),t:t+(d.t||.55)+.45+i*(d.row?.21:.13)+rr(0,.08)})}}
