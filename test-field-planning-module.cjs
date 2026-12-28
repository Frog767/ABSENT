const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const core=fs.readFileSync('vendor/game-core-v1.js','utf8'),source=fs.readFileSync('src/field-planning.js','utf8'),emitted=fs.readFileSync('vendor/field-planning-v1.js','utf8'),proof=JSON.parse(fs.readFileSync('tools/toolchain/field-planning-extraction-proof.json','utf8')),report=JSON.parse(fs.readFileSync('tools/toolchain/report.json','utf8')),build=core.match(/const ABSENT_BUILD_ID=['"]([^'"]+)['"]/)[1]
const a={},b={};vm.createContext(a);vm.createContext(b);vm.runInContext(source,a);vm.runInContext(emitted,b)
assert.equal(proof.moved.length,27);assert(proof.retainedOriginalCoreAst&&proof.extractedExactAst)
for(const row of proof.moved){const one=vm.runInContext(row.name+'.toString()',a),two=vm.runInContext(row.name+'.toString()',b);assert.equal(one,two);assert.equal(crypto.createHash('sha256').update(one).digest('hex'),row.sha256);assert(!new RegExp('function '+row.name+'\\(').test(core))}
assert.equal(vm.runInContext('ABSENT_FIELD_PLANNING_BUILD',b),build)
assert(report.identicalPlanningDeclarations&&report.planningMappings.length===6&&report.planningBytes===fs.statSync('vendor/field-planning-v1.js').size&&report.emittedBytes<765000)
for(const marker of [undefined,'other-build']){
 let touched=false;const mount={innerHTML:''},fake={ABSENT_SHADER_BUILD:build,ABSENT_ACTOR_BUILD:build,ABSENT_SURVIVAL_BUILD:build,ABSENT_INFECTED_BUILD:build,ABSENT_AUDIO_BUILD:build,ABSENT_MOTION_MATH_VERSION:'motion-v1',ABSENTMotionMath:{},ABSENT_NEAREST_PILE_VERSION:'nearest-v1',ABSENTNearestPile:{},performance,document:{querySelector:()=>({content:build}),getElementById:id=>id==='ui'?mount:null},localStorage:{getItem(){touched=true;return 'saved'},setItem(){touched=true}}}
 if(marker)fake.ABSENT_FIELD_PLANNING_BUILD=marker
 assert.throws(()=>vm.runInNewContext(core,fake),/ABSENT build mismatch/);assert.equal(touched,false);assert.match(mount.innerHTML,/Update still downloading/)
}
console.log('Field Foundations: 27 exact declarations, source hashes, mapping anchors and missing/mixed startup refusal before save access passed.')
