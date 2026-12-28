const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.grace=90;g.dog=[18,4.98];g.p=[18,1];g.free.penny={joined:true,follow:true,needs:{hunger:0,thirst:0}}
 const visual=countyPennyVisual(),old=g.dog.slice();advanceDog(.1)
 if(dist(old,g.dog)<=.002||visual.gait<=0||visual.phase<=0||visual.sit!==0||Math.abs(visual.angle-.25)>.901)throw Error('Actual distance and eased visual turn')
 const phase=visual.phase;g.free.penny.follow=false;const waited=g.dog.slice(),stocks=JSON.stringify([g.food,g.water,g.free.penny.needs])
 for(let i=0;i<20;i++)advanceDog(.1)
 if(visual.sit<.99||visual.gait>.01||visual.phase!==phase||JSON.stringify(g.dog)!==JSON.stringify(waited)||JSON.stringify([g.food,g.water,g.free.penny.needs])!==stocks)throw Error('Waiting cosmetic transition modified simulation')
 const samples=pose=>{v.length=0;countyPennyMesh(0,0,0,pose);const data=v.slice();if(!data.length||data.length%18||!data.every(Number.isFinite))throw Error('Invalid triangle geometry');return data}
 const stand=samples({sit:0,gait:0,phase:0}),sit=samples({sit:1,gait:0,phase:0}),walkA=samples({sit:0,gait:1,phase:.5}),walkB=samples({sit:0,gait:1,phase:Math.PI+.5})
 if(stand.length!==sit.length||sit.length!==walkA.length||stand.every((n,i)=>n===sit[i])||walkA.every((n,i)=>n===walkB[i]))throw Error('Pose mesh not genuinely articulated')
 if(stand.length>60000)throw Error('Excessive companion geometry')
 g.free.penny.follow=true;advanceDog(.1);if(visual.sit>=1||visual.sit<.1)throw Error('Stand eased')
 create(true,true);start(true,true);if(visual===countyPennyVisual())throw Error('Visual pose leaked between survivors')
 console.log('Four Paws: distance-driven phase, bounded turn, waiting and standing blend, unchanged physical state, finite articulated mesh ('+stand.length/6+' vertices) passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
