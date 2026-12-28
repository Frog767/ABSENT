const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.foes=[];g.grace=90;g.p=[18,4];g.dog=[18,4.98];g.free.penny={joined:true,follow:false,needs:{hunger:40,thirst:50}}
 if(fieldVerb()!=='Penny'||!countyDogFieldReady())throw Error('Bonded contextual access')
 fieldAction();if(!ui.innerHTML.includes('Search bus stop')||!ui.innerHTML.includes('Hunger'))throw Error('Bus stop search lost')
 const before=[g.food,g.free.minutes];pick('Offer one tinned meal')();if(g.food!==before[0]-1||g.free.minutes!==before[1]+5)throw Error('Context did not use actual care')
 pick('Leave')()
 third=true;yaw=Math.PI;co=-1;si=0;pitch=.27;sa=Math.sin(pitch);ca=Math.cos(pitch);eyeY=1.32;offset=4.1;cx=18;cz=4;cw=390;ch=844;scale=Math.min(ch*.89,cw*1.04)
 const cover=interactionOverlap();if(!cover?.dog||!cover.box||cover.amount<.45||!Number.isFinite(cover.x+cover.y+cover.r))throw Error('Missing dog low-target cutaway '+JSON.stringify(cover))
 const orig=JSON.stringify([g.p,g.dog,yaw,offset]);viewOverlap();if(orig!==JSON.stringify([g.p,g.dog,yaw,offset]))throw Error('Fade modified position')
 const f={p:[18,5.1],hp:2,wind:.2,visiblePlayer:true};g.foes=[f];if(!threatOverlap()||viewOverlap()?.dog)throw Error('Dog override attack');g.foes=[]
 co=1;if(interactionOverlap())throw Error('Dog behind camera fade');co=-1
 g.p=[18,7.6];cx=18;cz=7.6;if(countyDogNear()||countyDogFieldReady()||interactionOverlap())throw Error('Dog seen through shelter')
 g.p=[-8,-5.2];g.dog=[-8,-4.9];cx=-8;cz=-5.2;if(countyDogFieldReady()||fieldVerb()==='Penny')throw Error('Existing Diner interaction lost')
 create(true);start(true);g.p=[18,4];if(countyDogFieldReady())throw Error('Legacy changed')
 console.log('At Your Side: bonded one-tap actual care, preserved bus/Diner search, low-target fade, attack priority and hidden/behind guards passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
