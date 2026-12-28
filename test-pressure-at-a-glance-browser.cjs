const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},target=p.getByRole('button',opts);if(!await target.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:20000})}}await target.tap({timeout:20000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in')
 // Use actual HUD mounted by play(), check exact status transitions in
 // real rendered mobile view. Only threat geometry/action are fixtures.
 await p.evaluate(()=>{const r=countyRoomAt(1);g.p=[r.x,r.z];cx=g.p[0];cz=g.p[1];stream();g.grace=90;countyDoorWrite(r,true,0);g.foes=[];g.cool=8;g.evade=0;play()})
 await p.waitForFunction(()=>document.querySelector('#task')?.dataset.pressure==='action'&&document.querySelector('#task').textContent.includes('Action in progress'),{},{timeout:20000});await p.screenshot({path:'/tmp/absent-375-current-action.png'})
 await p.evaluate(()=>{const r=countyRoomAt(1);g.cool=0;g.foes=[{p:[r.x,r.z+2],home:[r.x,r.z+2],hp:2,visiblePlayer:true,alert:3,id:0,angle:0,wait:999}];hud()})
 await p.waitForFunction(()=>document.querySelector('#task')?.dataset.pressure==='pursuit'&&document.querySelector('#task').textContent.includes('Pursued'),{},{timeout:20000});await p.screenshot({path:'/tmp/absent-375-pursued.png'})
 await p.evaluate(()=>{const r=countyRoomAt(1);g.foes=[{p:[r.x+3.1,r.z],home:[r.x+3.1,r.z],hp:2,alert:3,id:0,angle:0,wait:999}];g.cool=g.evade=0;hud()});assert.equal(await p.locator('#task').getAttribute('data-pressure'),'');assert.equal(await p.evaluate(()=>countyPressureReadout()),null)
 await p.evaluate(()=>{g.foes=[];g.cool=g.evade=0;hud()});assert.equal(await p.locator('#task').getAttribute('data-pressure'),'');await p.screenshot({path:'/tmp/absent-375-clear.png'});assert.deepEqual(errors,[])
 console.log('Fixture-assisted actual mobile HUD shows only live pursuit/action, clears when blocked by wall or quiet, no hostile markers.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
