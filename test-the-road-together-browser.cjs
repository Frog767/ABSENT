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
 // Real map and route confirmation from opposite sides of the solid bus shelter.
 await p.evaluate(()=>{g.p=[18,7.6];g.dog=[18,4.98];g.free.penny={joined:true,follow:true,needs:{hunger:0,thirst:0}};g.foes=[];g.grace=90;cx=18;cz=7.6;stream();play()})
 const state=()=>p.evaluate(()=>({p:g.p.slice(),dog:g.dog.slice(),follow:g.free.penny.follow,site:here().site,status:countyDogJourneyStatus(),distance:dist(g.p,g.dog),minute:g.free.minutes,vehicle:g.free.vehicle||null}))
 const before=await state();assert.equal(before.status,'separated');assert.ok(before.distance<4.5)
 await tap('Map');await tap('County · 25 km²');await tap(/^2 · /);await p.getByText(/Penny is not close with a clear physical approach/).waitFor();await p.screenshot({path:'/tmp/absent-276-walk-quote.png'});const q=await state();await tap('Travel without Penny');const walked=await state();assert.equal(walked.site,1);assert.equal(walked.follow,false);assert.equal(q.status,"separated");assert.deepEqual(walked.dog,q.dog);assert.ok(walked.minute>q.minute)
 // Controlled roadworthy car and nearby waiting dog at the real garage area.
 await p.evaluate(()=>{g.p=[-3,-12];g.dog=[-3,-11];g.foes=[];g.grace=90;g.free.vehicle={checked:true,tireReady:true,roadReady:true,fuel:6000,condition:100,site:0};g.free.penny.follow=false;cx=-3;cz=-12;stream();play()})
 await tap('Vehicle');await tap('Choose road destination');await tap(/^Orchard/);await p.getByText(/Penny is waiting at her saved location/).waitFor();await p.screenshot({path:'/tmp/absent-276-sedan-quote.png'});const rq=await state();await tap('Drive to Orchard without Penny');const drove=await state();assert.notEqual(drove.vehicle.site,0);assert.ok(drove.vehicle.fuel<rq.vehicle.fuel);assert.deepEqual(drove.dog,rq.dog);assert.equal(drove.follow,false);assert.deepEqual(errors,[])
 console.log('Actual mobile explicit walking and sedan departure choices, physical separation and unchanged dog position passed.',{before:before.dog,walked:walked.site,drove:drove.vehicle.site})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
