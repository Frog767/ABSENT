const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.p=[0,0];g.foes=[];b.minutes=1080
 const rain=seasonalRain(b.minutes),hearing=movementHearingRange({p:[0,2]}),sightRange=infectedSightRange({p:[0,2]}),wet=b.wetness,clock=b.minutes,qualityWas=quality
 if(sceneReadability()!==0||sceneGrain()!==1||visibleRain(rain)!==rain)throw Error('Default atmosphere changed')
 setVisualPreference('brightness',true);setVisualPreference('grain',true);setVisualPreference('rain',true)
 if(sceneReadability()!==.22||sceneGrain()!==.25||Math.abs(visibleRain(rain)-rain*.42)>1e-9)throw Error('Actual preferences wrong')
 if(quality!==qualityWas||b.wetness!==wet||b.minutes!==clock||seasonalRain(b.minutes)!==rain||movementHearingRange({p:[0,2]})!==hearing||infectedSightRange({p:[0,2]})!==sightRange)throw Error('Visual comfort changed survival')
 if(setVisualPreference('brightness','on')||setVisualPreference('invalid',true))throw Error('Invalid visual setting accepted')
 brighterScene=gentlerGrain=gentlerRain=false;readVisualPreferences();if(!brighterScene||!gentlerGrain||!gentlerRain)throw Error('Local restore failed')
 visualComfortMenu();if(!ui.innerHTML.includes('Brighter scene · On')||!ui.innerHTML.includes('Gentler rain streaks · On'))throw Error('Actual controls state wrong')
 create(true);start(true);if(!brighterScene||!gentlerRain||!gentlerGrain)throw Error('Save mode reset device settings')
 setVisualPreference('brightness',false);setVisualPreference('grain',false);setVisualPreference('rain',false);if(sceneReadability()||sceneGrain()!==1||visibleRain(rain)!==rain)throw Error('Original mode not restored')
 console.log('Clearer View: independent local brightness, grain and streak density defaults/restore, actual rain, heat, needs, hearing, sight and quality invariant passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
