import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {fileURLToPath,pathToFileURL} from 'node:url'
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..'),req=createRequire(import.meta.url)
const {build}=await import(pathToFileURL(req.resolve('esbuild',{paths:[process.env.ABSENT_BUNDLE_DEPS||here]})))
const result=await build({entryPoints:[path.join(here,'entry.mjs')],bundle:true,format:'iife',globalName:'ABSENTNearestPile',target:'es2020',minify:true,legalComments:'inline',write:false,platform:'browser',nodePaths:[path.join(process.env.ABSENT_SOURCE_DEPS||here,'node_modules')],banner:{js:'// RBush-KNN 4.0.0, ISC; tinyqueue 2.0.3, ISC; see NEAREST_PILE_NOTICES.txt.'},footer:{js:'const ABSENT_NEAREST_PILE_VERSION="nearest-v1";'}})
const bundle=result.outputFiles[0].text,target=path.join(root,'vendor/nearest-pile-v1.js')
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(target,'utf8'),bundle)
else fs.writeFileSync(target,bundle)
const report={version:'nearest-v1',sources:{rbushKnn:'4.0.0',tinyqueue:'2.0.3'},bytes:Buffer.byteLength(bundle),sha256:crypto.createHash('sha256').update(bundle).digest('hex')}
fs.writeFileSync(path.join(here,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(report)
