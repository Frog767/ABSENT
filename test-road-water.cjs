const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit,site=4,r=countyRoomAt(site),p=countyWaterPoint(r);g.foes=[];g.grace=80;g.p=[p[0]-1,p[1]];cx=g.p[0];cz=g.p[1];b.countyDoors={[site]:{closed:true,wear:0}};g.hunger=g.thirst=0;g.scrap=2;k.items.roadCloth={type:'cloth',place:'pack',left:0};recalcKit();stream()
 if(!countyWaterAccess(r,b)||!clear(...g.p))throw Error('Actual collector point unreachable')
 const choose=(label)=>{const a=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!a)throw Error('Missing '+label);actions[a[1]]()}
 countyWaterMenu(r);const before=b.minutes,cloth=clothIds().length;choose('Fit road collector');const w=b.countyWater[site]
 if(!w||w.count!==0||g.scrap||clothIds().length!==cloth-1||b.minutes!==before+25)throw Error('Actual fitting wrong')
 b.countyWater[2]={count:2};g.p=[0,0];g.foes=[];b.nextRain=b.minutes+1;advanceField(1)
 if(w.count!==1||b.countyWater[2].count!==3)throw Error('Actual independent rain event wrong')
 b.nextRain=b.minutes+1;advanceField(1);if(w.count!==2||b.countyWater[2].count!==3)throw Error('Actual capacity wrong')
 const pack=g.water,n=rawBottles().length;g.p=[p[0]-1,p[1]];cx=g.p[0];cz=g.p[1];stream();countyWaterMenu(r);choose('Draw untreated')
 if(w.count!==1||g.water!==pack||rawBottles().length!==n+1||!countyRoomRecord(site).includes('Road collector 1/3'))throw Error('Actual untreated transfer/record wrong')
 g.p=[0,0];if(countyWaterAccess(r,b))throw Error('Remote access allowed')
 save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]()
 if(g.free.countyWater[site].count!==1||rawBottles().length!==n+1)throw Error('Saved water source failed')
 create(true);start(true);if(countyWaterAccess(r,g.free))throw Error('Legacy collector leaked')
 console.log('Road Water: physical local fitting, actual existing rain event, independent capacity, real untreated draw and saved ownership passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
