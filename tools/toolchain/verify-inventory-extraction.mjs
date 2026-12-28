// Original 3.26 -> 3.27 extraction into an independently versioned, declaration-only inventory bundle.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module'
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..'),req=createRequire(import.meta.url)
const acorn=await import(req.resolve('acorn',{paths:[process.env.ABSENT_TOOLCHAIN_DEPS||here]}))
const names=['makeKit','ensureCraftMaterials','worn','strikeCost','readyWeapon','kitCapacity','recalcKit','unclip','fitItem','wearDown','kitHit','fever','kitStatus','kitTime','kitTick','warmFoodLeft','warmMealEffect','kitUse','kitHint','kitIds','kitLoad','ensurePileIndex','pileIdsNear','pileNear','groundPile','cleanPile','storageCap','storageLoad','canStore','storageLabelText','storageLabelKind','storageLabelAccess','applyStorageLabel','storageLabelMenu','putContainer','takeContainer','kitMove','groundBatchInfo','groundBatchQuote','groundView','findRows','itemIcon','loadText','kitLabel','kitSummary','orderedPack','savePackOrder','loadSorter','organizePack','itemThumbnail','stackMenu','gearSession','saveGearScroll','openGear','gearMenu','itemMenu','expired','useReason','quickRows','kitCare','rigTool','resetPackFilter','packKind','packStackArt','packWeightRows','packMaintenanceRows','packCapacityOptions','packReviewCapacityQuote','packReviewMenu','packItemRows','packFilterMarkup','attachPackFilter','slotEligible','slotPicker','packSlotRows','foodClockRows','foodClockReady','foodClockEat','foodClockDiscard','foodClockDiscardQuote','localFishStation','fishPackDetail','foodClockRawInfo','foodClockMenu','packConsume']
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),parse=s=>acorn.parse(s,{ecmaVersion:'latest',sourceType:'script'}),sem=o=>JSON.stringify(o,(k,v)=>['start','end','loc','range'].includes(k)?undefined:typeof v==='bigint'?String(v):v)
const old=fs.readFileSync(process.argv[2],'utf8'),before=parse(old),moved=before.body.filter(n=>n.type==='FunctionDeclaration'&&names.includes(n.id.name))
assert.equal(moved.length,names.length)
let next=old
for(const n of moved.slice().reverse())next=next.slice(0,n.start)+next.slice(n.end)
const out="'use strict'\n// Original carried-item ownership, finite storage, pack/gear and food-clock declarations.\n"+moved.map(n=>old.slice(n.start,n.end)).join('\n\n')+'\n'
assert.equal(sem(parse(next).body),sem(before.body.filter(n=>!moved.includes(n))))
assert.equal(sem(parse(out).body.slice(1)),sem(moved))
const guard="||typeof ABSENT_FIELD_PLANNING_BUILD!=='string'||ABSENT_FIELD_PLANNING_BUILD!==ABSENT_BUILD_ID"
const expanded=guard+"||typeof ABSENT_INVENTORY_BUILD!=='string'||ABSENT_INVENTORY_BUILD!==ABSENT_BUILD_ID"
const expected=next.replace('3260-1','3270-1').replace('3.26 · READY TO PLAY','3.27 · INVENTORY FOUNDATIONS').replace(guard,expanded)
const report={previousCommit:'9cc1b7ce085bd34c897d77a01c1df6c50ae608ee',previousCoreSha256:sha(old),retainedOriginalCoreAst:true,extractedExactAst:true,explicitChanges:['release build identifier','menu release title','inventory build guard'],moved:moved.map(n=>({name:n.id.name,bytes:n.end-n.start,sha256:sha(old.slice(n.start,n.end))})),bytesMoved:moved.reduce((a,n)=>a+n.end-n.start,0)}
if(process.argv.includes('--extract')){fs.writeFileSync(path.join(root,'src/game-core.js'),expected);fs.writeFileSync(path.join(root,'src/inventory-runtime.js'),out)}
else{assert.equal(fs.readFileSync(path.join(root,'src/game-core.js'),'utf8'),expected);assert.equal(fs.readFileSync(path.join(root,'src/inventory-runtime.js'),'utf8'),out)}
fs.writeFileSync(path.join(here,'inventory-extraction-proof.json'),JSON.stringify(report,null,2)+'\n');console.log(report)
