// Actual Tiled-export + WFC + ROT.FOV + Poisson Disk + Voronoi authoring.
// No runtime library. Build from an original, editable Tiled map exported by
// Tiled CLI. All generated data uses local coordinates, not existing world.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import WFC from 'wavefunctioncollapse'
import * as ROT from 'rot-js'
import PoissonDiskSampling from 'poisson-disk-sampling'
import {Delaunay} from 'd3-delaunay'
import seedrandom from 'seedrandom'
const input=process.argv[2]||'annex-tiled.json',output=process.argv[3]||'annex-layout-v1.js'
const raw=fs.readFileSync(input),map=JSON.parse(raw)
const seed='absent-maintenance-annex-v1',W=map.width,H=map.height,N=W*H
assert.equal(map.orientation,'orthogonal');assert.equal(map.infinite,false);
assert.equal(map.tilewidth,map.tileheight)
const structure=map.layers.find(l=>l.type==='tilelayer'&&l.name==='Structure')
const authoredObjects=map.layers.find(l=>l.type==='objectgroup'&&l.name==='Access and district seeds').objects
assert(structure.data.length===N&&structure.data.every(n=>[1,2,3].includes(n)))
const grid=structure.data.map(gid=>['#','.','D'][gid-1])
const rows=arr=>Array.from({length:H},(_,y)=>arr.slice(y*W,(y+1)*W).join(''))
const id=(x,y)=>x+y*W,inside=(x,y)=>x>=0&&y>=0&&x<W&&y<H
const pass=(x,y)=>inside(x,y)&&grid[id(x,y)]!=='#'
function object(o){return {name:o.name,x:o.x/map.tilewidth,y:o.y/map.tileheight,tag:o.properties?.find(p=>p.name==='tag')?.value||''}}
const entry=object(authoredObjects.find(o=>o.name==='entry'))
const serviceEnd=object(authoredObjects.find(o=>o.name==='service-end'))
const seeds=authoredObjects.filter(o=>(o.type||o.class)==='District').map(object)
assert(seeds.length===5&&seeds.every(p=>pass(Math.floor(p.x),Math.floor(p.y))))
// Tiled owns walls, passages and explicit access. Verify every walkable cell
// reachable from entry. No stochastic floor variation can change collision.
const start=id(Math.floor(entry.x),Math.floor(entry.y)),visited=new Set([start]),queue=[start]
for(let at=0;at<queue.length;at++){
 const i=queue[at],x=i%W,y=Math.floor(i/W)
 for(const [a,b]of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]])if(pass(a,b)&&!visited.has(id(a,b))){visited.add(id(a,b));queue.push(id(a,b))}
}
assert(visited.size===grid.filter(c=>c!=='#').length)
assert(visited.has(id(Math.floor(serviceEnd.x),Math.floor(serviceEnd.y))))

// WAVE FUNCTION COLLAPSE: original 1x1 authoring-state tiles and actual
// adjacency constraints. Dry and cracked can border each other; damp may
// only border cracked/damp, rubble may only border dry/cracked. The WFC
// output is stored and used for floor material states, not collision.
const tileNames=['dry','cracked','damp','rubble']
const allows=(a,b)=>a===3||b===3?(a===3?[0,1].includes(b):[0,1].includes(a)):a===2||b===2?(a===2?[1,2].includes(b):[1,2].includes(a)):true
const constraints={tilesize:1,tiles:tileNames.map((name,i)=>({name,symmetry:'X',weight:[6,4,3,1][i],bitmap:[20+i*50,45,55,255]})),neighbors:[]}
for(let a=0;a<4;a++)for(let b=a;b<4;b++)if(allows(a,b))constraints.neighbors.push({left:tileNames[a],right:tileNames[b]})
let chosen=null,attempts=0
for(let attempt=0;attempt<40;attempt++){
 const model=new WFC.SimpleTiledModel(constraints,null,W,H,false)
 attempts++
 if(!model.generate(seedrandom(seed+':wfc:'+attempt)))continue
 const pixels=model.graphics(new Uint8Array(W*H*4))
 const a=Array.from({length:N},(_,i)=>(pixels[i*4]-20)/50)
 assert(a.every(n=>Number.isInteger(n)&&n>=0&&n<4))
 if(new Set(a.filter((_,i)=>grid[i]!=='#')).size<4)continue
 chosen=a;break
}
assert(chosen,'WFC failed bounded retries')
let pairChecks=0
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const i=id(x,y);for(const [a,b] of [[x+1,y],[x,y+1]])if(inside(a,b)){assert(allows(chosen[i],chosen[id(a,b)]),'WFC adjacency violated');pairChecks++}
}
const floor=chosen.map((v,i)=>grid[i]==='#'?'-':String(v))

// D3-DELAUNAY: actual nearest-seed Voronoi cells for district sectors.
// Named seed positions are authored in Tiled; the partition is derived,
// including corridor-border tiles. This tags each walkable tile and every
// scattered resource location without touching the structural layer.
const delaunay=Delaunay.from(seeds.map(o=>[o.x,o.y])),voronoi=delaunay.voronoi([0,0,W,H])
const round=v=>Math.round(v*1000)/1000
const zones=seeds.map((s,i)=>({id:i,name:s.name,kind:s.tag,seed:[s.x,s.y],polygon:Array.from(voronoi.cellPolygon(i),p=>p.map(round))}))
const districts=Array.from({length:N},(_,i)=>grid[i]==='#'?'-':String(delaunay.find(i%W+.5,Math.floor(i/W)+.5)))
const neighbors=Array.from({length:zones.length},(_,i)=>Array.from(delaunay.neighbors(i)).sort((a,b)=>a-b))

// POISSON DISK SAMPLING: deterministic spatial loot placement in the four
// rooms, preserving minimum Euclidean spacing even after filtering.
// Never use the door cells, return area or transit corridor; do not choose
// positions near walls. Use stable local keys, no amounts, item duplication,
// or mutable game RNG. Require at least one resource candidate in each room.
const minSpacing=2.3,validCandidate=p=>{
 const [x,y]=p,ix=Math.floor(x),iy=Math.floor(y)
 if(!inside(ix,iy)||grid[id(ix,iy)]!=='.'||iy===5)return false
 const d=delaunay.find(x,y)
 if(zones[d].kind==='transit')return false
 if(Math.hypot(x-entry.x,y-entry.y)<1.6||Math.hypot(x-serviceEnd.x,y-serviceEnd.y)<1.6)return false
 // A margin around solid neighbors prevents spots clipping into wall panels;
 // a 0.24-cell (~0.48m) circle must fit on passable authored cells.
 for(const [a,b]of [[x-.24,y],[x+.24,y],[x,y-.24],[x,y+.24]])if(!pass(Math.floor(a),Math.floor(b)))return false
 return true
}
let pool=null,scatterAttempt=0
for(let i=0;i<60;i++){
 scatterAttempt++
 const pds=new PoissonDiskSampling({shape:[W,H],minDistance:minSpacing,maxDistance:4.2,tries:35},seedrandom(seed+':scatter:'+i))
 const pts=pds.fill().filter(validCandidate).sort((a,b)=>a[1]-b[1]||a[0]-b[0])
 if(new Set(pts.map(p=>delaunay.find(...p))).size!==4)continue
 // Bounded cache count: one point per room, plus up to 2 more actual sampled
 // points. Pick deterministic first candidate in each room, then remaining.
 const pick=[]
 for(let zone=0;zone<4;zone++)pick.push(pts.find(p=>delaunay.find(...p)===zone))
 for(const p of pts)if(pick.length<6&&!pick.includes(p))pick.push(p)
 pool=pick.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);break
}
assert(pool,'Poisson candidate coverage failed bounded retries')
const scatter=pool.map(([x,y],i)=>{
 const d=delaunay.find(x,y)
 return {id:'annex-cache-'+(i+1),x:round(x),y:round(y),district:d,kind:zones[d].kind}
})

// ROT.JS: actual PreciseShadowcasting FOV with the same authored solid walls,
// including occluding walls in the returned map, radius in grid-cell units.
// Each walkable cell gets a tightly packed base64 visibility mask indexed by
// linear cell index. A runtime can OR it into an explored bitset after each
// cell transition without shipping ROT.js or doing any real-time recompute.
const radius=4,bytes=Math.ceil(N/8),fov=new ROT.FOV.PreciseShadowcasting(pass,{topology:8})
const masks=Array.from({length:N},(_,i)=>{
 if(grid[i]==='#')return null
 const b=Buffer.alloc(bytes)
 fov.compute(i%W,Math.floor(i/W),radius,(x,y,r,visibility)=>{
  if(inside(x,y)&&visibility>0){const j=id(x,y);b[j>>3]|=1<<(j&7)}
 })
 return b.toString('base64')
})
const sourceSHA=crypto.createHash('sha256').update(raw).digest('hex')
const payload={version:1,id:'blackwater-maintenance-annex-v1',name:'Maintenance Annex',seed,width:W,height:H,cellMeters:2,coordinates:'local grid units; centers at n+0.5',layout:rows(grid),entry,serviceEnd,floorStates:tileNames,floors:rows(floor),zones,districts:rows(districts),zoneNeighbors:neighbors,scatter,scatterMinSpacing:minSpacing,fovRadius:radius,fov:masks,sourceSHA}
const native=`
// Pure native helpers, authored for ABSENT. No runtime generator or codec.
const ABSENTAnnexUtil=Object.freeze((()=>{
 const d=ABSENTAnnex,W=d.width,H=d.height,M=d.cellMeters,S='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',cache=[]
 function world(origin,x,y){return [origin[0]+(x-W/2)*M,origin[1]+(y-H/2)*M]}
 function local(origin,x,z){return [(x-origin[0])/M+W/2,(z-origin[1])/M+H/2]}
 function index(origin,x,z){
  const p=local(origin,x,z),a=Math.floor(p[0]),b=Math.floor(p[1])
  return a<0||a>=W||b<0||b>=H?-1:a+b*W
 }
 function floor(i){return i>=0&&i<W*H&&d.layout[Math.floor(i/W)][i%W]!=='#'}
 function clear(origin,x,z,margin=.18){
  if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(margin)||margin<0||margin>M/2)return false
  for(const a of [-margin,0,margin])for(const b of [-margin,0,margin])if(!floor(index(origin,x+a,z+b)))return false
  return true
 }
 function mask(i){
  if(!floor(i))return null
  if(!cache[i]){
   const bytes=new Uint8Array(Math.ceil(W*H/8));let n=0,acc=0,bits=0
   for(const c of d.fov[i]){
    if(c==='=')break
    acc=(acc<<6)|S.indexOf(c);bits+=6
    if(bits>=8){bits-=8;bytes[n++]=(acc>>bits)&255}
   }
   cache[i]=bytes
  }
  return cache[i]
 }
 function visible(i,j){const b=mask(i);return !!(b&&j>=0&&j<W*H&&(b[j>>3]&(1<<(j&7))))}
 function visibleCells(i){const cells=[];for(let j=0;j<W*H;j++)if(visible(i,j))cells.push(j);return cells}
 function district(i){return floor(i)?d.zones[Number(d.districts[Math.floor(i/W)][i%W])]:null}
 function nearbyCaches(origin,x,z,r=1.6){
  if(!Number.isFinite(r)||r<0||r>3)return []
  const i=index(origin,x,z)
  if(!floor(i))return []
  return d.scatter.map(p=>({cache:p,world:world(origin,p.x,p.y)}))
   .filter(o=>Math.hypot(o.world[0]-x,o.world[1]-z)<=r&&visible(i,index(origin,...o.world)))
 }
 return {world,local,index,floor,clear,visible,visibleCells,district,nearbyCaches}
})());
`
fs.writeFileSync(output,'// Original ABSENT maintenance annex, offline authored/generated. See ANNEX_GENERATION_NOTICES.txt.\nconst ABSENTAnnex=Object.freeze('+JSON.stringify(payload)+');\n'+native)
console.log('Tiled source',sourceSHA,'grid',W,H,'reachable',visited.size,'door cells',grid.filter(c=>c==='D').length)
console.log('WFC',attempts,'attempts,',pairChecks,'verified neighbor pairs',tileNames.map((n,i)=>[n,floor.filter(x=>x===String(i)).length]))
console.log('Delaunay Voronoi',zones.length,'cells, zone sizes',zones.map(z=>districts.filter(x=>x===String(z.id)).length))
console.log('Poisson sampling',scatterAttempt,'attempts,',scatter.length,'points, 4 room coverage, min distance',minSpacing)
console.log('ROT precise shadowcasting',masks.filter(Boolean).length,'masks,',bytes,'bytes each, radius',radius)
