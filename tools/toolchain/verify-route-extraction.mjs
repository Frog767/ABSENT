// Original 3.46 -> 3.47 extraction into an independently versioned, declaration-only route bundle.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module'
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..'),req=createRequire(import.meta.url)
const acorn=await import(req.resolve('acorn',{paths:[process.env.ABSENT_TOOLCHAIN_DEPS||here]}))
const names=['localWalkTarget', 'localWalkPlot', 'pennyWaitingMapPlot', 'normalizedTownTarget', 'clearLocalWalk', 'rebuildLocalWalk', 'localWalkPartialNotice', 'updateLocalWalk', 'restoreLocalWalk', 'selectLocalWalk', 'localWalkArrival', 'route', 'countyRoomEntrance', 'countyRoomBearing', 'countyLocalPath', 'clearCountyBearing', 'markCountyRoom', 'countyRoomBrief', 'supplyWaypoint', 'clearSupplyBearing', 'markSupplyLocation', 'countyWalkPlan', 'countyWalkCommit', 'countyWalkPaceMenu', 'countyWalkPrep', 'countyOutingQuote', 'countyOutingMenu', 'countyWalkMenu', 'travel']
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),parse=s=>acorn.parse(s,{ecmaVersion:'latest',sourceType:'script'}),sem=o=>JSON.stringify(o,(k,v)=>['start','end','loc','range'].includes(k)?undefined:typeof v==='bigint'?String(v):v)
const old=fs.readFileSync(process.argv[2],'utf8'),before=parse(old),moved=before.body.filter(n=>n.type==='FunctionDeclaration'&&names.includes(n.id.name))
assert.equal(moved.length,names.length)
let next=old
for(const n of moved.slice().reverse())next=next.slice(0,n.start)+next.slice(n.end)
const out="'use strict'\n// Original local walk, county route, known supply bearings and outing declarations.\n"+moved.map(n=>old.slice(n.start,n.end)).join('\n\n')+'\n'
assert.equal(sem(parse(next).body),sem(before.body.filter(n=>!moved.includes(n))))
assert.equal(sem(parse(out).body.slice(1)),sem(moved))
const guard="||typeof ABSENT_SHELTER_BUILD!=='string'||ABSENT_SHELTER_BUILD!==ABSENT_BUILD_ID"
const expanded=guard+"||typeof ABSENT_ROUTE_BUILD!=='string'||ABSENT_ROUTE_BUILD!==ABSENT_BUILD_ID"
const expected=next.replace('3460-1','3470-1').replace('3.46 · FIELD HEADWEAR','3.47 · ROUTE FOUNDATIONS').replace(guard,expanded)
const report={previousCommit:'5e014cf9b6ec571191fdbcdd8b1024bc93efd42c',previousCoreSha256:sha(old),retainedOriginalCoreAst:true,extractedExactAst:true,explicitChanges:['release build identifier','menu release title','route build guard'],moved:moved.map(n=>({name:n.id.name,bytes:n.end-n.start,sha256:sha(old.slice(n.start,n.end))})),bytesMoved:moved.reduce((a,n)=>a+n.end-n.start,0)}
if(process.argv.includes('--extract')){fs.writeFileSync(path.join(root,'src/game-core.js'),expected);fs.writeFileSync(path.join(root,'src/route-runtime.js'),out)}
else{assert.equal(fs.readFileSync(path.join(root,'src/game-core.js'),'utf8'),expected);assert.equal(fs.readFileSync(path.join(root,'src/route-runtime.js'),'utf8'),out)}
fs.writeFileSync(path.join(here,'route-extraction-proof.json'),JSON.stringify(report,null,2)+'\n');console.log(report)
