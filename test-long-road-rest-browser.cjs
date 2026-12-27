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
 await p.evaluate(()=>{const r=countyRoomAt(1),b=g.free;g.p=[r.x-.65,r.z-1.75];cx=g.p[0];cz=g.p[1];g.foes=[];g.grace=80;g.hunger=0;g.thirst=0;b.fatigue=75;b.wetness=70;b.coldStrain=35;b.minutes=240;b.countyCots={1:true};countyDoorWrite(r,true,0);stream();play();countyRoomMenu(r)})
 await tap('Long sleep · road cot');await tap(/^Sleep 2 hours · Wake at dawn/);await tap('Sleep now')
 assert.ok(await p.getByRole('heading',{name:'How you woke'}).isVisible());assert.deepEqual(await p.evaluate(()=>[g.free.minutes,g.free.countySleepLog[1].start,g.free.countySleepLog[1].end]),[360,240,360])
 assert.ok(await p.evaluate(()=>g.free.countySleepLog[1].after.fatigue<g.free.countySleepLog[1].before.fatigue));assert.ok(await p.evaluate(()=>g.free.countySleepLog[1].after.thirst>g.free.countySleepLog[1].before.thirst))
 await p.screenshot({path:'/tmp/absent-178-road-rest.png'});await tap('Back to shelter');await tap('Last road sleep summary');assert.ok(await p.getByRole('heading',{name:'How you woke'}).isVisible())
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 assert.deepEqual(await p.evaluate(()=>[g.free.countySleepLog[1].end,!!g.free.countySleepLog[2]]),[360,false]);assert.deepEqual(errors,[])
 console.log('Actual mobile regional dawn alarm, actual sleep needs and fatigue, per-refuge summary and offline resume passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
