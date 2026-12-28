const fs=require('fs'),crypto=require('crypto'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];const b=g.free,k=b.kit,c=paint[g.coat],oldSeed=seed,snapshot=JSON.stringify(g),rig=JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle))
 const plain=costume(c,true,false,0,false),far=costume(c,true,false,0,true),npc=costume(0x8a7557,false,false,0,false)
 const tones=paint.map(countyJacketTone)
 if(new Set(tones).size!==paint.length||!((tones[0]>>16)>((tones[0]>>8)&255)))throw Error('Palette collapsed')
 if(plain.points.length>2400||plain.indices.length>15000||plain.points.some(p=>p.some(n=>!Number.isFinite(n)))||plain.indices.some(i=>i<0||i>=plain.points.length))throw Error('Unbounded near jacket')
 const seams=plain.points.filter(p=>p[0]===0&&Math.abs(p[2]+.174)<.007&&Math.abs(p[3]-.095)<.065)
 if(seams.length<8||JSON.stringify(g)!==snapshot||JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle))!==rig||seed!==oldSeed)throw Error('Seams disappeared or affected world/rig')
 b.wetness=80;b.grime=80;const worn=costume(c,true,false,0,false)
 if(worn.points.length!==plain.points.length||worn.points.some((p,i)=>p.slice(0,6).some((v,j)=>v!==plain.points[i][j]))||JSON.stringify(worn.points)===JSON.stringify(plain.points))throw Error('Wet/grime geometry or colors changed incorrectly')
 b.wetness=0;b.grime=0
 k.items.shellFixture={type:'coat',place:'pack',left:3};k.slots.Torso='shellFixture';const shell=costume(c,true,false,0,false)
 create(true);start(true);const legacy=costume(paint[g.coat],true,false,0,false)
 console.log('Weathered Threads: distinct hues, bounded original seam and cuff geometry, wet/grime tint, original rig and save isolation passed.')
 JSON.stringify([far.points,far.indices,npc.points,npc.indices,shell.points,shell.indices,legacy.points,legacy.indices])
}`
const out=new Function('require','console',prefix+'\nreturn run('+JSON.stringify(test)+')')(require,console)
const expected='7e17a333b7562159ea8f4aec27e26cfcabefb9226b819b62ef2475ae69fad9f5'
if(crypto.createHash('sha256').update(out).digest('hex')!==expected)throw Error('Legacy, far, resident or equipped oilskin mesh changed from 2.61')
