const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},target=p.getByRole('button',opts);if(!await target.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:20000})}}await target.tap({timeout:20000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New survival');await tap('Move in')
 await p.evaluate(()=>{g.p=[-8,-7.1];g.foes.forEach(f=>f.hp=0);const b=g.free;b.minutes=440;b.nextRain=99999;b.bed={crop:'cress',stage:2,portions:3,due:900};b.store={food:0,water:2,scrap:2,parts:0,kits:0};b.len={work:false};b.dee={maintenance:false};g.scrap=4;kitchen()})
 await tap(/Harvest to fresh shelf/);await tap(/Harvest to pack/);await tap('Back to diner');await tap('Shared locker');await p.getByRole('button',{name:/Fresh shelf · 0 meals \+ half fruit\/greens portion/}).waitFor();await tap(/Fresh shelf/);await tap(/Share fresh garden greens/);await tap('Back to locker');await p.getByRole('button',{name:'Fresh shelf · 1 meals'}).waitFor()
 assert.deepEqual(await p.evaluate(()=>[g.free.bed.portions,kitIds(freshShelf).length,g.free.store.food,g.free.store.scrap,g.scrap]),[1,2,0,2,4])
 await p.evaluate(()=>{g.free.kit.items.apple={type:'apple',place:freshShelf,until:700};kitchen()});await tap(/Harvest to fresh shelf/);await p.getByText(/Ready to plant/).waitFor()
 await p.evaluate(()=>communityMenu());await tap('Breakfast forecast');await p.getByText(/2 expected breakfasts · 2 fresh meals/).waitFor()
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue survival/);await p.evaluate(()=>{advanceField(nextBreakfast()-g.free.minutes);communityMenu()})
 assert.deepEqual(await p.evaluate(()=>[g.free.len.food,g.free.dee.food,g.free.store.water,g.free.store.scrap,kitIds(freshShelf).length]),[true,true,0,2,0]);assert.deepEqual(errors,[])
 console.log('Actual mobile direct and pack harvest, mixed exact portions, forecast, offline and real breakfasts passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
