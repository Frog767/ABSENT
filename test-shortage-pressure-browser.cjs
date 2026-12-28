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

 // Actual per-save option from ordinary settings. Standard is exact,
 // stricter mode clamps but easier mode never refills current stamina.
 await p.evaluate(()=>{g.p=[-8,-8.4];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;g.hunger=100;g.thirst=95;g.stam=36;const b=g.free;b.needStrain={water:90,food:0};b.bloodLoss=0;b.coldStrain=0;settings()})
 const state=()=>p.evaluate(()=>({profile:shortagePressureProfile(),cap:needLimits().cap,stamina:g.stam,minute:g.free.minutes,hunger:g.hunger,thirst:g.thirst,hp:g.hp,locker:{...g.free.store},dodge:staminaActionState('dodge').cost}))
 const initial=await state();assert.equal(initial.profile,'standard');assert.equal(initial.cap,36);await tap('Shortage pressure · Standard');await p.getByRole('heading',{name:'Shortage pressure',exact:true}).waitFor();assert.deepEqual(await state(),initial)
 await tap('Harsh');const harsh=await state();assert.deepEqual(harsh,{...initial,profile:'harsh',cap:25,stamina:25});await p.getByRole('heading',{name:'Harsh · Current',exact:true}).waitFor();await p.screenshot({path:'/tmp/absent-436-shortage-harsh.png'})
 await tap('Accessible');const accessible=await state();assert.deepEqual(accessible,{...initial,profile:'accessible',cap:50,stamina:25});await p.getByRole('heading',{name:'Accessible · Current',exact:true}).waitFor()
 await tap('Back to settings');await tap('Back');await tap('Resume');await p.waitForFunction(()=>document.getElementById('staminaLimit')?.style.left==='50%')
 await tap('Pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);await tap('Pack');const restored=await state();assert.equal(restored.profile,'accessible');assert.equal(restored.cap,50);assert.equal(restored.dodge,initial.dodge);assert.deepEqual(restored.locker,initial.locker);assert.equal(restored.hp,initial.hp);assert.deepEqual(errors,[])
 console.log('Actual mobile optional shortage pressure, exact Standard and Harsh/Accessible preview, no stamina/time/stock grant, original HUD cap and offline per-save setting passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
