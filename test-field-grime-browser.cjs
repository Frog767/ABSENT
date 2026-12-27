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
 await p.evaluate(()=>{g.foes=[];g.grace=90;g.p=[-8,-7.1];g.hunger=g.thirst=0;g.water=3;const f={id:0,p:[-8,-6.2],home:[-8,-6.2],hp:0,angle:0,wait:0};g.foes=[f];seedCorpse(f);g.cool=g.evade=0;g.stone=null;play()})
 await tap(/Search body/);await p.getByRole('heading',{name:'Search the body'}).waitFor();assert.equal(await p.evaluate(()=>fieldGrime()),12)
 await tap('Leave');await tap('Pack');await p.getByRole('tab',{name:'Condition',exact:true}).tap();await p.getByText(/Field grime 12%/).waitFor();await tap('Personal care')
 const before=await p.evaluate(()=>({time:g.free.minutes,water:g.water,grime:fieldGrime()}))
 await tap(/Wash up · 1 clean bottle/);assert.deepEqual(await p.evaluate(()=>({water:g.water,time:g.free.minutes,grime:fieldGrime()})),{water:before.water-1,time:before.time+10,grime:0})
 // Actual high saved grime visual tier and geometry-neutral palette.
 const proof=await p.evaluate(()=>{const color=paint[g.coat],clean=costume(color,true,false,0,false);g.free.grime=65;const dirty=costume(color,true,false,0,false);g.foes=[];g.p=[1,20];g.free.minutes=720;third=true;manualView='third';quality=1;boom=2.8;play();return {tier:heroGrimeTier(),same:clean.points.every((row,i)=>JSON.stringify(row.slice(0,6))===JSON.stringify(dirty.points[i].slice(0,6))),different:JSON.stringify(clean.points)!==JSON.stringify(dirty.points)}})
 assert.deepEqual(proof,{tier:2,same:true,different:true});await p.screenshot({path:'/tmp/absent-237-grime.png'})
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.equal(await p.evaluate(()=>fieldGrime()),65);assert.equal(await p.evaluate(()=>heroGrimeTier()),2);assert.deepEqual(errors,[])
 console.log('Actual mobile body search grime, local finite wash and time, visual tier and offline persistence passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
