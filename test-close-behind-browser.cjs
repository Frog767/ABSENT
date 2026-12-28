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
 // Controlled actual garage pressure fixture. All latch actions, time,
 // collision, noise and disabled controls are the real mobile interface.
 await p.evaluate(()=>{g.p=[-8,10.05];g.foes=[{id:0,p:[-8,14],home:[-8,14],hp:2,angle:0,alert:5.5,visiblePlayer:true,wait:999,seen:g.p.slice()}];g.grace=90;g.free.garageShutter={installed:true,closed:false,placement:'garage-v2'};stream();play()})
 const state=()=>p.evaluate(()=>({quiet:shelterQuiet(),closed:g.free.garageShutter?.closed,clear:clear(-8,11.19),minute:g.free.minutes,scrap:g.scrap,parts:g.parts,cue:g.foes[0]?.sound||null,p:g.p.slice()}))
 const before=await state();assert.equal(before.quiet,false);await tap('Shutter');await p.getByText(/operate a fitted shutter during nearby danger/).waitFor();const quote=await state();await tap('Lower shutter');const closed=await state();assert.ok(closed.closed&&!closed.clear&&closed.minute===quote.minute+1&&closed.scrap===quote.scrap&&closed.parts===quote.parts&&closed.cue,JSON.stringify({quote,closed}))
 await tap('Raise shutter');const opened=await state();assert.ok(!opened.closed&&opened.clear&&opened.minute===closed.minute+1)
 await tap('Resume');await p.screenshot({path:'/tmp/absent-264-latch-threat.png'})
 await p.evaluate(()=>{g.foes[0].p=[-8,11.19];g.foes[0].home=[-8,11.19];g.foes[0].wait=999;play()});await tap('Shutter')
 const occupied=p.getByRole('button',{name:'Step clear of threshold',exact:true});assert.equal(await occupied.isDisabled(),true);assert.equal((await state()).closed,false)
 // Check actual installed menu from the bench and no unsafe construction.
 await tap('Resume');await p.evaluate(()=>{g.p=[-8,8];g.foes[0].p=[-8,11.19];g.foes[0].wait=999;garageShutterMenu()})
 assert.equal(await p.getByRole('button',{name:'Approach shutter',exact:true}).isDisabled(),true)
 await p.evaluate(()=>{delete g.free.garageShutter;g.scrap=3;g.parts=2;garageShutterMenu()})
 assert.equal(await p.getByRole('button',{name:/Fit garage shutter/}).isDisabled(),true);assert.deepEqual(errors,[])
 console.log('Actual mobile pressured garage latch can close and reopen, costs original time/noise, occupied and distant controls blocked, unsafe construction blocked.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
