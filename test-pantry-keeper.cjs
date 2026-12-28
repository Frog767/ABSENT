const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=p=>{g.p=p;cx=p[0];cz=p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 create(true,true);start(true,true);g.food=6;g.scrap=5;const b=g.free,k=b.kit,d=countyContactWindow(4),room=countyRoomAt(4);b.minutes=(d.first-1)*1440+600;at([room.x+.82,room.z-2.14]);fieldAction();choose('Share 1 tinned meal');choose('Trade 1 tinned meal');choose('Discuss joining Red Pine');choose('Agree to meet again');const rec=b.countyContacts[4];if(!rec.invited||b.inez)throw Error('Premature resident')
 choose('Leave');at([-8,-8]);k.items.inez1={type:'cloth',place:'pack',left:0};k.items.inez2={type:'cloth',place:'pack',left:0};const cloth=clothIds().length;recalcKit();pantrySupport();const t=b.minutes;choose('Fit pantry berth');if(!b.pantryCot||b.minutes!==t+30||g.scrap!==3||clothIds().length!==cloth-2)throw Error('Berth cost mismatch')
 at([room.x+.82,room.z-2.14]);fieldAction();choose('Invite Inez to diner');choose('Confirm invitation');if(!b.inez?.arrives||!rec.recruited||countyContactActor())throw Error('Duplicate contact');advanceField(120);at([-8,-8]);if(b.inez.arrives||!inezAtHome())throw Error('Arrival/actor absent')
 b.rations={enabled:true};b.len={work:false};b.dee={maintenance:false};b.rhea={work:false};b.noel={work:false};b.store.food=4;b.store.water=10;b.minutes=dayNumber()*1440+479;b.mech={installed:true,until:b.minutes+61};b.coldReserve={shared:true};for(let i=0;i<8;i++)k.items['roll-test-'+i]={type:'roll',place:freshShelf,left:0,until:b.minutes+100+i}
 if(tableForecast(b).rows.map(r=>r.name).join(',')!=='June,Len,Dee,Rhea,Noel,Inez')throw Error('Wrong six-person breakfast')
 advanceField(1);if(b.store.water!==4||b.store.food!==4||kitIds(freshShelf).length!==1||kitIds(coldShelf).join(',')!=='roll-test-6'||!b.inez.done.includes('Chilled one')||b.inezNotes.length!==1)throw Error('Pantry ownership or actual breakfast wrong '+JSON.stringify({s:b.store,r:b.inez,shelf:kitIds(freshShelf),cold:kitIds(coldShelf)}))
 inezWork();if(kitIds(coldShelf).length!==1)throw Error('Duplicate shift')
 b.coldReserve.shared=false;if(inezPlan(b).id)throw Error('Private cabinet used');b.coldReserve.shared=true;b.mech.until=b.minutes+14;if(inezPlan(b).id)throw Error('Insufficient power used');b.mech.until=b.minutes+60
 pantrySupport();choose('Pantry shift records');if(!ui.innerHTML.includes('Chilled one'))throw Error('Actual receipt invisible')
 save();menu();choose('Continue sandbox');if(!g.free.inez||!g.free.pantryCot||g.free.inezNotes.length!==1||kitIds(coldShelf).join(',')!=='roll-test-6')throw Error('Saved roster or item ownership lost')
 create(true);start(true);at([-8,-8]);diner();if(ui.innerHTML.includes('Pantry support'))throw Error('Legacy changed')
 console.log('Pantry Keeper: real trust, finite berth/arrival, sixth ordered breakfast, one exact oldest shared cold item, private/power protection, actual actor and saved shift passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
