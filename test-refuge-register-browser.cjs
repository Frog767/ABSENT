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
 await p.evaluate(()=>{const b=g.free;g.foes=[];g.grace=80;g.p=[0,0];cx=0;cz=0;b.countyVisits={2:true,3:true,4:true};b.countyInteriors={4:{2:{kits:1}},1:{0:{food:2}}};b.countyCots={4:true};b.countyWater={4:{count:2,filter:true,used:1}};b.countyDoors={4:{closed:true,wear:1}};stream();play();map()})
 await tap('Shelter register');await p.getByRole('tab',{name:'Regional',exact:true}).tap();assert.equal(await p.getByRole('button',{name:/Refuge · South Mill/}).count(),0);await tap(/^Refuge · Mercy Field aid station/);await p.screenshot({path:'/tmp/absent-161-refuge-register.png'})
 assert.deepEqual(await p.evaluate(()=>{const r=knownRegionalShelters()[0];return [r.site,r.cot,r.reserve,r.filter,r.load,r.searched,r.fixtures]}),[4,true,2,2,1,1,3]);const claim=await p.evaluate(()=>g.free.safehouse)
 await tap('Mark regional entrance');assert.deepEqual(await p.evaluate(()=>[g.free.roomBearing,g.free.safehouse]),[4,claim])
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 assert.deepEqual(await p.evaluate(()=>[g.free.roomBearing,knownRegionalShelters()[0].filter]),[4,2]);assert.deepEqual(errors,[])
 console.log('Actual mobile split shelter register, real known regional projects and stock, actual entrance route and offline marker passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
