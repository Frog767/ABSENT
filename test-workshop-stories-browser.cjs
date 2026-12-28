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
 // Isolate the garage visual fixture (the actual outing is separately tested
 // with real touch walking). Collection still uses the real search UI.
 await p.evaluate(()=>{g.p=[-8,8.5];g.foes=[];g.grace=60;cx=-8;cz=8.5;stream();play()})
 await p.waitForFunction(()=>typeof ABSENTGarageProps==='object',{},{timeout:60000})
 await p.waitForTimeout(600)
 const data=()=>p.evaluate(()=>{const saveV=v,saveCursor=cursor,old=seed;cursor=-1;v=[];garageBenchArt(-8,8);const bench=v.length/6;v=[];garageCabinetArt(-8,8);const cabinet=v.length/6;v=[];counterItems(2,-8,8);const loot=v.length/6;v=saveV;cursor=saveCursor;seed=old;return {bench,cabinet,loot,land:land.n,used:fifthUsed.has('Shelf_01'),owned:!!g.free.garageToolsFound,p:g.p.slice(),error:gl.getError()}})
 const first=await data();assert.ok(first.bench>1000&&first.bench<5000&&first.cabinet>700&&first.cabinet<8000&&first.used&&first.error===0&&!first.owned)
 await p.screenshot({path:'/tmp/absent-256-workshop-portrait.png'})
 await tap('View');await p.waitForTimeout(500);await p.screenshot({path:'/tmp/absent-256-workshop-third.png'});await tap('View')
 await tap('Search');await p.getByRole('button',{name:/Search small tool drawer/}).waitFor({timeout:60000})
 const before=await data();await tap(/Search small tool drawer/);const after=await data()
 assert.ok(after.owned&&before.loot>after.loot,JSON.stringify({before,after}));assert.equal(after.land,before.land);assert.equal(after.bench,before.bench);assert.equal(after.cabinet,before.cabinet);assert.equal(after.error,0)
 await tap('Leave');await p.waitForTimeout(600);await p.screenshot({path:'/tmp/absent-256-workshop-after.png'})
 await tap('Pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);await p.waitForFunction(()=>typeof ABSENTGarageProps==='object',{},{timeout:60000})
 const restored=await data();assert.equal(restored.land,after.land);assert.equal(restored.bench,after.bench);assert.equal(restored.cabinet,after.cabinet);assert.equal(restored.owned,true);assert.equal(restored.loot,after.loot);assert.deepEqual(errors,[])
 console.log('Actual mobile workshop geometry, credited shelf, independent physical tool search mesh, view, WebGL and offline passed.',{before,after})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
