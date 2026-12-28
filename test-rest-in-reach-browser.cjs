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
 // Actual mobile Rest tab prioritizes the original event review,
 // including a compact portrait viewport with footer remaining visible.
 await p.evaluate(()=>{g.p=[-8,-8.4];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;const b=g.free;b.minutes=900;b.nextRain=1080;b.security={condition:1,door:{closed:true,wear:0}};diner()})
 const state=()=>p.evaluate(()=>({minute:g.free.minutes,water:g.free.store.water,rest:g.free.homeSleepLog?.diner||null}))
 const before=await state();await p.getByRole('tab',{name:'Rest',exact:true}).tap()
 async function verify(size){await p.setViewportSize(size);await p.waitForTimeout(250);const lead=p.getByRole('button',{name:/^Review next event/});const button=await lead.boundingBox(),body=await p.locator('.base-shell .tab-body').boundingBox(),dock=await p.getByRole('button',{name:'Step away',exact:true}).boundingBox();assert.ok(button&&body&&dock&&button.y>=body.y-1&&button.y+button.height<=body.y+body.height+1&&dock.y+ dock.height<=size.height+1,JSON.stringify({size,button,body,dock}));await p.screenshot({path:'/tmp/absent-423-rest-'+size.width+'.png'});return {size,button,body,dock}}
 const full=await verify({width:390,height:844}),small=await verify({width:320,height:568});assert.deepEqual(await state(),before);await tap(/^Review next event/);await p.getByRole('button',{name:/^Wait awake until/}).waitFor();assert.deepEqual(await state(),before);await tap('Back to diner');assert.deepEqual(errors,[])
 console.log('Actual mobile 390 and 320 portrait visible first Rest action and fixed dock, original confirmation unchanged.',JSON.stringify({full,small}))
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
