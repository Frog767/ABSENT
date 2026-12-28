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
 // Same real bus-stop camera, now with bonded waiting companion.
 await p.evaluate(()=>{g.p=[18,4];g.dog=[18,4.98];g.free.penny={joined:true,follow:false,needs:{hunger:40,thirst:50}};g.foes=[];g.grace=90;cx=18;cz=4;stream();play()})
 const state=()=>p.evaluate(()=>({p:g.p.slice(),dog:g.dog.slice(),food:g.food,water:g.water,minute:g.free.minutes,verb:fieldVerb(),third,overlap:interactionOverlap(),contextLost:gl.isContextLost()}))
 await tap('View');await p.waitForFunction(()=>interactionOverlap()?.dog&&interactionOverlap().amount>.1,{},{timeout:15000});const before=await state();assert.equal(before.verb,'Penny');assert.equal(before.third,true);assert.equal(before.contextLost,false)
 await p.screenshot({path:'/tmp/absent-274-penny-third.png'})
 await tap('Penny');assert.ok(await p.getByRole('button',{name:'Search bus stop',exact:true}).isVisible());assert.ok(await p.getByRole('button',{name:'Ask Penny to follow',exact:true}).isEnabled())
 const q=await state();await tap(/Offer one tinned meal/);await tap(/Offer one clean bottle/);const after=await state();assert.equal(after.food,q.food-1);assert.equal(after.water,q.water-1);assert.equal(after.minute-q.minute,10);assert.deepEqual(after.p,q.p);assert.deepEqual(after.dog,q.dog)
 await tap('Leave');await p.evaluate(()=>{g.p=[18,7.6];cx=18;cz=7.6;stream();play()});await p.waitForTimeout(700);const rear=await state();assert.notEqual(rear.verb,'Penny');assert.equal(rear.overlap,null);assert.deepEqual(errors,[])
 console.log('Actual mobile bonded contextual care, low-target hero fade and bus search, exact finite meal/water/time, physical wall guard passed.',{overlap:before.overlap,after:[after.food,after.water]})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
