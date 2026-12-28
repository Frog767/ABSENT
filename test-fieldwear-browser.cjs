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
 const proof=await p.evaluate(()=>{g.foes=[];g.grace=90;g.p=[1,20];g.free.minutes=720;third=true;manualView='third';boom=2.8;quality=1;g.quiet=false;const c=paint[g.coat];globalThis.originalDetail=countyHeroDetail;countyHeroDetail=()=>false;const old=costume(c,true,false,0,false),farOld=costume(c,true,false,0,true);countyHeroDetail=originalDetail;const next=costume(c,true,false,0,false),far=costume(c,true,false,0,true);countyHeroDetail=()=>false;play();return {old:old.points.length,next:next.points.length,indices:next.indices.length,farSame:JSON.stringify(far.points)===JSON.stringify(farOld.points),finite:next.points.every(row=>row.every(Number.isFinite))}})
 // The exact 3.16 default near hero already had 2233 points / 11421 indices; 3.17 must preserve it.
 assert.ok(proof.old===1549&&proof.next===2233&&proof.indices===11421&&proof.farSame&&proof.finite,JSON.stringify(proof))
 await p.waitForTimeout(300);await p.screenshot({path:'/tmp/absent-232-old-avatar.png'})
 await p.evaluate(()=>{countyHeroDetail=originalDetail;play()});await p.waitForTimeout(300);await p.screenshot({path:'/tmp/absent-232-avatar.png'})
 assert.equal(await p.evaluate(()=>gl.getError()),0);const position=await p.evaluate(()=>g.p.slice())
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.deepEqual(await p.evaluate(()=>g.p),position);assert.equal(await p.evaluate(()=>countyHeroDetail(true,false)),true);assert.deepEqual(errors,[])
 console.log('Actual mobile near hero rounded mesh budget, far identical, actual third-person rendering and offline save passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
