import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..'),req=createRequire(import.meta.url),dep=n=>import(req.resolve(n,{paths:[process.env.ABSENT_NOTEBOOK_DEPS||here]}))
const colorMod=await dep('colorjs.io'),Color=colorMod.default.default||colorMod.default,fontkit=await dep('fontkit')
const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
const pairs=[['main panel text','#f2eee2','#101e20'],['notebook card','#f4eee3','#172b2e'],['notebook secondary text','#c8d7cf','#172b2e'],['primary menu action','#0d2023','#efbe88']]
const contrasts=pairs.map(([role,fg,bg])=>{assert(html.includes(fg)&&html.includes(bg),'actual CSS pair missing');const ratio=new Color(fg).contrast(new Color(bg),'WCAG21');assert(ratio>=4.5,role);return {role,foreground:fg,background:bg,ratio:+ratio.toFixed(2)}})
const fonts=[]
for(const [file,chars] of [['atkinson-hyperlegible-latin-400-normal.woff2','ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,-:?!'],['barlow-condensed-latin-600-normal.woff2','ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789']]){
 const font=fontkit.openSync(path.join(root,'vendor',file)),missing=[...chars].filter(c=>!font.hasGlyphForCodePoint(c.codePointAt(0)))
 assert.deepEqual(missing,[]);fonts.push({file,name:font.fullName,glyphCoverage:font.characterSet.length,requiredGlyphs:chars.length})
}
const report={contrasts,fonts,limitations:'Deterministic CSS colour pairs and shipped WOFF2 glyph coverage, not a full accessibility or screen-reader audit.'}
fs.writeFileSync(path.join(here,'readability-report.json'),JSON.stringify(report,null,2)+'\n');console.log(report)
