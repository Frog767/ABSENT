import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..'),req=createRequire(import.meta.url)
const dep=n=>import(req.resolve(n,{paths:[process.env.ABSENT_TOOLCHAIN_DEPS||here]}))
const acorn=await dep('acorn'),ms=await dep('magic-string'),MagicString=ms.default?.default||ms.default,lexer=await dep('es-module-lexer'),traceMod=await dep('@jridgewell/trace-mapping'),trace=traceMod.default||traceMod
await lexer.init
const src=fs.readFileSync(path.join(root,'src/game-core.js'),'utf8')
const comments=[]
const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',locations:true,onComment:comments})
const names=['start','save','play','frame','clear','fieldNotes'],points=names.map(name=>{const n=ast.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name);assert(n,name);return {name,line:n.loc.start.line,column:n.loc.start.column}})
const coreHeader='// ABSENT local core. Authored in src/game-core.js; use tools/toolchain/build-core.mjs.\n'
const transformed=new MagicString(src)
// Keep authorship/rights notices and source line breaks; omit ordinary
// authored comments from the emitted mobile payload. Canonical source remains
// untouched. Exactly compare raw JavaScript token sequences after emission.
for(const c of comments){
 if(/(?:@license|copyright|SPDX|licen[cs]e|attribution)/i.test(c.value))continue
 const lineBreaks=src.slice(c.start,c.end).match(/\r\n|[\n\r\u2028\u2029]/g)
 transformed.overwrite(c.start,c.end,lineBreaks?lineBreaks.join(''):' ')
}
// Remove only horizontal indentation/trailing whitespace in gaps outside
// both lexical tokens and comments; preserve every original line break (ASI).
// Template literals, regexes, strings and retained rights notices are untouched.
const spans=[...Array.from(acorn.tokenizer(src,{ecmaVersion:'latest',sourceType:'script'})),...comments].sort((a,b)=>a.start-b.start)
let after=0
for(const span of [...spans,{start:src.length,end:src.length}]){
 const gap=src.slice(after,span.start)
 if(span.start>after&&/^[\s]*$/.test(gap)){
  const lines=gap.match(/\r\n|[\n\r\u2028\u2029]/g),tight=lines?lines.join(''):gap?' ':''
  if(tight!==gap)transformed.overwrite(after,span.start,tight)
 }
 after=Math.max(after,span.end)
}
transformed.prepend(coreHeader);transformed.append('\n//# sourceMappingURL=../tools/toolchain/game-core-v1.js.map\n')
const code=transformed.toString(),map=transformed.generateMap({source:'../../src/game-core.js',file:'../../vendor/game-core-v1.js',includeContent:false,hires:'boundary'}).toString()
const rawTokens=source=>Array.from(acorn.tokenizer(source,{ecmaVersion:'latest',sourceType:'script'}),t=>source.slice(t.start,t.end))
assert.deepEqual(rawTokens(code),rawTokens(src),'emitted JavaScript token sequence changed')
const emittedAst=acorn.parse(code,{ecmaVersion:'latest',sourceType:'script',locations:true})
const semantic=tree=>JSON.stringify(tree,(key,value)=>['start','end','loc','range'].includes(key)?undefined:typeof value==='bigint'?String(value):value)
assert.equal(semantic(emittedAst),semantic(ast),'emitted parse tree changed')
const tm=new trace.TraceMap(map)
for(const p of points){const n=emittedAst.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===p.name);assert(n);const got=trace.originalPositionFor(tm,{line:n.loc.start.line,column:n.loc.start.column});assert.equal(got.line,p.line,p.name);assert.equal(got.column,p.column,p.name);assert(got.source.endsWith('src/game-core.js'))}
// Preserve the original shader templates exactly, separated from gameplay.
// The generated build ID matches the core and service worker install checks.
const shaderSource=fs.readFileSync(path.join(root,'src/world-shaders.js'),'utf8')
const buildId=src.match(/const ABSENT_BUILD_ID=['"]([^'"]+)['"]/)?.[1];assert(buildId)
const shaderMagic=new MagicString(shaderSource)
shaderMagic.append("\nconst ABSENT_SHADER_BUILD="+JSON.stringify(buildId)+"\n//# sourceMappingURL=../tools/toolchain/world-shaders-v1.js.map\n")
const shaderCode=shaderMagic.toString(),shaderMap=shaderMagic.generateMap({source:'../../src/world-shaders.js',file:'../../vendor/world-shaders-v1.js',includeContent:false,hires:'boundary'}).toString()
const shaderAst=acorn.parse(shaderSource,{ecmaVersion:'latest',sourceType:'script'}),shaderEmittedAst=acorn.parse(shaderCode,{ecmaVersion:'latest',sourceType:'script'})
assert.deepEqual(rawTokens(shaderCode).slice(0,rawTokens(shaderSource).length),rawTokens(shaderSource),'original shader tokens changed')
assert.equal(semantic(shaderEmittedAst.body.slice(0,shaderAst.body.length)),semantic(shaderAst.body),'original shader AST changed')
// Preserve actor rendering declarations independently from the simulation.
const actorSource=fs.readFileSync(path.join(root,'src/actor-render.js'),'utf8')
const actorMagic=new MagicString(actorSource)
actorMagic.append("\nconst ABSENT_ACTOR_BUILD="+JSON.stringify(buildId)+"\n//# sourceMappingURL=../tools/toolchain/actor-render-v1.js.map\n")
const actorCode=actorMagic.toString(),actorMap=actorMagic.generateMap({source:'../../src/actor-render.js',file:'../../vendor/actor-render-v1.js',includeContent:false,hires:'boundary'}).toString()
const actorAst=acorn.parse(actorSource,{ecmaVersion:'latest',sourceType:'script'}),actorEmittedAst=acorn.parse(actorCode,{ecmaVersion:'latest',sourceType:'script'})
assert.deepEqual(rawTokens(actorCode).slice(0,rawTokens(actorSource).length),rawTokens(actorSource),'original actor tokens changed')
assert.equal(semantic(actorEmittedAst.body.slice(0,actorAst.body.length)),semantic(actorAst.body),'original actor AST changed')
assert(actorAst.body.slice(1).every(n=>n.type==='FunctionDeclaration'),'actor module must contain declarations only')
// Preserve independent survival clock and needs declarations. The exact
// extraction proof records the 2.32 source bytes and retained AST.
const survivalSource=fs.readFileSync(path.join(root,'src/survival-clock.js'),'utf8')
const survivalMagic=new MagicString(survivalSource)
survivalMagic.append("\nconst ABSENT_SURVIVAL_BUILD="+JSON.stringify(buildId)+"\n//# sourceMappingURL=../tools/toolchain/survival-clock-v1.js.map\n")
const survivalCode=survivalMagic.toString(),survivalMap=survivalMagic.generateMap({source:'../../src/survival-clock.js',file:'../../vendor/survival-clock-v1.js',includeContent:false,hires:'boundary'}).toString()
const survivalAst=acorn.parse(survivalSource,{ecmaVersion:'latest',sourceType:'script',locations:true}),survivalEmitted=acorn.parse(survivalCode,{ecmaVersion:'latest',sourceType:'script',locations:true})
assert.deepEqual(rawTokens(survivalCode).slice(0,rawTokens(survivalSource).length),rawTokens(survivalSource),'survival tokens changed')
assert.equal(semantic(survivalEmitted.body.slice(0,survivalAst.body.length)),semantic(survivalAst.body),'survival AST changed')
assert(survivalAst.body.slice(1).every(n=>n.type==='FunctionDeclaration'),'survival module must contain declarations only')
const survivalTM=new trace.TraceMap(survivalMap),survivalPoints=['fieldSlice','advanceField','needLimits','timePreview','thermalAfter','softGroundFooting','morningRound','tableForecast','rainReserveQuote','gardenOutlook','countyWaterOutlook'].map(name=>{
 const n=survivalAst.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name),m=survivalEmitted.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name);assert(n&&m,name)
 const got=trace.originalPositionFor(survivalTM,{line:m.loc.start.line,column:m.loc.start.column});assert.equal(got.line,n.loc.start.line,name);assert.equal(got.column,n.loc.start.column,name);assert(got.source.endsWith('src/survival-clock.js'));return {name,line:n.loc.start.line,column:n.loc.start.column}
})
// Preserve independent infected observation and movement declarations.
const infectedSource=fs.readFileSync(path.join(root,'src/infected-ai.js'),'utf8')
const infectedMagic=new MagicString(infectedSource)
infectedMagic.append("\nconst ABSENT_INFECTED_BUILD="+JSON.stringify(buildId)+"\n//# sourceMappingURL=../tools/toolchain/infected-ai-v1.js.map\n")
const infectedCode=infectedMagic.toString(),infectedMap=infectedMagic.generateMap({source:'../../src/infected-ai.js',file:'../../vendor/infected-ai-v1.js',includeContent:false,hires:'boundary'}).toString()
const infectedAst=acorn.parse(infectedSource,{ecmaVersion:'latest',sourceType:'script',locations:true}),infectedEmitted=acorn.parse(infectedCode,{ecmaVersion:'latest',sourceType:'script',locations:true})
assert.deepEqual(rawTokens(infectedCode).slice(0,rawTokens(infectedSource).length),rawTokens(infectedSource),'infected tokens changed')
assert.equal(semantic(infectedEmitted.body.slice(0,infectedAst.body.length)),semantic(infectedAst.body),'infected AST changed')
assert(infectedAst.body.slice(1).every(n=>n.type==='FunctionDeclaration'),'infected module must contain declarations only')
const infectedTM=new trace.TraceMap(infectedMap),infectedPoints=['infected','persistentSpawn','countyScentObservation','detour'].map(name=>{
 const n=infectedAst.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name),m=infectedEmitted.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name);assert(n&&m,name)
 const got=trace.originalPositionFor(infectedTM,{line:m.loc.start.line,column:m.loc.start.column});assert.equal(got.line,n.loc.start.line,name);assert.equal(got.column,n.loc.start.column,name);assert(got.source.endsWith('src/infected-ai.js'));return {name,line:n.loc.start.line,column:n.loc.start.column}
})
// Preserve independent audio mixing and acoustic declarations.
const audioSource=fs.readFileSync(path.join(root,'src/audio-runtime.js'),'utf8')
const audioMagic=new MagicString(audioSource)
audioMagic.append("\nconst ABSENT_AUDIO_BUILD="+JSON.stringify(buildId)+"\n//# sourceMappingURL=../tools/toolchain/audio-runtime-v1.js.map\n")
const audioCode=audioMagic.toString(),audioMap=audioMagic.generateMap({source:'../../src/audio-runtime.js',file:'../../vendor/audio-runtime-v1.js',includeContent:false,hires:'boundary'}).toString()
const audioAst=acorn.parse(audioSource,{ecmaVersion:'latest',sourceType:'script',locations:true}),audioEmitted=acorn.parse(audioCode,{ecmaVersion:'latest',sourceType:'script',locations:true})
assert.deepEqual(rawTokens(audioCode).slice(0,rawTokens(audioSource).length),rawTokens(audioSource),'audio tokens changed')
assert.equal(semantic(audioEmitted.body.slice(0,audioAst.body.length)),semantic(audioAst.body),'audio AST changed')
assert(audioAst.body.slice(1).every(n=>n.type==='FunctionDeclaration'),'audio module must contain declarations only')
const audioTM=new trace.TraceMap(audioMap),audioPoints=['fx','audio','playerFootstepProfile','updateFieldAudio'].map(name=>{
 const n=audioAst.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name),m=audioEmitted.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name);assert(n&&m,name)
 const got=trace.originalPositionFor(audioTM,{line:m.loc.start.line,column:m.loc.start.column});assert.equal(got.line,n.loc.start.line,name);assert.equal(got.column,n.loc.start.column,name);assert(got.source.endsWith('src/audio-runtime.js'));return {name,line:n.loc.start.line,column:n.loc.start.column}
})
// Independent field and shared-stock planning declarations, exact emitted tokens/AST.
const planningSource=fs.readFileSync(path.join(root,'src/field-planning.js'),'utf8')
const planningMagic=new MagicString(planningSource)
planningMagic.append("\nconst ABSENT_FIELD_PLANNING_BUILD="+JSON.stringify(buildId)+"\n//# sourceMappingURL=../tools/toolchain/field-planning-v1.js.map\n")
const planningCode=planningMagic.toString(),planningMap=planningMagic.generateMap({source:'../../src/field-planning.js',file:'../../vendor/field-planning-v1.js',includeContent:false,hires:'boundary'}).toString()
const planningAst=acorn.parse(planningSource,{ecmaVersion:'latest',sourceType:'script',locations:true}),planningEmitted=acorn.parse(planningCode,{ecmaVersion:'latest',sourceType:'script',locations:true})
assert.deepEqual(rawTokens(planningCode).slice(0,rawTokens(planningSource).length),rawTokens(planningSource),'field planning tokens changed')
assert.equal(semantic(planningEmitted.body.slice(0,planningAst.body.length)),semantic(planningAst.body),'field planning AST changed')
assert(planningAst.body.slice(1).every(n=>n.type==='FunctionDeclaration'),'field planning module must contain declarations only')
const planningTM=new trace.TraceMap(planningMap),planningPoints=['firstDayFacts','firstDayPlan','fieldPack','supplyBoard','manualLockerTake','restockQuote'].map(name=>{
 const n=planningAst.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name),m=planningEmitted.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name);assert(n&&m,name)
 const got=trace.originalPositionFor(planningTM,{line:m.loc.start.line,column:m.loc.start.column});assert.equal(got.line,n.loc.start.line,name);assert.equal(got.column,n.loc.start.column,name);assert(got.source.endsWith('src/field-planning.js'));return {name,line:n.loc.start.line,column:n.loc.start.column}
})
// Independent inventory ownership and pack declarations, exact emitted tokens/AST.
const inventorySource=fs.readFileSync(path.join(root,'src/inventory-runtime.js'),'utf8')
const inventoryMagic=new MagicString(inventorySource)
inventoryMagic.append("\nconst ABSENT_INVENTORY_BUILD="+JSON.stringify(buildId)+"\n//# sourceMappingURL=../tools/toolchain/inventory-runtime-v1.js.map\n")
const inventoryCode=inventoryMagic.toString(),inventoryMap=inventoryMagic.generateMap({source:'../../src/inventory-runtime.js',file:'../../vendor/inventory-runtime-v1.js',includeContent:false,hires:'boundary'}).toString()
const inventoryAst=acorn.parse(inventorySource,{ecmaVersion:'latest',sourceType:'script',locations:true}),inventoryEmitted=acorn.parse(inventoryCode,{ecmaVersion:'latest',sourceType:'script',locations:true})
assert.deepEqual(rawTokens(inventoryCode).slice(0,rawTokens(inventorySource).length),rawTokens(inventorySource),'inventory runtime tokens changed')
assert.equal(semantic(inventoryEmitted.body.slice(0,inventoryAst.body.length)),semantic(inventoryAst.body),'inventory runtime AST changed')
assert(inventoryAst.body.slice(1).every(n=>n.type==='FunctionDeclaration'),'inventory runtime module must contain declarations only')
const inventoryTM=new trace.TraceMap(inventoryMap),inventoryPoints=['makeKit','kitMove','groundView','gearMenu','packReviewMenu','foodClockMenu','packConsume'].map(name=>{
 const n=inventoryAst.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name),m=inventoryEmitted.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name);assert(n&&m,name)
 const got=trace.originalPositionFor(inventoryTM,{line:m.loc.start.line,column:m.loc.start.column});assert.equal(got.line,n.loc.start.line,name);assert.equal(got.column,n.loc.start.column,name);assert(got.source.endsWith('src/inventory-runtime.js'));return {name,line:n.loc.start.line,column:n.loc.start.column}
})
// Independent shelter, rest and security declarations, exact emitted tokens/AST.
const shelterSource=fs.readFileSync(path.join(root,'src/shelter-runtime.js'),'utf8')
const shelterMagic=new MagicString(shelterSource)
shelterMagic.append("\nconst ABSENT_SHELTER_BUILD="+JSON.stringify(buildId)+"\n//# sourceMappingURL=../tools/toolchain/shelter-runtime-v1.js.map\n")
const shelterCode=shelterMagic.toString(),shelterMap=shelterMagic.generateMap({source:'../../src/shelter-runtime.js',file:'../../vendor/shelter-runtime-v1.js',includeContent:false,hires:'boundary'}).toString()
const shelterAst=acorn.parse(shelterSource,{ecmaVersion:'latest',sourceType:'script',locations:true}),shelterEmitted=acorn.parse(shelterCode,{ecmaVersion:'latest',sourceType:'script',locations:true})
assert.deepEqual(rawTokens(shelterCode).slice(0,rawTokens(shelterSource).length),rawTokens(shelterSource),'shelter runtime tokens changed')
assert.equal(semantic(shelterEmitted.body.slice(0,shelterAst.body.length)),semantic(shelterAst.body),'shelter runtime AST changed')
assert(shelterAst.body.slice(1).every(n=>n.type==='FunctionDeclaration'),'shelter runtime module must contain declarations only')
const shelterTM=new trace.TraceMap(shelterMap),shelterPoints=['homeRestReason','takeRest','alarm','securityNightProjection','redPineDoorMenu','securityMenu','groundDutyStep','diner','gardenWaterMenu','residentMorning','communityMenu','routeName','townCourierQuote','collectionNotebook','juneRunQuote','meetJune'].map(name=>{
 const n=shelterAst.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name),m=shelterEmitted.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name);assert(n&&m,name)
 const got=trace.originalPositionFor(shelterTM,{line:m.loc.start.line,column:m.loc.start.column});assert.equal(got.line,n.loc.start.line,name);assert.equal(got.column,n.loc.start.column,name);assert(got.source.endsWith('src/shelter-runtime.js'));return {name,line:n.loc.start.line,column:n.loc.start.column}
})
const routeSource=fs.readFileSync(path.join(root,'src/route-runtime.js'),'utf8')
const routeMagic=new MagicString(routeSource)
routeMagic.append("\nconst ABSENT_ROUTE_BUILD="+JSON.stringify(buildId)+"\n//# sourceMappingURL=../tools/toolchain/route-runtime-v1.js.map\n")
const routeCode=routeMagic.toString(),routeMap=routeMagic.generateMap({source:'../../src/route-runtime.js',file:'../../vendor/route-runtime-v1.js',includeContent:false,hires:'boundary'}).toString()
const routeAst=acorn.parse(routeSource,{ecmaVersion:'latest',sourceType:'script',locations:true}),routeEmitted=acorn.parse(routeCode,{ecmaVersion:'latest',sourceType:'script',locations:true})
assert.deepEqual(rawTokens(routeCode).slice(0,rawTokens(routeSource).length),rawTokens(routeSource),'route runtime tokens changed')
assert.equal(semantic(routeEmitted.body.slice(0,routeAst.body.length)),semantic(routeAst.body),'route runtime AST changed')
assert(routeAst.body.slice(1).every(n=>n.type==='FunctionDeclaration'),'route runtime module must contain declarations only')
const routeTM=new trace.TraceMap(routeMap),routePoints=['localWalkTarget','updateLocalWalk','selectLocalWalk','countyLocalPath','markSupplyLocation','countyWalkPlan','travel'].map(name=>{
 const n=routeAst.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name),m=routeEmitted.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name);assert(n&&m,name)
 const got=trace.originalPositionFor(routeTM,{line:m.loc.start.line,column:m.loc.start.column});assert.equal(got.line,n.loc.start.line,name);assert.equal(got.column,n.loc.start.column,name);assert(got.source.endsWith('src/route-runtime.js'));return {name,line:n.loc.start.line,column:n.loc.start.column}
})
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),scripts=[...html.matchAll(/<script src="(vendor\/[^"]+\.js)"/g)].map(m=>m[1])
const lazy=[code,shaderCode,actorCode,survivalCode,infectedCode,audioCode,planningCode,inventoryCode,shelterCode,routeCode].flatMap(source=>[...source.matchAll(/\.src=['"](vendor\/[^'"]+\.js)['"]/g)].map(m=>m[1]))
const seen=[...new Set([...scripts,...lazy])],external=[]
for(const f of seen){const source=f==='vendor/game-core-v1.js'?code:f==='vendor/world-shaders-v1.js'?shaderCode:f==='vendor/actor-render-v1.js'?actorCode:f==='vendor/survival-clock-v1.js'?survivalCode:f==='vendor/infected-ai-v1.js'?infectedCode:f==='vendor/audio-runtime-v1.js'?audioCode:f==='vendor/field-planning-v1.js'?planningCode:f==='vendor/inventory-runtime-v1.js'?inventoryCode:f==='vendor/shelter-runtime-v1.js'?shelterCode:f==='vendor/route-runtime-v1.js'?routeCode:fs.readFileSync(path.join(root,f),'utf8');const [imports]=lexer.parse(source);for(const i of imports)if(typeof i.n==='string'&&/^(https?:|\/\/)/i.test(i.n))external.push({f,url:i.n})}
assert.deepEqual(external,[]);assert(scripts.includes('vendor/game-core-v1.js'));assert(!html.includes('<script>'))
const outputs=[['vendor/game-core-v1.js',code],['tools/toolchain/game-core-v1.js.map',map],['vendor/world-shaders-v1.js',shaderCode],['tools/toolchain/world-shaders-v1.js.map',shaderMap],['vendor/actor-render-v1.js',actorCode],['tools/toolchain/actor-render-v1.js.map',actorMap],['vendor/survival-clock-v1.js',survivalCode],['tools/toolchain/survival-clock-v1.js.map',survivalMap],['vendor/infected-ai-v1.js',infectedCode],['tools/toolchain/infected-ai-v1.js.map',infectedMap],['vendor/audio-runtime-v1.js',audioCode],['tools/toolchain/audio-runtime-v1.js.map',audioMap],['vendor/field-planning-v1.js',planningCode],['tools/toolchain/field-planning-v1.js.map',planningMap],['vendor/inventory-runtime-v1.js',inventoryCode],['tools/toolchain/inventory-runtime-v1.js.map',inventoryMap],['vendor/shelter-runtime-v1.js',shelterCode],['tools/toolchain/shelter-runtime-v1.js.map',shelterMap],['vendor/route-runtime-v1.js',routeCode],['tools/toolchain/route-runtime-v1.js.map',routeMap]]
for(const [f,data] of outputs){const p=path.join(root,f);if(process.argv.includes('--check'))assert.equal(fs.readFileSync(p,'utf8'),data);else fs.writeFileSync(p,data)}
const report={canonicalBytes:Buffer.byteLength(src),emittedBytes:Buffer.byteLength(code),identicalTokenStream:true,identicalParseTree:true,shaderBytes:Buffer.byteLength(shaderCode),identicalShaderTemplates:true,actorBytes:Buffer.byteLength(actorCode),identicalActorDeclarations:true,survivalBytes:Buffer.byteLength(survivalCode),identicalSurvivalDeclarations:true,survivalMappings:survivalPoints,infectedBytes:Buffer.byteLength(infectedCode),identicalInfectedDeclarations:true,infectedMappings:infectedPoints,audioBytes:Buffer.byteLength(audioCode),identicalAudioDeclarations:true,audioMappings:audioPoints,planningBytes:Buffer.byteLength(planningCode),identicalPlanningDeclarations:true,planningMappings:planningPoints,inventoryBytes:Buffer.byteLength(inventoryCode),identicalInventoryDeclarations:true,inventoryMappings:inventoryPoints,shelterBytes:Buffer.byteLength(shelterCode),identicalShelterDeclarations:true,shelterMappings:shelterPoints,routeBytes:Buffer.byteLength(routeCode),identicalRouteDeclarations:true,routeMappings:routePoints,indexBytes:Buffer.byteLength(html),topLevelStatements:ast.body.length,verifiedMappings:points,offlineChunks:seen.length,externalImports:external}
fs.writeFileSync(path.join(here,'report.json'),JSON.stringify(report,null,2)+'\n')
console.log('Acorn parse, MagicString emitted core, TraceMapping anchors and ES module offline import scan passed.',report)
