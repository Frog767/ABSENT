const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);if(quality!==1||adaptiveGraphics)throw Error('Original default changed')
 selectManualGraphics();if(quality!==.65||manualQuality!==.65||localStorage.getItem('absent-graphics-quality')!=='reduced')throw Error('Manual preference not saved')
 selectManualGraphics();if(quality!==1||adaptiveGraphics||localStorage.getItem('absent-graphics-quality')!=='full')throw Error('Manual override failed')
 if(adaptiveFrameDecision(1,50,3,0,9000)!==1||adaptiveFrameDecision(1,50,4,0,5000)!==1||adaptiveFrameDecision(1,50,4,0,9000)!==.65||adaptiveFrameDecision(.65,18,0,15,9000)!==.65||adaptiveFrameDecision(.65,18,0,16,9000)!==1)throw Error('Adaptive thresholds/cooldown wrong')
 toggleAdaptiveGraphics();if(!adaptiveGraphics||localStorage.getItem('absent-adaptive-graphics')!=='on')throw Error('Adaptive opt-in not saved')
 let now=performance.now()+100;for(let i=0;i<240;i++){now+=60;sampleGameplayFrame(60,now)}
 if(quality!==.65||manualQuality!==1||!measuredFrame||measuredFrame.fps<15||measuredFrame.fps>18)throw Error('Adaptive sustained real sample failed to reduce')
 for(let i=0;i<900;i++){now+=16;sampleGameplayFrame(16,now)}
 if(quality!==1||measuredFrame.fps<55||measuredFrame.fps>65||!measuredGraphicsText().includes('FPS'))throw Error('Adaptive recovery or diagnostics failed')
 toggleAdaptiveGraphics();if(adaptiveGraphics||quality!==manualQuality||localStorage.getItem('absent-adaptive-graphics')!=='off')throw Error('Adaptive off did not restore user choice')
 console.log('Smooth Field: actual persisted manual preference, opt-in thresholds/cooldown, measured frame sample and real rendering resolution adjustment passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
