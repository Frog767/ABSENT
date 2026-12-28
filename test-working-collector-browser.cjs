const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},target=p.getByRole('button',opts);if(!await target.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:20000})}}await target.tap({timeout:20000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in')
 // Fixture-assisted actual local diner materials and later worn filter.
 // Install and service through the original touch actions, observe the
 // production rendering function without bypassing its actual draw.
 await p.evaluate(()=>{g.p=[-8,-8.4];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;g.cool=g.evade=0;g.food=2;g.water=2;g.hunger=5;g.thirst=4;g.scrap=2;g.parts=1;g.free.stock[0]={food:0,water:0};const old=dinerRainCollectorArt;window.__collectorFrames=[];dinerRainCollectorArt=b=>{if(b?.filter&&mode==='play')window.__collectorFrames.push({left:filterLeft(b),expanded:!!b.rainCatchment});return old(b)};play()})
 const state=()=>p.evaluate(()=>({at:g.free.minutes,left:filterLeft(g.free),filter:!!g.free.filter,scrap:g.scrap,parts:g.parts,food:g.food,water:g.water,locker:{...g.free.store}}))
 await tap('Diner');const before=await state();await tap(/^Fit rain filter/);const installed=await state();assert.equal(installed.filter,true);assert.equal(installed.left,12);assert.equal(installed.scrap,0);assert.equal(installed.parts,0);assert.deepEqual(installed.locker,before.locker)
 // Use the same exterior viewpoint for both real renderer states.
 const exterior=async()=>{await p.evaluate(()=>{g.p=[-10.2,-3.75];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;play();window.__collectorFrames=[]});await p.waitForFunction(()=>window.__collectorFrames.length>=3,{},{timeout:60000});await p.waitForTimeout(450)}
 await exterior();assert.equal(await p.evaluate(()=>window.__collectorFrames.at(-1).left),12);await p.screenshot({path:'/tmp/absent-389-collector-clean.png'})
 // Represent an exhausted saved cartridge for this targeted visual test.
 await p.evaluate(()=>{g.free.filterUsed=12;save()});await exterior();assert.equal(await p.evaluate(()=>window.__collectorFrames.at(-1).left),0);await p.screenshot({path:'/tmp/absent-389-collector-worn.png'})
 await p.evaluate(()=>{g.p=[-8,-8.4];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;play()});await tap('Diner');await tap(/^Water station/);const clogged=await state();assert.equal(clogged.left,0);await tap('Clean filter · 30 min');const serviced=await state();assert.equal(serviced.left,12);assert.equal(serviced.at,clogged.at+30);assert.deepEqual(serviced.locker,clogged.locker);assert.equal(serviced.water,clogged.water);await exterior();assert.equal(await p.evaluate(()=>window.__collectorFrames.at(-1).left),12);await p.screenshot({path:'/tmp/absent-389-collector-serviced.png'});assert.deepEqual(errors,[])
 console.log('Fixture-assisted actual WebGL rounded collector, real original installation and cleaning, worn state and restored capacity, unchanged actual stock passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
