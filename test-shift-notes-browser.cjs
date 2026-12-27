const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow',acceptDownloads:true}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:true},target=p.getByRole('button',opts);if(!await target.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:20000})}}await target.tap({timeout:20000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New survival');await tap('Move in')
 await p.evaluate(()=>{g.p=[-8,-7.1];g.foes.forEach(f=>f.hp=0);const b=g.free;b.len={work:false,guard:false};b.store={food:3,water:4,scrap:2,parts:0,kits:0};b.filter=true;b.filterUsed=12;b.minutes=479;communityMenu()})
 await tap('Assign Len to maintenance');await p.getByText(/Next maintenance, if breakfast is complete: Clean rain filter/).waitFor()
 await p.evaluate(()=>{advanceField(1);communityMenu()});await p.getByText(/Cleaned rain filter/).waitFor()
 await tap('Resource history');await p.getByRole('button',{name:'Export resource history CSV'}).waitFor()
 const download=p.waitForEvent('download');await tap('Export resource history CSV');const file=await download;const raw=fs.readFileSync(await file.path(),'utf8');assert.equal(file.suggestedFilename(),'absent-red-pine-stock.csv');assert.equal(raw,'day,food,water,scrap\n1,2,3,2\n')
 await p.evaluate(()=>{g.free.minutes=510;play()});await p.waitForFunction(()=>lenAtHome()?.animation==='maintenance');assert(await p.evaluate(()=>clear(...lenAtHome().p)&&lenAtHome().p[0]<-9.7));assert.equal(await p.evaluate(()=>gl.getError()),0)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await p.getByRole('button',{name:/Continue survival/}).tap();await p.evaluate(()=>communityMenu());await tap('Resource history');const offlineDownload=p.waitForEvent('download');await tap('Export resource history CSV');const f=await offlineDownload;assert.equal(fs.readFileSync(await f.path(),'utf8'),raw);assert.deepEqual(errors,[])
 console.log('Actual mobile next shift preview, finite maintenance, visible work pose and exact local CSV download online/offline passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
