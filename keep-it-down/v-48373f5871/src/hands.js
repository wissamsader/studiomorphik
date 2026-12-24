// what the player does. a mouse, two thumbs, one thumb or only the keys: always the same three things. where you look, where she goes, and up
import {cl,ss} from './man.js'; import {Stick} from './stick.js';
const $=q=>document.querySelector(q),X=Math.exp,now=()=>performance.now()/1000;
const KEY={KeyW:'f',KeyS:'b',KeyA:'l',KeyD:'r',ArrowUp:'f',ArrowDown:'b',ArrowLeft:'tl',ArrowRight:'tr',Space:'up',ShiftLeft:'dn',ShiftRight:'dn'};
export const MOUSE=.0023,THUMB=.0072; // radians for one pixel
export class Hands{
  constructor(g,touch){this.g=g;this.st=new Stick();this.st.touch=touch?1:0;this.st.size();this.keys=new Set();this.T=new Map();this.turn=[0,0];this.btn=0;this.ret=0;this.hop=0;this.kt=0;this.last=now();this.mouse=0;this.lock=0;this.no=0;this.at=null;this.rise=0;this.w=null;
    const on=(n,f,o)=>addEventListener(n,f,o),mine=e=>e.pointerType!=='mouse';
    // a mouse press is not cancelled: a browser that sees it cancelled sends no mousemove until the button is up again, and she would fly straight on with the view stuck
    on('pointerdown',e=>{if(e.button||e.target.closest&&e.target.closest('a'))return;if(mine(e)){e.preventDefault();this.finger(e)}else this.click(e)});
    on('pointermove',e=>{if(mine(e))this.slide(e)});on('mousemove',e=>{if(now()-(this.tl||-9)>.8)this.move(e)}); // some browsers only tell with mousemove how far a caught mouse went
    const up=e=>{if(mine(e))this.lift(e);else if(!e.button||e.type==='pointercancel')this.btn=this.ret=0;g.wake()};on('pointerup',up);on('pointercancel',up);
    on('contextmenu',e=>e.preventDefault());
    on('keydown',e=>{const k=KEY[e.code],free=!e.metaKey&&!e.ctrlKey&&!e.altKey;if(!free&&k!=='dn')return;
      if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(e.repeat)return;if(g.mode!=='play'||g.paused){g.byKey=1;g.press();this.grab();return}if(e.code==='Enter')return;if(g.fly.on){this.hop=1;this.ret=1;return}}
      if(k){e.preventDefault();this.keys.add(k);if(!this.mouse)g.byKey=1;return}
      if(e.repeat)return;if(e.code==='KeyV'||e.code==='KeyC')g.look();else if(e.code==='KeyM')g.flip('music');else if(e.code==='KeyB')g.flip('buzz');else if(e.code==='KeyP'){if(!g.paused){g.pause();this.drop()}else if(!g.frozen){g.go_on();this.grab()}}else if(e.code==='Escape'&&!this.lock)g.pause()});
    on('keyup',e=>{const k=KEY[e.code];if(k)this.keys.delete(k);if(e.code==='Space')this.ret=0});
    on('blur',()=>{this.none();if(!this.lock&&!this.st.touch)g.pause()});
    // the mouse belongs to the game while you fly. escape gives it back, and then the game waits
    document.addEventListener('pointerlockchange',()=>{const l=!!document.pointerLockElement;if(l){this.lock=1;this.no=0;this.since=now();if(g.frozen)this.drop();return}if(!this.lock)return;this.lock=0;this.btn=this.ret=0;if(!this.bye)g.pause();this.bye=0});
    document.addEventListener('pointerlockerror',()=>{this.no++})}
  none(){this.keys.clear();this.T.clear();this.btn=this.ret=this.rise=this.hop=0;this.turn=[0,0];this.st.up();$('#hop').classList.remove('on')}
  // catch the mouse. some pages around a game don't allow it: then the pointer moves the view and the edge of the window keeps it turning
  grab(){const c=$('#c');if(this.lock||this.st.touch||!c.requestPointerLock||this.no>3)return;try{const p=c.requestPointerLock();if(p&&p.catch)p.catch(()=>{this.no++})}catch(e){this.no++}}
  drop(){if(!this.lock)return;this.bye=1;try{document.exitPointerLock()}catch(e){}}
  click(e){const g=this.g;if(this.st.touch){this.st.touch=0;this.none()}this.at=[e.clientX,e.clientY];if(g.mode!=='play'||g.paused){g.byKey=0;g.press();this.grab();if(g.mode==='play')this.btn=1;return}
    if(!this.lock)this.grab();g.byKey=0;if(g.fly.on){this.hop=1;this.ret=1}else this.btn=1}
  move(e){let x,y;if(this.lock){if(now()-(this.since||0)<.12)return;x=e.movementX;y=e.movementY;if(Math.abs(x)>420||Math.abs(y)>420)return}else{const o=this.at;this.at=[e.clientX,e.clientY];if(!o||e.buttons>1)return;x=e.clientX-o[0];y=e.clientY-o[1]}
    if(this.g.mode!=='play'||!x&&!y)return;this.turn[0]+=x*MOUSE;this.turn[1]-=y*MOUSE;this.last=now();this.mouse=Math.min(1,this.mouse+(Math.abs(x)+Math.abs(y))/60);if(this.mouse>=1)this.g.byKey=0}
  // the thumb that comes down low on the left gets the circle. every other finger looks around, and a tap takes off
  low(x,y){const w=innerWidth,h=innerHeight;return h>w?y>h*.56&&x<w*.60:x<w*.45&&y>h*.18}
  finger(e){const g=this.g,x=e.clientX,y=e.clientY,id=e.pointerId,S=this.st;if(!S.touch){S.touch=1;S.size()}g.byKey=0;const btn=e.target.closest&&e.target.closest('#hop');if(g.mode!=='play'||g.paused){g.press();if(g.mode!=='play')return}
    const q={k:'look',x,y,x0:x,y0:y,t:now(),m:0};if(btn){q.k='hop';this.rise=1;$('#hop').classList.add('on');if(g.fly.on){this.hop=1;this.ret=1}}else if(!S.on&&this.low(x,y)){q.k='go';S.down(x,y)}else if(g.fly.on&&g.mind.mine){this.hop=1;this.ret=1;q.m=99}this.T.set(id,q)}
  slide(e){const q=this.T.get(e.pointerId);if(!q)return;const x=e.clientX,y=e.clientY;if(q.k==='go'){this.st.move(x,y);return}q.m=Math.max(q.m,Math.hypot(x-q.x0,y-q.y0));if(q.k!=='hop'||q.m>16){this.turn[0]+=(x-q.x)*THUMB;this.turn[1]-=(y-q.y)*THUMB;if(q.m>8)this.last=now()}q.x=x;q.y=y}
  lift(e){this.tl=now();const q=this.T.get(e.pointerId);if(!q)return;this.T.delete(e.pointerId);if(q.k==='go')this.st.up();else if(q.k==='hop'){this.rise=this.ret=0;$('#hop').classList.remove('on')}else{if(q.m<14&&now()-q.t<.28&&this.g.fly.on&&this.g.fly.on.time>.15)this.hop=1;this.ret=0}}
  // since the last picture: how far to look, which way to go
  take(dt,W=null){const g=this.g,f=g.fly,K=this.keys,k=n=>K.has(n)?1:0,S=this.st;let [y,p]=this.turn;this.turn=[0,0];const tk=k('tr')-k('tl');this.kt+=(tk-this.kt)*(1-X(-dt*(tk?10:20)));y+=this.kt*2.5*dt;
    if(!S.touch&&!this.lock&&this.mouse&&this.at){const a=this.at[0]/innerWidth*2-1,b=1-this.at[1]/innerHeight*2;y+=Math.sign(a)*ss(.86,.99,Math.abs(a))*2.3*dt;p+=Math.sign(b)*ss(.86,.99,Math.abs(b))*1.2*dt}
    let x=k('r')-k('l'),z=(k('up')||this.rise?1:0)-k('dn'),u=k('f')-k('b')+(this.btn?1:0);const idle=now()-this.last;
    if(S.on){const [a,b]=S.go();u+=b;x+=a;
      // one thumb alone: sideways also turns, so nobody needs a second finger
      if(!f.on){const q=ss(1.0,1.7,idle);y+=a*Math.pow(Math.abs(a),.25)*2.15*dt*q;x-=a*.7*q}}
    // no hand on the view at all, a thumb or keys alone: while she flies on, the view goes slowly to the height of the ring
    const alone=!f.on&&(S.touch?S.on&&idle>2.4:!this.mouse);if(alone&&W&&u>.2){const w=[0,1,2].map(i=>W[i]-f.p[i]),l=Math.hypot(...w);if(l>.05)p+=cl(Math.asin(cl(w[2]/l,-1,1))-f.pitch,-1,1)*(1-X(-dt*2.6*u))}
    const l=Math.hypot(x,u);if(l>1){x/=l;u/=l}const o={turn:[y,p],mv:[x,u,z],hop:this.hop,ret:this.ret,alone,help:S.touch||!this.mouse?1:0};this.hop=0;return o}
}
