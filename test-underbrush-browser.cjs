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
 // Controlled daylight and natural streamed site; the old model is rendered
 // through the same production triangle path at the exact original slot.
 const test=await p.evaluate(()=>{g.p=[650.1,14.0];g.free.minutes=730;g.free.nextRain=1080;g.night=false;g.foes=[];g.grace=90;g.quiet=true;cx=g.p[0];cz=g.p[1];stream();g.foes=[];adaptiveGraphics=false;quality=1;isoScale=1.8;play();return clear(...g.p)})
 assert.ok(test);await p.waitForTimeout(600)
 const state=()=>p.evaluate(()=>({pos:g.p.slice(),quality,glLost:gl.isContextLost(),hp:g.hp,active:mode,third}))
 const snap=await state();assert.equal(snap.glLost,false);assert.equal(snap.third,false)
 await p.screenshot({path:'/tmp/absent-308-leaf-scrub.png'})
 await p.evaluate(()=>{window.__testScrub=countyScrub;countyScrub=(x,z,y,s,a,t)=>importedProp(t?'bushThicket':'bushRound',x,z,y,s,a);const key='10,0',old=buildCell(10,0);const cell=cells.get(key);if(!cell)throw Error('Expected streamed cell not active');gl.deleteBuffer(cell.model.b);cells.set(key,{i:10,j:0,...old})})
 await p.waitForTimeout(500);await p.screenshot({path:'/tmp/absent-308-old-scrub.png'})
 await p.evaluate(()=>{countyScrub=window.__testScrub;delete window.__testScrub;const key='10,0',cell=cells.get(key);gl.deleteBuffer(cell.model.b);cells.set(key,{i:10,j:0,...buildCell(10,0)});selectManualGraphics()})
 await p.waitForTimeout(500);const reduced=await state();assert.equal(reduced.glLost,false);assert.equal(reduced.quality,.65);assert.deepEqual(reduced.pos,snap.pos);assert.equal(reduced.hp,3);assert.deepEqual(errors,[]);await p.screenshot({path:'/tmp/absent-308-leaf-scrub-reduced.png'})
 console.log('Actual mobile County WebGL original and new scrub at the same streamed location, full and reduced modes, unchanged actor position and healthy context passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
