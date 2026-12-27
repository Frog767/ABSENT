const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit,a=firHomes[0],h=firHomes[1];g.foes=[];g.grace=80
 delete b.safehouse;for(const house of firHomes){const s=firState(house);delete s.visited;delete s.known;delete s.bedding;delete s.worktable;delete s.stove;delete s.water}
 if(knownShelterRows().length)throw Error('Unvisited shelters revealed')
 const old=firState(a),state=firState(h);k.items={};k.slots={};k.items.hidden={type:'fuel',place:'f01',left:0};b.safehouse=1;old.visited=true;old.stock={0:{scrap:2,food:1}};k.items.registerGear={type:'cloth',place:'f00',left:0};state.bedding=true;state.worktable=true;state.water={count:2};state.stove={until:b.minutes+45};b.cellarShelf=true;k.items.registerApple={type:'apple',place:cellarShelfPlace,left:0,until:b.minutes+60};recalcKit()
 const records=knownShelterRows();if(records.length!==2||records[0].id!==1||!records[0].home||records[0].water!==2||records[0].stove!==45||records[0].fruit!==1||!records[0].bedding||!records[0].work||records[1].load!==6||records[0].load!==0)throw Error('Known register facts wrong '+JSON.stringify(records))
 g.p=[0,0];markShelter(0,map);const w=supplyWaypoint();if(w[2]!=='SHELTER'||w[0]!==-20||w[1]!==a.z+4.5*a.dir||b.safehouse!==1)throw Error('Shelter route or remote claim wrong')
 advanceField(45);if(knownShelterRows()[0].stove!==0)throw Error('Heat failed to expire')
 save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]()
 if(knownShelterRows()[0].id!==1||supplyWaypoint()[2]!=='SHELTER')throw Error('Saved register or marker lost')
 clearSupplyBearing();if(supplyWaypoint())throw Error('Clear shelter waypoint failed')
 create(true);start(true);if(knownShelterRows().length)throw Error('Legacy register leaked')
 console.log('Shelter Register: known-only actual private shelter projects, stock load, former-address route, precise heat and saved marker passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
