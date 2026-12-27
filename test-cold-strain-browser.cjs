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
 const cold=await p.evaluate(()=>{const b=g.free,k=b.kit;k.items={};k.slots={};recalcKit();g.p=[0,0];cx=0;cz=0;g.foes=[];g.grace=80;let t=0;for(;t<180*1440;t+=15)if([7.5,22.5,37.5,52.5].every(v=>climateProfile(t+v).temperature<5))break;b.minutes=t;b.wetness=0;b.coldStrain=40;g.hunger=g.thirst=0;g.stam=100;stream();play();nutritionMenu();return t})
 assert.ok(cold<180*1440);assert.ok((await p.evaluate(()=>timePreview(60,false,true))).includes('Cold strain 47%'))
 await p.evaluate(()=>{advanceField(60,1,false,true);nutritionMenu()});assert.ok(Math.abs(await p.evaluate(()=>g.free.coldStrain)-47.2)<.001);assert.equal(await p.evaluate(()=>needLimits().cap),78);assert.ok(await p.getByText(/Cold strain 47%/).count());await p.screenshot({path:'/tmp/absent-153-cold-strain.png'})
 await p.evaluate(()=>{g.p=[-8,-8];cx=g.p[0];cz=g.p[1];stream();advanceField(60);nutritionMenu()});assert.ok(Math.abs(await p.evaluate(()=>g.free.coldStrain)-35.2)<.001);assert.equal(await p.evaluate(()=>needLimits().cap),90)
 await p.evaluate(()=>{advanceField(60,1,false,false,1,2);save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 assert.ok(Math.abs(await p.evaluate(()=>g.free.coldStrain)-13.6)<.10);assert.equal(await p.evaluate(()=>needLimits().cap),100);assert.deepEqual(errors,[])
 console.log('Actual mobile clock-driven cold exposure, route quote, persistent stamina limit, sheltered and heated recovery and offline state passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
