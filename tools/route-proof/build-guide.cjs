'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_ROUTE_DEPS||__dirname]})),PF=dep('pathfinding'),simplify=dep('simplify-js'),SAT=dep('sat')
const root=path.resolve(process.argv[2]||path.join(__dirname,'../..')),read=f=>fs.readFileSync(path.join(root,f),'utf8')
const {d,u,n}=vm.runInNewContext(read('vendor/annex-layout-v1.js')+'\n'+read('vendor/annex-nav-v1.js')+'\n;({d:ABSENTAnnex,u:ABSENTAnnexUtil,n:ABSENTAnnexNav})')
const w=d.width,origin=[-2368,2432],matrix=d.layout.map(line=>[...line].map(c=>c==='#'?1:0)),grid=new PF.Grid(w,d.height,matrix),finder=new PF.AStarFinder({diagonalMovement:PF.DiagonalMovement.Never})
const routes={},audit={gridRoutes:0,oldWaypoints:0,newWaypoints:0,simplified:0,clearSamples:0,satQueries:0}
function clearPath(p){
 for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],N=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/.02))
  for(let j=0;j<=N;j++){const x=a.x+(b.x-a.x)*j/N,y=a.y+(b.y-a.y)*j/N;audit.clearSamples++;if(!u.clear(origin,...u.world(origin,x,y)))return false}
 }return true
}
for(const [key,bucket] of Object.entries(n.routes)){
 const at=Number(key),x=at%w,y=Math.floor(at/w);assert(u.floor(at));routes[key]=bucket.map((flat,i)=>{
  const c=d.scatter[i],target=[Math.floor(c.x),Math.floor(c.y)]
  const found=finder.findPath(x,y,...target,grid.clone());assert(found.length>0&&found.every(([a,b])=>u.floor(b*w+a)));audit.gridRoutes++
  const pts=[{x:x+.5,y:y+.5}];for(let j=0;j<flat.length;j+=2)pts.push({x:flat[j],y:flat[j+1]})
  const short=simplify(pts,.075,true);let final=pts
  if(short.length<pts.length&&clearPath(short)){final=short;audit.simplified++}
  audit.oldWaypoints+=pts.length-1;audit.newWaypoints+=final.length-1
  assert.deepEqual(final[final.length-1],pts[pts.length-1]);return final.slice(1).flatMap(p=>[p.x,p.y])
 })
}
assert.equal(audit.gridRoutes,300);assert(audit.simplified>0&&audit.newWaypoints<audit.oldWaypoints)
// Independent SAT geometry oracle over actual game open/closed shutter
// collision, excluding exact edge points (native strict interior semantics).
const prior=process.cwd();process.chdir(root);const harness=read('test.cjs'),marker='\nrun(`create();start();',off=harness.indexOf(marker);assert(off>0)
const run=new Function('require',harness.slice(0,off)+'\nreturn run;')(require)
run('create(true);start(true);g.foes=[];g.free.garageShutter={installed:true,closed:false}')
const rect=new SAT.Box(new SAT.Vector(8-1.19,11.19-.28),2.38,.56).toPolygon()
for(let i=0;i<27;i++)for(let j=0;j<21;j++){
 const x=6.75+i*.0973,z=10.19+j*.0971
 const {open,closed}=run(`g.free.garageShutter.closed=false;var a=clear(${x},${z});g.free.garageShutter.closed=true;({open:a,closed:clear(${x},${z})})`)
 const hit=SAT.pointInPolygon(new SAT.Vector(x,z),rect)
 assert.equal(closed,open&&!hit,'native shutter collision mismatch');audit.satQueries++
}
process.chdir(prior)
const source='// Simplified Recast guide routes, generated and native-collision checked by tools/route-proof/build-guide.cjs.\nconst ABSENTAnnexGuideRoutes=Object.freeze('+JSON.stringify({sourceSHA:crypto.createHash('sha256').update(read('vendor/annex-nav-v1.js')).digest('hex'),routes})+');\n'
const out=path.join(root,'vendor/annex-guide-v1.js');if(process.argv.includes('--check'))assert.equal(fs.readFileSync(out,'utf8'),source);else fs.writeFileSync(out,source)
fs.writeFileSync(path.join(__dirname,'report.json'),JSON.stringify(audit,null,2)+'\n');console.log('PathFinding connectivity, collision-safe Simplify.js guide and independent SAT shutter proof:',audit)
