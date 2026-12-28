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
 // Fresh actual County walk; read render center without changing game state.
 await p.waitForFunction(()=>!third&&countyIsoCamera&&mode==='play',{},{timeout:60000})
 const state=()=>p.evaluate(()=>({p:g.p.slice(),cx,cz,third,mode,lag:countyIsoCamera?dist(countyIsoCamera.p,countyIsoCamera.target):null,renderLag:dist([cx,cz],[g.p[0]-.7,g.p[1]-.7]),saved:Object.hasOwn(g,'countyIsoCamera'),hp:g.hp}))
 const start=await state();const box=await p.locator('#stick').boundingBox(),client=await ctx.newCDPSession(p),cx0=box.x+box.width/2,cy0=box.y+box.height/2
 await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx0,y:cy0,id:1}]})
 let moving
 try{
  await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx0-.707*.36*box.width,y:cy0+.707*.36*box.height,id:1}]})
  await p.waitForFunction(start=>dist(g.p,start)>.65&&countyIsoCamera&&dist(countyIsoCamera.p,countyIsoCamera.target)>.015&&dist(countyIsoCamera.p,countyIsoCamera.target)<=.2801,start.p,{timeout:25000})
  moving=await state();assert.ok(moving.lag>.015&&moving.lag<=.2801);assert.ok(Math.abs(moving.renderLag-moving.lag)<.01);assert.equal(moving.saved,false);assert.equal(moving.hp,3)
 }finally{await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 await p.waitForFunction(()=>countyIsoCamera&&dist(countyIsoCamera.p,countyIsoCamera.target)<.005,{},{timeout:20000});const settled=await state();assert.ok(settled.lag<.005);await p.screenshot({path:'/tmp/absent-304-settled-camera.png'})
 await tap('View');await p.waitForFunction(()=>third&&!countyIsoCamera,{},{timeout:20000});assert.equal((await state()).third,true)
 await tap('View');await p.waitForFunction(()=>!third&&countyIsoCamera&&dist(countyIsoCamera.p,countyIsoCamera.target)<.005,{},{timeout:20000});assert.equal((await state()).third,false);assert.deepEqual(errors,[])
 console.log('Actual fresh mobile joystick, bounded render-only isometric lag, stop convergence and view snap passed.',{distance:Math.hypot(moving.p[0]-start.p[0],moving.p[1]-start.p[1]),lag:moving.lag,settled:settled.lag})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
