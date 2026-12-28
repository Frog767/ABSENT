const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},target=p.getByRole('button',opts);if(!await target.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:20000})}}await target.tap({timeout:20000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await p.getByLabel('Starting location').selectOption({label:'Orchard road'});await tap('Move in')
 // Observe the actual canvas draw call without altering its output.
 await p.evaluate(()=>{g.foes=[];g.grace=90;g.cool=g.evade=0;window.labels=[];window.oldCompassText=text;text=function(s,...args){if(/^(CRATE|ENTRANCE|Nine Pines)/.test(s))window.labels.push(s);if(window.labels.length>200)window.labels.shift();return window.oldCompassText(s,...args)}})
 await p.waitForFunction(()=>window.labels.some(s=>s.startsWith('CRATE')),{},{timeout:20000});await p.screenshot({path:'/tmp/absent-374-road-bearing.png'})
 await p.evaluate(()=>{const r=countyRoomAt(1);g.p=[r.x,r.z];cx=g.p[0];cz=g.p[1];stream();window.labels=[];play()});await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>window.labels.some(s=>s.startsWith('CRATE'))),false);await p.screenshot({path:'/tmp/absent-374-interior-no-default-marker.png'})
 await tap('Map');await tap(/^Building · Orchard packing shed/);await tap('Mark building entrance');await p.waitForFunction(()=>window.labels.some(s=>s.startsWith('ENTRANCE')),{},{timeout:20000});await p.screenshot({path:'/tmp/absent-374-explicit-bearing.png'})
 const badge=await p.evaluate(()=>{c.font='bold 13px monospace';let a=compassBadge('Blackwater County · Long forester road',7071,320,s=>c.measureText(s).width);return {a,w:c.measureText(a.label).width}});assert.ok(badge.a.width<=202&&badge.w<=badge.a.width-49);assert.ok(badge.a.label.endsWith('7071m'))
 await p.evaluate(()=>{text=window.oldCompassText;delete window.oldCompassText});assert.deepEqual(errors,[])
 console.log('Actual mobile canvas draw confirms default road marker, quiet interior, explicit waypoint and bounded long label.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
