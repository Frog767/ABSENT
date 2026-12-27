const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const load=['field-salvage','garden-tray'].map(n=>"vm.runInContext(fs.readFileSync('vendor/"+n+"-v1.js','utf8'),ctx)").join('\n')
const test=String.raw`
create(true);start(true);g.foes.forEach(f=>f.hp=0)
const counts={scrap:0,parts:0,empty:0};for(let i=0;i<10000;i++){const r=ABSENTSalvage.roll('fixture-'+i);if(r!==ABSENTSalvage.roll('fixture-'+i))throw Error('unstable seed');counts[r]++}
if(Math.abs(counts.scrap/10000-.55)>.025||Math.abs(counts.parts/10000-.18)>.025||Math.abs(counts.empty/10000-.27)>.025)throw Error('weights '+JSON.stringify(counts))
g.p=districts[5].slice(0,2);stream();g.p=crate(here());g.foes=[];const site=here(),before=[g.free.minutes,g.scrap,g.parts];roadSalvageMenu(site)
const act=actions[1];if(!act)throw Error('available false');act();const r=g.free.roadSalvage.result,after=[g.free.minutes,g.scrap,g.parts]
if(after[0]!==before[0]+15||after[1]!==before[1]+(r==='scrap')||after[2]!==before[2]+(r==='parts')||actions[1])throw Error('finite time and reward')
act();if(g.free.minutes!==after[0]||g.scrap!==after[1]||g.parts!==after[2])throw Error('stale action repeated')
save();menu();actions[0]();g.p=crate(here());roadSalvageMenu(here());if(actions[1]||g.free.roadSalvage.result!==r)throw Error('replayed after save')
if(ABSENTGardenTray.f.length!==28||ABSENTGardenTray.v.some(v=>v.some(x=>!Number.isFinite(x))))throw Error('tray mesh')
console.log('Weighted 10,000 seeds, deterministic one-time salvage, time/accounting, stale action and reload; JSCAD 28-triangle mesh passed')
`
new Function('require','console',prefix+'\n'+load+'\nrun('+JSON.stringify(test)+')')(require,console)
