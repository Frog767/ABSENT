import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {fileURLToPath,pathToFileURL} from 'node:url'
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..'),req=createRequire(import.meta.url)
const {build}=await import(pathToFileURL(req.resolve('esbuild',{paths:[process.env.ABSENT_BUNDLE_DEPS||here]})))
const result=await build({entryPoints:[path.join(here,'entry.mjs')],bundle:true,format:'iife',globalName:'ABSENTMotionMath',target:'es2020',minify:true,legalComments:'inline',write:false,platform:'browser',nodePaths:[path.join(process.env.ABSENT_SOURCE_DEPS||here,'node_modules')],banner:{js:'// Sprung 0.1.2 and BezierEasing 3.2.0, MIT; see MOTION_MATH_NOTICES.txt.'},footer:{js:'const ABSENT_MOTION_MATH_VERSION="motion-v1";'}})
const bundle=result.outputFiles[0].text,target=path.join(root,'vendor/motion-math-v1.js')
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(target,'utf8'),bundle)
else fs.writeFileSync(target,bundle)
const report={version:'motion-v1',sources:{sprungdesign:'0.1.2',bezierEasing:'3.2.0'},bytes:Buffer.byteLength(bundle),sha256:crypto.createHash('sha256').update(bundle).digest('hex')}
fs.writeFileSync(path.join(here,'report.json'),JSON.stringify(report,null,2)+'\n')
console.log(report)
