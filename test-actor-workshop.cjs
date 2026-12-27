const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const source=fs.readFileSync('src/actor-render.js','utf8'),emitted=fs.readFileSync('vendor/actor-render-v1.js','utf8'),core=fs.readFileSync('vendor/game-core-v1.js','utf8'),build=core.match(/const ABSENT_BUILD_ID=['"]([^'"]+)['"]/)[1],proof=JSON.parse(fs.readFileSync('tools/toolchain/actor-extraction.json','utf8'))
const ctx1={},ctx2={};vm.createContext(ctx1);vm.createContext(ctx2);vm.runInContext(source,ctx1);vm.runInContext(emitted,ctx2)
for(const {name,sha256} of proof.declarations){const a=vm.runInContext(name+'.toString()',ctx1),b=vm.runInContext(name+'.toString()',ctx2);assert.equal(a,b);if(build==='2160-1')assert.equal(crypto.createHash('sha256').update(a).digest('hex'),sha256);assert(!new RegExp('function '+name+'\\(').test(core))}
assert.equal(vm.runInContext('ABSENT_ACTOR_BUILD',ctx2),build)
const report=JSON.parse(fs.readFileSync('tools/toolchain/report.json','utf8'));assert.ok(report.identicalTokenStream&&report.identicalParseTree&&report.identicalActorDeclarations&&report.emittedBytes<765000&&report.actorBytes===fs.statSync('vendor/actor-render-v1.js').size)
for(const actor of [undefined,'wrong-build']){
 let accessed=false;const root={innerHTML:''},fake={ABSENT_SHADER_BUILD:build,performance,document:{querySelector:()=>({content:build}),getElementById:id=>id==='ui'?root:null},localStorage:{getItem(){accessed=true;return 'saved'},setItem(){accessed=true}}}
 if(actor!==undefined)fake.ABSENT_ACTOR_BUILD=actor
 assert.throws(()=>vm.runInNewContext(core,fake),/build mismatch/);assert.equal(accessed,false);assert.match(root.innerHTML,/saved game has not changed/)
}
console.log('Actor Workshop: exact source/emitted functions and original extraction hashes, independent actor chunk, mixed/missing startup fails before saved data access passed.')
