const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const old=v,hold=cursor,oldSeed=seed,forms=new Set(),materials=new Set(),heights=new Set();cursor=-1
 for(let site=1;site<=8;site++)for(const n of [1,2]){
  const f=countyOutbuildingProfile(site,n);forms.add(f.form);materials.add(f.material)
  const h=2.7+n*.7;v=[];drawCountyOutbuilding(0,0,5,9,h,site,n)
  if(v.length<1500||v.length>16000||v.some(q=>!Number.isFinite(q)))throw Error('Bad outbuilding mesh '+site+' '+n+' '+v.length)
  let top=0;for(let i=0;i<v.length;i+=6){if(Math.abs(v[i])>2.82||Math.abs(v[i+1])>4.82||v[i+2]<0||v[i+2]>h+1.65)throw Error('Outbuilding extended too far '+site+' '+n+' '+v.slice(i,i+3)+' '+h);top=Math.max(top,v[i+2])}
  if(top<=h+.5)throw Error('Outbuilding roof still flat');heights.add(top)
  const a=JSON.stringify(v);v=[];drawCountyOutbuilding(0,0,5,9,h,site,n);if(a!==JSON.stringify(v))throw Error('Nondeterministic building')
 }
 if(forms.size!==3||materials.size<3||heights.size<4||seed!==oldSeed)throw Error('Missing original visual variants')
 v=old;cursor=hold
 for(const site of [2,4,7,8]){
  const [X,Z]=districts[site],i=X/64,j=Z/64,room=countyRoomAt(site),info=cellInfo(i,j);g.p=[room.x,room.z-8];cx=g.p[0];cz=g.p[1];stream()
  const cell=cells.get(i+','+j)
  for(const n of [1,2]){
   const a=X-Math.sign(info.x-X)*(10+6*n)
   if(!cell.blocks.some(r=>r[0]===a&&r[1]===Z+13&&r[2]===2.7&&r[3]===4.7)||clear(a,Z+13))throw Error('Actual old solid footprint altered')
  }
 }
 if(Object.keys(g.free.countyInteriors||{}).length)throw Error('Decorative building created loot')
 console.log('County Silhouettes: genuine three roof forms, material variants, deterministic bounded meshes, exact old solid footprints and no generated loot passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
