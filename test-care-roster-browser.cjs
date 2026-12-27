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
 await p.evaluate(()=>{const b=g.free;g.p=[-8,-8];cx=g.p[0];cz=g.p[1];g.foes=[];g.grace=80;b.minutes=479;b.len={work:true,missed:2};b.dee={maintenance:false,missed:1};b.rhea={work:true,missed:2};b.store.food=b.store.water=0;g.food=g.water=0;advanceField(1);b.store.food=b.store.water=3;b.workReserves={food:2,water:2};communityMenu()})
 await tap('Care board');assert.ok(await p.getByRole('heading',{name:'Resident care board'}).isVisible());await p.screenshot({path:'/tmp/absent-192-care-board.png'});await tap('Next local resident · Len');await tap('Give shared late meal · 5 min');await tap('Give shared late water · 5 min')
 assert.deepEqual(await p.evaluate(()=>[g.free.store.food,g.free.store.water,g.food,g.water,g.free.len.missed,g.free.lateCare.length]),[2,2,0,0,0,2]);await tap('Back');assert.ok(await p.getByRole('heading',{name:'Resident care board'}).isVisible())
 await tap(/^Care for Dee/);assert.equal(await p.getByRole('button',{name:'Give shared late meal · 5 min'}).isEnabled(),false)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 assert.deepEqual(await p.evaluate(()=>[g.free.store.food,g.free.store.water,g.free.lateCare[0].source,g.free.len.missed]),[2,2,'locker',0]);assert.deepEqual(errors,[])
 console.log('Actual mobile resident care board, real shared stock and reserve protection, priority action, return and offline receipts passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
