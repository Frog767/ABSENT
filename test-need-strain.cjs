const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const eq=(a,b,reason)=>{if(Math.abs(a-b)>1e-7)throw Error(reason+': '+a+' != '+b)}
 for(let i=0;i<180;i++){
  const start=i%101,minutes=i%2?137:480,rate=i%3?.105:.078,initial=(i*13)%101,rest=i%2===0
  const one=strainAfter(initial,start,minutes,rate,90,70,.24,.12,rest)
  let split=initial
  for(let t=0;t<minutes;){const dt=Math.min(7,minutes-t);split=strainAfter(split,Math.min(100,start+t*rate),dt,rate,90,70,.24,.12,rest);t+=dt}
  eq(one,split,'partition invariance')
 }
 create(true,true);start(true,true);g.hunger=98;g.thirst=95;g.free.needStrain={water:0,food:0}
 advanceField(240,1,false);if(g.free.needStrain.water<50||g.free.needStrain.food<20)throw Error('severe deprivation did not accumulate')
 g.thirst=0;g.hunger=0
 if(needLimits().cap!==58||needLimits().pace!==.86)throw Error('instant drinking erased persistent restriction')
 const old=g.free.needStrain.water
 advanceField(60,1,true);eq(g.free.needStrain.water,old-14.4,'rest twice as fast')
 save();const serialized=JSON.stringify(read(sandboxSlot));if(!serialized.includes('needStrain'))throw Error('not saved')
 create(true);start(true);g.free.needStrain={water:100,food:100};g.hunger=0;g.thirst=0
 if(needLimits().cap!==100||needLimits().pace!==1)throw Error('legacy changed')
 console.log('180 partition invariance checks, actual shortage accrual and delayed rested recovery, saved strain, unaffected legacy.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
