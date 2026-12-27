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
 await p.evaluate(()=>{const h=firHomes[0],s=firState(h),b=g.free,k=b.kit;g.p=[-23.25,h.z-1.3];cx=g.p[0];cz=g.p[1];g.foes=[];g.grace=80;b.safehouse=0;s.door=s.window=s.locked=false;s.stove={until:b.minutes+90};g.food=1;g.water=1;g.hunger=90;b.coldStrain=40;k.items.warmProduce={type:'produce',crop:'lettuce',place:'pack',left:0,until:b.minutes+100};recalcKit();stream();play();houseStoveMenu(h)})
 await tap(/^Cook hot pot/);assert.equal(await p.evaluate(()=>kitIds('pack').filter(id=>g.free.kit.items[id].type==='stew').length),2)
 const before=await p.evaluate(()=>g.free.coldStrain);await p.evaluate(()=>{panelTabs['food-clock-shell']=0;foodClockMenu()});assert.ok(await p.getByRole('button',{name:/^Eat next · hot pot meal.*Warm 45m/}).count());await p.screenshot({path:'/tmp/absent-154-warm-meal.png'});await tap(/^Eat next · hot pot meal/)
 assert.ok(Math.abs(await p.evaluate(()=>g.free.coldStrain)-(before-8))<.001)
 await p.evaluate(()=>{advanceField(45);g.hunger=70;foodClockMenu()});const cooled=await p.evaluate(()=>g.free.coldStrain);await tap(/^Eat next · hot pot meal/);assert.ok(Math.abs(await p.evaluate(()=>g.free.coldStrain)-cooled)<.001)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 assert.ok(Math.abs(await p.evaluate(()=>g.free.coldStrain)-cooled)<.10);assert.deepEqual(errors,[])
 console.log('Actual mobile warm hot-pot cooking, forty-five-minute actual item warmth, real cold strain relief and cooled leftover, offline state passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
