// Independent check of shipped static native layout (no authoring deps).
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const file=process.argv[2]||'annex-layout-v1.js',source=process.argv[3]||'annex-tiled.json'
const ctx=vm.createContext({})
vm.runInContext(fs.readFileSync(file,'utf8')+'\nthis.data=ABSENTAnnex;this.native=ABSENTAnnexUtil',ctx)
const d=JSON.parse(JSON.stringify(ctx.data)),W=d.width,H=d.height,N=W*H
assert.equal(d.width,13);assert.equal(d.height,11);assert.equal(d.cellMeters,2)
assert.deepEqual(d.floorStates,['dry','cracked','damp','rubble'])
for(const k of ['layout','floors','districts'])assert(d[k].length===H&&d[k].every(r=>r.length===W))
const grid=d.layout.join(''),floors=d.floors.join(''),districts=d.districts.join('')
const id=(x,y)=>x+y*W,inside=(x,y)=>x>=0&&x<W&&y>=0&&y<H
const pass=(x,y)=>inside(x,y)&&grid[id(x,y)]!=='#'
assert.equal(grid.length,N);assert.equal(grid.split('D').length-1,4)
assert([...grid].every(c=>['#','.','D'].includes(c)))
assert(d.layout[0]==='#'.repeat(W)&&d.layout.at(-1)==='#'.repeat(W))
assert(d.layout.every(r=>r[0]==='#'&&r.at(-1)==='#'))
// Tiled actual source provenance and exact tile/marker equivalence.
const raw=fs.readFileSync(source),map=JSON.parse(raw),struct=map.layers.find(l=>l.name==='Structure')
assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),d.sourceSHA)
assert.equal(struct.data.map(g=>['#','.','D'][g-1]).join(''),grid)
const objects=map.layers.find(l=>l.type==='objectgroup').objects
for(const a of [d.entry,d.serviceEnd]){const o=objects.find(o=>o.name===a.name);assert(o);assert.equal(o.x/map.tilewidth,a.x);assert.equal(o.y/map.tileheight,a.y);assert(pass(Math.floor(a.x),Math.floor(a.y)))}
const start=id(Math.floor(d.entry.x),Math.floor(d.entry.y))
const visited=new Set([start]),q=[start]
for(let n=0;n<q.length;n++){
 const i=q[n],x=i%W,y=Math.floor(i/W)
 for(const [u,v]of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]])if(pass(u,v)&&!visited.has(id(u,v))){visited.add(id(u,v));q.push(id(u,v))}
}
assert.equal(visited.size,75);assert.equal(visited.size,grid.replaceAll('#','').length)
assert(visited.has(id(Math.floor(d.serviceEnd.x),Math.floor(d.serviceEnd.y))))
// WFC adjacency constraints, verify actual used material output.
const allows=(a,b)=>a===3||b===3?(a===3?[0,1].includes(b):[0,1].includes(a)):a===2||b===2?(a===2?[1,2].includes(b):[1,2].includes(a)):true
let pairs=0
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const i=id(x,y)
 if(!pass(x,y)){assert.equal(floors[i],'-');assert.equal(districts[i],'-');continue}
 assert(/[0-3]/.test(floors[i]))
 for(const [u,v]of [[x+1,y],[x,y+1]])if(pass(u,v)){assert(allows(+floors[i],+floors[id(u,v)]));pairs++}
}
assert.equal(new Set(floors.replaceAll('-','')).size,4)
// D3-Delaunay Voronoi: polygons are closed/in bounds; assigned zone equals
// nearest seed by Euclidean distance, accepting exact ties.
assert.equal(d.zones.length,5);assert.equal(d.zoneNeighbors.length,5)
for(const z of d.zones){
 assert(z.polygon.length>=4)
 assert.deepEqual(z.polygon[0],z.polygon.at(-1))
 assert(z.polygon.every(([x,y])=>x>=0&&x<=W&&y>=0&&y<=H))
 const o=objects.find(a=>a.name===z.name);assert(o)
 assert.deepEqual(z.seed,[o.x/map.tilewidth,o.y/map.tileheight])
 assert(d.zoneNeighbors[z.id].length>=2)
 for(const n of d.zoneNeighbors[z.id])assert(d.zoneNeighbors[n].includes(z.id))
}
function nearestCheck(zone,x,y){
 const dist=d.zones.map(z=>Math.hypot(x-z.seed[0],y-z.seed[1]))
 assert(dist[zone]<=Math.min(...dist)+1e-7)
}
for(const i of visited)nearestCheck(+districts[i],i%W+.5,Math.floor(i/W)+.5)
// Poisson points are distinct safe locations, at least one in each non-transit
// room, spaced according to generator minimum, never in walls/passages/entry.
assert.equal(new Set(d.scatter.map(p=>p.id)).size,d.scatter.length)
assert(d.scatter.length>=4&&d.scatter.length<=6)
assert.equal(new Set(d.scatter.map(p=>p.district)).size,4)
for(let i=0;i<d.scatter.length;i++){
 const p=d.scatter[i];nearestCheck(p.district,p.x,p.y)
 assert.equal(grid[id(Math.floor(p.x),Math.floor(p.y))],'.')
 assert(Math.floor(p.y)!==5);assert(p.kind!=='transit')
 for(const [x,y]of [[p.x-.24,p.y],[p.x+.24,p.y],[p.x,p.y-.24],[p.x,p.y+.24]])assert(pass(Math.floor(x),Math.floor(y)))
 for(const z of [d.entry,d.serviceEnd])assert(Math.hypot(p.x-z.x,p.y-z.y)>=1.6-.002)
 for(let j=0;j<i;j++){const b=d.scatter[j];assert(Math.hypot(p.x-b.x,p.y-b.y)>=d.scatterMinSpacing-.002)}
}
// ROT masks: exactly one 18-byte mask per walkable tile, own cell visible,
// all visible within Chebyshev radius, occluding walls included but tiles
// behind wall along direct line from entry stay hidden.
const bit=(b,i)=>!!(b[i>>3]&(1<<(i&7)))
assert.equal(d.fov.length,N);const bytes=Math.ceil(N/8)
for(let i=0;i<N;i++){
 if(!visited.has(i)){assert.equal(d.fov[i],null);continue}
 const mask=Buffer.from(d.fov[i],'base64');assert.equal(mask.length,bytes);assert(bit(mask,i))
 for(let j=0;j<N;j++)if(bit(mask,j))assert(Math.max(Math.abs(i%W-j%W),Math.abs(Math.floor(i/W)-Math.floor(j/W)))<=d.fovRadius)
 for(let j=N;j<bytes*8;j++)assert(!bit(mask,j))
}
const entryMask=Buffer.from(d.fov[start],'base64')
assert(bit(entryMask,id(1,4)),'adjacent occluding wall visible')
assert(!bit(entryMask,id(1,3)),'floor hidden by wall')
assert(bit(entryMask,id(3,5)),'corridor through-line visible')
assert(!bit(entryMask,id(10,5)),'respect radius')
// Compare shipped pure browser helper against independent Buffer decoding;
// ensure actual world/local collision mapping and safe cache interaction.
const util=ctx.native,origin=[-2368,2432]
for(let i=0;i<N;i++){
 const xy=Array.from(util.world(origin,i%W+.5,Math.floor(i/W)+.5))
 assert.equal(util.index(origin,...xy),i)
 assert.deepEqual(Array.from(util.local(origin,...xy)),[i%W+.5,Math.floor(i/W)+.5])
 assert.equal(util.clear(origin,...xy),visited.has(i))
 if(!visited.has(i)){assert.equal(util.district(i),null);continue}
 assert.equal(util.district(i).id,+districts[i])
 const mask=Buffer.from(d.fov[i],'base64')
 for(let j=0;j<N;j++)assert.equal(util.visible(i,j),bit(mask,j))
 assert.deepEqual(Array.from(util.visibleCells(i)),Array.from({length:N},(_,j)=>j).filter(j=>bit(mask,j)))
}
for(const p of d.scatter){
 const wp=Array.from(util.world(origin,p.x,p.y))
 assert(util.clear(origin,...wp))
 const hits=util.nearbyCaches(origin,...wp)
 assert(hits.some(h=>h.cache.id===p.id))
 // Exact local entry is separate from all four resource candidates.
 const at=util.world(origin,d.entry.x,d.entry.y)
 assert.equal(util.nearbyCaches(origin,...at).length,0)
}
assert(!util.clear(origin,origin[0]+900,origin[1]))
console.log('ANNEX TEST PASS: exact Tiled source, 75 reachable cells, four passages,',pairs,'walkable WFC adjacencies, 5 verified Voronoi sectors,',d.scatter.length,'spaced cache points, ROT FOV occlusion and radius')
