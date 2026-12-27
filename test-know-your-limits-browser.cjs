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
 assert.ok(!(await p.locator('#urgentCondition').isVisible()));assert.ok(!(await p.locator('#staminaLimit').isVisible()))
 await p.evaluate(()=>{const b=g.free;g.foes=[];g.grace=80;g.hp=2;b.injuries=['arm'];b.bleedOpen=[true];b.bleedWrapUntil=[0];g.thirst=90;g.kits=1;hud()})
 assert.ok(await p.getByRole('button',{name:'Bleeding · First aid'}).isVisible());await p.screenshot({path:'/tmp/absent-188-urgent.png'});await tap('Bleeding · First aid');assert.ok(await p.getByRole('heading',{name:'Condition'}).isVisible());await tap('Dress forearm')
 await tap('Resume');await p.evaluate(()=>{g.thirst=96;hud()});assert.ok(await p.getByRole('button',{name:'Needs critical · Condition'}).isVisible());assert.ok(await p.locator('#staminaLimit').isVisible())
 const cap=await p.evaluate(()=>needLimits().cap);assert.equal(await p.locator('#staminaLimit').evaluate(e=>e.style.left),cap+'%');assert.ok(await p.getByRole('meter',{name:'Stamina · maximum '+cap+'%'}).count())
 await tap('Needs critical · Condition');assert.equal(await p.getByRole('tab',{name:'Condition',exact:true}).getAttribute('aria-selected'),'true');await tap('Resume')
 await p.evaluate(()=>{g.thirst=0;g.hunger=0;g.free.needStrain={};g.free.bloodLoss=0;g.free.coldStrain=0;hud()});assert.ok(!(await p.locator('#urgentCondition').isVisible()));assert.ok(!(await p.locator('#staminaLimit').isVisible()));assert.deepEqual(errors,[])
 console.log('Actual mobile urgent care shortcut, direct condition tab, real restricted stamina meter, normal HUD clear passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
