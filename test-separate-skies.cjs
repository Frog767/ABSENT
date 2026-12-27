const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync('vendor/atmosphere-v1.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('src/world-shaders.js','utf8')+';globalThis.sourcePair=ABSENTWorldShaders',ctx)
const ctx2={};vm.createContext(ctx2);vm.runInContext(fs.readFileSync('vendor/atmosphere-v1.js','utf8'),ctx2);vm.runInContext(fs.readFileSync('vendor/world-shaders-v1.js','utf8')+';globalThis.emittedPair=ABSENTWorldShaders;globalThis.shaderBuild=ABSENT_SHADER_BUILD',ctx2)
const core=fs.readFileSync('vendor/game-core-v1.js','utf8'),build=core.match(/const ABSENT_BUILD_ID=['"]([^'"]+)['"]/)[1]
assert.deepEqual(JSON.parse(JSON.stringify(ctx.sourcePair)),JSON.parse(JSON.stringify(ctx2.emittedPair)));assert.equal(ctx2.shaderBuild,build)
const report=JSON.parse(fs.readFileSync('tools/toolchain/report.json','utf8'))
assert.ok(report.identicalTokenStream&&report.identicalParseTree&&report.identicalShaderTemplates&&report.emittedBytes<780000&&report.shaderBytes===fs.statSync('vendor/world-shaders-v1.js').size)
for(const shader of [undefined,'wrong-build']){
 let accessed=false;const root={innerHTML:''},fake={ABSENT_ACTOR_BUILD:build,performance,document:{querySelector:()=>({content:build}),getElementById:id=>id==='ui'?root:null},localStorage:{getItem(){accessed=true;return 'saved'},setItem(){accessed=true}}}
 if(shader!==undefined)fake.ABSENT_SHADER_BUILD=shader
 assert.throws(()=>vm.runInNewContext(core,fake),/build mismatch/);assert.equal(accessed,false);assert.match(root.innerHTML,/saved game has not changed/)
}
console.log('Separate Skies: exact evaluated shader templates, independent source/map and mixed/missing shader startup fails before saved data access passed.')
