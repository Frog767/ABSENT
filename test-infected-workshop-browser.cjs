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
 assert.equal(await p.evaluate(()=>ABSENT_INFECTED_BUILD),await p.evaluate(()=>ABSENT_BUILD_ID));assert.equal(await p.evaluate(()=>typeof infected),'function');assert.equal(await p.evaluate(()=>typeof persistentSpawn),'function')
 const proof=await p.evaluate(()=>{
  const f=g.foes[0];g.foes=[f];g.grace=80;g.p=[-8,-7.1];g.quiet=false;g.run=false;g.stam=100;g.noise=0;g.lure=null;walking=true
  const fresh=(p=[-12,-7.1])=>Object.assign(f,{p:p.slice(),home:p.slice(),angle:0,hp:2,wait:0,alert:0,seen:null,search:null,searchSecond:null,react:0,wind:0,charge:0,recoil:0,checking:false,approxFootstep:false,sound:null,way:null})
  fresh();const wall=!sight(f.p,g.p),walk=countyMuffledFootstep(f,movementHearingRange(f),4,false,true);infected(f,.025);const walkQuiet=!f.alert
  fresh();g.run=true;const heard=countyMuffledFootstep(f,movementHearingRange(f),4,false,true);infected(f,.025);const coarse=f.checking&&f.approxFootstep&&!f.visiblePlayer&&dist(f.seen,g.p)>.1,last=f.seen.slice();g.p=[-7.95,-7.05];infected(f,.025);const stable=dist(last,f.seen)<1e-9
  fresh([0,4]);g.p=[0,0];g.run=false;infected(f,.025);const exact=f.visiblePlayer&&dist(f.seen,g.p)<1e-9&&!f.approxFootstep
  fresh([0,0]);g.p=[28,28];walking=false;f.sound=[1,0];infected(f,.025);const discrete=f.checking&&dist(f.seen,[1,0])<1e-9
  fresh([0,0]);f.alert=5.5;f.seen=[0,0];infected(f,.025);const first=f.search?.slice(),second=f.searchSecond?.slice()
  let visited=false;if(second)for(let i=0;i<180;i++){g.t+=.025;infected(f,.025);if(f.search&&dist(f.search,second)<.001){visited=true;break}}
  const observedOnly=first&&second&&dist(first,[0,0])<2.31&&dist(second,[0,0])<2.31&&dist(first,second)>.6&&visited&&!f.visiblePlayer
  g.foes=[];g.p=[-8,-7.1];g.run=false;walking=false;stream();play()
  return {wall,walkQuiet,walkRadius:walk.radius,coarse,heard:heard.heard,last,stable,exact,discrete,observedOnly,first,second}
 })
 assert.ok(proof.wall&&proof.walkQuiet&&proof.coarse&&proof.heard&&proof.stable&&proof.exact&&proof.discrete&&proof.observedOnly,JSON.stringify(proof));assert.ok(Math.abs(proof.walkRadius-2.79)<1e-9)
 await p.screenshot({path:'/tmp/absent-239-workshop.png'})
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.equal(await p.evaluate(()=>isCountySandbox()),true);assert.deepEqual(errors,[])
 const saved=await p.evaluate(()=>localStorage.getItem(sandboxSlot));assert.ok(saved)
 const mix=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 await mix.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:await p.evaluate(()=>sandboxSlot),value:saved})
 await mix.route('**/vendor/infected-ai-v1.js',async route=>{const res=await route.fetch();const code=(await res.text()).replace(/const ABSENT_INFECTED_BUILD=['"][^'"]+['"]/,"const ABSENT_INFECTED_BUILD='other-build'");await route.fulfill({response:res,body:code})})
 const broken=await mix.newPage();await broken.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await broken.getByRole('heading',{name:'Update still downloading'}).waitFor();assert.equal(await broken.evaluate(()=>localStorage.getItem('absent-blackwater-sandbox-01')),saved)
 await mix.close()
 console.log('Actual infected AI module and mixed-build refusal, mobile wall attenuation, coarse footstep investigation, exact direct/discrete observations, real second probe movement and offline passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
