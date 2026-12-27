const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit,site=4,r=countyRoomAt(site),p=countyWaterPoint(r);g.foes=[];g.grace=80;g.p=[p[0]-1,p[1]];cx=g.p[0];cz=g.p[1];b.countyDoors={[site]:{closed:true,wear:0}};b.countyWater={[site]:{count:2}};g.hunger=g.thirst=0;g.scrap=1;k.items.filterCloth1={type:'cloth',place:'pack',left:0};k.items.filterCloth2={type:'cloth',place:'pack',left:0};k.items.rawFixture={type:'raw',place:'pack',left:0};recalcKit();stream()
 const choose=(label)=>{const a=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!a)throw Error('Missing '+label);if(!actions[a[1]])throw Error('Disabled '+label);actions[a[1]]()}
 const w=b.countyWater[site],before=b.minutes,cloth=clothIds().length,clean=g.water,raw=rawBottles().length;countyWaterMenu(r);choose('Fit road game filter')
 if(g.scrap||clothIds().length!==cloth-1||b.minutes!==before+25||countyFilterLeft(w)!==3)throw Error('Actual filter fitting wrong')
 choose('Treat stored portion');if(w.count!==1||g.water!==clean+1||countyFilterLeft(w)!==2)throw Error('Stored treatment wrong')
 choose('Treat carried untreated portion');if(rawBottles().length!==raw-1||g.water!==clean+2||countyFilterLeft(w)!==1)throw Error('Carried treatment wrong')
 choose('Treat stored portion');if(w.count||g.water!==clean+3||countyFilterLeft(w)!==0)throw Error('Finite uses wrong')
 countyWaterMenu(r);const btn=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(a=>a[2].startsWith('Treat stored'));if(actions[btn[1]])throw Error('Exhausted filter allowed')
 choose('Service road filter');if(countyFilterLeft(w)!==3||clothIds().length!==cloth-2||g.water!==clean+3||b.minutes!==before+25+45+20)throw Error('Service generated water or wrong cost')
 if(!countyRoomRecord(site).includes('Filter 3/3'))throw Error('Known filter record missing')
 save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]()
 if(countyFilterLeft(g.free.countyWater[site])!==3||g.water!==clean+3||rawBottles().length!==raw-1)throw Error('Saved filter ownership wrong')
 create(true);start(true);if(countyWaterAccess(r,g.free))throw Error('Legacy filter leaked')
 console.log('Road Filter: actual construction and three charges, stored/carried untreated conservation, real service cost and saved independent filter passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
