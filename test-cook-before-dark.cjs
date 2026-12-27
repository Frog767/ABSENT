const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(1),k=b.kit
 g.p=[r.x+.5,r.z+.12];g.foes=[];g.grace=80;g.hunger=0;g.thirst=0;g.water=3;b.career='none';b.skills={cooking:4};b.minutes=720
 const initial=b.minutes;countyDoorWrite(r,true,0);countyHatchWrite(r,false,0);b.countyStoves={1:{until:initial+60}}
 for(const [id,expiry] of [['late',200],['soon',55],['first',22],['spoiledSoon',5]])k.items[id]={type:'fishRaw',place:'pack',left:0,until:initial+expiry}
 recalcKit();const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!e)throw Error('Missing '+label);actions[e[1]]()}
 const powered=m=>countyStovePowered(r,m,b),plan=fishCookingPlan(powered,b)
 if(plan.total!==56||plan.plan.map(o=>o.id).join()!=='first,soon,late'||plan.plan.map(o=>o.minutes).join()!=='20,18,18')throw Error('Exact expiry and practice batch wrong '+JSON.stringify(plan))
 b.countyStoves[1].until=initial+38;if(fishCookingPlan(powered,b).plan.length!==2)throw Error('Heat budget ignored');b.countyStoves[1].until=initial+60
 cookFish(null,r);if(ui.innerHTML.indexOf('Not fresh enough')>ui.innerHTML.indexOf('22 min fresh'))throw Error('Raw fish not sorted')
 choose('Prepare 3 fish together');if(b.minutes!==initial||g.water!==3)throw Error('Quote spent supplies');const stale=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Cook batch'));g.p=[0,0];actions[stale[1]]();if(g.water!==3||b.minutes!==initial)throw Error('Remote quote spent supplies')
 g.p=[r.x+.5,r.z+.12];cookFish(null,r);choose('Prepare 3 fish together');choose('Cook batch')
 if(g.water!==0||b.minutes!==initial+56||skillCount('cooking')!==7||countyStoveLeft(r)!==4)throw Error('Exact batch cost wrong')
 for(const [id,end] of [['first',20],['soon',38],['late',56]])if(k.items[id].type!=='fishCooked'||k.items[id].until!==initial+end+480||k.items[id].warmUntil!==initial+end+warmMealDuration)throw Error('Independent completion time lost '+id)
 if(k.items.spoiledSoon?.type==='fishCooked')throw Error('Expired fish cooked')
 save();menu();choose('Continue sandbox');if(g.free.kit.items.first.until!==initial+500||g.free.kit.items.late.until!==initial+536||g.water!==0)throw Error('Batch save failed')
 console.log('Cook Before Dark: exact earliest expiry, stale quote rejection, finite heat and water, skill threshold, independent warmth/expiry and stored ownership passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
