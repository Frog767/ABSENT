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
 await p.evaluate(()=>{const b=g.free,site=2,r=countyRoomAt(site),w=countyContactWindow(site);b.minutes=(w.first-1)*1440+600;g.foes=[];g.grace=80;g.water=0;g.p=[r.x+1.48,r.z-2.14];cx=g.p[0];cz=g.p[1];stream();play();countyContactTalk()})
 await tap(/^Promise to bring/);assert.deepEqual(await p.evaluate(()=>[g.free.countyContacts[2].promise.state,g.free.countyContacts[2].trust,g.water]),['pending',0,0])
 await p.evaluate(()=>countyPromisesMenu());await tap(/^Rhea · Pending/);await tap('Mark recorded meeting place');assert.equal(await p.evaluate(()=>g.free.roomBearing),2)
 await p.evaluate(()=>{g.water=1;const a=countyContactActor();if(a)g.p=a.p.slice();countyContactTalk()});await tap(/^Keep promise/);assert.deepEqual(await p.evaluate(()=>[g.water,g.free.countyContacts[2].pack.water,g.free.countyContacts[2].trust,g.free.countyContacts[2].promise.state]),[0,1,2,'kept'])
 await p.screenshot({path:'/tmp/absent-183-word-given.png'});await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 assert.deepEqual(await p.evaluate(()=>[g.free.countyContacts[2].promise.state,g.free.countyContacts[2].trust,g.free.countyContacts[2].pack.water]),['kept',2,1]);assert.deepEqual(errors,[])
 console.log('Actual mobile rare contact promise, known journal waypoint, finite local delivery and trust, offline saved consequence passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
