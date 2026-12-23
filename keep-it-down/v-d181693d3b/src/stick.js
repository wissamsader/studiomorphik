// a circle under the thumb that flies her, and a ring that shows where he can be bitten next
import {sub,dot,len,cross,add,mul,cl,ss,mp} from './man.js'; import {AT} from './world.js';
const $=q=>document.querySelector(q),X=Math.exp,inv=(q,v)=>{const x=-q[0],y=-q[1],z=-q[2],w=q[3],t=mul(cross([x,y,z],v),2);return add(add(v,t,w),cross([x,y,z],t))};
export class Stick{
  constructor(){this.e=$('#stick');this.k=$('#stick i');this.on=0;this.v=[0,0];this.b=[0,0];this.f=[0,0];this.used=0;this.o=-1}
  // where the circle waits for a thumb
  rest(){const w=innerWidth,h=innerHeight,s=this.R=cl(Math.min(w,h)*.150,46,76),c=getComputedStyle(this.e),b=parseFloat(c.getPropertyValue('--sb'))||0,l=parseFloat(c.getPropertyValue('--sl'))||0;return h>w?[w/2,h-b-26-s]:[l+34+s,h-b-20-s]}
  size(){this.at=this.rest();this.e.style.width=this.e.style.height=this.R*2+'px';this.e.style.margin=`-${this.R}px`;if(!this.on)this.b=this.at.slice();this.show()}
  // the circle comes to the thumb, so the first touch is always the middle: straight ahead
  down(x,y){this.on=1;this.b=[x,y];this.f=[x,y];this.v=[0,0];this.show()}
  move(x,y){if(!this.on)return;this.f=[x,y];let dx=x-this.b[0],dy=y-this.b[1],d=Math.hypot(dx,dy);const m=this.R*1.12;if(d>m){this.b[0]+=dx*(1-m/d);this.b[1]+=dy*(1-m/d);dx*=m/d;dy*=m/d;d=m}const u=d/(this.R*.92);this.v=u>1?[dx/u/(this.R*.92),-dy/u/(this.R*.92)]:[dx/(this.R*.92),-dy/(this.R*.92)];this.show()}
  up(){this.on=0;this.v=[0,0];this.b=(this.at||(this.at=this.rest())).slice();this.show()}
  show(){this.e.style.transform=`translate(${this.b[0]}px,${this.b[1]}px)`;this.k.style.transform=`translate(${this.v[0]*this.R*.60}px,${-this.v[1]*this.R*.60}px)`;this.e.classList.toggle('on',!!this.on)}
  see(o){if(o!==this.o){this.o=o;this.e.style.opacity=o}}
  // how hard it turns: nothing near the middle, gentle around it, quick at the rim
  steer(){const [x,y]=this.v,m=Math.hypot(x,y),d=.10;if(m<=d)return {a:[0,0],s:[0,0]};const u=Math.min(1,(m-d)/(1-d)),c=.40*u+.60*u*u,k=c/m;return {a:[x*k*.44,y*k*.42],s:[x*k*.66,y*k*.70]}}
}
const free=(s,a,b)=>{const d=sub(b,a),l=len(d);return l<.06||s.ray(a,mul(d,1/l),l-.05)>=l-.0501};
export class Goal{
  constructor(){this.r=$('#mark');this.w=$('#way');this.v=null;this.a=0;this.or=this.ow=0;this.t=0}
  // the nearest place that still has blood and can be reached from here, not the ones around an open mouth. it changes its mind slowly
  pick(g){const f=g.fly,F=f.fwd(),M=g.mind,mo=M.lying&&M.mo?add(mp(g.m.M[4],M.mo),AT):null;let b=9,n=null;for(const v of g.veins){if(v.left<3)continue;const d=sub(f.p,v.P),l=len(d)||1,face=dot(d,v.n)/l,k=l+(1-face)*.30+(1+dot(F,d)/l)*.07+(face<-.1?.2:0)+(dot(F,d)/l>-.80?.30:0)-(v===this.v?.10:0)+(mo?ss(.115,.045,len(sub(v.P,mo)))*.45:0);if(k<b){b=k;n=v}}return n}
  // the bed or the desk is in between: first to a point above it, from where the place can be reached
  round(g,v){const s=g.fly.s,p=g.fly.p;if(!s||!v)return null;const P=add(v.P,v.n,.03);if(free(s,p,P))return null;for(const h of [.16,.30,.48,.75]){const W=[P[0]+v.n[0]*h*.5,P[1]+v.n[1]*h*.5,P[2]+h];if(free(s,p,W)&&free(s,W,P))return W}return [p[0]+(p[0]-P[0])*.15,p[1]+(p[1]-P[1])*.15,Math.max(p[2]+.25,P[2]+.30)]}
  tick(g,dt,show){const f=g.fly,on=show&&g.mode==='play'&&g.eye&&!(f.on&&f.on.skin&&!f.on.dry);let r=0,w=0;this.t+=dt;
    if(on){if((this.t>.12||!this.v||this.v.left<3)&&g.veins.length){this.t=0;const n=this.pick(g);if(n!==this.v){this.v=n;this.or*=.3}this.W=this.round(g,n)}}
    if(on&&this.v){const v=this.v,E=g.eye,k=Math.tan(E.fov*Math.PI/360),d=sub(this.W||v.P,E.p),q=inv(E.q,d),l=len(d),z=-q[2],W=innerWidth,H=innerHeight,busy=g.mind.mine?.35:1;
      const px=z>.004?q[0]/z/k/g.asp:9,py=z>.004?q[1]/z/k:9,tall=g.st.touch&&H>W,top=1-2*Math.min(.24,(tall?150:70)/H),bot=-1+2*Math.min(.30,(tall?184:96)/H);
      if(z>.004&&Math.abs(px)<.90&&py<top&&py>bot){const R=cl(.017/z/k*H/2,g.st.touch?17:12,46),near=ss(.030,.075,l),hid=!this.W&&dot(v.n,d)/l>.12?.45:1;r=near*busy*hid;this.r.style.transform=`translate(${(px*.5+.5)*W}px,${(.5-py*.5)*H}px) scale(${(R/32).toFixed(3)})`}
      else{let ax=q[0],ay=q[1];if(z<0&&Math.hypot(ax,ay)<.02*l)ax=.1;const a=Math.atan2(ay,ax);let da=a-this.a;da=Math.atan2(Math.sin(da),Math.cos(da));this.a+=this.ow<.05?da:da*(1-X(-dt*12));const cy=(top+bot)/2,rx=1-2*46/W,ry=(top-bot)/2-2*20/H,c=Math.cos(this.a),s=Math.sin(this.a),m=Math.min(rx*W/2/Math.max(1e-4,Math.abs(c)),ry*H/2/Math.max(1e-4,Math.abs(s))),x=c*m/(W/2),y=cy+s*m/(H/2);w=busy;this.w.style.transform=`translate(${(x*.5+.5)*W}px,${(.5-y*.5)*H}px) rotate(${(-this.a).toFixed(3)}rad)`}}
    const s=1-X(-dt*9);this.or+=(r-this.or)*s;this.ow+=(w-this.ow)*s;const A=this.or<.02?0:+this.or.toFixed(2),B=this.ow<.02?0:+this.ow.toFixed(2);if(A!==this.A)this.r.style.opacity=this.A=A;if(B!==this.B)this.w.style.opacity=this.B=B}
}
