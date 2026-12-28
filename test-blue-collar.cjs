const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.foes=[];g.grace=90;const b=g.free
 if(countyDogNear()||b.penny)throw Error('Dog revealed or bonded remotely')
 g.p=[18,4];if(!countyDogNear()||fieldVerb()!=='Penny')throw Error('Physical dog unreachable')
 fieldAction();if(!ui.innerHTML.includes('Search bus stop'))throw Error('Existing bus loot hidden')
 const before=[g.food,g.water,b.minutes];pick('Offer one tinned meal')();if(g.food!==before[0]-1||g.water!==before[1]||b.minutes!==before[2]+5||b.penny.joined)throw Error('Meal not finite')
 if(countyDogOfferReady('food'))throw Error('Repeated meal before interval')
 pick('Offer one clean bottle')();if(g.water!==before[1]-1||b.minutes!==before[2]+10||b.penny.joined)throw Error('Water not finite')
 pick('Invite Penny to follow')();if(!b.penny.joined||!b.penny.follow||dist(g.dog,countyDogStop)>0||!countyDogTravelReady())throw Error('Explicit adoption or travel ready')
 g.p=[18,1];const initial=g.dog.slice();for(let i=0;i<70;i++){const old=g.dog.slice();g.t+=.05;advanceDog(.05);if(dist(old,g.dog)>.246||!clear(...g.dog))throw Error('Local dog teleported/crossed solid geometry')}
 if(dist(g.dog,initial)<1||dist(g.dog,g.p)>1.7)throw Error('Local dog did not follow')
 g.p=g.dog.slice();countyPennyMenu();pick('Ask Penny to wait here')();const waited=g.dog.slice();g.p=[22,2];for(let i=0;i<20;i++){g.t+=.1;advanceDog(.1)}
 if(b.penny.follow||dist(g.dog,waited)>0||countyDogTravelReady())throw Error('Waiting dog moved or can travel remotely')
 save();menu();actions[0]();if(!g.free.penny.joined||g.free.penny.follow||dist(g.dog,waited)>0)throw Error('Dog wait state not persisted')
 g.foes=[];g.p=g.dog.slice();countyPennyMenu();pick('Ask Penny to follow')();if(!countyDogTravelReady())throw Error('Nearby recall failed')
 g.p=[-8,-7.1];g.dog=[-8,-4.55];g.free.security={door:{closed:true,wear:0}};countyDogGuide=null
 for(let i=0;i<50;i++){const old=g.dog.slice();g.t+=.1;advanceDog(.1);if(dist(old,g.dog)>.491||!clear(...g.dog))throw Error('Closed door dog teleport')}
 if(g.dog[1]<-4.8)throw Error('Dog crossed secured Diner')
 g.p=[50,0];advanceDog(.1);if(g.free.penny.follow||countyDogTravelReady())throw Error('Far dog not left waiting')
 create(true);start(true);if(countyDogPosition()||countyDogNear())throw Error('Legacy county dog encounter leaked')
 console.log('Blue Collar: physical finite offers, explicit bond, bounded following, true wait/recall, travel guard, secured door and persisted position passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
