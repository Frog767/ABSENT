const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},button=p.getByRole('button',opts);if(!await button.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:20000})}}await button.tap({timeout:20000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in')
 await p.evaluate(()=>{const r=countyRoomAt(3),b=g.free;g.p=[r.x,r.z-1];cx=g.p[0];cz=g.p[1];g.foes=[];g.grace=80;g.hunger=0;g.thirst=0;g.scrap=4;g.parts=2;b.kit.items.roofClothA={type:'cloth',place:'pack',left:0};b.kit.items.roofClothB={type:'cloth',place:'pack',left:0};recalcKit();countyDoorWrite(r,true,0);stream();play();countyRoomMenu(r)})
 const clock=await p.evaluate(()=>g.free.minutes);assert.equal(await p.evaluate(()=>countyWeatherCovered()),false);await tap(/^Mend roof · 3 scrap/);await tap('Mend roof · 60 min')
 assert.deepEqual(await p.evaluate(()=>[countyWeatherCovered(),g.scrap,g.parts,!!g.free.kit.items.roofClothA,!!g.free.kit.items.roofClothB,knownRegionalShelters().some(r=>r.site===3),countyRoomAt(5).roofed]),[true,1,1,false,false,true,false])
 assert.ok(Math.abs(await p.evaluate(()=>g.free.minutes)-clock-60)<.05);assert.ok(await p.getByText(/Patched roof · sheltered from rain/).isVisible())
 await p.evaluate(()=>{const r=countyRoomAt(3);g.p=[r.x,r.z-8];cx=g.p[0];cz=g.p[1];third=false;manualView='iso';stream();play()});await p.waitForFunction(()=>countyRoofCutSite===null);await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>gl.getError()),0);await p.screenshot({path:'/tmp/absent-173-patched-roof.png'})
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 assert.deepEqual(await p.evaluate(()=>[countyRoomAt(3).patched,countyRoomAt(5).patched,knownRegionalShelters().some(r=>r.site===3)]),[true,false,true]);assert.deepEqual(errors,[])
 console.log('Actual mobile repair action, finite material and time cost, genuine cover, visible roof and independent offline refuge passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
