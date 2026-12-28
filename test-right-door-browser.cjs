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
 // Controlled physical shutter fixture. Separate fresh outings already
 // exercised the real patrol risk. Keep all materials, actions and time real.
 const state=()=>p.evaluate(()=>({p:g.p.slice(),route:g.free.localWalk||null,path:path.map(q=>q.slice()),plan:localWalkGuide&&[localWalkGuide.at,...localWalkGuide.position],goal:localWalkGuide?.end,minute:g.free.minutes,hp:g.hp,mode,foes:g.foes.map(f=>({p:f.p,hp:f.hp,alert:f.alert})),verb:fieldVerb(),tools:!!g.free.garageToolsFound,items:Object.keys(g.free.kit.items),scrap:g.scrap,parts:g.parts,shutter:g.free.garageShutter||null,garageClear:clear(-8,11.19),relayClear:clear(8,11.19),garageSight:sight([-8,10.2],[-8,12.3]),relaySight:sight([8,10.2],[8,12.3]),partial:localWalkPlot()?.partial}))
 await p.evaluate(()=>{g.p=[-8,9];g.foes=[];g.grace=60;cx=-8;cz=9;stream();play()});const arrived=await state();assert.equal(arrived.verb,'Search');assert.equal(arrived.scrap,0)
 const box=await p.locator('#stick').boundingBox(),client=await ctx.newCDPSession(p),cx=box.x+box.width/2,cy=box.y+box.height/2
 const move=async(target,max=100)=>{
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy,id:1}]})
  try{
   for(let i=0;i<max;i++){
    const d=await p.evaluate(target=>{
     if(mode!=='play')return {stop:true,mode}
     if(!target&&!g.free.localWalk)return {stop:true,arrived:true}
     if(target&&dist(g.p,target)<.42)return {stop:true,at:true}
     let q=target
     if(!q){
      // Read the visible guide's nearby points. Walk toward a close dot,
      // only using a straight shortcut if its physical corridor is clear.
      const possible=path.slice(0,12).filter(q=>dist(q,g.p)<2.0&&dist(q,g.p)>.35&&[.25,.5,.75,1].every(a=>clear(g.p[0]+(q[0]-g.p[0])*a,g.p[1]+(q[1]-g.p[1])*a)))
      q=possible.at(-1)||path.find(q=>dist(q,g.p)>.42)
     }
     if(!q)return {stop:true,noPath:true}
     const dx=q[0]-g.p[0],dz=q[1]-g.p[1],a=third?yaw:Math.PI/4,n=Math.hypot(dx,dz),gain=Math.min(.43,Math.max(.13,n*.31))
     return {x:(dx*Math.cos(a)-dz*Math.sin(a))/n*gain,y:(dx*Math.sin(a)+dz*Math.cos(a))/n*gain,position:g.p.slice(),q}
    },target)
    if(d.stop){assert.ok(d.arrived||d.at,JSON.stringify(d));return}
    await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+d.x*box.width,y:cy+d.y*box.height,id:1}]})
    if(i%15===0)console.log('Actual walk',i,d.position,'toward',d.q, 'manual:',!!target)
    await p.waitForTimeout(420)
   }
   throw Error('Walk failed '+JSON.stringify(await state()))
  }finally{await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 }
 await p.waitForFunction(()=>mode==='play'&&!walking&&g.speed<.05,{},{timeout:15000})
 await tap('Search');await p.getByRole('button',{name:/Take scrap metal · 3/}).waitFor({timeout:60000})
 await tap('Take scrap metal · 3');await tap('Take scrap metal · 2');await tap('Take fuse · 2')
 const supplied=await state();assert.equal(supplied.scrap,2);assert.ok(supplied.parts>0)
 await tap(/Garage shutter · Not fitted/);const quote=await state();await tap(/Fit garage shutter · 2 scrap \+ 1 fuse · 20 min/)
 const fitted=await state();assert.equal(fitted.scrap,quote.scrap-2);assert.equal(fitted.parts,quote.parts-1);assert.equal(fitted.minute-quote.minute,20);assert.deepEqual(fitted.shutter,{installed:true,closed:false,placement:'garage-v2'});assert.ok(fitted.garageClear&&fitted.relayClear)
 await tap('Resume');await move([-8,10.05]);await tap('Shutter');await tap('Lower shutter')
 const shut=await state();assert.ok(shut.shutter.closed&&!shut.garageClear&&!shut.garageSight&&shut.relayClear&&shut.relaySight);await tap('Resume')
 await p.screenshot({path:'/tmp/absent-258-right-door-shut.png'})
 await tap('Map');await tap(/DINER ·/);await tap('Map');await p.getByText(/Access may be blocked/).waitFor();assert.equal((await state()).partial,true);await tap('Return')
 await tap('Shutter');await tap('Raise shutter');await tap('Resume');assert.ok((await state()).garageClear);assert.equal((await state()).partial,false)
 await move([-8,12.3]);await tap('Shutter');await tap('Lower shutter');await tap('Resume')
 const exterior=await state();assert.ok(exterior.shutter.closed&&exterior.relayClear&&!exterior.garageClear)
 await tap('Pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 const resumed=await state();assert.deepEqual(resumed.shutter,exterior.shutter);assert.ok(!resumed.garageClear&&resumed.relayClear);await tap('Shutter');await tap('Raise shutter');const opened=await state();assert.ok(opened.garageClear&&opened.relayClear);assert.deepEqual(errors,[])
 console.log('Right Door: actual controlled mobile garage, finite original materials and time, real threshold, relay unobstructed, blocked local map and both-side operation, offline persistence passed.',{arrived:arrived.p,paid:[quote.scrap-fitted.scrap,quote.parts-fitted.parts],exterior:exterior.p})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
