const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},button=p.getByRole('button',opts);if(!await button.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:45000})}}await button.tap({timeout:45000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in');assert.equal(await p.evaluate(()=>ABSENT_ROUTE_BUILD),await p.evaluate(()=>ABSENT_BUILD_ID));assert.equal(await p.evaluate(()=>typeof countyWalkPlan),'function');
 // Genuine fresh travel: no fixture state assignments. We use the same
 // joystick, map and interaction buttons available to a mobile player.
 const state=()=>p.evaluate(()=>({p:g.p.slice(),route:g.free.localWalk||null,path:path.map(q=>q.slice()),plan:localWalkGuide&&[localWalkGuide.at,...localWalkGuide.position],goal:localWalkGuide?.end,minute:g.free.minutes,hp:g.hp,mode,foes:g.foes.map(f=>({p:f.p,hp:f.hp,alert:f.alert})),verb:fieldVerb(),tools:!!g.free.garageToolsFound,items:Object.keys(g.free.kit.items),food:g.food,water:g.water,main:g.free.kit.slots.Main||null,wear:readyWeapon()?.left||0,locker:{...g.free.store},scrap:g.scrap,parts:g.parts,hunger:g.hunger,thirst:g.thirst,filter:!!g.free.filter,filterUsed:g.free.filterUsed||0,bed:g.free.bed?{...g.free.bed}:null,trip:g.free.trip?{...g.free.trip}:null,receipt:g.free.juneLastReturn||null,foodReserve:g.free.juneFoodReserve??null}))
 const start=await state();await tap('Pack');await tap('First day plan');await tap('Open local diner');await tap('Search pantry');await tap('Take tinned meal · 3');await tap('Take tinned meal · 2');await tap('Take tinned meal · 1');await tap('Take clean water · 2');await tap('Take clean water · 1');await tap(/Take chair leg/);await tap('Back to diner');await tap('Give June water');await tap('Give one clean bottle · Send June');await tap('Open pack');await tap('First day plan');await tap('Ready Chair leg');const prepared=await state();assert.equal(prepared.main,'dinerChairLeg');assert.equal(prepared.food,start.food+3);assert.equal(prepared.water,start.water+1);await p.getByRole('heading',{name:'Red Pine water project',exact:true}).waitFor();await p.screenshot({path:'/tmp/absent-297-project-before.png'});await tap('Mark garage walk');const chosen=await state();assert.equal(chosen.route,'point-2');assert.deepEqual(chosen.p,prepared.p);assert.equal(chosen.scrap,prepared.scrap);assert.equal(chosen.parts,prepared.parts)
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
 await tap('Pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();await tap('First day plan');const raw=await p.evaluate(()=>JSON.stringify(g));await tap('Review home materials');await p.getByText('Remote record · No collection at a distance',{exact:true}).waitFor();const remote=await p.evaluate(()=>fieldHomeMaterials());assert.equal(remote.local,false);assert.equal(remote.materials[0].need,6);assert.equal(remote.materials[0].other,0);assert.equal(await p.getByRole('button',{name:'Review shared locker',exact:true}).count(),0);assert.equal(await p.evaluate(()=>JSON.stringify(g)),raw);await p.screenshot({path:'/tmp/absent-347-remote-budget.png'});await tap('Back to field plan');await tap('Back to pack');await tap('Resume');await move(null,240)
 const arrived=await state();assert.equal(arrived.route,null);assert.equal(arrived.path.length,0);assert.ok(Math.hypot(arrived.p[0]-chosen.goal[0],arrived.p[1]-chosen.goal[1])<.9,JSON.stringify(arrived));assert.equal(arrived.hp,3);console.log('Actual physical arrival',arrived)
 await tap('Search');await tap('Take scrap metal · 3');await tap('Take scrap metal · 2');await tap('Take scrap metal · 1');await tap('Take fuse · 2');const loot=await state();assert.equal(loot.scrap,3);assert.equal(loot.parts,prepared.parts+1);await tap('Leave');await tap('Pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();await tap('First day plan');const afterLoot=await p.evaluate(()=>JSON.stringify(g));await tap('Review home materials');const live=await p.evaluate(()=>fieldHomeMaterials());assert.equal(live.materials[0].missing,3);assert.equal(live.materials[1].missing,Math.max(0,2-loot.parts));assert.equal(live.materials[0].other,0);assert.equal(live.materials[1].other,1);assert.equal(await p.evaluate(()=>JSON.stringify(g)),afterLoot);await p.screenshot({path:'/tmp/absent-347-garage-budget.png'});await tap('Back to field plan');await tap('Back to pack');await tap('Save and exit');await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);const resumed=await state();assert.equal(resumed.scrap,3);assert.equal(resumed.parts,loot.parts);assert.deepEqual(errors,[])
 const saved=await p.evaluate(()=>({key:sandboxSlot,value:localStorage.getItem(sandboxSlot)}));assert.ok(saved.value)
 const mix=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});await mix.addInitScript(({key,value})=>localStorage.setItem(key,value),saved)
 await mix.route('**/vendor/route-runtime-v1.js',async route=>{const res=await route.fetch();const code=(await res.text()).replace(/const ABSENT_ROUTE_BUILD=['"][^'"]+['"]/ ,"const ABSENT_ROUTE_BUILD='other-build'");await route.fulfill({response:res,body:code})})
 const broken=await mix.newPage();await broken.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await broken.getByRole('heading',{name:'Update still downloading'}).waitFor();assert.equal(await broken.evaluate(key=>localStorage.getItem(key),saved.key),saved.value);await mix.close()
 console.log('Actual mobile route module, genuine physical garage approach and salvage, offline ownership and mixed route guard passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
