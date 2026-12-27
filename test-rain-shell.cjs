const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];const b=g.free,k=b.kit,c=paint[g.coat],before=JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle)),rng=seed
 delete k.slots.Torso;const plain=costume(c,true,false,0,false)
 k.items.shellFixture={type:'coat',place:'pack',left:3};k.slots.Torso='shellFixture';const shell=costume(c,true,false,0,false),far=costume(c,true,false,0,true),npc=costume(0x8a7557,false,false,0,false)
 if(shell.points.length>2500||shell.indices.length>15000||!shell.points.every(p=>p.every(Number.isFinite))||JSON.stringify(shell.points)===JSON.stringify(plain.points))throw Error('Distinct protective shell budget')
 const hem=shell.points.filter(p=>p[0]===0&&Math.abs(p[3]+.155)<1e-7);if(hem.length<14||new Set(hem.map(p=>p[1])).size<6)throw Error('Rounded protective hem absent')
 k.items.shellFixture.left=1;b.wetness=80;b.grime=80;const wornShell=costume(c,true,false,0,false)
 if(wornShell.points.length!==shell.points.length||wornShell.points.some((p,i)=>p.slice(0,6).some((v,j)=>v!==shell.points[i][j]))||JSON.stringify(wornShell.points)===JSON.stringify(shell.points))throw Error('Actual wear changed geometry or failed colour')
 b.wetness=0;b.grime=0;const oldDetail=countyHeroDetail;countyHeroDetail=()=>false;const oldFar=costume(c,true,false,0,true),oldNPC=costume(0x8a7557,false,false,0,false);countyHeroDetail=oldDetail
 if(JSON.stringify(far.points)!==JSON.stringify(oldFar.points)||JSON.stringify(npc.points)!==JSON.stringify(oldNPC.points))throw Error('Far or NPC changed')
 delete k.slots.Torso;if(JSON.stringify(costume(c,true,false,0,false).points)!==JSON.stringify(plain.points)||before!==JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle))||rng!==seed)throw Error('Removed coat or rig changed')
 console.log('Rain Shell: actual plain/shell',plain.points.length,shell.points.length,'rounded hem, wear and geometry parity, unchanged rig passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
