import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {produceWithPatches,applyPatches,enablePatches} from 'immer';import patch from 'fast-json-patch';import solver from 'javascript-lp-solver';import Graph from 'graphology';import metrics from 'graphology-metrics';import louvain from 'graphology-communities-louvain';import intervalTree from 'interval-tree-1d'
const root=path.resolve(process.argv[2]||'.'),require=createRequire(import.meta.url)
const source=fs.readFileSync(path.join(root,'test.cjs'),'utf8'),prefix=source.slice(0,source.indexOf('run(`'))
const fixture=String.raw`
create(true);start(true);g.foes.forEach(f=>f.hp=0);g.p=[-8,-7.1]
const b=g.free,records=[]
const scope=()=>JSON.parse(JSON.stringify({food:b.store.food,water:b.store.water,scrap:b.store.scrap,filterUsed:b.filterUsed,fence:b.security.fence.condition,refuse:b.hygiene.refuse,cleanedDay:b.hygiene.cleanedDay||0,done:b.len.done||'',missed:b.len.missed||0}))
for(const filter of [0,11])for(const fence of [0,2])for(const scrap of [1,3])for(const refuse of [0,2]){
 b.minutes=480;b.store={food:3,water:3,scrap,parts:0,kits:0};b.filter=true;b.filterUsed=filter;b.security={condition:3,fence:{condition:fence}};b.hygiene={bin:true,refuse};b.len={maintenance:true,work:false,guard:false}
 const before=scope(),plan=maintenancePlan(b).kind;residentMorning();const after=scope();records.push({before,after,plan})
}
b.minutes=479;b.store={food:3,water:3,scrap:1,parts:0,kits:0};delete b.filter;delete b.security;delete b.hygiene;b.nextRain=1000000;b.len={maintenance:true,work:false,guard:false};delete b.roundsOn;delete b.rations
const mornings=[];for(let i=0;i<4;i++){advanceField(i?1440:1);mornings.push({time:b.minutes,day:b.len.day,food:b.store.food,water:b.store.water,missed:b.len.missed})}
b.len={maintenance:true,work:false,guard:false,day:1,done:'Cleaned rain filter'};b.filter=true;b.filterUsed=0
const positions=[];for(let i=475;i<=575;i++){b.minutes=i;const p=lenAtHome();positions.push({minute:i,onDuty:!!p.onDuty,p:p.p,clear:clear(...p.p),animation:p.animation})}
const graph=ABSENTCommunity.communityNetwork({deals:{0:true,2:true,3:true,6:true,8:true},helped:true,len:'home',trip:false}).export()
console.log('__NATIVE__',JSON.stringify({records,mornings,positions,graph}))
`
let sample;const cwd=process.cwd();try{process.chdir(root);new Function('require','console',prefix+'\nrun('+JSON.stringify(fixture)+')')(require,{...console,log:(key,value)=>{if(key==='__NATIVE__')sample=JSON.parse(value)}})}finally{process.chdir(cwd)}
assert(sample)
enablePatches();let mutations=0,patchOps=0
for(const {before,after,plan} of sample.records){
 const original=JSON.stringify(before)
 const [next,ops,inverse]=produceWithPatches(before,d=>{d.food--;d.water--;d.missed=0;if(plan==='filter'){d.filterUsed=0;d.done='Cleaned rain filter'}else if(plan==='fence'){d.scrap--;d.fence++;d.done='Repaired reinforced fence'}else if(plan==='refuse'){d.refuse=0;d.cleanedDay=1;d.done='Cleared refuse station'}else d.done='Maintenance checked · no eligible job'})
 assert.deepEqual(next,after);assert.deepEqual(applyPatches(next,inverse),before);assert.equal(JSON.stringify(before),original);mutations+=ops.length
 const changes=patch.compare(before,after);const patched=patch.applyPatch(structuredClone(before),changes,true,true).newDocument;assert.deepEqual(patched,after);assert.deepEqual(patch.applyPatch(structuredClone(after),patch.compare(after,before),true,true).newDocument,before);patchOps+=changes.length
 const vars={rest:{priority:.01,job:1,scrap:0}}
 if(before.filterUsed>=10)vars.filter={priority:3,job:1,scrap:0}
 if(before.fence<2&&before.scrap>1)vars.fence={priority:2,job:1,scrap:1}
 if(before.refuse>=2)vars.refuse={priority:1,job:1,scrap:0}
 const ints=Object.fromEntries(Object.keys(vars).map(k=>[k,1])),result=solver.Solve({optimize:'priority',opType:'max',constraints:{job:{max:1},scrap:{max:Math.max(0,before.scrap-1)}},variables:vars,ints})
 assert(result.feasible);assert.equal(Object.keys(vars).find(k=>result[k]===1),plan)
}
const sand={window:{},console,observed:[]};vm.createContext(sand);vm.runInContext(fs.readFileSync(require.resolve('simjs'),'utf8'),sand);vm.runInContext(`const {Sim,Entity}=window.Sim;class Morning extends Entity{start(){let food=3,water=3,missed=0;for(let i=0;i<4;i++)this.setTimer(1+i*1440).done(()=>{const fed=food>0&&water>0;if(food>0)food--;if(water>0)water--;missed=fed?0:missed+1;observed.push({time:this.time()+479,day:i+1,food,water,missed})})}};const sim=new Sim();sim.addEntity(Morning,'Red Pine morning');sim.simulate(4322,30)`,sand);const observed=sand.observed
assert.equal(observed.length,4);for(const [i,row] of observed.entries()){const n=sample.mornings[i];assert.equal(row.time,n.time);assert.equal(i+1,n.day);assert.equal(row.food,n.food);assert.equal(row.water,n.water);assert.equal(row.missed,n.missed)}
const graph=Graph.from(sample.graph);const degree=metrics.centrality.degree(graph),density=metrics.graph.density(graph);assert.equal(Object.keys(degree).length,graph.order);assert(Math.abs(density-2*graph.size/(graph.order*(graph.order-1)))<1e-8)
const groups=louvain.detailed(graph,{randomWalk:false,rng:()=>.42});assert.deepEqual(Object.keys(groups.communities).sort(),graph.nodes().sort());assert(Number.isFinite(groups.modularity))
const tree=intervalTree([[480,569]]);for(const r of sample.positions){let hits=0;tree.queryPoint(r.minute,()=>{hits++});assert.equal(hits>0,r.onDuty);assert(r.clear,JSON.stringify(r))}
assert(sample.positions.some(r=>r.onDuty&&r.animation==='maintenance'));assert(sample.positions.some(r=>r.onDuty&&r.p[0]<-9.7))
const report={immer:{actualMaintenanceCases:sample.records.length,immutablePatches:mutations,exactInverse:true},fastJsonPatch:{actualMaintenanceCases:sample.records.length,operations:patchOps,exactReplayAndReverse:true},linearSolver:{actualMaintenancePriorityCases:sample.records.length,oneJob:true,reservePreserved:true},simjs:{actualNativeMorningEvents:sample.mornings,independentDiscreteEvents:observed},graphologyMetrics:{knownNodes:graph.order,knownEdges:graph.size,density,degree},louvain:{actualKnownGraphCommunityCount:groups.count,modularity:groups.modularity,knownNodesOnly:true,limitations:'Exploratory developer graph grouping, not new in-game factions or relationships.'},intervalTree:{actualVisibleScheduleMinutes:sample.positions.length,matched:true,clearPositions:true,distinctWorkPose:true}}
fs.writeFileSync(path.join(root,'tools/fourth-expansion/settlement-proof.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report))
