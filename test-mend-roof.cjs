const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(3);g.p=[r.x,r.z-1];g.foes=[];g.grace=80;g.hunger=0;g.thirst=0;g.scrap=4;g.parts=2
 b.kit.items.roofClothA={type:'cloth',place:'pack',left:0};b.kit.items.roofClothB={type:'cloth',place:'pack',left:0};recalcKit()
 if(r.roofed||countyWeatherCovered()||countyRoofRepairReason(3,b)!=='Secure the openings first')throw Error('Unsecured roof project')
 countyDoorWrite(r,true,0);const clock=b.minutes,food=g.food,water=g.water
 const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!e||!actions[e[1]])throw Error('Missing '+label);actions[e[1]]()}
 countyRoomMenu(r);choose('Mend roof');const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Mend roof'));const stale=actions[e[1]]
 g.p=[0,0];stale();if(g.scrap!==4||g.parts!==2||b.countyRoofs||b.minutes!==clock)throw Error('Remote stale quote spent resources')
 g.p=[r.x,r.z-1];countyRoomMenu(r);choose('Mend roof');choose('Mend roof')
 const patched=countyRoomAt(3);if(!patched.roofed||!patched.patched||!countyWeatherCovered()||g.scrap!==1||g.parts!==1||b.kit.items.roofClothA||b.kit.items.roofClothB||Math.abs(b.minutes-clock-60)>1e-7||g.food!==food||g.water!==water)throw Error('Actual roof cost, cover or time wrong')
 if(countyRestReason(patched,15)||countyRoomAt(5).roofed||countyRoomAt(7).roofed||!knownRegionalShelters().some(row=>row.site===3)||!countyRoomRecord(3).includes('Patched roof'))throw Error('Rest gate, refuge register or independence broken')
 const old=v;cursor=-1;v=[];countyRoofline(patched);if(v.length<300||v.some(n=>!Number.isFinite(n)))throw Error('No actual patchwork roof geometry');v=old
 countyRoomMenu(patched);if(!ui.innerHTML.includes('Road rain collector')||!ui.innerHTML.includes('Fit roadside cot')||ui.innerHTML.includes('Mend roof · 3 scrap'))throw Error('Project eligibility broken')
 save();menu();const cont=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[cont[1]]();if(!countyRoomAt(3).patched||countyRoomAt(5).patched)throw Error('Repair lost on save')
 console.log('Mend the Roof: genuine local resource/time project, stale remote guard, coverage, rest, future projects, actual roof geometry and independent saved refuge passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
