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
 const state=()=>p.evaluate(()=>({p:g.p.slice(),route:g.free.localWalk||null,path:path.map(q=>q.slice()),plan:localWalkGuide&&[localWalkGuide.at,...localWalkGuide.position],goal:localWalkGuide?.end,minute:g.free.minutes,hp:g.hp,mode,foes:g.foes.map(f=>({p:f.p,hp:f.hp,alert:f.alert})),verb:fieldVerb(),tools:!!g.free.garageToolsFound,items:Object.keys(g.free.kit.items),food:g.food,water:g.water,main:g.free.kit.slots.Main||null,wear:readyWeapon()?.left||0,locker:{...g.free.store},scrap:g.scrap,parts:g.parts,hunger:g.hunger,thirst:g.thirst,filter:!!g.free.filter,filterUsed:g.free.filterUsed||0,bed:g.free.bed?{...g.free.bed}:null,trip:g.free.trip?{...g.free.trip}:null,receipt:g.free.juneLastReturn||null,foodReserve:g.free.juneFoodReserve??null,lastRun:g.free.lastRun??null,fatigue:g.free.fatigue||0}))
 const start=await state();await tap('Pack');await tap('First day plan');await tap('Open local diner');await tap('Search pantry');await tap('Take tinned meal · 3');await tap('Take tinned meal · 2');await tap('Take tinned meal · 1');await tap('Take clean water · 2');await tap('Take clean water · 1');await tap(/Take chair leg/);await tap('Back to diner');await tap('Give June water');await tap('Give one clean bottle · Send June');await tap('Open pack');await tap('First day plan');await tap('Ready Chair leg');const prepared=await state();assert.equal(prepared.main,'dinerChairLeg');assert.equal(prepared.food,start.food+3);assert.equal(prepared.water,start.water+1);await p.getByRole('heading',{name:'Red Pine water project',exact:true}).waitFor();await p.screenshot({path:'/tmp/absent-week-project-before.png'});await tap('Mark garage walk');const chosen=await state();assert.equal(chosen.route,'point-2');assert.deepEqual(chosen.p,prepared.p);assert.equal(chosen.scrap,prepared.scrap);assert.equal(chosen.parts,prepared.parts)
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
 await p.screenshot({path:'/tmp/absent-week-garage.png'})
 assert.equal(await p.locator('#fieldInteract').isVisible(),true);await tap('Search');await tap('Take scrap metal · 3');await tap('Take scrap metal · 2');await tap('Take scrap metal · 1');await tap('Take fuse · 2');await p.getByRole('button',{name:/Search small tool drawer/}).waitFor({timeout:60000});const beforeDrawer=await state();assert.ok(beforeDrawer.minute>arrived.minute);await tap(/Search small tool drawer/)
 const loot=await state();assert.ok(loot.tools&&['garagePliers','garageSaw','garagePump'].every(x=>loot.items.includes(x)),JSON.stringify(loot));assert.equal(Math.round(loot.minute-beforeDrawer.minute),12)
 assert.equal(await p.getByRole('button',{name:/Search small tool drawer/}).count(),0)
 await tap('Leave');await tap('Pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();const paused=await state();await tap(/^Mark home route/);const homeRoute=await state();assert.equal(homeRoute.route,'point-0');assert.deepEqual(homeRoute.p,paused.p);await move(null,350);const returned=await state();assert.equal(returned.route,null);assert.ok(Math.hypot(returned.p[0]+8,returned.p[1]+7)<.9);assert.equal(returned.hp,3);assert.ok(returned.tools&&['garagePliers','garageSaw','garagePump'].every(x=>returned.items.includes(x)));assert.equal(returned.food,prepared.food);assert.equal(returned.water,prepared.water);assert.equal(returned.main,prepared.main);assert.equal(returned.wear,prepared.wear);await p.screenshot({path:'/tmp/absent-week-return.png'})

 // Actual community setup: no state assignment. Use only acquired materials.
 await tap('Pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();await tap('First day plan');await p.getByRole('heading',{name:'Red Pine water project',exact:true}).waitFor();await p.screenshot({path:'/tmp/absent-week-project-ready.png'});const ready=await state();await tap('Open filter upgrade');assert.equal(await p.getByRole('tab',{name:'Upgrades',exact:true}).getAttribute('aria-selected'),'true');const open=await state();assert.equal(open.scrap,ready.scrap);assert.equal(open.parts,ready.parts);assert.equal(open.filter,false);await tap('Fit rain filter · 2 scrap + 1 fuse');const fitted=await state();assert.equal(fitted.scrap,ready.scrap-2);assert.equal(fitted.parts,ready.parts-1);assert.equal(fitted.filter,true);await tap('Open pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();await tap('First day plan');await p.getByText(/Rain filter fitted. The barrel collects at 18:00/).waitFor();await tap('Open local diner');await tap(/^Kitchen garden/);await tap('Build tray · 1 scrap');await tap(/^Plant cress/);await tap('Back to diner');
 assert.equal((await state()).filter,true);assert.equal((await state()).bed.crop,'cress')
 const check=()=>state()
 async function provision(){
  let q=await check()
  if(q.hunger<50&&q.thirst<50)return
  if((q.hunger>=50&&!q.food&&q.locker.food)||(q.thirst>=50&&!q.water&&q.locker.water)){
   await tap('Shared locker')
   if(q.hunger>=50&&!q.food&&q.locker.food)await tap('Take tinned meal · '+q.locker.food)
   if(q.thirst>=50&&!q.water&&q.locker.water)await tap('Take clean water · '+q.locker.water)
   await tap('Back to diner');q=await check()
  }
  if((q.hunger>=50&&q.food)||(q.thirst>=50&&q.water)){
   await tap('Open pack');if(q.hunger>=50&&q.food)await tap('Eat');if(q.thirst>=50&&q.water)await tap('Drink')
   await tap('Resume');await tap('Diner')
  }
 }
 async function sleep(title){
  const before=await check();await tap('Set alarm');await tap(title);await tap(/^Sleep until/);const after=await check();assert.ok(after.minute>before.minute);assert.equal(after.hp,3);console.log('Actual time step',Math.round(after.minute),after.food,after.water,after.locker,after.bed)
 }
 // Use the real event alarm whenever in range, otherwise a short rest.
 for(let i=0;i<15;i++){
  let q=await check()
  if(q.minute>=3000&&q.bed?.portions)break
  await provision();q=await check()
  if(q.minute>=1440&&q.bed?.portions){await tap(/^Kitchen garden/);await tap(/Eat fresh/);await tap('Back to diner');q=await check()}
  if(q.trip&&q.trip.back-q.minute<=480)await sleep(/^June home/)
  else {
   const rain=(Math.floor((q.minute-1080)/1440)+1)*1440+1080
   const due=q.bed?.due
   if(due&&due>q.minute&&due-q.minute<=480&&!q.bed?.portions)await sleep(/^(Greens ready|Check soil)/)
   else if(rain-q.minute<=480)await sleep(/^Evening rain/)
   else await sleep(/^Four hours/)
  }
 }
 const progressed=await check();assert.ok(progressed.minute>=3000,JSON.stringify(progressed));assert.ok(progressed.filter);assert.equal(progressed.filterUsed,4);assert.equal(progressed.foodReserve,34);assert.equal(progressed.receipt?.n,2);assert.equal(progressed.bed?.crop,'cress');assert.equal(progressed.bed?.portions,2);assert.equal(progressed.hp,3);await p.screenshot({path:'/tmp/absent-week-third-day.png'});

 // Keep this run genuinely unmodified beyond Day 3. Plan from actual stock,
 // use explicit ordinary supply objectives and a real repeatable crop.
 const total=q=>({food:q.food+q.locker.food,water:q.water+q.locker.water})
 async function takeForRun(key){
  const q=await check();if(q[key]>0)return true;if(!q.locker[key])return false
  await tap('Shared locker');await tap((key==='food'?'Take tinned meal · ':'Take clean water · ')+q.locker[key]);await tap('Back to diner');return (await check())[key]>0
 }
 async function gardenWork(){
  let q=await check()
  if(q.bed?.portions&&q.hunger>=35){
   await tap(/^Kitchen garden/);await tap(/^Eat fresh/);await tap('Back to diner');q=await check()
  }
  if(q.bed&&!q.bed.crop){await tap(/^Kitchen garden/);await tap(/^Plant cress/);await tap('Back to diner')}
 }
 async function sendDaily(){
  let q=await check(),day=1+Math.floor(q.minute/1440),stocks=total(q)
  if(q.trip||q.lastRun===day)return
  let target=stocks.water<3||stocks.water<5&&stocks.food>=4?'water':'food'
  if(target==='water'&&!stocks.food)target='food'
  if(target==='food'&&!stocks.water)target='water'
  let cost=target==='food'?'water':'food'
  if(!await takeForRun(cost))return
  q=await check();await tap(cost==='food'?'Give June a meal':'Give June water');await tap('Choose supply objective');await tap(target==='food'?/^Find meals/:/^Find clean water/);await tap(cost==='food'?'Give one carried meal · Send June':'Give one clean bottle · Send June')
  const out=await check();assert.equal(out.trip.item,target);assert.equal(out[cost],q[cost]-1)
  console.log('Actual Day '+day+' route',target,out.trip.n,'cost',cost,'stock',total(out))
 }
 for(let i=0;i<48;i++){
  let q=await check();if(q.minute>=8760)break
  await gardenWork();await provision();q=await check()
  if(q.filterUsed>=10){await tap(/^Water station/);await tap('Clean filter · 30 min');await tap('Back to diner');q=await check();assert.equal(q.filterUsed,0)}
  await sendDaily();q=await check()
  const rain=(Math.floor((q.minute-1080)/1440)+1)*1440+1080,due=q.bed?.due
  const choices=[]
  if(q.trip&&q.trip.back-q.minute>=1&&q.trip.back-q.minute<=480)choices.push([q.trip.back-q.minute,/^June home/])
  if(rain-q.minute>=1&&rain-q.minute<=480)choices.push([rain-q.minute,/^Evening rain/])
  if(due&&due>q.minute&&due-q.minute<=480&&!q.bed?.portions)choices.push([due-q.minute,/^(Greens ready|Check soil)/])
  choices.sort((a,b)=>a[0]-b[0]);choices.push([240,/^Four hours/],[60,/^Short nap/])
  let next=null
  for(const ch of choices){if(await p.evaluate(delta=>canAffordRest(delta),ch[0])){next=ch;break}}
  if(!next)throw Error('Actual severe shortage before next rest '+JSON.stringify(q))
  await sleep(next[1])
 }
 const week=await check();assert.ok(week.minute>=8760,JSON.stringify(week));assert.equal(week.hp,3);assert.ok(week.filter&&week.bed);console.log('Actual unmodified Day 7 state',JSON.stringify(week));await p.screenshot({path:'/tmp/absent-week-seven.png'})
 await tap('Open pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);const resumed=await check();assert.equal(resumed.filter,true);assert.deepEqual(resumed.bed,JSON.parse(JSON.stringify(week.bed)));assert.deepEqual(resumed.locker,week.locker);assert.equal(resumed.food,week.food);assert.equal(resumed.water,week.water);assert.equal(resumed.hp,3);assert.equal(resumed.filterUsed,week.filterUsed);assert.equal(resumed.foodReserve,week.foodReserve);assert.deepEqual(resumed.receipt,week.receipt);assert.equal(resumed.main,week.main);assert.equal(resumed.wear,week.wear);assert.equal(resumed.tools,week.tools);assert.deepEqual(resumed.items.slice().sort(),week.items.slice().sort());assert.equal(resumed.scrap,week.scrap);assert.equal(resumed.parts,week.parts);assert.deepEqual(errors,[])
 // A genuine week-old survivor can now address an urgent need directly from
 // the actual shared locker. This is an additional real action, after the
 // unchanged day-seven offline checkpoint has already been verified.
 if(resumed.hunger>=65&&!resumed.food&&resumed.locker.food){
  await tap('Pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();await tap('Field plan');const urgent=await check();await tap(/^Eat one shared meal/);const fed=await check();assert.equal(fed.food,0);assert.equal(fed.locker.food,urgent.locker.food-1);assert.equal(fed.hunger,Math.max(0,urgent.hunger-65));assert.equal(fed.minute,urgent.minute);await p.screenshot({path:'/tmp/absent-week-seven-recovered.png'});console.log('Actual day-seven immediate shared meal',JSON.stringify({before:urgent.hunger,after:fed.hunger,locker:fed.locker}))
 }
 console.log('Actual unmodified mobile seven-day resource loop and offline resume passed.',JSON.stringify({minute:resumed.minute,locker:resumed.locker,bed:resumed.bed,receipt:resumed.receipt}))
  }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
