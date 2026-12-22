// Scene, assets and camera. Every baked thing is unlit: its light is already painted in its texture.
import * as T from 'three';
export const TABLE=.80;                       // table top height
const V='?v=1', A='assets/';
const texL=new T.TextureLoader();
export const tex=(n,o={})=>new Promise((ok,no)=>texL.load(A+n+V,t=>{ t.flipY=!!o.flip; t.colorSpace=o.data?T.NoColorSpace:T.SRGBColorSpace; t.anisotropy=o.an||4; if(o.rep){t.wrapS=t.wrapT=T.RepeatWrapping;} ok(t); },undefined,no));
export async function bin(n){
  const r=await fetch(A+n+'.bin'+V); if(!r.ok) throw new Error(n+' '+r.status); const b=await r.arrayBuffer(), hl=new DataView(b).getUint32(0,true), H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl))), out={};
  const vb=new T.InterleavedBuffer(new Uint16Array(b,4+hl,H.vb/2),6), i0=4+hl+H.vb;
  for(const o of H.objs){
    const g=new T.BufferGeometry(), sl=new T.InterleavedBuffer(new Uint16Array(b,4+hl+o.v[0]*12,o.v[1]*6),6);
    g.setAttribute('position',new T.InterleavedBufferAttribute(sl,3,0,true)); g.setAttribute('uv',new T.InterleavedBufferAttribute(sl,2,4,true));
    g.setIndex(new T.BufferAttribute(o.i[2]?new Uint32Array(b.slice(i0+o.i[0],i0+o.i[0]+o.i[1]*4)):new Uint16Array(b,i0+o.i[0],o.i[1]),1)); g.boundingSphere=new T.Sphere(new T.Vector3(.5,.5,.5),.87); out[o.n]={g,o};
  } return out;
}
export function thing(e,mat,order){ // group at the pivot, mesh inside carries the packing scale
  const G=new T.Group(), m=new T.Mesh(e.g,mat); m.scale.set(...e.o.sz); m.position.set(...e.o.lo); if(order) m.renderOrder=order; G.add(m); G.position.set(...e.o.p); G.home=G.position.clone(); G.mesh=m; return G;
}
export const flat=(map,o={})=>new T.MeshBasicMaterial({map,...o});
export class World{
  constructor(canvas){
    this.r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false}); this.r.outputColorSpace=T.SRGBColorSpace; this.r.toneMapping=T.NoToneMapping; this.r.setClearColor(0xbfe0f2);
    this.s=new T.Scene(); this.cam=new T.PerspectiveCamera(44,1,.06,220); this.q=Math.min(window.devicePixelRatio||1,1.75); this.look=new T.Vector3(0,1.1,-.75); this.pos=new T.Vector3(0,1.62,1.42); this.sway=new T.Vector2(); this.shakeT=0; this.shakeA=0; this.pad={r:0,b:0}; this.view={d:0,h:0};
  }
  async load(progress){
    let n=0; const N=14, st=p=>p.then(v=>{progress(++n/N);return v;});
    const [room,table,floor,chars,props,out,tr,tc,tp,to,tl,fl,cl,ti]=await Promise.all([bin('room'),bin('table'),bin('floor'),bin('chars'),bin('props'),bin('out'),tex('room.webp'),tex('chars.webp'),tex('props.webp'),tex('out.webp'),tex('table_light.webp'),tex('floor_light.webp'),tex('cloth.webp',{rep:1,an:8}),tex('tiles.webp',{rep:1,an:8})].map(st));
    this.B={room,chars,props,out}; this.M={room:flat(tr,{side:T.DoubleSide}),chars:flat(tc,{side:T.DoubleSide}),props:flat(tp,{side:T.DoubleSide}),out:flat(to,{side:T.DoubleSide})};
    const s=this.s; this.room=thing(room.room,this.M.room); s.add(this.room,thing(room.sides,this.M.room));
    this.wall=Object.keys(room).filter(k=>k.startsWith('wall_')).map(k=>{const w=thing(room[k],this.M.room); w.k=k; s.add(w); return w;});
    s.add(this.table=thing(table.table,tiled(cl,tl,1.15,1.62))); s.add(this.floor=thing(floor.floor,tiled(ti,fl,1.25,1.62)));
    this.village=thing(out.village,this.M.out); s.add(this.village,this.ground=thing(out.ground,this.M.out)); this.sky(); return this;
  }
  sky(){
    const g=new T.SphereGeometry(180,24,14), m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 d; float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){ vec3 D=normalize(d); float y=max(D.y,0.); vec3 c=mix(vec3(.98,.90,.78),vec3(.62,.82,.93),smoothstep(0.,.16,y)); c=mix(c,vec3(.30,.60,.86),smoothstep(.10,.62,y)); vec2 p=D.xz/(D.y+.16)*1.5; float f=n(p*1.6)*.55+n(p*3.7)*.3+n(p*8.)*.15; c=mix(c,vec3(1.,.985,.95),smoothstep(.52,.74,f)*smoothstep(.02,.14,y)*.85); if(D.y<0.) c=vec3(.93,.84,.66); gl_FragColor=vec4(c,1.); }`});
    const k=new T.Mesh(g,m); k.renderOrder=-10; k.frustumCulled=false; this.s.add(k); this.skyM=k;
  }
  size(w,h,panel){ // panel = {r,b}: pixels covered by the shop on the right or at the bottom
    this.w=w; this.h=h; this.pad=panel; this.r.setPixelRatio(this.q); this.r.setSize(w,h,false); this.fit();
  }
  shot(name,k=1){ this.goal=name; this.ease=k; }
  fit(){ this.fw=Math.max(120,this.w-this.pad.r); this.fh=Math.max(120,this.h-this.pad.b-(this.pad.t||0)); this.asp=this.fw/this.fh; }
  shake(a){ this.shakeA=Math.max(this.shakeA,a); }
  frame(dt,want){ // want = {pos,look,half}: half = metres that must fit left and right of centre at the look point
    // half: metres left and right that must fit at the look point. top/bot: world points pinned at a height of the free picture (-1 bottom, 1 top)
    const a=this.asp, k=1-Math.exp(-dt*(want.speed||2.6)), P=want.pos.clone(), mx=T.MathUtils.degToRad(want.max||60)/2, down=v=>Math.atan2(P.y-v[1],P.z-v[2]); let vf=0, tilt=0;
    for(let q=0;q<14;q++){ const d1=down(want.bot),d2=down(want.top),f=v=>Math.atan(-want.bot[3]*Math.tan(v))+Math.atan(want.top[3]*Math.tan(v))-(d1-d2); let lo=.05,hi=1.3; for(let i=0;i<22;i++){ const m=(lo+hi)/2; f(m)<0?lo=m:hi=m; } const hz=Math.atan(want.half/Math.hypot(P.y-want.look.y,P.z-want.look.z)); vf=Math.max(hi,Math.atan(Math.tan(hz)/a),T.MathUtils.degToRad(want.fov||30)/2); tilt=down(want.bot)-Math.atan(-want.bot[3]*Math.tan(vf)); if(vf<=mx) break; P.sub(want.look).multiplyScalar(1.05).add(want.look); }
    const L=new T.Vector3(0,P.y-Math.tan(tilt)*(P.z-want.look.z),want.look.z);
    if(!this.init){ this.pos.copy(P); this.look.copy(L); this.f=vf; this.init=1; } this.pos.lerp(P,k); this.look.lerp(L,k); this.f+=(vf-this.f)*k;
    // the panel covers part of the canvas: widen the view so the free part shows the framed picture
    const c=this.cam, W=this.w, H=this.h, full=2*Math.atan(Math.tan(this.f)*H/this.fh); c.fov=T.MathUtils.radToDeg(full); c.aspect=W/H; c.setViewOffset(W,H,this.pad.r/2,(this.pad.b-(this.pad.t||0))/2,W,H);
    this.shakeA*=Math.exp(-dt*3.2); this.shakeT+=dt*34; const s=this.shakeA; c.position.copy(this.pos); c.position.x+=this.sway.x*.07+Math.sin(this.shakeT*1.3)*s; c.position.y+=-this.sway.y*.035+Math.cos(this.shakeT*1.7)*s; c.lookAt(this.look.x+this.sway.x*.02,this.look.y,this.look.z); c.updateMatrixWorld();
  }
  project(v,o){ const p=(this._p||(this._p=new T.Vector3())).copy(v).project(this.cam); o.x=(p.x*.5+.5)*this.w; o.y=(-p.y*.5+.5)*this.h; o.z=p.z; return o; }
  draw(){ this.r.render(this.s,this.cam); }
}
function tiled(pat,light,scale,gain){ // crisp repeating pattern times a small baked light map
  return new T.ShaderMaterial({uniforms:{pat:{value:pat},li:{value:light},k:{value:scale},g:{value:gain}},vertexShader:'varying vec2 u,w; uniform float k; void main(){u=uv; vec4 p=modelMatrix*vec4(position,1.); w=p.xz*k+vec2(0.,p.y*k); gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:'uniform sampler2D pat,li; uniform float g; varying vec2 u,w; void main(){ vec3 c=texture2D(pat,w).rgb*texture2D(li,u).rgb*g; c=min(c,mix(c,vec3(1.),0.)); gl_FragColor=vec4(c/(1.+max(max(c.r,max(c.g,c.b))-.92,0.)*.9),1.); \n#include <colorspace_fragment>\n }',side:T.DoubleSide});
}
