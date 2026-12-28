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

 // Fixture places the fresh survivor beside the actual STOP lunch bag and
 // Penny. Normal mobile menu starts a real timed search without changing
 // the HUD default or bypassing ordinary finite loot.
 const state=()=>p.evaluate(()=>({minute:g.free.minutes,p:g.p.slice(),food:g.food,stock:g.free.stock[4]?{...g.free.stock[4]}:null,verb:fieldVerb(),mode,search:scouting?.i??null,hp:g.hp}))
 await p.evaluate(()=>{g.p=countyDogStop.slice();cx=g.p[0];cz=g.p[1];g.foes=[];g.grace=80;g.cool=g.evade=0;g.quiet=true;hud()})
 const start=await state();assert.equal(start.verb,'Penny');assert.equal(start.stock,null);await tap('Pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();await tap(/^Nearby choices/);await p.getByRole('button',{name:'Penny · Current action',exact:true}).waitFor();await p.getByRole('button',{name:'Search stop',exact:true}).waitFor();await p.screenshot({path:'/tmp/absent-340-stop-choices.png'})
 const before=await state();assert.equal(before.stock,null);await tap('Search stop');const active=await state();assert.equal(active.mode,'play');assert.equal(active.search,4);await p.getByRole('heading',{name:'Lunch bag',exact:true}).waitFor({timeout:60000});const found=await state();assert.equal(found.stock.food,2);assert.equal(found.food,start.food);await p.screenshot({path:'/tmp/absent-340-lunch-bag.png'});await tap('Take tinned meal · 2');const one=await state();assert.equal(one.food,start.food+1);assert.equal(one.stock.food,1)
 await tap('Leave');await tap('Pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);const resumed=await state();assert.equal(resumed.food,one.food);assert.equal(resumed.stock.food,1);assert.equal(resumed.verb,'Penny');assert.deepEqual(errors,[])
 console.log('Fixture-assisted actual mobile physical Penny/stop overlap, existing timed search, finite lunch bag and offline ownership passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
