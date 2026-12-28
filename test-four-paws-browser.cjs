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
 // Actual physical bus-stop fixture isolates the animal encounter from
 // the live patrol. All offers, invitation and walking use real UI.
 await p.evaluate(()=>{g.p=[18,4];g.foes=[];g.grace=90;cx=18;cz=4;stream();play()})
 const state=()=>p.evaluate(()=>({p:g.p.slice(),dog:countyDogPosition()?.slice()||null,bond:g.free.penny||null,food:g.food,water:g.water,minute:g.free.minutes,verb:fieldVerb()}))
 const before=await state();assert.equal(before.verb,'Penny');await p.screenshot({path:'/tmp/absent-272-penny-at-stop.png'})
 await tap('Penny');assert.ok(await p.getByRole('button',{name:'Search bus stop',exact:true}).isVisible());const quote=await state()
 await tap(/Offer one tinned meal/);await tap(/Offer one clean bottle/);const offered=await state();assert.equal(offered.food,quote.food-1);assert.equal(offered.water,quote.water-1);assert.equal(offered.minute-quote.minute,10);assert.equal(offered.bond.joined,undefined)
 await tap('Invite Penny to follow');const joined=await state();assert.ok(joined.bond.joined&&joined.bond.follow);assert.deepEqual(joined.dog,before.dog)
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

 await move([18,1]);await p.waitForFunction(()=>dist(g.p,g.dog)<1.8,{},{timeout:15000});const followed=await state();assert.ok(Math.hypot(followed.dog[0]-joined.dog[0],followed.dog[1]-joined.dog[1])>1);const walkingPose=await p.evaluate(()=>({phase:countyPennyVisual().phase,angle:countyPennyVisual().angle}));assert.ok(walkingPose.phase>0&&Number.isFinite(walkingPose.angle));await p.screenshot({path:'/tmp/absent-272-penny-follow.png'})
 await tap('Pack');await tap(/Penny · Following/);await tap('Ask Penny to wait here');const waited=await state();assert.equal(waited.bond.follow,false);await p.waitForFunction(()=>countyPennyVisual().sit>.95&&countyPennyVisual().gait<.05,{},{timeout:15000});const seated=await p.evaluate(()=>({sit:countyPennyVisual().sit,phase:countyPennyVisual().phase,contextLost:gl.isContextLost()}));assert.equal(seated.contextLost,false);await p.screenshot({path:'/tmp/absent-272-penny-seated.png'});await move([20,1]);assert.deepEqual((await state()).dog,waited.dog)
 await move(waited.dog);await tap('Pack');await tap(/Penny · Waiting/);await tap('Ask Penny to follow');assert.ok((await state()).bond.follow);await p.waitForFunction(()=>countyPennyVisual().sit<.05,{},{timeout:15000})
 await tap('Pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);const resumed=await state();assert.ok(resumed.bond.joined&&resumed.bond.follow);assert.equal(resumed.food,offered.food);assert.equal(resumed.water,offered.water);assert.ok(Math.hypot(resumed.dog[0]-resumed.p[0],resumed.dog[1]-resumed.p[1])<2);assert.deepEqual(errors,[])
 console.log('Actual mobile articulated companion, real physical following, distance-driven gait, eased seated/standing visual pose, waiting and recall, offline state passed.',{start:joined.dog,follow:followed.dog,wait:waited.dog,walkingPose,seated})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
