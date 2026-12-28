const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},target=p.getByRole('button',opts);if(!await target.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:20000})}}await target.tap({timeout:20000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in')
 const proof=await p.evaluate(()=>{
  const b=g.free;g.foes=[];g.grace=90
  const samples=[];for(let x=-8;x<=8;x++)for(let z=-8;z<=8;z++){const key=x+','+z,ids=countyPatrolPopulation(key);samples.push([key,ids])}
  const [key,ids]=samples.find(q=>q[1].length===2),center=key.split(',').map(n=>Number(n)*128)
  g.p=center;cx=center[0];cz=center[1];stream();persistentSpawn();const actual=g.foes.map(f=>f.id)
  if(JSON.stringify(actual)!==JSON.stringify(ids))throw Error('Actual rural population mismatch')
  // Controlled dead-state fixture isolates the saved patrol roster from combat.
  const dead=actual[0];g.foes[0].hp=0;rememberPatrol()
  const [other,otherIds]=samples.find(q=>q[1].length===3),second=other.split(',').map(n=>Number(n)*128)
  g.p=second;cx=second[0];cz=second[1];stream();persistentSpawn();if(g.foes.length!==3)throw Error('Second rural population')
  g.p=center;cx=center[0];cz=center[1];stream();persistentSpawn();const returned=g.foes.map(f=>[f.id,f.hp]);play()
  return {key,ids,actual,dead,returned,other,otherIds}
 });assert.deepEqual(proof.actual,proof.ids);assert.equal(proof.returned.length,2);assert.equal(proof.returned.find(q=>q[0]===proof.dead)[1],0)
 await p.waitForTimeout(600);await p.screenshot({path:'/tmp/absent-288-quiet-country.png'});assert.equal(await p.evaluate(()=>gl.isContextLost()),false)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 const resumed=await p.evaluate(()=>({key:g.free.patrolKey,roster:g.free.patrols[g.free.patrolKey].population,foes:g.foes.map(f=>[f.id,f.hp])}));assert.equal(resumed.key,proof.key);assert.deepEqual(resumed.roster,proof.ids);assert.deepEqual(resumed.foes,proof.returned);assert.deepEqual(errors,[])
 console.log('Actual mobile new rural 2/3 rosters, real sector transitions, controlled corpse state, identical revisit and offline stored population passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
