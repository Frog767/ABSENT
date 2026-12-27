// Original 2.32 -> 2.33 extraction proof. Pass the previous canonical core.
// Only FunctionDeclarations move; their original source bytes and AST match.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..'),req=createRequire(import.meta.url)
const acorn=await import(req.resolve('acorn',{paths:[process.env.ABSENT_TOOLCHAIN_DEPS||here]}))
const names=['fatigueAfter','strainLevel','strainAfter','previewNeedStrain','strainHint','wrapLeft','openBleeding','wrappedBleeding','bloodPressureAfter','bloodForecast','bloodHint','needLimits','conditionName','staminaRecoveryRate','fatigueRecovery','routeWeatherWindow','routeWeatherLine','weatherWindowRows','weatherOutlookMenu','timePreview','advanceField','fieldSlice']
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),parse=s=>acorn.parse(s,{ecmaVersion:'latest',sourceType:'script'}),sem=o=>JSON.stringify(o,(k,v)=>['start','end','loc','range'].includes(k)?undefined:typeof v==='bigint'?String(v):v)
const old=fs.readFileSync(process.argv[2],'utf8'),before=parse(old),moved=before.body.filter(n=>n.type==='FunctionDeclaration'&&names.includes(n.id.name))
assert.equal(moved.length,names.length)
let next=old
for(const n of moved.slice().reverse())next=next.slice(0,n.start)+next.slice(n.end)
const out="'use strict'\n// Original survival clock, need calculations and forecasts. Functions only.\n"+moved.map(n=>old.slice(n.start,n.end)).join('\n\n')+'\n'
const retained=parse(next),extracted=parse(out)
assert.equal(sem(retained.body),sem(before.body.filter(n=>!moved.includes(n))))
assert.equal(sem(extracted.body.slice(1)),sem(moved))
const report={previousCommit:'1ac10150b1ce855318685b684c6971b8f6b8c10e',previousCoreSha256:sha(old),retainedOriginalAst:true,extractedExactAst:true,moved:moved.map(n=>({name:n.id.name,bytes:n.end-n.start,sha256:sha(old.slice(n.start,n.end))})),bytesMoved:moved.reduce((a,n)=>a+n.end-n.start,0)}
if(process.argv.includes('--extract')){fs.writeFileSync(path.join(root,'src/game-core.js'),next);fs.writeFileSync(path.join(root,'src/survival-clock.js'),out)}
else assert.equal(fs.readFileSync(path.join(root,'src/survival-clock.js'),'utf8'),out)
fs.writeFileSync(path.join(here,'survival-extraction-proof.json'),JSON.stringify(report,null,2)+'\n')
console.log(report)
