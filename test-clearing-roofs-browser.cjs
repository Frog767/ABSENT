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
 for(const [site,n] of [[2,1],[4,1],[6,2],[8,2]]){
  const result=await p.evaluate(([site,n])=>{const [X,Z]=districts[site],info=cellInfo(X/64,Z/64),a=X-Math.sign(info.x-X)*(10+6*n),z=Z+13,rects=countyVegetationFootprints(info,X,Z);g.foes=[];g.grace=80;g.free.minutes=720;g.p=[a+3.5,z-1.8];cx=a;cz=z;third=false;manualView='iso';stream();play();return {solid:!clear(a,z),ground:countyGroundClear(rects,countyRoomAt(site),a,z),crown:countyCanopyScale(rects,a,z,2)}} ,[site,n])
  assert.deepEqual(result,{solid:true,ground:false,crown:0});await p.waitForTimeout(250);assert.equal(await p.evaluate(()=>gl.getError()),0);await p.screenshot({path:'/tmp/absent-203-cleared-roof-'+site+'.png'})
 }
 assert.equal(await p.evaluate(()=>Object.keys(g.free.countyInteriors||{}).length),0)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.deepEqual(errors,[])
 console.log('Actual mobile regional roof clearance, preserved solid buildings and original offline scene passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
