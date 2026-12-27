const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const original=fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/version=prefix\+'([^']+)'/)[1],next=original.split('-')[0]+'-999'
let htmlBuild=original,workerBuild=original,coreBuild=original
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Cache-Control','no-store')
 const rel=path.relative(root,f),version=rel==='index.html'?htmlBuild:rel==='sw.js'?workerBuild:rel==='vendor/game-core-v1.js'?coreBuild:null
 if(version)return res.end(fs.readFileSync(f,'utf8').replaceAll(original,version))
 fs.createReadStream(f).pipe(res)
})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=n=>p.getByRole('button',{name:n,exact:typeof n==='string'}).tap({timeout:20000})
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000})
 assert.deepEqual(await p.evaluate(()=>[ABSENT_BUILD_ID,document.querySelector('meta[name=absent-build]').content,updateReady]),[original,original,false])
 await tap('New survival');await tap('Move in');await p.evaluate(()=>{g.food=7;g.water=5;save();menu()})
 htmlBuild=next
 await p.reload({waitUntil:'domcontentloaded',timeout:60000})
 assert.deepEqual(await p.evaluate(()=>[ABSENT_BUILD_ID,document.querySelector('meta[name=absent-build]').content]),[original,original])
 await tap(/Continue survival/);assert.deepEqual(await p.evaluate(()=>[g.food,g.water]),[7,5])
 workerBuild=coreBuild=next
 await p.evaluate(async()=>{const registration=await navigator.serviceWorker.getRegistration();await registration.update()})
 await p.waitForFunction(()=>updateReady,{},{timeout:90000})
 assert.equal(await p.evaluate(()=>ABSENT_BUILD_ID),original,'active play should not auto-reload')
 await p.evaluate(()=>{g.food=9;pack()})
 await p.getByRole('tab',{name:'More',exact:true}).tap();await tap('Save & update game')
 await p.waitForLoadState('domcontentloaded');await p.getByRole('button',{name:/Continue survival/}).waitFor({timeout:60000})
 assert.deepEqual(await p.evaluate(()=>[ABSENT_BUILD_ID,document.querySelector('meta[name=absent-build]').content]),[next,next])
 await tap(/Continue survival/);assert.deepEqual(await p.evaluate(()=>[g.food,g.water,updateReady]),[9,5,false])
 await p.evaluate(()=>{save();menu()});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue survival/);assert.deepEqual(await p.evaluate(()=>[g.food,g.water,ABSENT_BUILD_ID]),[9,5,next]);assert.deepEqual(errors,[])
 const fresh=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),q=await fresh.newPage()
 htmlBuild=next+'-partial';await q.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await q.getByRole('heading',{name:'Update still downloading'}).waitFor({timeout:20000})
 assert.equal(await q.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('absent-'))),false);await fresh.close()
 console.log('Actual mobile staged release mismatch protected old build; new worker signalled without interrupting play; safe save-refresh, uncontrolled mixed-build rejection and offline checkpoint passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
