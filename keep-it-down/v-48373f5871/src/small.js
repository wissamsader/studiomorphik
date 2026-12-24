// the 3D files come small (tools/small.py): columns side by side, only the differences, gzip. here they are put back together
const own=s=>{ // gzip by hand, for browsers that cannot do it themselves
  const n=s.length,o=new Uint8Array(s[n-4]|s[n-3]<<8|s[n-2]<<16|s[n-1]<<24); let p=10,q=0,b=0,k=0;
  const bits=c=>{while(k<c){b|=s[p++]<<k;k+=8}const v=b&((1<<c)-1);b>>>=c;k-=c;return v};
  const tree=L=>{const c=new Uint16Array(16),a=new Uint16Array(17),y=[];for(const l of L)c[l]++;c[0]=0;for(let i=1;i<16;i++)a[i+1]=a[i]+c[i];L.forEach((l,i)=>{if(l)y[a[l]++]=i});return {c,y}};
  const sym=({c,y})=>{let v=0,f=0,i=0;for(let l=1;l<16;l++){v|=bits(1);const m=c[l];if(v-m<f)return y[i+v-f];i+=m;f=(f+m)<<1;v<<=1}throw new Error('gzip')};
  const LB=[],LX=[],DB=[],DX=[];for(let i=0,v=3;i<28;i++){LX[i]=i<8?0:(i>>2)-1;LB[i]=v;v+=1<<LX[i]}LB[28]=258;LX[28]=0;for(let i=0,v=1;i<30;i++){DX[i]=i<4?0:(i>>1)-1;DB[i]=v;v+=1<<DX[i]}
  const FL=tree(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8)),FD=tree(Array(30).fill(5));
  for(let last=0;!last;){last=bits(1);const t=bits(2);
    if(!t){b=k=0;const l=s[p]|s[p+1]<<8;p+=4;o.set(s.subarray(p,p+l),q);q+=l;p+=l;continue}
    let A=FL,D=FD;if(t===2){const h=bits(5)+257,d=bits(5)+1,c=bits(4)+4,l=Array(19).fill(0),O=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];for(let i=0;i<c;i++)l[O[i]]=bits(3);const C=tree(l),r=[];while(r.length<h+d){const v=sym(C);if(v<16)r.push(v);else{const w=v===16?r[r.length-1]:0;for(let j=v===16?3+bits(2):v===17?3+bits(3):11+bits(7);j--;)r.push(w)}}A=tree(r.slice(0,h));D=tree(r.slice(h))}
    for(;;){const v=sym(A);if(v<256)o[q++]=v;else if(v===256)break;else{let l=LB[v-257]+bits(LX[v-257]);const e=sym(D),d=DB[e]+bits(DX[e]);for(;l--;q++)o[q]=o[q-d]}}}
  return o};
const gun=async s=>{if(typeof DecompressionStream==='function')try{return new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}catch(e){}return own(s)};
export async function unpack(buf,mine=false){
  const s=new Uint8Array(buf);if(s[0]!==75||s[1]!==90||s[2]!==48||s[3]!==49)return buf; /* it came as it is */
  const w=new DataView(buf),n=w.getUint32(4,true),S=JSON.parse(new TextDecoder().decode(s.subarray(12,12+n))),z=s.subarray(12+n),x=mine?own(z):await gun(z),O=new Uint8Array(w.getUint32(8,true)); let p=0,q=0;
  for(const [t,N,W,a,m,e] of S){
    if(t==='r'){O.set(x.subarray(p,p+N),q);p+=N;q+=N}
    else if(t==='v'){for(const [c,b,h,d] of a){let v=0;if(b===1)for(let i=0,o=q+c;i<N;i++,o+=W){const y=x[p+i];v=d?v+(y&1?-(y+1>>1):y>>1):y;O[o]=v}
        else for(let i=0,o=q+c;i<N;i++,o+=W){const y=x[p+i]|x[p+N+i]<<8;v=d?v+(y&1?-(y+1>>1):y>>1):y;const r=v<<h;O[o]=r;O[o+1]=r>>8}p+=N*b}q+=N*W}
    else{const T=N/3;let hi=0,v=0;for(let i=0;i<N;i++){const j=e===3?(i/3|0)+(i%3)*T:i;let y=x[p+j];if(a>1)y|=x[p+N+j]<<8;if(a>2)y|=x[p+2*N+j]<<16;if(m){v=hi-y;if(!y)hi++}else v+=y&1?-(y+1>>1):y>>1;const o=q+i*W;O[o]=v;O[o+1]=v>>8;if(W===4){O[o+2]=v>>16;O[o+3]=v>>>24}}p+=N*a;q+=N*W}}
  if(q!==O.length||p!==x.length)throw new Error('unpack '+q+' '+p);return O.buffer}
export const bin=async u=>unpack(await (await fetch(u)).arrayBuffer());
// a file the game can do without: if it does not come, nothing happens
export const maybe=async u=>{try{const r=await fetch(u);return r.ok?await unpack(await r.arrayBuffer()):null}catch(e){return null}};
