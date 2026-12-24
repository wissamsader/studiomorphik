// every surface and every book asks the same questions: does the sun reach me, what does the hall send me
// what the shaders are built for. empty: the library. ROOM: the bedroom
export const DEF={};
export const SUN=[.51927,.28560,.80487],MOON=[.80004,-.39002,.45602];
export const light=/*glsl*/`
uniform vec3 uSunCol,uSkyW,uLampW,uSunW; uniform mat4 uShM; uniform sampler2D uShT; uniform float uShOn;
#ifdef ROOM
const vec3 S=vec3(.80004,-.39002,.45602);
#else
const vec3 S=vec3(.51927,.28560,.80487);
#endif
float bar(float d,float w,float a){return smoothstep(w-a,w+a,abs(d));}
// one ray to the sun: through which window does it go, and does it meet the lead between the panes
#ifdef ROOM
// the bedroom: one window with a crossbar, two curtains tied back
float windowSun(vec3 p,float soft,float lead){
  float t=(2.10-p.x)/S.x; if(t<0.)return 0.; vec2 q=p.yz+S.yz*t; float w=max(.0035,t*.0046); float a=smoothstep(-w,w,q.x+1.398)*smoothstep(-w,w,.248-q.x)*smoothstep(-w,w,q.y-.855)*smoothstep(-w,w,2.395-q.y); if(a<=0.)return 0.;
  if(lead>0.){float e=w,m=q.x+.575; a*=mix(1.,bar(m,.052,e)*bar(abs(m)-.437,.010,e)*bar(q.y-1.35,.010,e)*bar(q.y-1.90,.010,e),lead);}
  t=(1.90-p.x)/S.x; if(t>0.){vec2 c=p.yz+S.yz*t; float u=(2.535-c.y)/1.475,k=u<1.?pow(max(u,0.),2.9):1.-.465*(1.-exp(-(u-1.)*4.83)); a*=smoothstep(-w,w,c.x+1.35+.342*k)*smoothstep(-w,w,.22+.322*k-c.x);}
  return a;}
#else
float windowSun(vec3 p,float soft,float lead){
  float t=(5.78-p.x)/S.x; if(t<0.)return 0.; vec2 q=p.yz+S.yz*t; if(q.x<-20.||q.x>35.)return 0.;
  float y=mod(q.x,5.)-2.5,z=q.y; float w=soft; float a=smoothstep(w,-w,abs(y)-1.13)*smoothstep(-w,w,z-9.98);
  float r=length(vec2(y,z-11.5)); a*=mix(1.,smoothstep(w,-w,r-1.13),step(11.5,z)); if(a<=0.)return 0.;
  if(lead>0.){float e=max(w*.55,.004); float gy=mod(y+.2875,.575)-.2875,gz=mod(z-9.5+.25,.5)-.25; a*=mix(1.,bar(gy,.020,e)*bar(gz,.020,e),lead);}
  return a;}
#endif
uniform mat4 uNsM; uniform sampler2D uNsT; uniform vec4 uMe;
// the mosquito's own shadow, only there when it can be seen from outside
uniform mat4 uMzM; uniform sampler2D uMzT; uniform float uMzO; uniform vec4 uMzA;
float mozShade(vec3 p){ if(uMzO<.5)return 1.; vec3 q=(uMzM*vec4(p,1.)).xyz; if(any(lessThan(q.xy,vec2(.03)))||any(greaterThan(q.xy,vec2(.97)))||q.z<.05)return 1.;
  float z=float(textureSize(uMzT,0).x),r=clamp((q.z-.5)*.00904*z,.75,z*.055),a=fract(sin(dot(p,vec3(1271.3,3117.1,747.7)))*4375.85)*6.2832,s=0.,d=min(q.z-.0025,.9999); for(int i=0;i<12;i++){ float f=sqrt((float(i)+.5)/12.)*r; s+=step(d,texelFetch(uMzT,ivec2(q.xy*z+vec2(cos(a),sin(a))*f),0).r); a+=2.39996; } return s/12.;}
float mozNear(vec3 p){ vec3 d=p-uMzA.xyz; return 1.-uMzA.w*exp(-dot(d,d)*9500.); }
// the shadow of the man and his desk, much finer than the one for the books
float manShade(vec3 p){ vec4 c=uNsM*vec4(p,1.); vec3 q=c.xyz*.5+.5; if(any(lessThan(q.xy,vec2(.004)))||any(greaterThan(q.xy,vec2(.996)))||q.z>1.)return mozShade(p);
  vec2 z=vec2(textureSize(uNsT,0)),h=q.xy*z-.5,f=fract(h); ivec2 b=ivec2(floor(h)); float s=0.; for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){float w=(x<0?1.-f.x:x>1?f.x:1.)*(y<0?1.-f.y:y>1?f.y:1.); s+=w*step(q.z-.00045,texelFetch(uNsT,b+ivec2(x,y),0).r);} return s/9.*mozShade(p);}
float manShade1(vec3 p){ vec4 c=uNsM*vec4(p,1.); vec3 q=c.xyz*.5+.5; if(any(lessThan(q.xy,vec2(.004)))||any(greaterThan(q.xy,vec2(.996)))||q.z>1.)return 1.; return step(q.z-.0006,texelFetch(uNsT,ivec2(q.xy*vec2(textureSize(uNsT,0))),0).r);}
float flyShade(vec3 p){ if(uShOn<.5)return 1.; vec4 c=uShM*vec4(p,1.); vec3 q=c.xyz*.5+.5; if(any(lessThan(q.xy,vec2(.002)))||any(greaterThan(q.xy,vec2(.998))))return 1.;
  vec2 z=vec2(textureSize(uShT,0)),h=q.xy*z-.5,f=fract(h); ivec2 b=ivec2(floor(h)); vec4 s; for(int i=0;i<4;i++)s[i]=step(q.z-.0022,texelFetch(uShT,b+ivec2(i&1,i>>1),0).r); return mix(mix(s.x,s.y,f.x),mix(s.z,s.w,f.x),f.y);}
float bookShade(vec3 p){return flyShade(p)*manShade(p);}
`;
export const probe=/*glsl*/`
uniform vec3 uSH[27];   // three heights, nine numbers each, already mixed from sky, sun and lamps
vec3 sh9(int o,vec3 n){return max(vec3(0.),uSH[o]*.886227+uSH[o+1]*1.023328*n.y+uSH[o+2]*1.023328*n.z+uSH[o+3]*1.023328*n.x+uSH[o+4]*.858086*n.x*n.y+uSH[o+5]*.858086*n.y*n.z+uSH[o+6]*(.743125*n.z*n.z-.247708)+uSH[o+7]*.858086*n.x*n.z+uSH[o+8]*.429043*(n.x*n.x-n.y*n.y));}
#ifdef ROOM
vec3 ambient(vec3 p,vec3 n){float h=p.z; return h<1.5?mix(sh9(0,n),sh9(9,n),clamp((h-1.22)/.28,0.,1.)):mix(sh9(9,n),sh9(18,n),clamp((h-1.5)/.6,0.,1.));}
#else
vec3 ambient(vec3 p,vec3 n){float h=p.z; return h<5.?mix(sh9(0,n),sh9(9,n),clamp((h-1.4)/3.6,0.,1.)):mix(sh9(9,n),sh9(18,n),clamp((h-5.)/5.5,0.,1.));}
#endif
`;
