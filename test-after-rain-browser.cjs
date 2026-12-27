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
 const times=await p.evaluate(()=>{const samples=[];for(let i=0;i<2880;i+=5)samples.push({i,r:seasonalRain(i),m:groundMoisture(i)});const damp=samples.find(q=>q.r<.18&&q.m>.38),dry=samples.filter(q=>q.r<.18).sort((a,b)=>a.m-b.m)[0];g.p=[0,-3];cx=g.p[0];cz=g.p[1];g.foes=[];g.grace=80;third=true;manualView='third';g.free.minutes=dry.i;stream();play();return {damp,dry}})
 assert.ok(times.damp.m>times.dry.m+.1)
 await p.waitForTimeout(300);assert.ok(Math.abs(await p.evaluate(()=>gl.getUniform(prog,loc('groundMoisture')))-times.dry.m)<.01);await p.screenshot({path:'/tmp/absent-151-dry.png'})
 await p.evaluate(t=>{g.free.minutes=t;play()},times.damp.i);await p.waitForTimeout(300);assert.ok(Math.abs(await p.evaluate(()=>gl.getUniform(prog,loc('groundMoisture')))-times.damp.m)<.01);assert.equal(await p.evaluate(()=>gl.getError()),0);await p.screenshot({path:'/tmp/absent-151-damp.png'})
 assert.deepEqual(await p.evaluate(()=>[wetSurfaceStep([0,0],g.free.minutes),wetSurfaceStep([-8,-8],g.free.minutes),wetSurfaceStep([-22,8],g.free.minutes)]),[true,false,false])
 await p.evaluate(()=>nutritionMenu());assert.ok(await p.getByText(/Outdoor surfaces/).count())
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.ok(Math.abs(await p.evaluate(()=>groundMoisture(g.free.minutes))-times.damp.m)<.01);assert.deepEqual(errors,[])
 console.log('Actual mobile WebGL dry and retained-damp road uniforms, roof-interior sound isolation and weather report, offline deterministic weather passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
