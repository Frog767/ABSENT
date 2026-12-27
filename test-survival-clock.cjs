const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const proof=JSON.parse(fs.readFileSync('tools/toolchain/survival-extraction-proof.json','utf8'))
if(!proof.retainedOriginalAst||!proof.extractedExactAst||proof.moved.length!==22||!proof.moved.some(x=>x.name==='fieldSlice'))throw Error('Extraction evidence missing')
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.foes=[];g.p=[-8,-7.1];g.hunger=10;g.thirst=20;b.fatigue=40
 if(ABSENT_SURVIVAL_BUILD!==ABSENT_BUILD_ID||typeof fieldSlice!=='function'||typeof needLimits!=='function')throw Error('Actual clock chunk not bound')
 const before=b.minutes,expected=fatigueAfter(b.fatigue,60,1,true),preview=timePreview(60,true)
 takeRest(60)
 if(b.minutes!==before+60||Math.abs(b.fatigue-expected)>1e-7||Math.abs(g.hunger-14.68)>1e-7||Math.abs(g.thirst-26.3)>1e-7||!preview.includes('Fatigue '+Math.round(expected)+'%'))throw Error('Actual clock and forecast diverged')
 console.log('Survival Clock: exact extraction evidence, actual chunk version, real time/need/rest forecast accounting passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
