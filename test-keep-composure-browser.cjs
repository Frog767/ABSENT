const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},button=p.getByRole('button',opts);if(!await button.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:45000})}}await button.tap({timeout:45000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await p.locator('#job').selectOption({label:'Paramedic'});await tap('Move in')
 const state=()=>p.evaluate(()=>({tension:fieldTension(),hp:g.hp,kits:g.kits,minute:g.free.minutes,rate:staminaRecoveryRate(),cap:needLimits().cap,food:g.food,water:g.water,scar:openBleeding(),log:g.free.homeSleepLog?.diner||null}))
 const initial=await state();assert.equal(initial.tension,0);assert.equal(initial.kits,1)
 // Controlled encounter fixture: actual infected wind-up, charge, hit and
 // subsequent tension rise through the live combat loop.
 await p.evaluate(()=>{g.foes=[{id:1,p:[-8,-5.9],home:[-8,-5.9],hp:2,angle:0,wait:0,alert:5.5,seen:g.p.slice(),wind:.12,charge:0,react:0}];g.grace=0})
 await p.waitForFunction(()=>g.hp===2&&fieldTension()>=14,{},{timeout:15000});await tap('Pack');await p.getByRole('tab',{name:'Condition',exact:true}).tap();const hit=await state()
 assert.ok(hit.tension>=14&&hit.scar>0);await p.getByText(/Field tension \d+%/).waitFor();await p.screenshot({path:'/tmp/absent-267-tension-condition.png'})
 // Restore the isolated quiet test shelter while retaining real injuries,
 // resources and tension. Treat the actual hit using the chosen starting kit.
 await p.evaluate(()=>{g.foes=[];g.grace=60})
 await tap(/First aid · 1/);await tap(/Dress priority wound/);const treated=await state();assert.equal(treated.hp,3);assert.equal(treated.kits,0);assert.equal(treated.scar,0);assert.ok(treated.tension>0)
 await tap('Back to pack');await tap('First day plan');await tap('Open local diner');const quote=await state();await tap('Set alarm');await tap(/^Short nap/)
 await p.getByText(/Field tension 0% if uninterrupted/).waitFor();await p.screenshot({path:'/tmp/absent-267-tension-forecast.png'});await tap(/^Sleep until/)
 const rested=await state();assert.equal(Math.round(rested.minute-quote.minute),60);assert.equal(rested.tension,0);assert.equal(rested.kits,treated.kits);assert.equal(rested.food,quote.food);assert.equal(rested.water,quote.water);assert.ok(rested.log.before.tension>0&&rested.log.after.tension===0)
 await tap('Set alarm');await tap('Last sleep summary');const summary=p.locator('.sleep-summary');await summary.getByText('Field tension',{exact:true}).waitFor();await p.screenshot({path:'/tmp/absent-267-tension-recovery.png'})
 await tap('Resume');await tap('Pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);const resumed=await state();assert.equal(resumed.log.before.tension,rested.log.before.tension);assert.equal(resumed.log.after.tension,0);assert.deepEqual(errors,[])
 console.log('Actual live infected hit creates tension, actual treatment, preview and shelter rest recover it, persistent sleep record and offline passed.',{hit:hit.tension,quote:quote.tension,rested:rested.tension})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
