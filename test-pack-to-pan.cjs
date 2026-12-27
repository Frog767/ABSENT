const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit,r=countyRoomAt(1)
 g.p=[r.x+.5,r.z+.12];g.foes=[];g.grace=80;g.hunger=0;g.thirst=0;g.water=3;b.minutes=720;b.career='none';b.skills={cooking:0}
 countyDoorWrite(r,true,0);countyHatchWrite(r,false,0);b.countyStoves={1:{until:790}}
 for(const id of ['zfish','afish','bfish'])k.items[id]={type:'fishRaw',place:'pack',until:900,left:0};recalcKit()
 const row=label=>[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)),choose=label=>{const e=row(label);if(!e||!actions[e[1]])throw Error('Missing '+label);actions[e[1]]()}
 if(localFishStation()?.key!=='road:1'||localFishStation().reason)throw Error('Actual regional cooker unsupported')
 itemMenu('zfish','Pack');choose('Prepare this fish');const stale=actions[row('Cook this fish')[1]]
 countyDoorWrite(r,false,0);stale();if(g.water!==3||b.minutes!==720||!ui.innerHTML.includes('Secure the door and hatch'))throw Error('Unsafe quote spent or reason hidden')
 countyDoorWrite(r,true,0);itemMenu('zfish','Pack');choose('Prepare this fish');choose('Cook this fish');if(k.items.zfish.type!=='fishCooked'||k.items.afish.type!=='fishRaw'||g.water!==2||b.minutes!==740||!ui.innerHTML.includes('Cooked fish'))throw Error('Direct selected fish wrong')
 foodClockMenu();choose('Needs cooking');choose('Open local cooking station');choose('Prepare 2 fish together');choose('Cook batch');choose('Back to pack detail')
 if(!ui.innerHTML.includes('Food clock')||g.water!==0||b.minutes!==780||k.items.afish.type!=='fishCooked'||k.items.bfish.type!=='fishCooked')throw Error('Batch or direct return wrong')
 g.p=[0,0];if(localFishStation())throw Error('Remote station exposed')
 g.p=[-8,-7.1];if(localFishStation()?.key!=='diner')throw Error('Diner station missing')
 save();menu();choose('Continue sandbox');if(g.free.kit.items.zfish.type!=='fishCooked'||g.free.kit.items.afish.type!=='fishCooked')throw Error('Saved cooked ownership wrong')
 create(true);start(true);const o={type:'fishRaw',place:'pack',until:g.free.minutes+80,left:0};g.free.kit.items.legacyFish=o;itemMenu('legacyFish','Pack');if(ui.innerHTML.includes('Prepare this fish')||useReason(o)!=='Cook at Red Pine first')throw Error('Legacy changed')
 console.log('From Pack to Pan: exact local station readiness, selected individual cooking, stale unsafe guard, local batch and direct Food Clock return, save and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
