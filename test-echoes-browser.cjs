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
 const proof=await p.evaluate(()=>{
  g.grace=90;g.p=[-8,-6.1];g.quiet=false;g.noise=0;g.lure=null;walking=false
  const make=(id,p,angle=0)=>({id,p:p.slice(),home:p.slice(),angle,hp:2,wait:0,alert:0,seen:null,react:0,wind:0,charge:0,recoil:0})
  const f=make(0,[-8,-7.1],Math.PI),a=make(1,[-9,-7.1]),b=make(2,[-12,-7.1]),c=make(3,[-14,-7.1]);g.foes=[f,a,b,c]
  const fixture=sight(f.p,g.p)&&sight(f.p,a.p)&&!sight(f.p,b.p)&&!sight(f.p,c.p)
  infected(f,.025)
  const open=f.visiblePlayer&&a.alert===3.6&&a.checking&&dist(a.seen,f.p)<.001&&dist(a.seen,g.p)>.1
  const muffled=b.alert===2.9&&b.checking&&dist(b.seen,f.p)>.1&&dist(b.seen,g.p)>.1&&clear(...b.seen)&&c.alert===0
  const old=b.seen.slice(),alert=b.alert;c.p=[-11,-7.1];infected(f,.025)
  const stable=!c.alert&&b.alert===alert&&dist(old,b.seen)<.001
  a.p=[-8,-5.6];a.angle=0;infected(a,.025);const direct=a.visiblePlayer&&!a.checking&&dist(a.seen,g.p)<.001
  g.foes=[];stream();play();return {fixture,open,muffled,stable,direct,coarse:old}
 })
 assert.ok(proof.fixture&&proof.open&&proof.muffled&&proof.stable&&proof.direct,JSON.stringify(proof))
 await p.screenshot({path:'/tmp/absent-242-echoes.png'});await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.ok(await p.evaluate(()=>typeof countyGroupCall==='function'&&ABSENT_INFECTED_BUILD===ABSENT_BUILD_ID));assert.deepEqual(errors,[])
 console.log('Actual mobile group cue source, close wall muffling, far wall rejection, non-retrigger, direct sight priority and coherent offline AI passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
