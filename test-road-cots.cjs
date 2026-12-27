const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit,site=4,r=countyRoomAt(site),p=countyCotPoint(r);g.foes=[];g.grace=80;g.p=[p[0]+1,p[1]];cx=g.p[0];cz=g.p[1];b.countyDoors={[site]:{closed:true,wear:0}};g.hunger=g.thirst=0;g.scrap=1;b.fatigue=50
 k.items.cotCloth1={type:'cloth',place:'pack',left:0};k.items.cotCloth2={type:'cloth',place:'pack',left:0};recalcKit();stream()
 if(!countyCotFitReady(r,b)||!clear(...p))throw Error('Actual cot construction fixture unavailable')
 const before=b.minutes,n=clothIds().length;countyCotFit(r,b)
 if(!b.countyCots[site]||g.scrap!==0||clothIds().length!==n-2||b.minutes!==before+25||clear(...p)||countyCotRate(r)!==1.25)throw Error('Exact fitting/collision wrong')
 const choose=(label)=>{const a=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!a)throw Error('Missing '+label);actions[a[1]]()}
 const fat=b.fatigue;choose('Rest 30 min');choose('Rest here')
 if(Math.abs(b.fatigue-(fat-100/480*1.25*30))>1e-7)throw Error('Actual rest bonus incorrect')
 g.p=[r.x+.6,r.z+1.5];if(countyCotRate(r)!==1)throw Error('Remote cot bonus leaked')
 if(!countyRoomRecord(site).includes('Road cot fitted')||b.safehouse===site)throw Error('County cot register/claim wrong')
 const ruined=countyRoomAt(3);g.p=countyCotPoint(ruined);if(countyCotFitReady(ruined,b))throw Error('Ruined roof cot allowed')
 save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]()
 if(!g.free.countyCots[site]||g.free.countyCots[3])throw Error('Saved cot ownership wrong')
 create(true);start(true);if(countyCotRate(r)!==1)throw Error('Legacy rest bonus leaked')
 console.log('Road Cots: actual local finite materials/time/collision, improved near-cot rest, remote/ruined roof guard and saved regional ownership passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
