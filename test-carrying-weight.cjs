const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-8.4];g.foes=[];g.grace=90;g.hp=3;g.hunger=g.thirst=10;g.t=10;g.stride=1.8;g.blend=.5;g.jog=g.low=g.guard=g.swing=g.brace=g.evade=g.wound=0;g.counter=false;g.stone=null;scouting=null;b.fatigue=0;b.needStrain={food:0,water:0};quality=1;g.travelAngle=0
 const pose=()=>poseRig(true,null,true,g.p[0],0),healthy=pose();if(countyHeroWeariness()!==0)throw Error('Healthy survivor changed')
 b.needStrain.water=96;const actual=countyHeroWeariness(),raw=JSON.stringify(g),random=seed,exhausted=pose()
 if(actual<.9||exhausted[0][0][2]>=healthy[0][0][2]||JSON.stringify(exhausted)===JSON.stringify(healthy)||JSON.stringify(g)!==raw||seed!==random)throw Error('Actual fatigue body posture missing or mutated')
 cursor=-1;v=[];person(g.p,paint[g.coat],true,false,0,true);const wornMesh=v.slice();b.needStrain.water=0;v=[];person(g.p,paint[g.coat],true,false,0,true);if(wornMesh.length!==v.length||JSON.stringify(wornMesh)===JSON.stringify(v))throw Error('Original rig budget or visual effect wrong')
 for(const [key,value] of [['guard',1],['low',.5],['jog',1]]){
  g[key]=value;b.needStrain.water=96;const a=pose();b.needStrain.water=0;const c=pose();if(JSON.stringify(a)!==JSON.stringify(c))throw Error('Explicit action pose changed '+key);g[key]=0
 }
 b.fatigue=100;if(countyHeroWeariness()!==1)throw Error('Fatigue source missing');b.fatigue=0;b.needStrain.food=80;if(countyHeroWeariness()!==.75)throw Error('Food strain source missing');b.needStrain.food=0;g.thirst=100;if(countyHeroWeariness()!==.72)throw Error('Acute thirst source missing')
 create(true);start(true);g.free.fatigue=100;g.thirst=100;if(countyHeroWeariness()!==0)throw Error('Legacy pose changed')
 console.log('Carrying the Weight: actual shortage/fatigue neutral hero pose, original mesh budget, guarded/crouched/sprint parity, no state/RNG or legacy changes passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
