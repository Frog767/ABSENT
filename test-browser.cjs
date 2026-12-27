// Optional dev-only dependencies, installed outside the game.
// Set ABSENT_BROWSER_DEPS to the directory containing node_modules.
const path=require('path');
const dep=name=>require(require.resolve(name,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}));
const chromium=dep('@sparticuz/chromium').default;
const {chromium:pw}=dep('playwright-core');
const http=require('http'),fs=require('fs'),assert=require('assert');
const root=path.resolve(process.argv[2]||__dirname);
const mime={'.html':'text/html','.js':'application/javascript','.png':'image/png','.svg':'image/svg+xml','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const f=path.join(root,pathname.replace(/^\/ABSENT\//,'')||'index.html');
 if(!f.startsWith(root+'/')||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res);
});
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 let b;
 try{
  b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args.filter(s=>!['--disable-web-security','--allow-running-insecure-content'].includes(s)),headless:true,timeout:30000});
  const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'allow'});
  const p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error('pageerror',e.message)});
  const url='http://127.0.0.1:'+server.address().port+'/ABSENT/';
  const button=label=>p.getByRole('button',{name:label});
  const tap=async(label)=>{
    const target=button(label);
    if(!await target.count()){
      const hidden=p.getByRole('button',{name:label,includeHidden:true});
      if(await hidden.count()){
        const index=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);
        if(index!=null)await p.locator('[data-tab="'+index+'"]').tap({timeout:15000});
      }
    }
    await target.tap({timeout:15000});
  };
  const state=()=>p.evaluate(()=>({mode,position:g?.p?.slice(),quiet:g?.quiet,stick:{id:stick.id,x:stick.x,y:stick.y},third,food:g?.food,breakfast:g?.free?.rations?.enabled,stamina:g?.stam}));
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
  await button('New survival').waitFor();
  await p.waitForFunction(()=>document.querySelector('#offline')?.innerText==='Ready offline',{},{timeout:45000});
  console.log('engine',await p.evaluate(()=>({ua:navigator.userAgent,renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),touch:navigator.maxTouchPoints,canvas:[W.width,W.height]})));
  await tap('New survival');await tap('Move in');await p.waitForFunction(()=>mode==='play');
  assert.equal((await state()).third,false);
  if(process.env.ABSENT_SCREENSHOTS)await p.screenshot({path:path.join(process.env.ABSENT_SCREENSHOTS,'absent-portrait.png'),timeout:30000});
  // Start at the diner. Change a persistent setting through real touch controls.
  await tap(/Diner/);await tap(/Shared table/);await tap('Start shared breakfast');
  assert.equal((await state()).breakfast,true);
  await tap('Back to diner');await tap('Step away');
  const client=await ctx.newCDPSession(p),s=await p.locator('#stick').boundingBox(),c={x:s.x+s.width/2,y:s.y+s.height/2,id:1};
  const before=await state();
  const send=(type,touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
  await send('touchStart',[c]);await send('touchMove',[{...c,x:c.x+s.width*.35}]);
  await p.waitForTimeout(700);
  const step=await state();
  assert(Math.hypot(step.position[0]-before.position[0],step.position[1]-before.position[1])>.05,'joystick did not move');
  const stance=await p.locator('#stance').boundingBox(),q={x:stance.x+stance.width/2,y:stance.y+stance.height/2,id:2};
  await send('touchStart',[{...c,x:c.x+s.width*.35},q]);
  await p.waitForTimeout(200);
  const both=await state();assert.notEqual(both.quiet,before.quiet,'simultaneous stance failed');assert.notEqual(both.stick.id,null,'second control released joystick');
  await send('touchEnd',[{...c,x:c.x+s.width*.35}]);await send('touchEnd',[]);
  await p.waitForTimeout(200);
  assert.equal((await state()).stick.id,null);
  await tap('Pack');assert.equal((await state()).mode,'pack');await tap('Resume');assert.equal((await state()).mode,'play');
  await p.setViewportSize({width:844,height:390});await p.waitForTimeout(300);
  assert.equal((await state()).stick.id,null);
  const bounds=await p.evaluate(()=>[...document.querySelectorAll('.pause button,.bar button:not([hidden])')].map(el=>{let r=el.getBoundingClientRect();return [el.textContent,r.left,r.top,r.right,r.bottom]}));
  console.log('landscape controls',bounds);
  assert(bounds.every(r=>r[1]>=0&&r[2]>=0&&r[3]<=844&&r[4]<=390),'landscape HUD clipping');
  await tap('View');assert.equal((await state()).third,true);
  if(process.env.ABSENT_SCREENSHOTS)await p.screenshot({path:path.join(process.env.ABSENT_SCREENSHOTS,'absent-landscape.png'),timeout:30000});
  await tap('Pack');await tap('Save and exit');await p.waitForFunction(()=>mode==='menu');
  await p.reload({waitUntil:'domcontentloaded'});await tap(/Continue survival/);
  assert.equal((await state()).breakfast,true);
  await tap('Pack');await tap('Save and exit');
  await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:20000});
  await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:30000});await tap(/Continue survival/);
  assert.equal((await state()).breakfast,true);
  console.log('Offline survival reload passed');
  // This second phase is an isolated fixture, not a user save: test the
  // recruited model against the real renderer at the diner.
  await p.evaluate(()=>{g.p=[-8,-7.1];g.free.len={work:true,day:dayNumber(),food:true,water:true,done:'Planted cress'};g.free.bed={crop:'cress',stage:0};g.free.minutes=500;save();play()});
  await p.waitForFunction(()=>lenAtHome()!==null);
  assert.equal(await p.evaluate(()=>visiting(8)),false);
  await p.waitForTimeout(300);
  if(process.env.ABSENT_SCREENSHOTS)await p.screenshot({path:path.join(process.env.ABSENT_SCREENSHOTS,'absent-resident.png'),timeout:30000});
  console.log('Resident render passed');
  // Isolated safehouse fixture: operate real touch menu and verify saved
  // barrier state, elapsed time and material expenditure in the browser.
  await p.evaluate(()=>{const h=firHomes[1];g.p=[-24,h.z+2.3*h.dir];g.foes.forEach(f=>f.hp=0);g.scrap=3;const s=firState(h);s.windowBoard=true;s.windowWear=2;save();play()});
  await tap(/Window/);await tap(/Reinforce boards/);
  assert.equal(await p.evaluate(()=>firState(firHomes[1]).windowBrace),true);
  assert.equal(await p.evaluate(()=>barrierRemaining(firState(firHomes[1]),'window')),7);
  await tap(/Window/);await tap(/Repair boards/);
  assert.equal(await p.evaluate(()=>barrierRemaining(firState(firHomes[1]),'window')),9);
  assert.equal(await p.evaluate(()=>g.scrap),1);
  await p.evaluate(()=>{const h=firHomes[1],state=firState(h);g.p=[-20,h.z+2.3*h.dir];state.door=false;state.locked=false;state.doorBroken=false;state.doorBoard=false;g.foes.forEach(f=>f.hp=0);play()});
  await tap(/Door/);await tap('Open door');
  assert.equal(await p.evaluate(()=>firState(firHomes[1]).door),true);
  assert.equal(await p.evaluate(()=>uiClips.get('door-creak')?.src.endsWith('/vendor/door-creak.mp3')),true);
  await tap(/Door/);await tap('Close door');
  assert.equal(await p.evaluate(()=>firState(firHomes[1]).door),false);

  if(process.env.ABSENT_SCREENSHOTS)await p.screenshot({path:path.join(process.env.ABSENT_SCREENSHOTS,'absent-barrier.png'),timeout:30000});
  await p.evaluate(()=>{g.p=[-8,-7.1];g.water=2;g.foes.forEach(f=>f.hp=0);play()});
  const rainMinute=await p.evaluate(()=>{const prior=g.free.minutes;let t=0;while(t<1440&&rainfall(t)<.65)t+=5;if(t>=1440)return null;g.free.minutes=t;play();updateRainAudio();return prior});
  if(rainMinute!==null){await p.waitForFunction(()=>porchRain?.src.endsWith('/vendor/rain-porch-loop.mp3'));await p.evaluate(prior=>{g.free.minutes=prior;silence()},rainMinute)}
  const beforeCraft=await p.evaluate(()=>({kits:g.kits,water:g.water}));
  await tap(/Diner/);await tap('Search pantry');await tap(/Take clean cloth/);
  await tap('Back to diner');await tap('Workbench');await tap(/Craft field dressing/);
  assert.equal(await p.evaluate(()=>g.kits),beforeCraft.kits+1);
  assert.equal(await p.evaluate(()=>g.water),beforeCraft.water-1);assert.equal(await p.evaluate(()=>skillCount('workbench')),1);
  if(process.env.ABSENT_SCREENSHOTS)await p.screenshot({path:path.join(process.env.ABSENT_SCREENSHOTS,'absent-workbench.png'),timeout:30000});
  console.log('Craft fixture passed');
  // Real menu drop uses the physics sampler, but persistent stock
  // remains at the original safe position.
  await tap('Back');await tap('Open pack');
  await tap('Detailed inventory');await tap('Search equipment');await p.locator('#gearSearch').fill('canvs pack');await tap('Search equipment');
  await button(/Canvas pack/).waitFor();await tap(/Canvas pack/);await tap('Back');
  await p.locator('#gearSearch').fill('qzxnosuchthing');await tap('Search equipment');await p.getByText('No matching equipment.').waitFor();
  await tap('Back to pack');await tap(/Ground · Drop/);await tap(/Drop tinned meal/);
  assert.equal(await p.evaluate(()=>bundleDrops.size),1);
  await tap('Resume');await p.waitForTimeout(800);
  assert.equal(await p.evaluate(()=>Object.values(g.free.kit.piles).some(p=>p.stock.food===1)),true);
  console.log('Inventory search and bundle fixture passed');
  // Optional Red Pine base watch: real touch actions, asynchronous rules and branching Ink.
  await p.evaluate(()=>{g.p=[-8,-7.1];g.scrap=3;g.foes.forEach(f=>f.hp=0);play()});
  await tap(/Diner/);await tap(/Perimeter · Unbuilt/);await tap(/Build watch post/);
  assert.equal(await p.evaluate(()=>g.free.security.condition),3);
  await tap('Inspect perimeter');await p.getByRole('heading',{name:'Watch report'}).waitFor();
  await p.getByText(/No fed resident is assigned/).waitFor();
  await tap('Back');await tap('Discuss watch duty');await tap('Take the watch.');
  await p.getByRole('heading',{name:'Assignment agreed'}).waitFor();
  assert.equal(await p.evaluate(()=>g.free.len.guard),true);
  await tap('Back to community');await tap('Back to diner');await tap('Community noticeboard');
  await p.getByText(/Moon illumination tonight/).waitFor();
  await tap('Back to diner');await tap('Step away');
  console.log('Night Watch project, rule inspection, branching assignment and bulletin passed');
  await p.waitForFunction(()=>particleReady());
  // Isolated fishing and cooking fixture, using actual touch menus and world renderer.
  await p.evaluate(()=>{g.p=districts[8].slice(0,2);stream();g.p=crate(here());g.foes=[];g.scrap=2;g.water=2;g.found[here().key]=true;trailCache(here())});
  await tap(/Fishing pool/);await p.waitForFunction(()=>typeof ABSENTWildlife!=='undefined');await tap(/Prepare fishing tackle/);await tap('Fish · 25 min');
  assert.equal(await p.evaluate(()=>kitIds('pack').filter(id=>g.free.kit.items[id].type==='fishRaw').length),1);
  assert.equal(await p.evaluate(()=>fishingLeft()),1);
  await p.evaluate(()=>{g.p=[-8,-7.1];stream();g.foes=[];play()});
  await tap(/Diner/);await tap(/Kitchen garden/);await tap('Prepare fish');await tap(/Cook fish ·/);
  assert.equal(await p.evaluate(()=>kitIds('pack').filter(id=>g.free.kit.items[id].type==='fishCooked').length),1);
  assert.equal(await p.evaluate(()=>g.water),1);
  await tap('Back to kitchen');await tap('Back to diner');await tap('Step away');
  assert.deepEqual(await p.evaluate(()=>[skillCount('workbench'),skillCount('fishing'),skillCount('cooking')]),[1,1,1]);
  await tap('Pack');await tap('Field skills');await p.getByText('Learn by doing',{exact:true}).waitFor();await tap('Back to pack');await tap('Resume');
  console.log('Living County fishing, local particle atlas, cooking and native practice menu passed');
  // Real cellar transition and isolated saved patrols, not a chapter cutscene.
  await p.evaluate(()=>{const h=firHomes[1];g.p=[-22,h.z];g.foes.forEach(f=>f.hp=0);houseMenu(h)});
  await tap('Inspect cellar hatch');assert.equal(await p.evaluate(()=>!!g.free.cellarSession),true);
  await p.waitForFunction(()=>cells.size===1&&mode==='play');assert.equal(await p.evaluate(()=>clear(-2423,2432)),false);
  await p.evaluate(()=>{g.p=[-2432-.5,2432-1.8];play()});await tap(/Cellar/);await tap('Search cellar crate');
  assert.equal(await p.evaluate(()=>g.free.cellarFound),true);
  assert.equal(await button('Search cellar crate').isDisabled(),true);
  await p.evaluate(()=>{g.p=[cellarOrigin[0]+2.5,cellarOrigin[1]-.3];play()});await tap(/Cellar/);await tap('Enter maintenance annex');
  await p.waitForFunction(()=>mode==='play'&&cells.size===1&&!!g.free.cellarSession?.annex);
  await p.waitForFunction(()=>annexDraft?.loop&&!annexDraft.paused&&annexDraft.readyState>=2);
  await p.evaluate(()=>silence());assert(await p.evaluate(()=>annexDraft.paused));

  await tap(/Annex/);assert.equal(await button('Search salvage cache').count(),0);
  const annexBefore=await p.evaluate(()=>{const c=ABSENTAnnex.scatter[0];g.p=ABSENTAnnexUtil.world(annexOrigin,c.x,c.y);annexStep();play();return g.scrap});
  await tap(/Annex/);await tap('Guide to salvage');await p.locator('svg[aria-label="Explored annex map"] path').waitFor();await tap('Search salvage cache');
  assert.equal(await p.evaluate(()=>g.scrap),annexBefore+2);assert.equal(await button('Cache searched').isDisabled(),true);
  await p.evaluate(()=>{save();menu()});await tap(/Continue survival/);assert.equal(await p.evaluate(()=>!!g.free.annexFound['annex-cache-1']),true);
  await p.evaluate(()=>{g.p=ABSENTAnnexUtil.world(annexOrigin,ABSENTAnnex.entry.x,ABSENTAnnex.entry.y);annexStep();play()});await tap(/Annex/);await tap('Return to cellar');
  assert.deepEqual(await p.evaluate(()=>g.p),[-2429.5,2431.7]);assert.equal(await p.evaluate(()=>g.free.cellarSession.annex),undefined);
  console.log('The Annex real WebGL transition, FOV, guide, finite stock and reload passed');
  await p.evaluate(()=>{g.p=[-2432,2432+2.3];save();menu()});await tap(/Continue survival/);
  await tap('Map');await tap('Climb upstairs');assert.equal(await p.evaluate(()=>g.free.cellarSession),undefined);
  await tap('Pack');await tap('Field nutrition and weather');await p.getByText(/Seasonal estimate/).waitFor();
  await tap('Back to pack');await tap('Resume');
  console.log('Below the Surface actual cellar, finite loot, save/reload and nutrition report passed');
  await p.evaluate(()=>county());await tap('Map layer · Routes');
  await p.getByText(/relative low ground/).waitFor();
  await tap('Map layer · Terrain');await p.getByText(/750 m district reach/).waitFor();
  assert.equal(await p.evaluate(()=>g.free.mapLayer),'reach');await tap('Back');
  assert.equal(await p.evaluate(()=>gl.getUniform(prog,loc('atmosphereQuality'))),1);
  await tap('Pack');await tap('Controls & settings');await tap('Graphics · full');await tap('Back');await tap('Resume');
  await p.waitForFunction(()=>gl.getUniform(prog,loc('atmosphereQuality'))===0);
  await tap('Pack');await tap('Controls & settings');await tap('Graphics · reduced');await tap('Back');await tap('Resume');
  await p.waitForFunction(()=>gl.getUniform(prog,loc('atmosphereQuality'))===1);
  console.log('Clear Air actual map overlay and full/reduced graphics passed');
  await tap('Pack');await tap('Controls & settings');await tap('FXAA edges · Off');await tap('Back');await tap('Resume');
  await p.waitForFunction(()=>fxaaActive&&fxaaFrames>0&&gl.getError()===0);
  await tap('Pack');await tap('Controls & settings');await tap('Graphics · full');await tap('Back');await tap('Resume');
  await p.waitForFunction(()=>!fxaaActive&&quality<1);
  await tap('Pack');await tap('Controls & settings');await tap('Graphics · reduced');await tap(/FXAA edges · On/);await tap('Back');await tap('Resume');
  await p.waitForFunction(()=>!fxaaRequested&&!fxaaActive&&quality===1);
  console.log('Optional FXAA native/reduced fallback passed');

  // Actual optional sorter script is fetched from the already-cached local asset.
  await p.evaluate(()=>{const k=g.free.kit;k.items.organiseKnife={type:'blade',place:'pack',left:9};k.items.organiseBoots={type:'boots',place:'pack',left:2};play()});
  const ownership=await p.evaluate(()=>JSON.stringify(g.free.kit.items));
  await tap('Pack');await tap('Detailed inventory');await tap('Organise pack');
  await p.waitForFunction(()=>!!packSorter);
  const rows=p.locator('.packSortRow'),first=await rows.nth(0).getAttribute('data-id'),second=await rows.nth(1).getAttribute('data-id');
  const grip=rows.nth(0).locator('.sortGrip');await grip.scrollIntoViewIfNeeded();const gripBox=await grip.boundingBox(),secondBox=await rows.nth(1).boundingBox();
  const clientSort=await ctx.newCDPSession(p),sx=gripBox.x+gripBox.width/2,sy=gripBox.y+gripBox.height/2,ty=secondBox.y+secondBox.height*.85;
  await clientSort.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:sx,y:sy,id:40}]});await p.waitForTimeout(110);
  for(let step=1;step<=7;step++){await clientSort.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:sx,y:sy+(ty-sy)*step/7,id:40}]});await p.waitForTimeout(40)}
  await clientSort.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await p.waitForFunction(expected=>g.free.kit.order?.[0]===expected,second,{timeout:10000});
  assert.equal(await p.evaluate(()=>JSON.stringify(g.free.kit.items)),ownership);
  await p.locator('.packSortRow').nth(1).locator('[data-move="-1"]').tap();
  await p.waitForFunction(expected=>g.free.kit.order?.[0]===expected,first);
  await tap('Back to inventory');await tap('Back to pack');await tap('Resume');
  console.log('Steady Hands: actual CDP touch drag, accessible arrows, unchanged inventory passed');





  // Real offline story dialogue path, including Howler and stop-on-skip.
  await p.evaluate(()=>menu());await tap('New story');await tap('Start the morning');await tap('Pick up');
  await p.waitForFunction(()=>voiceHowl?.playing()===true,{},{timeout:20000});
  await tap('Head to the diner');assert.equal(await p.evaluate(()=>voiceHowl),null);
  console.log('Offline dialogue passed');
  // Recovery test runs only in this throwaway browser context; delete a
  // fixture slot, never user storage. Active saves must not be replaceable.
  await p.evaluate(async()=>{save();await backupQueue;menu()});
  // Verify actual IndexedDB is compressed, then emulate a 0.29 text record and migrate it.
  const compressed=await p.evaluate(async()=>{
   const db=await new Promise((ok,fail)=>{const r=indexedDB.open('absent-blackwater-backups',1);r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
   const read=key=>new Promise((ok,fail)=>{const r=db.transaction('saves').objectStore('saves').get(key);r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
   const actual=await read(wildSlot),plain=await ABSENTLib.backupRead(wildSlot);
   const text=plain.current;
   const tx=db.transaction('saves','readwrite');tx.objectStore('saves').put({current:text,previous:plain.previous},wildSlot);await new Promise((ok,fail)=>{tx.oncomplete=ok;tx.onerror=()=>fail(tx.error)});
   await ABSENTLib.backupWrite(wildSlot,text,plain.previous);
   const migrated=await read(wildSlot);db.close();
   return actual.current instanceof Uint8Array&&migrated.current instanceof Uint8Array&&ABSENTLib.unpackBackup(migrated.current)===text&&actual.current.length<text.length;
  });
  assert(compressed,'backup compression or legacy migration failed');console.log('Compressed IndexedDB and legacy migration passed');
  await tap('Save backups');await p.getByText(/Survival · Active save intact/).waitFor();
  assert.equal(await button(/Restore survival backup/).count(),0);
  const priorStory=await p.evaluate(()=>localStorage.getItem(slot));
  await p.evaluate(()=>{localStorage.removeItem(wildSlot);menu()});
  await tap('Save backups');await button('Restore survival backup').waitFor();await tap('Restore survival backup');await tap('Restore');
  await button(/Continue survival/).waitFor();
  assert.equal(await p.evaluate(()=>localStorage.getItem(slot)),priorStory);
  await tap(/Continue survival/);
  assert.equal((await state()).breakfast,true);
  assert.equal(errors.length,0,errors.join('; '));
  console.log('PASS actual WebGL, mobile touch, simultaneous stance, pack, orientation, view, save/reload and offline Continue',await state());
 }finally{if(b)await b.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
