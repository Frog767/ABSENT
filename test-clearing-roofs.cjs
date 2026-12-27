const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const oldSeed=seed,realPine=pineSprite,realOak=oakSprite,realScale=countyCanopyScale,realGround=countyGroundClear
 let records=[],removed=0,narrowed=0
 pineSprite=(x,z,h,angle,v,scale=1)=>{records.push({x,z,r:h*(v%2?.55:.43)/2,scale});return realPine(x,z,h,angle,v,scale)}
 oakSprite=(x,z,h,angle,v,scale=1)=>{records.push({x,z,r:h*1.94/2,scale});return realOak(x,z,h,angle,v,scale)}
 for(let site=1;site<=8;site++){
  const [X,Z]=districts[site],i=X/64,j=Z/64,info=cellInfo(i,j),rects=countyVegetationFootprints(info,X,Z),room=countyRoomAt(site)
  if(rects.length<3||countyGroundClear(rects,room,rects[0].x,rects[0].z)||countyGroundClear(rects,room,room.x,room.front-.7))throw Error('Actual shell or front approach exposed')
  const hatch=countyHatchPoint(room);if(hatch&&countyGroundClear(rects,room,hatch[0]-.65,hatch[1]))throw Error('Side hatch approach exposed')
  countyCanopyScale=()=>1;countyGroundClear=()=>true;records=[];const old=buildCell(i,j).blocks,oldCount=records.length
  countyCanopyScale=realScale;countyGroundClear=realGround;records=[];const next=buildCell(i,j).blocks
  removed+=oldCount-records.length;narrowed+=records.filter(r=>r.scale<1).length
  for(const r of records){if(countyVegetationDistance(rects,r.x,r.z)+1e-6<r.r*r.scale+.12||r.scale<.62||r.scale>1)throw Error('Actual rendered crown still clips building '+site)}
  const counts=ls=>{const m=new Map();for(const r of ls){const k=r.join(',');m.set(k,(m.get(k)||0)+1)}return m},ob=counts(old),nb=counts(next)
  for(const [key,n] of nb)if(n>(ob.get(key)||0))throw Error('New unexpected collider '+key)
  const solids=old.filter(q=>q[2]>.5||q[3]>.5);for(const r of solids)if(!next.some(s=>s.join()===r.join()))throw Error('Original built collider vanished')
 }
 if(!removed||!narrowed||seed!==oldSeed)throw Error('No actual clipping resolved or RNG changed '+removed+' '+narrowed)
 create(true);start(true);const info=cellInfo(12,-4);if(countyCanopyScale([],info.x,info.z,7)!==1)throw Error('Legacy greenery changed')
 pineSprite=realPine;oakSprite=realOak
 console.log('Clearing the Roofs: actual eight site cells, '+removed+' overlapping trees excluded, '+narrowed+' viable crowns adapted, no new collisions or RNG, real doors clear.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
