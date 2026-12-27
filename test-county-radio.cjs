const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=p=>{g.p=p;cx=p[0];cz=p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 create(true,true);start(true,true);g.water=8;g.scrap=4;g.parts=3;const b=g.free,d=countyContactWindow(2),room=countyRoomAt(2);b.minutes=(d.first-1)*1440+600;at([room.x+.82,room.z-2.14]);fieldAction();choose('Share 1 clean water');choose('Trade 1 clean water');choose('Discuss joining Red Pine');choose('Agree to meet again');const rec=b.countyContacts[2],until=rec.waitUntil
 choose('Leave');at([8,8]);countyRelayMenu();const time=b.minutes;choose('Fit contact relay');if(!b.relayRadio.fitted||b.minutes!==time+30||g.scrap!==2||g.parts!==2)throw Error('Relay fit mismatched')
 at([-8,-8]);b.mech={installed:true,until:b.minutes+35};countyRadioMenu();if(!countyRadioAllowed(2)||countyRadioAllowed(8)||countyRadioAllowed(2,true))throw Error('Unknown or premature calls')
 const pack=[g.food,g.water,g.scrap,g.parts,g.kits];let t=b.minutes;choose('Call Rhea');if(b.minutes!==t+10||powerLeft(b)!==25||countyRadioLast(2).status!=='Contact answered'||countyRadioAllowed(2)||!countyRadioAllowed(2,true))throw Error('First call not actual/time-limited')
 if(!countyRoomRecord(2).includes('Contact answered'))throw Error('Timestamp not on map')
 choose('Request one more day');if(rec.waitUntil!==until+1||!rec.radioExtended||countyRadioLast(2).status!=='Rendezvous extended'||powerLeft(b)!==15||countyRadioAllowed(2,true))throw Error('Rendezvous extension mismatch')
 if(JSON.stringify(pack)!==JSON.stringify([g.food,g.water,g.scrap,g.parts,g.kits])||b.rhea)throw Error('Remote creation or resource transfer')
 b.minutes=(until+1)*1440+600;b.mech.until=b.minutes+9;if(countyRadioAllowed(2))throw Error('Insufficient generator time')
 b.mech.until=b.minutes+20;countyRadioCall(2);if(countyRadioLast(2).status!=='No answer'||countyRadioLast(2).until!==null)throw Error('Expired contact answered')
 countyRadioRecords();if(!ui.innerHTML.includes('Rendezvous extended')||!ui.innerHTML.includes('No answer'))throw Error('History absent')
 save();menu();choose('Continue sandbox');if(g.free.relayRadio.log.length!==3||!g.free.countyContacts[2].radioExtended)throw Error('Call history lost')
 create(true);start(true);at([-8,-8]);diner();if(ui.innerHTML.includes('County radio')||g.free.relayRadio)throw Error('Legacy changes')
 console.log('County Signal: finite actual relay construction, known contact, power and daily cap, exact one-day rendezvous extension, expired silence, timestamped map/records and preserved legacy saves passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
