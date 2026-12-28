const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.grace=90
 const old=v,hold=cursor,oldSeed=seed,snapshot=JSON.stringify(g.free),collision=[]
 for(let x=-11;x<=-5;x+=.25)for(let z=5;z<=11;z+=.25)collision.push(clear(x,z))
 cursor=-1;v=[]
 garageBenchArt(-8,8);const bench=v.slice();v=[];garageCabinetArt(-8,8);const cabinet=v.slice()
 const check=(data,bounds,min,max)=>{if(data.length/6<min||data.length/6>max||data.some(q=>!Number.isFinite(q)))throw Error('Invalid authored mesh '+data.length/6);const colours=new Set();for(let i=0;i<data.length;i+=6){const [x,z,y,r]=data.slice(i,i+4);if(!bounds(x,z,y))throw Error('Furniture escapes existing footprint '+[x,z,y]);colours.add(Math.floor(r/4))}return colours}
 const b=check(bench,(x,z,y)=>x>=-10.13&&x<=-5.87&&z>=5.43&&z<=6.45&&y>=.22&&y<=2.11,1000,5000)
 const c=check(cabinet,(x,z,y)=>x>=-10.65&&x<=-5.39&&z>=7.84&&z<=9.85&&y>=.21&&y<=1.55,700,8000)
 if(!b.has(MAT.paintedRust)||!b.has(MAT.wornWood)||!c.has(MAT.paintedRust)||!fifthUsed.has('Shelf_01'))throw Error('Material or credited shelf lost')
 v=[];garageBenchArt(-8,8);if(JSON.stringify(v)!==JSON.stringify(bench)||seed!==oldSeed)throw Error('Geometry changed RNG')
 v=old;cursor=hold
 const after=[];for(let x=-11;x<=-5;x+=.25)for(let z=5;z<=11;z+=.25)after.push(clear(x,z))
 if(JSON.stringify(after)!==JSON.stringify(collision)||JSON.stringify(g.free)!==snapshot)throw Error('Furniture changed real collision or stock')
 console.log('Workshop Stories: bounded original industrial workbench and storage mesh, credited shelf retained, materials, deterministic geometry, collision and inventory isolated.',bench.length/6,cabinet.length/6)
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
