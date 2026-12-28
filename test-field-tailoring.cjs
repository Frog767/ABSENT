const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,c=paint[g.coat],old=countyHeroTailoring;g.foes=[];const raw=JSON.stringify(g),pose=JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle))
 countyHeroTailoring=()=>false;const oldNear=costume(c,true,false,0,false),oldFar=costume(c,true,false,0,true),oldNPC=costume(0x8a7557,false,false,0,false),oldInfected=costume(c,false,true,0,false)
 countyHeroTailoring=old;const newNear=costume(c,true,false,0,false),far=costume(c,true,false,0,true),npc=costume(0x8a7557,false,false,0,false),infected=costume(c,false,true,0,false)
 if(newNear.points.length-oldNear.points.length!==22||newNear.indices.length-oldNear.indices.length!==0||!newNear.points.every(row=>row.every(Number.isFinite)))throw Error('Unexpected tailoring mesh '+[oldNear.points.length,newNear.points.length,oldNear.indices.length,newNear.indices.length])
 const same=(x,y)=>JSON.stringify(x.points)===JSON.stringify(y.points)&&JSON.stringify(x.indices)===JSON.stringify(y.indices)
 if(!same(far,oldFar)||!same(npc,oldNPC)||!same(infected,oldInfected)||JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle))!==pose||JSON.stringify(g)!==raw)throw Error('Far/NPC/rig/game state changed')
 for(const id of [3,6]){
  const x=oldNear.points.filter(p=>p[0]===id),y=newNear.points.filter(p=>p[0]===id)
  const radius=rows=>Math.max(...rows.map(p=>Math.abs(p[1])))
  if(radius(y)>radius(x)+.001)throw Error('Pocket extends beyond prior block')
 }
 create(true);start(true);if(countyHeroTailoring(true,false))throw Error('Legacy tailoring active')
 console.log('Field Tailoring: curved panels +22 unique mesh vertices / identical triangle indices only for near County player; unchanged far/NPC/infected, rig, state and bounds.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
