const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit,h=firHomes[0],i=2,s=firState(h);g.foes=[];g.grace=80;g.p=[-19.47,-9.52];s.visited=true;s.stock={2:{water:1}};const stock=s.stock[2]
 k.items={outpostBag:{type:'daypack',place:'pack',left:60},outpostGear:{type:'storageCrate',place:'f02',left:0}};k.slots={Back:'outpostBag'};recalcKit()
 Object.assign(g,{scrap:5,food:4,water:3,kits:1,parts:3});b.packGoals={scrap:2,food:2,water:2,kits:1}
 if(!firGoalAccess(h,i,stock,b))throw Error('Fixture not at actual dresser '+JSON.stringify(firFocus()))
 const q=firGoalQuote(h,i,stock,'store');const row=Object.fromEntries(q.rows.map(r=>[r.key,r]))
 if(q.used!==3||q.afterStorage!==12||q.total!==6||row.scrap.move!==3||row.food.move!==2||row.water.move!==1||row.parts.move!==0)throw Error('Store capacity or goals wrong '+JSON.stringify(q))
 firGoalMenu(h,i,stock,'store');if(g.scrap!==5||stock.scrap)throw Error('Quote moved items')
 b.packGoals.food=3;firGoalCommit(h,i,stock,b,q);if(g.scrap!==5)throw Error('Stale goal applied')
 b.packGoals.food=2;g.p=[0,0];firGoalCommit(h,i,stock,b,q);if(g.scrap!==5)throw Error('Remote transfer applied')
 g.p=[-19.47,-9.52];const rev=s.revision||0;firGoalCommit(h,i,stock,b,q);if(g.scrap!==2||g.food!==2||g.water!==2||g.parts!==3||stock.scrap!==3||stock.food!==2||stock.water!==2||s.revision!==rev+1)throw Error('Exact store wrong')
 Object.assign(g,{scrap:0,food:0,water:0,kits:1,parts:3});const take=firGoalQuote(h,i,stock,'take');if(take.total!==6||take.afterPack!==12||take.afterStorage!==4)throw Error('Refill quote wrong '+JSON.stringify(take))
 firGoalCommit(h,i,stock,b,take);if(g.water!==2||g.food!==2||g.scrap!==2||g.parts!==3||stock.scrap!==1||kitLoad('f02')!==2)throw Error('Refill wrong')
 save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]()
 if(g.scrap!==2||firState(h).stock[2].scrap!==1||g.free.kit.items.outpostGear.place!=='f02')throw Error('Saved exact ownership failed')
 create(true);start(true);if(firGoalAccess(h,i,stock,g.free))throw Error('Legacy new transfers leaked')
 console.log('Outpost Pack: exact actual furniture capacity, double scrap, enabled targets, stale/remote guard, moved-surface revision and saved ownership passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
