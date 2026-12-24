import * as T from '../lib/three.module.min.js';
import {light} from './light.glsl.js'; import {smears,smearSize,smear} from './smear.js';
const V=`precision highp float; in vec3 position; out vec2 u; void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const H=`precision highp float; precision highp int; precision highp sampler2D; in vec2 u; out vec4 o;`;
// a phone's screen has more dots than its chip can paint in time. so the picture is painted smaller and drawn up to the real dots here: along every edge, not across it (the idea is AMD's FSR 1, MIT), then the grain on top, one grain per dot
const CRISP=/*glsl*/`uniform sampler2D uA; uniform vec2 uZ; uniform float uTime,uSh;
  float lu(vec3 c){return c.b*.5+c.r*.5+c.g;}
  void way(inout vec2 d,inout float l,float w,float A,float B,float C,float D,float E){ float x=D-B,m=max(abs(D-C),abs(C-B)); d.x+=x*w; m=m>0.?clamp(abs(x)/m,0.,1.):0.; l+=m*m*w; float y=E-A; m=max(abs(E-C),abs(C-A)); d.y+=y*w; m=m>0.?clamp(abs(y)/m,0.,1.):0.; l+=m*m*w; }
  vec3 S=vec3(0.); float W=0.; vec2 dr,ln; float lb,cp;
  void tap(vec2 o,vec3 c){ vec2 v=vec2(o.x*dr.x+o.y*dr.y,-o.x*dr.y+o.y*dr.x)*ln; float d=min(dot(v,v),cp),b=.4*d-1.,a=lb*d-1.; b*=b;a*=a; b=1.5625*b-.5625; float w=b*a; S+=c*w; W+=w; }
  #define G(x,y) texelFetch(uA,clamp(b+ivec2(x,y),ivec2(0),m),0).rgb
  void main(){ vec2 p=u*uZ-.5,f=floor(p); ivec2 b=ivec2(f),m=ivec2(uZ)-1; p-=f;
    vec3 B=G(0,-1),C=G(1,-1),E=G(-1,0),F=G(0,0),H=G(1,0),I=G(2,0),J=G(-1,1),K=G(0,1),L=G(1,1),M=G(2,1),N=G(0,2),O=G(1,2);
    float lB=lu(B),lC=lu(C),lE=lu(E),lF=lu(F),lH=lu(H),lI=lu(I),lJ=lu(J),lK=lu(K),lL=lu(L),lM=lu(M),lN=lu(N),lO=lu(O); vec2 d=vec2(0.); float l=0.;
    way(d,l,(1.-p.x)*(1.-p.y),lB,lE,lF,lH,lK); way(d,l,p.x*(1.-p.y),lC,lF,lH,lI,lL); way(d,l,(1.-p.x)*p.y,lF,lJ,lK,lL,lN); way(d,l,p.x*p.y,lH,lK,lL,lM,lO);
    float r=dot(d,d); d=r<3e-5?vec2(1.,0.):d*inversesqrt(r); l*=.5; l*=l; float st=1./max(abs(d.x),abs(d.y)); ln=vec2(1.+(st-1.)*l,1.-.5*l); lb=.5-.29*l; cp=1./lb; dr=d;
    tap(vec2(0.,-1.)-p,B);tap(vec2(1.,-1.)-p,C);tap(vec2(-1.,0.)-p,E);tap(-p,F);tap(vec2(1.,0.)-p,H);tap(vec2(2.,0.)-p,I);tap(vec2(-1.,1.)-p,J);tap(vec2(0.,1.)-p,K);tap(vec2(1.,1.)-p,L);tap(vec2(2.,1.)-p,M);tap(vec2(0.,2.)-p,N);tap(vec2(1.,2.)-p,O);
    vec3 lo=min(min(F,H),min(K,L)),hi=max(max(F,H),max(K,L)),c=clamp(S/W,lo,hi);
    // a little bite back: less where the contrast is high already
    vec3 av=(B+C+E+I+J+M+N+O+F+H+K+L)/12.; float am=uSh*(1.-smoothstep(.10,.45,lu(hi)-lu(lo))); c=clamp(c+(c-av)*am,lo-.03,hi+.03);
    float n=fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5453)-.5; c+=n*.030*(1.-.6*dot(c,vec3(.33))); o=vec4(clamp(c,0.,1.),1.); }`;
const AGX=/*glsl*/`
uniform vec2 uCg; // bite and colour
vec3 agx(vec3 c){
  const mat3 a=mat3(vec3(.6274,.0691,.0164),vec3(.3293,.9195,.0880),vec3(.0433,.0113,.8956)),b=mat3(vec3(1.6605,-.1246,-.0182),vec3(-.5876,1.1329,-.1006),vec3(-.0728,-.0083,1.1187));
  const mat3 i=mat3(vec3(.856627153315983,.137318972929847,.11189821299995),vec3(.0951212405381588,.761241990602591,.0767994186031903),vec3(.0482516061458583,.101439036467562,.811302368396859));
  const mat3 q=mat3(vec3(1.1271005818144368,-.1413297634984383,-.14132976349843826),vec3(-.11060664309660323,1.157823702216272,-.11060664309660294),vec3(-.016493938717834573,-.016493938717834257,1.2519364065950405));
  c=i*(a*c); c=clamp((log2(max(c,1e-10))+12.47393)/16.500009,0.,1.); vec3 x2=c*c,x4=x2*x2; c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;
  float l=dot(c,vec3(.2126,.7152,.0722)); c=pow(max(c,0.),vec3(uCg.x)); c=mix(vec3(l),c,uCg.y);
  c=q*c; c=pow(max(vec3(0.),c),vec3(2.2)); return clamp(b*c,0.,1.);}`;
export class Post{
  constructor(r,shared,tier){this.r=r;this.t=tier;this.g=new T.BufferGeometry();this.g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));this.q=new T.Mesh(this.g);this.q.frustumCulled=false;this.sc=new T.Scene();this.sc.add(this.q);this.cam=new T.Camera();
    const m=(fs,un,o={})=>new T.RawShaderMaterial({glslVersion:T.GLSL3,defines:{...(tier.defs||{}),...(tier.msaa&&!tier.aa?{}:{SOFT:1})},vertexShader:V,fragmentShader:H+fs,uniforms:un,depthTest:false,depthWrite:false,...o});
    this.shaft=m(light+/*glsl*/`
#ifdef ROOM
#define BLO vec3(-1.98,-2.48,0.)
#define BHI vec3(1.98,1.53,2.45)
#define BMK .017
#define LEAD 1.
#define FWD .28
#else
#define BLO vec3(-3.1,-11.,0.)
#define BHI vec3(5.9,35.6,12.7)
#define BMK .0066
#define LEAD .0
#define FWD .55
#endif
      uniform sampler2D uZ,uGr; uniform vec2 uNF; uniform mat4 uIV; uniform vec3 uCam; uniform float uTime,uDust,uFr,uNv; uniform int uSt;
      void main(){ float z=texture(uZ,u).r;
        { float d=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x)); if(z<.0011||d<.30){ vec2 q=2.6/vec2(textureSize(uZ,0)); float a=min(texture(uZ,u+vec2(q.x,0.)).r,texture(uZ,u-vec2(q.x,0.)).r),b=min(texture(uZ,u+vec2(0.,q.y)).r,texture(uZ,u-vec2(0.,q.y)).r),c=min(texture(uZ,u+q).r,texture(uZ,u-q).r),e=min(texture(uZ,u+vec2(q.x,-q.y)).r,texture(uZ,u-vec2(q.x,-q.y)).r); z=max(z,max(max(a,b),max(c,e))); } } // a hair of mine is thinner than this pixel: the air behind it counts
        vec4 a=uIV*vec4(u*2.-1.,z*2.-1.,1.); vec3 P=a.xyz/a.w,d=P-uCam; float L=length(d),L0=L; d/=L; vec3 i=1./(d+vec3(equal(d,vec3(0.)))*1e-5),t0=(BLO-uCam)*i,t1=(BHI-uCam)*i,mn=min(t0,t1),mx=max(t0,t1); float s=max(max(mn.x,mn.y),max(mn.z,0.)),e=min(min(mx.x,mx.y),min(mx.z,L)); if(e<=s){o=vec4(0.,0.,0.,L0);return;} e=min(e,s+36.);
        float n=float(uSt),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+uFr*.61803)); float acc=0.; for(int k=0;k<uSt;k++){ float f=(float(k)+j)/n; f=f*f*.55+f*.45; float w=(.45+1.10*f)/n*(e-s),dd=s+(e-s)*f; w*=smoothstep(.10,uNv,dd); vec3 p=uCam+d*dd; float v=windowSun(p,.10+max(0.,9.-p.z)*.012,LEAD); if(v>0.){ v*=flyShade(p)*manShade1(p); float q=texture(uGr,p.xy*.045+vec2(uTime*.006,p.z*.05)).g; acc+=v*w*(.35+1.1*q)*(.8+.35*uDust*smoothstep(9.,1.,p.z)); } }
        float c=dot(d,S),g=FWD,ph=(1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.25+.10; o=vec4(uSunCol*acc*ph*uDust*BMK,L0);}`,{...shared,uZ:{value:null},uGr:{value:null},uIV:{value:new T.Matrix4()},uCam:{value:new T.Vector3()},uDust:{value:1},uNF:{value:new T.Vector2(.01,60)},uNv:{value:2.6},uFr:{value:0},uSt:{value:tier.steps}});
    this.blur=m(`uniform sampler2D uA; uniform vec2 uD; void main(){float c=texture(uA,u).a; vec3 s=vec3(0.);float w=0.; for(int i=-3;i<=3;i++){vec4 q=texture(uA,u+uD*float(i)); float k=exp(-float(i*i)*.16)*exp(-abs(q.a-c)/(c*.05+.08)); s+=q.rgb*k; w+=k;} o=vec4(s/max(w,1e-4),c);}`,{uA:{value:null},uD:{value:new T.Vector2()}});
    this.down=m(`uniform sampler2D uA; uniform vec2 uP; uniform float uTh; void main(){vec3 c=vec3(0.);
      c+=texture(uA,u).rgb*.125; for(int i=0;i<4;i++){vec2 s=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.); c+=texture(uA,u+s*uP).rgb*.125; c+=texture(uA,u+s*uP*2.).rgb*.03125;} c+=(texture(uA,u+vec2(uP.x*2.,0.)).rgb+texture(uA,u-vec2(uP.x*2.,0.)).rgb+texture(uA,u+vec2(0.,uP.y*2.)).rgb+texture(uA,u-vec2(0.,uP.y*2.)).rgb)*.0625;
      if(uTh>0.){c=min(c,vec3(24.)); float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uTh*.5,uTh*2.2,l);} o=vec4(c,1.);}`,{uA:{value:null},uP:{value:new T.Vector2()},uTh:{value:0}});
    this.up=m(`uniform sampler2D uA; uniform vec2 uP; uniform float uW; void main(){vec3 c=texture(uA,u).rgb*4.; for(int i=0;i<4;i++){vec2 s=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.); c+=texture(uA,u+s*uP).rgb;} c+=(texture(uA,u+vec2(uP.x,0.)).rgb+texture(uA,u-vec2(uP.x,0.)).rgb+texture(uA,u+vec2(0.,uP.y)).rgb+texture(uA,u-vec2(0.,uP.y)).rgb)*2.; o=vec4(c/16.*uW,1.);}`,{uA:{value:null},uP:{value:new T.Vector2()},uW:{value:1}},{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,transparent:true});
    // the lens: near things and far things go soft around the point it looks at. uL: 1/focus, strength, largest circle, circle for the mosquito's own body (in half size pixels)
    this.pre=m(`uniform sampler2D uA,uZ; uniform vec2 uNF; uniform vec4 uL; uniform float uOwn; void main(){ vec2 z=vec2(textureSize(uA,0)); ivec2 b=ivec2(gl_FragCoord.xy)*2; vec3 s=vec3(0.); float w=0.,cc=0.,nr=0.; for(int i=0;i<4;i++){ivec2 q=min(b+ivec2(i&1,i>>1),ivec2(z)-1); float n=texelFetch(uZ,q,0).r,d=uNF.x*uNF.y/(uNF.y-n*(uNF.y-uNF.x)); float k=n<.0011?-uL.w:clamp((uL.x-1./d)*uL.y,-uL.z,uL.z); vec4 c4=texelFetch(uA,q,0); if(uOwn>0.&&c4.a<.97)k=clamp(k,-uOwn,uOwn); vec3 c=clamp(c4.rgb,0.,30.); float l=1./(1.+max(c.r,max(c.g,c.b))*.25); s+=c*l; w+=l; cc+=k*.25; nr=min(nr,k);} o=vec4(s/w,nr<-1.?nr:cc);}`,{uA:{value:null},uZ:{value:null},uNF:{value:new T.Vector2()},uL:{value:new T.Vector4()},uOwn:{value:0}});
    this.lens=m(`uniform sampler2D uA; uniform vec4 uL; uniform float uFr; void main(){ vec2 px=1./vec2(textureSize(uA,0)); vec4 c=texture(uA,u); float R=uL.z,ac=abs(c.a); vec3 s=c.rgb; float w=1.,nb=0.; float a=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); mat2 rt=mat2(-.737369,.675490,-.675490,-.737369); vec2 dv=vec2(cos(a),sin(a)); for(int i=0;i<DN;i++){ float r=sqrt((float(i)+.6)/float(DN))*R; dv=rt*dv; vec4 q=texture(uA,u+dv*r*px); float k=abs(q.a); if(q.a>c.a)k=min(k,ac*1.6); float m=smoothstep(r-1.2,r+1.2,k); s+=q.rgb*m; w+=m; if(q.a<-1.)nb+=m; } float near=clamp(nb/float(DN)*2.6,0.,1.); o=vec4(s/w,max(smoothstep(.55,1.6,ac),near)); }`.replaceAll('DN',String(tier.dof)),{uA:{value:null},uL:{value:new T.Vector4()},uFr:{value:0}});
    // the blur above guesses with a few samples, turned differently in every pixel. nine neighbours together hold all the turns: their mean is smooth, and nothing sharp is touched
    this.fill=m(`uniform sampler2D uA,uB; void main(){ ivec2 p=ivec2(gl_FragCoord.xy),z=textureSize(uA,0)-1; float own=smoothstep(.55,1.6,abs(texelFetch(uB,p,0).a)); vec3 s=vec3(0.); float w=1e-4,nr=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ ivec2 q=clamp(p+ivec2(x,y),ivec2(0),z); vec4 c=texelFetch(uA,q,0); float f=smoothstep(.55,1.6,abs(texelFetch(uB,q,0).a)),k=max(c.a,.02); s+=c.rgb*k; w+=k; if(c.a>f+.004)nr+=c.a; } o=vec4(s/w,max(own,nr/9.)); }`,{uA:{value:null},uB:{value:null}});
    // the eye gets used to the light
    this.lum=m(`uniform sampler2D uA,uP; uniform float uK; void main(){ float s=0.,w=0.; for(int y=0;y<9;y++)for(int x=0;x<14;x++){ vec2 q=(vec2(x,y)+.5)/vec2(14.,9.); vec2 k=q-.5; float g=exp(-dot(k,k)*5.); vec3 c=clamp(texture(uA,q).rgb,0.,6.); s+=log2(.02+dot(c,vec3(.3,.55,.15)))*g; w+=g; } s/=w; float p=texture(uP,vec2(.5)).r; if((floatBitsToUint(p)&0x7f800000u)==0x7f800000u)p=s; if((floatBitsToUint(s)&0x7f800000u)==0x7f800000u)s=-2.; o=vec4(uK>=1.?s:mix(p,s,uK),0.,0.,1.); }`,{uA:{value:null},uP:{value:null},uK:{value:1}});
    const one=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false}); this.l0=one();this.l1=one(); this.focus=.6;this.ap=.0011;this.lk=1;this.bodyBlur=0;
    this.out=m(AGX+/*glsl*/`uniform sampler2D uA,uB,uS,uZ,uD,uM; uniform vec4 uHit,uTint; uniform vec2 uNF; uniform vec2 uRes,uPj; uniform float uEx,uTime,uCA,uVg,uFl,uAd,uKey,uBl,uNt;
      vec3 beams(vec2 q){vec2 z=vec2(textureSize(uS,0)),p=q*z-.5,f=fract(p); ivec2 b=ivec2(floor(p)),m=ivec2(z)-1; float n=texture(uZ,q).r; float d=uNF.x*uNF.y/(uNF.y-n*(uNF.y-uNF.x)); d*=length(vec3((q*2.-1.)*uPj,1.)); vec3 s=vec3(0.);float w=0.; for(int i=0;i<4;i++){ivec2 o=ivec2(i&1,i>>1); vec4 c=texelFetch(uS,clamp(b+o,ivec2(0),m),0); vec2 g=mix(1.-f,f,vec2(o)); float k=(g.x*g.y+.001)*exp(-abs(c.a-d)/(d*.04+.06))+1e-5; s+=c.rgb*k; w+=k;} return s/w;}
#ifdef SOFT
      // phones have no smooth edges of their own: look which way an edge runs and blend along it
      float lu(vec3 c){ float l=dot(c,vec3(.30,.58,.12)); return sqrt(l/(l+.22)); }
      vec3 tk(vec2 q){ vec3 c=texture(uA,q).rgb; return c/(1.+max(c.r,max(c.g,c.b))*1.5); }
      vec3 un(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b))*1.5,.02); }
      vec3 aa(vec2 q){ vec2 px=1./vec2(textureSize(uA,0)); vec3 m=texture(uA,q).rgb; float a=lu(texture(uA,q+vec2(-1.,-1.)*px).rgb),b=lu(texture(uA,q+vec2(1.,-1.)*px).rgb),c=lu(texture(uA,q+vec2(-1.,1.)*px).rgb),d=lu(texture(uA,q+vec2(1.,1.)*px).rgb),e=lu(m),lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d))); if(hi-lo<max(.030,hi*.085))return m;
        vec2 g=vec2((c+d)-(a+b),(a+c)-(b+d)); float r=max((a+b+c+d)*.03125,.0078); g=clamp(g/(min(abs(g.x),abs(g.y))+r),-7.,7.)*px; vec3 A=.5*(tk(q-g/6.)+tk(q+g/6.)),B=A*.5+.25*(tk(q-g*.5)+tk(q+g*.5)); B=un(B); float l=lu(B); return l<lo||l>hi?un(A):B; }
#else
      vec3 aa(vec2 q){return texture(uA,q).rgb;}
#endif
      vec3 get(vec2 q){vec4 d=texture(uD,q); return mix(aa(q),d.rgb,d.a)+beams(q);}
      void main(){ vec2 q=u; float as=uRes.x/uRes.y; vec2 d=(q-uHit.xy)*vec2(as,1.); float r=length(d); float w=exp(-pow((r-uHit.z)/.055,2.))*uHit.w; q-=d/max(r,1e-3)/vec2(as,1.)*w*.05;
        vec2 k=(q-.5); float ca=uCA+w*.010; vec3 c; if(ca>.0004){c=vec3(get(q+k*ca).r,get(q).g,get(q-k*ca).b);}else c=get(q); c+=texture(uB,q).rgb*uBl; c*=uEx*(1.+uFl)*mix(1.,clamp(exp2((uKey-texture(uM,vec2(.5)).r)*.85),.11,1.),uAd);
        float v=dot(k*vec2(mix(1.,as,.45),1.),k*vec2(mix(1.,as,.45),1.)); c*=mix(1.,smoothstep(.95,.10,v),uVg); c=mix(c,c*uTint.rgb,clamp(uTint.a*smoothstep(.02,.30,v),0.,1.)); if(uNt>0.){ float l=dot(c,vec3(.16,.60,.24)); c=mix(c,vec3(.80,.98,1.30)*l,uNt*(1.-smoothstep(.010,.26,l))); } /* in the dark an eye sees light, hardly any colour */ c=agx(c); c=mix(c*vec3(.955,.985,1.045),c*vec3(1.035,1.0,.955),smoothstep(.0,.55,dot(c,vec3(.33))));
        c=pow(max(c,0.),vec3(1./2.2)); float n=fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5453)-.5; c+=n*GRN*(1.-.6*dot(c,vec3(.33))); o=vec4(c,1.);}`.replace('GRN',tier.crisp?'.004':'.028'),{uA:{value:null},uB:{value:null},uS:{value:null},uZ:{value:null},uNF:{value:new T.Vector2()},uPj:{value:new T.Vector2()},uHit:{value:new T.Vector4(.5,.3,0,0)},uRes:{value:new T.Vector2()},uEx:{value:1.8},uTime:shared.uTime,uCA:{value:.0012},uVg:{value:.55},uFl:{value:0},uD:{value:null},uM:{value:null},uTint:{value:new T.Vector4(1,1,1,0)},uAd:{value:1},uKey:{value:-1.9},uBl:{value:.036},uNt:{value:0},uCg:{value:new T.Vector2(1.20,1.13)}});
    if(tier.crisp)this.big=m(CRISP,{uA:{value:null},uZ:{value:new T.Vector2()},uTime:shared.uTime,uSh:{value:.45}});
    if(tier.smear)smears(this,m);
  }
  // the canvas has the screen's own dots, the picture may be smaller
  canvas(w,h,W,H_,full){const r=this.r,b=full>0&&W<w*full*.97,cw=b?Math.round(w*full):W,ch=b?Math.round(h*full):H_;this.up_=b;r.setPixelRatio(1);if(!full||this.cw!==cw||this.ch!==ch||r.domElement.width!==cw)r.setSize(this.cw=cw,this.ch=ch,false)}
  size(w,h){this.w=w;this.h=h; const rt=(a,b,o={})=>new T.WebGLRenderTarget(Math.max(2,a|0),Math.max(2,b|0),{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,...o}); for(const k of ['main','sa','sb','mir','ha','hb','hc'])this[k]?.dispose(); this.bl?.forEach(b=>b.dispose()); this.ld?.dispose();this.ld=null;
    const dt=new T.DepthTexture(w,h,T.UnsignedIntType); this.main=rt(w,h,{depthBuffer:true,depthTexture:dt,samples:this.t.msaa}); const s=this.t.shaft; this.sa=rt(w/s,h/s);this.ha=rt(w/2,h/2);this.hb=rt(w/2,h/2);this.hc=rt(w/2,h/2);this.sb=rt(w/s,h/s); {const a=Math.max(2,w/this.t.mirror|0),b=Math.max(2,h/this.t.mirror|0);this.mir=rt(a,b,{depthBuffer:true,depthTexture:new T.DepthTexture(a,b,T.UnsignedIntType),generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})} this.bl=[]; let a=w,b=h; for(let i=0;i<this.t.bloom;i++){a/=2;b/=2;this.bl.push(rt(a,b))} this.out.uniforms.uRes.value.set(w,h); if(this.up_){this.ld=rt(w,h,{type:T.UnsignedByteType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});this.big.uniforms.uZ.value.set(w,h)} if(this.vel)smearSize(this,w,h,rt)}
  pass(m,to){this.q.material=m;this.r.setRenderTarget(to);if(to&&m.blending===T.NormalBlending&&!m.transparent)this.toss();this.r.render(this.sc,this.cam)}
  // the chip of a phone paints in small tiles and carries every tile to the memory and back. what nobody will look at again is thrown away instead: the old picture before a full one goes over it, the colours of a shadow
  toss(){if(!this.t.crisp)return;const g=this.r.getContext();g.invalidateFramebuffer(g.FRAMEBUFFER,[g.COLOR_ATTACHMENT0])}
  // the room and my own body in one go: the four samples of every dot are put together once at the end, not after each of them, and then forgotten
  scenes(cam,...S){const r=this.r,m=this.main,n=m.samples;S=S.filter(Boolean);if(!this.t.crisp||!n){for(const s of S)r.render(s,cam);return}
    S.forEach((s,i)=>{m.samples=i<S.length-1?0:n;try{r.render(s,cam)}finally{m.samples=n}});const g=r.getContext(),f=r.properties.get(m).__webglMultisampledFramebuffer;if(f){r.state.bindFramebuffer(g.READ_FRAMEBUFFER,f);g.invalidateFramebuffer(g.READ_FRAMEBUFFER,[g.COLOR_ATTACHMENT0,g.DEPTH_ATTACHMENT]);r.state.bindFramebuffer(g.READ_FRAMEBUFFER,null)}}
  run(camera,time,fr,target=null){const r=this.r,u=this.shaft.uniforms; r.autoClear=false; const pic=this.vel?smear(this,camera,fr):this.main.texture; u.uZ.value=this.main.depthTexture;u.uIV.value.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse);u.uCam.value.copy(camera.position);u.uFr.value=fr%64; u.uNF.value.set(camera.near,camera.far); this.pass(this.shaft,this.sa);
    const b=this.blur.uniforms; b.uA.value=this.sa.texture;b.uD.value.set(1.2/this.sa.width,0);this.pass(this.blur,this.sb); b.uA.value=this.sb.texture;b.uD.value.set(0,1.2/this.sa.height);this.pass(this.blur,this.sa);
    const d=this.down.uniforms; let src=this.main; this.bl.forEach((t,i)=>{d.uA.value=i?src.texture:pic;d.uP.value.set(1/src.width,1/src.height);d.uTh.value=i?0:1.15;this.pass(this.down,t);src=t});
    const U=this.up.uniforms; for(let i=this.bl.length-1;i>0;i--){U.uA.value=this.bl[i].texture;U.uP.value.set(1/this.bl[i].width,1/this.bl[i].height);U.uW.value=.92;this.pass(this.up,this.bl[i-1])}
    {const pr=this.pre.uniforms,R=this.ha.height*.030; pr.uA.value=pic;pr.uZ.value=this.main.depthTexture;pr.uNF.value.set(camera.near,camera.far);pr.uOwn.value=this.own||0;pr.uL.value.set(1/this.focus,this.ap*this.ha.height/Math.tan(camera.fov*Math.PI/360),R,this.bodyBlur*this.ha.height);this.pass(this.pre,this.ha);const l=this.lens.uniforms;l.uA.value=this.ha.texture;l.uL.value.copy(pr.uL.value);this.pass(this.lens,this.hb);const fi=this.fill.uniforms;fi.uA.value=this.hb.texture;fi.uB.value=this.ha.texture;this.pass(this.fill,this.hc);const k=this.lum.uniforms;k.uA.value=this.ha.texture;k.uP.value=this.l0.texture;k.uK.value=this.lk;this.pass(this.lum,this.l1);[this.l0,this.l1]=[this.l1,this.l0]}
    const o=this.out.uniforms; o.uD.value=this.hc.texture;o.uM.value=this.l0.texture; o.uA.value=pic;o.uB.value=this.bl[0].texture;o.uS.value=this.sa.texture;o.uZ.value=this.main.depthTexture;o.uNF.value.set(camera.near,camera.far);{const f=Math.tan(camera.fov*Math.PI/360);o.uPj.value.set(f*camera.aspect,f)}if(this.ld){this.pass(this.out,this.ld);this.big.uniforms.uA.value=this.ld.texture;this.pass(this.big,target)}else this.pass(this.out,target)}
}
