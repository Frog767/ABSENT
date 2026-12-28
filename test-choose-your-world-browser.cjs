const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},button=p.getByRole('button',opts);if(!await button.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:45000})}}await button.tap({timeout:45000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
 const options={'New county sandbox':'Full open-world survival','New survival':'Classic town survival','Street drills':'Practice without a save','New story':'Voiced original story'}
 for(const [label,hint] of Object.entries(options)){const target=p.getByRole('button',{name:label,exact:true});assert.equal(await target.count(),1);const id=await target.getAttribute('aria-describedby');assert.equal(await p.locator('#'+id).innerText(),hint);assert.ok((await target.boundingBox()).height>=44)}
 await p.screenshot({path:'/tmp/absent-296-title-fresh.png'});await p.setViewportSize({width:844,height:390});await p.waitForTimeout(300);assert.ok(await p.locator('.menu-shell').evaluate(e=>e.scrollWidth<=e.clientWidth+2));await p.screenshot({path:'/tmp/absent-296-title-landscape.png'});await p.setViewportSize({width:390,height:844})
 const saved=()=>p.evaluate(()=>({county:read(sandboxSlot),classic:read(wildSlot)}))
 await tap('New county sandbox');await p.locator('#name').fill('County Lee');await tap('Move in');await tap('Diner');await tap('Search pantry');await tap('Take tinned meal · 3');await tap('Back to diner');await tap('Open pack');await tap('Save and exit')
 const county=(await saved()).county;assert.equal(county.name,'County Lee');await tap('New survival');await p.locator('#name').fill('Classic Lee');await tap('Move in');await tap('Diner');await tap('Search pantry');await tap('Take clean water · 2');await tap('Back to diner');await tap('Open pack');await tap('Save and exit')
 const both=await saved();assert.deepEqual(both.county,county);assert.equal(both.classic.name,'Classic Lee')
 const clock=n=>String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(Math.floor(n)%60).padStart(2,'0')
 const caption=(kind,m)=>kind+' · Day '+(1+Math.floor(m/1440))+' · '+clock(m)
 for(const [label,kind,record] of [['Continue sandbox · County Lee','County',both.county],['Continue survival · Classic Lee','Classic',both.classic]]){
  const target=p.getByRole('button',{name:label,exact:true}),id=await target.getAttribute('aria-describedby');assert.equal(await p.locator('#'+id).innerText(),caption(kind,record.free.minutes))
 }
 await p.screenshot({path:'/tmp/absent-296-title-two-saves.png'})
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap('Continue sandbox · County Lee');assert.equal(await p.evaluate(()=>isCountySandbox()&&g.name==='County Lee'&&g.food),both.county.food)
 await tap('Pack');await tap('Save and exit');await tap('Continue survival · Classic Lee');assert.equal(await p.evaluate(()=>!isCountySandbox()&&g.name==='Classic Lee'&&g.water),both.classic.water);assert.deepEqual(errors,[])
 console.log('Actual fresh title captions and touch targets, landscape layout, real distinct named County/Survival checkpoints and offline resume passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
