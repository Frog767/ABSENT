const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.foes=[];g.grace=80;g.p=[0,0];b.countyVisits={};b.countyInteriors={};if(knownRegionalShelters().length)throw Error('Unexplored regional sites revealed')
 b.countyVisits={2:true,3:true,4:true};b.countyInteriors={4:{2:{kits:1}},1:{0:{food:2}}};b.countyCots={4:true};b.countyWater={4:{count:2,filter:true,used:1}};b.countyDoors={4:{closed:true,wear:1}}
 const rows=knownRegionalShelters();if(rows.length!==3||rows[0].site!==4||rows.some(r=>r.site===3)||rows[0].load!==1||rows[0].searched!==1||rows[0].fixtures!==3||rows[0].reserve!==2||rows[0].filter!==2||rows[0].door!=='Shut · 2/3')throw Error('Actual known project record wrong '+JSON.stringify(rows))
 const old=b.safehouse;regionalShelterDetail(4,map);const choose=(label)=>{const a=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!a)throw Error('Missing '+label);actions[a[1]]()};choose('Mark regional entrance')
 if(b.roomBearing!==4||b.safehouse!==old||countyRoomBearing()[2]!=='ENTRANCE')throw Error('Known actual route or unchanged claim wrong')
 save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]()
 if(knownRegionalShelters()[0].filter!==2||g.free.roomBearing!==4)throw Error('Saved regional project record or marker wrong')
 create(true);start(true);if(knownRegionalShelters().length)throw Error('Legacy register leaked')
 console.log('Refuge Register: known roofed regional refuges, actual finite projects and searched stock, dedicated existing route and saved ownership passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
