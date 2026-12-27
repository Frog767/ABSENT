const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const press=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 create(true,true);start(true,true);g.p=[0,0];cx=0;cz=0;g.grace=60;g.foes=[];stream();g.free.patrolKey=patrolKey()
 const b=g.free;let seed=2166136261;for(const c of String(b.worldSeed||'county'))seed=Math.imul(seed^c.charCodeAt(0),16777619)
 let serial=1;while(Math.floor(hash(seed,serial*17)*10)<5)serial++;b.corpseSerial=serial-1
 const f={p:[0,1.12],home:[0,1.12],angle:0,hp:1,id:0,wait:0,alert:0,seen:null};g.foes=[f]
 g.lock=0;g.attackDir=Math.PI;g.impact=true;connect();if(f.hp!==0||!f.corpse||lootSnapshot(f.corpse.stock).total!==1)throw Error('Real attack did not produce exactly one deterministic find')
 f.fall=f.recoil=0;g.cool=0;g.evade=0;g.noise=0;g.quiet=true
 if(corpseFocus()!==f||fieldVerb()!=='Search body')throw Error('No physical search prompt')
 fieldAction();if(!scouting||scouting.body!==f)throw Error('Not real timed search')
 g.p=[.25,0];checkSearch();if(scouting||f.corpse.searched)throw Error('Movement did not cancel')
 g.p=[0,0];fieldAction();const oldSkill=skillCount('scavenging');g.t+=scouting.seconds+.02;checkSearch()
 if(!f.corpse.searched||skillCount('scavenging')!==oldSkill+1||mode!=='loot')throw Error('Search not credited exactly once')
 const key=Object.keys(goods).find(k=>f.corpse.stock[k]>0),quantity=g[key]||0;press('Take '+goods[key].toLowerCase())
 if(g[key]!==quantity+1||lootSnapshot(f.corpse.stock).total!==0||corpseFocus())throw Error('Loot duplicated or not removed')
 press('Leave');rememberPatrol();const oldId=f.corpse.id;g.p=[-512,256];cx=g.p[0];cz=g.p[1];stream();persistentSpawn()
 g.p=[0,0];cx=0;cz=0;stream();persistentSpawn()
 const dead=g.foes.find(a=>a.id===0);if(dead.hp||dead.corpse.id!==oldId||!dead.corpse.searched||lootSnapshot(dead.corpse.stock).total!==0)throw Error('Patrol revisit regenerated loot')
 const malformed=safeCorpseRecord({id:'body-1',at:3,searched:false,stock:{water:9,food:7,parts:99}});if(lootSnapshot(malformed.stock).total!==1)throw Error('Corrupt corpse duplicated supplies')
 const old={p:[0,1],hp:0,home:[0,1],id:1};g.foes=[old];if(corpseFocus())throw Error('Old dead agent retroactively generated stock')
 create(true);start(true);g.p=[0,0];g.foes=[{p:[0,1.1],home:[0,1.1],angle:0,hp:1,id:0,wait:0}];g.lock=0;g.attackDir=Math.PI;connect();if(g.foes[0].corpse||corpseFocus())throw Error('Legacy modified')
 console.log('What Remains: real hit creates finite corpse, physical timed noise/cancel, exactly-once scavenging, resource transfer, patrol revisit, old dead saves and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
