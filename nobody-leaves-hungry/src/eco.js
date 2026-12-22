// Rules and money. No graphics in here, so a bot can play it in node (tools/sim.mjs).
export const GOAL=[120,10000,1e6];
export const TOOLS=[
 {n:'One finger',d:'It is a start.',c:0,pw:1,rx:.045,rz:.05},
 {n:'Your whole hand',d:'All five fingers. At once.',c:14,pw:1.8,rx:.085,rz:.10},
 {n:'Both hands',d:'Who told you that you had two?',c:900,pw:2.8,rx:.165,rz:.11},
 {n:'Rolling pin',d:'That is for dough. Fine.',c:60000,pw:4.4,rx:.27,rz:.11},
 {n:'Paint roller',d:'It is clean. Mostly.',c:2.5e6,pw:7,rx:.27,rz:.17},
 {n:'Steamroller',d:"Borrowed from the road. Don't ask.",c:2.4e7,pw:12,rx:.36,rz:.22}];
export const BOARD=[1,2,3,4,6,8,12,15,18,24,28,36,40,50];
export const POTS=[{n:'Small pot',u:12,b:.15},{n:"Mother's pot",u:26,b:.25},{n:'Wedding pot',u:48,b:.4},{n:'Water tank',u:80,b:.6}];
export const CREW=[
 {id:'rami',n:'Cousin Rami',d:'On his phone since 2014.',c:100,r:.5},
 {id:'maya',n:'Cousin Maya',d:'Almost a doctor. Teta tells everyone.',c:1200,r:1.7},
 {id:'fadi',n:'Uncle Fadi',d:'Has a system. There is no system.',c:14000,r:5},
 {id:'salma',n:'Aunt Salma',d:'Rolls fast. Gossips faster.',c:150000,r:14},
 {id:'jad',n:'Cousin Jad',d:'Thinks this is arm day.',c:1.4e6,r:38},
 {id:'nour',n:'Little Nour',d:'Seven years old. Never stops.',kid:1,c:1.2e7,r:95},
 {id:'george',n:'Cousin George',d:'Visiting from Canada. Two weeks only.',c:4e7,r:230},
 {id:'elias',n:'Uncle Elias',d:'Missing since 1998. He was in the pile.',c:0,r:260,found:1}];
export const UP={
 oil:{n:'Olive oil',d:'On your hands. Leaves roll faster.',c:6,g:1.65,max:45,st:0},
 board:{n:'Bigger board',d:'More leaves in front of you.',c:9,g:3.8,max:BOARD.length-1,st:0},
 lemon:{n:'Lemon',d:'Every leaf pays more.',c:16,g:1.78,max:60,st:0},
 stack:{n:'Double up',d:'Twice the leaves in every roll.',c:2000,g:7.5,max:12,st:1},
 feed:{n:'Feed the family',d:'Cousins roll faster. Then they nap.',c:2400,g:3.0,max:24,st:1},
 pot:{n:'Bigger pot',d:'A full pot pays a better tip.',c:70,g:55,max:POTS.length-1,st:0},
 slip:{n:'Heavier slipper',d:'They remember it for longer.',c:2500,g:8,max:6,st:1}};
export const MOODS=[{at:0,x:1,n:'Disappointed'},{at:.22,x:1.5,n:'Suspicious'},{at:.48,x:2,n:'Not terrible'},{at:.76,x:3,n:'Almost proud'},{at:1,x:5,n:'PROUD'}];
export const FINDS=[
 {id:'f_car',at:.983,h:.40,a:1.25,dn:1.4,s:2.0,rot:.5,to:[-4.5,-.10,-6.6,.55,1.55],n:'A 1978 Mercedes',d:'Still starts. Family rolls 50% faster.',crew:1.5},
 {id:'f_boat',at:.93,h:.42,a:1.92,dn:1.6,s:2.2,rot:-.4,to:[4.9,.45,-7.8,-.5,1.4],n:'A boat',d:'We are 900 metres above the sea. Leaves pay 50% more.',val:1.5},
 {id:'f_uncle',at:.80,h:.48,a:1.42,dn:3.2,s:2.4,rot:.1,n:'Uncle Elias',d:'Missing since 1998. He says the shade was nice.',crewId:7},
 {id:'f_house',at:.48,h:.40,a:1.75,dn:5.5,s:1.5,rot:.2,to:[1.3,-2.7,-17.5,.2,1.05],n:"The neighbours' house",d:'So that is where they went. Everything pays double.',val:2}];
// how big the mountain looks: most of the time goes into the first tenth of it, so that part has to be seen shrinking too
export const looks=f=>f<=0?0:Math.max(.004,1-Math.log(1+(1-f)*12)/Math.log(13));
export const fresh=()=>({v:1,money:0,stage:0,left:GOAL[0],rolled:0,hand:0,rolls:0,lv:{tool:0,oil:0,board:0,lemon:0,stack:0,feed:0,pot:0,slip:0},crew:[0,0,0,0,0,0,0,0],finds:[],potU:0,potM:0,pots:0,time:0,throws:0,runs:0,gold:0,cup:'',seen:0,done:0,muted:0,tut:{}});
export class Eco{
  constructor(s,ev){ this.s=Object.assign(fresh(),s||{}); this.s.lv=Object.assign(fresh().lv,this.s.lv); this.s.tut=this.s.tut||{}; { const q=this.s; q.stage=Math.min(2,Math.max(0,q.stage|0)); if(typeof q.left!=='number'||!(q.left>=0)) q.left=GOAL[q.stage]; if(typeof q.money!=='number'||!(q.money>=0)) q.money=0; if(!Array.isArray(q.finds)) q.finds=[]; q.crew=fresh().crew.map((_,i)=>q.crew&&q.crew[i]?1:0); } this.ev=ev||(()=>{}); this.mood=0; this.idle=0; this.proud=0; this.busy=CREW.map(()=>({st:'work',t:0,boost:0})); this.nextSlack=16; this.buff=0; this.hold=false; }
  get tool(){return TOOLS[this.s.lv.tool];} get cells(){return BOARD[this.s.lv.board];} get lemonade(){return 1+this.s.runs*1.5;}
  get power(){return this.tool.pw*Math.pow(1.095,this.s.lv.oil);} get stack(){return Math.pow(2,this.s.lv.stack);} get refill(){return .42*Math.pow(.975,this.s.lv.oil+this.s.lv.tool*3);}
  findMul(k){return this.s.finds.reduce((a,id)=>a*(FINDS.find(f=>f.id===id)[k]||1),1);}
  get value(){return Math.pow(1.17,this.s.lv.lemon)*this.findMul('val')*this.lemonade*(this.buff>0?2:1);}
  get moodI(){ if(this.proud>0) return 4; let i=0; for(let k=0;k<4;k++) if(this.mood>=MOODS[k].at) i=k; return i; } get moodX(){return MOODS[this.moodI].x;}
  crewRate(i,raw){ if(!this.s.crew[i]) return 0; const b=this.busy[i]; if(!raw&&b.st!=='work') return 0; return CREW[i].r*Math.pow(1.19,this.s.lv.feed)*this.findMul('crew')*(1+this.s.runs*.5)*(!raw&&b.boost>0?3+this.s.lv.slip*.6:1); }
  get rate(){let r=0; for(let i=0;i<8;i++) r+=this.crewRate(i,true); return r;}
  cost(id){ if(id==='tool'){const t=TOOLS[this.s.lv.tool+1]; return t?t.c:Infinity;} const c=CREW.findIndex(q=>q.id===id); if(c>=0) return this.s.crew[c]?Infinity:CREW[c].c; const u=UP[id],l=this.s.lv[id]; return l>=u.max?Infinity:Math.ceil(u.c*Math.pow(u.g,l)); }
  open(id){ // is this card in the shop yet
    const s=this.s; if(id==='tool') return s.lv.tool<TOOLS.length-1&&(s.lv.tool<2||s.stage>0)&&(s.lv.tool<4||s.stage>1); const c=CREW.findIndex(q=>q.id===id); if(c>=0) return !s.crew[c]&&!CREW[c].found&&(s.stage>0)&&(c===0||!!s.crew[c-1]);
    const u=UP[id]; if(s.stage<u.st||s.lv[id]>=u.max) return false; if(id==='pot') return s.pots>0; if(id==='lemon') return s.rolls>=8; if(id==='feed') return s.crew[1]>0; if(id==='slip') return s.throws>0; if(id==='board') return s.lv.board<6||s.stage>0; return true; }
  buy(id){ const c=this.cost(id); if(!this.open(id)||this.s.money<c) return false; this.s.money-=c; const k=CREW.findIndex(q=>q.id===id); if(k>=0) this.s.crew[k]=1; else this.s.lv[id]++; this.ev('buy',id); return true; }
  earn(n,x){ // n leaves leave the pile, paid x times the going rate
    const s=this.s; if(this.hold) return 0; n=Math.min(n,Math.max(0,s.left-(s.stage===2?1:0))); if(n<=0) return 0; s.left-=n; s.rolled+=n; const m=n*this.value*x; s.money+=m; s.potM+=m;
    if(s.stage===2) for(const f of FINDS) if(!s.finds.includes(f.id)&&s.left<=f.at*GOAL[2]){ s.finds.push(f.id); if(f.crewId!==undefined) s.crew[f.crewId]=1; this.ev('find',f); }
    if(s.stage<2&&s.left<=.0001){ s.left=0; this.hold=true; this.ev('clear',s.stage); } else if(s.stage===2&&s.left<=1.0001&&!s.last){ s.left=1; s.last=1; this.hold=true; this.ev('last'); } return m; }
  next(){ const s=this.s; s.stage++; s.left=GOAL[s.stage]; this.hold=false; this.ev('stage',s.stage); }
  roll(gold){ const s=this.s; s.rolls++; this.idle=0; const pf=Math.random()<Math.min(.34,.06+s.rolls*.0022); const x=this.moodX*(gold?25:1)*(pf?2:1); const b=s.left, m=this.earn(this.stack,x); s.hand+=Math.max(0,b-s.left); if(gold){ s.gold++; this.mood=Math.min(1,this.mood+.10*Math.min(1,3/this.cells)); } if(pf) this.mood=Math.min(1,this.mood+.02*Math.min(1,2/this.cells)); return {m,pf}; }
  put(u=1){ const s=this.s; s.potU+=u; if(s.potU>=POTS[s.lv.pot].u){ const t=s.potM*POTS[s.lv.pot].b; s.money+=t; s.potU=0; s.potM=0; s.pots++; this.ev('pot',t); return true; } return false; }
  tick(dt){ const s=this.s; if(this.hold) return; s.time+=dt; this.idle+=dt; if(this.buff>0) this.buff-=dt;
    if(this.proud>0){ this.proud-=dt; if(this.proud<=0){ this.mood=.30; this.ev('mood',1); } } else { const a=this.moodI; if(this.idle<.9) this.mood=Math.min(1,this.mood+dt*.022); else if(this.idle>2.2) this.mood=Math.max(0,this.mood-dt*.075); if(this.mood>=1){ this.proud=12; this.ev('proud'); } else if(this.moodI!==a) this.ev('mood',this.moodI,this.moodI>a); }
    let n=0; for(let i=0;i<8;i++){ const b=this.busy[i]; if(!s.crew[i]) continue; if(b.boost>0) b.boost-=dt; if(b.st!=='work'){ b.t-=dt; if(b.t<=0){ b.st='work'; this.ev('back',i); } } n+=this.crewRate(i)*dt; } if(n>0) this.earn(n,1);
    const h=s.crew.reduce((a,b)=>a+b,0); if(h){ this.nextSlack-=dt; if(this.nextSlack<=0){ const w=[]; s.crew.forEach((c,i)=>{ if(c&&!CREW[i].kid&&this.busy[i].st==='work'&&this.busy[i].boost<=0) w.push(i); }); if(w.length){ const i=w[Math.random()*w.length|0], b=this.busy[i]; b.st=Math.random()<.6?'phone':'sleep'; b.t=17; this.ev('slack',i,b.st); } this.nextSlack=(s.throws<1?9:14)/(1+h*.16)+Math.random()*7; } } }
  slap(i){ const b=this.busy[i]; if(b.st==='work') return false; b.st='work'; b.boost=9+this.s.lv.slip*2; this.s.throws++; const m=this.crewRate(i,true)*this.value*6; this.s.money+=m; this.mood=Math.min(1,this.mood+.06); this.ev('slap',i,m); return true; }
  away(sec){ const s=this.s; if(!(sec>=90)||s.stage<1||!this.rate||s.last) return null; const t=Math.min(sec,8*3600), n=Math.min(this.rate*t*.22,Math.max(0,(s.left-1)*.5)); if(!(n>=1)) return null; const ate=Math.ceil(n*.03), found=[]; s.left-=n; s.rolled+=n; const m=n*this.value; s.money+=m; for(const f of FINDS) if(s.stage===2&&!s.finds.includes(f.id)&&s.left<=f.at*GOAL[2]){ s.finds.push(f.id); if(f.crewId!==undefined) s.crew[f.crewId]=1; found.push(f); } return {n,m,ate,sec,found}; }
  again(){ const o=this.s, n=fresh(); n.runs=o.runs+1; n.muted=o.muted; n.cup=o.cup; n.tut=o.tut; n.best=Math.min(o.best||1e9,o.time); this.reset(n); }
  wipe(){ const n=fresh(); n.muted=this.s.muted; this.reset(n); }
  reset(n){ this.s=n; this.mood=this.proud=this.idle=this.buff=0; this.nextSlack=16; this.hold=false; this.busy.forEach(b=>{b.st='work';b.t=b.boost=0;}); }
}
export const num=n=>{ if(n<1000) return n<10&&n%1>.05?n.toFixed(1):String(Math.floor(n)); const u=['','K','M','B','T','Qa','Qi','Sx','Sp']; let i=0; while(n>=999.5&&i<u.length-1){n/=1000;i++;} let q=n<10?n.toFixed(2):n<100?n.toFixed(1):n.toFixed(0); if(q.includes('.')) q=q.replace(/\.?0+$/,''); return q+u[i]; };
export const big=n=>Math.ceil(n).toLocaleString('en-US');
