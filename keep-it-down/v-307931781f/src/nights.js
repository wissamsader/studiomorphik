// seven nights, seven lights: what shines through his window, what it does, and when it hides you
import {cl,ss} from './man.js';
const R=Math.random,rr=(a,b)=>a+(b-a)*R(),X=Math.exp,mix=(a,b,t)=>a+(b-a)*t,v3=(a,b,t)=>a.map((q,i)=>mix(q,b[i],t)),TAU=Math.PI*2;
// sky, sun: what the window gives to everything (sun = light that bounced once), beam: the light itself, haze: how much of it one sees in the air, lamp: how strong his lamp is when it is on, key: how dark the picture may stay
// o: outside [moon, stars, clouds, wind in the trees], th: what stands there [street lamp, pharmacy, police car, rain]
export const NIGHT={
  moon:{sky:[.92,1.09,1.53],sun:[.80,1.14,1.90],beam:[.35,.51,.85],lamp:18,haze:2.4,cg:[1.42,1.28],beat:.35,key:-4.1,o:[1,1,.22,.3],th:[0,0,0,0]},
  street:{sky:[.46,.55,.80],sun:[1.95,1.00,.34],beam:[.98,.47,.135],lamp:18,haze:1.7,cg:[1.40,1.26],beat:.35,key:-4.1,fx:'tube',o:[0,.6,.35,.3],th:[1,0,0,0]},
  storm:{sky:[.50,.64,.92],sun:[.18,.25,.38],beam:[.03,.045,.07],lamp:18,haze:1.5,cg:[1.40,1.26],beat:.35,key:-4.3,fx:'bolt',o:[0,0,1,1],th:[0,0,0,1]},
  full:{sky:[.86,.98,1.28],sun:[1.10,1.48,2.30],beam:[.52,.71,1.10],lamp:18,haze:2.8,cg:[1.44,1.28],beat:.35,key:-3.95,o:[1.3,1,.30,.3],th:[0,0,0,0]},
  cross:{sky:[.40,.55,.68],sun:[.22,2.35,.98],beam:[.045,.86,.34],lamp:18,haze:1.6,cg:[1.40,1.26],beat:.35,key:-4.1,fx:'cross',o:[0,.8,.30,.3],th:[0,1,0,0]},
  dawn:{sky:[.62,.86,1.50],sun:[.20,.30,.62],beam:[.05,.08,.17],lamp:18,haze:3,cg:[1.40,1.26],beat:.35,key:-4.1,fx:'dawn',to:{sky:[1.75,1.50,1.46],sun:[2.7,1.36,.58],beam:[1.75,.86,.31],haze:1.7,key:-3.85},o:[.5,.8,.38,.2],th:[0,0,0,0]},
  police:{sky:[.52,.62,.90],sun:[.12,.13,.22],beam:[.0,.0,.0],lamp:18,haze:2.6,cg:[1.40,1.26],beat:.35,key:-4.1,fx:'cars',o:[0,.4,.6,.6],th:[0,0,1,0]}};
export const Z4=[0,0,0,0];
export class Live{
  constructor(){this.t=0;this.u=0;this.k=1;this.q=[];this.nx=3.2;this.b=null;this.hide=0;this.f=0;this.s=.5;this.on=1;this.c=0;this.r=[0,0];this.told={};this.o1=[0,0,0,0]}
  // dt: seconds of his world. w: tonight. returns what tonight looks like right now
  step(dt,w,g){this.t+=dt;const n=w.fx,play=g.mode==='play',ev=(k,d={})=>{if(play||g.mode==='title')g.s?.ev(k,d,g)};let {sky,sun,beam,haze,key}=w,hide=0;this.f=0;const o1=[0,0,0,0];
    if(n==='tube'){ // the street lamp: its starter is worn out. it stutters, then it stays dark for a while
      if(!this.q.length){this.q=[[rr(6,11),1],[.10,.12],[rr(.16,.30),.85],[.12,.10]];if(R()<.5)this.q.push([rr(.2,.5),.6],[.1,.05]);this.q.push([rr(2.6,4.2),0],[.10,.55],[rr(.22,.40),.06])}
      const a=this.q[0];a[0]-=dt;if(a[0]<=0){this.q.shift();const b=this.q[0];if(b&&b[1]>.4&&a[1]<.2)ev('tube')}const to=this.q[0]?this.q[0][1]:1;this.k+=(to-this.k)*(1-X(-dt*(to>this.k?46:26)));this.c+=((to<.3?1:0)-this.c)*(1-X(-dt*(to<.3?5:14)));
      const k=this.k*(.985+.015*Math.sin(this.t*71));sun=sun.map(v=>v*k);beam=beam.map(v=>v*k);o1[0]=k;hide=ss(.45,.85,this.c)}
    else if(n==='bolt'){ // the flash comes first. the thunder needs a moment, and then he feels nothing
      this.nx-=dt;if(this.nx<0){this.nx=rr(6.5,11);this.b=0;this.far=rr(.55,1.35);this.s=R();this.th=0}
      if(this.b!==null){const b=this.b+=dt,f=this.f=ss(0,.025,b)*.55*X(-b*13)+(b>.17?ss(.17,.20,b)*X(-(b-.17)*5.2):0);if(b>this.far&&!this.th){this.th=1;ev('thunder',{far:this.far})}hide=ss(this.far,this.far+.12,b)*(1-ss(this.far+2.3,this.far+2.8,b));if(b>this.far+3)this.b=null;
        sky=sky.map((v,i)=>v+f*[4.2,5.2,7.2][i]);sun=sun.map((v,i)=>v+f*[4.6,5.9,8.4][i]);beam=beam.map((v,i)=>v+f*[1.55,2.05,3.0][i])}}
    else if(n==='cross'){ // the pharmacy: on, off, all night
      const p=(this.t%3.4)/3.4,on=p<.56?1:0;if(on!==this.on){this.on=on;ev('relay',{on})}this.k+=(on-this.k)*(1-X(-dt*(on?17:12)));const k=.045+.955*this.k;sun=sun.map(v=>v*k);beam=beam.map(v=>v*k);o1[1]=this.k;hide=1-ss(.12,.5,this.k)}
    else if(n==='cars'){ // two lamps that turn on a roof
      const c=TAU*this.t*.62,a=Math.pow(Math.max(0,Math.cos(c)),2.6),b=Math.pow(Math.max(0,Math.cos(c+Math.PI)),2.6);o1[2]=a;o1[3]=b;sun=[sun[0]+a*3.3+b*.10,sun[1]+a*.15+b*.32,sun[2]+a*.13+b*4.3];beam=[a*1.20+b*.03,a*.05+b*.11,a*.04+b*1.62]}
    // the sun comes up while you drink. it is up when his alarm rings
    const u=n!=='dawn'?0:play||g.mode==='dead'||g.mode==='win'||g.mode==='won'?cl(g.time/((g.L&&g.L.clock)||100)):.16;this.u+=(u-this.u)*(1-X(-dt*(g.mode==='back'?2.2:1.1)));
    if(w.to&&this.u>.001){const a=ss(0,.75,this.u),b=ss(.18,1,this.u);sky=v3(sky,w.to.sky,a);sun=v3(sun,w.to.sun,b*b);beam=v3(beam,w.to.beam,b*b);haze=mix(haze,w.to.haze,b);key=mix(key,w.to.key,a)}
    this.hide=g.mode==='play'?hide:0;this.o1=o1;this.dawn=n==='dawn'?ss(0,.9,this.u):0;
    if(play&&hide>.6&&!this.hi&&n&&g.mind.mode==='sleep'&&g.time>4.6&&(this.told[n]||0)<2){this.told[n]=(this.told[n]||0)+1;g.cap=[{tube:'The street lamp is out. He sleeps deeper.',bolt:'Thunder! He feels nothing.',cross:'No light. He cannot see you.'}[n],1.8]}this.hi=hide>.6;
    return {...w,sky,sun,beam,haze,key}}
  // for the picture of the street
  put(u,w){const o=w.o||[1,1,.2,.3],h=w.th||Z4;u.uO0.value.set(o[0],o[1],o[2],this.dawn);u.uO1.value.set(...this.o1);u.uO2.value.set(this.f,h[3],this.s,o[3]);u.uO3.value.set(h[0],h[1],h[2],0)}
}
// what is outside: a street at night, and the people who live there. o: where you look from, d: where to
export const outside=/*glsl*/`
uniform vec4 uO0,uO1,uO2,uO3; uniform float uTime;
float h21(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.53;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.3;a*=.5;}return s;}
float bx(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
// a bare tree: every branch forks, and no two forks are the same
vec3 tree(vec2 p,float w){ float e=1e3,l=2.9,r=.15,R=.15,B=0.; for(int i=0;i<10;i++){ float k=float(i),h=clamp(p.y/l,0.,1.); float z=r*mix(1.,.66,h)*(1.+.10*sin(p.y*(7.+k*9.)+k*4.)),D=length(vec2(p.x-.05*l*sin(h*3.1+k*2.)-.018*l*sin(h*11.+k*5.),p.y-h*l))-z; if(D<e){e=D;R=z;B=k;} p.y-=l*(i==0?1.:.92); float s=p.x<0.?-1.:1.,a=.40+.15*sin(k*2.7+s*1.9)+.05*s+w*(.004+.004*k); p.x=abs(p.x); float c=cos(a),n=sin(a); p=vec2(c*p.x-n*p.y,n*p.x+c*p.y); l*=.735; r*=.62; } return vec3(e,R,B); }
vec3 ST(float r){return mix(vec3(1.,.55,.20),vec3(.95,.74,.44),fract(r*91.))*(.45+.75*fract(r*47.));}
vec2 rb(vec3 o,vec3 v,vec3 c,vec3 b){vec3 a=(c-b-o)*v,z=(c+b-o)*v,l=min(a,z),h=max(a,z);return vec2(max(max(l.x,l.y),l.z),min(min(h.x,h.y),h.z));}
// what falls on a place in the street
vec3 street(vec3 p){ vec3 a=vec3(9.5,-4.6,6.2)-p,b=vec3(8.6,-2.2,-1.75)-p; float la=dot(a,a),lb=dot(b,b); return uSkyW*vec3(.050,.062,.090)*(1.+uO0.x*.8)+vec3(1.,.55,.20)*.30*pow(.5+.5*cos(p.y*.42+1.9),5.)*(.4+.6*smoothstep(9.,13.,p.x))+vec3(1.,.52,.17)*uO1.x*uO3.x*52./(la+30.)+(vec3(3.,.10,.08)*uO1.z+vec3(.08,.25,3.6)*uO1.w)*uO3.z*3.2/(lb+1.6)+vec3(.10,1.,.42)*uO1.y*uO3.y*.16+vec3(.7,.85,1.1)*uO2.x*1.1+vec3(.85,.55,.46)*uO0.w*.40; }
// a car, modelled: body, cabin that leans in on every side, arches, wheels. x across, y along (front +), z up
float csd(vec3 p){ float a=abs(p.x),z=p.z; vec2 l=vec2(p.y,z); float lo=bx(l-vec2(0.,.575-.035*smoothstep(.9,2.1,p.y)),vec2(1.90,.105))-.19; float w1=dot(l-vec2(.98,.80),vec2(.800,.600)),w2=dot(l-vec2(-1.46,.80),vec2(-.735,.678)),ca=max(max(w1,w2),z-1.40); ca=max(ca,ca)+.012*max(0.,1.-abs(ca)*9.); float h=clamp(.5+.5*(ca-lo)/.09,0.,1.),pr=mix(ca,lo,h)-.09*h*(1.-h);
  float w=a-(.835-.05*smoothstep(1.2,2.1,abs(p.y))-.40*max(z-.80,0.)-.10*max(.45-z,0.)); vec2 e=vec2(pr,w)+.075; float bo=length(max(e,0.))+min(max(e.x,e.y),0.)-.075; vec2 q=vec2(abs(p.y+.02)-1.29,z-.315); float r=length(q); bo=max(bo,-max(r-.365,.52-a)); float wh=max(r-.305,abs(a-.715)-.095); wh=max(wh,-max(r-.185,.775-a)); return min(bo,wh); }
bool car(vec3 o,vec3 d,vec3 v,vec3 c,vec3 pa,float po,out float t,out vec3 col){ vec2 A=rb(o,v,c+vec3(0.,0.,.72),vec3(.88,2.14,.73)); if(!(A.x<A.y&&A.y>0.))return false; t=max(A.x,0.); vec3 q; float s=1.; for(int i=0;i<34;i++){ q=o+d*t-c; s=csd(q); if(s<.004||t>A.y)break; t+=s*.92; } if(t>A.y||s>.03)return false;
  vec2 k=vec2(1.,-1.)*.006; vec3 N=normalize(k.xyy*csd(q+k.xyy)+k.yyx*csd(q+k.yyx)+k.yxy*csd(q+k.yxy)+k.xxx*csd(q+k.xxx)); vec3 p=o+d*t,al=pa; float ax=abs(q.x),gl=0.,co=1.,z=q.z; bool side=abs(N.x)>.62;
  float r=length(vec2(abs(q.y+.02)-1.29,z-.315)); if(r<.312&&ax>.60){ al=vec3(r<.19?.16*(.55+.45*step(.0,sin(atan(z-.315,abs(q.y+.02)-1.29)*5.))):.012); co=.12; }
  else { float w1=dot(vec2(q.y,z)-vec2(.98,.80),vec2(.800,.600)),w2=dot(vec2(q.y,z)-vec2(-1.46,.80),vec2(-.735,.678)); if(z>.875&&z<1.325){ if(side){ if(w1<-.085&&w2<-.085&&abs(q.y+.22)>.035)gl=1.; } else if(abs(N.y)>.35&&ax<.70-.40*(z-.80))gl=1.; }
    if(side&&gl<.5){ float ln=min(min(abs(q.y-.80),abs(q.y+.22)),abs(q.y+1.12)); if(z>.34&&z<.88)al*=mix(1.,.35,smoothstep(.014,.004,ln)); al*=1.-.35*smoothstep(.018,.004,abs(z-.70)); if(abs(z-.76)<.014&&(abs(q.y-.02)<.07||abs(q.y+.92)<.07))al=vec3(.35); if(po>.5&&z>.50&&z<.74)al=mix(vec3(.02,.05,.30),vec3(.55,.45,.03),step(.5,fract(q.y*1.7+floor((z-.50)/.12)*.5))); }
    if(abs(N.y)>.45&&gl<.5){ if(abs(z-.625)<.075&&abs(ax-.60)<.155){al=q.y>0.?vec3(.62,.62,.58):vec3(.34,.018,.014);co=1.6;} else if(abs(z-.44)<.055&&ax<.26){al=vec3(.50,.49,.42);co=.2;} else if(q.y>0.&&abs(z-.60)<.06&&ax<.40)al=vec3(.02); }
    if(z<.36){al=min(al,vec3(.020));co=.15;} }
  if(gl>.5){al=vec3(.006,.008,.010);co=2.4;}
  vec3 l=street(p+N*.1); float f=.45+.55*max(N.z,0.)+.12*abs(N.x); col=al*l*f*smoothstep(.0,.30,z+.06); vec3 R=reflect(d,N),L=normalize(vec3(9.5,-4.6,6.2)-p); float fr=.05+.95*pow(1.-min(1.,abs(dot(d,N))),4.); col+=co*fr*((uSkyW*vec3(.030,.042,.068)+uO0.w*vec3(.5,.34,.30)+uO2.x*vec3(.5,.6,.8))*smoothstep(-.05,.65,R.z)+vec3(1.,.62,.28)*.10*smoothstep(.10,.0,abs(R.z-.12))*step(.35,vn(vec2(R.y*9.+q.y,3.)))); col+=co*vec3(1.,.55,.20)*uO1.x*uO3.x*pow(max(dot(R,L),0.),90.)*(.8+.9*uO2.y)+co*fr*(vec3(3.,.10,.08)*uO1.z+vec3(.08,.25,3.6)*uO1.w)*uO3.z*.10; return true; }
// who stands behind the curtain over there, and who sits on the sill
float smn(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float fig(vec2 y,float r){ y.x*=r<.5?1.:-1.; y.x+=.05*y.y*(r-.3); float a=abs(y.x); vec2 h=y-vec2(.012,.0); float hd=length(h*vec2(1.22,1.))-.112; if(r>.62)hd=min(hd,length(y-vec2(-.035,.118))-.046); else if(r<.25)hd=smn(hd,length((y-vec2(-.02,-.03))*vec2(1.,.72))-.118,.03); float sh=max(y.y+.150+1.35*a*a+.9*max(a-.17,0.),a-.235-.05*y.y); return smn(hd,min(max(a-.044,max(y.y,-y.y-.25)),sh),.050); }
float cat(vec2 y){ float b=smn(length((y-vec2(0.,.12))*vec2(1.22,.80))-.108,length((y-vec2(.055,.265))*vec2(.95,1.08))-.066,.05),a=abs(y.x-.055); b=min(b,max(a-.058+.0*y.y,max(abs(a-.036)*1.9+y.y-.372,.28-y.y))); vec2 c=y-vec2(-.135,.045); return min(b,max(abs(length(c*vec2(1.,.8))-.075)-.014,c.x-.02)); }
vec3 outside(vec3 o,vec3 d){
  float iv=1./max(d.x,.05); vec2 q=d.yz*iv; float px=clamp(max(length(dFdx(q)),length(dFdy(q))),.0003,.02),c=dot(d,S);
  // ---- the sky
  vec3 k=mix(vec3(.050,.082,.150),vec3(.010,.018,.044),smoothstep(-.05,.95,q.y))*uSkyW*.8; float fo=fb(q*vec2(1.6,3.6)+vec2(uTime*.012*(1.+3.*uO2.w),3.)),co=min(1.,uO0.z*1.5)*smoothstep(.66-.46*uO0.z,1.02-.40*uO0.z,fo*1.12);
  k+=vec3(.55,.62,.72)*(pow(max(c,0.),900.)*.8+pow(max(c,0.),90.)*.10+pow(max(c,0.),9.)*.040)*uO0.x;
  { vec2 g=q*46.,i=floor(g); float s=h21(i); if(s>.93){vec2 p=fract(g)-.5-(vec2(h21(i+3.),h21(i+7.))-.5)*.7; k+=vec3(.7,.8,1.)*smoothstep(.10,.0,length(p))*(s-.93)*9.*uO0.y*(1.-uO0.w);} }
  float m=smoothstep(.99958,.99972,c)*step(.01,uO0.x); if(m>0.){vec3 e=normalize(cross(S,vec3(0.,0.,1.))),f=cross(e,S); vec2 w=vec2(dot(d,e),dot(d,f))*60.; float r=.80+.20*sin(w.x*3.1+1.)*sin(w.y*2.7)+.12*sin(w.x*7.-w.y*5.); k=mix(k,vec3(3.4,3.25,2.8)*r*min(1.15,uO0.x),m);}
  k=mix(k,vec3(.040,.050,.075)*uSkyW*(.35+1.2*fo)+vec3(.5,.56,.66)*pow(max(c,0.),16.)*.45*uO0.x,co*.86);
  if(uO0.w>0.){ float y=max(q.y,0.); vec3 w=mix(vec3(2.7,1.12,.34),vec3(1.15,.66,.58),smoothstep(0.,.30,y)); w=mix(w,vec3(.34,.44,.74),smoothstep(.22,.9,y)); w*=mix(1.,.62+.75*smoothstep(.35,.7,fo),.75); w+=vec3(5.5,3.1,1.3)*(pow(max(c,0.),1400.)*3.+pow(max(c,0.),60.)*.16)*uO0.w; k=mix(k,w*(.22+.95*uO0.w),smoothstep(0.,.55,uO0.w)); }
  if(uO2.x>.001){ k+=vec3(.70,.85,1.15)*uO2.x*(.22+1.3*fo)*1.25; float x=(uO2.z-.5)*1.3-.35+.24*(vn(vec2(q.y*5.,uO2.z*91.))-.5)+.08*(vn(vec2(q.y*22.,uO2.z*37.))-.5),b=abs(q.x-x); k+=vec3(.85,.93,1.2)*uO2.x*(smoothstep(.0055+px,.0008,b)*34.+.045/(b*13.+.14))*smoothstep(-.1,.15,q.y); }
  // ---- the houses on the other side
  float t1=(15.5-o.x)*iv,e1=px*(15.5-o.x); vec2 h=o.yz+d.yz*t1; const float W=7.6; float b=floor(h.x/W),f=h.x-b*W,r1=h21(vec2(b,1.)),r2=h21(vec2(b,2.)),r3=h21(vec2(b,3.)),tp=3.9+2.4*r1,rf=r2>.5?tp+2.1*max(0.,1.-abs(f-W*.5)/(W*.5)):tp+.9*smoothstep(0.,.5,min(f,W-f)),cx=W*(.18+.6*r3); if(abs(f-cx)<.40)rf=max(rf,tp+(r2>.5?2.3:1.7));
  float gate=smoothstep(-e1,e1,rf-h.y);
  if(gate>0.){ bool ro=h.y>tp; vec3 al=r1<.35?vec3(.20,.085,.060):r1<.7?vec3(.31,.28,.22):vec3(.16,.18,.19); if(ro){al=vec3(.060,.050,.052)*(.75+.5*smoothstep(.2,.3,abs(fract(h.y*3.2)-.5)));if(abs(f-cx)<.40&&h.y>tp+.5)al=vec3(.17,.08,.06);}
    else { al*=.72+.5*fb(h*vec2(1.3,.7)); if(r1<.35){float y=h.y/.078,rw=floor(y); vec2 z=abs(vec2(fract(h.x/.23+.5*mod(rw,2.)),fract(y))-.5); al*=mix(1.,.72+.42*h21(vec2(floor(h.x/.23+.5*mod(rw,2.)),rw))*step(max(z.x-.44,z.y-.38),0.),smoothstep(.05,.02,e1));} if(tp-h.y<.30)al=mix(vec3(.33,.31,.26),al*.5,smoothstep(.22,.30,tp-h.y)); }
    vec3 a_=vec3(-6.,-4.6-h.x,6.2-h.y),b_=vec3(-6.9,-2.2-h.x,-1.4-h.y); float la=dot(a_,a_),lb=dot(b_,b_);
    vec3 li=uSkyW*vec3(.045,.058,.085)+vec3(1.,.55,.20)*.17*exp(-max(h.y+2.6,0.)/2.4)*(.35+.65*pow(abs(cos(h.x*.17+.6)),3.))+vec3(1.,.52,.17)*uO1.x*13.*6./(la*sqrt(la)/14.+20.)*.35+(vec3(3.,.10,.08)*uO1.z+vec3(.08,.25,3.6)*uO1.w)*4./(lb*.55+7.)+vec3(.10,1.,.42)*uO1.y*1.3*exp(-length(h-vec2(-7.55,9.6))*.42)+vec3(.7,.85,1.1)*uO2.x*1.1+vec3(.85,.55,.46)*uO0.w*.42;
    vec3 w=al*li; float st=(h.y+3.3)/3.05,si=floor(st),v=(st-si)*3.05,cw=W/4.,ci=floor(f/cw); vec2 p=vec2(f-(ci+.5)*cw,v-1.55); float wd=bx(p,vec2(.47,.78));
    if(!ro&&wd<.15&&tp-h.y>.5){ float on=h21(vec2(b*17.+ci,si*3.+5.)),lt=step(on,.13+.30*uO3.z+.16*uO0.w*(1.-uO0.w)*4.),fr=max(smoothstep(-.075-e1,-.075+e1,wd),1.-smoothstep(.022,.022+e1*1.5,min(abs(p.x),abs(p.y-.26)))); vec3 g=vec3(.020,.028,.044)*uSkyW+uO2.x*vec3(.25,.31,.40)+vec3(.9,.5,.3)*uO0.w*.16;
      if(lt>.5){ vec3 z=ST(on*7.); z*=1.-.42*smoothstep(.20,.32,abs(p.x))*(.6+.4*sin(p.x*95.)); z*=.65+.8*exp(-dot(p-vec2(.1,.30),p-vec2(.1,.30))*5.); float wh=h21(vec2(on,3.)),r=h21(vec2(on,8.)); if(r>.80)z=mix(vec3(.10,.16,.30),vec3(.30,.42,.62),vn(vec2(uTime*2.3+on*60.,on*9.)))*(.5+.5*vn(vec2(uTime*7.,on*31.))); if(wh<.45+.4*uO3.z){vec2 y=p-vec2((h21(vec2(on,4.))-.5)*.4+.02*sin(uTime*.7+on*90.),-.06-.10*r); z*=mix(.045,1.,smoothstep(-.012-e1,.012+e1,fig(y,h21(vec2(on,6.)))));} else if(wh<.80)z*=mix(.045,1.,smoothstep(-.008-e1,.008+e1,cat((p-vec2((r-.5)*.5,-.76))*vec2(r>.5?1.:-1.,1.)))); g=z*.95; }
      vec3 tr=vec3(.34,.32,.27)*li; w=mix(mix(g,tr*1.05+g*.06,fr),tr,smoothstep(-e1,e1,wd)); if(v<.80&&v>.70)w=tr*1.2; }
    k=mix(k,w,gate); }
  // ---- the street itself, wet when it rains, and the cars that sleep there
  if(d.z<-.001){ float t=(-3.3-o.z)/d.z; vec2 g=o.xy+d.xy*t; if(g.x<15.5){ float e=px*t*1.6/max(-d.z,.12)*.35+.01,n=fb(g*1.3),n2=vn(g*9.),si=max(smoothstep(-e,e,g.x-13.1),smoothstep(-e,e,4.3-g.x)); vec2 z=g*vec2(4.2,2.4); z.x+=.5*mod(floor(z.y),2.); vec2 f=abs(fract(z)-.5); float jo=smoothstep(.47-e*3.,.5,max(f.x,f.y))*smoothstep(.12,.03,e); vec3 al=mix(vec3(.052,.053,.058)*(.62+.8*n)*(.85+.3*n2),vec3(.170,.162,.150)*(.70+.5*n)*(1.-.45*jo),si); al*=1.-.55*smoothstep(e+.05,e,abs(g.x-13.02)); al+=.10*smoothstep(e+.09,e+.03,abs(g.x-13.16)); vec3 l=street(vec3(g,-3.3)),w=al*l; { float ce=floor(g.y/5.6),h1=h21(vec2(ce,51.)); if(h1>.32)w*=1.-.72*(1.-smoothstep(-.10,.32,bx(vec2(g.x-12.05,g.y-((ce+.5)*5.6+(h1-.6)*.8)),vec2(.72,1.95)))); w*=1.-.72*uO3.z*(1.-smoothstep(-.10,.32,bx(g-vec2(8.6,-2.2),vec2(.72,1.95)))); }
      if(uO2.y>.01){ float we=uO2.y*smoothstep(.30,.62,n+.18*(1.-si)); vec3 r=vec3(d.x,d.y+(n2-.5)*.10,-d.z); float t2=(15.5-g.x)/max(r.x,.05); vec2 m=vec2(g.y+r.y*t2,r.z*t2); float b2=floor(m.x/7.6),fl=floor(m.y/3.05),c2=floor((m.x-b2*7.6)/1.9),on=h21(vec2(b2*17.+c2,fl*3.+5.)); vec3 y=vec3(.020,.028,.044)*uSkyW*step(13.,m.y)*2.+uO2.x*vec3(.25,.31,.40)*1.5; if(on<.13&&fl<5.)y+=ST(on*7.)*smoothstep(.75,.2,abs((m.x-b2*7.6)/1.9-c2-.5)*2.); w=w*(1.-.45*we)+y*we*(.10+.9*pow(1.-max(-d.z/length(d),0.),4.)); float rg=fract(length(fract(g*2.3)-.5)*3.-uTime*2.2+h21(floor(g*2.3))*7.); w+=l*.05*we*smoothstep(.12,.0,abs(rg-.5))*step(.4,h21(floor(g*2.3))+.0); }
      k=w; }
    { vec3 v=1./d; float tc=(12.05-o.x)*v.x,Y=o.y+d.y*tc,ce=floor(Y/5.6),h1=h21(vec2(ce,51.)); float tt; vec3 co; if(h1>.32&&car(o,d,v,vec3(12.05,(ce+.5)*5.6+(h1-.6)*.8,-3.3),h1>.85?vec3(.30,.05,.04):h1>.7?vec3(.10,.14,.19):h1>.5?vec3(.24,.24,.23):vec3(.035,.045,.040),0.,tt,co))k=co;
      if(uO3.z>.5){ if(car(o,d,v,vec3(8.6,-2.2,-3.3),vec3(.52,.54,.55),1.,tt,co))k=co; } } }
  // ---- the pharmacy, on its roof
  if(uO3.y>.01){ vec2 p=h-vec2(-7.55,9.6); float a=min(bx(p,vec2(1.05,.34)),bx(p,vec2(.34,1.05))),bl=min(a-.05,min(bx(p-vec2(-.5,-2.2),vec2(.05,1.7)),bx(p-vec2(.5,-2.2),vec2(.05,1.7)))); k=mix(k,vec3(.008,.012,.012),(1.-smoothstep(-e1,e1,bl))*uO3.y); k+=vec3(.10,1.,.42)*uO1.y*uO3.y*(exp(-abs(a+.05)*24.)*5.5+exp(-abs(a+.17)*28.)*3.2+.42*exp(-max(a,0.)*1.5)); }
  // ---- a tree that lost its leaves
  { float t=(7.6-o.x)*iv; vec2 p=o.yz+d.yz*t-vec2(.95,-3.4); float sw=sin(uTime*(.8+uO2.w)+p.y*.5)*uO2.w*2.2; if(abs(p.x)<5.6&&p.y<10.5){ p.x+=.10*sin(p.y*.9)+.004*sw*p.y; float e=px*(7.6-o.x); vec3 T0=tree(p,sw); float q=T0.x; if(q<e*1.2){ vec2 G=vec2(tree(p+vec2(.004,0.),sw).x,tree(p+vec2(0.,.004),sw).x)-q; G=G/max(length(G),1e-5); float u=clamp(1.+q/T0.y,0.,1.),nz=sqrt(1.-u*u*.96),ba=mix(1.,.45+1.1*vn(vec2(p.x*90.+3.*sin(p.y*7.),p.y*11.)),smoothstep(.030,.004,e)*step(T0.z,2.5)); vec3 n3=vec3(-nz,G*u),M=normalize(S*vec3(-.35,1.,1.)); float mo=max(dot(n3,M),0.);
      vec3 l=vec3(.0060,.0068,.0080)*uSkyW*(.35+.65*nz+.5*max(n3.z,0.))+vec3(.030,.036,.046)*uO0.x*mo*uSkyW+uO2.x*vec3(.055,.065,.085)*(.3+.7*max(n3.z,0.))+vec3(.060,.034,.020)*uO0.w*(.25+max(dot(n3,normalize(vec3(-.2,.6,.5))),0.))+street(vec3(7.6,p.x+.95,p.y-3.4))*.040*(.25+.75*max(dot(n3,normalize(vec3(-.35,-.55,-.45))),0.));
      k=mix(k,l*ba,(1.-smoothstep(-e*.7,e*1.1,q))*min(1.,.016/max(e,.001))); } } }
  // ---- the street lamp, hung on a wire from house to house
  if(uO3.x>.01){ float sw=.05*sin(uTime*.9)*(.4+uO2.w*2.); if(abs(d.y)>1e-4){ float ty=(-4.6-o.y)/d.y,X=o.x+d.x*ty; if(ty>0.&&X>2.2&&X<15.5){ float u=(X-9.5)/(X<9.5?7.3:6.),z=o.z+d.z*ty,ew=px*X/max(abs(d.y)/length(d.yz),.2)*.9; k=mix(k,vec3(.008,.009,.012)*uSkyW+vec3(.10,.05,.018)*uO1.x*exp(-abs(X-9.5)*.7),uO3.x*(1.-smoothstep(.008,.010+ew,abs(z-(6.46+1.05*u*u+.25*abs(u)))))*min(1.,.016/max(ew,.001))); } }
    float t=(9.5-o.x)*iv,e=px*(9.5-o.x); vec2 p=o.yz+d.yz*t-vec2(-4.6+sw,6.2); p.x+=sw*p.y*.5; float a=max(abs(p.x)-(.36-.95*max(p.y+.02,0.)),max(-p.y-.05,p.y-.26)),g=length(p*vec2(.62,1.)-vec2(0.,-.09)); a=min(a,max(abs(p.x)-.035,abs(p.y-.30)-.07)); k=mix(k,vec3(.010,.012,.016)*uSkyW+vec3(.10,.050,.018)*uO1.x*smoothstep(.25,-.05,p.y),(1.-smoothstep(-e,e,a))*uO3.x); k+=vec3(1.,.50,.15)*uO1.x*uO3.x*(smoothstep(.13,.03,length((p-vec2(0.,-.085))*vec2(.45,1.)))*22.+(.30/(g*g*7.+.30)+.07/(g+.5))*(1.-.75*(1.-smoothstep(-e,e,a)))); }
  // ---- and the police, down in the street
  if(uO3.z>.01){ float t=(8.6-o.x)*iv,e=px*(8.6-o.x); vec2 y=o.yz+d.yz*t-vec2(-2.38,-1.78); float a=bx(y,vec2(.56,.030))-.03,u=length(y-vec2(.34,0.)),n=length(y+vec2(.34,0.)); k=mix(k,vec3(.02,.02,.03),(1.-smoothstep(-e,e,a))*uO3.z); k+=uO3.z*(vec3(3.,.10,.08)*uO1.z*(smoothstep(.13,.04,u)*8.+.16/(u*u*5.+.12))+vec3(.08,.25,3.6)*uO1.w*(smoothstep(.13,.04,n)*8.+.16/(n*n*5.+.12))); }
  return k; }
// rain on the glass. p: metres on the pane. gives how the drops bend the view
vec3 drops(vec2 p,float t){ vec2 n=vec2(0.); float m=0.;
  for(int i=0;i<2;i++){ float s=i==0?34.:62.; vec2 g=p*s+float(i)*7.3,id=floor(g),f=fract(g)-.5; float r=h21(id+float(i)*9.1); if(r>.40){ float l=fract(r*31.+t*.045*(.4+r)),z=(.13+.20*fract(r*57.))*smoothstep(0.,.12,l)*smoothstep(1.,.7,l); vec2 c=(vec2(h21(id+1.7),h21(id+5.3))-.5)*.52,e=(f-c)*vec2(1.,.86); float a=length(e)/max(z,.001); if(a<1.){float h=sqrt(1.-a*a);n+=e/z*(1.-h*.35);m=max(m,smoothstep(1.,.8,a));} } }
  { vec2 g=p*vec2(17.,1.15); float c=floor(g.x),r=h21(vec2(c,3.)); g.y+=t*(.16+.42*r)+r*9.; float i=floor(g.y),y=fract(g.y),r2=h21(vec2(c,i)); if(r2>.42){ float x=fract(g.x)-.5-.22*sin(g.y*7.+r*20.)*.6; vec2 e=vec2(x/17.,(y-.12)/1.15); float z=.0042+.0022*r2,a=length(e*vec2(1.,.72))/z; if(a<1.){n+=e/z;m=1.;} float tr=smoothstep(.0021,.0008,abs(e.x))*smoothstep(.12,.16,y)*smoothstep(.85,.2,y); n.x+=sign(e.x)*tr*.55*smoothstep(0.,.0012,abs(e.x)); m=max(m,tr*.6); } }
  return vec3(n,m); }`;
