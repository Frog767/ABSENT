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
 // Controlled starting weather/location, real mobile joystick foot contacts.
 // Pick a naturally wet daylight period and an open minor-road verge,
 // where the actual ground impression is legible without tree occlusion.
 const wet=await p.evaluate(()=>Array.from({length:1440},(_,i)=>i*30).find(t=>t%1440>=360&&t%1440<=960&&groundMoistureAt(t)>.68))
 assert.ok(Number.isFinite(wet));await p.evaluate(wet=>{g.p=[642.5,10];g.free.minutes=wet;g.free.nextRain=(Math.floor((wet-1080)/1440)+1)*1440+1080;g.night=false;g.foes=[];g.grace=90;g.quiet=true;play()},wet)
 await p.waitForTimeout(700)
 const corridor=await p.evaluate(wet=>{
  for(let x=642.4;x<=643.5;x+=.2)for(let z=8;z<=22;z+=.5)for(const dz of [1,-1]){
   if(Array.from({length:13},(_,i)=>[x,z+dz*i*.3]).every(q=>clear(...q)&&countyNaturalGround(q)>.9))return {start:[x,z],direction:[0,dz],wet}
  }
 },wet)
 assert.ok(corridor&&Number.isFinite(corridor.wet))
 await p.evaluate(({start,wet})=>{g.p=start.slice();g.free.minutes=wet;g.free.nextRain=(Math.floor((wet-1080)/1440)+1)*1440+1080;g.night=false;g.foes=[];g.grace=90;g.quiet=true;play()},corridor)
 await p.waitForTimeout(300)
 const state=()=>p.evaluate(()=>({p:g.p.slice(),marks:mudTraces.map(m=>({...m})),hp:g.hp,mode,glLost:gl.isContextLost(),saved:Object.hasOwn(g,'mudTraces')||Object.hasOwn(g.free,'mudTraces')}))
 const box=await p.locator('#stick').boundingBox(),client=await ctx.newCDPSession(p),cx=box.x+box.width/2,cy=box.y+box.height/2,[dx,dz]=corridor.direction,a=Math.PI/4
 await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy,id:1}]})
 try{
  await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+(dx*Math.cos(a)-dz*Math.sin(a))*.34*box.width,y:cy+(dx*Math.sin(a)+dz*Math.cos(a))*.34*box.height,id:1}]})
  await p.waitForFunction(()=>mudTraces.length>=3,{},{timeout:25000})
 }finally{await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 const stamped=await state();assert.ok(Math.hypot(stamped.p[0]-corridor.start[0],stamped.p[1]-corridor.start[1])>1);assert.ok(stamped.marks.some(m=>m.side===1)&&stamped.marks.some(m=>m.side===-1));assert.ok(stamped.marks.length<=18);assert.equal(stamped.hp,3);assert.equal(stamped.glLost,false);assert.equal(stamped.saved,false)
 await p.screenshot({path:'/tmp/absent-303-wet-steps.png'})
 await p.waitForFunction(()=>mudTraces.length===0,{},{timeout:30000});const faded=await state();assert.equal(faded.marks.length,0);assert.equal(faded.glLost,false);assert.deepEqual(errors,[])
 console.log('Actual wet natural-ground mobile joystick, alternating real foot contacts, bounded visible WebGL marks and natural expiry passed.',{start:corridor.start,position:stamped.p,marks:stamped.marks.length})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
