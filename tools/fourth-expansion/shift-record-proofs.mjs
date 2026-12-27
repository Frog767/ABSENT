import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {generateSync} from 'json-schema-faker';import {parse,stringify} from 'lossless-json';import {decodeTime} from 'ulid';import {createRecord,validRecord} from './shift-tools.mjs'
const root=path.resolve(process.argv[2]||'.'),require=createRequire(import.meta.url)
const t=fs.readFileSync(path.join(root,'test.cjs'),'utf8'),prefix=t.slice(0,t.indexOf('run(`'))
const fixture=String.raw`{
create(true);start(true);g.foes.forEach(f=>f.hp=0);const b=g.free;b.len={maintenance:true};b.store={food:3,water:3,scrap:2,parts:0,kits:0};b.filter=true;b.filterUsed=12;b.minutes=479;advanceField(1);save()
console.log('__CHECKPOINT__',localStorage.getItem(wildSlot))
}`
let raw;const cwd=process.cwd();try{process.chdir(root);new Function('require','console',prefix+"\nvm.runInContext(fs.readFileSync('vendor/shift-tools-v1.js','utf8'),ctx)\nrun("+JSON.stringify(fixture)+")")(require,{...console,log:(key,value)=>{if(key==='__CHECKPOINT__')raw=value}})}finally{process.chdir(cwd)}
assert(raw);const checkpoint=JSON.parse(raw),actual=checkpoint.free.shiftNotes[0];assert(validRecord(actual));assert.equal(decodeTime(actual.id),Date.UTC(2026,9,14)+actual.minute*60000)
const encoded=stringify(parse(raw));assert.deepEqual(JSON.parse(encoded),checkpoint);assert.equal(encoded,raw)
const huge='{"futureSyntheticCounter":9007199254740993,"fraction":0.12345678901234567890123456789}';assert.equal(stringify(parse(huge)),huge)
const schema={type:'object',additionalProperties:false,required:['day','minute','name','assignment','food','water','outcome','scrapUsed','extraWaterUsed'],properties:{day:{type:'integer',minimum:1,maximum:90},minute:{type:'integer',minimum:480,maximum:129600},name:{enum:['Len']},assignment:{enum:['Self-directed','Maintenance','Perimeter watch','Garden','Rest']},food:{type:'boolean'},water:{type:'boolean'},outcome:{type:'string',minLength:1,maxLength:40},scrapUsed:{type:'integer',minimum:0,maximum:5},extraWaterUsed:{type:'integer',minimum:0,maximum:5}}}
let valid=0,rejected=0;const ids=new Set()
for(let i=0;i<64;i++){const facts=generateSync(schema,{seed:i});const r=createRecord(facts,'fixture-'+i);assert(r.isOk(),JSON.stringify(facts));assert(validRecord(r.value));ids.add(r.value.id);valid++;assert(createRecord({...facts,day:-1},'x').isErr());assert(!validRecord({...r.value,id:'bad'}));assert(!validRecord({...r.value,scrapUsed:-1}));rejected+=3}
assert.equal(ids.size,64)
const report={actualNativeCheckpoint:{bytes:Buffer.byteLength(raw),losslessExactRoundTrip:true,recordTimestamp:decodeTime(actual.id),knownName:actual.name},losslessJson:{realCheckpointExact:true,syntheticFuturePrecisionExact:true},schemaFaker:{generatedFixtures:valid,distinctULIDs:ids.size,invalidMutationsRejected:rejected,fixtureOnly:true},neverthrow:{actualRecordValidated:true,invalidTypedResult:true},rationalModel:'Actual native runtime focused test covers exact halves and original whole meal accounting.'};fs.writeFileSync(path.join(root,'tools/fourth-expansion/shift-record-proof.json'),JSON.stringify(report,null,2)+'\n');console.log(report)
