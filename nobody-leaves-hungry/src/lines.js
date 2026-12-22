// What Teta says. Short, dry, never twice in a row.
export const SAY={
 start:['Roll.'],
 first:['Too fat.'], second:['Too thin.'], third:['Was that one on purpose?'],
 roll:['Tighter.','Tighter. TIGHTER.','What is this, a suitcase?','Is that a leaf or a pillow?','I have seen better rolling in the laundry.','Your grandfather also could not roll.','The cat would refuse this.','This one goes at the bottom.','We do not speak about this one.','Did you wash your hands?','Sit straight.','Less rice. This is not a wedding.','More rice. This is not a hospital.','You hold it like a telephone.','Who taught you? Your father?','Again.','Slower. No. Faster.','It is not terrible. It is close.','I rolled a thousand before breakfast.','In my village this is an insult.','You are thin. Eat. No, not those.','Fine. Keep going.','Are you rolling or petting it?','I am not angry. I am watching.','The neighbour rolls with one eye closed.','When you finish, we talk about marriage.'],
 perfect:['Perfect. Do not get used to it.','This one goes on top.','That one can stay.','Finally, a leaf.','I will tell people I made that one.','My eye is wet. It is the onions.','That one, the guests can see.'],
 idle:['Why did you stop?','I blinked and you stopped?','The leaves do not roll themselves.','Are you waiting for an invitation?','Hello?','Your hand is tired? My hand is 84.','I can wait. I have nothing but time.','Do not look at me. Look at the leaf.'],
 up:['Suspicious.','I saw that. Continue.','You are improving. Slightly.','Not terrible.','Who are you?'],
 proud:['THIS IS MY BLOOD!','I am calling everyone!','LOOK AT THIS CHILD!','Somebody take a photo!','I TAUGHT YOU THAT!','My knee stopped hurting!','TELL THE WHOLE VILLAGE!'],
 pot:['Do not tell your mother.','Put this in your pocket.','Buy yourself a jacket.','Hide it. Quickly.','For petrol.','I found it in a drawer.'],
 buy:['What did that cost?','In my time we had hands.','Show-off.','Good. Now use it.'],
 oil:['More oil.','There is no such thing as too much oil.','Oil fixes everything. Not you. Leaves.'],
 lemon:['Lemon. Now it is food.','More lemon.','Squeeze it like you mean it.'],
 board:['Bigger board, bigger problems.','Now there is no excuse.'], stack:['Both at once? Careful.','Greedy. I like it.'], feed:['Why are you not eating? EAT.','Who is still hungry? Nobody answer.'], pot2:['That pot has seen three weddings.','Careful with my pot.'], slip:['This slipper has history.','Italian leather. Lebanese justice.'],
 tool1:['You have five fingers! Use them!'], tool2:['Two hands. A miracle.'], tool3:['That is for dough. FINE.'], tool4:['We painted the bathroom with that.'], tool5:['NOT ON MY TABLE.'],
 rami:['Rami. Phone. Away.'], maya:['She is almost a doctor. You are almost nothing.'], fadi:['Fadi has a system. God help us.'], salma:['Salma! Tell me everything.'], jad:['Wear a shirt.'], nour:['Look how fast! And she is seven!'], george:['George came from Canada for this.'], elias:['ELIAS?! You are late.'],
 f_car:['Your grandfather looked for that car until he died.','He told me it was stolen!'], f_boat:['We are not near the sea. Do not ask.','That is not our boat. Now it is our boat.'], f_house:['They still have my big pot.','So THAT is why they never visit.'],
 slackP:['{n} is on the phone. Tap {o}!','Who is {n} texting?!','{n}! PHONE!'], slackS:['{n} is SLEEPING. Tap {o}!','Is {n} dead? Wake {o} up.','Nobody sleeps before the leaves.'],
 slap:['I never miss.','From here! With this knee!','He will thank me.','I have another one.','It is not violence. It is family.'],
 gold:['GOLD! Do not eat it!','A golden leaf! Hide it!','That one goes in my purse.','Gold! Nobody saw this.','My wedding gold was smaller.'],
 clear0:['Good. That was the practice.','Now the rest.'], clear1:['Finished? So fast?','Open the window.'],
 wall:['You thought that was a hill?','One million. Roll.'],
 mid:['There are children with no leaves to roll.','I can see the goat. Good.','We will eat at six. Which six, I did not say.','Do you smell that? Neither do I. ROLL.','The mayor called. He wants his road back.'],
 last:['One left.','You do it. By hand.'], end:['...','Needs lemon.'],
 back:['Look who is back. Nobody leaves.','You were gone {t}. I counted.','{T}. What were you doing for {t}?','Where were you? The leaves asked about you.'],
 quit:['And where are you going?']};
const last={}; // how long you were gone, the way she would say it
const GONE=[[45,'half a minute'],[100,'a whole minute'],[480,'five minutes'],[1200,'ten minutes'],[2700,'half an hour'],[6000,'a whole hour'],[10800,'two hours'],[64800,'half a day'],[144000,'a whole day'],[432000,'three days'],[1/0,'a whole week']];
export const GONES=GONE.map(g=>g[1]); export const gone=s=>{ const t=GONE.find(g=>s<g[0])[1]; return {t,T:t[0].toUpperCase()+t.slice(1)}; };
export function pick(k,v={}){ const a=SAY[k]; if(!a) return ''; let i=0; if(a.length>1){ const u=last[k]||(last[k]=[]); const c=a.map((_,i)=>i).filter(i=>!u.includes(i)); i=c[Math.random()*c.length|0]; u.push(i); if(u.length>=Math.max(1,a.length-1)) u.shift(); if(u.length>=a.length) u.length=0; } return a[i].replace(/\{(\w)\}/g,(_,q)=>v[q]??''); }
export const CUP=['I see a long road. It is full of leaves.','A tall stranger. He is also hungry.','Money is coming. Then it is leaving.','I see a wedding. Yours? Do not laugh.','Someone is jealous of you. Good.','I see your ex. We do not speak about him.','A letter will arrive. It is a bill.','I see coffee. You did not finish it.','Your future is green. And rolled.','Somebody thinks about you. It is me. Roll.'];
