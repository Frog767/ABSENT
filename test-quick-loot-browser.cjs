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
 await p.evaluate(()=>{g.p=[-8,-7.1];g.foes=[];g.food=3;g.water=2;g.scrap=2;g.free.stock[0]={food:3,water:2,scrap:1};diner()})
 await tap('Search pantry');await tap('Take all supplies');await p.getByText(/Heavy pack/).waitFor();await tap('Back to container');assert.equal(await p.evaluate(()=>g.free.stock[0].food),3)
 await tap('Take all supplies');await tap('Take all 6 supplies');assert.deepEqual(await p.evaluate(()=>[g.food,g.water,g.scrap,packed(g.free.stock[0])]),[6,4,3,false])
 await p.evaluate(()=>{const h=firHomes[0],s=firState(h);for(let x=-25.7;x<=-18.3;x+=.2){let found=false;for(let z=h.z-3.1;z<=h.z+3.1;z+=.2){g.p=[x,z];if(clear(x,z)&&sameFirSearch(8+h.id*5+2)){found=true;break}}if(found)break}g.foes=[];s.stock??={};s.stock[2]={food:2,water:1};firSearch({h,i:2})})
 await tap('Take all supplies');await tap('Take all 3 supplies');assert.deepEqual(await p.evaluate(()=>[g.food,g.water,packed(g.free.fir[0].stock[2])]),[8,5,false])
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue survival/);assert.deepEqual(await p.evaluate(()=>[g.food,g.water,packed(g.free.fir[0].stock[2])]),[8,5,false]);assert.deepEqual(errors,[])
 console.log('Actual mobile bulk loot, load warning, cancellation, Fir and pantry stock, offline passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
