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
 const proof=await p.evaluate(()=>{const b=g.free;b.minutes=720;g.foes=[];g.grace=80;g.hp=2;b.injuries=['arm'];b.bleedOpen=[true];b.bleedWrapUntil=[0];g.quiet=true;g.run=false;g.noise=0;g.lure=null;walking=false;quality=1;const w=countyWindAt(b.minutes)
 const p=[[0,20],[20,0],[0,-20],[20,20],[-20,0]].find(p=>{const q=[p[0]+w.x*2.5,p[1]+w.z*2.5];return clear(...p)&&clear(...q)&&!rainCoveredPoint(p)&&!rainCoveredPoint(q)&&sight(p,q)});if(!p)throw Error('No clear wind fixture')
 g.p=p;const q=[p[0]+w.x*2.5,p[1]+w.z*2.5],f={p:q.slice(),home:q.slice(),id:0,hp:2,angle:Math.atan2(-w.x,-w.z),alert:0,wait:0,react:0,wind:0,charge:0};g.foes=[f]
 const scent=countyScentObservation(f);infected(f,.025);const coarse=f.scentTracking&&f.checking&&!f.visiblePlayer&&dist(f.seen,p)>.1
 f.p=[p[0]-w.x*2.5,p[1]-w.z*2.5];const upwind=!countyScentObservation(f);f.p=q.slice();b.bleedWrapUntil=[b.minutes+90];const wrapped=!countyScentObservation(f);b.bleedWrapUntil=[0]
 f.angle=Math.atan2(w.x,w.z);f.wait=f.react=0;infected(f,.025);const direct=f.visiblePlayer&&!f.scentTracking&&dist(f.seen,p)<1e-9
 g.foes=[];stream();play();return {coarse,upwind,wrapped,direct,scent:!!scent,wind:w}})
 assert.ok(proof.coarse&&proof.upwind&&proof.wrapped&&proof.direct&&proof.scent,JSON.stringify(proof))
 await p.waitForFunction(()=>{const w=countyWindAt(g.free.minutes),v=gl.getUniform(prog,loc('foliageDirection'));return Math.abs(v[0]-w.x)<.001&&Math.abs(v[1]-w.z)<.001})
 await p.evaluate(()=>nutritionMenu());await p.getByText(/Wind toward/).waitFor();await p.screenshot({path:'/tmp/absent-238-wind.png'});await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);await p.waitForFunction(()=>{const w=countyWindAt(g.free.minutes),v=gl.getUniform(prog,loc('foliageDirection'));return Math.abs(v[0]-w.x)<.001&&Math.abs(v[1]-w.z)<.001});assert.deepEqual(errors,[])
 console.log('Actual mobile wind uniform, real downwind coarse investigation, wrapped/upwind rejection, direct sight and offline clock-derived direction passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
