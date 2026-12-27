const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true);start(true);g.foes=[];const b=g.free
 if(clothingWetness()!==0)throw Error('legacy dry')
 let cases=0
 for(const initial of [0,12,60,98])for(const sheltered of [true,false])for(const coat of [true,false])for(const start of [479.7,1000,1078.3,1430])for(const duration of [1,55,240,480]){
  const end=start+duration,full=wetnessAfter(initial,start,end,sheltered,coat);let x=initial,t=start
  for(;t<end;){let cut=Math.min(t+3.7,end);x=wetnessAfter(x,t,cut,sheltered,coat);t=cut}
  if(Math.abs(full-x)>1e-7||full<0||full>100)throw Error('integration not partition equivalent '+JSON.stringify({initial,sheltered,coat,start,duration,x,full}))
  cases++
 }
 b.minutes=1000;b.wetness=20;b.nextRain=99999;g.p=[-8,-7.1]
 const dr=wetnessAfter(20,1000,1080,true,false),out=wetnessAfter(20,1000,1080,false,false)
 if(!timePreview(80,false,true).includes('Clothing wetness '+Math.round(out)+'%'))throw Error('route preview')
 advanceField(80,1,false,true);if(Math.abs(b.wetness-out)>1e-7||b.wetness===dr)throw Error('county travel from indoors incorrectly sheltered')
 b.minutes=1000;b.wetness=20;g.p=[0,0];b.kit.items.coat.place='pack';fitItem('coat','Torso')
 const protectedWet=wetnessAfter(20,1000,1080,false,true);advanceField(80)
 if(Math.abs(b.wetness-protectedWet)>1e-7||protectedWet>=out)throw Error('oilskin did not reduce wetness')
 b.wetness=75;g.p=[-8,-7.1];if(kitWeather()!=='Soaked')throw Error('persistent indoor soaked')
 advanceField(60,1,true);if(Math.abs(b.wetness-48)>1e-7||kitWeather()==='Soaked')throw Error('drying while sheltered sleep')
 save();menu();actions[0]();if(Math.abs(clothingWetness()-48)>1e-7)throw Error('wetness lost on reload')
 console.log(cases+' deterministic exposure comparisons, actual route, oilskin, sheltered drying, soaked recovery and save passed')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
