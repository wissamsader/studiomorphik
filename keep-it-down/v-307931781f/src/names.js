// where she sits, in plain words. x is his left
import {AT} from './world.js';
const PIN=['His forehead','His left eyebrow','His right eyebrow','His nose','His left cheek','His right cheek','His left temple','His right temple','His left jaw','His right jaw','His left ear','His right ear','His chin','The left side of his neck','The right side of his neck','His throat','The back of his neck','The back of his neck','The back of his neck'];
const CLOTH={4:'His shirt',5:'His vest',6:'His bow tie',7:'His trousers',11:'His shoe',16:'His pyjamas',17:'His blanket',18:'His sheet',37:'His sheet',19:'His blanket',20:'His jacket',32:'His jacket',22:'His boot',23:'His hen',26:'His jumper',29:'His glasses',30:'His hen',33:'His lawn',36:'His bees',40:'His hair'};
const cap=s=>s?s[0].toUpperCase()+s.slice(1):'';
export function where(g,r){if(!r)return '';const bed=g.P.id==='bed';
  if(r.fix){const b=r.b;if(b&&(b.say||b.n))return b.say&&!/^an? /.test(b.say)?cap(b.say):({lamp:'His lamp',radio:'His radio',pot:'His pencils',cup:'His cup',saucer:'His cup',glass:'His glass',portrait:'His picture',slip1:'His slipper',slip2:'His slipper',blue:'His book',red:'His book',tan:'His book',novel:'His book',sign:'His sign'})[b.n]||'';
    const x=r.p[0]-AT[0],y=r.p[1]-AT[1],z=r.p[2]-AT[2];return bed?'':Math.abs(x)<1.4&&y>-1.25&&y<-.1&&z>.70&&z<.86?'His desk':''}
  if(r.kind>1&&CLOTH[r.kind])return CLOTH[r.kind];
  const o=g.m.rest(r),s=r.space;if(s){const x=o[0]-10*s,w=s===1?'right':'left';return x>-.035?`His ${w} hand`:x>-.13?`His ${w} wrist`:`His ${w} arm`}
  if(bed&&o[1]<-.7)return o[0]>0?'His left foot':'His right foot';
  let b=.055,n=null;for(const v of g.pins){if(v.far===undefined||!PIN[v.i])continue;const q=v.o;if(q[0]>4)continue;const d=Math.hypot(q[0]-o[0],q[1]-o[1],q[2]-o[2]);if(d<b){b=d;n=v}}
  if(n)return PIN[n.i];const H=g.m.J.H;return o[2]>H[2]+.10?'The top of his head':o[2]>H[2]-.10?'His face':r.kind<=1?'His neck':''}
