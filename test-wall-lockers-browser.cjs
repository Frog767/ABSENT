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
 for(const [site,label,key] of [[2,'Relay wall locker','parts'],[4,'Emergency wall cabinet','kits'],[8,'Boathouse wall locker','water']]){
  const before=await p.evaluate(([site,key])=>{const r=countyRoomAt(site);g.foes=[];g.grace=80;g.p=[r.x+1.75,r.z-.05];cx=g.p[0];cz=g.p[1];stream();play();return g[key]},[site,key])
  assert.deepEqual(await p.evaluate(()=>[countyRoomFocus().n,clear(...g.p),countyFixtureCapacity(countyRoomFocus())]),[2,true,4]);assert.equal(await p.evaluate(site=>supplyLedgerRows().some(r=>r.id==='county:'+site+':2'),site),false)
  await tap(new RegExp('Search '+label,'i'));await p.getByRole('heading',{name:label,exact:true}).waitFor({timeout:20000});await tap(new RegExp('Take '+({parts:'fuse',kits:'dressing',water:'clean water'})[key],'i'))
  assert.deepEqual(await p.evaluate(([site,key])=>[g[key],g.free.countyInteriors[site][2][key],countyRoomRecord(site).includes('1/3 searched')],[site,key]),[before+1,0,true]);await tap('Leave')
  if(site===4){await p.waitForTimeout(200);await p.screenshot({path:'/tmp/absent-157-wall-locker.png'})}
 }
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 assert.ok(await p.evaluate(()=>[2,4,8].every(site=>lootSnapshot(g.free.countyInteriors[site][2]).total===0)));assert.deepEqual(errors,[])
 console.log('Actual mobile three wall-mounted county fixtures, physical reach, finite stock and seen ledger, offline depletion passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
