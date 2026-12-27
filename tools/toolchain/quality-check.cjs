'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{createRequire}=require('node:module')
const d=n=>require(require.resolve(n,{paths:[process.env.ABSENT_TOOLCHAIN_DEPS||__dirname]})),root=path.resolve(__dirname,'../..')
;(async()=>{
 const {ESLint}=d('eslint'),{HtmlValidate}=d('html-validate'),style=d('stylelint'),stylelint=style.default||style
 const es=new ESLint({cwd:root,overrideConfigFile:path.join(__dirname,'eslint.config.mjs')})
 const files=['tools/toolchain/build-core.mjs','tools/toolchain/build-objectives.cjs','tools/toolchain/objective-engine.test.cjs','tools/toolchain/quality-check.cjs']
 const lint=await es.lintFiles(files.map(f=>path.join(root,f)))
 assert.equal(lint.reduce((n,f)=>n+f.errorCount,0),0,JSON.stringify(lint.flatMap(f=>f.messages),null,2))
 const bad=await es.lintText('const x = unknownValue; console.log(x);',{filePath:path.join(root,'tools/toolchain/bad.cjs')});assert(bad[0].messages.some(m=>m.ruleId==='no-undef'))
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),shell=html.match(/<main aria-label="ABSENT game">[\s\S]*?<\/main>/)[0]
 const source=fs.readFileSync(path.join(root,'test.cjs'),'utf8'),at=source.indexOf('\nrun(`create();start();'),old=process.cwd()
 process.chdir(root);let board
 try{const run=new Function('require',source.slice(0,at)+'\nreturn run;')(createRequire(__filename));board=run('create(true);start(true);objectiveBoard();ui.innerHTML')}finally{process.chdir(old)}
 const hv=new HtmlValidate({rules:{'no-dup-id':'error','element-permitted-content':'error','element-required-attributes':'error'}})
 const htmlResults=[]
 for(const [name,markup] of [['actual loading shell',shell],['actual objective board',board]]){const res=await hv.validateString(markup);htmlResults.push({name,valid:res.valid});assert(res.valid,JSON.stringify(res.results))}
 assert(!(await hv.validateString('<div id="duplicate"></div><div id="duplicate"></div>')).valid)
 const css=fs.readFileSync(path.join(root,'vendor/objective-board.css'),'utf8'),lintStyle=stylelint.lint||stylelint.default?.lint
 const cssConfig={rules:{'block-no-empty':true,'color-no-invalid-hex':true,'declaration-block-no-duplicate-properties':true,'property-no-unknown':true}}
 const result=await lintStyle({code:css,codeFilename:path.join(root,'vendor/objective-board.css'),config:cssConfig});assert(!result.errored,JSON.stringify(result.results.map(r=>r.warnings)))
 const badCSS=await lintStyle({code:'a { color: #xyz; made-up-property: red; }',config:cssConfig});assert(badCSS.errored)
 const report={eslintFiles:files,eslintNegativeFixture:'undefined variable rejected',html:htmlResults,htmlNegativeFixture:'duplicate id rejected',stylelint:'actual objective-board.css passes; invalid color/property rejected'}
 fs.writeFileSync(path.join(__dirname,'quality-report.json'),JSON.stringify(report,null,2)+'\n');console.log(report)
})().catch(e=>{console.error(e);process.exitCode=1})
