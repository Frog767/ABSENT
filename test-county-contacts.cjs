const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=(site,day)=>{const r=countyRoomAt(site);g.free.minutes=(day-1)*1440+600;g.p=[r.x+.82,r.z-2.14];cx=g.p[0];cz=g.p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream();return r}
 create(true,true);start(true,true);g.water=7;g.food=7;let last=0
 for(const site of [2,3,4,8]){const dates=countyContactWindow(site);if(dates.first<=last||dates.last!==dates.first+1)throw Error('Not rare/staggered');last=dates.last}
 const dates=countyContactWindow(2),r=at(2,dates.last+1);if(countyContactActor())throw Error('Outside window contact exists')
 at(2,dates.first);if(countyContactNear()?.def.name!=='Rhea'||g.free.countyContacts||fieldVerb()!=='Talk to Rhea')throw Error('Physical rare contact or read-only presence failed')
 fieldAction();const rec=g.free.countyContacts[2],w=g.water,k=g.kits
 choose('Share 1 clean water');if(g.water!==w-1||rec.pack.water!==1||!rec.helped)throw Error('Aid not conserved')
 choose('Trade 1 clean water');if(g.water!==w-2||g.kits!==k+1||rec.pack.water!==2||rec.pack.kits!==0||rec.trust!==2)throw Error('Barter not conserved')
 if(ui.innerHTML.includes('Trade 1 clean water')||ui.innerHTML.includes('Share 1 clean water'))throw Error('Repeated gift or trade')
 choose('Ask about shelter');if(!rec.rumor||countyRoomKnown(1)||!countyRoomRecord(1).includes('Reported shelter'))throw Error('Rumor falsely verified site')
 choose('Leave');save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]();at(2,dates.first)
 if(!g.free.countyContacts[2].dealt||countyContactRecord(2).pack.kits!==0||!countyContactRecord(2).rumor)throw Error('Contact record lost')
 const d=countyContactWindow(3),s=at(3,d.first);fieldAction()
 const before=g.food;g.p=[0,0];choose('Trade 1 tinned meal');if(g.food!==before||countyContactRecord(3).dealt)throw Error('Remote stale trade')
 at(3,d.first);const a=countyContactActor(),f={p:[a.p[0],a.p[1]-.5],hp:2};g.foes=[f];countyContactStep(.1)
 if(!countyContactRecord(3).scaredUntil||countyContactNear())throw Error('Threat did not suppress contact')
 countyDoorWrite(s,true,0);for(let i=0;i<8;i++){g.free.minutes+=.5;countyContactStep(.1)};if(countyContactRecord(3).departed)throw Error('Contact escaped through shut door')
 countyDoorWrite(s,false,0);g.free.minutes+=1;countyContactStep(.1);if(!countyContactRecord(3).departed||countyContactActor())throw Error('Sustained observed threat did not cause retreat with open escape')
 create(true);start(true);if(countyContactActor()||g.free.countyContacts)throw Error('Legacy contact isolation')
 console.log('Rare county contacts: deterministic staggered windows, physical interaction, finite aid/trade, observed-only rumor, persistent choices, stale rejection, threat/escape behavior and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
