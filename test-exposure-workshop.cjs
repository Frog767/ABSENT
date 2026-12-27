const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const proof=JSON.parse(fs.readFileSync('tools/toolchain/exposure-extraction-proof.json','utf8'))
if(!proof.retainedOriginalCoreAst||!proof.retainedOriginalSurvivalAst||!proof.extractedExactAst||proof.moved.length!==21||!proof.moved.some(x=>x.name==='thermalAfter')||!proof.moved.some(x=>x.name==='softGroundFooting'))throw Error('Exact extraction evidence missing')
const test=String.raw`{
 create(true,true);start(true,true);if(ABSENT_SURVIVAL_BUILD!==ABSENT_BUILD_ID||typeof thermalAfter!=='function'||typeof softGroundFooting!=='function'||typeof countyWindAt!=='function')throw Error('Actual exposure module not loaded')
 const b=g.free;g.foes=[];g.p=[20,20];b.minutes=1000;b.wetness=45;b.coldStrain=30
 const forecast=weatherWindowRows()[0];advanceField(30,1,false,true);if(Math.abs(b.wetness-forecast.wet)>1e-7||Math.abs(b.coldStrain-forecast.cold)>1e-7)throw Error('Actual moved weather functions disagree')
 console.log('Exposure Workshop: exact 21 declarations, live survival chunk and actual elapsed exposure parity passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
