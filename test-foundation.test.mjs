import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import {fileURLToPath} from 'node:url'
import {describe,it,expect} from 'vitest'
import * as fc from 'fast-check'

// Run from a temporary dev dependency folder so nothing is shipped to phones.
const repo=process.env.ABSENT_REPO||path.dirname(fileURLToPath(import.meta.url))
const ctx=vm.createContext({})
vm.runInContext(fs.readFileSync(path.join(repo,'vendor/game-libs-v6.js'),'utf8'),ctx)
const lib=ctx.ABSENTLib
const oldCheck=(d,survival)=>!!(d&&typeof d.name==='string'&&Number.isInteger(d.hp)&&d.hp>=0&&d.hp<=3&&Array.isArray(d.p)&&d.p.length===2&&d.p.every(Number.isFinite)&&!!d.free===survival&&(!d.free||(Number.isFinite(d.free.minutes)&&d.free.minutes>=0&&typeof d.free==='object'&&!Array.isArray(d.free))))
describe('Field Tools foundation',()=>{
 it('preserves exact legacy recovery acceptance for generated checkpoint data',()=>{
  fc.assert(fc.property(fc.record({
   name:fc.oneof(fc.string(),fc.integer(),fc.constant(null)),
   hp:fc.oneof(fc.integer({min:-2,max:5}),fc.string(),fc.double()),
   p:fc.oneof(fc.array(fc.oneof(fc.double(),fc.string(),fc.constant(null)),{maxLength:3}),fc.constant(null)),
   free:fc.oneof(fc.constant(undefined),fc.constant(null),fc.boolean(),fc.record({minutes:fc.oneof(fc.double(),fc.string(),fc.constant(null))}))
  }),fc.boolean(),(d,survival)=>{
   expect(lib.validCheckpoint(d,survival)).toBe(oldCheck(d,survival))
  }),{numRuns:750,seed:2901})
 })
 it('accepts intact legacy saves, including final loss, but rejects invalid mode or clock',()=>{
  const d={name:'Lee',hp:0,p:[-8,-7.1],dead:true,free:{minutes:432,custom:'keep'}}
  expect(lib.validCheckpoint(d,true)).toBe(true)
  expect(lib.validCheckpoint(d,false)).toBe(false)
  expect(lib.validCheckpoint({...d,free:{minutes:-1}},true)).toBe(false)
  expect(lib.validCheckpoint({...d,free:null},false)).toBe(true)
 })
 it('uses a stable seeded permutation with each visitor exactly once',()=>{
  fc.assert(fc.property(fc.string(),worldSeed=>{
   const a=Array.from(lib.visitorOrder(worldSeed,9))
   expect(a).toEqual(Array.from(lib.visitorOrder(worldSeed,9)))
   expect(a.slice().sort((a,b)=>a-b)).toEqual([0,1,2,3,4,5,6,7,8])
   const today=a.filter(n=>n<5),tomorrow=a.filter(n=>(n+4)%9<5)
   expect(new Set([...today,...tomorrow]).size).toBe(9)
  }),{numRuns:200,seed:2902})
 })
 it('matches the original model transform over varied coordinates and rotations',()=>{
  const num=fc.double({min:-20,max:20,noNaN:true})
  fc.assert(fc.property(num,num,num,num,num,num,num,num,(u,w,h,x,z,y,size,angle)=>{
   const [a,b,c]=lib.modelVertices([[u,w,h]],x,z,y,size,angle)[0]
   expect(Math.abs(a-(x+size*(u*Math.cos(angle)-w*Math.sin(angle))))).toBeLessThan(1e-9)
   expect(Math.abs(b-(z+size*(u*Math.sin(angle)+w*Math.cos(angle))))).toBeLessThan(1e-9)
   expect(c).toBe(y+size*h)
  }),{numRuns:250,seed:2903})
 })
})

describe('Kit and Signal',()=>{
 it('round trips Unicode and legacy text backups without changing their contents',()=>{
  fc.assert(fc.property(fc.string(),text=>{expect(lib.unpackBackup(lib.packBackup(text))).toBe(text);expect(lib.unpackBackup(text)).toBe(text)}),{numRuns:100,seed:3001});
  expect(lib.unpackBackup(new Uint8Array(22))).toBeNull();
 })
 it('fuzzy searches exact equipment IDs and excludes unrelated items',()=>{
  const items=[{id:'a',name:'Canvas pack',kind:'Back',detail:'Soft canvas'},{id:'b',name:'Claw hammer',kind:'Weapon',detail:'Knocks back'}];
  expect(Array.from(lib.searchItems(items,'canvs pack'))).toEqual(['a']);
  expect(Array.from(lib.searchItems(items,'qzxnosuchthing'))).toEqual([]);
 })
})
