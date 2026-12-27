const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.foes=[];const color=paint[g.coat],oldDetail=countyHeroDetail,rng=seed,before=JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle))
 countyHeroDetail=()=>false;const old=costume(color,true,false,0,false),oldFar=costume(color,true,false,0,true),oldNPC=costume(0x8a7557,false,false,0,false)
 countyHeroDetail=oldDetail;const near=costume(color,true,false,0,false),far=costume(color,true,false,0,true),npc=costume(0x8a7557,false,false,0,false)
 if(near.points.length<=old.points.length||near.points.length>2200||near.indices.length>14000||near.indices.some(i=>i<0||i>=near.points.length)||near.points.some(p=>p.length!==9||!p.every(Number.isFinite)))throw Error('Near mesh bounds')
 if(JSON.stringify(far.points)!==JSON.stringify(oldFar.points)||JSON.stringify(npc.points)!==JSON.stringify(oldNPC.points)||seed!==rng||before!==JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle)))throw Error('Unrelated rig or RNG changed')
 const roll=near.points.filter(p=>p[0]===1&&p[1]>.15&&p[2]>.18&&p[2]<.34&&p[3]>.18&&p[3]<.31)
 if(roll.length<15||new Set(roll.map(p=>p[2])).size<6)throw Error('Rounded pack roll not present')
 const oldCount=near.points.length;delete b.kit.slots.Back;const noPack=costume(color,true,false,0,false);if(noPack.points.length>=oldCount)throw Error('Pack mesh persisted without ownership')
 create(true);start(true);if(countyHeroDetail(true,false))throw Error('Legacy detail changed')
 console.log('Fieldwear: near mesh',old.points.length,'→',near.points.length,'points, far/NPC exact, actual rounded pack and unchanged rig/RNG passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
