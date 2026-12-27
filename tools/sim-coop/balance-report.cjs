/**
 * ABSENT developer-only balance report. Execute the current repository's own
 * deterministic seven-day survival fixture inside its existing VM harness.
 * No duplicate mechanic formula or hand-entered scenario results.
 * Usage: node balance-report.cjs /path/to/ABSENT [report.json]
 */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const crypto=require('node:crypto'),assert=require('node:assert/strict');
const ss=require('simple-statistics');
const repo=path.resolve(process.argv[2]||'.');
const out=process.argv[3]?path.resolve(process.argv[3]):null;
const test=fs.readFileSync(path.join(repo,'test.cjs'),'utf8');
const html=fs.readFileSync(path.join(repo,'index.html'),'utf8');
const actualCore=html.includes('vendor/game-core-v1.js')?fs.readFileSync(path.join(repo,'vendor/game-core-v1.js'),'utf8'):html
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const marker='// A seven-day resource-loop simulation with all existing survival systems.';
const endMarker="\nconsole.log('Seven-day established-community resource loop:";
const prefixEnd=test.indexOf('run(`');
const fixtureStart=test.indexOf('run(`',test.indexOf(marker));
const fixtureEnd=test.indexOf(endMarker,fixtureStart);
assert.ok(prefixEnd>0&&fixtureStart>prefixEnd&&fixtureEnd>fixtureStart,'Existing game fixture/harness changed; review markers before measuring.');
let prelude=test.slice(0,prefixEnd),fixture=test.slice(fixtureStart,fixtureEnd);
assert.ok(prelude.includes('function run(s)')&&prelude.includes('vm.createContext(ctx)'));
const markerSave='  save();menu();actions[0]();quiet();g.p=[-8,-7.1]';
assert.equal(fixture.split(markerSave).length,2,'Expected one existing nightly checkpoint.');
fixture=fixture.replace(markerSave,
 "  console.log('__ABSENT_BALANCE_SAMPLE__',JSON.stringify({day,hunger:g.hunger,thirst:g.thirst,fatigue:g.free.fatigue,hp:g.hp,stamina:g.stam??null,packFood:g.food,packWater:g.water,storeFood:stock().food,storeWater:stock().water,filter:filterLeft(g.free)}))\n"+markerSave);
const rows=[];let weekReserves=null;
const capture={...console,log:(key,...args)=>{
 if(key==='__ABSENT_BALANCE_SAMPLE__'){rows.push(JSON.parse(args[0]));return;}
 if(key==='Week-end reserves:'){weekReserves=args;return;}
 // Suppress unrelated debug logging; fixture assertions still throw.
}};
const cwd=process.cwd();
try{
 process.chdir(repo);
 // Seed only the VM RNG before game source initialization; production files are unchanged.
 prelude=prelude.replace('vm.createContext(ctx)',"vm.createContext(ctx)\nvm.runInContext('let __balanceSeed=29029; Math.random=()=>((__balanceSeed=Math.imul(1664525,__balanceSeed)+1013904223>>>0)/4294967296)',ctx)");
 const execute=new Function('require','console',prelude+'\n'+fixture);
 execute(require,capture);
}finally{process.chdir(cwd);}
assert.equal(rows.length,7,'Fixture must emit exactly seven daily samples.');
assert.deepEqual(rows.map(x=>x.day),[1,2,3,4,5,6,7]);
assert.ok(rows.every(r=>r.hp===3&&r.hunger<98&&r.thirst<95&&r.fatigue<70));
assert.ok(weekReserves&&weekReserves[0]===rows[6].packFood&&weekReserves[1]===rows[6].packWater);
const fields=['hunger','thirst','fatigue','packFood','packWater','storeFood','storeWater','filter'];
const round=n=>Math.round(n*1000)/1000;
const stats=Object.fromEntries(fields.map(field=>{
 const values=rows.map(r=>r[field]);assert.ok(values.every(Number.isFinite),field+' nonfinite sample');
 return[field,{mean:round(ss.mean(values)),median:round(ss.median(values)),min:round(ss.min(values)),max:round(ss.max(values)),populationSD:round(ss.standardDeviation(values)),q25:round(ss.quantile(values,.25)),q75:round(ss.quantile(values,.75))}];
}));
const report={fixture:'ABSENT existing seven-day established-community resource loop',sampleDefinition:'End of each existing sleep-8h checkpoint, before nightly save/reload. Established fixture has no further injected resources; local combat disabled and approach positions set by the existing test. Not live telemetric play or a forecast.',seed:29029,source:{testSha256:sha(test),indexSha256:sha(html),coreSha256:sha(actualCore)},daily:rows,summary:stats,weekEnd:{packFood:rows[6].packFood,packWater:rows[6].packWater,storeFood:rows[6].storeFood,storeWater:rows[6].storeWater,filter:rows[6].filter},limitations:'Only one seeded deterministic fixture scenario, not a statistical population or difficulty claim. Report is descriptive; no changes to game rates or balance.'};
const result=JSON.stringify(report,null,2)+'\n';
if(out)fs.writeFileSync(out,result);
console.log(result);
