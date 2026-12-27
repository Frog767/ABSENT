'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_TOOLCHAIN_DEPS||__dirname]}))
const {Type}=dep('@sinclair/typebox'),{TypeCompiler}=dep('@sinclair/typebox/compiler'),{parse}=dep('csv-parse/sync')
const facts=['safehouse','watch','fuel','workshop','garden','irrigation','storage','annex','fence','shutter','vehicle','resident','hygiene','kitchen']
const schema=Type.Object({id:Type.String({pattern:'^[a-z]+$'}),title:Type.String({minLength:1,maxLength:70}),fact:Type.Union(facts.map(f=>Type.Literal(f))),description:Type.String({minLength:12,maxLength:180})},{additionalProperties:false})
const validation=TypeCompiler.Compile(schema)
const records=parse(fs.readFileSync(path.join(__dirname,'objectives.csv'),'utf8'),{columns:true,skip_empty_lines:true,trim:true})
assert(records.length===14&&new Set(records.map(x=>x.id)).size===records.length)
for(const r of records)assert(validation.Check(r),JSON.stringify([...validation.Errors(r)]))
assert(!validation.Check({...records[0],fact:'arbitrary-expression'}));assert(!validation.Check({...records[0],unknown:true}));assert(!validation.Check({...records[0],description:''}))
const source='// Original optional field objectives generated from validated CSV. No rewards or forced progression.\nconst ABSENTFieldObjectives=Object.freeze('+JSON.stringify(records)+');\n'
const out=path.resolve(__dirname,'../../vendor/field-objectives-v1.js');if(process.argv.includes('--check'))assert.equal(fs.readFileSync(out,'utf8'),source);else fs.writeFileSync(out,source)
console.log('CSV-parse and TypeBox validated',records.length,'actual original objective cards and rejected invalid fixture rows.')
