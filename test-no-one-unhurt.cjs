const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,site=2,r=countyRoomAt(site),w=countyContactWindow(site);b.minutes=(w.first-1)*1440+600;g.foes=[];g.grace=80;g.p=[r.x+1.48,r.z-2.14];cx=g.p[0];cz=g.p[1];g.kits=2;g.hunger=g.thirst=0;stream();countyDoorWrite(r,true,0)
 const rec=countyContactRecord(site,true),step=(range,dt)=>{const a=countyContactActor();g.foes=[{id:0,hp:2,p:[a.p[0]-range,a.p[1]],alert:5}];countyContactStep(dt)}
 for(let i=0;i<8;i++)step(2.2,.3)
 if(rec.injured)throw Error('Distant fear caused injury')
 for(let i=0;i<9;i++)step(.75,.3)
 if(!rec.injured||!Number.isFinite(rec.injuryAt)||!countyContactActor().injured||countyContactAidReady(site,rec,b))throw Error('Actual immediate injury or unsafe aid guard failed')
 rec.retreat=0;step(.75,.2);if(rec.retreat>.44*.2+1e-7)throw Error('Injured retreat not slower')
 g.foes=[];countyContactStep(.025);advanceField(4);g.p=countyContactActor().p.slice();if(!countyContactAidReady(site,rec,b))throw Error('Actual calm aid unavailable')
 const clock=b.minutes;countyContactTalk();const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!e||!actions[e[1]])throw Error('Missing '+label);actions[e[1]]()}
 const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Help injured survivor')),stale=actions[e[1]],p=g.p.slice();g.p=[0,0];stale();if(g.kits!==2||!rec.injured)throw Error('Remote aid succeeded')
 g.p=p;countyContactTalk();choose('Help injured survivor');if(g.kits!==1||b.minutes!==clock+5||rec.injured||rec.trust!==1||!rec.aided)throw Error('Actual aid ownership, time or trust failed')
 rec.injured=true;countyContactTalk();choose('Help injured survivor');if(g.kits!==0||rec.trust!==1||rec.injured)throw Error('Repeated aid generated trust')
 if(countyContactCareRows().length!==1||countyContactCareRows()[0].site!==2)throw Error('Known-only care record wrong')
 save();menu();const cont=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[cont[1]]();if(!g.free.countyContacts[2].aided||countyContactCareRows().length!==1)throw Error('Saved care state lost')
 console.log('No One Unhurt: actual sustained immediate threat (not distant fear), slower retreat, local finite aid and one-time trust, independent saved care passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
