import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import b3 from 'behavior3js';import RAPIER from '@dimforge/rapier3d-compat';import {kmeans} from 'ml-kmeans';import {addDays,getMonth} from 'date-fns';import WebAudioEngine from 'web-audio-engine';
process.env.TZ='UTC';const root=path.resolve(process.argv[2]||'.'),require=createRequire(import.meta.url)
const t=fs.readFileSync(path.join(root,'test.cjs'),'utf8'),prefix=t.slice(0,t.indexOf('run(`'))
const native=String.raw`
create(true);start(true);g.foes.forEach(f=>f.hp=0)
const threat=[];const f=g.foes[0];g.p=[-4,-1]
for(const x of [-12,-7,-4,0,4,8])for(const flags of [{hp:0,wind:1},{hp:1},{hp:2,wind:1},{hp:2,charge:1},{hp:2,visiblePlayer:true},{hp:2,alert:2}]){
 Object.assign(f,{hp:0,wind:0,charge:0,visiblePlayer:false,alert:0,p:[x,-1]},flags);g.cool=g.evade=0
 threat.push({cool:false,evade:false,live:!!f.hp,near:dist(f.p,g.p)<12,wind:!!f.wind,charge:!!f.charge,visible:!!f.visiblePlayer,alert:!!f.alert,sight:sight(f.p,g.p),native:!!underPressure()})
}
g.cool=1;threat.push({cool:true,native:!!underPressure()});g.cool=0;g.evade=1;threat.push({evade:true,native:!!underPressure()});g.evade=0
const rooms=[]
for(const h of firHomes){const state=firState(h);for(const moved of [false,true]){
 state.moved={2:moved,4:moved};const pieces=firFurniture.map((_,i)=>firPiece(state,i).slice(0,4))
 const grid=[];for(let x=-3.5+.037;x<=3.5;x+=.19)for(let z=-3.0+.071;z<=3.0;z+=.19){if(Math.abs(x)<.33&&Math.abs(z)>.81)continue;grid.push({x,z,blocked:firSolid(x-22,h.z+z*h.dir)})}
 rooms.push({id:h.id,moved,pieces,grid})
}}
const calendar=Array.from({length:731},(_,day)=>climateProfile(day*1440).month)
console.log('__NATIVE__',JSON.stringify({threat,rooms,calendar}))
`
let sample;const cwd=process.cwd();try{process.chdir(root);new Function('require','console',prefix+'\nrun('+JSON.stringify(native)+')')(require,{...console,log:(key,val)=>{if(key==='__NATIVE__')sample=JSON.parse(val)}})}finally{process.chdir(cwd)}
assert(sample)
const condition=fn=>{const n=new b3.Condition();n.tick=t=>fn(t.target)?b3.SUCCESS:b3.FAILURE;return n}
const tree=new b3.BehaviorTree();tree.root=new b3.Priority({children:[condition(x=>x.cool||x.evade),new b3.Sequence({children:[condition(x=>x.live),condition(x=>x.near),new b3.Priority({children:[condition(x=>x.wind||x.charge||x.visible),new b3.Sequence({children:[condition(x=>x.alert),condition(x=>x.sight)]})]})]})]})
for(const row of sample.threat){const result=tree.tick(row,new b3.Blackboard())===b3.SUCCESS;assert.equal(result,row.native,JSON.stringify(row))}
await RAPIER.init();let collisionSamples=0
for(const room of sample.rooms){const world=new RAPIER.World({x:0,y:0,z:0});for(const [x,z,w,d] of room.pieces)world.createCollider(RAPIER.ColliderDesc.cuboid(w/2+.22,.5,d/2+.22).setTranslation(x,0,z));world.step();for(const p of room.grid){let blocked=false;world.intersectionsWithPoint({x:p.x,y:0,z:p.z},()=>{blocked=true;return false});assert.equal(blocked,p.blocked,JSON.stringify({room:room.id,moved:room.moved,...p}));collisionSamples++}world.free()}
const start=new Date(Date.UTC(2026,9,14));for(const [d,m] of sample.calendar.entries())assert.equal(getMonth(addDays(start,d))+1,m)
const raw=JSON.parse(fs.readFileSync(path.join(root,'tools/sim-coop/balance-report.json'),'utf8')).daily,fields=['hunger','thirst','fatigue','packFood','packWater','storeFood','storeWater','filter'],cols=fields.map(k=>raw.map(r=>r[k])),rows=raw.map((r,i)=>cols.map(c=>(c[i]-Math.min(...c))/Math.max(1,Math.max(...c)-Math.min(...c))))
const clusters=kmeans(rows,2,{seed:992,maxIterations:100});assert.equal(clusters.clusters.length,raw.length);assert.equal(new Set(clusters.clusters).size,2)
const wav=fs.readFileSync(path.join(root,'vendor/annex-draft-loop.wav'));assert.equal(wav.toString('ascii',0,4),'RIFF');const rate=wav.readUInt32LE(24),size=wav.readUInt32LE(40),pcm=new Float32Array(size/2);for(let i=0;i<pcm.length;i++)pcm[i]=wav.readInt16LE(44+i*2)/32768
const ctx=new WebAudioEngine.OfflineAudioContext(1,pcm.length+rate,rate),buffer=ctx.createBuffer(1,pcm.length,rate);buffer.getChannelData(0).set(pcm);const voice=ctx.createBufferSource(),gain=ctx.createGain();voice.buffer=buffer;voice.loop=true;gain.gain.value=.12;voice.connect(gain);gain.connect(ctx.destination);voice.start();const audible=(await ctx.startRendering()).getChannelData(0);let error=0;for(let i=0;i<audible.length;i++)error=Math.max(error,Math.abs(audible[i]-pcm[i%pcm.length]*.12));assert(error<.00001,error)
const report={behavior3:{actualThreatFixtures:sample.threat.length,allMatched:true},rapier:{actualFirFurnitureInteriorChecks:collisionSamples,originalAndMoved:true,allMatched:true},dateFns:{actualNativeCalendarDays:sample.calendar.length,allMatched:true},mlKmeans:{seed:992,actualFixture:'seven-day established-community balance report; exploratory only, no difficulty or telemetry claim',fields,days:raw.map((r,i)=>({day:r.day,cluster:clusters.clusters[i]})),centroids:clusters.centroids},webAudio:{actualOriginalAnnexWav:'vendor/annex-draft-loop.wav',rate,inputSamples:pcm.length,outputSamples:audible.length,expectedGain:.12,maximumError:error}}
fs.writeFileSync(path.join(root,'tools/third-expansion/native-proof-report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report))
