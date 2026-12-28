const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.p=[0,0];cx=cz=0;co=si=Math.SQRT1_2;offset=0;scale=40;cw=390;ch=844
 beginActorShadows();for(const [x,z] of [[6,0],[2,0],[4,0],[1,0],[3,0],[5,0]])captureActorShadow(x,z);captureActorShadow(NaN,0)
 if(JSON.stringify(actorShadowContacts.map(q=>q.x))!=='[1,2,3,4]')throw Error('Selection not bounded/nearest')
 finishActorShadows();captureActorShadow(0,0);if(actorShadowContacts.length!==4||actorShadowGathering)throw Error('Gathering leaked')
 beginActorShadows();person([1,0],0x99a2ce,false,false,0,false);person([2,0],0x734438,false,true,0,false,0,{id:0,hp:0});person([70,0],0x99a2ce,false,false,0,false);person([0,0],0x99a2ce,false,false,0,true)
 if(actorShadowContacts.length!==1||actorShadowContacts[0].x!==1)throw Error('Actual submitted living actor gate wrong '+JSON.stringify(actorShadowContacts))
 finishActorShadows();g.free.cellarSession={};beginActorShadows();captureActorShadow(1,0);if(actorShadowGathering||actorShadowContacts.length)throw Error('Underground behavior changed')
 create(true);start(true);beginActorShadows();captureActorShadow(1,0);if(actorShadowGathering||actorShadowContacts.length)throw Error('Legacy behavior changed')
 console.log('Grounded Lives: bounded nearest living actual render contacts, no hero/dead/culled duplicates, unchanged underground and legacy.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
