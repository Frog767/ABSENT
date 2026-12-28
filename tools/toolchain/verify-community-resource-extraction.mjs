// Original 2.99 -> 3.00 consolidation of time-based community resources into the existing survival module.
// Exact source declarations, original retained core AST and existing module AST.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module'
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..'),req=createRequire(import.meta.url)
const acorn=await import(req.resolve('acorn',{paths:[process.env.ABSENT_TOOLCHAIN_DEPS||here]}))
const names=['rainCatchRate','filterLeft','filterStatus','rainReserveCount','rainReserveQuote','treatReservePortion','nextBreakfast','gardenMealCount','tableForecast','breakfastFood','countyMedicalRouteLeft','countyFoodRouteLeft','ordinaryOutingPlan','startOuting','wellFed','shareBreakfast','morningRound','wetBed','clearBed','growBed','preserveCrop','resourceHistoryRows','recordResourceHistory','restockReserves']
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),parse=s=>acorn.parse(s,{ecmaVersion:'latest',sourceType:'script'}),sem=o=>JSON.stringify(o,(k,v)=>['start','end','loc','range'].includes(k)?undefined:typeof v==='bigint'?String(v):v)
const old=fs.readFileSync(process.argv[2],'utf8'),prior=fs.readFileSync(process.argv[3],'utf8'),before=parse(old),existing=parse(prior),moved=before.body.filter(n=>n.type==='FunctionDeclaration'&&names.includes(n.id.name))
assert.equal(moved.length,names.length)
let next=old
for(const n of moved.slice().reverse())next=next.slice(0,n.start)+next.slice(n.end)
const out=prior+'\n// Original timed community resources, forecast and garden declarations, consolidated without behavior changes.\n'+moved.map(n=>old.slice(n.start,n.end)).join('\n\n')+'\n'
assert.equal(sem(parse(next).body),sem(before.body.filter(n=>!moved.includes(n))))
assert.equal(sem(parse(out).body.slice(0,existing.body.length)),sem(existing.body))
assert.equal(sem(parse(out).body.slice(existing.body.length)),sem(moved))
const report={previousCommit:'d1225d38095dd3344aade9a5b323cb592e5e2ff1',previousCoreSha256:sha(old),previousSurvivalSha256:sha(prior),retainedOriginalCoreAst:true,retainedOriginalSurvivalAst:true,extractedExactAst:true,moved:moved.map(n=>({name:n.id.name,bytes:n.end-n.start,sha256:sha(old.slice(n.start,n.end))})),bytesMoved:moved.reduce((a,n)=>a+n.end-n.start,0)}
if(process.argv.includes('--extract')){fs.writeFileSync(path.join(root,'src/game-core.js'),next);fs.writeFileSync(path.join(root,'src/survival-clock.js'),out)}else {assert.equal(fs.readFileSync(path.join(root,'src/survival-clock.js'),'utf8'),out);assert.equal(fs.readFileSync(path.join(root,'src/game-core.js'),'utf8'),next.replace('2990-1','3000-1').replace('2.99 · THE NEXT RAIN','3.00 · COMMUNITY FOUNDATIONS'))}
fs.writeFileSync(path.join(here,'community-resource-extraction-proof.json'),JSON.stringify(report,null,2)+'\n');console.log(report)
