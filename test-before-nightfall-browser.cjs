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
 // Genuine fresh travel: no fixture state assignments. We use the same
 // joystick, map and interaction buttons available to a mobile player.
 const state=()=>p.evaluate(()=>({p:g.p.slice(),route:g.free.localWalk||null,path:path.map(q=>q.slice()),plan:localWalkGuide&&[localWalkGuide.at,...localWalkGuide.position],goal:localWalkGuide?.end,minute:g.free.minutes,hp:g.hp,mode,foes:g.foes.map(f=>({p:f.p,hp:f.hp,alert:f.alert})),verb:fieldVerb(),tools:!!g.free.garageToolsFound,items:Object.keys(g.free.kit.items),food:g.food,water:g.water,main:g.free.kit.slots.Main||null,wear:readyWeapon()?.left||0,watch:g.free.security?{...g.free.security}:null,site:here().site,locker:{...g.free.store},scrap:g.scrap,parts:g.parts,hunger:g.hunger,thirst:g.thirst,filter:!!g.free.filter,filterUsed:g.free.filterUsed||0,bed:g.free.bed?{...g.free.bed}:null,trip:g.free.trip?{...g.free.trip}:null,receipt:g.free.juneLastReturn||null,foodReserve:g.free.juneFoodReserve??null,lastRun:g.free.lastRun??null,fatigue:g.free.fatigue||0}))
 const start=await state();await tap('Pack');await tap('First day plan');await tap('Open local diner');await tap('Search pantry');await tap('Take tinned meal · 3');await tap('Take tinned meal · 2');await tap('Take tinned meal · 1');await tap('Take clean water · 2');await tap('Take clean water · 1');await tap(/Take chair leg/);await tap('Back to diner');await tap('Give June water');await tap('Give one clean bottle · Send June');await tap('Open pack');await tap('First day plan');await tap('Ready Chair leg');const prepared=await state();assert.equal(prepared.main,'dinerChairLeg');assert.equal(prepared.food,start.food+3);assert.equal(prepared.water,start.water+1);await p.getByRole('heading',{name:'Red Pine water project',exact:true}).waitFor();await p.screenshot({path:'/tmp/absent-322-project-before.png'});await tap('Mark garage walk');const chosen=await state();assert.equal(chosen.route,'point-2');assert.deepEqual(chosen.p,prepared.p);assert.equal(chosen.scrap,prepared.scrap);assert.equal(chosen.parts,prepared.parts)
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
 // Leave through the actual Diner opening, then intentionally deviate
 // across the verge from the original path toward the Garage.
 await move([-7.5,-4.25]);await move([-8,-1.85])
 const deviated=await state();assert.equal(deviated.route,chosen.route);assert.ok(deviated.plan[0]>chosen.plan[0]&&Math.hypot(deviated.plan[1]-start.p[0],deviated.plan[2]-start.p[1])>2,JSON.stringify(deviated))
 assert.deepEqual(deviated.goal,chosen.goal);assert.ok(deviated.path.length>4);assert.equal(deviated.verb,'Pack');assert.equal(await p.getByRole('button',{name:'Pack',exact:true}).count(),1);assert.equal(await p.locator('#fieldInteract').isVisible(),false)
 await tap('Pack');await tap('Resume');await move(null,240)
 const arrived=await state();assert.equal(arrived.route,null);assert.equal(arrived.path.length,0);assert.ok(Math.hypot(arrived.p[0]-chosen.goal[0],arrived.p[1]-chosen.goal[1])<.9,JSON.stringify(arrived))
 console.log('Actual physical arrival',arrived)
 await p.screenshot({path:'/tmp/absent-322-garage.png'})
 assert.equal(await p.locator('#fieldInteract').isVisible(),true);await tap('Search');await tap('Take scrap metal · 3');await tap('Take scrap metal · 2');await tap('Take scrap metal · 1');await tap('Take fuse · 2');await p.getByRole('button',{name:/Search small tool drawer/}).waitFor({timeout:60000});const beforeDrawer=await state();assert.ok(beforeDrawer.minute>arrived.minute);await tap(/Search small tool drawer/)
 const loot=await state();assert.ok(loot.tools&&['garagePliers','garageSaw','garagePump'].every(x=>loot.items.includes(x)),JSON.stringify(loot));assert.equal(Math.round(loot.minute-beforeDrawer.minute),12)
 assert.equal(await p.getByRole('button',{name:/Search small tool drawer/}).count(),0)
 await tap('Leave');await tap('Pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();const paused=await state();await tap(/^Mark home route/);const homeRoute=await state();assert.equal(homeRoute.route,'point-0');assert.deepEqual(homeRoute.p,paused.p);await move(null,350);const returned=await state();assert.equal(returned.route,null);assert.ok(Math.hypot(returned.p[0]+8,returned.p[1]+7)<.9);assert.equal(returned.hp,3);assert.ok(returned.tools&&['garagePliers','garageSaw','garagePump'].every(x=>returned.items.includes(x)));assert.equal(returned.food,prepared.food);assert.equal(returned.water,prepared.water);assert.equal(returned.main,prepared.main);assert.equal(returned.wear,prepared.wear);await p.screenshot({path:'/tmp/absent-322-return.png'})

 // Actual acquired garage scrap, actual watch construction and night wear.
 await tap('Pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();await tap('First day plan');await tap('Open local diner');await tap(/^Perimeter ·/);const prior=await state();assert.equal(prior.scrap,3);await tap('Build watch post · 2 scrap · 30 min');const built=await state();assert.equal(built.scrap,prior.scrap-2);assert.equal(built.watch.condition,3);assert.equal(Math.round(built.minute-prior.minute),30);await tap('Back to diner')
 const openPlan=async()=>{await tap('Open pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();await tap(/^(First day plan|Field plan)$/)}
 await openPlan();const beforeReview=await state();await tap('Review Red Pine safety');await p.getByRole('heading',{name:'Before nightfall',exact:true}).waitFor();const quote=await p.evaluate(()=>fieldBaseSafetyFacts());assert.equal(quote.watch,3);assert.equal(quote.at,1320);assert.deepEqual({...await state(),mode:beforeReview.mode},beforeReview);await p.screenshot({path:'/tmp/absent-322-initial-watch.png'});await tap('Open local perimeter watch');await tap('Back to diner')
 async function provision(){
  let q=await state();if(q.hunger<50&&q.thirst<50)return
  if((q.hunger>=50&&!q.food&&q.locker.food)||(q.thirst>=50&&!q.water&&q.locker.water)){
    await tap('Shared locker');if(q.hunger>=50&&!q.food&&q.locker.food)await tap('Take tinned meal · '+q.locker.food);if(q.thirst>=50&&!q.water&&q.locker.water)await tap('Take clean water · '+q.locker.water);await tap('Back to diner');q=await state()
  }
  if((q.hunger>=50&&q.food)||(q.thirst>=50&&q.water)){await tap('Open pack');if(q.hunger>=50&&q.food)await tap('Eat');if(q.thirst>=50&&q.water)await tap('Drink');await tap('Resume');await tap('Diner')}
 }
 async function sleep(title){const before=await state();await tap('Set alarm');await tap(title);await tap(/^Sleep until/);const after=await state();assert.ok(after.minute>before.minute&&after.hp===3);console.log('Actual watch sleep',Math.round(after.minute),after.watch,after.food,after.water,after.locker)}
 for(let i=0;i<8&&(await state()).minute<1320;i++){
  await provision();const q=await state();const gap=1320-q.minute,afford=await p.evaluate(d=>canAffordRest(d),gap)
  if(gap<=480&&afford)await sleep(/^Perimeter night check/)
  else if(await p.evaluate(()=>canAffordRest(480)))await sleep(/^Eight hours/)
  else await sleep(/^Four hours/)
 }
 const night=await state();assert.ok(night.minute>=1320&&night.watch.lastNight===1);assert.equal(night.watch.condition,quote.watchAfter);assert.equal(night.scrap,built.scrap)
 await provision();await openPlan();await tap('Review Red Pine safety');await p.getByRole('heading',{name:'Before nightfall',exact:true}).waitFor();const next=await p.evaluate(()=>fieldBaseSafetyFacts());assert.equal(next.watch,night.watch.condition);assert.equal(next.at,2760);await p.screenshot({path:'/tmp/absent-322-night-wear.png'});const beforeRepair=await state();await tap('Open local perimeter watch');await tap('Repair perimeter · 1 scrap · 15 min');const repaired=await state();assert.equal(repaired.watch.condition,Math.min(3,beforeRepair.watch.condition+1));assert.equal(repaired.scrap,beforeRepair.scrap-1);assert.equal(Math.round(repaired.minute-beforeRepair.minute),15);assert.equal(repaired.locker.scrap,beforeRepair.locker.scrap);await tap('Back to diner');await tap('Step away');await tap('Map');await tap('County · 25 km²');await tap(/^2 · Orchard/);await tap('Travel now');const remote=await state();assert.equal(remote.site,1);await tap('Pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();await tap(/^(First day plan|Field plan)$/);const frozen=await state();await tap('Review Red Pine safety');await p.getByText('Remote watch record',{exact:true}).waitFor();assert.equal(await p.getByRole('button',{name:'Open local perimeter watch'}).count(),0);assert.deepEqual({...await state(),mode:frozen.mode},frozen);await p.screenshot({path:'/tmp/absent-322-remote-watch.png'});await tap('Review county return');await p.getByRole('button',{name:'Travel now',exact:true}).waitFor();assert.deepEqual({...await state(),mode:frozen.mode},frozen);await tap('Cancel');await tap('Back');
 // Return to the actual pack and save remotely, preserving the installed watch.
 if(await p.getByRole('button',{name:'Resume',exact:true}).count())await tap('Resume');else if(await p.getByRole('button',{name:'Back',exact:true}).count())await tap('Back');await tap('Pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);const resumed=await state();assert.equal(resumed.watch.condition,repaired.watch.condition);assert.equal(resumed.scrap,repaired.scrap);assert.equal(resumed.site,1);assert.deepEqual(errors,[])
 console.log('Genuine fresh mobile actual garage salvage, watch construction, next-night read-only quote, actual 22:00 wear, real repair, county remote record and offline saved watch passed.',JSON.stringify({minute:resumed.minute,watch:resumed.watch,scrap:resumed.scrap,health:resumed.hp}))
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
