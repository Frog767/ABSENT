const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},button=p.getByRole('button',opts);if(!await button.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:45000})}}await button.tap({timeout:45000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in')
 // Real WebGL render of a known visible infected foot-contact
 // fixture on a wet daylight natural-ground verge.
 const wet=await p.evaluate(()=>Array.from({length:1440},(_,i)=>i*30).find(t=>t%1440>=360&&t%1440<=960&&groundMoistureAt(t)>.68))
 assert.ok(Number.isFinite(wet));await p.evaluate(wet=>{g.p=[642.5,10];g.free.minutes=wet;g.free.nextRain=(Math.floor((wet-1080)/1440)+1)*1440+1080;g.night=false;g.foes=[];g.grace=90;play()},wet)
 await p.waitForTimeout(700)
 const corridor=await p.evaluate(()=>{for(let x=642.4;x<=643.5;x+=.2)for(let z=8;z<=22;z+=.5)for(const dz of [1,-1]){const pts=Array.from({length:13},(_,i)=>[x,z+dz*i*.3]);if(pts.every(q=>clear(...q)&&countyNaturalGround(q)>.9&&sight(pts[0],q)))return {start:pts[0],actor:pts[9],previous:pts[6]}}})
 assert.ok(corridor)
 await p.evaluate(({start,actor,previous,wet})=>{g.p=start.slice();g.free.minutes=wet;g.free.nextRain=(Math.floor((wet-1080)/1440)+1)*1440+1080;g.night=false;g.foes=[];g.grace=90;clearMudTraces(g);const f={p:actor.slice(),id:0,motion:0,paceBlend:0,angle:0};infectedStride(f,...previous,.3);const old=drawMudTraces;window.__tracksRendered=0;drawMudTraces=()=>{if(mudTraces.some(t=>t.kind==='infected'))window.__tracksRendered++;old()};play()}, {...corridor,wet})
 await p.waitForFunction(()=>window.__tracksRendered>0,{},{timeout:15000})
 const state=()=>p.evaluate(()=>({marks:mudTraces.map(m=>({...m})),rendered:window.__tracksRendered,glLost:gl.isContextLost(),saved:Object.hasOwn(g,'mudTraces')||Object.hasOwn(g.free,'mudTraces'),hp:g.hp}))
 const q=await state();assert.ok(q.marks.some(m=>m.kind==='infected')&&q.rendered>0&&q.marks.length<=18);assert.equal(q.glLost,false);assert.equal(q.saved,false);assert.equal(q.hp,3);await p.screenshot({path:'/tmp/absent-400-infected-wet-print.png'})
 await p.waitForFunction(()=>mudTraces.length===0,{},{timeout:30000});assert.equal((await state()).glLost,false);assert.deepEqual(errors,[])
 console.log('Actual mobile WebGL render of original infected stride contact on wet ground, bounded transient geometry, no saved state and real expiry passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
