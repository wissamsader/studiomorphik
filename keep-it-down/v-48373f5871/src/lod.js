// phones only. what is small on the screen is drawn from fewer triangles, and what nobody sees is not drawn at all
import * as T from '../lib/three.module.min.js';
// ------------------------------------------------------------------ him
// three sorts of surface, each with only its own part of the big shader: skin and mouth, things cut out of a strip or a lid (feathers, eyes), and all the rest.
// only the second sort throws pixels away: for the others the chip knows what is hidden before it paints it
const SKIN=[0,1,2,10,14,24],CUT=[3,23],sort=k=>SKIN.includes(k)?0:CUT.includes(k)?1:2;
export const only=(fs,s)=>{const o=fs.replace(/(vK|kR|kin\(\))==(\d+)/g,(m,_,n)=>sort(+n)===s?m:'false').replace(/vK>=16&&vK<=18/g,m=>s===2?m:'false');return s===1?o:o.replace(/discard;/g,';')};
const V=new T.Vector3(),F=new T.Frustum(),X=new T.Matrix4();
export class Light{
  // buf: the lighter index lists (tools/lod). g: his points. they stay as they are
  constructor(man,buf,g,mats){
    const hl=new DataView(buf).getUint32(0,true),L=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl))),D=new Uint16Array(buf,4+hl),{J,ix,K,S,P,b,w}=man,nl=this.nl=L.err.length+1; this.err=[0,...L.err]; this.man=man; const B=J.bones,H=J.H;
    // which piece a bone belongs to: hands with all fingers, lower arms, the head with jaw and lids
    const re=i=>{if(i===B.head||i===B.jaw||i>=B.eyeL&&i<=B.glasses)return B.head;for(const o of [0,19]){if(i>=B.ha+o&&i<B.ha+15+o+1&&i<B.ha+19+o)return B.ha+o;if(i===B.fa+o||i===B.tw+o)return B.fa+o}return i};
    const C=new Map(),tri=[];let at=0,vm=J.nv; const put=(p,k,list,lv,mi,a0)=>{for(let j=0;j<list.length;j+=3){const x=list[j]+a0,y=list[j+(mi?2:1)]+a0,z=list[j+(mi?1:2)]+a0,s=sort(K[z]);let m=0;for(let a=1;a<4;a++)if(w[z*4+a]>w[z*4+m])m=a;const bo=p.m?0:re(b[z*4+m]);let oc=0;if(bo===B.head&&!p.m){oc=(P[z*3]>H[0]?1:0)|(P[z*3+1]>H[1]-.03?2:0)|(P[z*3+2]>H[2]+.055?4:0)}
        const key=(p.m?1e6+k:bo*64+oc*8)*4+s+(S[z]*1e9)+(p.hd?5e8:0);let c=C.get(key);if(!c)C.set(key,c={s,bo,free:!!p.m,lump:p.m?'m':S[z]===1?'r':S[z]===2?'l':p.hd?'h':'b',t:Array.from({length:nl},()=>[]),n:0});c.t[lv].push(x,y,z)}};
    J.parts.forEach((p,k)=>{const [v0,n]=p.v,[s0,m]=p.i;let hi=-9,lo=9;for(let i=v0;i<v0+n;i+=3){hi=Math.max(hi,P[i*3+2]);lo=Math.min(lo,P[i*3+2])}const q={m:p.m,hd:p.s===0&&!p.m&&(hi+lo)/2>H[2]-.10},ls=[ix.subarray(s0,s0+m)];for(const c of L.n[k]){ls.push(D.subarray(at,at+c));at+=c}
      ls.forEach((l,lv)=>put(q,k,l,lv,0,lv?v0:0));if(p.s===1){ls.forEach((l,lv)=>put(q,k,l,lv,1,lv?vm:vm-v0));vm+=n}});
    const A=this.C=[...C.values()].sort((a,b)=>a.s-b.s||(a.lump<b.lump?-1:a.lump>b.lump?1:a.bo-b.bo)); let N=0;for(const c of A)for(const t of c.t)N+=t.length; const I=new Uint32Array(N);let o=0; this.lv=[]; for(let l=0;l<nl;l++){const a=o;for(const c of A){(c.at||=[])[l]=o;(c.ct||=[])[l]=c.t[l].length;I.set(c.t[l],o);o+=c.t[l].length}this.lv.push([a,o-a])}
    for(const c of A){let x0=[9,9,9],x1=[-9,-9,-9];for(const i of c.t[0])for(let a=0;a<3;a++){x0[a]=Math.min(x0[a],P[i*3+a]);x1[a]=Math.max(x1[a],P[i*3+a])}c.c=x0.map((v,a)=>(v+x1[a])/2);let r=0;for(const i of c.t[0])r=Math.max(r,Math.hypot(P[i*3]-c.c[0],P[i*3+1]-c.c[1],P[i*3+2]-c.c[2]));c.r=r*1.05+.05;c.h=x0.map((v,a)=>(x1[a]-v)/2+.01);c.t=null}
    const ia=new T.BufferAttribute(I,1),mk=()=>{const q=new T.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(ia);return q};
    this.g=mk();this.pool=A.map(c=>({start:0,count:0,materialIndex:c.s,d:0}));this.sg=mk();this.sg.setDrawRange(...this.lv[Math.min(2,nl-1)]); man.mesh.geometry=this.g;man.mesh.material=mats;man.shMesh.geometry=this.sg;this.L={};this.tol=1.1}
  // his hair: every hair stays, but from further away it bends in two places instead of four. in the shadow half of them are enough
  locks(hg){const m=this.man,mk=(sg,n)=>{const g=new T.InstancedBufferGeometry(),q=[],hi=[];for(let i=0;i<=sg;i++){q.push(-1,i/sg,1,i/sg);if(i<sg){const k=i*2;hi.push(k,k+1,k+3,k,k+3,k+2)}}for(const k in hg.attributes)if(k!=='position')g.setAttribute(k,hg.attributes[k]);g.setAttribute('position',new T.BufferAttribute(new Float32Array(q),2));g.setIndex(hi);g.instanceCount=n;g.boundingSphere=hg.boundingSphere;return g},n=hg.instanceCount;this.hg=[hg,mk(2,n)];m.shHair.geometry=mk(2,Math.floor(n*.5))}
  // the bees: the ones near me in full, the others with fewer legs to count. who is out of the picture or behind his head stays out
  swarm(bee,m,sh,ia,n,wh){const buf=bee.lod,hl=new DataView(buf).getUint32(0,true),L=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl))),D=new Uint16Array(buf,4+hl),g0=m.geometry,B=this.bz={n,ia,U:this.man.U,err:[0,...L.err],g:[],q:[],R:[]};
    const ls=[g0.index];let at=0;for(const c of L.n[0]){const l=[];for(let i=at;i<at+c;i+=3)if(wh[D[i]*16+6]<6)l.push(D[i],D[i+1],D[i+2]);at+=c;ls.push(new T.BufferAttribute(new Uint16Array(l),1))}
    const mk=(ix,own)=>{const g=new T.InstancedBufferGeometry();for(const k of ['position','aN','aM','aU','aS'])g.setAttribute(k,g0.attributes[k]);g.setIndex(ix);const u=new Uint8Array(ia.length);u.set(ia);const s=new T.InstancedInterleavedBuffer(new Int16Array(u.buffer),8),b=new T.InstancedInterleavedBuffer(u,16),c=new T.InstancedInterleavedBuffer(new Int8Array(u.buffer),16);for(const x of [s,b,c])x.setUsage(T.DynamicDrawUsage);g.setAttribute('iP',new T.InterleavedBufferAttribute(s,3,0,true));g.setAttribute('iB',new T.InterleavedBufferAttribute(b,2,6,true));g.setAttribute('iQ',new T.InterleavedBufferAttribute(c,4,8,true));g.setAttribute('iS',new T.InterleavedBufferAttribute(b,2,12,true));g.instanceCount=n;g.boundingSphere=g0.boundingSphere;if(own)B.g.push({g,u,v:new Uint32Array(u.buffer),a:[s,b,c],k:0});return g};
    sh.geometry=mk(ls[3]);ls.forEach((ix,i)=>{const g=mk(ix,1);if(!i)m.geometry=g;else{const k=new T.Mesh(g,m.material);k.frustumCulled=false;k.renderOrder=m.renderOrder;m.add(k)}});
    const sc=(this.man.J.scale||1.6)/32767,i16=new Int16Array(ia.buffer),i8=new Int8Array(ia.buffer);B.src=new Uint32Array(ia.buffer);for(let i=0;i<n;i++){const x=i8[i*16+8]/127,y=i8[i*16+9]/127,z=i8[i*16+10]/127,w=i8[i*16+11]/127,l=x*x+y*y+z*z+w*w||1;B.R.push([i16[i*8]*sc,i16[i*8+1]*sc,i16[i*8+2]*sc,2*(x*z+w*y)/l,2*(y*z-w*x)/l,1-2*(x*x+y*y)/l,ia[i*16+6]*12])}}
  bees(cam,px){const B=this.bz,u=this.man.uB,e=cam.position,mad=B.U.uMad.value,r=.016+.12*mad,P=F.planes;for(const g of B.g)g.k=0;
    for(let i=0;i<B.n;i++){const [x,y,z,a,b,c,o]=B.R[i],X_=u[o]*x+u[o+1]*y+u[o+2]*z+u[o+3],Y=u[o+4]*x+u[o+5]*y+u[o+6]*z+u[o+7],Z=u[o+8]*x+u[o+9]*y+u[o+10]*z+u[o+11];let out=0;for(let k=0;k<5;k++){const p=P[k===4?5:k],n=p.normal;if(n.x*X_+n.y*Y+n.z*Z+p.constant<-r){out=1;break}}if(out)continue;
      const dx=e.x-X_,dy=e.y-Y,dz=e.z-Z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(mad<.01&&(u[o]*a+u[o+1]*b+u[o+2]*c)*dx+(u[o+4]*a+u[o+5]*b+u[o+6]*c)*dy+(u[o+8]*a+u[o+9]*b+u[o+10]*c)*dz<-.55*d)continue;
      let l=0;while(l<3&&B.err[l+1]<=Math.max(0,d-r)*px*1.2)l++;const g=B.g[l],s=B.src,t=g.v,q=g.k++*4;t[q]=s[i*4];t[q+1]=s[i*4+1];t[q+2]=s[i*4+2];t[q+3]=s[i*4+3]}
    for(const g of B.g){g.g.instanceCount=g.k;if(g.k)for(const a of g.a){a.clearUpdateRanges();a.addUpdateRange(0,g.k*a.stride);a.needsUpdate=true}}}
  // before every picture: what is in view, and how fine does it have to be there. H: how many pixels high
  see(cam,H){X.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);F.setFromProjectionMatrix(X);const u=this.man.uB,e=cam.position,near={},px=2*Math.tan(cam.fov*Math.PI/360)/H*this.tol,G=this.g.groups;G.length=0;
    for(const c of this.C){c.on=1;c.d=0;if(c.free){near.m=0;continue}const o=c.bo*12,[x,y,z]=c.c;V.set(u[o]*x+u[o+1]*y+u[o+2]*z+u[o+3],u[o+4]*x+u[o+5]*y+u[o+6]*z+u[o+7],u[o+8]*x+u[o+9]*y+u[o+10]*z+u[o+11]);{const a=e.x-V.x,b=e.y-V.y,d=e.z-V.z,q=i=>Math.max(0,Math.abs(u[o+i]*a+u[o+4+i]*b+u[o+8+i]*d)-c.h[i]);c.d=Math.hypot(q(0),q(1),q(2))}for(const p of F.planes)if(p.distanceToPoint(V)<-c.r){c.on=0;break}if(c.on)near[c.lump]=Math.min(near[c.lump]??9,Math.max(0,c.d))}
    if(this.all)for(const c of this.C)c.on=1;
    // cloth over the whole bed: as fine as the nearest piece of him
    if('m' in near){let d=9;for(const c of this.C)if(!c.free)d=Math.min(d,Math.max(0,c.d));near.m=d}
    for(const k in near){let l=0;const was=this.L[k]??0;while(l<this.nl-1&&this.err[l+1]<=near[k]*px*(l+1>was?.88:1))l++;this.L[k]=this.fix??l}
    if(this.bz)this.bees(cam,px);
    if(this.hg)this.man.hair.geometry=this.hg[(near.h??0)>.35?1:0];
    let n=0;for(const c of this.C){if(!c.on)continue;const l=this.L[c.lump]??0,g=this.pool[n];if(!c.ct[l])continue;g.start=c.at[l];g.count=c.ct[l];g.materialIndex=c.s;g.d=c.d;G.push(g);n++}G.sort((a,b)=>a.d-b.d)}
}
// ------------------------------------------------------------------ the books
// a book on the shelf shows its back, its covers and its upper edge, and only the shelves in view are drawn. whoever flies or lies on the floor gets all its pages
// the hall: ten times the same five metres. what lies out of the picture is left out, what is far off has fewer corners
export class Bays{
  constructor(list,buf){const hl=new DataView(buf).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl))),D=new Uint16Array(buf,4+hl);this.err=[0,...J.err];let at=0;const G={};
    for(const s in J.n){G[s]=J.n[s].map(n=>{const i=new T.BufferAttribute(D.slice(at,at+n),1);at+=n;return i})}
    const done=new Map();this.L=list.map(([m,s])=>{let g=done.get(m.geometry);if(!g){const g0=m.geometry;g=[g0,...G[s].map(ix=>{const k=new T.BufferGeometry();for(const a in g0.attributes)k.setAttribute(a,g0.attributes[a]);k.setIndex(ix);k.boundingSphere=g0.boundingSphere;k.boundingBox=g0.boundingBox;return k})];done.set(g0,g)}m.updateMatrixWorld(true);return {m,g,b:g[0].boundingBox.clone().applyMatrix4(m.matrixWorld)}})}
  see(cam,H,tol=1.1){X.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);F.setFromProjectionMatrix(X);const px=2/(H*cam.projectionMatrix.elements[5]),e=V.setFromMatrixPosition(cam.matrixWorld);for(const q of this.L){q.m.visible=F.intersectsBox(q.b);const d=q.b.distanceToPoint(e);let l=0;while(l<this.err.length-1&&this.err[l+1]<=d*px*tol)l++;q.m.geometry=q.g[this.fix??l]}}}
export class Shelves{
  constructor(b,mk,src){this.b=b;const {list}=b,g0=src.index.array,q=src.attributes.aQ,nz=src.attributes.aN,sh=[];for(let i=0;i<g0.length;i+=3){const p=q.getX(g0[i]);if(p===0||p===1||p===2&&nz.getZ(g0[i])>.5)sh.push(g0[i],g0[i+1],g0[i+2])}
    const ix=new T.BufferAttribute(new Uint16Array(sh),1),M=new Map();list.forEach((o,i)=>{const k=(o.f<2?Math.floor(o.y/5)+'|'+(o.x>0):'e'+o.f+(o.x>0))+'|'+(o.up?1:0);let c=M.get(k);if(!c)M.set(k,c={ids:[]});c.ids.push(i)});
    this.on=new T.Group();this.mi=new T.Group();const m1=mk({STILL:1,NOCLIP:1},0),m2=mk({STILL:1,NOCLIP:1},1),im=new T.BufferAttribute(new Uint16Array(sh.filter((_,j)=>q.getX(sh[j-j%3])===0)),1);this.cells=[...M.values()];
    for(const c of this.cells){const n=c.ids.length,g=c.g=new T.InstancedBufferGeometry();for(const k of ['position','aN','aQ'])g.setAttribute(k,src.attributes[k]);g.setIndex(ix);c.a=['iA','iB','iG'].map((k,j)=>{const w=j<2?4:2,t=new T.InstancedBufferAttribute(new Float32Array(n*w),w);t.setUsage(T.DynamicDrawUsage);g.setAttribute(k,t);return t});const bx=new T.Box3();for(const i of c.ids){const o=list[i];bx.expandByPoint(V.set(o.x,o.y,o.z+o.h/2))}g.boundingSphere=bx.getBoundingSphere(new T.Sphere());g.boundingSphere.radius+=.55;
      const g2=c.g2=new T.InstancedBufferGeometry();for(const k in g.attributes)g2.setAttribute(k,g.attributes[k]);g2.setIndex(im);g2.boundingSphere=g.boundingSphere;this.on.add(new T.Mesh(g,m1));this.mi.add(new T.Mesh(g2,m2))}
    const N=list.length,g=this.g=new T.InstancedBufferGeometry();for(const k of ['position','aN','aQ'])g.setAttribute(k,src.attributes[k]);g.setIndex(src.index);this.S=['A','Bb','C','D','E','F','Gg'].map((k,j)=>{const w=j<6?4:2,t=new T.InstancedBufferAttribute(new Float32Array(N*w),w);t.setUsage(T.DynamicDrawUsage);g.setAttribute('i'+'ABCDEFG'[j],t);return [b[k],t,w]});g.instanceCount=0;
    this.mv=[mk({NOCLIP:1},0),mk({},1),null].map((m,j)=>{const k=new T.Mesh(g,m||b.shMat);k.frustumCulled=false;return k});this.on.add(this.mv[0]);this.mi.add(this.mv[1]);this.was=null;this.sync(1)}
  // who stands, who has left. only looked at when something changed
  sync(all){const b=this.b,v=b.dyn[0].version;if(!all&&v===this.v)return;this.v=v;const C=b.C,n=b.n,w=this.was,now=new Uint8Array(n);let k=0,ch=all||!w;for(let i=0;i<n;i++)if(C[i*4+2]>0){now[i]=1;for(const [from,t,m] of this.S)for(let a=0;a<m;a++)t.array[k*m+a]=from[i*m+a];k++}
    if(k)for(const [,t,m] of this.S){t.clearUpdateRanges();t.addUpdateRange(0,k*m);t.needsUpdate=true}this.g.instanceCount=k;for(const m of this.mv)m.visible=k>0;
    for(const c of this.cells){let d=ch;if(!d)for(const i of c.ids)if(w[i]!==now[i]){d=1;break}if(!d)continue;let j=0;for(const i of c.ids){if(now[i])continue;c.a[0].array.set(b.A.subarray(i*4,i*4+4),j*4);c.a[1].array.set(b.Bb.subarray(i*4,i*4+4),j*4);c.a[2].array.set(b.Gg.subarray(i*2,i*2+2),j*2);j++}c.g.instanceCount=c.g2.instanceCount=j;for(const t of c.a)t.needsUpdate=true}this.was=now}
}
