const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true);start(true);g.foes=[];const b=g.free
 const jan=(Date.UTC(2027,0,7)-Date.UTC(2026,9,14))/60000,jul=(Date.UTC(2027,6,10)-Date.UTC(2026,9,14))/60000
 let cases=0
 for(const day of [jan,jul,0,jan+8640])for(const hour of [0,300,480,900,1320])for(const wet of [0,20,59,90]){
  const at=day+hour,a=exposedComfort(at,wet,false,false),cap=exposedComfort(at,wet,true,false),coat=exposedComfort(at,wet,false,true)
  if(a.temperature!==climateProfile(at).temperature||Math.abs(cap.feel-a.feel-3)>1e-8||Math.abs(coat.feel-a.feel-1)>1e-8||a.cold!==(a.feel<6))throw Error('model mismatch');cases++
 }
 g.p=[0,0];b.minutes=jan;b.wetness=0;if(kitWeather()!=='Cold')throw Error('winter outside cold')
 g.p=[-8,-7.1];if(kitWeather()==='Cold')throw Error('shelter protection')
 g.p=[0,0];b.minutes=jul;if(kitWeather()==='Cold')throw Error('warm summer night wrongly cold')
 b.minutes=jan+900;const f=exposedComfort(b.minutes,30,false,false);if(!timePreview(0,false,true).includes('Air '+Math.round(f.temperature)+'°C'))throw Error('route weather preview')
 console.log(cases+' seasonal comfort, gear and shelter comparisons passed')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
