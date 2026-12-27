import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..'),req=createRequire(import.meta.url)
const dep=n=>import(req.resolve(n,{paths:[process.env.ABSENT_TOOLCHAIN_DEPS||here]}))
const acorn=await dep('acorn'),ms=await dep('magic-string'),MagicString=ms.default?.default||ms.default,lexer=await dep('es-module-lexer'),traceMod=await dep('@jridgewell/trace-mapping'),trace=traceMod.default||traceMod
await lexer.init
const src=fs.readFileSync(path.join(root,'src/game-core.js'),'utf8')
const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',locations:true})
const names=['start','save','play','frame','clear','fieldSlice','fieldNotes'],points=names.map(name=>{const n=ast.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name);assert(n,name);return {name,line:n.loc.start.line,column:n.loc.start.column}})
const coreHeader='// ABSENT local core. Authored in src/game-core.js; use tools/toolchain/build-core.mjs.\n'
const transformed=new MagicString(src);transformed.prepend(coreHeader);transformed.append('\n//# sourceMappingURL=../tools/toolchain/game-core-v1.js.map\n')
const code=transformed.toString(),map=transformed.generateMap({source:'../../src/game-core.js',file:'../../vendor/game-core-v1.js',includeContent:false,hires:'boundary'}).toString()
const tm=new trace.TraceMap(map)
for(const p of points){const got=trace.originalPositionFor(tm,{line:p.line+1,column:p.column});assert.equal(got.line,p.line,p.name);assert.equal(got.column,p.column,p.name);assert(got.source.endsWith('src/game-core.js'))}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),scripts=[...html.matchAll(/<script src="(vendor\/[^"]+\.js)"/g)].map(m=>m[1])
const lazy=[...code.matchAll(/\.src=['"](vendor\/[^'"]+\.js)['"]/g)].map(m=>m[1])
const seen=[...new Set([...scripts,...lazy])],external=[]
for(const f of seen){const source=f==='vendor/game-core-v1.js'?code:fs.readFileSync(path.join(root,f),'utf8');const [imports]=lexer.parse(source);for(const i of imports)if(typeof i.n==='string'&&/^(https?:|\/\/)/i.test(i.n))external.push({f,url:i.n})}
assert.deepEqual(external,[]);assert(scripts.includes('vendor/game-core-v1.js'));assert(!html.includes('<script>'))
const outputs=[['vendor/game-core-v1.js',code],['tools/toolchain/game-core-v1.js.map',map]]
for(const [f,data] of outputs){const p=path.join(root,f);if(process.argv.includes('--check'))assert.equal(fs.readFileSync(p,'utf8'),data);else fs.writeFileSync(p,data)}
const report={canonicalBytes:Buffer.byteLength(src),emittedBytes:Buffer.byteLength(code),indexBytes:Buffer.byteLength(html),topLevelStatements:ast.body.length,verifiedMappings:points,offlineChunks:seen.length,externalImports:external}
fs.writeFileSync(path.join(here,'report.json'),JSON.stringify(report,null,2)+'\n')
console.log('Acorn parse, MagicString emitted core, TraceMapping anchors and ES module offline import scan passed.',report)
