// the mosquito from outside: what you fly when you look from behind. its measures are millimetres of a real one, U turns them into metres of his world
import * as T from '../lib/three.module.min.js';
import {light,probe,DEF} from './light.glsl.js'; import {envG} from './hall.js'; import {lampG,manBin,add,sub,mul,dot,len,nz,cross,lerp,cl,ss,qm} from './man.js';
export const U=.0047,FEED=[0,1.50,-.315],NECK=[0,.84,-.08];
// strands: six legs (right, left: front, middle, back), two feelers, two palps, the needle in its sleeve, the bare needle
const ST=[[12,5],[12,5],[12,5],[12,5],[12,5],[12,5],[9,0],[9,0],[8,0],[8,0],[10,0],[6,0]];
const move=/*glsl*/`
uniform mat4 uBody,uHd; uniform vec3 uJ[72],uSd[12]; uniform vec4 uAb,uAp; uniform float uSty;
vec3 hd(vec3 p){return (uHd*vec4(p,1.)).xyz;}
vec3 bz(vec3 a,vec3 b,vec3 c,float t){return mix(mix(a,b,t),mix(b,c,t),t);}
// a strand is a line through six points with round corners
vec3 st(int l,float u){ float d=l<6?.11:.5,s=clamp(u,0.,1.)*5.; int i=min(int(s),4),b=l*6+i; float f=s-float(i);
  if(f<d&&i>0)return bz(mix(uJ[b-1],uJ[b],1.-d),uJ[b],mix(uJ[b],uJ[b+1],d),.5+.5*f/d); if(f>1.-d&&i<4)return bz(mix(uJ[b],uJ[b+1],1.-d),uJ[b+1],mix(uJ[b+1],uJ[b+2],d),.5*(f-1.+d)/d); return mix(uJ[b],uJ[b+1],f);}
float bp2(float x,float w){return exp(-x*x/(w*w));}
float rad(int l,float u){ if(u>.9995)return 0.;
  if(l<6){ float r=u<.2?mix(.094,.056,smoothstep(.03,.2,u)):u<.4?mix(.050,.046,(u-.2)/.2):mix(.040,.022,(u-.4)/.6); return r+.014*bp2(u-.2,.008)+.010*bp2(u-.4,.007)+.004*(bp2(u-.6,.006)+bp2(u-.8,.006)); }
  if(l<8)return mix(.036,.0115,pow(u,.7))*(1.+.35*pow(max(0.,cos(u*13.*6.2832)),6.));
  if(l<10)return mix(.036,.052,smoothstep(0.,.8,u))*sqrt(max(0.,1.-pow(max(0.,(u-.85)/.15),2.)));
  if(l<11)return (mix(.070,.046,smoothstep(0.,.5,u))+.020*smoothstep(.86,.93,u))*sqrt(max(0.,1.-pow(max(0.,(u-.93)/.07),2.)));
  return mix(.022,.011,u)*uSty; }
void sf(int l,float u,float g,out vec3 p,out vec3 n,out vec3 t){ vec3 a=st(l,u-.012),b=st(l,u+.012); float L=max(length(b-a),1e-5); t=(b-a)/L; vec3 s=uSd[l]; s=normalize(s-t*dot(s,t)); vec3 w=cross(t,s); n=s*cos(g)+w*sin(g); p=st(l,u)+n*rad(l,u); n=normalize(n-t*(rad(l,min(u+.012,.999))-rad(l,max(u-.012,0.)))/L); }
// the belly: uAb x where it points, y how it bends, z sideways, w how full. it grows from a stick to a balloon
float R0(float t){return .30*mix(.64,1.,smoothstep(0.,.20,t))*sqrt(max(0.,1.-pow(max(0.,(t-.42)/.58),2.6)));}
float R1(float t){return .90*mix(.40,1.,smoothstep(0.,.26,t))*sqrt(max(0.,1.-pow(abs(t-.50)/.62,2.3)))*sqrt(max(0.,1.-pow(max(0.,(t-.76)/.24),2.2)));}
void abF(float t,out vec3 c,out vec3 d,out vec3 s,out vec3 n){ float L=2.62*(1.+.17*uAb.w),h=uAb.x+uAb.y*t*.5,k=uAb.z*t*.5; c=vec3(0.,-.62,-.05)+vec3(sin(k)*cos(h),-cos(k)*cos(h),sin(h))*L*t; h=uAb.x+uAb.y*t;k=uAb.z*t; d=vec3(sin(k)*cos(h),-cos(k)*cos(h),sin(h)); s=vec3(cos(k),sin(k),0.); n=cross(d,s); }
vec3 abP(float t,float a){ vec3 c,d,s,n; abF(t,c,d,s,n); float w=uAb.w,r=mix(R0(t),R1(t),w),f=fract(t*7.2),ca=cos(a),sa=sin(a); r*=1.+mix(.060,.034,w)*(smoothstep(0.,.86,f)-1.35*smoothstep(.92,1.,f)); r*=1.+uAp.x*.050*sin(t*5.-uAp.y); r*=1.-.17*(1.-w)*smoothstep(-.1,-.8,ca); vec2 k=mix(vec2(1.,.80),vec2(1.03,.97),w); return c+(s*sa*k.x+n*ca*k.y)*r-n*.12*w*R1(t); }
void abN(float t,float a,out vec3 p,out vec3 n){ p=abP(t,a); vec3 c,d,s,m; abF(t,c,d,s,m); vec3 q=cross(abP(t,a+.04)-abP(t,a-.04),abP(min(t+.006,1.),a)-abP(max(t-.006,0.),a)); float l=length(q); vec3 o=t<.03?-d:t>.985?d:normalize(p-c); n=l>1e-7?q/l:o; if(dot(n,o)<0.)n=-n; if(t>.985)n=normalize(mix(n,d,smoothstep(.985,1.,t))); }
`;
const vs=/*glsl*/`precision highp float; precision highp int;
in vec4 aP,aN; in vec2 aM; uniform mat4 viewMatrix,projectionMatrix; ${move}
#ifndef DEPTH
${probe}
out vec3 vP,vN,vR,vO,vA; out float vS; flat out ivec2 vM;
#endif
void main(){ vec3 p,n,r,t; int m=int(aM.x+.5);
  if(aP.w<.5){ p=aP.xyz;n=aN.xyz;r=p; if(aM.y>.5){p=hd(p);n=mat3(uHd)*n;} } else if(aP.w<1.5){ sf(int(aP.z+.5),aP.x,aP.y,p,n,t);r=vec3(aP.x,aP.y,aP.z); } else { abN(aP.x,aP.y,p,n); if(aP.x<.001)p=vec3(0.,-.60,-.05); r=vec3(aP.x,aP.y,0.); }
  vec4 w=uBody*vec4(p,1.); gl_Position=projectionMatrix*viewMatrix*w;
#ifndef DEPTH
  vP=w.xyz;vN=normalize(mat3(uBody)*n);vR=r;vO=aN.xyz;vS=aN.w;vM=ivec2(m,int(aP.z+.5));vA=ambient(vP,vN);
#endif
}`;
const own=/*glsl*/`
uniform vec4 uSk4; uniform float uGl; // the skin it stands on: which way it looks, how close
vec3 around(vec3 p,vec3 n,vec3 a,float ao){ vec3 q=a*ao+near2(p,n,.35)*(.4+.6*ao); if(uSk4.w>0.){ float k=max(dot(n,-uSk4.xyz)*.75+.25,0.)*uSk4.w; q=mix(q,(ambient(p,uSk4.xyz)+near2(p,uSk4.xyz,.3)+uSunCol*windowSun(p,.06,1.)*max(dot(uSk4.xyz,S),0.)*.35)*vec3(.50,.27,.19),k*.72); } return q; }
`;
const fs=/*glsl*/`precision highp float; precision highp int; precision highp sampler2D;
in vec3 vP,vN,vR,vO,vA; in float vS; flat in ivec2 vM; out vec4 o; uniform vec3 cameraPosition; uniform float uTime,uFlow; uniform vec4 uAb; uniform sampler2D uGr; ${light}${envG}${probe}${lampG}${own}
float g3(vec3 p,float s){vec3 w=abs(vO)+.001; w/=w.x+w.y+w.z; return texture(uGr,p.yz*s).b*w.x+texture(uGr,p.xz*s).b*w.y+texture(uGr,p.xy*s).b*w.z;}
float lyre(vec3 p){ float x=abs(p.x),y=p.y; float a=smoothstep(.030,.014,abs(x-.058))*smoothstep(-.45,-.30,y)*.85; float c=.235+.10*sin(clamp(y+.45,0.,1.)*3.14159)-.05*smoothstep(.2,.6,y); return max(a,smoothstep(.052,.024,abs(x-c)))*smoothstep(.05,.20,p.z); }
void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vP),c=vec3(.060,.031,.016),em=vec3(0.); int m=vM.x; float ao=1.,ro=.45,f0=.04,sh=.30,wr=.22,lod=3.2; vec3 thru=vec3(0.);
  if(m==0){ ao=vS; float g=g3(vR,1.7),st=lyre(vR); vec3 pa=vec3(.52,.44,.30); c=mix(vec3(.026,.012,.007),vec3(.092,.045,.020),g*smoothstep(-.35,.25,vR.z)); c=mix(c,pa,st*smoothstep(.22,.42,g)); float sc=smoothstep(.02,-.08,vR.z)*smoothstep(-.60,-.44,vR.z); c=mix(c,pa*1.05,sc*smoothstep(.18,.34,sin(vR.y*11.+1.2)*cos(vR.z*13.+.6))*smoothstep(.25,.45,g)); ro=.55; }
  else if(m==1){ ao=vS; float g=g3(vR,2.1); c=mix(vec3(.050,.026,.014),vec3(.62,.54,.40),smoothstep(.075,.045,abs(vR.x))*smoothstep(1.22,1.10,vR.y)*smoothstep(.2,.4,g)); c*=.6+.8*g; ro=.40; }
  else if(m==2){ // two big eyes, made of many small ones
    float sd=sign(vR.x); vec3 n0=normalize(vO),ax=normalize(vec3(sd*.80,.40,.34)),t1=normalize(cross(vec3(0.,0.,1.),ax)),t2=cross(ax,t1); vec2 q=vec2(dot(n0,t1),dot(n0,t2))/(1.15+dot(n0,ax))*17.; float fw=max(fwidth(q.x),fwidth(q.y)); vec2 r=vec2(1.,1.7320508),h=r*.5,a=mod(q,r)-h,b=mod(q-h,r)-h,gv=dot(a,a)<dot(b,b)?a:b; float k=smoothstep(.75,.18,fw); vec3 T1=normalize(cross(vec3(0.,0.,1.),N)),T2=cross(N,T1); N=normalize(N+(T1*gv.x+T2*gv.y)*.85*k); float ed=smoothstep(.30,.50,max(abs(gv.x),dot(abs(gv),normalize(r)))); float nv=max(dot(normalize(vN),V),0.); vec3 ir=.5+.5*cos(6.2832*(vec3(.02,.36,.66)+nv*1.25+.18*dot(n0,ax))); c=mix(vec3(.030,.006,.012),vec3(.020,.105,.085)*(.35+1.5*ir),.72)*(1.-.62*ed*k); ao=vS; ro=.10; f0=.075; sh=2.0; wr=.35; lod=1.2; float p=dot(n0,ax); em=vec3(.006,.030,.024)*ir*smoothstep(.3,.95,p)*dot(vA,vec3(.8)); }
  else if(m==3){ // the belly. dark plates on top, a thin skin between them, and his blood shining through
    float t=vR.x,a=vR.y,w=uAb.w,f=fract(t*7.2),x=abs(a); vec2 q=vec2(a*.62,t*4.2); float g=texture(uGr,q).b,g2=texture(uGr,vec2(a*2.1,t*2.6)).b; float hw=mix(2.35,.98,w)*(1.-.28*w*smoothstep(.7,1.,t)); float pl=smoothstep(hw+.07,hw-.05,x+(g-.5)*.16)*mix(1.,smoothstep(.985,.90,f+.10*(g-.5))*smoothstep(-.03,.05,f),w*.9); float bd=smoothstep(.30,.22,f+(g-.5)*.16)*smoothstep(-.02,.05,f); float si=smoothstep(.30,.10,abs(x-hw*.80)/hw*1.6)*smoothstep(.62,.45,f); vec3 dk=mix(vec3(.020,.010,.007),vec3(.066,.033,.018),g*g2*1.6); vec3 pa=vec3(.56,.49,.36); vec3 pc=mix(dk,pa*(.62+.6*g),max(bd,si*.85)); float be=smoothstep(2.0,2.7,x)*(1.-w); pc=mix(pc,pa*(.45+.5*g2),be*.7);
    vec3 sk=mix(vec3(.26,.160,.095)*(.6+.7*g),vec3(.46,.016,.012),smoothstep(.02,.28,w)); float ve=texture(uGr,vec2(a*.9+3.,t*1.1)).g; sk*=mix(1.,.72+.55*ve,w); c=mix(sk,pc,pl); float th=(1.-pl*.86)*smoothstep(.02,.30,w); thru=vec3(1.30,.050,.022)*th; ro=mix(.24,.52,pl); sh=mix(1.5,.35,pl); f0=mix(.05,.035,pl); lod=mix(2.,3.6,pl); wr=.35; ao=mix(.55,1.,smoothstep(0.,.10,t))*mix(.72,1.,smoothstep(-1.,.4,cos(a))); em=vec3(.030,.0012,.0008)*th; }
  else if(m==4){ // long legs with white socks
    float u=vR.x; int l=vM.y; float g=texture(uGr,vec2(u*7.,vR.y*.34+float(l)*.2)).b,e=(g-.5)*.012,b=0.; b=max(b,smoothstep(.192,.196,u+e)*smoothstep(.216,.211,u+e)); b=max(b,smoothstep(.396,.400,u+e)*smoothstep(.452,.446,u+e)); b=max(b,smoothstep(.598,.602,u+e)*smoothstep(.668,.660,u+e)); b=max(b,smoothstep(.798,.802,u+e)*(l>3?1.:smoothstep(.878,.868,u+e))); vec3 dk=mix(vec3(.018,.010,.007),vec3(.074,.040,.022),g*g*1.3); dk=mix(dk,vec3(.27,.20,.12)*(.5+g),smoothstep(.16,.02,u)*.55); c=mix(dk,vec3(.56,.52,.43)*(.62+.6*g),b); ro=.42; sh=.55; }
  else if(m==5){ float r=abs(fract(vR.x*13.)-.5); c=mix(vec3(.034,.020,.013),vec3(.32,.26,.18),smoothstep(.42,.49,r)*.7); }
  else if(m==6){ float g=texture(uGr,vec2(vR.x*3.,vR.y*.4)).b; c=mix(vec3(.032,.017,.010)*(.5+g),vec3(.54,.49,.39),smoothstep(.80,.88,vR.x)); }
  else if(m==7){ float g=texture(uGr,vec2(vR.x*6.,vR.y*.3)).b; c=mix(vec3(.036,.019,.011),vec3(.24,.155,.08),smoothstep(.42,.46,vR.x)*smoothstep(.60,.56,vR.x))*(.45+1.1*g); c=mix(c,vec3(.17,.09,.05),smoothstep(.86,.90,vR.x)); ro=.36; sh=.7; }
  else { c=vec3(.36,.13,.05); ro=.2; sh=1.2; float w=fract(vR.x*1.6+uTime*1.9),k=smoothstep(0.,.25,w)*smoothstep(.62,.3,w); em=vec3(1.05,.045,.022)*uFlow*(.30+1.1*k); }
  float nl=dot(N,S),nv=max(dot(N,V),0.),su=windowSun(vP,.060,1.); if(su>0.)su*=bookShade(vP+normalize(vN)*.00022+S*.00012); vec3 L=around(vP,N,ambient(vP,N),ao),D=uSunCol*su*max((nl+wr)/((1.+wr)*(1.+wr)),0.); vec3 H=normalize(V+S); float e=mix(420.,10.,sqrt(ro)),sp=pow(max(dot(N,H),0.),e)*(e+8.)*.040*max(nl,0.),fr=f0+(1.-f0)*pow(1.-nv,5.)*(1.-ro)*.8,rim=pow(1.-nv,3.);
  vec3 q=c*(L+D)+env(reflect(-V,N),lod)*fr*sh*mix(.35,1.,ao)+uSunCol*su*sp*f0*sh*2.2+c*rim*(L*.9+uSunCol*su*.30*max(dot(-V,S)+.5,0.))+em; if(thru.x>0.)q+=thru*(uSunCol*su*(.10+.34*max(dot(-V,S),0.)+.12*max(-nl,0.))+L*.42);
  o=vec4(clamp(q*uGl,0.,400.),.5); }`; // .5: tells the lens that this is me
const vsH=/*glsl*/`precision highp float; precision highp int;
in vec2 position; in vec4 hA,hB,hC; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 cameraPosition; uniform float uPx,uTime; ${move}${probe}
out vec3 vP,vT,vA; out vec2 vU;
void main(){ vec3 r,d,n,t; int k=int(hB.w+.5); if(k<2){r=hA.xyz;d=hB.xyz;if(k==1){r=hd(r);d=mat3(uHd)*d;}} else if(k==2){int l=int(hA.z+.5);sf(l,hA.x,hA.y,r,n,t);d=normalize(n*hB.x+t*hB.y);} else {vec3 c,q,s,m;abF(hA.x,c,q,s,m);abN(hA.x,hA.y,r,n);d=normalize(n*hB.x+q*hB.y+s*hB.z);}
  float y=position.y; vec3 p=r+d*hC.x*y; vec3 w=(uBody*vec4(p,1.)).xyz,T3=normalize(mat3(uBody)*d); float ds=length(cameraPosition-(uBody*vec4(r,1.)).xyz),pw=ds*uPx,wd=.0068*hC.z*.0047*(1.-.88*y*y),f=wd*2./max(pw,1e-6); if(y<.01)f=.0100*hC.z*.0094/max(pw,1e-6); vec3 vw=normalize(cameraPosition-w); float kp=clamp(.0100*hC.z*.0094/max(pw,1e-6)*1.5,.16,1.); if(hC.w>kp+.02){gl_Position=vec4(2.,2.,2.,0.);return;} wd=max(wd,pw*.42*(1.-.7*y)); w+=normalize(cross(T3,vw))*position.x*wd; vP=w;vT=T3;vU=vec2(y,hC.y); vA=ambient(w,normalize(vw+T3*.3))*.6+ambient(w,vec3(0.,0.,1.))*.35; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
const fsH=/*glsl*/`precision highp float; precision highp int; precision highp sampler2D; in vec3 vP,vT,vA; in vec2 vU; out vec4 o; uniform vec3 cameraPosition; ${light}${probe}${lampG}${own}
void main(){ vec3 T3=normalize(vT),V=normalize(cameraPosition-vP),n=normalize(V-T3*dot(V,T3)),c=mix(vec3(.024,.013,.008),vec3(.56,.43,.24),vU.y); float su=windowSun(vP,.060,1.); if(su>0.)su*=bookShade(vP+S*.0012); float tl=dot(T3,S),sl=sqrt(max(0.,1.-tl*tl)),th=dot(T3,normalize(V+S)),sp=pow(sqrt(max(0.,1.-th*th)),60.),ro=mix(.5,1.,vU.x); vec3 q=c*(around(vP,n,vA,1.)*ro+uSunCol*su*(sl*.42+pow(max(dot(-V,S),0.),3.)*1.5))+uSunCol*su*sp*.05; o=vec4(clamp(q*uGl,0.,400.),.5); }`;
const vsW=/*glsl*/`precision highp float; precision highp int;
in vec4 aW; uniform mat4 viewMatrix,projectionMatrix; uniform mat4 uBody; uniform vec4 uWg[8]; uniform vec4 uFan; out vec3 vP,vN; out vec4 vW; out float vO;
void main(){ float s=aW.z>0.?1.:-1.; int k=int(aW.w+.5); vec3 h=vec3(.40*s,.10,.27),p,n; vW=vec4(aW.xy,aW.w,s);
  if(k<4){ vec4 w=uWg[k+(s<0.?4:0)]; float cf=cos(w.x),sf=sin(w.x),cb=cos(w.y),sb=sin(w.y); vec3 e=vec3(s*cf*cb,sf*cb,sb),f=vec3(-s*sf,cf,0.),u=vec3(-s*cf*sb,-sf*sb,cb),c=f*cos(w.z)+u*sin(w.z); n=normalize(cross(e,c))*s; float r=aW.x,b=.055*sin(r*2.6)*(1.-step(3.5,float(k))); p=h+e*r*3.15+c*(.42-aW.y)*1.02+n*(b-.05*(aW.y-.4)*(aW.y-.4)*4.); vO=w.w; }
  else { float a=uFan.x+aW.y*uFan.y; vec3 e=vec3(s*cos(a)*cos(uFan.z),sin(a)*cos(uFan.z),sin(uFan.z)); p=h+e*aW.x*3.12+vec3(0.,0.,.10*sin(aW.y*3.1416)*aW.x); n=normalize(vec3(-s*cos(a)*sin(uFan.z),-sin(a)*sin(uFan.z),cos(uFan.z))); vO=uFan.w; }
  vec4 w=uBody*vec4(p,1.); vP=w.xyz; vN=normalize(mat3(uBody)*n); gl_Position=projectionMatrix*viewMatrix*w; if(vO<=.004)gl_Position=vec4(2.,2.,2.,0.); }`;
const fsW=/*glsl*/`precision highp float; precision highp int; precision highp sampler2D; in vec3 vP,vN; in vec4 vW; in float vO; out vec4 o; uniform vec3 cameraPosition; uniform sampler2D uWt,uGr; uniform float uTime,uBeatP; ${light}${envG}${probe}${lampG}${own}
void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vP); if(dot(N,V)<0.)N=-N; float nv=max(dot(N,V),0.),su=windowSun(vP,.060,1.); if(su>0.)su*=bookShade(vP+S*.0016); float bk=max(dot(-V,S),0.); vec3 sun=uSunCol*su,L=(ambient(vP,N)+ambient(vP,-N))*.5+near2(vP,N,.6)*.6+sun*(.30*abs(dot(N,S))+.55*pow(bk,4.));
  if(vW.z<3.5){ vec4 t=texture(uWt,vec2(vW.x,1.-vW.y)); if(t.g<.02)discard; t.r*=smoothstep(.03,.30,nv); vec3 ir=.5+.5*cos(6.2832*(vec3(0.,.34,.67)+(.35+1.5*t.b)*(.55+.9*nv)+vW.x*.55)); vec3 R=reflect(-V,N),H=normalize(V+S); float fz=.10+.90*pow(1.-nv,3.),sp=pow(abs(dot(N,H)),60.); vec3 mem=L*vec3(.62,.58,.50)*.16+env(R,2.4)*mix(vec3(1.),ir*1.6,.34)*fz*.55+sun*mix(vec3(.8,.76,.68),ir*1.4,.45)*(sp*.9+.05); vec3 vein=vec3(.060,.034,.020)*(L*1.1+sun*.25)+env(R,3.)*.02; float al=mix(.16+.26*pow(1.-nv,2.),.95,t.r); o=vec4(clamp(mix(mem,vein*.95,t.r)*uGl*vO*t.g,0.,60.),al*vO*t.g); }
  else { // too fast to see: a round shimmer, like the blades of a helicopter
    float r=vW.x,a=vW.y; float d=.30/sqrt(1.03-a*a)*smoothstep(1.,.90,abs(a)); float rings=.52+.62*texture(uGr,vec2(r*1.35,.31+floor(vW.w)*.17)).g+.40*texture(uGr,vec2(r*4.3,.63)).b; float sw=exp(-pow((a-sin(uBeatP))*3.4,2.))+.7*exp(-pow((a-sin(uBeatP+2.3))*4.2,2.))+.5*exp(-pow((a-sin(uBeatP+4.1))*4.8,2.)); float e=smoothstep(.02,.24,r)*smoothstep(1.,.93,r)*(.55+.45*smoothstep(.2,.8,r)); float k=e*rings*(d+.34*sw); vec3 H=normalize(V+S); vec3 ir=.5+.5*cos(6.2832*(vec3(0.,.34,.67)+r*1.9+a*.4)); vec3 c=(L*1.0+ambient(vP,reflect(-V,N))*.35)*mix(vec3(.82,.78,.70),ir*1.5,.12)+sun*pow(abs(dot(N,H)),26.)*.8; c*=uGl*k*vO*.34; c/=1.+max(c.r,max(c.g,c.b))*4.; o=vec4(clamp(c,0.,60.),clamp(k*.24,0.,.8)*vO); } }`;
const depthFS='precision highp float; out vec4 o; void main(){o=vec4(1.);}';
export class Moz{
  static async load(base='assets/'){const bin=await manBin(base,'moz.bin'),im=await createImageBitmap(await (await fetch(base+'wing.webp')).blob(),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});return {bin,im}}
  static make({bin,im},lite){
    const {buf,off,J}=bin,nv0=J.nv,ni0=J.ni,sc=J.scale,i16=new Int16Array(buf.slice(off,off+nv0*12)),i8=new Int8Array(i16.buffer),u8=new Uint8Array(i16.buffer),P=[],N=[],M=[],ix=[];
    for(let i=0;i<nv0;i++){P.push(i16[i*6]/32767*sc,i16[i*6+1]/32767*sc,i16[i*6+2]/32767*sc,0);const x=i8[i*12+8],y=i8[i*12+9],z=i8[i*12+10],l=Math.hypot(x,y,z)||1;N.push(x/l,y/l,z/l,u8[i*12+11]/255);M.push(u8[i*12+6],u8[i*12+7])} const ib=new Uint16Array(buf.slice(off+nv0*12,off+nv0*12+ni0*2));for(const i of ib)ix.push(i);
    let nv=nv0;const seg=lite?[0,.05,.12,.4,.86,.95]:[0,.03,.07,.11,.25,.5,.75,.89,.93,.97]; ST.forEach(([sd,legs],id)=>{const us=[];if(legs)for(let s=0;s<5;s++)for(const q of seg)us.push((s+q)/5);else{const n=id<8?(lite?27:53):id<10?10:id<11?26:12;for(let i=0;i<n;i++)us.push(i/n)}us.push(.985,1);if(id===10)us.splice(-2,0,.90,.93,.96);us.sort((a,b)=>a-b);const sides=lite?Math.max(5,sd-4):sd,mat=id<6?4:id<8?5:id<10?6:id<11?7:8;
      us.forEach((u,i)=>{for(let j=0;j<sides;j++){P.push(u,j/sides*6.283185,id,1);N.push(0,0,1,1);M.push(mat,0)}});for(let i=0;i<us.length-1;i++)for(let j=0;j<sides;j++){const a=nv+i*sides+j,b=nv+i*sides+(j+1)%sides;ix.push(a,b,a+sides,b,b+sides,a+sides)}nv+=us.length*sides});
    {const R=lite?44:88,S=lite?20:36;for(let i=0;i<=R;i++)for(let j=0;j<=S;j++){P.push(i/R,(j/S-.5)*6.283185,0,2);N.push(0,0,1,1);M.push(3,0)}for(let i=0;i<R;i++)for(let j=0;j<S;j++){const a=nv+i*(S+1)+j;ix.push(a,a+S+1,a+1,a+1,a+S+1,a+S+2)}nv+=(R+1)*(S+1)}
    const g=new T.BufferGeometry();g.setAttribute('aP',new T.BufferAttribute(new Float32Array(P),4));g.setAttribute('aN',new T.BufferAttribute(new Float32Array(N),4));g.setAttribute('aM',new T.BufferAttribute(new Float32Array(M),2));g.setIndex(ix);
    const wt=new T.Texture(im);wt.flipY=false;wt.premultiplyAlpha=false;wt.colorSpace=T.NoColorSpace;wt.generateMipmaps=true;wt.minFilter=T.LinearMipmapLinearFilter;wt.anisotropy=8;wt.needsUpdate=true;
    // hair: on its back and head, on every feeler ring, on the legs and along the belly
    const h16=new Int16Array(buf.slice(off+nv0*12+ni0*2+(ni0*2%4?2:0))),hb=new Uint8Array(h16.buffer),hs=new Int8Array(h16.buffer),A=[],B=[],C=[],rnd=(()=>{let s=77;return()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296})(); for(let i=0;i<J.nh;i++){if(lite&&i%2)continue;A.push(h16[i*8]/32767*sc,h16[i*8+1]/32767*sc,h16[i*8+2]/32767*sc,0);B.push(hs[i*16+8]/127,hs[i*16+9]/127,hs[i*16+10]/127,hb[i*16+11]);C.push(hb[i*16+6]/255*.40,hb[i*16+7]/255,hb[i*16+12]/128*(lite?1.4:1),hb[i*16+13]/255)}
    for(const l of [6,7])for(let k=1;k<=13;k++)for(let j=0;j<(lite?6:10);j++){A.push(k/13.4,rnd()*6.283,l,0);B.push(1,.55+rnd()*.3,0,2);C.push(.42*(1-.035*k)*(.75+.4*rnd()),.10,.62,rnd()*.4)} for(let l=0;l<6;l++)for(let k=0;k<(lite?26:60);k++){const u=.03+.95*rnd();A.push(u,rnd()*6.283,l,0);B.push(.6,1,0,2);C.push(.07+.09*rnd(),rnd()<.2?.8:.12,.6,rnd()*.6)}
    for(let i=0;i<(lite?420:1100);i++){const s=Math.floor(rnd()*7),e=rnd()<.45,t=(s+(e?.86+.1*rnd():rnd()))/7.2,a=(rnd()-.5)*6.283;A.push(t,a,0,0);B.push(.45+.3*rnd(),1,(rnd()-.5)*.3,3);C.push(e?.10+.13*rnd():.04+.05*rnd(),e?.10:(t*7.2%1<.25?.9:.22),e?.7:1,rnd()*.8)}
    const hg=new T.InstancedBufferGeometry();hg.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,1,0,-1,.55,1,.55,0,1]),2));hg.setIndex([0,1,3,0,3,2,2,3,4]);for(const [n,a] of [['hA',A],['hB',B],['hC',C]])hg.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(a),4));hg.instanceCount=A.length/4;
    const wa=[],wi=[];let k=0;const quad=(n,m,s,id,f)=>{for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)wa.push(...f(i/n,j/m),s,id);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=k+i*(m+1)+j;wi.push(a,a+1,a+m+2,a,a+m+2,a+m+1)}k+=(n+1)*(m+1)};for(const s of [-1,1]){quad(8,24,s,4,(r,c)=>[r,c*2-1]);for(const id of [1,2,3,0])quad(12,6,s,id,(r,c)=>[r,c])}
    const wg=new T.BufferGeometry();wg.setAttribute('aW',new T.BufferAttribute(new Float32Array(wa),4));wg.setIndex(wi);
    for(const q of [g,hg,wg])q.boundingSphere=new T.Sphere(new T.Vector3(0,0,1.2),1);return {g,hg,wg,wt,hip:J.hip}}
  // of: another one whose shape this one borrows
  constructor(w,data,{lite=false,of=null}={}){const G=this.G=of?of.G:Moz.make(data,lite),{g,hg,wg,wt}=G,V3=n=>Array.from({length:n},()=>new T.Vector3(0,0,0)),V4=n=>Array.from({length:n},()=>new T.Vector4(0,0,0,0));
    const Un=this.U={...w.man.U,uBody:{value:new T.Matrix4()},uHd:{value:new T.Matrix4()},uJ:{value:V3(72)},uSd:{value:V3(12)},uAb:{value:new T.Vector4(-.2,-.1,0,0)},uAp:{value:new T.Vector4(0,0,0,0)},uSty:{value:0},uFlow:{value:0},uGl:{value:1},uSk4:{value:new T.Vector4(0,0,1,0)},uWg:{value:V4(8)},uFan:{value:new T.Vector4(0,.95,.1,1)},uBeatP:{value:0},uWt:{value:wt}};
    const mk=(v,f,o={})=>new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:v,fragmentShader:f,uniforms:Un,side:T.FrontSide,...o,defines:{...DEF,...(o.defines||{})}}),me=(g,m,o=0)=>{const k=new T.Mesh(g,m);k.frustumCulled=false;k.renderOrder=o;return k};
    this.body=me(g,mk(vs,fs),-4); this.dark=me(g,mk(vs,depthFS,{side:T.DoubleSide,defines:{DEPTH:1}}));
    this.hair=me(hg,mk(vsH,fsH,{side:T.DoubleSide}),-3);
    this.wings=me(wg,mk(vsW,fsW,{side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}),3);
    this.group=new T.Group();this.group.add(this.body,this.hair,this.wings);this.group.visible=false;w.scene.add(this.group); this.J=Un.uJ.value;this.hip=G.hip;for(let l=0;l<12;l++)this.strand(l,[0,1,2,3,4,5].map(i=>[0,i*.1,0]),[0,0,1]);
    if(of)return;
    // its own shadow, very fine: 40 millimetres around it
    const S=this.lit=new T.Vector3(...w.sunDir),t=this.rt=new T.WebGLRenderTarget(lite?384:640,lite?384:640,{depthBuffer:true,depthTexture:new T.DepthTexture(lite?384:640,lite?384:640,T.UnsignedIntType),minFilter:T.NearestFilter,magFilter:T.NearestFilter}),c=this.sc=new T.OrthographicCamera(-.026,.026,.026,-.026,.01,.11);c.up.set(0,0,1);this.ds=new T.Scene();this.ds.add(this.dark);w.u.uMzT.value=t.depthTexture;this.w=w}
  show(on){this.group.visible=on;if(!this.w)return;const u=this.w.u;u.uMzO.value=on?1:0;if(!on)u.uMzA.value.w=0}
  shade(r){if(!this.group.visible)return;const c=this.sc,u=this.w.u,m=this.U.uBody.value.elements;c.position.set(m[12],m[13],m[14]).addScaledVector(this.lit,.06);c.lookAt(m[12],m[13],m[14]);c.updateMatrixWorld();c.updateProjectionMatrix();u.uMzM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);r.setRenderTarget(this.rt);r.setClearColor(0xffffff,1);r.clear();r.render(this.ds,c)}
  // p place, R rows of the body's directions (right, forward, up as columns)
  place(p,q){const m=qm(q);this.p=p;this.R=m;this.U.uBody.value.set(m[0]*U,m[1]*U,m[2]*U,p[0],m[3]*U,m[4]*U,m[5]*U,p[1],m[6]*U,m[7]*U,m[8]*U,p[2],0,0,0,1)}
  out(v){const m=this.R;return[this.p[0]+(m[0]*v[0]+m[1]*v[1]+m[2]*v[2])*U,this.p[1]+(m[3]*v[0]+m[4]*v[1]+m[5]*v[2])*U,this.p[2]+(m[6]*v[0]+m[7]*v[1]+m[8]*v[2])*U]}
  in(w){const m=this.R,x=(w[0]-this.p[0])/U,y=(w[1]-this.p[1])/U,z=(w[2]-this.p[2])/U;return[m[0]*x+m[3]*y+m[6]*z,m[1]*x+m[4]*y+m[7]*z,m[2]*x+m[5]*y+m[8]*z]}
  dirIn(w){const m=this.R;return[m[0]*w[0]+m[3]*w[1]+m[6]*w[2],m[1]*w[0]+m[4]*w[1]+m[7]*w[2],m[2]*w[0]+m[5]*w[1]+m[8]*w[2]]}
  strand(l,P,s){for(let i=0;i<6;i++)this.J[l*6+i].set(P[i][0],P[i][1],P[i][2]);this.U.uSd.value[l].set(s[0],s[1],s[2])}
  // a leg: hip, foot, where the ankle is, which way the knee points
  leg(l,A,E,pole,sag=0,flat=null){const H=this.hipAt(l),d=sub(A,H),D0=len(d),a=1.52,b=1.66,D=cl(D0,.25,(a+b)*.995),f=mul(d,1/(D0||1)),pp=sub(pole,mul(f,dot(pole,f))),pn=nz(pp),ca=cl((a*a+D*D-b*b)/(2*a*D),-1,1),K=add(add(H,f,ca*a),pn,Math.sqrt(1-ca*ca)*a),A2=add(H,f,D),t=sub(E,A2),s=nz(cross(sub(K,H),sub(A2,K)));const o=flat||[0,0,-sag];this.strand(l,[H,K,A2,add(add(A2,t,.40),o,flat?.13:1),add(add(A2,t,.72),o,flat?.05:.85),E],s)}
  hipAt(l){const h=this.hip[l>>1];return[l&1?-h[0]:h[0],h[1],h[2]]}
}
