const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.foes=[];g.grace=90
 const samples=[];for(let x=-10;x<=10;x++)for(let z=-10;z<=10;z++){const key=x+','+z,p=countyPatrolPopulation(key);if(p.length<2||p.length>4||new Set(p).size!==p.length||JSON.stringify(p)!==JSON.stringify(countyPatrolPopulation(key)))throw Error('Bad deterministic roster');samples.push([key,p])}
 if(!samples.some(q=>q[1].length===2)||!samples.some(q=>q[1].length===3)||JSON.stringify(countyPatrolPopulation('0,0'))!=='[0,1,2,3]')throw Error('Population not varied or town changed')
 for(const q of districts){if(countyPatrolPopulation(patrolKey(q)).length!==4)throw Error('Named district altered')}
 const [key,roster]=samples.find(q=>q[1].length===2),center=key.split(',').map(n=>Number(n)*128)
 g.p=center;stream();persistentSpawn();if(JSON.stringify(g.foes.map(f=>f.id))!==JSON.stringify(roster)||JSON.stringify(b.patrols[key].population)!==JSON.stringify(roster))throw Error('Actual first discovery failed')
 const dead=g.foes[0].id;g.foes[0].hp=0;rememberPatrol()
 const next=samples.find(q=>q[0]!==key&&q[1].length===3)[0];g.p=next.split(',').map(n=>Number(n)*128);stream();persistentSpawn();g.p=center;stream();persistentSpawn()
 if(JSON.stringify(g.foes.map(f=>f.id))!==JSON.stringify(roster)||g.foes.find(f=>f.id===dead).hp!==0)throw Error('Revisit rerolled roster or restored dead body')
 b.minutes=b.patrols[key].refillAt;persistentSpawn();if(g.foes.length!==roster.length||g.foes.find(f=>f.id===dead).hp!==2)throw Error('Bounded actual refill')
 const old=samples.find(q=>q[0]!==key&&q[1].length===2)[0];g.p=old.split(',').map(n=>Number(n)*128);stream();spawn();b.patrols[old]={seen:b.minutes,refillAt:b.minutes+1000,foes:recordFoes()};persistentSpawn()
 if(g.foes.length!==4||b.patrols[old].population.length!==4)throw Error('Older saved population removed')
 save();menu();actions[0]();if(g.foes.length!==4||g.free.patrols[key].population.length!==2)throw Error('Population save/reload lost')
 console.log('Quiet Country: deterministic 2–4 roster, named and pre-existing four-slot preservation, real first discovery, dead/revisit/refill and persisted population passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
