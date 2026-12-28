const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const old=countyRoofSurfaceWear,oldMeshes=new Map()
 const mesh=r=>{const before=v;v=[];cursor=-1;countyRoofline(r);const out=v.slice();v=before;return out}
 for(const site of [1,2,4,6,8]){
  const r=countyRoomAt(site),h=site===1?3.20:site===6?3.52:3.70,w=2.72,d=4.73,base=2.44
  const a=old(site,w,d,base,h,0x786951,MAT.roof);if(JSON.stringify(a)!==JSON.stringify(old(site,w,d,base,h,0x786951,MAT.roof)))throw Error('Nondeterministic roof marks')
  const target=[1,6,8].includes(site);if(a.length!==(target?14:0))throw Error('Unexpected roof marks '+site)
  for(const q of a)for(const [x,z,y] of q.points){if(Math.abs(x)>=w||Math.abs(z)>=d||Math.abs(y-(base+(h-base)*(1-Math.abs(x)/w)+.012))>1e-9)throw Error('Roof stain overhang or floating above plane')}
  countyRoofSurfaceWear=()=>[];const before=mesh(r);countyRoofSurfaceWear=old;const after=mesh(r)
  if(after.length-before.length!==(target?42*18:0))throw Error('Unexpected actual roof vertex growth')
  if(!target&&JSON.stringify(before)!==JSON.stringify(after))throw Error('Unchanged roof differed')
  if(target){const start=2*2*18;const stripped=after.slice(0,start).concat(after.slice(start+42*18));if(JSON.stringify(before)!==JSON.stringify(stripped))throw Error('Original roof mesh altered rather than overlaid')}
 }
 create(true);start(true);if(old(1,2.72,4.73,2.44,3.2,0x786951,MAT.roof).length)throw Error('Legacy roof wear leaked')
 console.log('Weathered Roofs: deterministic 42 triangles per targeted roof, bounded actual surface planes, exactly preserved original geometry and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
