const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.p=[20,20];const b=g.free
 let wet=-1,dry=-1;for(let t=0;t<2880;t+=5){const m=groundMoisture(t);if(m>.85&&wet<0)wet=t;if(m<.25&&dry<0)dry=t}
 if(wet<0||dry<0||!countyGroundTransition()||softGroundFooting(g.p,wet)<=0||softGroundFooting(g.p,dry))throw Error('Actual moisture integration')
 const sh=ABSENTWorldShaders.fragment
 if(!sh.includes('clamp((groundMoisture-.35)/.65,0.,1.)')||!sh.includes('h>-.04&&h<-.004')||!sh.includes('surfaceKind>48.5&&surfaceKind<49.5'))throw Error('Natural mesh scope')
 b.cellarSession={};if(countyGroundTransition())throw Error('Cellar moisture visual enabled')
 create(true);start(true);if(countyGroundTransition())throw Error('Legacy moisture visual enabled')
 console.log('Rain-soaked natural ground: actual retained moisture, exposed footing match, material scope and legacy/cellar gate passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
