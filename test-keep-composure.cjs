const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const eq=(a,b)=>Math.abs(a-b)<1e-6
 create(true,true);start(true,true);g.foes=[];g.grace=90;const b=g.free;g.p=[-8,-7.1]
 if(fieldTension()||b.tension!=null)throw Error('Fresh/old calm state changed')
 const foe=p=>({id:0,p,home:p.slice(),hp:2,angle:0,alert:5,visiblePlayer:true,wait:0,seen:g.p.slice()})
 g.foes=[foe([-8,-6])];if(!visibleFieldThreat())throw Error('Visible threat fixture')
 fieldSlice(.5,1,true,b.minutes+.5);if(!eq(fieldTension(),.65))throw Error('Actual visible threat time')
 g.foes=[foe([-12,-7])];if(visibleFieldThreat())throw Error('Wall should hide threat')
 const prior=fieldTension();fieldSlice(.5,1,true,b.minutes+.5);if(!(fieldTension()<prior))throw Error('Hidden threat raised tension')
 const f=foe([-8,-6]);g.foes=[f];const before=fieldTension();hurt(f)
 if(!eq(fieldTension(),before+14)||g.hp!==2)throw Error('Actual hit not recorded')
 const protectedGear={type:'coat',place:'pack',left:3};b.kit.items.testCoat=protectedGear;b.kit.slots.Torso='testCoat';const contact=fieldTension();hurt(f)
 if(!eq(fieldTension(),contact+14)||g.hp!==2||protectedGear.left!==2)throw Error('Protected contact not recorded')
 g.foes=[];b.tension=0;const rate=staminaRecoveryRate(),limits=needLimits();b.tension=80
 if(!eq(staminaRecoveryRate(),rate*.78)||JSON.stringify(needLimits())!==JSON.stringify(limits))throw Error('Tension changed wrong stat')
 if(!tensionHint().includes('Shaken')||!timePreview(60,true).includes('Field tension 55% if uninterrupted'))throw Error('Actual condition/forecast')
 const began=b.minutes;advanceField(60,1,true);if(!eq(b.minutes,began+60)||!eq(fieldTension(),54.8))throw Error('Shelter rest forecast mismatch')
 const saved=fieldTension();save();menu();actions[0]();if(!eq(fieldTension(),saved))throw Error('Tension save persistence')
 if(!eq(tensionAfter(tensionAfter(45,10,true),20,true),tensionAfter(45,30,true))||!eq(tensionAfter(tensionAfter(80,15,false,true,true),45,false,true,true),tensionAfter(80,60,false,true,true)))throw Error('Split-step tension')
 g.foes=[foe([-8,-6])];g.hp=1;g.free.tension=80;delete g.free.kit.slots.Torso;hurt(g.foes[0]);if(g.name!=='Robin'||fieldTension()!==0)throw Error('Successor inherited personal tension')
 create(true);start(true);g.foes=[];g.free.tension=100;const legacy=staminaRecoveryRate();delete g.free.tension;if(fieldTension()!==0||staminaRecoveryRate()!==legacy)throw Error('Legacy tension effect')
 console.log('Keep Composure: visible threat only, protected and unprotected real contact, exact recovery forecast and rest, no cap/pace changes, save/successor/legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
