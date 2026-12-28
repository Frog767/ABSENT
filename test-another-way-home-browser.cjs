const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},button=p.getByRole('button',opts);if(!await button.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:45000})}}await button.tap({timeout:45000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in')
 // Controlled depleted-route fixture exercises the actual mobile alarm and world clock.
 await p.evaluate(()=>{const b=g.free;g.p=[-8,-7.1];g.foes.forEach(f=>f.hp=0);g.hunger=5;g.thirst=5;b.minutes=470;b.nextRain=1080;b.lastRun=0;b.helped=true;b.roundsOn=true;b.order='food';b.juneFoodReserve=0;b.store={food:3,water:0,kits:0,parts:0,scrap:0};diner()})
 const state=()=>p.evaluate(()=>({minute:g.free.minutes,food:g.food,water:g.water,locker:{...g.free.store},trip:g.free.trip?{...g.free.trip}:null,receipt:g.free.juneLastReturn||null,reserve:g.free.juneFoodReserve}))
 const before=await state();await p.getByRole('tab',{name:'People',exact:true}).tap();await tap('Supply board')
 await p.getByText(/Ordinary food route reserve · 0 \/ 36 meals/).waitFor();await p.getByText(/If a morning route is exhausted, June checks other genuine shortages/).waitFor()
 assert.deepEqual(await state(),before);await tap('Back to diner');await tap('Set alarm');await tap(/^Morning check/);await tap(/^Sleep until/)
 const sent=await state();assert.equal(sent.minute,480);assert.equal(sent.trip.item,'water');assert.equal(sent.trip.back,570);assert.equal(sent.locker.food,2);assert.equal(sent.locker.water,0);assert.equal(sent.reserve,0);assert.equal(sent.food,before.food);assert.equal(sent.water,before.water)
 await tap('Set alarm');await tap(/^June home/);await tap(/^Sleep until/);const returned=await state()
 assert.equal(returned.minute,570);assert.equal(returned.trip,null);assert.equal(returned.locker.food,2);assert.equal(returned.locker.water,3);assert.equal(returned.reserve,0);assert.equal(returned.receipt.item,'water');assert.equal(returned.receipt.n,3)
 await p.getByText('Diner status · June home · +3 bottles',{exact:true}).waitFor();await p.screenshot({path:'/tmp/absent-293-fallback-receipt.png'})
 await tap('Open pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);const resumed=await state();assert.equal(resumed.reserve,0);assert.deepEqual(resumed.locker,returned.locker);assert.deepEqual(resumed.receipt,returned.receipt);assert.deepEqual(errors,[])
 console.log('Actual mobile alarm, controlled depleted food route, alternate renewable supply receipt and offline save passed.',{reserve:resumed.reserve,locker:resumed.locker})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
