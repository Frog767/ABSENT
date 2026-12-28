const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},target=p.getByRole('button',opts);if(!await target.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:45000})}}await target.tap({timeout:45000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in')
 // Isolate the actual visual render in clear light without modifying the
 // actual chosen palette, rig, clothing ownership or gameplay rules.
 const plain=await p.evaluate(()=>{g.foes=[];g.grace=90;g.p=[1,20];g.free.minutes=720;third=true;manualView='third';boom=2.8;quality=1;g.quiet=false;facing=gaitAngle=Math.PI;yaw=0;stream();play();const m=costume(paint[g.coat],true,false,0,false);return {coat:g.coat,raw:paint[g.coat],tone:countyJacketTone(paint[g.coat]),points:m.points.length,indices:m.indices.length,finite:m.points.every(q=>q.every(Number.isFinite)),pose:JSON.stringify(poseRig(true,null,false,g.p[0],gaitAngle)),keys:[...heroBodyKeys]}})
 assert.ok(plain.tone!==plain.raw&&plain.points<2400&&plain.indices<15000&&plain.finite)
 await p.waitForTimeout(500);await p.screenshot({path:'/tmp/absent-262-weathered-front.png'})
 await p.evaluate(()=>{yaw=Math.PI});await p.waitForTimeout(400);await p.screenshot({path:'/tmp/absent-262-weathered-back.png'})
 const proof=await p.evaluate(()=>{const m=costume(paint[g.coat],true,false,0,false);g.free.wetness=70;g.free.grime=80;const n=costume(paint[g.coat],true,false,0,false);return {same:n.points.length===m.points.length&&n.points.every((r,i)=>r.slice(0,6).every((x,j)=>x===m.points[i][j])),changed:n.points.filter((r,i)=>r.slice(6).some((x,j)=>x!==m.points[i][j+6])).length,keys:[...heroBodyKeys]}})
 assert.ok(proof.same&&proof.changed>0);await p.waitForTimeout(450);await p.waitForFunction(keys=>[...heroBodyKeys].some(k=>!keys.includes(k)),proof.keys,{timeout:15000})
 await p.screenshot({path:'/tmp/absent-262-weathered-wet.png'})
 // The actual selected hue is retained; render a second cosmetic choice.
 const other=await p.evaluate(()=>{g.free.wetness=0;g.free.grime=0;g.coat=1;const m=costume(paint[g.coat],true,false,0,false);return {tone:countyJacketTone(paint[g.coat]),points:m.points.length}})
 assert.notEqual(other.tone,plain.tone);assert.equal(other.points,plain.points);await p.waitForTimeout(400);await p.screenshot({path:'/tmp/absent-262-weathered-sea.png'})
 assert.equal(await p.evaluate(()=>gl.getError()),0);await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.equal(await p.evaluate(()=>g.coat),1);assert.deepEqual(errors,[])
 console.log('Actual mobile weathered near jacket, bounded geometry, selected hue variants, actual wet/grime and cache refresh, WebGL and offline cosmetic persistence passed.',{plain:{tone:plain.tone,points:plain.points},other,changed:proof.changed})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
