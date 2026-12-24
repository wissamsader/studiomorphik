// everything that is not him: desk, lamp, books, bed, walls. she can sit on all of it
import {add,sub,mul,dot,len,nz,cross,closest} from './man.js';
export class Solid{
  // lim: the space she can fly in [x0,x1,y0,y1,z0,z1]
  constructor(lim,c=.09){this.c=c;this.o=[0,1,2].map(i=>lim[i*2]-.25);this.e=[0,1,2].map(i=>lim[i*2+1]+.25);this.n=[0,1,2].map(i=>Math.ceil((this.e[i]-this.o[i])/c));this.t=[];this.st=0;this.mk=null}
  tri(a,b,c){const o=this.o,e=this.e;for(let i=0;i<3;i++)if(Math.max(a[i],b[i],c[i])<o[i]||Math.min(a[i],b[i],c[i])>e[i])return;this.t.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2])}
  quad(a,b,c,d){this.tri(a,b,c);this.tri(a,c,d)}
  // one of the packed shapes. skip(material) leaves things out
  mesh(J,buf,off,set,at=[0,0,0],skip=null){const d=J.sets[set],v=new Uint16Array(buf.slice(off+d.v[0],off+d.v[0]+d.v[1]*16)),ib=buf.slice(off+d.i[0],off+d.i[0]+d.i[1]*(d.i[2]/8)),ix=d.i[2]===32?new Uint32Array(ib):new Uint16Array(ib),p=i=>[0,1,2].map(a=>d.lo[a]+v[i*8+a]/65535*d.sz[a]+at[a]);for(let i=0;i<ix.length;i+=3){if(skip&&skip(v[ix[i]*8+3]&63,ix[i],ix[i+1],ix[i+2],p))continue;this.tri(p(ix[i]),p(ix[i+1]),p(ix[i+2]))}}
  // sort all triangles into the cells they go through
  done(){const T=this.T=new Float32Array(this.t),N=T.length/9,c=this.c,[nx,ny,nz_]=this.n,o=this.o,cnt=new Uint32Array(nx*ny*nz_+1),L=[],h=c*.5;this.t=null;this.N=new Float32Array(N*3);
    for(let i=0;i<N;i++){const q=i*9,a=[T[q],T[q+1],T[q+2]],b=[T[q+3],T[q+4],T[q+5]],d=[T[q+6],T[q+7],T[q+8]],n=nz(cross(sub(b,a),sub(d,a)));this.N.set(n,i*3);const r=[];for(let k=0;k<3;k++){r.push(Math.max(0,Math.floor((Math.min(a[k],b[k],d[k])-o[k])/c)),Math.min(this.n[k]-1,Math.floor((Math.max(a[k],b[k],d[k])-o[k])/c)))}
      const s=h*(Math.abs(n[0])+Math.abs(n[1])+Math.abs(n[2]))+1e-4;for(let z=r[4];z<=r[5];z++)for(let y=r[2];y<=r[3];y++)for(let x=r[0];x<=r[1];x++){if(Math.abs((o[0]+(x+.5)*c-a[0])*n[0]+(o[1]+(y+.5)*c-a[1])*n[1]+(o[2]+(z+.5)*c-a[2])*n[2])>s)continue;const k=x+nx*(y+ny*z);cnt[k+1]++;L.push(k,i)}}
    for(let i=0;i<cnt.length-1;i++)cnt[i+1]+=cnt[i];const at=cnt.slice(),I=this.I=new Uint32Array(L.length/2);for(let i=0;i<L.length;i+=2)I[at[L[i]]++]=L[i+1];this.S=cnt;this.mk=new Uint32Array(N);return this}
  // the nearest surface within max: how far, where, and which way is out (towards p)
  near(p,max){const T=this.T,c=this.c,o=this.o,n=this.n,S=this.S,I=this.I,m=this.mk,st=++this.st,r=[];for(let k=0;k<3;k++){r.push(Math.max(0,Math.floor((p[k]-max-o[k])/c)),Math.min(n[k]-1,Math.floor((p[k]+max-o[k])/c)))}let b=max,B=null,bi=-1;
    for(let z=r[4];z<=r[5];z++)for(let y=r[2];y<=r[3];y++)for(let x=r[0];x<=r[1];x++){const k=x+n[0]*(y+n[1]*z);for(let j=S[k];j<S[k+1];j++){const i=I[j];if(m[i]===st)continue;m[i]=st;const q=i*9,N=this.N;if(Math.abs((p[0]-T[q])*N[i*3]+(p[1]-T[q+1])*N[i*3+1]+(p[2]-T[q+2])*N[i*3+2])>b)continue;const w=closest(p,[T[q],T[q+1],T[q+2]],[T[q+3],T[q+4],T[q+5]],[T[q+6],T[q+7],T[q+8]]),d=Math.hypot(p[0]-w.p[0],p[1]-w.p[1],p[2]-w.p[2]);if(d<b){b=d;B=w.p;bi=i}}}
    if(!B)return null;const N=[this.N[bi*3],this.N[bi*3+1],this.N[bi*3+2]],d=sub(p,B),s=dot(d,N)<0?-1:1;return {d:b,p:B,n:b>.002?mul(d,1/b):mul(N,s),kind:99,space:9,fix:1,i:bi}}
  // how far until something is in the way
  ray(p,f,max){const T=this.T,c=this.c,o=this.o,n=this.n,S=this.S,I=this.I,m=this.mk,st=++this.st;let best=max;const X=[0,0,0],sg=[0,0,0],tm=[0,0,0],td=[0,0,0];for(let k=0;k<3;k++){X[k]=Math.floor((p[k]-o[k])/c);if(X[k]<0||X[k]>=n[k])return max;const v=f[k];sg[k]=v>0?1:-1;td[k]=Math.abs(v)<1e-9?1e9:c/Math.abs(v);tm[k]=Math.abs(v)<1e-9?1e9:((v>0?(X[k]+1)*c+o[k]-p[k]:p[k]-X[k]*c-o[k])/Math.abs(v))}
    for(let t=0;t<best;){const k=X[0]+n[0]*(X[1]+n[1]*X[2]);for(let j=S[k];j<S[k+1];j++){const i=I[j];if(m[i]===st)continue;m[i]=st;const q=i*9,ax=T[q],ay=T[q+1],az=T[q+2],e1=[T[q+3]-ax,T[q+4]-ay,T[q+5]-az],e2=[T[q+6]-ax,T[q+7]-ay,T[q+8]-az],h=cross(f,e2),a=dot(e1,h);if(Math.abs(a)<1e-12)continue;const w=[p[0]-ax,p[1]-ay,p[2]-az],u=dot(w,h)/a;if(u<0||u>1)continue;const g=cross(w,e1),v=dot(f,g)/a;if(v<0||u+v>1)continue;const d=dot(e2,g)/a;if(d>1e-5&&d<best)best=d}
      const a=tm[0]<tm[1]?(tm[0]<tm[2]?0:2):(tm[1]<tm[2]?1:2);t=tm[a];tm[a]+=td[a];X[a]+=sg[a];if(X[a]<0||X[a]>=n[a])break}return best}
}
