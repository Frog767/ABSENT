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

 // Genuine fresh County: no state assignments. Wait out a missing
 // roadside visitor by the existing actual alarms, then travel normally.
 const state=()=>p.evaluate(()=>({minute:g.free.minutes,p:g.p.slice(),food:g.food,water:g.water,hunger:g.hunger,thirst:g.thirst,hp:g.hp,skill:skillCount('gardening'),lesson:mentorRecord('gardening'),locker:{...g.free.store},load:loadUnits(),capacity:kitCapacity(),main:g.free.kit.slots.Main,gear:JSON.parse(JSON.stringify(g.free.kit.items)),stam:g.stam,known:roadsideMeetings(),len:g.free.len?{...g.free.len}:null,deal:!!g.deals[8],verb:fieldVerb(),trip:g.free.trip?{...g.free.trip}:null,mode}))
 const start=await state();assert.equal(start.known.length,0);await tap('Pack');await tap('First day plan');await tap('Open local diner');await tap('Search pantry');await tap('Take tinned meal · 3');await tap('Take tinned meal · 2');await tap('Take tinned meal · 1');await tap('Take clean water · 2');await tap('Take clean water · 1');await tap(/Take chair leg/);await tap('Back to diner');await tap('Open pack');await tap('First day plan');await tap('Ready Chair leg');await tap('Open local diner')
 await tap('Open pack');await tap('First day plan');await tap('Mark garage walk')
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

 // Real garage trip and a finite better tool, without using fixture data.
 await move([-7.5,-4.25]);await move([-8,-1.85]);await move(null,240)
 await tap('Search');await tap(/Take claw hammer/i);await tap('Leave')
 assert.equal((await state()).gear.hammer.place,'pack')
 const acquired=await state();assert.equal(acquired.main,'dinerChairLeg');assert.equal(acquired.gear.hammer.left,18)
 await tap('Pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();await tap('First day plan');await p.getByText('Chair leg · 5/5',{exact:true}).waitFor()
 await tap('Review held tools');await p.getByRole('heading',{name:'Review held tools',exact:true}).waitFor();await p.getByText('18/18',{exact:true}).waitFor();const quote=await state();assert.deepEqual(quote.gear,acquired.gear);assert.equal(quote.load,acquired.load);assert.equal(quote.main,acquired.main);await p.screenshot({path:'/tmp/absent-331-compare.png'})
 await tap('Equip Claw hammer · 18/18');const swapped=await state();assert.equal(swapped.main,'hammer');assert.equal(swapped.load,quote.load);assert.equal(swapped.minute,quote.minute);assert.deepEqual(swapped.gear,quote.gear);assert.equal(swapped.food,quote.food);assert.equal(swapped.water,quote.water);await p.screenshot({path:'/tmp/absent-331-equipped.png'})
 await tap('Back to field plan');await p.getByText('Claw hammer · 18/18',{exact:true}).waitFor();await tap('Back to pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);const resumed=await state();assert.equal(resumed.main,'hammer');assert.deepEqual(resumed.gear,swapped.gear);assert.equal(resumed.load,swapped.load);assert.deepEqual(errors,[])
 console.log('Genuine fresh mobile pantry and physical garage trip, actual gear wear comparison, explicit equipment replacement, unchanged item ownership, stock and time, offline resume passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
