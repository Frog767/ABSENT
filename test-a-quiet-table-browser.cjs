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
 // Controlled local state with the actual present resident and unchanged
 // supplies. All conversation, clock and recovery use real touch buttons.
 await p.evaluate(()=>{g.foes=[];g.grace=90;g.free.tension=40;g.p=juneAtHome().p.slice();cx=g.p[0];cz=g.p[1];stream();play()})
 const state=()=>p.evaluate(()=>({tension:fieldTension(),minute:g.free.minutes,food:g.food,water:g.water,kits:g.kits,parts:g.parts,scrap:g.scrap,hp:g.hp,store:{...g.free.store},record:g.free.junePause||null,june:!!juneAtHome()}))
 await tap('Pack');await tap('First day plan');await tap('Open local diner');await tap('Sit with June · 15 min');const before=await state()
 await p.getByText(/Field tension \d+% → \d+% if uninterrupted/).waitFor();await p.screenshot({path:'/tmp/absent-268-quiet-table-quote.png'})
 await tap('Sit together · 15 min');await p.getByText('A moment of quiet',{exact:true}).waitFor();const after=await state()
 assert.equal(after.minute-before.minute,15);assert.ok(Math.abs(after.tension-(before.tension-7.95))<.001);assert.equal(after.hp,before.hp);assert.deepEqual([after.food,after.water,after.kits,after.parts,after.scrap,after.store],[before.food,before.water,before.kits,before.parts,before.scrap,before.store]);assert.ok(after.record&&after.record.next===after.minute+180&&after.record.after===after.tension)
 await p.screenshot({path:'/tmp/absent-268-quiet-table-outcome.png'})
 await tap('Back to diner');const busy=p.getByRole('button',{name:'Sit with June · June has other work',exact:true,includeHidden:true});if(!await busy.isVisible())await p.getByRole('tab',{name:'People',exact:true}).tap();assert.equal(await busy.isDisabled(),true)
 await tap('Open pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);const resumed=await state();assert.deepEqual(resumed.record,after.record);assert.ok(resumed.tension<=after.tension);assert.deepEqual(errors,[])
 console.log('Actual mobile June social pause, real 15-minute clock and tension recovery, unchanged stock/health, guarded cooldown and offline record passed.',{before:before.tension,after:after.tension})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
