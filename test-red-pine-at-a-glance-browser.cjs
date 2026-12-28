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
 // Fresh actual new save. No fixture mutation; only normal mobile UI.
 const state=()=>p.evaluate(()=>({p:g.p.slice(),minute:g.free.minutes,hp:g.hp,food:g.food,water:g.water,stock:g.free.stock[0]||null,locker:{...g.free.store},trip:g.free.trip?{...g.free.trip}:null,receipt:g.free.juneLastReturn||null,helped:!!g.free.helped,hunger:g.hunger,thirst:g.thirst,mode}))
 await tap('Pack');await tap('First day plan');await tap('Open local diner');const before=await state()
 const tab=n=>p.getByRole('tab',{name:n,exact:true}).tap({timeout:20000})
 const geometry=async()=>{const v=p.viewportSize(),boxes=[];for(const sel of ['.base-shell','.panel-intro h2','.section-tabs','.action-dock']){const b=await p.locator(sel).boundingBox();assert.ok(b&&b.x>=0&&b.y>=0&&b.x+b.width<=v.width+.7&&b.y+b.height<=v.height+.7,JSON.stringify({sel,b,v}));boxes.push(b)}return boxes}
 for(const size of [{width:390,height:844},{width:844,height:390}]){
  await p.setViewportSize(size);await tab('Supplies');const baseline=await geometry()
  for(const n of ['People','Upgrades','Rest','Supplies']){await tab(n);const now=await geometry();for(let i=0;i<baseline.length;i++)for(const k of ['x','y','width','height'])assert.ok(Math.abs(now[i][k]-baseline[i][k])<1.2,JSON.stringify({size,n,i,k,base:baseline[i],now:now[i]}))}
 }
 await p.setViewportSize({width:390,height:844});await tab('Supplies')
 await tap('Search pantry');await tap('Take tinned meal · 3');await tap('Take clean water · 2');await tap(/Take chair leg/);await tap('Back to diner');const collected=await state()
 assert.equal(collected.food,before.food+1);assert.equal(collected.water,before.water+1)
 await tap('Give June water');await tap('Give one clean bottle · Send June');const sent=await state();assert.equal(sent.water,collected.water-1);assert.ok(sent.trip);assert.ok(sent.trip.back>sent.minute)
 const arrivalClock=await p.evaluate(()=>clockLabel(g.free.trip.back));await p.getByText(new RegExp('June away · home '+arrivalClock+' · 90 min')).waitFor();await p.screenshot({path:'/tmp/absent-282-june-away.png'})
 await tap('Set alarm');await tap(/^June home/);await p.screenshot({path:'/tmp/absent-282-june-alarm.png'});await tap(/^Sleep until/);const returned=await state();assert.ok(Math.abs(returned.minute-sent.trip.back)<.01);assert.equal(returned.trip,null);assert.equal(returned.helped,true);assert.equal(returned.hp,3);assert.ok(returned.hunger>sent.hunger&&returned.thirst>sent.thirst);assert.deepEqual(returned.receipt,{at:sent.trip.back,item:sent.trip.item,n:sent.trip.n});await p.getByText('Diner status · June home · +2 meals',{exact:true}).waitFor();await p.screenshot({path:'/tmp/absent-282-june-return.png'})
 await tap('Open pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);const resumed=await state();assert.equal(resumed.helped,true);assert.deepEqual(resumed.receipt,returned.receipt);assert.deepEqual(resumed.locker,returned.locker);assert.equal(resumed.hp,returned.hp);assert.deepEqual(errors,[])
 console.log('Fresh unmodified county sandbox, stable responsive diner, actual pantry and June departure clock, timed alarm return, exact delivered receipt and offline state. ',JSON.stringify({before,collected,sent,returned,resumed}))
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
