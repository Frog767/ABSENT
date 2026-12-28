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
 // Cal visit through existing alarms, followed by a real joystick walk.
 const state=()=>p.evaluate(()=>({minute:g.free.minutes,p:g.p.slice(),food:g.food,water:g.water,hunger:g.hunger,thirst:g.thirst,hp:g.hp,locker:{...g.free.store},known:roadsideMeetings(),deal:!!g.deals[0],verb:fieldVerb(),trip:g.free.trip?{...g.free.trip}:null,mode}))
 const start=await state();assert.equal(start.known.length,0);await tap('Pack');await tap('First day plan');await tap('Open local diner');await tap('Search pantry');await tap('Take tinned meal · 3');await tap('Take tinned meal · 2');await tap('Take tinned meal · 1');await tap('Take clean water · 2');await tap('Take clean water · 1');await tap(/Take chair leg/);await tap('Back to diner');await tap('Open pack');await tap('First day plan');await tap('Ready Chair leg');await tap('Open local diner')
 const calPresent=()=>p.evaluate(()=>onRounds(0))
 async function rest(title){const q=await state();await tap('Set alarm');await tap(title);await tap(/^Sleep until/);const a=await state();assert.ok(a.minute>q.minute&&a.hp>0);console.log('Actual wait',Math.round(a.minute),a.food,a.water,a.locker)}
 async function provide(){
  let q=await state();if((q.hunger>=50&&!q.food&&q.locker.food)||(q.thirst>=50&&!q.water&&q.locker.water)){
   await tap('Shared locker');if(q.hunger>=50&&!q.food&&q.locker.food)await tap('Take tinned meal · '+q.locker.food);if(q.thirst>=50&&!q.water&&q.locker.water)await tap('Take clean water · '+q.locker.water);await tap('Back to diner');q=await state()
  }
  if((q.hunger>=50&&q.food)||(q.thirst>=50&&q.water)){await tap('Open pack');if(q.hunger>=50&&q.food)await tap('Eat');if(q.thirst>=50&&q.water)await tap('Drink');await tap('Resume');await tap('Diner')}
 }
 if(!await calPresent()){
  await tap('Give June a meal');await tap('Choose supply objective');await tap(/^Find clean water/);await tap('Give one carried meal · Send June');await rest(/^June home/)
  for(let i=0;i<8&&(!(await calPresent())||(await state()).minute%1440<360);i++){
   await provide()
   const q=await state(),dawn=(Math.floor((q.minute-360)/1440)+1)*1440+360,can=await p.evaluate(()=>canAffordRest(480))
   if(dawn-q.minute<=480&&await p.evaluate(d=>canAffordRest(d),dawn-q.minute))await rest(/^Daybreak/)
   else await rest(can?/^Eight hours/:/^Four hours/)
  }
 }
 assert.equal(await calPresent(),true);await provide();const prepared=await state();assert.ok(prepared.water>=1,'Actual provisions needed for Cal')
 await tap('Step away');if(!await p.evaluate(()=>g.quiet))await p.locator('#stance').tap({timeout:45000});assert.equal(await p.evaluate(()=>g.quiet),true)
 const box=await p.locator('#stick').boundingBox(),client=await ctx.newCDPSession(p),cx=box.x+box.width/2,cy=box.y+box.height/2
 async function approachVisitor(){
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy,id:1}]})
  try{
   for(let i=0;i<140;i++){
    const d=await p.evaluate(()=>{
     if(mode!=='play')return {stop:true,mode};if(canTalk()&&!juneClose()&&fieldVerb()==='Talk')return {stop:true,ready:true}
     const target=traveler();if(!target)return {stop:true,absent:true}
     const route=countyLocalPath(target),possible=route.slice(0,14).filter(q=>dist(q,g.p)<2.0&&dist(q,g.p)>.35&&[.25,.5,.75,1].every(a=>clear(g.p[0]+(q[0]-g.p[0])*a,g.p[1]+(q[1]-g.p[1])*a)))
     let q=possible.at(-1)||route.find(q=>dist(q,g.p)>.42)||target
     const threat=g.foes.filter(f=>f.hp&&dist(f.p,g.p)<1.45).sort((a,b)=>dist(a.p,g.p)-dist(b.p,g.p))[0]
     if(threat&&g.grace<=0){const dx=g.p[0]-threat.p[0],dz=g.p[1]-threat.p[1],n=Math.max(.01,Math.hypot(dx,dz));const options=[[g.p[0]-dz/n*1.8,g.p[1]+dx/n*1.8],[g.p[0]+dz/n*1.8,g.p[1]-dx/n*1.8]].filter(r=>clear(...r)).sort((a,b)=>dist(a,target)-dist(b,target));if(options.length)q=options[0]}
     const dx=q[0]-g.p[0],dz=q[1]-g.p[1],n=Math.hypot(dx,dz),a=third?yaw:Math.PI/4
     if(n<.15)return {wait:true,target,quiet:shelterQuiet(),foes:g.foes.filter(f=>f.hp&&dist(f.p,g.p)<8).map(f=>[f.p,dist(f.p,g.p)])}
     const gain=Math.min(.42,Math.max(.11,n*.22));return {x:(dx*Math.cos(a)-dz*Math.sin(a))/n*gain,y:(dx*Math.sin(a)+dz*Math.cos(a))/n*gain,position:g.p.slice(),q,target,grace:g.grace,quiet:shelterQuiet(),foes:g.foes.filter(f=>f.hp&&dist(f.p,g.p)<8).map(f=>[f.p,dist(f.p,g.p)]),threat:!!threat}
    })
    if(d.stop){assert.ok(d.ready,JSON.stringify(d));return}
    if(d.wait)await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx,y:cy,id:1}]})
    else await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+d.x*box.width,y:cy+d.y*box.height,id:1}]})
    if(i%12===0)console.log('Actual Cal approach',d)
    await p.waitForTimeout(230)
   }
   throw Error('Actual Cal approach failed '+JSON.stringify(await state()))
  }finally{await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 }
 await approachVisitor();await tap('Talk');const met=await state();assert.equal(met.known.length,1);assert.equal(met.known[0].name,'Cal');assert.equal(met.known[0].meeting.dealt,false);await p.screenshot({path:'/tmp/absent-319-real-contact.png'})
 await tap('Send water to South Mill');const traded=await state();assert.equal(traded.water,met.water-1);assert.equal(traded.known[0].meeting.dealt,true);assert.equal(traded.deal,true);await tap('Leave');await tap('Pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();await tap('Journal');await tap(/^Survivor meetings/);await tap(/^Cal · Roadside/);await p.getByText(/Completed deal recorded at that meeting/).waitFor();await p.screenshot({path:'/tmp/absent-319-real-meeting.png'});await tap('Back to meetings');await tap('Back to field notes');await tap('Back');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);const resumed=await state();assert.equal(resumed.known[0].name,'Cal');assert.ok(resumed.known[0].meeting.dealt);assert.equal(resumed.water,traded.water);assert.deepEqual(errors,[])
 console.log('Genuine fresh mobile County physical Cal roadside meeting, one actual water deal, journal and offline persistence passed.',JSON.stringify({minute:resumed.minute,health:resumed.hp,known:resumed.known}))
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
