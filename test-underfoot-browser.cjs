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
  g.grace=90;g.p=[20,20];g.quiet=false;g.run=false;walking=true;g.noise=0;g.lure=null;g.stam=100
  let wet=-1,dry=-1;for(let t=0;t<10080;t+=5){const m=groundMoisture(t);if(m>.65&&rainMaskAt(t)===0&&wet<0)wet=t;if(m<.2&&rainMaskAt(t)===0&&dry<0)dry=t}
  if(wet<0||dry<0)throw Error('No natural terrain weather slots')
  const b=g.free,make=()=>({id:0,p:[20,24.3],home:[20,24.3],hp:2,wait:0,angle:Math.PI,alert:0,react:0,wind:0,charge:0,recoil:0}),f=make();g.foes=[f]
  b.minutes=dry;const rDry=movementHearingRange(f);infected(f,.025);const dryQuiet=!f.alert&&!f.visiblePlayer&&fieldSurfaceSoundHint().includes('quieter')
  b.minutes=wet;Object.assign(f,make());const rWet=movementHearingRange(f);infected(f,.025);const wetHeard=!!f.alert&&!f.visiblePlayer&&fieldSurfaceSoundHint().includes('louder')
  g.p=[3.85,20];const verge=countyNaturalGround();g.p=[0,20];const road=movementHearingRange({p:[0,24.3]})
  g.p=[-8,-7.1];const inside=movementHearingRange({p:[-12,-7.1]})
  g.p=[20,20];g.foes=[];walking=false;stream();play();nutritionMenu();return {wet,dry,rDry,rWet,dryQuiet,wetHeard,verge,road,inside}
 })
 assert.ok(proof.rDry<4.3&&proof.rWet>4.5&&proof.dryQuiet&&proof.wetHeard&&proof.verge>0&&proof.verge<1&&proof.road===4.5&&proof.inside===4.5,JSON.stringify(proof))
 await p.getByText(/Wet natural ground · louder footfalls/).waitFor();await p.screenshot({path:'/tmp/absent-246-underfoot.png'})
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);await p.evaluate(()=>nutritionMenu());await p.getByText(/Wet natural ground · louder footfalls/).waitFor();assert.deepEqual(errors,[])
 console.log('Actual mobile natural-ground wet/dry hearing, real detection, verge, unchanged floor/road and coherent offline cue passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
