const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free
 g.foes=[];g.grace=80;g.p=[0,0];b.countyVisits={1:true,2:true,3:true,4:true};b.countyRoofs={3:true};b.countyCots={1:true};b.countyWater={4:{count:2}};b.countyStoves={3:{until:b.minutes+45}};b.countyLamps={2:{charge:105,onAt:null},8:{charge:120,onAt:null}};b.countySleepLog={3:{start:b.minutes-120,end:b.minutes}}
 const rows=knownRegionalShelters(),r=rows.find(q=>q.site===3);if(rows.length!==4||r.roof!=='Patched'||r.stove!==45||r.sleep.end!==b.minutes||rows.some(q=>q.site===8))throw Error('Known facility records incorrect')
 const one=(filter,site)=>{const list=matchingRegionalRefuges(filter);if(list.length!==1||list[0].site!==site)throw Error('Bad filter '+filter)}
 one('cot',1);one('water',4);one('heat',3);one('charge',2);one('lamp',2)
 regionalFilterSession();refugeFilter='heat';panelTabs['refuge-register-shell']=1;shelterRegisterMenu(()=>{})
 const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!e||!actions[e[1]])throw Error('Missing '+label);actions[e[1]]()}
 choose('Refuge · South Mill');if(!ui.innerHTML.includes('45 min')||!ui.innerHTML.includes('Patched')||!ui.innerHTML.includes('Last road sleep'))throw Error('Actual detail missing')
 choose('Back to shelter register');const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Mark nearest matching refuge'));const stale=actions[e[1]]
 b.minutes+=46;stale();if(b.roomBearing||nearestRegionalRefuge('heat'))throw Error('Stale nearest marker allowed')
 refugeFilter='charge';shelterRegisterMenu(()=>{});choose('Mark nearest matching refuge');if(b.roomBearing!==2)throw Error('Nearest actual matching entrance was not marked')
 save();menu();const cont=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[cont[1]]();if(g.free.roomBearing!==2||nearestRegionalRefuge('charge').site!==2)throw Error('Waypoint or facility state lost')
 console.log('Refuge Directory: actual roof/heat/lamp/sleep records, known-only filters, expired stale route rejected, real nearest entrance and saved marker passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
