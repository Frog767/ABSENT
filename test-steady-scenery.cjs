const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const setup="\nvm.runInContext(fs.readFileSync('vendor/third-interior-v1.js','utf8'),ctx);vm.runInContext(fs.readFileSync('vendor/fourth-workshop-v1.js','utf8'),ctx);"
const test=String.raw`{
 const groups=[
  ['interior','wheelchair_01',10.39,-5.52,.24,.58,.60,.91,Math.PI/2,thirdFitted,thirdFitCache,ABSENTThirdInterior],
  ['interior','dining_chair_02',-8.9,-8.98,.24,.42,.42,.92,Math.PI/2,thirdFitted,thirdFitCache,ABSENTThirdInterior],
  ['workshop','drill_press_01',-7.30,5.93,1.22,.29,.24,.57,0,fourthFitted,fourthFitCache,ABSENTFourthWorkshop],
  ['workshop','hand_plane_no4',-7.86,5.98,1.245,.25,.10,.13,.3,fourthFitted,fourthFitCache,ABSENTFourthWorkshop]
 ]
 const fixtures=[]
 const legacy=(pts,faces)=>{for(const [i,j,k,col] of faces)tri(pts[i],pts[j],pts[k],col,.9)}
 for(const [group,name,x,z,y,w,d,h,angle,fit,cache,lib] of groups){
  v=[];cursor=-1;if(!fit(group,name,x,z,y,w,d,h,angle))throw Error('Asset not available')
  const actual=v.slice(),pts=cache.get([name,x,z,y,w,d,h,angle].join(':')),faces=lib[name].f;v=[];legacy(pts,faces)
  if(v.length!==actual.length||!v.every((n,i)=>n===actual[i]))throw Error('Exact geometry changed '+name)
  cursor=0;legacy(pts,faces);const orig=terrain.slice(0,cursor);cursor=0;emitFittedFaces(pts,faces)
  if(cursor!==orig.length||!orig.every((n,i)=>n===terrain[i]))throw Error('Static buffer output changed '+name)
  cursor=-1;fixtures.push([pts,faces]);const chunks=fittedFaceCache.get(pts).chunks;if(chunks.some(q=>q.length>4113))throw Error('Chunk unbounded')
 }
 const run=fn=>{const start=performance.now();for(let i=0;i<180;i++){v=[];for(const [pts,faces] of fixtures)fn(pts,faces)}return performance.now()-start}
 // Warm both paths; alternate ordering to reduce JIT bias.
 run(legacy);run(emitFittedFaces)
 const old=[],fresh=[]
 for(let i=0;i<7;i++){if(i%2){fresh.push(run(emitFittedFaces));old.push(run(legacy))}else{old.push(run(legacy));fresh.push(run(emitFittedFaces))}}
 const med=a=>a.slice().sort((a,b)=>a-b)[3]
 console.log('Steady Scenery: exact original numbers and Float32 terrain bytes, bounded chunks. CPU replay median',JSON.stringify({legacyMs:med(old),cacheMs:med(fresh),legacy:old,cache:fresh,iterations:180,vertices:fixtures.reduce((n,[_,f])=>n+3*f.length,0)}))
 // Timing is descriptive; exact geometry and bounded cache are the functional gates.
}`
new Function('require','console',prefix+setup+'\nrun('+JSON.stringify(test)+')')(require,console)
