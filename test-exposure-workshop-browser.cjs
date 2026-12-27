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
 assert.equal(await p.evaluate(()=>ABSENT_SURVIVAL_BUILD),await p.evaluate(()=>ABSENT_BUILD_ID));assert.equal(await p.evaluate(()=>typeof thermalAfter),'function');assert.equal(await p.evaluate(()=>typeof softGroundFooting),'function')
 const proof=await p.evaluate(()=>{
  const b=g.free,k=b.kit;g.foes=[];g.grace=80;g.hunger=g.thirst=0;g.p=[20,20];g.quiet=false;g.run=true;g.tired=0;g.stam=100
  let wet=-1,dry=-1;for(let t=0;t<2880;t+=5){const m=groundMoisture(t);if(m>.85&&wet<0)wet=t;if(m<.25&&dry<0)dry=t}if(wet<0||dry<0)throw Error('No real weather sample')
  b.minutes=wet;const n=softGroundFooting(),slow=pace(),drain=sprintDrainRate();g.p=[0,20];const road=pace(),roadDrain=sprintDrainRate();g.p=[20,20];b.minutes=dry;const dryPace=pace();b.minutes=wet
  k.items.testboots={type:'rubberBoots',place:'pack',left:2};k.slots.Feet='testboots';recalcKit();const boots=softGroundFooting(),bootPace=pace();k.items.testboots.left=0;const broken=softGroundFooting();k.items.testboots.left=2
  g.stam=100;g.cool=0;play();walking=true;g.run=true;g.quiet=false;live(.05);const actual=100-g.stam,expected=.05*sprintDrainRate();fieldPack()
  return {n,slow,drain,road,roadDrain,dryPace,boots,bootPace,broken,actual,expected}
 })
 assert.ok(proof.n>.72&&proof.slow<proof.road&&proof.drain>proof.roadDrain&&Math.abs(proof.road-proof.dryPace)<.001&&Math.abs(proof.boots-.45*proof.n)<.001&&proof.bootPace>proof.slow&&Math.abs(proof.broken-proof.n)<.001&&Math.abs(proof.actual-proof.expected)<.002,JSON.stringify(proof))
 await p.getByRole('tab',{name:'Condition',exact:true}).tap();await p.getByText(/Soft wet ground/).waitFor();await p.screenshot({path:'/tmp/absent-245-footing.png'})
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.equal(await p.evaluate(()=>worn('Feet')?.type),'rubberBoots');assert.deepEqual(errors,[])
 console.log('Actual independent exposure module, mobile wet-ground pace, sprint drain, solid road/dry fallback, intact/broken boot mitigation, Condition and offline load passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
