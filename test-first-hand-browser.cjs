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
 // Fresh actual county, no fixture state assignment anywhere.
 const state=()=>p.evaluate(()=>({minute:g.free.minutes,p:g.p.slice(),food:g.food,water:g.water,weight:g.free.kit.weight,main:g.free.kit.slots.Main||null,club:{...g.free.kit.items.dinerChairLeg},world:g.free.worldSeed}))
 const first=await state();assert.equal(first.club.place,'t0');assert.equal(first.club.left,5);assert.equal(first.main,null)
 await tap('Pack');await tap('First day plan');await p.getByText('Check the diner pantry',{exact:true}).waitFor();await p.getByText('None equipped',{exact:true}).waitFor();assert.equal(await p.getByText('Chair leg · Optional',{exact:true}).count(),0)
 await tap('Open local diner');await tap('Search pantry');await tap('Take tinned meal · 3');await tap('Take clean water · 2');const before=await state()
 await tap('Back to diner');await tap('Open pack');await tap('First day plan');await p.getByText('Choose a short outing',{exact:true}).waitFor();await p.getByText('Chair leg · Optional',{exact:true}).waitFor();assert.deepEqual(await state(),before)
 await p.screenshot({path:'/tmp/absent-260-starter-plan.png'})
 await tap('Open local diner');await tap('Search pantry');await tap(/Take chair leg/);const packed=await state();assert.equal(packed.club.place,'pack');assert.equal(packed.club.left,5);assert.equal(packed.weight,before.weight+1);assert.equal(packed.main,null);assert.equal(await p.getByRole('button',{name:/Take chair leg/}).count(),0)
 await tap('Back to diner');await tap('Open pack');await tap('First day plan');await p.getByText('Chair leg · Not equipped',{exact:true}).waitFor();await tap('Back to pack')
 await p.getByRole('tab',{name:'Items',exact:true}).tap();await p.locator('[data-pack-key="dinerChairLeg"]').tap();await tap('Equip main')
 const armed=await state();assert.equal(armed.main,'dinerChairLeg');assert.equal(armed.club.left,5);assert.equal(armed.weight,packed.weight)
 // Actual held tool and actual plan status, not a claim based on item name.
 await tap('First day plan');await p.getByText('Chair leg',{exact:true}).waitFor();assert.equal(await p.getByText('Chair leg · Not equipped',{exact:true}).count(),0)
 await tap('Back to pack');await tap('Resume');await p.screenshot({path:'/tmp/absent-260-starter-held.png'});assert.equal(await p.evaluate(()=>readyWeapon()?.type),'club')
 await tap('Pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 const resumed=await state();assert.equal(resumed.main,'dinerChairLeg');assert.deepEqual(resumed.club,armed.club);assert.equal(resumed.weight,armed.weight);assert.equal(resumed.world,first.world);assert.deepEqual(errors,[])
 console.log('Actual fresh first-day plan, finite unique pantry tool, optional equip, real held rig and offline persistence passed.',{first:first.club,packed:packed.club,armed:armed.main})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
