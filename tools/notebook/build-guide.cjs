'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const MarkdownIt=require(require.resolve('markdown-it',{paths:[process.env.ABSENT_NOTEBOOK_DEPS||__dirname]}))
const md=new MarkdownIt({html:false}),src=fs.readFileSync(path.join(__dirname,'guide.md'),'utf8'),sections=src.trim().split(/^## /m).filter(Boolean)
const entries=sections.map((s,i)=>{const [title,...body]=s.trim().split('\n');assert(md.parse(body.join('\n'),{}).length>0);return {id:'guide'+i,title,body:body.join('\n').trim()}})
const out='// Original authored field guide.\nconst ABSENTFieldGuide=Object.freeze('+JSON.stringify(entries)+');\n'
const p=path.resolve(__dirname,'../../vendor/field-guide-v1.js');if(process.argv.includes('--check'))assert.equal(fs.readFileSync(p,'utf8'),out);else fs.writeFileSync(p,out)
console.log('Original field guide parsed into',entries.length,'local searchable Markdown cards.')
