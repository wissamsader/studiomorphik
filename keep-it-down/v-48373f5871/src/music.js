// the orchestra. every day has its own piece, the start screens have a calm one, and each room has an ending whose biggest chord comes when everything falls.
// old recordings by Musopen, free for everybody (public domain). nothing waits for this: the game runs without it
import {TRACKS} from './tracks.js';
const BASE=typeof document!=='undefined'&&document.querySelector('base')?'../music/':'music/';
export const VOL=1.3,RISE=[.74,.82,.89,.95,1,1.06]; // how loud, and louder the more he has been bitten
// a twentieth of a second of nothing, for the phones that only believe in sound that starts under a finger
const hush=()=>{const n=400,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),s=(o,t)=>{for(let i=0;i<4;i++)b[o+i]=t.charCodeAt(i)};s(0,'RIFF');v.setUint32(4,36+n,true);s(8,'WAVE');s(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);s(36,'data');v.setUint32(40,n,true);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))};
export class Music{
  constructor(ctx){const c=this.c=ctx;this.off=!!c.startRendering;this.files=new Map();this.bad={};this.fin={};this.i={};this.n=this.have='';this.life=-1;this.play_=0;this.quiet=0;this.k=0;this.see=0;
    const G=v=>{const g=c.createGain();g.gain.value=v;return g};this.g=G(0);this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=20000;this.lp.Q.value=.3;this.out=G(1);this.hall=G(.10);this.up=G(1);this.lp.connect(this.up);this.up.connect(this.g);this.g.connect(this.out);this.g.connect(this.hall);
    if(!this.off){const e=this.el=new Audio();e.preload='auto';e.addEventListener('ended',()=>{if(this.play_)this.go(0)});c.createMediaElementSource(e).connect(this.lp);c.addEventListener('statechange',()=>this.sync())}}
  // into the sound of this room: under the slow motion filter, and a little of it into the hall, so that it rings on when a hand cuts it off
  to(s){if(this.s){this.out.disconnect();this.hall.disconnect();const t=this.c.currentTime;this.g.gain.cancelScheduledValues(t);this.g.gain.setValueAtTime(0,t);this.k++;this.play_=0;this.n='';this.life=-1;this.halt()}this.since=undefined;this.s=s;if(!s)return;s.mu=this;this.out.connect(s.sl);this.hall.connect(s.wet)}
  get(n){const T=TRACKS[n];if(!T||this.bad[n]>performance.now())return Promise.resolve(null);let p=this.files.get(n);if(p)return p;p=fetch(BASE+T.f).then(r=>{if(!r.ok)throw new Error(r.status);return this.off?r.arrayBuffer().then(b=>this.c.decodeAudioData(b)):r.blob().then(b=>URL.createObjectURL(b))}).catch(()=>{this.files.delete(n);this.bad[n]=performance.now()+9000;return null});this.files.set(n,p);
    if(this.files.size>6&&!this.off)for(const [k,q] of this.files)if(k!==n&&k!==this.n&&k!==this.have){this.files.delete(k);q.then(u=>u&&URL.revokeObjectURL(u));break}return p}
  end_(id){if(this.fin[id])return this.fin[id].p;const T=TRACKS['fin_'+id],F=this.fin[id]={T};if(T)F.p=fetch(BASE+T.f).then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&this.c.decodeAudioData(b)).then(b=>{F.b=b}).catch(()=>{this.fin[id]=null});return F.p}
  touch(){const e=this.el;if(!e||this.un||this.play_)return;this.un=1;if(!e.src)e.src=hush();const p=e.play();if(p&&p.then)p.then(()=>{if(!this.play_)e.pause()}).catch(()=>{this.un=0})}
  go(at){if(this.off){this.halt();const b=this.bs=this.c.createBufferSource();b.buffer=this.buf;b.connect(this.lp);b.start(this.c.currentTime,at);this.at_=at;this.t_=this.c.currentTime;return}
    const e=this.el,k=this.k,f=()=>{if(k!==this.k)return;if(at||e.currentTime)try{e.currentTime=at}catch(x){}this.sync()};if(e.readyState>0||!at)f();else e.addEventListener('loadedmetadata',f,{once:true})}
  sync(){const e=this.el;if(!e||!this.have)return;if(this.play_&&this.c.state==='running'){if(e.paused||e.ended){const p=e.play();if(p&&p.catch)p.catch(()=>{this.un=0})}}else if(!e.paused)e.pause()}
  // the second this piece is at, and how much a quiet place is lifted there
  now(){return this.off?this.at_+this.c.currentTime-this.t_:this.el.currentTime}
  lift(s){const L=TRACKS[this.have]?.lift;return L?Math.pow(10,(+L[Math.max(0,Math.min(L.length-1,s|0))]||0)*.7/20):1}
  // switched off: silent at once, also while the game waits and nobody asks every picture
  hush(){const t=this.c.currentTime,a=this.g.gain;a.cancelScheduledValues(t);this.c.state==='running'?a.setTargetAtTime(0,t,.03):a.setValueAtTime(0,t)}
  halt(){if(this.off){if(this.bs)try{this.bs.stop()}catch(e){}this.bs=null}else if(!this.el.paused)this.el.pause()}
  // another piece, or the same one from its next good place
  async set(n,at){const k=++this.k,t=this.c.currentTime;this.n=n;this.play_=0;this.g.gain.cancelScheduledValues(t);this.g.gain.setTargetAtTime(0,t,.012);const f=await this.get(n);if(k!==this.k)return;if(!f){this.have='';return}if(this.off)this.buf=f;else if(this.src!==f){this.src=f;this.el.src=f}this.have=n;{const u=this.up.gain,x=this.c.currentTime;u.cancelScheduledValues(x);u.setValueAtTime(this.lift(at),x)}this.play_=1;this.fresh=1;this.go(at)}
  tick(g){if((this.od=!this.od))return;const c=this.c,t=c.currentTime,m=g.mode,id=g.P.id,on=g.son.music&&!g.moving;let n='',v=0,k=.30,lf=20000;
    if(m==='play'){n=id+g.lv;v=RISE[g.stage||0]*(g.fly.on?.92:1);if(g.mind.mine){v*=.55;lf=2400;k=.06}}
    else if(m==='title'){if(c.state==='running'||this.off){n='ttl_'+id;v=.9;k=.8}if(on&&performance.now()-(this.since??=performance.now())>1200)this.get(id+g.lv)}
    else if(m==='dead'){k=.012;if(g.tm>3.6){n='ttl_'+id;v=.6;k=1.2}}
    else if(m==='win'){k=.05;if((g.u??-1)<0){n=id+g.lv;v=.35;k=.25}}
    else if(m==='won'&&g.u>(this.fin[id]?.b?.duration||9)+.8){n='ttl_'+id;v=.7;k=1.4}
    if(m!=='play'&&m!=='win')this.life=-1;
    if(on&&n){this.quiet=0;
      // a new life starts at the next good place of the day's piece, a new day at the beginning of its own
      if(m==='play'?this.life!==g.life||this.n!==n:this.n!==n){let at=0;if(m==='play'){this.life=g.life;const C=TRACKS[n]?.cues||[0],i=this.i[n]=this.i[n]===undefined?0:(this.i[n]+1)%C.length;at=C[i];this.end_(id)}this.set(n,at)}
      else if(!this.play_&&this.have===n){this.play_=1;this.sync()}
      else if(this.play_&&t>this.see){this.see=t+1;this.sync()}}
    else{v=0;if(!g.son.music)k=.03;if(this.play_){if(!this.quiet)this.quiet=t+.5;else if(t>this.quiet){this.quiet=0;this.play_=0;this.halt();if(!n)this.n=''}}}
    if(m==='win'&&on)this.get(id+Math.min(6,g.lv+1));if(!this.play_)v=0;const a=this.g.gain;if(this.fresh){this.fresh=0;a.cancelScheduledValues(t);if(m==='play')k=.012}
    if(this.fq)this.fq.gain.setTargetAtTime(g.son.music?1:0,t,.04); // the switch also reaches the ending
    if(this.play_)this.up.gain.setTargetAtTime(this.lift(this.now()),t,.45);a.setTargetAtTime(v*VOL,t,k);this.lp.frequency.setTargetAtTime(lf,t,lf<9000?.05:.16)}
  // the end of him: starts with his scream. tells when the big chords come, the picture shakes with them
  end(id,t0,bus,wet,live){const F=this.fin[id];if(!F||!F.b)return null;const c=this.c,s=c.createBufferSource(),g=c.createGain(),w=c.createGain();s.buffer=F.b;const [lo,hi]=id==='lib'?[.85,1.35]:[1.15,1.7],h=t0+F.T.accents[0][0]-.012;g.gain.setValueAtTime(lo,t0);g.gain.setValueAtTime(lo,h);g.gain.linearRampToValueAtTime(hi,h+.010);w.gain.value=.12;const q=this.fq=c.createGain();s.connect(g);g.connect(q);q.connect(bus);q.connect(w);w.connect(wet);s.start(t0,F.b.duration-F.T.len>.02?.025:0);live.push(s);return F.T.accents} /* some decoders leave the 25 ms of nothing in that every mp3 starts with */
  // the same backwards, for the way home
  back(id){const F=this.fin[id];if(!F||!F.b)return null;if(!F.r){const a=F.b,L=Math.min(a.length,Math.round(((F.T.last||9)+1.2)*a.sampleRate)),b=F.r=this.c.createBuffer(a.numberOfChannels,L,a.sampleRate);for(let k=0;k<a.numberOfChannels;k++){const x=a.getChannelData(k),y=b.getChannelData(k);for(let i=0;i<L;i++)y[i]=x[L-1-i]}}return F.r}
}
