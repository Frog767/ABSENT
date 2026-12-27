import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(process.argv[2]||path.join(here,'../..')),req=createRequire(import.meta.url)
const dep=n=>import(req.resolve(n,{paths:[process.env.ABSENT_QUERY_DEPS||here]}))
const {Bench}=await dep('tinybench'),{default:Flatbush}=await dep('flatbush')
// Use the exact repository VM harness and original world generation, not
// a rewritten collision model. No production code or test source mutated.
const previous=process.cwd();process.chdir(root)
const harness=fs.readFileSync('test.cjs','utf8'),marker='\nrun(`create();start();'
const at=harness.indexOf(marker);assert(at>0)
const run=new Function('require',harness.slice(0,at)+'\nreturn run;')(req)
const cells=JSON.parse(run(`create(true);start(true);JSON.stringify([...districts.map(d=>[Math.round(d[0]/64),Math.round(d[1]/64)]),[-3,5],[0,9],[1,1],[-8,9]].map(([i,j])=>({i,j,blocks:buildCell(i,j).blocks})))`))
const pileLib=run('ABSENTPileSpatial')
process.chdir(previous)
let totalChecks=0
for(const c of cells){
 const blocks=c.blocks
 if(blocks.length){c.index=new Flatbush(blocks.length);for(const [x,z,r,s] of blocks)c.index.add(x-r,z-s,x+r,z+s);c.index.finish()}
 c.linear=(x,z)=>blocks.some(([a,b,r,s])=>Math.abs(a-x)<r&&Math.abs(b-z)<s)
 c.query=(x,z)=>!!c.index&&c.index.search(x,z,x,z).some(i=>{const [a,b,r,s]=blocks[i];return Math.abs(a-x)<r&&Math.abs(b-z)<s})
 c.points=Array.from({length:80},(_,i)=>[c.i*64+(i*17%64)-32+.07,c.j*64+(i*29%64)-32+.13])
 for(const [x,z,r,s] of blocks)c.points.push([x,z],[x-r,z],[x+r,z],[x,z-s],[x,z+s],[x-r+1e-5,z])
 for(const [x,z] of c.points){assert.equal(c.query(x,z),c.linear(x,z),'Static index parity');totalChecks++}
}
const points={};for(let i=0;i<1800;i++)points['p'+i]={p:[(i*131%700)-350,(i*113%703)-351]}
const pi=pileLib.buildPileIndex(points),q=Array.from({length:120},(_,i)=>[i*29%600-300,i*71%600-300,i%9+1])
const scan=(x,z,r)=>Object.keys(points).filter(id=>{const p=points[id].p;return Math.abs(p[0]-x)<=r&&Math.abs(p[1]-z)<=r})
for(const v of q)assert.equal(JSON.stringify(pileLib.nearbyPileIds(pi,...v)),JSON.stringify(scan(...v)))
const bench=new Bench({name:'ABSENT controlled query batches',time:100,warmupTime:50,iterations:14})
let checksum=0
bench.add('actual county static linear',()=>{for(const c of cells)for(const [x,z] of c.points)checksum+=c.linear(x,z)?1:0})
bench.add('actual county static Flatbush',()=>{for(const c of cells)for(const [x,z] of c.points)checksum+=c.query(x,z)?1:0})
bench.add('1800 saved pile fixture linear',()=>{for(const v of q)checksum+=scan(...v).length})
bench.add('1800 saved pile fixture KDBush',()=>{for(const v of q)checksum+=pileLib.nearbyPileIds(pi,...v).length})
await bench.run()
assert(checksum>0)
const timings=bench.tasks.map(t=>{assert.equal(t.result.state,'completed');return {name:t.name,meanBatchMs:+t.result.latency.mean.toFixed(5),samples:t.runs,meanBatchesPerSecond:+t.result.throughput.mean.toFixed(2)}})
const result={runtime:process.version,countyCells:cells.map(c=>({i:c.i,j:c.j,blocks:c.blocks.length})),staticChecks:totalChecks,pileChecks:q.length,timings,limitations:'Local Node CPU query batches only, not phone FPS or device benchmark. Actual original generated blocks paired with deterministic tests; pile points are controlled hypothetical heavy-save fixture. Existing runtime RBush collision unchanged; Flatbush is developer-only.'}
const file=process.argv[3]||path.join(here,'report.json');fs.writeFileSync(file,JSON.stringify(result,null,2)+'\n');console.log(result)
