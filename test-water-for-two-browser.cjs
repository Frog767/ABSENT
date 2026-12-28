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
 // Controlled bonded dog at the real home. The actual rest, time preview,
 // finite feed and drink, physical needs and save use normal mobile actions.
 await p.evaluate(()=>{g.foes=[];g.grace=90;g.p=[-8,-7.1];g.dog=[-8,-6.2];g.free.penny={joined:true,follow:false,needs:{hunger:35,thirst:45}};cx=-8;cz=-7.1;stream();play()})
 const state=()=>p.evaluate(()=>({minute:g.free.minutes,hunger:countyDogNeeds().hunger,thirst:countyDogNeeds().thirst,penny:g.free.penny,food:g.food,water:g.water,p:g.p.slice(),dog:g.dog.slice()}))
 await tap('Pack');await tap('First day plan');await tap('Open local diner');const before=await state()
 await tap('Set alarm');await tap(/^Short nap/);await p.getByText(/Penny · Hunger 38% · Thirst 50% if not offered supplies/).waitFor();await p.screenshot({path:'/tmp/absent-270-dog-forecast.png'})
 await tap(/^Sleep until/);const rested=await state();assert.equal(rested.minute-before.minute,60);assert.ok(Math.abs(rested.hunger-before.hunger-2.7)<.001&&Math.abs(rested.thirst-before.thirst-4.5)<.001);assert.deepEqual([rested.food,rested.water],[before.food,before.water]);assert.deepEqual(rested.dog,before.dog)
 await tap('Open pack');await tap(/Penny · Waiting/);await p.getByText('38%',{exact:true}).waitFor();await p.getByText('50%',{exact:true}).waitFor();await p.screenshot({path:'/tmp/absent-270-dog-care.png'})
 const quote=await state();await tap(/Offer one tinned meal · 5 min/);await tap(/Offer one clean bottle · 5 min/);const fed=await state();assert.equal(fed.food,quote.food-1);assert.equal(fed.water,quote.water-1);assert.equal(fed.minute-quote.minute,10);assert.ok(fed.hunger<1&&fed.thirst===0);assert.equal(await p.getByRole('button',{name:/Offer one tinned meal · 5 min · Not needed/}).isDisabled(),true)
 await tap('Leave');await tap('Pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 const resumed=await state();assert.ok(Math.abs(resumed.hunger-fed.hunger)<.1&&Math.abs(resumed.thirst-fed.thirst)<.1);assert.deepEqual(resumed.dog,fed.dog);assert.equal(resumed.food,fed.food);assert.equal(resumed.water,fed.water);assert.deepEqual(errors,[])
 console.log('Actual mobile dog needs forecast, real 60-minute rest and waiting position, finite care, full-need guard and offline passed.',{before:[before.hunger,before.thirst],rested:[rested.hunger,rested.thirst],fed:[fed.hunger,fed.thirst]})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
