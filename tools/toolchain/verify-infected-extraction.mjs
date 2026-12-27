// Original 2.38 -> 2.39 extraction proof. Pass previous canonical core.
// Move only complete FunctionDeclarations, preserve exact original AST/bytes.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module'
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..'),req=createRequire(import.meta.url)
const acorn=await import(req.resolve('acorn',{paths:[process.env.ABSENT_TOOLCHAIN_DEPS||here]}))
const names=['movementHearingRange','clearApproach','freeSpot','patrolKey','recordFoes','patrolLedger','trimPatrols','rememberPatrol','patrolPoint','persistentSpawn','patrolRefresh','spawn','sight','detour','infectedStride','countyMuffledFootstep','countyCoarseObservation','countyScentObservation','infected','infectedSightRange']
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),parse=s=>acorn.parse(s,{ecmaVersion:'latest',sourceType:'script'}),sem=o=>JSON.stringify(o,(k,v)=>['start','end','loc','range'].includes(k)?undefined:typeof v==='bigint'?String(v):v)
const old=fs.readFileSync(process.argv[2],'utf8'),before=parse(old),moved=before.body.filter(n=>n.type==='FunctionDeclaration'&&names.includes(n.id.name))
assert.equal(moved.length,names.length)
let next=old
for(const n of moved.slice().reverse())next=next.slice(0,n.start)+next.slice(n.end)
const out="'use strict'\n// Original infected observations, patrol persistence and movement decisions. Function declarations only.\n"+moved.map(n=>old.slice(n.start,n.end)).join('\n\n')+'\n'
assert.equal(sem(parse(next).body),sem(before.body.filter(n=>!moved.includes(n))))
assert.equal(sem(parse(out).body.slice(1)),sem(moved))
const report={previousCoreSha256:sha(old),retainedOriginalAst:true,extractedExactAst:true,moved:moved.map(n=>({name:n.id.name,bytes:n.end-n.start,sha256:sha(old.slice(n.start,n.end))})),bytesMoved:moved.reduce((a,n)=>a+n.end-n.start,0)}
if(process.argv.includes('--extract')){fs.writeFileSync(path.join(root,'src/game-core.js'),next);fs.writeFileSync(path.join(root,'src/infected-ai.js'),out)}else assert.equal(fs.readFileSync(path.join(root,'src/infected-ai.js'),'utf8'),out)
fs.writeFileSync(path.join(here,'infected-extraction-proof.json'),JSON.stringify(report,null,2)+'\n');console.log(report)
