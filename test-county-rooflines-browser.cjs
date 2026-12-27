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
 for(const site of [1,2,4,6,8]){
  const expected=await p.evaluate(site=>{const r=countyRoomAt(site);g.foes=[];g.grace=80;g.p=[r.x,r.z-8];cx=g.p[0];cz=g.p[1];third=false;manualView='iso';stream();play();return countyRoofStyle(site)},site)
  assert.notEqual(expected,'damaged');await p.waitForFunction(()=>countyRoofCutSite===null&&countyRevealSite===null,{},{timeout:20000});await p.waitForTimeout(150);assert.equal(await p.evaluate(()=>gl.getError()),0);await p.screenshot({path:'/tmp/absent-163-roof-'+site+'.png'})
 }
 const blocks=await p.evaluate(()=>{const key=districts[8][0]/64+','+districts[8][1]/64;return cells.get(key).blocks.map(r=>r.join(',')).join('|')})
 await p.evaluate(()=>{const r=countyRoomAt(8);g.p=[r.x+1.75,r.z-.05];cx=g.p[0];cz=g.p[1];stream();play()});await p.waitForFunction(()=>countyRoofCutSite===8&&countyRevealSite===8,{},{timeout:20000})
 assert.equal(await p.evaluate(()=>{const key=districts[8][0]/64+','+districts[8][1]/64;return cells.get(key).blocks.map(r=>r.join(',')).join('|')}),blocks)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.deepEqual(errors,[])
 console.log('Actual mobile five original county roof silhouettes, actual cutaway and identical collision, offline scene passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
