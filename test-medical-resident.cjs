const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=(p)=>{g.p=p;cx=p[0];cz=p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 create(true,true);start(true,true);g.water=10;g.scrap=5;const b=g.free,d=countyContactWindow(2),room=countyRoomAt(2);b.minutes=(d.first-1)*1440+600;at([room.x+.82,room.z-2.14]);fieldAction();choose('Share 1 clean water');choose('Trade 1 clean water');choose('Discuss joining Red Pine');choose('Agree to meet again')
 const rec=b.countyContacts[2];if(!rec.invited||rec.waitUntil!==dayNumber()+3||b.rhea)throw Error('Invitation prematurely creates resident')
 choose('Leave');at([8,-7.1]);const k=b.kit;k.items.medTest1={type:'cloth',place:'pack',left:0};k.items.medTest2={type:'cloth',place:'pack',left:0};recalcKit();medicalSupport();const t=b.minutes;choose('Fit clinic berth');if(!b.medCot||b.minutes!==t+25||g.scrap!==3||clothIds().length!==1)throw Error('Berth cost mismatch')
 choose('Donate one clean cloth');if(medicalClothIds().length!==1||clothIds().length)throw Error('Donation not actual ownership')
 at([room.x+.82,room.z-2.14]);fieldAction();choose('Invite Rhea to clinic');choose('Confirm invitation')
 if(!b.rhea?.arrives||!rec.recruited||countyContactActor())throw Error('Recruit not real / duplicate contact')
 advanceField(90);if(b.rhea.arrives)throw Error('Arrival not processed')
 b.store.food=5;b.store.water=6;b.store.kits=0;b.rations={enabled:true};b.minutes=(dayNumber()-1)*1440+479
 if(!tableForecast(b).rows.some(q=>q.name==='Rhea'))throw Error('Forecast excludes resident')
 advanceField(1)
 if(b.store.food!==3||b.store.water!==3||b.store.kits!==1||medicalClothIds().length||b.rhea.done!=='Prepared one dressing'||b.rheaNotes.length!==1)throw Error('Breakfast/work not finite or duplicate')
 rheaWork();if(b.store.kits!==1)throw Error('Duplicate medical work')
 at([-8,-8]);medicalSupport();choose('Medical shift records');if(!ui.innerHTML.includes('Prepared one dressing'))throw Error('Shift not visible')
 // Shortages cause a real departure; no automatic work or new materials.
 for(let i=0;i<4;i++){b.store.food=0;b.store.water=0;b.minutes=(dayNumber())*1440+479;advanceField(1)}
 if(b.rhea||!b.countyContacts[2].departed||!b.rheaNotes.at(-1).outcome.includes('Left'))throw Error('Shortage consequences not persistent')
 save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]()
 if(g.free.rhea||!g.free.medCot||!g.free.countyContacts[2].recruited||g.free.rheaNotes.length!==5)throw Error('Community record lost or resident revived')
 create(true);start(true);at([-8,-8]);diner();if(ui.innerHTML.includes('Medical support')||g.free.rhea)throw Error('Legacy resident leaked')
 console.log('Medical resident: two-step trust/invitation, finite berth and donated cloth, actual timed arrival, forecast, ordered breakfast, reserve-aware daily dressing, shift records, shortage departure and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
