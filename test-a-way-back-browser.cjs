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
 // Every action, provision, and footstep is a fresh real sandbox action.
 const state=()=>p.evaluate(()=>({p:g.p.slice(),route:g.free.localWalk||null,path:path.map(q=>q.slice()),minute:g.free.minutes,hp:g.hp,food:g.food,water:g.water,main:g.free.kit.slots.Main||null,wear:readyWeapon()?.left||0,stock:g.free.stock[0]||null,mode}))
 const before=await state();await tap('Pack');await tap('First day plan');assert.equal(await p.getByRole('button',{name:'Mark return walk',exact:true}).count(),0)
 await tap('Open local diner');await tap('Search pantry');await tap('Take tinned meal · 3');await tap('Take clean water · 2');await tap(/Take chair leg/);await tap('Back to diner');await tap('Open pack');await tap('First day plan');await tap('Ready Chair leg');const ready=await state();assert.equal(ready.main,'dinerChairLeg');assert.equal(ready.food,before.food+1);assert.equal(ready.water,before.water+1);await tap('Resume')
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

 await move([-7.5,-4.25]);await move([-8,-1.85]);await p.waitForFunction(()=>!walking&&g.speed<.05)
 const away=await state();assert.ok(Math.hypot(away.p[0]-before.p[0],away.p[1]-before.p[1])>4);assert.equal(away.hp,3)
 await tap('Pack');await tap('First day plan');await p.getByText(/Red Pine Diner · \d+ m direct/).waitFor();await p.getByText('A marked walk is not proof of safety.').waitFor();await p.screenshot({path:'/tmp/absent-265-return-plan.png'})
 const paused=await state();await tap('Mark return walk');const marked=await state();assert.equal(marked.route,'point-0');assert.ok(marked.path.length>1);assert.deepEqual(marked.p,paused.p)
 await p.waitForTimeout(350);assert.deepEqual((await state()).p,paused.p);await move(null,100)
 const arrived=await state();assert.equal(arrived.route,null);assert.ok(Math.hypot(arrived.p[0]+8,arrived.p[1]+7)<.9);assert.equal(arrived.hp,3);assert.equal(arrived.main,ready.main);assert.equal(arrived.wear,ready.wear);assert.equal(arrived.food,ready.food);assert.equal(arrived.water,ready.water)
 await tap('Pack');await tap('First day plan');assert.equal(await p.getByRole('button',{name:'Mark return walk',exact:true}).count(),0);await tap('Open local diner');await tap('Search pantry');assert.deepEqual((await state()).stock,ready.stock)
 await tap('Back to diner');await tap('Open pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);const resumed=await state();assert.equal(resumed.route,null);assert.deepEqual(resumed.p,arrived.p);assert.equal(resumed.main,ready.main);assert.deepEqual(errors,[])
 console.log('Actual fresh prepared short outing, deliberate physical return route, no automatic movement, real pantry/inventory and offline return verified.',{start:before.p,away:away.p,return:arrived.p})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
