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
 // An actual native stride crosses the original footstep boundary.
 // The door review hears it even muted but never infers stationary actors.
 const proof=await p.evaluate(()=>{
  g.p=[-8,-6.2];cx=g.p[0];cz=g.p[1];stream();g.grace=90;g.hunger=g.thirst=10;g.free.minutes=900;g.free.security={condition:1,door:{closed:true,wear:0}};sound=false;entranceSoundMemory=null
  const f=g.foes.find(q=>q.hp)||{id:0,hp:2,home:[-8,-3.4],angle:0,alert:0,motion:0,paceBlend:0}
  f.p=[-8,-3.4];f.home=f.p.slice();f.motion=Math.PI-.05;f.paceBlend=0;f.alert=0;g.foes=[f]
  const silent=entranceSoundCue();infectedStride(f,-8,-3.5,.1);const cue=entranceSoundCue(),before=JSON.stringify(g);redPineDoorMenu()
  return {silent,cue,before,after:JSON.stringify(g),closed:redPineDoorState().closed}
 })
 assert.equal(proof.silent,'');assert.ok(proof.cue.includes('footsteps')&&proof.closed);assert.equal(proof.before,proof.after)
 await p.getByText(/Recent exterior footsteps were audible/).waitFor();await p.getByText(/Quiet does not establish safety/).waitFor();await p.getByRole('button',{name:'Open diner door',exact:true}).waitFor();await p.screenshot({path:'/tmp/absent-430-entrance-listen.png'})
 // Same actual menu, expired event: nearby stationary actor is not intel.
 await p.evaluate(()=>{clock+=7;redPineDoorMenu()});await p.getByText(/No recent exterior sound recorded/).waitFor();await p.getByText(/Quiet does not establish safety/).waitFor();await tap('Open diner door');assert.equal(await p.evaluate(()=>redPineDoorState().closed),false);assert.deepEqual(errors,[])
 console.log('Actual mobile entrance review captures original muted stride sound, no state change or safety guarantee, expires and original door opens normally.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
