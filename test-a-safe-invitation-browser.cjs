const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},button=p.getByRole('button',opts);if(!await button.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:20000})}}await button.tap({timeout:20000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in')
 for(const [key,site,duration,tradeLabel,offer,confirm,heading] of [['len',8,90,'Help Len home','Offer Len a bed','Invite Len to Red Pine','A second bed'],['dee',7,120,'Trade for a meal','Offer Dee a cot','Invite Dee to Red Pine','A place to stay']]){
  const ready=await p.evaluate(({site})=>{const b=g.free;b.rounds=Array.from({length:9},(_,i)=>(9+i-site)%9);b.deeCot=false;b.store.food=0;b.store.water=1;g.food=5;g.water=5;g.p=districts[site].slice(0,2);g.p=traveler();cx=g.p[0];cz=g.p[1];g.foes=[];g.grace=60;g.cool=0;g.evade=0;stream();g.foes=[];hud();return canTalk()},{site})
  assert.ok(ready);const previous=await p.evaluate(()=>roadsideMeetings().length);await tap('Talk');const met=await p.evaluate(site=>roadsideMeetings().find(q=>q.site===site),site);assert.ok(met&&!met.meeting.dealt);assert.equal(await p.evaluate(()=>roadsideMeetings().length),previous+1);await p.evaluate(()=>{const p=[g.p[0]+1,g.p[1]];g.foes=[{id:0,p,home:p.slice(),angle:0,hp:2,wait:0,alert:0,seen:null}]})
  await tap(tradeLabel);assert.ok(await p.evaluate(site=>roadsideMeetings().find(q=>q.site===site).meeting.dealt,site));const danger=p.getByRole('button',{name:offer+' · Nearby danger',exact:true});assert.equal(await danger.isEnabled(),false);assert.equal(await p.evaluate(key=>!!g.free[key],key),false);await p.screenshot({path:'/tmp/absent-333-'+key+'-danger.png'})
  await tap('Leave');await p.evaluate(()=>{g.foes=[];g.grace=60;hud()});await tap('Talk')
  if(key==='dee'){assert.equal(await p.getByRole('button',{name:'Fit a spare cot at Red Pine',exact:true}).isEnabled(),false);await p.screenshot({path:'/tmp/absent-333-dee-cot.png'});await tap('Leave');await p.evaluate(()=>{g.free.deeCot=true;hud()});await tap('Talk')}
  await tap(offer)
  await p.getByRole('heading',{name:heading,exact:true}).waitFor();await p.getByText('First breakfast',{exact:true}).waitFor()
  const first=await p.evaluate(({key,duration})=>({q:residentInvitationForecast(key,duration,g.free),resident:!!g.free[key]}),{key,duration})
  assert.equal(first.resident,false);assert.equal(first.q.after,first.q.before+1)
  await p.screenshot({path:'/tmp/absent-333-'+key+'-forecast.png'});await tap('Not now');assert.equal(await p.evaluate(key=>!!g.free[key],key),false)
  await tap(offer);await p.evaluate(()=>g.free.store.food=2);await tap(confirm);assert.equal(await p.evaluate(key=>!!g.free[key],key),false);await p.getByText('First breakfast',{exact:true}).waitFor()
  const before=await p.evaluate(()=>({minute:g.free.minutes,store:JSON.stringify(g.free.store)}));await tap(confirm)
  const after=await p.evaluate(({key,site})=>({minute:g.free.minutes,store:JSON.stringify(g.free.store),arrival:g.free[key]?.arrives,visitor:visiting(site)}),{key,site})
  assert.equal(after.arrival,before.minute+duration);assert.equal(after.store,before.store);assert.equal(after.visitor,false)
 }
 await tap('Pack');await p.getByRole('tab',{name:'Field',exact:true}).tap();await tap('Journal');await tap(/^Survivor meetings/);await tap(/^Len · Roadside/);await p.getByText(/Joined the community/).waitFor();await p.screenshot({path:'/tmp/absent-333-fixture-journal.png'});await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.ok(await p.evaluate(()=>g.free.len&&g.free.dee&&roadsideMeetings().length===2&&roadsideMeetings().every(q=>q.meeting.dealt)));assert.deepEqual(errors,[])
 console.log('Fixture-assisted actual mobile Len and Dee completed trades, visible disabled danger and cot reasons, restored choice, original confirmation/arrival guards, journal and offline persistence passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
