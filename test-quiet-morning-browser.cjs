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
 const proof=await p.evaluate(()=>{
  g.p=[-8,-7];g.foes=[];g.grace=80;third=false;manualView='iso';g.free.minutes=600;cx=g.p[0];cz=g.p[1];stream()
  let prior=null,maxStep=0,maxTurn=0,walk=0,stops=0
  for(let i=0;i<=1300;i++){g.t=i/100;const a=juneAtHome();if(!a||!clear(...a.p))throw Error('Blocked resident '+g.t);if(prior){maxStep=Math.max(maxStep,dist(a.p,prior.p));maxTurn=Math.max(maxTurn,Math.abs(angleGap(a.angle,prior.angle)))}if(a.walk>0)walk++;else stops++;prior=a}
  g.t=1.8;const a=juneAtHome(),one=poseRig(false,null,0,a.p[0],a.angle,a.stride,a.animation),two=poseRig(false,null,0,a.p[0],a.angle,a.stride,null);play()
  return {maxStep,maxTurn,walk,stops,moved:JSON.stringify(one.slice(11))!==JSON.stringify(two.slice(11)),rest:JSON.stringify(one.slice(0,11))===JSON.stringify(two.slice(0,11))}
 })
 assert.ok(proof.maxStep<.02&&proof.maxTurn<.05&&proof.walk>200&&proof.stops>900&&proof.moved&&proof.rest,JSON.stringify(proof))
 await p.screenshot({path:'/tmp/absent-217-counter.png'})
 await p.evaluate(()=>{g.t=5.2;play()});await p.waitForFunction(()=>juneAtHome()?.walk>0);await p.screenshot({path:'/tmp/absent-217-walking.png'});assert.equal(await p.evaluate(()=>gl.getError()),0)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.equal(await p.evaluate(()=>!!juneAtHome()),true);assert.deepEqual(errors,[])
 console.log('Actual mobile clear June route, timed stride and smooth turns, isolated counter gesture, and offline resident rendering passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
