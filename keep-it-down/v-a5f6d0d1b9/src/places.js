// the two places. everything the game needs to know about each of them, and nothing else
import {World,MOOD,AT,OFF} from './world.js'; import {Mind} from './mind.js'; import {DEF,SUN,MOON} from './light.glsl.js'; import {space} from './fly.js'; import {Snd} from './sound.js'; import {add,mp} from './man.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,S=Math.sin,C=Math.cos;
export const TR=1.12,TF=58;
export const LIB={id:'lib',at:[AT[0],AT[1],AT[2]],def:{},
  // one day: the same hall in three lights. cap: drops in one spot, rage: how fast he starts, paper: misses before the newspaper, dark: he has only his ears
  LV:[{mood:'day',cap:15,rage:0,paper:3,dark:0,say:''},{mood:'dusk',cap:13,rage:.15,paper:1,dark:0,say:'Evening. He kept the newspaper.',go:'for the evening'},{mood:'night',cap:12,rage:.25,paper:2,dark:1,say:'Night. He can\'t see you, but he hears you. Let go to glide quietly.',go:'for the night'}],
  // the juicy places: where (resting model), which part of him (0 body, 1 right arm, 2 left arm)
  VEINS:[[[.030,-.015,1.488],0],[[-.050,-.075,1.425],0],[[.088,-.035,1.370],0],[[0,-.178,1.283],0],[[.120,.020,1.315],0],[[-.120,.020,1.315],0],[[-.066,-.092,1.270],0],[[.004,-.112,1.188],0],[[.020,.130,1.385],0],[[-.115,.002,.040],1],[[-.115,-.0435,-.0116],2],[[.046,.004,.022],1],[[.046,-.004,.022],2]],nose:3,lift:.80,
  // the end: his scream, second by second. the books live in their own slow time
  WT:{slow0:.50,slow1:1.10,up:5.2,beat:4.75,end:9.40,sorry:9.70,calm:12.1},clr:1.5,last:'to follow him home',next:'bed',things:'books on the floor',bye:'He is taking tomorrow off.',back:.35,haze:1.6,
  ENDCAM:[[0,.06,-.86,1.37,0,-.10,1.30,38],[.55,.10,-1.35,1.46,0,-.05,1.32,50],[2.0,.75,-3.6,2.25,0,2.0,2.2,62],[4.7,-1.25,-5.6,3.7,.3,5.0,2.9,64],[7.4,-.9,-4.6,2.7,.1,1.4,1.8,56],[9.4,.10,-1.02,1.35,0,-.10,1.27,37],[13,.06,-.94,1.34,0,-.10,1.27,35]],
  MID:[-.7,-4.7,2.9,.2,3.6,2.6],src:[0,-.12,1.27],him:()=>add(AT,[0,-.10,1.30]),face:()=>add(AT,[0,-.1,1.25]),far:[0,-2.6,1.6],
  title:(t,tall)=>{const a=t*.13,r=TR+tall*.50;return {a:[.42*S(a)+.12+S(t*2.1)*.012,-r+.05*C(a*1.7),1.47+.07*S(a*1.3)+S(t*2.9)*.014],b:[.02-.10*(1-tall),-.08,1.20+.02*S(t*1.9)],fov:mix(TF,TF+4,tall),focus:1.05}},
  sun(p){const t=(5.78-p[0])/SUN[0];if(t<0)return 0;const y=p[1]+SUN[1]*t,z=p[2]+SUN[2]*t,a=((y%5)+5)%5-2.5;return ss(1.2,1.0,Math.abs(a))*ss(9.9,10.1,z)*(z<11.5?1:ss(1.2,1.0,Math.hypot(a,z-11.5)))},
  cloth:k=>k===3?'Not the eye.':k>=4&&k<=7?'Cotton. No.':'No.',greet:lv=>lv===1?'not':'quiet',
  load:async()=>({World,Mind,MOOD,Snd}),enter(){space()}};
const B=[0,.43,.12],o=(x0,x1,y0,y1,z0,z1)=>[x0,x1,y0,y1,z0,z1],mw=.0;
export const BED={id:'bed',at:B,def:{ROOM:1},moz:1.9,
  // three nights. nap: how much a slap that misses wakes him, lamp: it stays on
  LV:[{mood:'moon',cap:15,rage:0,nap:.46,paper:4,say:'He is asleep. Every slap that misses wakes him a little.',go:'to start'},{mood:'cloud',cap:12,rage:.30,nap:.64,paper:2,say:'The second night. He sleeps badly.',go:'for the second night'},{mood:'full',cap:11,rage:.50,nap:.85,paper:1,lamp:1,say:'The third night. He left the lamp on.',go:'for the third night'}],
  VEINS:[[[0,-.178,1.283],0],[[-.066,-.092,1.270],0],[[.066,-.092,1.270],0],[[.120,.020,1.315],0],[[-.120,.020,1.315],0],[[.004,-.112,1.188],0],[[-.150,-.985,.700],0],[[.165,-.985,.705],0],[[-.100,-.955,.560],0],[[.104,-.955,.560],0],[[-.115,-.037,.022],1],[[-.115,-.0435,-.0116],2],[[.046,.004,.022],1],[[.046,-.004,.022],2]],nose:0,lift:.30,
  WT:{slow0:.42,slow1:.95,up:5.2,beat:4.75,end:9.40,sorry:9.70,calm:13.9},clr:.55,last:'for a new day in the library',next:'lib',things:'feathers in the air',bye:'Tomorrow he sleeps at work.',back:.20,haze:.25,
  ENDCAM:[[0,.10,-1.02,1.33,0,-.12,1.18,42],[.55,.22,-1.45,1.42,0,-.05,1.16,54],[2.0,.95,-2.35,1.80,-.05,.10,1.18,66],[4.7,-1.15,-2.30,2.02,.15,.15,1.05,68],[7.4,.35,-1.95,1.42,0,.10,1.12,60],[9.4,.40,-1.12,.98,-.03,.30,1.32,50],[13,.34,-1.00,1.00,-.03,.30,1.34,47]],
  MID:[1.35,-2.25,1.95,-.10,.25,.85],src:[0,-.24,1.21],far:[1.2,-2.2,1.6],
  head:m=>add(AT,mp(m.M[3],add(m.J.H,[0,-.06,.10]))),him(m,p,f){const h=this.head(m),t=add(AT,[0,-.94,.66]);if(!f)return h;const a=q=>{const w=[q[0]-p[0],q[1]-p[1],q[2]-p[2]];return (w[0]*f[0]+w[1]*f[1]+w[2]*f[2])/(Math.hypot(...w)||1)};return a(t)>a(h)+.35&&Math.hypot(t[0]-p[0],t[1]-p[1],t[2]-p[2])<.9?t:h},face(m){return this.head(m)},
  title:(t,tall)=>{const a=t*.12;return {a:[.62+.15*S(a)+S(t*2.1)*.010-.38*tall,-.72-.40*tall+.05*C(a*1.7),1.36+.22*tall+.05*S(a*1.3)+S(t*2.9)*.012],b:[-.13*(1-tall),.42,.76-.10*tall+.015*S(t*1.9)],fov:mix(52,58,tall),focus:1.2}},
  sun(p){const t=(2.10-p[0])/MOON[0];if(t<0)return 0;const y=p[1]+MOON[1]*t,z=p[2]+MOON[2]*t;return ss(-1.40,-1.36,y)*ss(.25,.21,y)*ss(.85,.90,z)*ss(2.40,2.35,z)*ss(.02,.09,Math.abs(y+.575))*.9},
  dead(m,s,tall,e,t){const by=m.dead.by,w=S(t*.5)*.01;if(by==='feet')return {a:[.10+w,-1.92-.3*tall+.08*e,1.02],b:[-.10*(1-tall),-.90,.66-.10*tall],fov:mix(38,46,tall),focus:1.05+.3*tall};if(by==='gulp')return {a:[.20+w-.16*tall,-.26,1.56+.22*tall-.05*e],b:[-.09*(1-tall),.47,.90-.05*tall],fov:mix(40,46,tall),focus:.88+.2*tall};if(by==='paper')return {a:[.07+w-.05*tall,-1.46-.46*tall+.10*e,1.40],b:[-.15*(1-tall),-.2,1.165-.09*tall],fov:mix(39,45,tall),focus:1.08+.44*tall};if(m.lying)return {a:[.06+w+(s*.062-.05)*tall,-.30-.05*tall,1.70+.30*tall-.05*e],b:[-.11*(1-tall)+s*.062*tall,.30,.98-.06*tall],fov:mix(42,48,tall),focus:.62+.3*tall};return null},
  cloth:k=>({3:'Not the eye.',16:'Pyjamas. No.',17:'Duvet. No.',18:'Linen. No.',19:'Wool. No.'})[k]||'No.',greet:()=>'',
  load:async()=>{const [r,s,n]=await Promise.all([import('./room.js'),import('./sleeper.js'),import('./night.js')]);return {World:r.Room,Mind:s.Sleeper,MOOD:r.NIGHT,Snd:n.Night}},
  enter(){space({lim:[-1.86,1.80,-2.40,1.41,.08,2.58],wall:.16,from:[.42,-.62,1.44],yaw:-.27,box:[o(-.60,.60,-.74,1.43,-1,.60),o(-1.13,-.67,.56,1.00,-1,.64),o(-.93,-.79,.73,.87,.64,.99),o(-1.00,-.72,.66,.94,1.0,1.20),o(-.62,.62,-.755,-.715,-1,.72),o(-.645,-.565,-.775,-.695,0,.97),o(.565,.645,-.775,-.695,0,.97),o(-.81,-.72,.62,.71,.64,.78),o(-1.09,-1.01,.615,.695,.64,.75),o(-.36,.36,1.29,1.43,.6,.96),o(.90,1.34,.88,1.32,-1,.47),o(.90,1.34,1.27,1.34,.47,1.00),o(-2,-1.42,-1.65,-.47,-1,2.34)]})}};
export const PLACE={lib:LIB,bed:BED};
export const enter=p=>{for(const k in DEF)delete DEF[k];Object.assign(DEF,p.def);for(let i=0;i<3;i++)AT[i]=p.at[i];p.enter()};
