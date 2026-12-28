const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,c=paint[g.coat],old=countyHeroHeadwear;g.foes=[];const raw=JSON.stringify(g),pose=JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle)),same=(a,b)=>JSON.stringify(a.points)===JSON.stringify(b.points)&&JSON.stringify(a.indices)===JSON.stringify(b.indices)
 countyHeroHeadwear=()=>false;const oldNear=costume(c,true,false,0,false),far=costume(c,true,false,0,true),npc=costume(0x8a7557,false,false,0,false)
 countyHeroHeadwear=old;const near=costume(c,true,false,0,false)
 if(near.points.length-oldNear.points.length!==8||near.indices.length!==oldNear.indices.length||!same(far,costume(c,true,false,0,true))||!same(npc,costume(0x8a7557,false,false,0,false))||JSON.stringify(g)!==raw||JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle))!==pose)throw Error('Cosmetic headwear parity')
 g.headwear=1;countyHeroHeadwear=()=>false;const none=costume(c,true,false,0,false);countyHeroHeadwear=old;if(!same(none,costume(c,true,false,0,false)))throw Error('No cap changed')
 b.kit.items.testWool={type:'hat',place:'pack',left:0};b.kit.slots.Head='testWool';countyHeroHeadwear=()=>false;const woolOld=costume(c,true,false,0,false);countyHeroHeadwear=old;const wool=costume(c,true,false,0,false);if(wool.points.length-woolOld.points.length!==8||wool.indices.length!==woolOld.indices.length)throw Error('Wool cap budget '+[wool.points.length,woolOld.points.length,wool.indices.length,woolOld.indices.length])
 create(true);start(true);if(countyHeroHeadwear(true,false))throw Error('Legacy headwear changed')
 console.log('Field Headwear: rounded cap bill and actual wool cuff, same triangle budget, unchanged no cap, distant mesh and rig.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
