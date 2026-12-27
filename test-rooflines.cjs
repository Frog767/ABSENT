const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 if(seed!==665545630)throw Error('Roof details changed the world RNG')
 const profiles=[]
 for(let i=0;i<4;i++){
  v=[];townRoofline(0,0,i);const p=[],tags=new Set()
  for(let j=0;j<v.length;j+=6){p.push(v.slice(j,j+3));tags.add(Math.floor(v[j+3]/4))}
  if(!p.length||p.length>2400||v.some(n=>!Number.isFinite(n))||p.some(([x,z,h])=>Math.abs(x)>3.36||Math.abs(z)>3.36||h<3.7||h>4.95))throw Error('Roof silhouette outside budget at '+i+' '+JSON.stringify({n:p.length,bounds:p.filter(([x,z,h])=>Math.abs(x)>3.36||Math.abs(z)>3.36||h<3.7||h>4.95).slice(0,3)}))
  if(!tags.size||tags.size<2)throw Error('Missing materials')
  profiles.push({n:p.length,h:[...new Set(p.map(q=>q[2].toFixed(3)))].sort(),tags:[...tags]})
 }
 if(new Set(profiles.map(q=>JSON.stringify(q))).size!==4)throw Error('Identical profiles')
 v=[];create(true,true);start(true,true)
 const collision=[]
 for(const [x,z] of sites)for(let dz=-4;dz<=4;dz+=.25)for(let dx=-4;dx<=4;dx+=.25)collision.push(clear(x+dx,z+dz))
 console.log('Rooflines: four distinct finite textured static geometries; vertex budget, unchanged seed and 4356 collision samples captured.')
 JSON.stringify(collision)
}`
const out=new Function('require','console',prefix+'\nreturn run('+JSON.stringify(test)+')')(require,console)
if(process.env.ABSENT_OLD_ROOF_COLLISION&&out!==fs.readFileSync(process.env.ABSENT_OLD_ROOF_COLLISION,'utf8'))throw Error('Existing building collision changed')
