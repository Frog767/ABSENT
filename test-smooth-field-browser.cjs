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
 await p.waitForFunction(()=>measuredFrame?.samples>=24,{},{timeout:60000});const sample=await p.evaluate(()=>measuredFrame);assert.ok(sample.fps>0&&sample.median>0)
 await tap('Pack');await tap('Controls & settings');await tap('Device checks');assert.ok(await p.getByText(/Last measured gameplay sample/).isVisible());await p.screenshot({path:'/tmp/absent-189-device-frame.png'});await tap('Back')
 await tap('Graphics · full');assert.equal(await p.evaluate(()=>quality),.65);assert.equal(await p.evaluate(()=>localStorage.getItem('absent-graphics-quality')),'reduced')
 await tap('Adaptive graphics · off');assert.equal(await p.evaluate(()=>localStorage.getItem('absent-adaptive-graphics')),'on');await tap('Adaptive graphics · on');assert.equal(await p.evaluate(()=>quality),.65)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 assert.deepEqual(await p.evaluate(()=>[quality,manualQuality,adaptiveGraphics]),[.65,.65,false]);await tap('Pack');await tap('Controls & settings');await tap('Graphics · reduced');assert.equal(await p.evaluate(()=>quality),1);assert.deepEqual(errors,[])
 console.log('Actual mobile real local frame measurement, persisted manual graphics, adaptive opt-in/out and offline graphics restoration passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
