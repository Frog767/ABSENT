const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,c=paint[g.coat],old=countyHeroWebbing;g.foes=[];const raw=JSON.stringify(g),pose=JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle))
 countyHeroWebbing=()=>false;const oldNear=costume(c,true,false,0,false),oldFar=costume(c,true,false,0,true),oldNPC=costume(0x8a7557,false,false,0,false),oldInfected=costume(c,false,true,0,false)
 countyHeroWebbing=old;const near=costume(c,true,false,0,false),far=costume(c,true,false,0,true),npc=costume(0x8a7557,false,false,0,false),infected=costume(c,false,true,0,false)
 const same=(x,y)=>JSON.stringify(x.points)===JSON.stringify(y.points)&&JSON.stringify(x.indices)===JSON.stringify(y.indices)
 if(near.points.length-oldNear.points.length!==12||near.indices.length!==oldNear.indices.length||!near.points.every(row=>row.every(Number.isFinite)))throw Error('Unexpected same-budget webbing '+[near.points.length,oldNear.points.length,near.indices.length,oldNear.indices.length])
 if(!same(far,oldFar)||!same(npc,oldNPC)||!same(infected,oldInfected)||JSON.stringify(g)!==raw||JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle))!==pose)throw Error('Far/NPC/rig/state changed')
 const pack=b.kit.slots.Back;delete b.kit.slots.Back;countyHeroWebbing=()=>false;const noPackOld=costume(c,true,false,0,false);countyHeroWebbing=old;const noPack=costume(c,true,false,0,false);if(!same(noPackOld,noPack))throw Error('Webbing without backpack');b.kit.slots.Back=pack;const torso=b.kit.slots.Torso;b.kit.items.testOilskin={type:'coat',place:'pack',left:3};b.kit.slots.Torso='testOilskin';countyHeroWebbing=()=>false;const shellOld=costume(c,true,false,0,false);countyHeroWebbing=old;if(!same(shellOld,costume(c,true,false,0,false)))throw Error('Oilskin webbing changed');b.kit.slots.Torso=torso
 create(true);start(true);if(countyHeroWebbing(true,false))throw Error('Legacy webbing active')
 console.log('Worn Webbing: near hoodie curved shoulder strip, same triangle budget, unchanged rig, far/NPC/infected and no-pack state.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
