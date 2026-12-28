const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const data=new Float32Array([1,2,3,0,0,0,-4,5,6,0,0,0,7,-8,9,0,0,0]),bounds=exactMeshBounds(data)
 if(JSON.stringify(bounds)!==JSON.stringify({lo:[-4.13,-8.13,2.87],hi:[7.13,5.13,9.13]}))throw Error('Exact Float32 bounds wrong '+JSON.stringify(bounds))
 if(buildings.length!==4||buildings.some(o=>!o.bounds||!o.bounds.lo.every(Number.isFinite)||!o.bounds.hi.every(Number.isFinite)||o.n<=0))throw Error('Actual town business bounds missing')
 create(true,true);start(true,true);const original=draw,all=buildings.reduce((n,o)=>n+o.n,0),mask=[true,true,true,true],view={cx:-2048,cz:1792,co:Math.SQRT1_2,si:Math.SQRT1_2,ca:Math.sqrt(1-.615*.615),sa:.615,scale:55,cw:390,ch:844,offset:0,eyeY:0}
 let sent=0;draw=o=>{sent+=o.n}
 for(const m of [0,1]){townBuildingCull=false;sent=0;drawTownBuildings(mask,m,view);if(sent!==all)throw Error('Baseline original submission changed');townBuildingCull=true;sent=0;drawTownBuildings(mask,m,view);if(sent!==0)throw Error('Far town still submitted')}
 const near={...view,cx:-8,cz:-8};sent=0;drawTownBuildings(mask,0,near);if(sent<=0||sent>all)throw Error('Visible town excluded');sent=0;drawTownBuildings([false,false,false,false],0,near);if(sent)throw Error('Cutaway ignored')
 create(true);start(true);sent=0;drawTownBuildings(mask,0,view);if(sent!==all)throw Error('Legacy path changed');draw=original
 console.log('Out of View: actual four bounded meshes, '+all+' vertices skipped far offscreen per actual pass, visible/cutaway and legacy behavior preserved.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
