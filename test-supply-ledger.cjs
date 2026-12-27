const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.p=[-8,-8];g.foes=[];g.grace=80;b.store.food=2;b.store.water=1;b.stock[0]={food:3};b.countyInteriors={2:{0:{water:4}}};b.caches={4:{bag:{water:2},left:1}};b.bags={1:{parts:2}};firState(firHomes[0]).stock={4:{scrap:3}};b.vehicle={roadReady:true,site:7,cargo:{water:2}};k.piles.pStored={p:[0,3],stock:{food:1},kind:'storageCrate',containerId:'crate-a'};k.items.ledgerItem={type:'berries',place:'pStored',left:0,until:b.minutes+100};k.items.ledgerFresh={type:'roll',place:freshShelf,left:0,until:b.minutes+100}
 const before=JSON.stringify(b),rows=supplyLedgerRows(b);if(JSON.stringify(b)!==before)throw Error('Ledger mutated saved stock')
 const ids=rows.map(q=>q.id);for(const id of ['locker','town:0','county:2:0','cache:4','bag:1','house:0:4','vehicle','pile:pStored','fresh'])if(!ids.includes(id))throw Error('Missing actual storage '+id)
 if(ids.includes('county:2:1')||ids.includes('county:3:0')||ids.includes('house:1:4')||ids.includes('town:1'))throw Error('Unsearched supplies leaked')
 const waters=rows.filter(q=>supplyLedgerMatch(q,'water'));if(waters.reduce((n,q)=>n+supplyLedgerCount(q,'water'),0)!==9||waters.length!==4)throw Error('Wrong aggregate water')
 if(rows.find(q=>q.id==='pile:pStored').items[0].name!=='Foraged berry portion')throw Error('Individual item not represented')
 supplyLedgerMenu('water',county);if(!ui.innerHTML.includes('Recorded units')||!ui.innerHTML.includes('Signal Hill service hut'))throw Error('Filter UI missing')
 const target=rows.find(q=>q.id==='county:2:0');markSupplyLocation(target);if(supplyWaypoint().slice(0,2).join(',')!==target.p.join(',')||JSON.stringify(b.countyInteriors)!==JSON.stringify({2:{0:{water:4}}}))throw Error('Waypoint transferred or changed stock')
 save();menu();choose('Continue sandbox');if(supplyWaypoint().slice(0,2).join(',')!==target.p.join(','))throw Error('Waypoint not saved')
 const v=supplyLedgerRows().find(q=>q.id==='vehicle');markSupplyLocation(v);g.free.vehicle.site=4;if(supplyWaypoint().slice(0,2).join(',')!==vehicleParking(4).join(','))throw Error('Vehicle waypoint stranded')
 clearSupplyBearing();if(supplyWaypoint())throw Error('Clear failed')
 create(true);start(true);if(supplyLedgerRows().length||supplyWaypoint())throw Error('Legacy ledger leaked')
 console.log('Supply Ledger: exact known storage counts, no unsearched reveal, no mutation, individual items, actual persistent building target and moving sedan waypoint, legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
