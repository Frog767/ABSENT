const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free
 g.quiet=false;g.p=[-24,8];cx=-24;cz=8;g.grace=80;g.foes=[];stream()
 let pair=null;for(let x=-24;x<=24&&!pair;x+=2)for(let z=-24;z<=24&&!pair;z+=2){const a=[x,z],f=[x,z+11];if(!rainCoveredPoint(a)&&!rainCoveredPoint(f))pair=[a,f]}if(!pair)throw Error('Outdoor fixture unavailable');g.p=pair[0];const foe={p:pair[1]}
 const dry=Array.from({length:1000},(_,i)=>i*15).find(t=>fieldDusk(t)===0&&rainMaskAt(t)===0)
 const night=Array.from({length:1000},(_,i)=>i*15).find(t=>fieldDusk(t)===1&&rainMaskAt(t)===0)
 const storm=Array.from({length:1000},(_,i)=>i*15).find(t=>fieldDusk(t)===0&&rainMaskAt(t)>.15)
 if([dry,night,storm].some(x=>!Number.isFinite(x)))throw Error('Weather samples unavailable')
 b.minutes=dry;const bright=infectedSightRange(foe);b.minutes=night;g.night=true;const dark=infectedSightRange(foe)
 if(!(bright===12.8&&dark<bright&&dark>8))throw Error('Real outdoor dark range wrong')
 b.minutes=storm;g.night=false;if(!(infectedSightRange(foe)<bright&&infectedSightRange(foe)>10))throw Error('Real rain range wrong')
 b.minutes=night;g.night=true;b.kit.items.testLamp={type:'flashlight',place:'pack',left:0,charge:120};b.flashlightOn='testLamp';if(infectedSightRange(foe)!==15.2)throw Error('Lit exposure hidden')
 delete b.flashlightOn;g.quiet=true;if(!(infectedSightRange(foe)<5.3&&infectedSightRange(foe)>1.5))throw Error('Crouched outdoor detection wrong')
 const r=countyRoomAt(1);g.p=[r.x,r.z];if(infectedSightRange(foe)!==5.3)throw Error('Outdoor penalty leaked to shelter')
 g.p=pair[0];g.quiet=false;const x=routeWeatherWindow(night,43.5),y=routeWeatherWindow(night,12.25),z=routeWeatherWindow(night+12.25,31.25);if(x.lowVisibilityMinutes!==y.lowVisibilityMinutes+z.lowVisibilityMinutes||x.lowVisibilityMinutes!==43.5)throw Error('Forecast split wrong')
 const before=b.minutes;weatherOutlookMenu();if(b.minutes!==before||!ui.innerHTML.includes('Lower outdoor visibility')||!timePreview(60,false,true).includes('lower visibility'))throw Error('Read-only report missing')
 create(true);start(true);if(infectedSightRange(foe)!==(g.quiet?5.3:12.8))throw Error('Legacy altered')
 console.log('Low Visibility: actual outdoor day/night/rain ranges, lamp override, sheltered and legacy invariance, read-only forecast and interval splitting passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
