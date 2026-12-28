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
 // Real GPU, fixed identical pose and camera; only the near-player
 // clothing panel switch differs. Both passes use the same draw budget.
 const proof=await p.evaluate(()=>{
  g.foes=[];g.grace=90;g.p=[1,20];cx=g.p[0];cz=g.p[1];g.free.minutes=720;third=true;manualView='third';boom=2.8;quality=1;g.quiet=false;walking=false;g.t=0;clock=3;last=1000;paintAfter=0;gaitAngle=Math.PI/2;yaw=Math.PI;resize();window.requestAnimationFrame=()=>0
  const c=paint[g.coat],original=countyHeroTailoring;globalThis.originalTailoring=original
  countyHeroTailoring=()=>false;const old=costume(c,true,false,0,false),oldFar=costume(c,true,false,0,true)
  countyHeroTailoring=original;const near=costume(c,true,false,0,false),far=costume(c,true,false,0,true)
  const gpu=gl.drawArrays.bind(gl);let draws=0,verts=0;gl.drawArrays=(...a)=>{draws++;verts+=a[2];return gpu(...a)}
  globalThis.renderTailoring=enabled=>{
   countyHeroTailoring=enabled?original:()=>false;bodies.clear();heroBodyKeys.clear();clock=3;last=1000;paintAfter=0;draws=verts=0;frame(1000);gl.finish();return {draws,verts,pixels:W.toDataURL('image/png')}
  }
  renderTailoring(true);const saved=JSON.stringify(g),a=renderTailoring(false),b=renderTailoring(true);gl.drawArrays=gpu;return {old:old.points.length,near:near.points.length,oldIndices:old.indices.length,nearIndices:near.indices.length,farSame:JSON.stringify(far.points)===JSON.stringify(oldFar.points),before:{draws:a.draws,verts:a.verts},after:{draws:b.draws,verts:b.verts},changed:a.pixels!==b.pixels,stateSame:JSON.stringify(g)===saved,error:gl.getError()}
 })
 assert.equal(proof.near-proof.old,22);assert.equal(proof.oldIndices,proof.nearIndices);assert.equal(proof.farSame,true);assert.deepEqual(proof.before,proof.after);assert.equal(proof.changed,true);assert.equal(proof.stateSame,true);assert.equal(proof.error,0);console.log('Actual GPU tailoring',JSON.stringify(proof))
 await p.evaluate(()=>renderTailoring(false));await p.screenshot({path:'/tmp/absent-337-old-trousers.png'});await p.evaluate(()=>renderTailoring(true));await p.screenshot({path:'/tmp/absent-337-new-trousers.png'});assert.equal(await p.evaluate(()=>gl.getError()),0);assert.deepEqual(errors,[])
 console.log('PASS actual mobile WebGL fixed pose before/after, changed visible pixels, exact same draws/vertices and unchanged state/far rig.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
