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
 await p.evaluate(()=>{const b=g.free,k=b.kit;g.p=[-8,-6];cx=g.p[0];cz=g.p[1];g.foes=[];g.grace=80;k.items={restockBag:{type:'daypack',place:'pack',left:60}};k.slots={Back:'restockBag'};recalcKit();for(const key of Object.keys(goods))g[key]=0;b.packGoals={water:5,food:5,kits:2,parts:2,scrap:5};b.store={water:6,food:6,kits:2,parts:3,scrap:8};b.rations={enabled:true};b.workReserves={water:2,scrap:3};stream();play();diner()})
 await tap('Shared locker');await tap('Resupply pack');await p.screenshot({path:'/tmp/absent-145-resupply.png'});assert.deepEqual(await p.evaluate(()=>[restockQuote().total,restockQuote().after,g.water,g.free.store.water]),[12,12,0,6])
 // Stock changes after the quote; the first tap must not silently move a different batch.
 await p.evaluate(()=>{g.free.store.water--});await tap('Take 12 planned supplies');assert.equal(await p.evaluate(()=>g.water),0)
 await p.evaluate(()=>{g.free.store.water++;restockMenu()});await tap('Take 12 planned supplies');assert.deepEqual(await p.evaluate(()=>[g.water,g.food,g.kits,g.parts,g.scrap,g.free.store.water,g.free.store.food,loadUnits()]),[3,5,2,2,0,3,1,12])
 assert.deepEqual(await p.evaluate(()=>[tableForecast(g.free).shortFood,tableForecast(g.free).shortWater]),[0,0])
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 assert.deepEqual(await p.evaluate(()=>[g.water,g.food,g.kits,g.parts,g.free.store.water,g.free.store.food,loadUnits()]),[3,5,2,2,3,1,12]);assert.deepEqual(errors,[])
 console.log('Actual mobile shared locker resupply, explicit stale quote rejection, exact limited actual transfer, protected breakfast, offline ownership passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
