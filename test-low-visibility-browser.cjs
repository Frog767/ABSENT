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
 const result=await p.evaluate(()=>{
  const b=g.free;g.quiet=false;g.grace=80;g.foes=[];g.p=[-24,8];cx=-24;cz=8;stream()
  const find=(pred)=>Array.from({length:1000},(_,i)=>i*15).find(pred)
  const dry=find(t=>fieldDusk(t)===0&&rainMaskAt(t)===0),night=find(t=>fieldDusk(t)===1&&rainMaskAt(t)===0),storm=find(t=>fieldDusk(t)===0&&rainMaskAt(t)>.15)
  // Find a real visible open road segment, then run the actual infected routine.
  let pair=null;for(let x=-24;x<=24&&!pair;x+=2)for(let z=-24;z<=24&&!pair;z+=2){const a=[x,z],f=[x,z+11];if(clear(...a)&&clear(...f)&&!rainCoveredPoint(a)&&!rainCoveredPoint(f)&&sight(f,a))pair=[a,f]}
  if(!pair)throw Error('No open road segment')
  g.p=pair[0];cx=g.p[0];cz=g.p[1];stream();walking=false
  const seen=t=>{b.minutes=t;g.night=fieldDusk(t)>.8;const f={id:0,p:pair[1].slice(),home:pair[1].slice(),angle:0,hp:2,wait:0,alert:0,seen:null};g.foes=[f];infected(f,.01);return f.visiblePlayer}
  const day=seen(dry),dark=seen(night);b.minutes=storm;const rain=infectedSightRange({p:pair[1]})
  g.foes=[];b.minutes=night;nutritionMenu();return {day,dark,rain,night}
 })
 assert.equal(result.day,true);assert.equal(result.dark,false);assert.ok(result.rain<12.8)
 await tap('Weather window · Next 3 hours');assert.ok(await p.getByText(/Lower outdoor visibility/).count());await p.screenshot({path:'/tmp/absent-194-low-visibility.png'})
 assert.ok((await p.evaluate(()=>timePreview(60,false,true))).includes('lower visibility'));assert.equal(await p.evaluate(()=>g.free.minutes),result.night)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.ok(Math.abs(await p.evaluate(()=>g.free.minutes)-result.night)<1);assert.deepEqual(errors,[])
 console.log('Actual mobile infected day/night line-of-sight transition on real open road, rain range and read-only outlook after offline resume passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
