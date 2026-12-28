const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},target=p.getByRole('button',opts);if(!await target.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:20000})}}await target.tap({timeout:20000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in')
 // Fixture-assisted actual local diner materials and later worn filter.
 // Actual existing installed collector and exact resource state. The
 // new fitted mesh only changes near/full graphics; reduced is fallback.
 await p.evaluate(()=>{g.p=[-8,-8.4];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;g.cool=g.evade=0;g.food=2;g.water=2;g.hunger=5;g.thirst=4;g.scrap=2;g.parts=1;g.free.stock[0]={food:0,water:0};quality=1;const original=rainCollectorModel;window.__drum=null;rainCollectorModel=(...args)=>{const start=v.length,result=original(...args);window.__drum={result,vertices:v.length-start};return result};play()})
 await tap('Diner');await tap(/^Fit rain filter/);const fitted=await p.evaluate(()=>({filter:g.free.filter,left:filterLeft(g.free),scrap:g.scrap,parts:g.parts,locker:{...g.free.store}}));assert.ok(fitted.filter&&fitted.left===12&&fitted.scrap===0&&fitted.parts===0)
 await p.evaluate(()=>{g.p=[-10.2,-3.75];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;play();window.__drum=null})
 await p.waitForFunction(()=>window.__drum?.result===true&&window.__drum.vertices===7560,{},{timeout:60000});await p.screenshot({path:'/tmp/absent-432-drum-full.png'});assert.equal(await p.evaluate(()=>gl.getError()),0)
 await p.evaluate(()=>{quality=.65;window.__drum=null;play()});await p.waitForFunction(()=>window.__drum?.result===false&&window.__drum.vertices===0);await p.screenshot({path:'/tmp/absent-432-drum-reduced.png'});assert.equal(await p.evaluate(()=>gl.getError()),0);assert.deepEqual(await p.evaluate(()=>({filter:g.free.filter,left:filterLeft(g.free),scrap:g.scrap,parts:g.parts,locker:{...g.free.store}})),fitted);assert.deepEqual(errors,[])
 console.log('Actual mobile original filter installation, verified CC0 fitted 420 triangle drum at full, unchanged reduced fallback and resource state passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
