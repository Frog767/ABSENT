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
 const site=await p.evaluate(()=>{const b=g.free;g.p=[-8,-6];cx=g.p[0];cz=g.p[1];g.foes=[];g.grace=80;b.helped=true;b.lastRun=-1;b.store.food=4;b.store.water=4;b.store.scrap=1;const site=Object.keys(wreckDefs).map(Number)[0];b.wreckTrunks={[site]:{stock:{scrap:3,food:4},fuel:true}};stream();play();diner();return site})
 await tap('Cache collection');await tap(/Abandoned trunk/);await tap(/^Request scrap/);await p.screenshot({path:'/tmp/absent-149-trunk-collection.png'});await tap('Send June · spare meal')
 assert.deepEqual(await p.evaluate(site=>[g.free.trip.source,g.free.trip.requested,g.free.store.food,g.free.wreckTrunks[site].stock.scrap,g.free.wreckTrunks[site].fuel],site),['wreck',2,3,3,true])
 await p.evaluate(site=>{const b=g.free;b.wreckTrunks[site].stock.scrap=1;advanceField(b.trip.pickup-b.minutes-1)},site);assert.equal(await p.evaluate(()=>g.free.trip.picked),false)
 await p.evaluate(()=>advanceField(1));assert.deepEqual(await p.evaluate(site=>[g.free.trip.n,g.free.wreckTrunks[site].stock.scrap,g.free.store.scrap,g.free.wreckTrunks[site].fuel],site),[1,0,1,true])
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 await p.evaluate(()=>advanceField(g.free.trip.back-g.free.minutes));assert.deepEqual(await p.evaluate(site=>[g.free.trip,g.free.store.scrap,g.free.wreckTrunks[site].stock.scrap,g.free.wreckTrunks[site].fuel],site),[null,2,0,true]);assert.deepEqual(errors,[])
 console.log('Actual mobile trunk collection, actual ration departure, later finite source change/pickup and offline return with fuel untouched passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
