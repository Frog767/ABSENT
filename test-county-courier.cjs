const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 function home(){g.p=[-8,-8];cx=g.p[0];cz=g.p[1];g.foes=[];g.cool=0;g.evade=0;stream()}
 create(true,true);start(true,true);home();const b=g.free;b.minutes=1200;b.helped=true;b.store.food=4;b.store.water=3;b.porch=true;b.countyInteriors={1:{0:{food:5,water:1}}}
 countyCourierMenu();choose('Orchard packing shed');choose('Request tinned meal');choose('Send June · spare meal');const t=b.trip
 if(t.kind!=='county-cache'||t.n!==0||t.requested!==5||b.store.food!==3||b.countyInteriors[1][0].food!==5||!t.pickup||t.back<=t.pickup)throw Error('Departure cost or premature stock movement')
 advanceField(t.pickup-b.minutes-1);if(t.picked||b.store.food!==3)throw Error('Pickup before arrival')
 const r=countyRoomAt(1);g.p=[r.x-.45,r.spots[0][1]];cx=g.p[0];cz=g.p[1];g.foes=[];stream()
 countyRoomSearch(countyRoomFocus());const prev=g.food;choose('Take tinned meal');choose('Take tinned meal');if(g.food!==prev+2||b.countyInteriors[1][0].food!==3)throw Error('Player could not retrieve stock before courier')
 advanceField(1);if(!t.picked||t.n!==3||b.countyInteriors[1][0].food!==0||b.store.food!==3)throw Error('Pickup ignored actual changed stock or delivered early')
 save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]();home()
 const loaded=g.free,trip=loaded.trip;if(!trip.picked||trip.n!==3)throw Error('Cargo not persisted')
 advanceField(trip.back-loaded.minutes);if(loaded.trip||loaded.store.food!==6||loaded.countyInteriors[1][0].food!==0)throw Error('Arrival lost or created extra items')
 advanceField(1);if(loaded.store.food!==6||countyCourierReady())throw Error('Duplicate arrival or same-day run permitted')
 loaded.minutes+=1440;loaded.store.water=4;loaded.countyInteriors[4]={0:{water:3}};countyCourierMenu();choose('Mercy Field aid station');choose('Request clean water');choose('Send June · spare bottle');const next=loaded.trip;next.calm=next.pickup+1;advanceField(next.back-loaded.minutes)
 if(loaded.store.water!==3||loaded.countyInteriors[4][0].water!==3||loaded.trip)throw Error('Observed danger fabricated pickup or cargo')
 create(true);start(true);home();diner();if(ui.innerHTML.includes('Cache collection'))throw Error('Legacy county collection leaked')
 console.log('County collection: finite spare-ration cost, distinct pickup/return, player retrieval conflict, saved in-transit cargo, actual locker deposit without porch bonus, daily limit, observed danger and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
