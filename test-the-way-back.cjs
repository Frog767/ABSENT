const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.foes=[];g.grace=90
 g.p=[20,1];g.dog=[18,4.98];const b=g.free;b.penny={joined:true,follow:false,needs:{hunger:20,thirst:30}}
 const before=JSON.stringify([g.p,g.dog,g.food,g.water,b.minutes])
 b.bearing=0;b.localWalk='point-1';g.pin=2;b.roomBearing=2
 countyPennyMenu();pick('Mark Penny')()
 if(JSON.stringify([g.p,g.dog,g.food,g.water,b.minutes])!==before||g.pin!=null||b.bearing!=null||b.roomBearing!=null||b.localWalk!=null||!validPennyBearing()||supplyWaypoint()[2]!=='PENNY'||!path.length)throw Error('Marker changed travel or competing waypoints')
 const stored=JSON.stringify(b.supplyBearing);save();menu();actions[0]()
 if(JSON.stringify(g.free.supplyBearing)!==stored||!validPennyBearing()||!path.length)throw Error('Marker save and local route restore')
 countyPennyMenu();pick('Clear Penny')();if(g.free.supplyBearing||supplyWaypoint())throw Error('Explicit clear')
 pick('Mark Penny')();g.dog[0]+=1;restorePennyBearing();if(g.free.supplyBearing||supplyWaypoint())throw Error('Stale fixed point cleared')
 g.dog=[18,4.98];countyPennyMenu();pick('Mark Penny')();g.p=[18,4];restorePennyBearing();if(g.free.supplyBearing||!countyDogNear())throw Error('Visible physical arrival clears')
 g.p=[20,1];g.free.penny.follow=true;countyPennyMenu();if(ui.innerHTML.includes('Mark Penny'))throw Error('Following animal live tracker')
 console.log('The Way Back: explicit snapshot, no travel/resource effects, conflicting waypoint replacement, save/restore, removal, stale and visibility guard passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
