const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];const b=g.free,k=b.kit,c=paint[g.coat],rig=JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle)),rng=seed
 const setup=(type,left=2)=>{k.items.soleFixture={type,place:'pack',left};k.slots.Feet='soleFixture'}
 delete k.slots.Feet;const plain=costume(c,true,false,0,false)
 setup('boots');const work=costume(c,true,false,0,false),oldDetail=countyHeroDetail,far=costume(c,true,false,0,true),npc=costume(0x8a7557,false,false,0,false)
 countyHeroDetail=()=>false;const oldFar=costume(c,true,false,0,true),oldNPC=costume(0x8a7557,false,false,0,false);countyHeroDetail=oldDetail
 setup('rubberBoots');const rubber=costume(c,true,false,0,false)
 if(work.points.length<=plain.points.length||rubber.points.length<=plain.points.length||work.points.length>2500||rubber.points.length>2500||Math.max(work.indices.length,rubber.indices.length)>15000)throw Error('Footwear mesh budget')
 if(JSON.stringify(work.points)===JSON.stringify(rubber.points)||JSON.stringify(far.points)!==JSON.stringify(oldFar.points)||JSON.stringify(npc.points)!==JSON.stringify(oldNPC.points))throw Error('Actual variation or legacy geometry wrong')
 const high=rubber.points.filter(row=>row[0]===4&&Math.abs(row[3]+.108)<.001);if(high.length<12||new Set(high.map(row=>row[1])).size<5)throw Error('Rounded actual rubber shaft missing')
 setup('rubberBoots',1);b.grime=80;const wornBoot=costume(c,true,false,0,false)
 if(wornBoot.points.length!==rubber.points.length||wornBoot.points.some((row,i)=>row.slice(0,6).some((v,j)=>v!==rubber.points[i][j]))||JSON.stringify(wornBoot.points)===JSON.stringify(rubber.points))throw Error('Wear altered shape or no colour difference')
 delete k.slots.Feet;b.grime=0;if(JSON.stringify(costume(c,true,false,0,false).points)!==JSON.stringify(plain.points)||rig!==JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle))||rng!==seed)throw Error('Unequipped or rig changed')
 console.log('Worn Soles: plain/work/rubber',plain.points.length,work.points.length,rubber.points.length,'rounded shaft, real wear/grime, original rig and far/NPC parity passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
