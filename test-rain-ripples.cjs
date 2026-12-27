const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const upstream=fs.readFileSync('tools/rain-aa/upstream-aastep.glsl','utf8').replace('#pragma glslify: export(aastep)','').trim()
if(!fs.readFileSync('src/world-shaders.js','utf8').includes(upstream))throw Error('Exact licensed function not incorporated')
const test=String.raw`{
 create(true,true);start(true,true);g.p=[0,20];quality=1;rainDerivatives=true;if(!countyRainAA())throw Error('Full county derivative off')
 quality=.65;if(countyRainAA())throw Error('Reduced mode uses derivatives')
 quality=1;rainDerivatives=false;if(countyRainAA())throw Error('Unsupported uses derivatives')
 rainDerivatives=true;g.free.cellarSession={};if(countyRainAA())throw Error('Cellar uses derivatives')
 create(true);start(true);if(countyRainAA())throw Error('Legacy mode uses derivatives')
 if(!ABSENTWorldShaders.fragment.includes('splash=rainRing(crest)')||!ABSENTWorldShaders.fragment.includes('return mix(original,coverage,.78)'))throw Error('Actual ripple not wired')
 console.log('Rain Ripples: exact upstream source, real splash integration and quality/support/mode fallback passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
