import {bin} from './small.js'; import * as T from '../lib/three.module.min.js';
import {light,probe} from './light.glsl.js';
// id: colour, kind (0 plain 1 wood 2 stone 3 metal), rough, shine, glow. same order as MATS in blender/bake.py
const M=[['wood',.17,.080,.038,1,.35,.05,0],['dark',.03,.015,.01,0,.9,.02,0],['stone',.64,.56,.44,2,.8,.03,0],['gold',.62,.42,.15,3,.38,.75,0],['lamp',1,.62,.28,0,1,0,16],['lead',.05,.05,.055,0,.6,.10,0],['blue',.045,.10,.24,0,.8,.03,0],['face',.80,.74,.60,0,.5,.04,0],['black',.02,.02,.02,0,.35,.05,0],['red',.44,.026,.018,0,.16,.06,0],['cream',.76,.66,.48,0,.22,.05,0],['chrome',.62,.62,.62,3,.10,.9,0],['rubber',.035,.033,.032,0,.6,.04,0],['dial',1,.72,.36,0,1,0,3],['needle',.8,.05,.02,0,.4,.04,0],['brass',.62,.42,.15,3,.26,.85,0],['green',.03,.30,.14,0,.10,.06,.32],['bulb',1,.66,.32,0,1,0,34],['leather',.035,.11,.065,4,.45,.05,0],['paper',.78,.70,.54,0,.9,.02,0],['bookA',.24,.05,.03,4,.5,.04,0],['bookB',.04,.09,.17,4,.5,.04,0],['bookC',.42,.26,.10,4,.5,.04,0],['glass',1,1,1,0,1,0,0]];
export const vs=/*glsl*/`precision highp float; precision highp int;
in vec3 position; in float aM; in vec4 aN; in vec2 aU; uniform mat4 modelMatrix,viewMatrix,projectionMatrix; uniform vec3 uLo,uSz; out vec3 vP,vO; centroid out vec3 vN; centroid out vec2 vL; flat out ivec2 vM;
void main(){vec3 q=uLo+position*uSz; vO=q; vec4 w=modelMatrix*vec4(q,1.); vP=w.xyz; vN=mat3(modelMatrix)*aN.xyz; vL=vec2(aU.x,aU.y); int m=int(aM+.5); vM=ivec2(m&63,m>>6); gl_Position=projectionMatrix*viewMatrix*w;}`;
export const envG=/*glsl*/`uniform sampler2D uEk,uEu,uEl; uniform vec3 uEm;
#ifdef ROOM
// the picture of the room was taken above the bed, at (0, .25, 1.5). from anywhere else the ray first has to find the wall it hits, or the floor is mistaken for the white bed
vec3 rbox(vec3 r,out float k){ vec3 p=clamp(vP,vec3(-1.97,-2.47,.02),vec3(1.97,1.52,2.67)),q=mix(vec3(-2.,-2.5,0.),vec3(2.,1.55,2.7),step(0.,r)); r+=vec3(lessThan(abs(r),vec3(1e-4)))*2e-4; vec3 d=(q-p)/r; vec3 h=p+r*max(min(abs(d.x),min(abs(d.y),abs(d.z))),.02)-vec3(0.,.25,1.5); k=1.;
  if(r.z<0.){ vec3 b=p+r*max(0.,(p.z-.60)/-r.z); vec2 e=abs(b.xy-vec2(0.,.38))-vec2(.66,1.10); k=mix(1.,mix(.10,.60,smoothstep(.10,-.10,max(e.x,e.y))),smoothstep(0.,-.22,r.z)); } return normalize(h); }
#endif
vec3 env(vec3 r,float lod){
#ifdef ROOM
  float bk; r=rbox(normalize(r),bk);
#else
  const float bk=1.;
#endif
  vec2 u=vec2(atan(r.x,r.y)/6.2831853+.5,acos(clamp(r.z,-1.,1.))/3.14159265); u.y=1.-u.y; vec3 a=textureLod(uEk,u,lod).rgb,b=textureLod(uEu,u,lod).rgb,c=textureLod(uEl,u,lod).rgb; return (a*a*uEm.x*uSkyW+b*b*uEm.y*uSunW+c*c*uEm.z*uLampW)*bk;}
// a thin round thing mirrors half the room in one pixel: then the mirror image has to be that soft
float eLod(float rough,float wide){return max(rough*5.5,log2(max(sqrt(wide*8.)*float(textureSize(uEk,0).x)/6.2831853,1.))+.6);}`;
const fs=/*glsl*/`precision highp float; precision highp int; precision highp sampler2D;
in vec3 vP,vO; centroid in vec3 vN; centroid in vec2 vL; flat in ivec2 vM; out vec4 o; uniform sampler2D uK,uU,uL,uGr; uniform vec3 uLm,cameraPosition; uniform vec4 uMa[24],uMb[24]; uniform float uClip,uDirect,uGlow;
${light}${envG}
#ifdef LO
${probe}
#endif
void main(){

#ifndef NOCLIP
  if(uClip>.5&&vP.z<0.)discard;
#endif
  int id=vM.x,ax=vM.y; vec4 A=uMa[id],C=uMb[id]; bool back=gl_FrontFacing==(uClip>.5); /* the floor mirror turns every triangle around */ vec3 N=normalize(vN); if(back)N=-N; vec3 V=normalize(cameraPosition-vP),c=A.rgb; float rough=C.x,f0=C.y,wide;
  // thin and round things: what a pixel cannot show one by one becomes roughness, not sparks
  { vec3 n0=normalize(vN),nx=dFdx(n0),ny=dFdy(n0); wide=min(.5*(dot(nx,nx)+dot(ny,ny)),.40); float q=dot(N,V); if(q<.10)N=normalize(N+V*(.10-q)); }
  if(C.z>0.&&C.w<.5&&id!=16){o=vec4(A.rgb*C.z*(id==4?uLampW:id==17||id==13?vec3(uGlow):vec3(1.)),1.);return;}
  vec3 an=abs(N); vec3 k1=texture(uK,vL).rgb,k2=texture(uU,vL).rgb,k3=texture(uL,vL).rgb; vec3 L=k1*k1*uLm.x*uSkyW+k2*k2*uLm.y*uSunW+k3*k3*uLm.z*uLampW;
#ifdef LO
  L=max(L,ambient(vP,N)*.72); // what was baked black from below is not black once it has been turned over
#endif
  if(A.a>.5&&A.a<1.5){ // wood: the grain follows the board
    float al=ax==0?vO.x:ax==1?vP.y:vO.z; float cr=ax==0?(an.z>an.y?vP.y:vO.z):ax==1?(an.z>an.x?vO.x:vO.z):(an.x>an.y?vP.y:vO.x); float g=texture(uGr,vec2(cr*1.3+float(ax)*.37,al*.23)).r,g2=texture(uGr,vec2(cr*4.1,al*.9)).r; c*=mix(.52,1.62,g)*mix(.80,1.2,g2); rough=mix(.30,.62,g);}
  else if(A.a>1.5&&A.a<2.5){vec2 q=an.x>an.y&&an.x>an.z?vP.yz:an.y>an.z?vP.xz:vP.xy; float g=texture(uGr,q*.21).g; c*=mix(.78,1.12,g);}
  else if(A.a>3.5){vec2 q=an.z>.6?vP.xy:vP.xz; float g=texture(uGr,q*4.).b; c*=mix(.72,1.3,g);}
  { float r2=rough*rough; rough=sqrt(sqrt(r2*r2+wide)); }
  float nl=max(dot(N,S),0.),su=0.; if(uDirect>.5&&nl>0.){su=windowSun(vP,.02+max(0.,9.-vP.z)*.0035,1.); if(su>0.)su*=bookShade(vP+N*.02);}
  vec3 D=uSunCol*nl*su; vec3 r=reflect(-V,N); float oc=clamp(dot(L,vec3(.4))*5.,0.,1.); float fr=f0+(1.-f0)*pow(max(1.-max(dot(N,V),0.),0.),5.)*(1.-rough)*.7; vec3 E=env(r,eLod(rough,wide))*oc*(N.z<-.6&&vP.z<.80?.10:1.); vec3 H=normalize(V+S); float pw=mix(420.,12.,sqrt(rough)); pw/=1.+pw*wide; float sp=pow(max(dot(N,H),0.),pw)*(pw+8.)*.02*nl*su; // nobody polishes a table from below
  vec3 col; if(A.a>2.5&&A.a<3.5)col=c*(L*.20+D*.20)+c*(1.05+.9*(1.-rough))*(E*fr*1.25+uSunCol*sp*.6); else col=c*(L+D)*(1.-fr*.6)+E*fr+uSunCol*sp*f0*2.4;
  if(id==16&&back){ float in_=exp(-pow((vP.z-1.17)/.05,2.)); col=vec3(.74,.72,.64)*(L*.55+D)+vec3(1.,.66,.30)*uGlow*(.20+.55*in_)+E*fr; } // white inside
  else if(id==16){ float up=pow(max(N.z,0.),1.4); col=vec3(.002,.034,.015)*(L*.22+D)*(1.-fr)+E*(fr*2.0+.016)+uSunCol*sp*f0*2.4+vec3(.002,.088,.029)*uGlow*mix(.16,1.,up)*(.30+.70*pow(max(dot(N,V),0.),1.5)); } // green glass with a light inside: bright over the bulb, deep at the rim
  o=vec4(clamp(col,0.,400.),1.);
}`;
export const HALL=[...['hall','floor','front','end','desk','radio'].flatMap(s=>['sky','sun','lamp'].map(l=>s+'_'+l)),'env_sky','env_sun','env_lamp','spines','gold','cover','grain','skin','veins','hand','cloth','pore'];
export async function assets(base,tier,say,file='geo.bin',names=HALL){
  const buf=await bin(base+file); say(.25); const hl=new DataView(buf).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl))),off=4+hl; const tex={}; let done=0;
  await Promise.all(names.map(async n=>{const b=await (await fetch(base+(n==='hand'&&tier&&tier.name==='low'?'hand_s':n)+'.webp')).blob(); const im=await createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'}); const t=new T.Texture(im); t.flipY=false; t.premultiplyAlpha=false; t.colorSpace=T.NoColorSpace; t.generateMipmaps=true; t.minFilter=T.LinearMipmapLinearFilter; t.magFilter=T.LinearFilter; t.anisotropy=n==='spines'||n==='gold'||n==='skin'||n==='hand'||n==='pore'||n.startsWith('face')?8:4; if(n==='grain'||n==='floor'||n==='skin'||n==='veins'||n==='cloth'||n==='pore')t.wrapS=t.wrapT=T.RepeatWrapping; if(n.startsWith('env')||n.startsWith('renv'))t.wrapS=T.RepeatWrapping; t.needsUpdate=true; t.onUpdate=()=>{t.onUpdate=null;im.close()}; tex[n]=t; say(.25+.7*(++done)/names.length)}));
  if(tex.front_sky)tex.frontMax=new T.Vector3(...['sky','sun','lamp'].map(l=>J.light['front_'+l]));
  return {J,buf,off,tex}}
export const geoOf=(J,buf,off,s)=>{const d=J.sets[s],g=new T.BufferGeometry(),vb=buf.slice(off+d.v[0],off+d.v[0]+d.v[1]*16); const u16=new T.InterleavedBuffer(new Uint16Array(vb),8),i8=new T.InterleavedBuffer(new Int8Array(vb),16); g.setAttribute('position',new T.InterleavedBufferAttribute(u16,3,0,true)); g.setAttribute('aM',new T.InterleavedBufferAttribute(u16,1,3,false)); g.setAttribute('aN',new T.InterleavedBufferAttribute(i8,4,8,true)); g.setAttribute('aU',new T.InterleavedBufferAttribute(u16,2,6,true)); const ib=buf.slice(off+d.i[0],off+d.i[0]+d.i[1]*(d.i[2]/8)); g.setIndex(new T.BufferAttribute(d.i[2]===32?new Uint32Array(ib):new Uint16Array(ib),1)); const c=new T.Vector3(d.lo[0]+d.sz[0]/2,d.lo[1]+d.sz[1]/2,d.lo[2]+d.sz[2]/2); g.boundingSphere=new T.Sphere(c,Math.hypot(...d.sz)/2); g.boundingBox=new T.Box3(new T.Vector3(...d.lo),new T.Vector3(d.lo[0]+d.sz[0],d.lo[1]+d.sz[1],d.lo[2]+d.sz[2])); return g};
// the same shapes, only for shadows
export const darkOf=o=>{const u=o.material.uniforms,m=new T.Mesh(o.geometry,new T.RawShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,uniforms:{uLo:u.uLo,uSz:u.uSz},vertexShader:'precision highp float; in vec3 position; uniform mat4 modelMatrix,viewMatrix,projectionMatrix; uniform vec3 uLo,uSz; void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(uLo+position*uSz,1.);}',fragmentShader:'precision highp float; out vec4 o; void main(){o=vec4(1.);}'}));m.frustumCulled=false;return m};
import {Bays} from './lod.js';
export class Hall{
  constructor({J,buf,off,tex,lod},shared,{direct=true,nc=0}={}){this.J=J;this.shared=shared; const ma=M.map(m=>new T.Vector4(m[1],m[2],m[3],m[4])),mb=M.map(m=>new T.Vector4(m[5],m[6],m[7],0)); this.common={...shared,uMa:{value:ma},uMb:{value:mb},uGr:{value:tex.grain},uEk:{value:tex.env_sky},uEu:{value:tex.env_sun},uEl:{value:tex.env_lamp},uEm:{value:new T.Vector3(J.light.env_sky,J.light.env_sun,J.light.env_lamp)},uClip:{value:0},uDirect:{value:direct?1:0}};
    const geo=s=>geoOf(J,buf,off,s);
    const mat=(s,lm)=>new T.RawShaderMaterial({glslVersion:T.GLSL3,defines:nc?{NOCLIP:1}:{},vertexShader:vs,fragmentShader:fs,side:T.DoubleSide,uniforms:{...this.common,uLo:{value:new T.Vector3(...J.sets[s].lo)},uSz:{value:new T.Vector3(...J.sets[s].sz)},uK:{value:tex[lm+'_sky']},uU:{value:tex[lm+'_sun']},uL:{value:tex[lm+'_lamp']},uLm:{value:new T.Vector3(...['sky','sun','lamp'].map(l=>J.light[lm+'_'+l]))}}});
    this.hall=new T.Group(); const g=geo('hall'),m=mat('hall','hall'); for(let k=-2;k<=6;k++){const o=new T.Mesh(g,m);o.position.y=k*5;this.hall.add(o)} const e=new T.Mesh(geo('end'),mat('end','end')); this.hall.add(e); const e2=new T.Mesh(e.geometry,e.material);e2.rotation.z=Math.PI;e2.position.y=25;this.hall.add(e2);
    this.desk=new T.Mesh(geo('desk'),mat('desk','desk')); this.radio=new T.Group(); const rm=mat('radio','radio'),cm=mat('cone','radio'); this.body=new T.Mesh(geo('radio'),rm); this.cone=new T.Mesh(geo('cone'),cm); this.radio.add(this.body,this.cone);
    this.pivot=new T.Vector3(-.30,-5.43,.80); this.mats=[m,e.material,this.desk.material,rm,cm]; if(lod)this.bays=new Bays(this.hall.children.map(o=>[o,o===e||o===e2?'end':'hall']),lod)}
  dark(o){return darkOf(o)}
}
