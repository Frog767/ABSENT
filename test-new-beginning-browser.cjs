const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},button=p.getByRole('button',opts);if(!await button.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:20000})}}await button.tap({timeout:20000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox')
 const action=p.getByRole('button',{name:'Move in',exact:true});const visible=async()=>{const b=await action.boundingBox(),v=p.viewportSize();assert.ok(b&&b.y>=0&&b.y+b.height<=v.height+1)}
 await visible();await p.locator('#setupAppearance summary').tap();await p.locator('#coat').selectOption('Weathered tan');await visible();await p.locator('#name').fill('Original');await tap('Move in')
 await p.evaluate(()=>{save();menu()});const old=await p.evaluate(()=>JSON.stringify(read(sandboxSlot)))
 await tap('New county sandbox');await p.locator('#name').fill('Replacement');await p.locator('#setupAppearance summary').tap();await p.locator('#coat').selectOption('Charcoal');await p.locator('#complexion').selectOption('Deep');await p.locator('#headwear').selectOption('Olive cap');await tap('Move in')
 assert.ok(await p.getByRole('heading',{name:'Replace this saved run?'}).isVisible());assert.equal(await p.evaluate(()=>JSON.stringify(read(sandboxSlot))),old)
 await tap('Back to setup');assert.equal(await p.locator('#name').inputValue(),'Replacement');assert.equal(await p.locator('#coat').inputValue(),'Charcoal');assert.equal(await p.locator('#headwear').inputValue(),'Olive cap')
 await p.setViewportSize({width:844,height:390});await visible();await p.setViewportSize({width:390,height:844});await p.screenshot({path:'/tmp/absent-175-new-beginning.png'})
 await tap('Move in');await tap('Keep existing run');assert.equal(await p.evaluate(()=>JSON.stringify(read(sandboxSlot))),old)
 await tap('New county sandbox');await p.locator('#name').fill('Replacement');await tap('Move in');await tap('Replace saved run');assert.equal(await p.evaluate(()=>g.name),'Replacement')
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.equal(await p.evaluate(()=>g.name),'Replacement');assert.deepEqual(errors,[])
 console.log('Actual mobile portrait and landscape setup actions, draft recovery, explicit save confirmation/cancellation and offline new run passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
