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
 // Controlled location and actual fitted barrier; physical walking and
 // latch interaction use only the real mobile interface.
 await p.evaluate(()=>{g.p=[-8,14];g.foes=[];g.grace=90;g.free.garageShutter={installed:true,closed:true,placement:'garage-v2'};cx=-8;cz=14;stream();play()})
 const state=()=>p.evaluate(()=>({p:g.p.slice(),target:g.free.localWalk||null,path:path.map(q=>q.slice()),partial:!!localWalkGuide?.partial,approach:!!localWalkGuide?.approachNoted,msg,closed:g.free.garageShutter.closed,minute:g.free.minutes,scrap:g.scrap,parts:g.parts}))
 const before=await state();await tap('Map');await tap(/GARAGE ·/);const marked=await state();assert.ok(marked.partial&&marked.path.length>1);assert.deepEqual(marked.p,before.p)
 const box=await p.locator('#stick').boundingBox(),client=await ctx.newCDPSession(p),cx=box.x+box.width/2,cy=box.y+box.height/2
 const move=async(target,max=100)=>{
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy,id:1}]})
  try{
   for(let i=0;i<max;i++){
    const d=await p.evaluate(target=>{
     if(mode!=='play')return {stop:true,mode}
     if(!target&&!g.free.localWalk)return {stop:true,arrived:true}
     if(!target&&localWalkGuide?.partial&&localWalkGuide.approachNoted)return {stop:true,partial:true}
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
    if(d.stop){assert.ok(d.arrived||d.at||d.partial,JSON.stringify(d));return}
    await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+d.x*box.width,y:cy+d.y*box.height,id:1}]})
    if(i%15===0)console.log('Actual walk',i,d.position,'toward',d.q, 'manual:',!!target)
    await p.waitForTimeout(420)
   }
   throw Error('Walk failed '+JSON.stringify(await state()))
  }finally{await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 }

 await move(null,100);const approached=await state();assert.ok(approached.partial&&approached.approach&&approached.target==='point-2'&&approached.path.length===0&&approached.closed);assert.equal(approached.msg,'Route stops here · Access may be blocked');assert.ok(approached.p[1]>11.19&&Math.hypot(approached.p[0]+8,approached.p[1]-9)>.9);await p.screenshot({path:'/tmp/absent-266-partial-stop.png'})
 await tap('Shutter');await tap('Raise shutter');await tap('Resume');const reopened=await state();assert.ok(!reopened.closed&&!reopened.partial&&reopened.target==='point-2'&&reopened.path.length>0)
 await move(null,100);const inside=await state();assert.equal(inside.target,null);assert.equal(inside.path.length,0);assert.equal(inside.msg,'Arrived · GARAGE');assert.ok(Math.hypot(inside.p[0]+8,inside.p[1]-9)<.9);assert.equal(inside.scrap,before.scrap);assert.equal(inside.parts,before.parts);await p.screenshot({path:'/tmp/absent-266-arrived.png'});assert.deepEqual(errors,[])
 console.log('Actual mobile closed threshold reached, one partial notice and retained target, actual latch opening and physical complete arrival passed.',{approached:approached.p,inside:inside.p})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
