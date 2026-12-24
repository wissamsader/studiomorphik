// the two places. everything the game needs to know about each of them, and nothing else
import {World,MOOD,AT,OFF} from './world.js'; import {Mind} from './mind.js'; import {DEF,SUN,MOON} from './light.glsl.js'; import {space,LIM} from './fly.js'; import {Solid} from './solid.js'; import {Snd} from './sound.js'; import {add,mp} from './man.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,S=Math.sin,C=Math.cos;
export const TR=1.12,TF=58;
export const LIB={id:'lib',at:[AT[0],AT[1],AT[2]],def:{},
  // one week. need: drops to be full, sp: how much time he gives you (1 = normal, less = faster), feel: how long he feels nothing, cap: drops in one spot, rage: how fast he starts, paper: misses before the newspaper,
  // dark: he has only his ears, sis: sisters from the start, gust: wind from the window, smoke: a burning mosquito coil, clock: seconds until he goes home
  LV:[{d:'Monday',mood:'day',need:60,par:35,sp:1.30,feel:1.25,cap:16,rage:-.12,paper:5,top:2,go:'to start Monday',say:''},
    {d:'Tuesday',mood:'dusk',need:75,par:40,sp:1.20,feel:1.15,cap:15,rage:-.04,paper:3,sis:1,top:4,go:'for Tuesday evening',say:'Tuesday evening. Your sister came along.'},
    {d:'Wednesday',mood:'storm',need:85,par:50,sp:1.10,feel:1.05,cap:14,rage:.04,paper:3,gust:1,go:'for Wednesday',say:'Wednesday. The window is open. The wind pushes you.'},
    {d:'Thursday',mood:'night',need:90,par:55,sp:1.04,feel:1,cap:14,rage:.12,paper:2,dark:1,sis:1,go:'for Thursday night',say:'Thursday night. He can\'t see you, but he hears you. Let go to glide quietly.'},
    {d:'Friday',mood:'smoke',need:95,par:60,sp:1,feel:1,cap:13,rage:.16,paper:3,smoke:1,go:'for Friday',say:'Friday. He lit a mosquito coil. Stay out of the smoke.'},
    {d:'Saturday',mood:'ember',need:90,par:50,sp:.97,feel:.92,cap:15,rage:.20,paper:2,sis:1,clock:100,go:'for Saturday',say:'Saturday. He goes home in 100 seconds.'},
    {d:'Sunday',mood:'night',need:110,par:70,sp:.91,feel:.85,cap:13,rage:.26,paper:1,gust:1,smoke:1,sis:2,go:'for Sunday',say:'Sunday. The wind, the smoke and the whole family.'}],
  // the juicy places: where (resting model), which part of him (0 body, 1 right arm, 2 left arm)
  VEINS:[[[.030,-.015,1.488],0],[[-.050,-.075,1.425],0],[[.088,-.035,1.370],0],[[0,-.178,1.283],0],[[.120,.020,1.315],0],[[-.120,.020,1.315],0],[[-.066,-.092,1.270],0],[[.004,-.112,1.188],0],[[.020,.130,1.385],0],[[-.088,.002,.036],1],[[-.088,-.0400,-.0116],2],[[.046,.004,.022],1],[[.046,-.004,.022],2]],nose:3,lift:.80,
  // the end: his scream, second by second. the books live in their own slow time
  WT:{slow0:.50,slow1:1.10,up:5.2,beat:4.75,end:9.40,sorry:9.70,calm:12.1},clr:1.5,last:'to follow him home',next:'bed',things:'books on the floor',bye:'He is taking tomorrow off.',back:.35,haze:1.6,
  ENDCAM:[[0,.06,-.86,1.37,0,-.10,1.30,38],[.55,.10,-1.35,1.46,0,-.05,1.32,50],[2.0,.75,-3.6,2.25,0,2.0,2.2,62],[4.7,-1.25,-5.6,3.7,.3,5.0,2.9,64],[7.4,-.9,-4.6,2.7,.1,1.4,1.8,56],[9.4,.10,-1.02,1.35,0,-.10,1.27,37],[13,.06,-.94,1.34,0,-.10,1.27,35]],
  MID:[-.7,-4.7,2.9,.2,3.6,2.6],src:[0,-.12,1.27],him:()=>add(AT,[0,-.10,1.30]),face:()=>add(AT,[0,-.1,1.25]),far:[0,-2.6,1.6],
  title:(t,tall,hat=0)=>{const a=t*.13,r=mix(.90,1.42,tall)+hat*mix(.34,.16,tall);return {a:[.24*S(a)+mix(-.06,.06,tall)+S(t*2.1)*.012,-r+.05*C(a*1.7),1.42+hat*.05+.06*S(a*1.3)+S(t*2.9)*.014],b:[mix(-.40-hat*.10,.0,tall),-.08,mix(1.27,1.02,tall)+hat*mix(.115,.03,tall)+.02*S(t*1.9)],fov:mix(52,TF+2,tall),focus:mix(.86,1.36,tall)+hat*mix(.32,.14,tall)}},
  sun(p){const t=(5.78-p[0])/SUN[0];if(t<0)return 0;const y=p[1]+SUN[1]*t,z=p[2]+SUN[2]*t,a=((y%5)+5)%5-2.5;return ss(1.2,1.0,Math.abs(a))*ss(9.9,10.1,z)*(z<11.5?1:ss(1.2,1.0,Math.hypot(a,z-11.5)))},
  cloth:()=>'Not the eye.',greet:lv=>lv===1?'not':'quiet',door:[1.7,-2.2,2.2],late:'He went home.',
  // the open window: where the wind goes, where leaves come in and where they are gone. and where the coil stands
  wind:[-.99,-.12,.02],leaf:[AT[0]+1.6,AT[0]+3.2,AT[1]-1.5,AT[1]+.3,1.05,2.3,AT[0]-3.4],coil:[-.22-.43,4.75-.98,.800],haze_:.60,head_:()=>add(AT,[0,-.1,1.3]),
  // his desk, the lamp, the radio, the shelves left and right, the floor
  solid(w){const q=new Solid(LIM),{J,buf,off}=w.geo;q.mesh(J,buf,off,'desk',OFF,gone(LIB,J,'desk'));for(const k of [0,1])q.mesh(J,buf,off,'hall',[0,k*5,0]);for(const s of [1,-1])q.quad([s*5.53,.5,.32],[s*5.53,8.6,.32],[s*5.53,8.6,3.9],[s*5.53,.5,3.9]);q.quad([-5.7,.5,0],[5.7,.5,0],[5.7,8.6,0],[-5.7,8.6,0]);return q.done()},
  load:async()=>({World,Mind,MOOD,Snd}),enter(){space()},
  // what is not nailed down on his desk. lo, hi: where to find it in the shape of the desk
  loose:(()=>{const d=w=>w.h.desk,o={of:d,at:OFF},x=(a,b)=>[a+OFF[0],b+OFF[1],.8032],m={of:d,at:OFF,on:.803};return {
    cut:[{...o,n:'lamp',lo:[-.70,-5.40,.8025],hi:[-.34,-5.12,1.21],fix:1,m:2.2,k_:'brass'},
      {...o,n:'sign',say:'his own sign',lo:[.15,-5.54,.8025],hi:[.52,-5.38,.90],m:.55,k_:'brass',ammo:2,e:.35},
      {...o,n:'tan',say:'a book',lo:[.55,-5.36,.8662],hi:[.84,-5.10,.8925],no:[21],m:.35,k_:'book',ammo:5,mu:.6,e:.12},
      {...o,n:'blue',say:'a book',lo:[.55,-5.36,.8382],hi:[.84,-5.10,.8676],no:[20,22],m:.45,k_:'book',ammo:4,mu:.6,e:.12},
      {...o,n:'red',say:'a book',lo:[.55,-5.36,.8025],hi:[.84,-5.10,.8397],no:[21],m:.55,k_:'book',ammo:3,mu:.6,e:.12}],
    group:[{of:w=>w.h.radio,at:OFF,n:'radio',m:1.1,k_:'tin',e:.2}],
    made:[{...m,k:'saucer',n:'saucer',x:x(-.385,-5.055),m:.18,k_:'china',e:.35},{...m,k:'cup',n:'cup',say:'his cup',x:[-.385+OFF[0],-5.055+OFF[1],.8095],yaw:2.5,m:.24,k_:'china',ammo:6,frag:2.3},
      ...[[0,.92,0,2],[.98,2.15,0,3],[2.2,3.1,1,3],[3.15,4.4,0,2],[4.45,5.3,0,3],[5.35,6.24,1,3],[.1,2.9,2,3],[3,5.9,2,3]].map(c=>({...m,k:'shard',c,n:'',piece:'cup',x:[-.385+OFF[0],-5.055+OFF[1],.8095],m:.05,k_:'china',e:.3})),
      {...m,k:'pot',n:'pot',say:'his pencils',x:x(.985,-5.23),m:.3,k_:'tin',ammo:1,e:.3},
      ...[[.012,.008,12,.3,9],[-.014,.004,10,2.4,20],[.004,-.016,14,4.2,21],[-.006,.015,9,1.5,22],[.017,-.010,13,5.4,9]].map(([a,b,t,y,c])=>{const s=Math.sin(-t*.00873-.785),k=Math.cos(-t*.00873-.785);return {...m,k:'pencil',c,n:'',x:[.985+OFF[0]+a,-5.23+OFF[1]+b,.898],q:[-Math.sin(y/2)*s,Math.cos(y/2)*s,Math.sin(y/2)*k,Math.cos(y/2)*k],m:.02,k_:'stick',e:.4,mu:.3}}),
      ...[[.30,-5.02,.35,20],[-.86,-5.55,2.5,9]].map(([a,b,y,c])=>({...m,k:'pencil',c,n:'',x:[a+OFF[0],b+OFF[1],.8068],yaw:y,m:.02,k_:'stick',e:.4,mu:.3}))],
    paper:{n:84,at:[[-.985+OFF[0],-5.24+OFF[1],.8032,.12],[.86+OFF[0],-5.52+OFF[1],.8032,-.32]]}}})(),
  box:[-5.40,5.40,-6,30],him_:[AT[0],AT[1]+.02,.80,1.50,.17],
  ground(x,y,z){const a=x-OFF[0],b=y-OFF[1];return z>.70&&Math.abs(a)<1.35&&b>-5.85&&b<-4.87?(Math.abs(a)<1.05&&b>-5.71&&b<-5.05?.8032:.8005):.002}};
const B=[0,.43,.12],o=(x0,x1,y0,y1,z0,z1)=>[x0,x1,y0,y1,z0,z1],mw=.0;
// what can move is not part of the furniture anymore
const gone=(P,J,set)=>{const L=P.loose.cut.filter(c=>(c.set||'desk')===set);return !L.length?null:(m,a,b,c,p)=>{const q=[p(a),p(b),p(c)];return L.some(d=>!(d.no||[]).includes(m)&&q.every(v=>[0,1,2].every(k=>v[k]-(d.at?d.at[k]:0)>=d.lo[k]&&v[k]-(d.at?d.at[k]:0)<=d.hi[k])))}};
export const BED={id:'bed',at:B,def:{ROOM:1},moz:1.9,dust:[.72,.72,.74],
  // his night table, his slippers, and the picture over the bed
  loose:(()=>{const b=w=>w.bedM,o={of:b,set:'bed'},gl={of:w=>[w.bedM,w.glassM],set:'bed'};return {
    cut:[{...o,n:'teeth',in:'glass',say:'his teeth',lo:[-1.0898,.6150,.6400],hi:[-1.0102,.6950,.7462],no:[12,0,7],m:.05,k_:'stick',e:.45,mu:.35},
      {of:w=>[w.glassM],set:'bed',n:'glass',say:'a glass with his teeth in it',lo:[-1.0898,.6150,.6400],hi:[-1.0102,.6950,.7462],no:[0,7],m:.22,k_:'glass',ammo:6,frag:2.2},
      {...gl,n:'clock',say:'his alarm clock',lo:[-.8160,.6320,.6402],hi:[-.7096,.6990,.7946],no:[0,7],m:.42,k_:'bell',ammo:5,e:.4},
      {...gl,n:'specs',say:'his glasses',lo:[-1.1050,.7998,.6700],hi:[-.9392,.9630,.7172],no:[0,7,17,18,19,22],m:.04,k_:'stick',ammo:3,e:.35},
      {...o,n:'novel',say:'his bedtime book',lo:[-1.1350,.7390,.6374],hi:[-.9252,.9794,.6712],no:[7,0,6,12,15],m:.38,k_:'book',ammo:4,mu:.6,e:.12},
      {...o,n:'slip1',lo:[.8500,-.2890,.0116],hi:[.9990,-.0280,.0956],no:[9,1],m:.14,k_:'soft',e:.1,mu:.7},{...o,n:'slip2',lo:[1.0080,-.3320,.0116],hi:[1.1300,-.0640,.0956],no:[9,1],m:.14,k_:'soft',e:.1,mu:.7},
      {of:w=>w.room,set:'room',n:'portrait',lo:[-.27,1.5125,1.62],hi:[.27,1.5535,2.29],no:[2,3],hang:1,fix:1,m:1.6,k_:'frame',e:.12}]}})(),
  box:[-1.97,1.97,-2.46,1.5545],him_:[0,.40,.62,1.45,.18],
  ground(x,y,z){if(y>1.47)return .002;if(Math.abs(x)<.585&&y>-.74&&y<1.40){const q=.615+.205*Math.exp(-x*x/.075)*ss(-.80,-.55,y)*ss(.62,.25,y);if(z>q-.17)return q}if(x>-1.15&&x<-.67&&y>.56&&y<1.0&&z>.53)return .6400;if(Math.abs(x-1.12)<.20&&Math.abs(y-1.06)<.20&&z>.36)return .49;return x>-.23&&x<1.47&&y>-1.495&&y<.455?.0122:.002},
  // one week of nights. nap: how much a slap that misses wakes him, lamp: it stays on, fake: sometimes he only pretends to sleep
  LV:[{d:'Monday',mood:'moon',need:60,par:30,sp:1.24,feel:0.92,cap:16,rage:-.12,nap:.34,paper:6,top:2,go:'to start Monday night',say:'He is asleep. Every slap that misses wakes him a little.'},
    {d:'Tuesday',mood:'street',deep:1,need:75,par:40,sp:1.16,feel:0.92,cap:15,rage:-.04,nap:.38,paper:5,sis:1,top:3,go:'for Tuesday night',say:'Tuesday night. When the street lamp goes out, he sleeps deeper.'},
    {d:'Wednesday',mood:'storm',need:85,par:50,sp:1.00,feel:0.87,cap:14,rage:.10,nap:.46,paper:3,gust:.8,dark:1,deep:1,power:1,go:'for Wednesday night',say:'Wednesday night. A storm, and the power is out. Bite when it thunders.'},
    {d:'Thursday',mood:'full',need:90,par:55,sp:1,feel:0.88,cap:14,rage:.18,nap:.72,paper:2,lamp:1,sis:1,go:'for Thursday night',say:'Thursday night. Full moon, and he left the lamp on.'},
    {d:'Friday',mood:'cross',need:95,par:60,sp:0.98,feel:0.88,cap:14,rage:.12,nap:.52,paper:3,fake:1,go:'for Friday night',say:'Friday night. He only pretends to sleep. In the dark he cannot see you.'},
    {d:'Saturday',mood:'dawn',need:90,par:55,sp:0.94,feel:0.84,cap:15,rage:.16,nap:.58,paper:3,sis:1,clock:100,go:'for Saturday night',say:'Saturday night. The sun comes up. His alarm rings in 100 seconds.'},
    {d:'Sunday',mood:'police',need:110,par:75,sp:0.92,feel:0.8,cap:14,rage:.22,nap:.70,paper:2,lamp:1,smoke:1,gust:1,sis:2,go:'for Sunday night',say:'Sunday night. The neighbours called the police. Your whole family came too.'}],
  VEINS:[[[0,-.178,1.283],0],[[-.066,-.092,1.270],0],[[.066,-.092,1.270],0],[[.120,.020,1.315],0],[[-.120,.020,1.315],0],[[.004,-.112,1.188],0],[[-.150,-.985,.700],0],[[.165,-.985,.705],0],[[-.100,-.955,.560],0],[[.104,-.955,.560],0],[[-.115,-.037,.022],1],[[-.115,-.0435,-.0116],2],[[.046,.004,.022],1],[[.046,-.004,.022],2]],nose:0,lift:.30,
  WT:{slow0:.42,slow1:.95,up:5.2,beat:4.75,end:9.40,sorry:9.70,calm:13.9},clr:.55,last:'for a new day in the library',next:'lib',things:'feathers in the air',bye:'Tomorrow he sleeps at work.',back:.20,haze:.25,
  ENDCAM:[[0,.10,-1.02,1.33,0,-.12,1.18,42],[.55,.22,-1.45,1.42,0,-.05,1.16,54],[2.0,.95,-2.35,1.80,-.05,.10,1.18,66],[4.7,-1.15,-2.30,2.02,.15,.15,1.05,68],[7.4,.35,-1.95,1.42,0,.10,1.12,60],[9.4,.40,-1.12,.98,-.03,.30,1.32,50],[13,.34,-1.00,1.00,-.03,.30,1.34,47]],
  MID:[1.35,-2.25,1.95,-.10,.25,.85],src:[0,-.24,1.21],far:[1.2,-2.2,1.6],
  head:m=>add(AT,mp(m.M[3],add(m.J.H,[0,-.06,.10]))),him(m,p,f){const h=this.head(m),t=add(AT,[0,-.94,.66]);if(!f)return h;const a=q=>{const w=[q[0]-p[0],q[1]-p[1],q[2]-p[2]];return (w[0]*f[0]+w[1]*f[1]+w[2]*f[2])/(Math.hypot(...w)||1)};return a(t)>a(h)+.35&&Math.hypot(t[0]-p[0],t[1]-p[1],t[2]-p[2])<.9?t:h},face(m){return this.head(m)},
  title:(t,tall)=>{const a=t*.12;return {a:[mix(.42,.24,tall)+.10*S(a)+S(t*2.1)*.010,mix(-.20,-1.12,tall)+.04*C(a*1.7),mix(1.19,1.58,tall)+.04*S(a*1.3)+S(t*2.9)*.012],b:[mix(-.68,0,tall),mix(.60,.42,tall),mix(.70,.66,tall)+.015*S(t*1.9)],fov:mix(52,58,tall),focus:mix(.86,1.5,tall)}},
  sun(p){const t=(2.10-p[0])/MOON[0];if(t<0)return 0;const y=p[1]+MOON[1]*t,z=p[2]+MOON[2]*t;return ss(-1.40,-1.36,y)*ss(.25,.21,y)*ss(.85,.90,z)*ss(2.40,2.35,z)*ss(.02,.09,Math.abs(y+.575))*.9},
  dead(m,s,tall,e,t){const by=m.dead.by,w=S(t*.5)*.01;if(by==='gulp')return {a:[.20+w-.16*tall,-.26,1.56+.22*tall-.05*e],b:[-.09*(1-tall),.47,.90-.05*tall],fov:mix(40,46,tall),focus:.88+.2*tall};if(by==='paper')return {a:[.07+w-.05*tall,-1.46-.46*tall+.10*e,1.40],b:[-.15*(1-tall),-.2,1.165-.09*tall],fov:mix(39,45,tall),focus:1.08+.44*tall};if(m.lying)return {a:[.06+w+(s*.062-.05)*tall,-.30-.05*tall,1.70+.30*tall-.05*e],b:[-.11*(1-tall)+s*.062*tall,.30,.98-.06*tall],fov:mix(42,48,tall),focus:.62+.3*tall};return null},
  cloth:()=>'Not the eye.',greet:()=>'',door:[1.75,-1.0,1.70],late:'The alarm rang.',
  wind:[-.99,.14,0],leaf:[1.75,1.98,-1.25,.15,1.0,2.2,-1.95],coil:[-.905,.622,.640],haze_:.52,head_:()=>add(AT,[0,.35,1.05]),
  load:async()=>{const [r,s,n]=await Promise.all([import('./room.js'),import('./sleeper.js'),import('./night.js')]);return {World:r.Room,Mind:s.Sleeper,MOOD:r.NIGHT,Snd:n.Night}},
  // the walls, the bed, the lamp: all of it can be sat on
  solid(w){const q=new Solid(LIM);for(const s of ['room','bed','shade'])q.mesh(w.geo.J,w.geo.buf,w.geo.off,w.geo.J.sets[s+'_s']?s+'_s':s,[0,0,0],gone(BED,w.geo.J,s));q.quad([2.10,-1.55,.80],[2.10,.40,.80],[2.10,.40,2.45],[2.10,-1.55,2.45]);return q.done()},
  enter(){space({lim:[-1.985,1.985,-2.49,1.535,.010,2.69],wall:[0,0,0,0,0,0],from:[.42,-.62,1.44],yaw:-.27,box:[o(-.60,.60,-.74,1.43,-1,.565),o(-.645,.645,-.79,1.47,-1,.40),o(-1.13,-.67,.56,1.00,-1,.64),o(.90,1.34,.84,1.28,-1,.49),o(-2,-1.42,-1.65,-.47,-1,2.34)]})}};
export const PLACE={lib:LIB,bed:BED};
// where he can be bitten best: found on his own face, so it fits every one of them
export const spots=(J,bed)=>{const H=J.H,[ex,,ez]=J.eye,h=(x,y,z)=>[[x+H[0],y+H[1],z+H[2]],0],b=J.browp,L=[h(0,b[1],b[2]+.034),h(.034,b[1]+.006,b[2]+.030),h(-.034,b[1]+.006,b[2]+.030),h(...J.nose),h(ex+.018,-.088,ez-.047),h(-ex-.018,-.088,ez-.047),h(.076,-.040,.140),h(-.076,-.040,.140),h(.060,-.034,.026),h(-.060,-.034,.026),h(.100,.014,.110),h(-.100,.014,.110),h(...J.chin),h(.052,.006,-.042),h(-.052,.006,-.042),h(0,-.045,-.050),h(0,.080,-.030),h(.030,.075,-.040),h(-.030,.075,-.040)];if(bed)for(const s of [1,-1])L.push([[.155*s,-.985,.702],0],[[.102*s,-.955,.560],0]);for(const s of [1,2])L.push([[-.115,s>1?-.002:.002,.036],s],[[.046,s>1?-.004:.004,.022],s],[[-.190,.004,.043],s]);return L};
// who sits there. four strange people who don't think they are strange
export const WHO=[{id:'hen',n:'The man with the hen',s:'He is writing. The hen is checking it.',b:'He sleeps. The hen does not.'},{id:'lawn',key:-.85,n:'The gardener',s:'He never stops gardening.',b:'He sleeps. The lawn grows.'},{id:'bees',key:-.45,n:'The beekeeper',s:'He is wearing his work.',b:'He sleeps. They work nights.'},{id:'sound',n:'The man who records silence',s:'He needs one quiet minute.',b:'He is recording the night.'}];
export const FIRST='sound';
export const enter=p=>{for(const k in DEF)delete DEF[k];Object.assign(DEF,p.def);for(let i=0;i<3;i++)AT[i]=p.at[i];p.enter()};
