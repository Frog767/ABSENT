const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const proof=JSON.parse(fs.readFileSync('tools/toolchain/audio-extraction-proof.json','utf8'))
if(!proof.retainedOriginalAst||!proof.extractedExactAst||proof.moved.length!==20||!proof.moved.some(x=>x.name==='fx')||!proof.moved.some(x=>x.name==='playerFootstepProfile'))throw Error('Exact extraction evidence missing')
const test=String.raw`{
 create(true,true);start(true,true);if(ABSENT_AUDIO_BUILD!==ABSENT_BUILD_ID||typeof fx!=='function'||typeof audio!=='function'||typeof playerFootstepProfile!=='function')throw Error('Actual audio chunk not loaded')
 setSoundMix('effects',70);if(Math.abs(mixGain('effects')-.7)>.001)throw Error('Actual mix changed')
 const local=playerFootstepProfile();if(!local||local.surface!=='Covered floor')throw Error('Actual local profile changed')
 console.log('Audio Workshop: 20 exact original declarations, live audio chunk, original mix and profile passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
