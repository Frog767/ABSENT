const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];const owner=g,minute=g.free.minutes
 fieldPack();let draws=0,elapsed=0;const old=actors
 actors=()=>{draws++;const before=performance.now();while(performance.now()-before<175){}elapsed=performance.now()-before;old()}
 last=performance.now()-17;let now=last+17;frame(now);if(draws!==1||elapsed<174||paintAfter-now<334)throw Error('Actual slow panel draw failed to reserve idle interval')
 frame(now+180);if(draws!==1)throw Error('Slow render immediately repeated')
 resize();frame(now+181);if(draws!==2)throw Error('Resize failed to request immediate paint')
 fieldPack();frame(now+182);if(draws!==3)throw Error('Panel change failed to request immediate paint')
 actors=old;play();frame(now+183);if(paintAfter!==0||g!==owner||g.free.minutes<minute)throw Error('Play resume invalid')
 toggleAdaptiveGraphics();let time=performance.now()+100
 for(let i=0;i<40;i++){time+=400;sampleGameplayFrame(400,time)}
 if(quality!==.65||manualQuality!==1||!measuredFrame||Math.abs(measuredFrame.fps-2.5)>.1)throw Error('Severe foreground frames discarded or adaptive did not reduce')
 const count=frameSamples.length;sampleGameplayFrame(15000,time+15000);if(frameSamples.length!==count)throw Error('Long suspend interval treated as foreground')
 toggleAdaptiveGraphics();if(quality!==1||adaptiveGraphics)throw Error('Manual restoration failed')
 console.log('Open Hands: actual expensive paused paint, idle gap, panel/resize redraw, resume, slow foreground adaptive resolution and manual preference passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
