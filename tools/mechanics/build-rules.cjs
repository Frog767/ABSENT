'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const YAML=require(require.resolve('yaml',{paths:[process.env.ABSENT_MECHANICS_DEPS||__dirname]}))
const raw=fs.readFileSync(path.join(__dirname,'workshop.yml'),'utf8'),doc=YAML.parseDocument(raw,{uniqueKeys:true,strict:true})
assert.deepEqual(doc.errors,[]);const d=doc.toJS({maxAliasCount:0})
const pos=(n,min=1,max=180)=>Number.isInteger(n)&&n>=min&&n<=max
for(const k of ['installScrap','installParts','installMinutes','startupMinutes','runMinutes','startupNoise'])assert(pos(d.generator[k]),k)
assert(d.generator.runMinutes>d.generator.startupMinutes)
assert.deepEqual(d.fuel.sites,[2,6]);assert(pos(d.fuel.searchMinutes))
assert(d.cover.location.length===2&&d.cover.location.every(Number.isFinite));assert(d.cover.reach>0&&d.cover.reach<3)
for(const k of ['searchMinutes','scrap','parts'])assert(pos(d.cover[k]),k)
assert(pos(d.repair.scrap)&&pos(d.repair.minutes)&&pos(d.radio.minutes))
const source='// Generated from tools/mechanics/workshop.yml by pinned YAML parser; fictional game rules.\nconst ABSENTWorkshopRules=Object.freeze('+JSON.stringify(d)+');\n'
const f=path.resolve(__dirname,'../../vendor/workshop-rules-v1.js')
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(f,'utf8'),source)
else fs.writeFileSync(f,source)
console.log('Validated YAML workshop tuning; generated runtime rule file is reproducible.')
