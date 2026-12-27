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
 const proof=await p.evaluate(async()=>{
  g.foes=[];g.grace=90;g.p=[-8,-7.1];const start=g.free.minutes
  const original=actors,draws=[]
  actors=()=>{const begin=performance.now();while(performance.now()-begin<175){}original();draws.push({begin,end:performance.now()})}
  fieldPack()
  const started=performance.now();while(draws.length<3&&performance.now()-started<20000)await new Promise(r=>setTimeout(r,20))
  actors=original
  return {draws,gaps:draws.slice(1).map((d,i)=>d.begin-draws[i].end),paused:g.free.minutes===start}
 })
 assert.ok(proof.paused&&proof.draws.length>=3&&proof.gaps.every(gap=>gap>=145),JSON.stringify(proof))
 // Real touch after the paused-world workload, with immediate resume.
 await tap('Resume');assert.equal(await p.evaluate(()=>mode),'play')
 const adapt=await p.evaluate(()=>{
  const before=W.width;toggleAdaptiveGraphics();let tm=performance.now()+100
  for(let i=0;i<40;i++){tm+=400;sampleGameplayFrame(400,tm)}
  const after=W.width,measured=measuredFrame,selected=manualQuality
  toggleAdaptiveGraphics()
  return {before,after,restored:W.width,measured,selected,adaptiveGraphics}
 })
 assert.ok(adapt.after<adapt.before&&adapt.before===adapt.restored&&adapt.selected===1&&!adapt.adaptiveGraphics&&Math.abs(adapt.measured.fps-2.5)<.1,JSON.stringify(adapt))
 await tap('Pack');await tap('Resume')
 await p.screenshot({path:'/tmp/absent-240-open.png'})
 assert.deepEqual(errors,[])
 console.log('Actual mobile slow modal background idle gap, touch resume, controlled slow-frame adaptive real canvas resize and manual restoration passed.',proof,adapt)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
