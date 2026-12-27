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
 await p.evaluate(()=>{const r=countyRoomAt(1),b=g.free;const rain=Array.from({length:144},(_,i)=>i*10).find(t=>seasonalRain(t)>.58);b.minutes=rain??1010;g.p=[r.x,r.z-7];cx=g.p[0];cz=g.p[1];g.foes=[];g.grace=80;stream();play()})
 await p.waitForFunction(()=>porchRain&&porchRain.volume>0&&!porchRain.paused,{},{timeout:60000});const outside=await p.evaluate(()=>porchRain.volume);await p.evaluate(()=>{const r=countyRoomAt(1);g.p=[r.x,r.z-.4];countyDoorWrite(r,true,0);cx=g.p[0];cz=g.p[1];stream();play()})
 await p.waitForFunction(old=>porchRain&&porchRain.volume<old*.7,outside,{timeout:20000});assert.equal(await p.evaluate(()=>countyAcousticProfile().kind),'Secured roof')
 await p.evaluate(()=>{const b=g.free;b.countyStoves={1:{until:b.minutes+90}};stoveAudioNext=0})
 await p.waitForFunction(()=>[...audible].some(track=>track.actor.site===1),{},{timeout:15000});assert.ok(await p.evaluate(()=>!!countyStoveAudioSource()))
 await tap('Pack');await tap('Controls & settings');await tap('Sound · on');await tap('Back');await tap('Resume');assert.equal(await p.evaluate(()=>sound),false);assert.equal(await p.evaluate(()=>[...audible].some(track=>track.actor.site===1)),false)
 assert.deepEqual(errors,[]);console.log('Actual mobile audio: real rain attenuates in secured shelter, localized finite stove source, sound toggle silences effects passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
