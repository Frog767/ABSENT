// Original 3.40 -> 3.41 extraction into an independently versioned, declaration-only shelter bundle.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module'
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..'),req=createRequire(import.meta.url)
const acorn=await import(req.resolve('acorn',{paths:[process.env.ABSENT_TOOLCHAIN_DEPS||here]}))
const names=['shelterQuiet', 'canAffordRest', 'restPrepRows', 'restPrepAllowed', 'homeRestKey', 'homeRestReason', 'validHomeRestRecord', 'homeRestSummary', 'homeRestVitals', 'takeRest', 'alarm', 'redPinePatrolBodies', 'redPineGroundBodies', 'groundDutySegment', 'groundDutyPath', 'groundDutyPlan', 'routeProgress', 'beginGroundDuty', 'endGroundDuty', 'groundDutyStep', 'groundDutyActor', 'redPineGrounds', 'securityStatus', 'guardReady', 'securityNightProjection', 'securityNight', 'securityForecast', 'redPineDoorState', 'redPineDoorNear', 'redPineDoorOccupied', 'redPineDoorNoise', 'redPineDoorWrite', 'redPineDoorMenu', 'redPineDoorBreach', 'securityAccess', 'securityMenu', 'securityInspect', 'dutyConversation']
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),parse=s=>acorn.parse(s,{ecmaVersion:'latest',sourceType:'script'}),sem=o=>JSON.stringify(o,(k,v)=>['start','end','loc','range'].includes(k)?undefined:typeof v==='bigint'?String(v):v)
const old=fs.readFileSync(process.argv[2],'utf8'),before=parse(old),moved=before.body.filter(n=>n.type==='FunctionDeclaration'&&names.includes(n.id.name))
assert.equal(moved.length,names.length)
let next=old
for(const n of moved.slice().reverse())next=next.slice(0,n.start)+next.slice(n.end)
const out="'use strict'\n// Original shelter rest, Red Pine grounds, entrance and perimeter security declarations.\n"+moved.map(n=>old.slice(n.start,n.end)).join('\n\n')+'\n'
assert.equal(sem(parse(next).body),sem(before.body.filter(n=>!moved.includes(n))))
assert.equal(sem(parse(out).body.slice(1)),sem(moved))
const guard="||typeof ABSENT_INVENTORY_BUILD!=='string'||ABSENT_INVENTORY_BUILD!==ABSENT_BUILD_ID"
const expanded=guard+"||typeof ABSENT_SHELTER_BUILD!=='string'||ABSENT_SHELTER_BUILD!==ABSENT_BUILD_ID"
const expected=next.replace('3400-1','3410-1').replace('3.40 · SEARCH WHAT IS HERE','3.41 · SHELTER FOUNDATIONS').replace(guard,expanded)
const report={previousCommit:'bf31a224efeaf5c0742cfa624aba7dedbecee06d',previousCoreSha256:sha(old),retainedOriginalCoreAst:true,extractedExactAst:true,explicitChanges:['release build identifier','menu release title','shelter build guard'],moved:moved.map(n=>({name:n.id.name,bytes:n.end-n.start,sha256:sha(old.slice(n.start,n.end))})),bytesMoved:moved.reduce((a,n)=>a+n.end-n.start,0)}
if(process.argv.includes('--extract')){fs.writeFileSync(path.join(root,'src/game-core.js'),expected);fs.writeFileSync(path.join(root,'src/shelter-runtime.js'),out)}
else{assert.equal(fs.readFileSync(path.join(root,'src/game-core.js'),'utf8'),expected);assert.equal(fs.readFileSync(path.join(root,'src/shelter-runtime.js'),'utf8'),out)}
fs.writeFileSync(path.join(here,'shelter-extraction-proof.json'),JSON.stringify(report,null,2)+'\n');console.log(report)
