import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),req=createRequire(import.meta.url)
const acorn=await import(req.resolve('acorn',{paths:[process.env.ABSENT_TOOLCHAIN_DEPS||root]}))
const report=JSON.parse(fs.readFileSync(path.join(root,'tools/toolchain/logistics-extraction.json'),'utf8'))
const read=(dir,file)=>fs.readFileSync(path.join(dir,'src',file),'utf8')
const parse=s=>acorn.parse(s,{ecmaVersion:'latest',sourceType:'script'})
const core=read(root,'game-core.js'),shelter=read(root,'shelter-runtime.js'),c=parse(core),s=parse(shelter)
const digest=x=>crypto.createHash('sha256').update(x).digest('hex')
const prior=process.argv[2]?read(path.resolve(process.argv[2]),'game-core.js'):null,old=prior?parse(prior):null
for(const record of report.declarations){
 const moved=s.body.filter(n=>n.type==='FunctionDeclaration'&&n.id.name===record.name)
 assert.equal(moved.length,1,record.name);assert(!c.body.some(n=>n.type==='FunctionDeclaration'&&n.id.name===record.name),record.name)
 const exact=shelter.slice(moved[0].start,moved[0].end);assert.equal(digest(exact),record.sha256,record.name);assert.equal(Buffer.byteLength(exact),record.bytes,record.name)
 if(old){const n=old.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===record.name);assert(n);assert.equal(prior.slice(n.start,n.end),exact,record.name)}
}
console.log('Logistics extraction: exact unchanged declaration bytes and unique module ownership.',report.moved)
