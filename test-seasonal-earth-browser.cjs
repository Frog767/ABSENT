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
 // Same actual outdoor County location across calendar snapshots. Wait
 // for the shader to receive each new value, including reduced graphics.
 await p.evaluate(()=>{g.p=[650.1,14.0];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;g.quiet=true;adaptiveGraphics=false;quality=1;isoScale=1.8;play()})
 const sample=async(day,name)=>{const expected=await p.evaluate(day=>{g.free.minutes=(day-1)*1440+730;g.free.nextRain=(day-1)*1440+1080;g.foes=[];g.grace=90;return countySeasonTerrain(day)},day)
  await p.waitForFunction(expected=>{const a=gl.getUniform(prog,loc('seasonGroundTone')),b=gl.getUniform(prog,loc('seasonLeafTone'));return a&&b&&[...a,...b].every((v,i)=>Math.abs(v-[...expected.ground,...expected.leaf][i])<.00001)},expected,{timeout:30000})
  await p.screenshot({path:'/tmp/absent-310-'+name+'.png'});return expected}
 const autumn=await sample(1,'autumn'),winter=await sample(90,'winter'),spring=await sample(185,'spring'),summer=await sample(275,'summer')
 assert.ok(spring.ground[1]>winter.ground[1]&&summer.ground[0]>spring.ground[0]);await p.evaluate(()=>selectManualGraphics());await sample(185,'spring-reduced')
 assert.equal(await p.evaluate(()=>gl.isContextLost()),false);assert.deepEqual(await p.evaluate(()=>g.p.slice()),[650.1,14.0]);assert.deepEqual(errors,[])
 await p.evaluate(()=>{save();menu()});await tap('New survival');await tap('Move in')
 await p.waitForFunction(()=>Array.from(gl.getUniform(prog,loc('seasonGroundTone'))).every(v=>v===1)&&Array.from(gl.getUniform(prog,loc('seasonLeafTone'))).every(v=>v===1),{},{timeout:30000});assert.deepEqual(errors,[])
 console.log('Actual WebGL County calendar uniforms and seasonal screenshots, reduced graphics, exact actor position, neutral legacy mode passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
