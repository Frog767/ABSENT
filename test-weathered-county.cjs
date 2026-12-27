const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const oldSeed=seed,oldV=v;cursor=-1;v=[]
 let kinds=new Set(),nTotal=0
 for(const [i,j] of [[1,0],[0,1],[4,4],[-3,6]])for(const t of [0,1]){
  const items=countyRoadDetails(i,j,t),main=(t?j:i)%4===0,edge=main?3:1.45,crossing=(t?i:j)%4===0?3.55:1.95
  if(JSON.stringify(items)!==JSON.stringify(countyRoadDetails(i,j,t)))throw Error('Decoration changed on replay')
  for(const o of items){kinds.add(o.kind);const along=Math.abs(t?o.x-i*64:o.z-j*64),across=Math.abs(t?o.z-j*64:o.x-i*64);if(along<crossing+.9||along>31)throw Error('Junction or seam encroachment');if(o.kind==='grass'&&across<edge+1.2||o.kind==='verge'&&across<edge+.8||o.kind==='repair'&&(!main||across>2.2))throw Error('Roadside placement incorrect')}
  v=[];drawCountyRoadDetails(i,j,t);if(!v.length||v.length>12000||v.some(n=>!Number.isFinite(n)))throw Error('Invalid or excessive geometry '+i+','+j+','+t+': '+v.length)
  nTotal+=v.length
 }
 if(kinds.size!==3||seed!==oldSeed||nTotal===0)throw Error('RNG or terrain types changed')
 for(let site=1;site<=8;site++){
  const r=countyRoomAt(site),h=countyHatchPoint(r)
  for(const o of countyFoundationGrowth(r)){if(countyRoomZone(site,o.x,o.z,0)||h&&dist([o.x,o.z],h)<1.25)throw Error('Growth obstructs room')}
  v=[];drawCountyFoundationGrowth(r);if(!v.length||v.some(n=>!Number.isFinite(n)))throw Error('Bad foundation mesh')
 }
 if(Object.keys(g.free.countyInteriors||{}).length||seed!==oldSeed)throw Error('Decorative objects changed supply or RNG')
 v=oldV
 console.log('Weathered County: bounded native deterministic actual meshes, three visual types, clear junctions and hatches, unchanged RNG and supplies passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
