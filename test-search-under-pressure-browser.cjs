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
 // Use a controlled physical garage location to verify the UI and the
 // actual infected hit path, separate from the earlier fresh encounters.
 await p.evaluate(()=>{g.p=[-8,9];g.foes=[];g.grace=60;g.quiet=true;cx=-8;cz=9;stream();play()})
 const state=()=>p.evaluate(()=>({p:g.p.slice(),hp:g.hp,stock:g.free.stock[2]||null,search:!!scouting,percent:searchProgressValue(),msg,mode,scar:g.free.bleedOpen||null,skill:g.free.searchedPractice||[],part:g.parts,scrap:g.scrap}))
 assert.equal(await p.locator('#searchReadout').isVisible(),false)
 const client=await ctx.newCDPSession(p),box=await p.locator('#stick').boundingBox(),cx=box.x+box.width/2,cy=box.y+box.height/2
 await tap('Search');await p.waitForFunction(()=>scouting&&searchProgressValue()>=5,{},{timeout:15000})
 const progress=p.getByRole('progressbar',{name:'Search progress'});assert.ok(await progress.isVisible());const v=Number(await progress.getAttribute('aria-valuenow'));assert.ok(v>0&&v<100)
 await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy,id:1}]});await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+box.width*.29,y:cy,id:1}]})
 await p.waitForFunction(()=>!scouting,{},{timeout:15000});await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForFunction(()=>!walking)
 const moved=await state();assert.equal(moved.stock,null);assert.equal(moved.msg,'Search stopped · Stand still');assert.equal(await p.locator('#searchReadout').isVisible(),false)
 // Real search begins; a configured live infected winds up and hits
 // through its actual collision, damage and injury path (not a direct hit call).
 await p.evaluate(()=>{g.p=[-8,9];g.foes=[];g.grace=60;play()});await tap('Search')
 await p.waitForFunction(()=>scouting&&searchProgressValue()<75,{},{timeout:15000})
 await p.evaluate(()=>{g.grace=0;g.foes=[{id:1,p:[-8,10.2],home:[-8,10.2],hp:2,angle:0,wait:0,alert:5.5,seen:g.p.slice(),wind:.12,charge:0,react:0}]})
 await p.waitForFunction(()=>g.hp===2&&!scouting,{},{timeout:15000})
 const hit=await state();assert.equal(hit.msg,'Search interrupted · Hit. Get clear first.');assert.equal(hit.stock,null);assert.ok(hit.scar?.some(Boolean));assert.equal(await p.locator('#searchReadout').isVisible(),false)
 await p.screenshot({path:'/tmp/absent-259-search-hit.png'})
 // Remove the isolated encounter fixture, retain the actual injury, and
 // finish the same real untouched container through the UI.
 await p.evaluate(()=>{g.foes=[];g.grace=60;g.p=[-8,9];play()});await tap('Search');await p.getByRole('button',{name:/Take scrap metal · 3/}).waitFor({timeout:60000});const recovered=await state();assert.deepEqual(recovered.stock,{scrap:3,parts:2});assert.equal(recovered.skill.filter(x=>x==='container:2').length,1);await tap('Take scrap metal · 3');assert.equal((await state()).scrap,1);assert.equal((await state()).stock.scrap,2)
 await tap('Leave');await tap('Map');await tap(/DINER ·/);await tap('Map');await p.getByText('Walking guide · No safety guarantee.',{exact:true}).waitFor();await tap('Return')
 assert.deepEqual(errors,[]);console.log('Actual mobile progress, CDP movement cancellation, live infected hit, real injury, untouched finite search and map safety caption passed.',{progress:v,hit:hit.hp,stock:recovered.stock})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
