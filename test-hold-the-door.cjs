const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(1);g.p=[r.x,r.front+1.2];g.foes=[];g.grace=60;g.hunger=g.thirst=0;g.scrap=3;g.parts=2;cx=g.p[0];cz=g.p[1];stream()
 const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!e||!actions[e[1]])throw Error('Missing '+label);actions[e[1]]()}
 countyDoorWrite(r,true,0);const time=b.minutes;countyDoorMenu(r);choose('Fit door reinforcement')
 if(countyDoorBrace(r)!==2||g.scrap!==2||g.parts!==1||b.minutes!==time+20||clear(r.x,r.front))throw Error('Actual fit cost or collision wrong')
 const old=v;cursor=-1;v=[];drawCountyRoom(r,()=>{});const both=v.length
 const f={p:[r.x,r.front-.86],home:[r.x,r.front-4],hp:2,alert:0,seen:null,id:0};g.foes=[f]
 if(countyDoorBreach(f,.86)||countyDoorBrace(r)!==2)throw Error('Blind enemy damaged reinforcement')
 f.alert=5.5;f.seen=g.p.slice();if(!countyDoorBreach(f,.86)||countyDoorBrace(r)!==1||countyDoorState(r).wear||clear(r.x,r.front))throw Error('First hit not absorbed')
 v=[];drawCountyRoom(r,()=>{});if(v.length>=both)throw Error('Damaged plate remains visible');v=old
 g.foes=[];save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]();if(countyDoorBrace(r)!==1||countyDoorBrace(countyRoomAt(4)))throw Error('Independent saved reinforcement missing')
 countyDoorWrite(r,false,0);if(!clear(r.x,r.front)||countyDoorBrace(r)!==1)throw Error('Reinforced door could not open');countyDoorWrite(r,true,0);f.seen=g.p.slice();g.foes=[f];f.countyPound=0
 countyDoorBreach(f,.86);if(countyDoorBrace(r)||countyDoorState(r).wear)throw Error('Second layer not consumed')
 countyDoorBreach(f,.86);if(countyDoorState(r).wear!==1)throw Error('Original damage not resumed')
 countyDoorBreach(f,.86);countyDoorBreach(f,.86);if(!countyDoorState(r).broken||!clear(r.x,r.front))throw Error('Original breach/collision wrong')
 console.log('Hold the Door: actual local fit/time/material, observation-limited extra impacts, visible loss, saved independent layers, original traversal and breach passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
