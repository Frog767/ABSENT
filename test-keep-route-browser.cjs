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
 // Fresh county, all navigation driven by actual UI and touch. No fixture writes.
 const state=()=>p.evaluate(()=>({route:g.free.localWalk||null,path:path.map(q=>q.slice()),p:g.p.slice(),end:path.at(-1)?.slice()||null,minute:g.free.minutes}))
 const start=await state()
 await tap('Map');await tap(/GARAGE ·/);const chosen=await state();assert.equal(chosen.route,'point-2');assert.ok(chosen.path.length>3&&chosen.end);assert.ok(Math.hypot(chosen.p[0]-start.p[0],chosen.p[1]-start.p[1])<.1)
 await tap('Pack');assert.equal((await state()).path.length,0);await tap('Resume');const restored=await state();assert.equal(restored.route,chosen.route);assert.deepEqual(restored.end,chosen.end)
 // Follow the next reachable dotted waypoint by a genuine joystick touch.
 const direction=await p.evaluate(()=>{const q=path.find(q=>dist(q,g.p)>.65);const dx=q[0]-g.p[0],dz=q[1]-g.p[1],a=third?yaw:Math.PI/4,n=Math.hypot(dx,dz);return {x:(dx*Math.cos(a)-dz*Math.sin(a))/n,y:(dx*Math.sin(a)+dz*Math.cos(a))/n}})
 const box=await p.locator('#stick').boundingBox(),client=await ctx.newCDPSession(p);const cx=box.x+box.width/2,cy=box.y+box.height/2
 await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy,id:1}]})
 await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+direction.x*box.width*.33,y:cy+direction.y*box.height*.33,id:1}]})
 await p.waitForTimeout(650);await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 const moved=await state();assert.equal(moved.route,chosen.route);assert.ok(Math.hypot(moved.p[0]-restored.p[0],moved.p[1]-restored.p[1])>.1,JSON.stringify(moved))
 await tap('Pack');await tap('Resume');const after=await state();assert.equal(after.route,chosen.route);assert.deepEqual(after.end,chosen.end)
 await tap('Map');await p.getByText(/Walking route · GARAGE/).waitFor();await p.screenshot({path:'/tmp/absent-253-local-route.png'});await tap('Return')
 await tap('Pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);const resumed=await state();assert.equal(resumed.route,chosen.route);assert.deepEqual(resumed.end,chosen.end);assert.ok(Math.hypot(resumed.p[0]-after.p[0],resumed.p[1]-after.p[1])<.15)
 await tap('Map');await tap('Clear walking route');await tap('Return');const cleared=await state();assert.equal(cleared.route,null);assert.equal(cleared.path.length,0);assert.deepEqual(errors,[])
 console.log('Actual fresh mobile town map route, real joystick walking, pack/resume retention, offline reload and explicit clear passed.',{chosen:chosen.end,moved:moved.p,resumed:resumed.p})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
