const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text);return actions[row[1]]}
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];g.grace=60;const b=g.free,k=b.kit;b.filter=true;b.filterUsed=9;b.minutes=1070;b.nextRain=1080
 for(let i=0;i<3;i++)k.items['raw-test'+i]={type:'raw',place:'pack',left:0};recalcKit();const before=[g.water,b.store.water,rawBottles().length,b.minutes,b.filterUsed]
 waterStation();action('Treat carried batch')();const stale=action('Treat 3 carried portions')
 if(JSON.stringify([g.water,b.store.water,rawBottles().length,b.minutes,b.filterUsed])!==JSON.stringify(before))throw Error('Preview mutated')
 g.p=[0,0];stale();if(JSON.stringify([g.water,b.store.water,rawBottles().length,b.minutes,b.filterUsed])!==JSON.stringify(before))throw Error('Remote batch consumed')
 g.p=[-8,-7.1];waterStation();action('Treat carried batch')();action('Treat 3 carried portions')()
 const after=[g.water,b.store.water,rawBottles().length,b.minutes,b.filterUsed]
 if(JSON.stringify(after)!==JSON.stringify([before[0]+1,before[1]+2,before[2]-1,1085,12]))throw Error('Rain crossing not conserved '+after)
 const h=firHomes[0],s=firState(h);g.p=[-20,h.z];cx=-20;cz=h.z;stream();s.water={count:2,filter:true,used:3};const beforeHouse=[g.water,rawBottles().length,s.water.count,s.water.used,b.minutes]
 houseWaterMenu(h);const remote=action('Treat carried portion');g.p=[0,0];remote();if(JSON.stringify([g.water,rawBottles().length,s.water.count,s.water.used,b.minutes])!==JSON.stringify(beforeHouse))throw Error('Remote house treatment')
 g.p=[-20,h.z];houseWaterMenu(h);action('Treat carried portion')()
 const result=[g.water,rawBottles().length,s.water.count,s.water.used,b.minutes]
 if(JSON.stringify(result)!==JSON.stringify([beforeHouse[0]+1,beforeHouse[1]-1,2,4,beforeHouse[4]+15]))throw Error('House carried portion not conserved '+result)
 save();menu();action('Continue sandbox')();if(houseWaterCount(firState(h))!==2||houseFilterLeft(firState(h))!==0||rawBottles().length!==1||g.water!==result[0])throw Error('Saved filter lost')
 create(true);start(true);g.p=[-8,-7.1];g.free.filter=true;waterStation();if(ui.innerHTML.includes('Treat carried batch'))throw Error('Legacy altered')
 console.log('Water for the Walk: real carried batch preview, stale/remote rejection, partial treatment at rain, independent local charge/time/stock and saved state passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
