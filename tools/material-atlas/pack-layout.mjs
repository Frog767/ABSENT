import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
const here=path.dirname(fileURLToPath(import.meta.url)),req=createRequire(import.meta.url)
const {default:potpack}=await import(req.resolve('potpack',{paths:[process.env.ABSENT_ATLAS_DEPS||here]}))
const src=JSON.parse(fs.readFileSync(path.join(here,'source.json'),'utf8')),cells=src.map(m=>({id:m.tag-5,w:48,h:48}))
const shape=potpack(cells),columns=shape.w/48
assert.equal(columns,4);assert.equal(shape.h/48,5);assert.equal(shape.fill,1)
for(const c of cells)assert.deepEqual([c.x,c.y],[(c.id%columns)*48,Math.floor(c.id/columns)*48])
const data=JSON.stringify({width:shape.w,height:shape.h,columns,fill:shape.fill,cells:cells.sort((a,b)=>a.id-b.id)},null,2)+'\n'
const file=path.join(here,'layout.json');if(process.argv.includes('--check'))assert.equal(fs.readFileSync(file,'utf8'),data);else fs.writeFileSync(file,data)
console.log('Actual Potpack layout verified:',shape,columns,'columns')
