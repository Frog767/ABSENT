const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.p=[0,0];g.foes=[];b.minutes=1080
 const rain=seasonalRain(b.minutes),hearing=movementHearingRange({p:[0,2]}),sightRange=infectedSightRange({p:[0,2]}),wet=b.wetness,minute=b.minutes
 quality=1;stillFoliage=null
 if(stillFoliageActive()||Math.abs(foliageWind(0)-.026)>1e-9||Math.abs(foliageWind(1)-.1)>1e-9||foliageWind(999)>.12)throw Error('Wind default or bounds')
 quality=.65;if(foliageWind(1)!==0)throw Error('Reduced graphics moves foliage')
 quality=1;b.cellarSession={};if(foliageWind(1)!==0)throw Error('Underground moves foliage');delete b.cellarSession
 setVisualPreference('foliage',true);if(foliageWind(1)!==0||!stillFoliageActive())throw Error('Motion setting not applied')
 stillFoliage=null;readVisualPreferences();if(!stillFoliageActive())throw Error('Motion preference did not persist')
 visualComfortMenu();if(!ui.innerHTML.includes('Still foliage · On'))throw Error('Missing actual setting')
 setVisualPreference('foliage',false);if(foliageWind(1)<.09)throw Error('Explicit override not restored')
 if(b.wetness!==wet||b.minutes!==minute||seasonalRain(b.minutes)!==rain||movementHearingRange({p:[0,2]})!==hearing||infectedSightRange({p:[0,2]})!==sightRange)throw Error('Motion changed survival')
 console.log('Wind in the Pines: bounded weather amplitude, reduced/underground fallback, explicit stored override and survival invariance passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
