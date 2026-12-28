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

 // Actual physical doorway overlap. Existing door installation is a
 // fixture, and the mobile choices use the real interaction menus.
 const state=()=>p.evaluate(()=>({minute:g.free.minutes,p:g.p.slice(),door:redPineDoorState(),food:g.food,water:g.water,locker:{...g.free.store},hp:g.hp,verb:fieldVerb()}))
 await p.evaluate(()=>{const b=g.free;g.p=[-8,-6.05];cx=g.p[0];cz=g.p[1];g.foes=[];g.grace=80;g.cool=g.evade=0;b.security={condition:3,door:{closed:false,wear:0}};g.hunger=g.thirst=10;hud()})
 const start=await state();assert.equal(start.verb,'Diner door');await p.getByRole('button',{name:'Diner door',exact:true}).waitFor()
 await tap('Pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();await tap(/^Nearby choices/);await p.getByRole('heading',{name:'Nearby choices',exact:true}).waitFor();await p.getByRole('button',{name:'Diner door · Current action',exact:true}).waitFor();const before=await state();assert.deepEqual(before.door,start.door);await p.screenshot({path:'/tmp/absent-338-choices.png'});await tap('Diner');await p.getByRole('heading',{name:'The diner',exact:true}).waitFor();assert.deepEqual(await state(),before)
 await tap('Open pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();await tap(/^Nearby choices/);await tap('Diner door · Current action');await p.getByRole('heading',{name:'Diner door',exact:true}).waitFor();assert.deepEqual(await state(),before);await p.screenshot({path:'/tmp/absent-338-door.png'})
 await tap('Step away');await tap('Pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();await tap(/^Nearby choices/);await p.evaluate(()=>{g.p=[0,0];cx=cz=0});await tap('Diner');assert.equal(await p.getByRole('heading',{name:'The diner',exact:true}).count(),0);await p.getByRole('heading',{name:'Survivor pack',exact:true}).waitFor()
 await p.evaluate(()=>{g.p=[-8,-6.05];cx=g.p[0];cz=g.p[1];g.foes=[{id:0,p:[-7,-6],home:[-7,-6],angle:0,hp:2,wait:0,alert:0}]});await tap('Resume');await tap('Pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();assert.equal(await p.getByRole('button',{name:/^Nearby choices/}).count(),0);assert.deepEqual(errors,[])
 console.log('Fixture-assisted actual mobile physically overlapping diner/door choices, original default and alternative unchanged, stale remote and danger guard passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
