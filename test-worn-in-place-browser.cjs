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
 // Fresh real startup, then a controlled four-location render fixture.
 await p.waitForFunction(()=>polyAtlasReady&&fourthAtlasReady&&fifthAtlasReady,{},{timeout:60000})
 await p.screenshot({path:'/tmp/absent-295-diner-fresh.png'})
 const names=await p.evaluate(()=>sites.map(s=>s[2]));assert.deepEqual(names,['DINER','CLINIC','GARAGE','RELAY'])
 for(const name of names){
  await p.evaluate(name=>{const [x,z]=sites.find(s=>s[2]===name);g.p=[x,z+.8];g.foes=[];g.free.minutes=720;g.night=false;play()},name)
  await p.waitForTimeout(700);const facts=await p.evaluate(name=>({mode,material:townInteriorSurface(name).floor,visible:sites.find(s=>s[2]===name).slice(0,2).every((n,i)=>Math.abs(g.p[i]-n)<2),canvas:[W.width,W.height],gl:gl.isContextLost()}),name)
  assert.equal(facts.mode,'play');assert.equal(facts.visible,true);assert.ok(facts.canvas[0]>0&&facts.canvas[1]>0);assert.equal(facts.gl,false)
  await p.screenshot({path:'/tmp/absent-295-'+name.toLowerCase()+'-finish.png'})
 }
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(500);await p.screenshot({path:'/tmp/absent-295-landscape.png'});assert.deepEqual(errors,[])
 console.log('Actual WebGL four interior finish views and fresh mobile diner, portrait and landscape without context loss or page errors passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
