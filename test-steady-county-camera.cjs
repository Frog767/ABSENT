const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const snapshot=JSON.stringify(g),prior=seed
 countyIsoCamera=null;const initial=countyIsoCenter([10,10],.016),target=[9.5,9.3];const q=countyIsoCenter([10.2,10],.016)
 if(String(initial)!=='9.3,9.3'||!(q[0]>9.3&&q[0]<target[0])||dist(q,target)>.28)throw Error('Initial easing wrong')
 const far=[10.3,9.3],m=countyIsoCenter([11,10],.016);if(dist(m,far)>.280001)throw Error('Lag cap')
 for(let i=0;i<60;i++)countyIsoCenter([11,10],1/60);if(dist(countyIsoCamera.p,far)>.0041)throw Error('Does not settle')
 function integrate(n,dt){countyIsoCamera=null;countyIsoCenter([10,10],dt);for(let i=0;i<n;i++)countyIsoCenter([10.18,10],dt);return countyIsoCamera.p.slice()}
 if(dist(integrate(10,.01),integrate(5,.02))>1e-7)throw Error('Frame-time consistency')
 if(dist(countyIsoCenter([30,20],.016),[29.3,19.3])>1e-7)throw Error('Large travel did not snap')
 if(dist(countyIsoCenter([31,20],.016,false),[30.3,19.3])>1e-7||countyIsoCamera)throw Error('Third view retained easing')
 mode='pack';if(dist(countyIsoCenter([31,20],.016),[30.3,19.3])>1e-7||countyIsoCamera)throw Error('Paused menu eased')
 if(JSON.stringify(g)!==snapshot||seed!==prior)throw Error('Visual camera changed save or RNG')
 create(true);start(true);countyIsoCenter([10,10],.02);if(countyIsoCamera)throw Error('Legacy easing leaked')
 console.log('Steady County Camera: exact frame-time easing, bounded lag, settling, large travel/view/menu snap, no saved/RNG changes, legacy preserved.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
