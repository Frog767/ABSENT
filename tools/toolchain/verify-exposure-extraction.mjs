// Original 2.44 -> 2.45 consolidation into the existing survival module.
// Exact source declarations, original retained core AST and existing module AST.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module'
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..'),req=createRequire(import.meta.url)
const acorn=await import(req.resolve('acorn',{paths:[process.env.ABSENT_TOOLCHAIN_DEPS||here]}))
const names=['countyWindAt','countyWindText','rainCoveredPoint','rainMaskAt','softGroundFooting','footingPaceFactor','sprintDrainRate','footingText','wetSurfaceStep','weatherSheltered','clothingWetness','outdoorWetRate','wetnessAfter','countyWindCooling','exposedComfort','thermalAfter','shelterHeatUntil','shelterHeatMinutes','coldStrainHint','kitWeather','outdoorVisibilityAt']
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),parse=s=>acorn.parse(s,{ecmaVersion:'latest',sourceType:'script'}),sem=o=>JSON.stringify(o,(k,v)=>['start','end','loc','range'].includes(k)?undefined:typeof v==='bigint'?String(v):v)
const old=fs.readFileSync(process.argv[2],'utf8'),prior=fs.readFileSync(process.argv[3],'utf8'),before=parse(old),existing=parse(prior),moved=before.body.filter(n=>n.type==='FunctionDeclaration'&&names.includes(n.id.name))
assert.equal(moved.length,names.length)
let next=old
for(const n of moved.slice().reverse())next=next.slice(0,n.start)+next.slice(n.end)
const out=prior+'\n// Original environmental exposure declarations, consolidated without behavior changes.\n'+moved.map(n=>old.slice(n.start,n.end)).join('\n\n')+'\n'
assert.equal(sem(parse(next).body),sem(before.body.filter(n=>!moved.includes(n))))
assert.equal(sem(parse(out).body.slice(0,existing.body.length)),sem(existing.body))
assert.equal(sem(parse(out).body.slice(existing.body.length)),sem(moved))
const report={previousCoreSha256:sha(old),previousSurvivalSha256:sha(prior),retainedOriginalCoreAst:true,retainedOriginalSurvivalAst:true,extractedExactAst:true,moved:moved.map(n=>({name:n.id.name,bytes:n.end-n.start,sha256:sha(old.slice(n.start,n.end))})),bytesMoved:moved.reduce((a,n)=>a+n.end-n.start,0)}
if(process.argv.includes('--extract')){fs.writeFileSync(path.join(root,'src/game-core.js'),next);fs.writeFileSync(path.join(root,'src/survival-clock.js'),out)}else assert.equal(fs.readFileSync(path.join(root,'src/survival-clock.js'),'utf8'),out)
fs.writeFileSync(path.join(here,'exposure-extraction-proof.json'),JSON.stringify(report,null,2)+'\n');console.log(report)
