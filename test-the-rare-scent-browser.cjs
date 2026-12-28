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
  const b=g.free;b.minutes=720;g.foes=[];g.grace=90;g.hp=2;b.injuries=['arm'];b.bleedOpen=[true];b.bleedWrapUntil=[0];g.quiet=true;g.run=false;g.noise=0;g.lure=null;walking=false
  let f=null,origin=null
  for(let x=-5;x<=5&&!f;x++)for(let z=-5;z<=5&&!f;z++){const candidate=[128*x,128*z];if(!countyRareTracker({id:3,home:candidate}))continue;g.p=candidate;cx=candidate[0];cz=candidate[1];stream();persistentSpawn();const rare=g.foes.find(q=>countyRareTracker(q));if(rare){f=rare;origin=candidate}}
  if(!f)throw Error('No actual rare patrol spawn')
  const wind=countyWindAt(b.minutes),normal=2.4+3.8*wind.strength,rare=3.4+5.4*wind.strength,d=(normal+rare)/2
  const p=[[0,8],[8,0],[-8,0],[0,-8],[12,11],[-12,12],[15,-15]].map(([x,z])=>[origin[0]+x,origin[1]+z]).find(p=>{const q=[p[0]+wind.x*d,p[1]+wind.z*d];return clear(...p)&&clear(...q)&&!rainCoveredPoint(p)&&!rainCoveredPoint(q)&&sight(p,q)})
  if(!p)throw Error('No clear actual rural scent position')
  g.p=p;cx=p[0];cz=p[1];f.p=[p[0]+wind.x*d,p[1]+wind.z*d];f.angle=Math.atan2(-wind.x,-wind.z);f.alert=f.wait=f.react=f.wind=f.charge=0;g.foes=[f]
  const sensed=countyScentObservation(f),ordinary=countyScentObservation({...f,home:[9,17]});infected(f,.025)
  const coarse=f.scentTracking&&f.checking&&!f.visiblePlayer&&dist(f.seen,p)>.1
  const h=f.home.slice();b.bleedWrapUntil=[b.minutes+90];const wrapped=!countyScentObservation(f);b.bleedWrapUntil=[0];play();return {origin,h,d,normal,rare,coarse,wrapped,sensed:!!sensed,ordinary:!!ordinary}
 });assert.ok(proof.sensed&&!proof.ordinary&&proof.coarse&&proof.wrapped,JSON.stringify(proof));await p.waitForTimeout(750);await p.screenshot({path:'/tmp/absent-287-rare-tracker.png'});assert.equal(await p.evaluate(()=>gl.isContextLost()),false)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.ok(await p.evaluate(()=>g.foes.some(f=>countyRareTracker(f))));assert.deepEqual(errors,[])
 console.log('Actual mobile real rural rare patrol, distinct bounded scent/coarse behavior, wrapped denial, WebGL and persisted rare trait offline passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
