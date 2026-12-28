const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},target=p.getByRole('button',opts);if(!await target.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:45000})}}await target.tap({timeout:45000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in')
 // Fixture isolates the actual physical shutter, no fake audio or AI
 // signals. Toggle it with the same mobile action and capture real nodes.
 await p.evaluate(async()=>{
  const actor=(p,id)=>({p,home:p.slice(),id,hp:2,angle:0,alert:0,wait:999,seen:null,way:[0,0]})
  g.p=[-8,10.05];g.grace=90;g.foes=[actor([-8,18],0),actor([-8,4],1),actor([-8,24],2)];g.free.garageShutter={installed:true,closed:false,placement:'garage-v2'};stream();play()
  audio();await ac.resume();const capture=[],original={source:ac.createBufferSource.bind(ac),filter:ac.createBiquadFilter.bind(ac),gain:ac.createGain.bind(ac)}
  let current=null
  const wrap=(param,arr)=>{const set=param.setValueAtTime.bind(param),ramp=param.exponentialRampToValueAtTime.bind(param);param.setValueAtTime=(v,t)=>{arr.push(v);return set(v,t)};param.exponentialRampToValueAtTime=(v,t)=>{arr.push(v);return ramp(v,t)}}
  ac.createBufferSource=()=>{const n=original.source(),start=n.start.bind(n);current={frequency:[],gain:[],duration:null};capture.push(current);const row=current;n.start=(...args)=>{row.duration=args[2];return start(...args)};return n}
  ac.createBiquadFilter=()=>{const n=original.filter();if(current)wrap(n.frequency,current.frequency);return n}
  ac.createGain=()=>{const n=original.gain();if(current)wrap(n.gain,current.gain);return n}
  window.shutterCapture={capture,original}
 })
 await tap('Shutter');await p.getByText(/metal makes a nearby sound/).waitFor();await tap('Lower shutter')
 const proof=await p.evaluate(()=>({closed:g.free.garageShutter.closed,cues:g.foes.map(f=>f.sound||null),p:g.p.slice(),audio:shutterCapture.capture.filter(r=>r.frequency[0]===2550),state:ac.state,relay:clear(8,11.19)}))
 assert.ok(proof.closed&&proof.relay&&proof.state==='running');assert.ok(proof.cues[0][0]===-8&&Math.abs(proof.cues[0][1]-11.81)<1e-7);assert.equal(proof.cues[1],null);assert.equal(proof.cues[2],null);assert.notDeepEqual(proof.cues[0],proof.p)
 assert.equal(proof.audio.length,1);assert.deepEqual(proof.audio[0].frequency,[2550,570]);assert.equal(proof.audio[0].gain[1],.23);assert.equal(proof.audio[0].duration,.46)
 await p.evaluate(()=>{g.foes[0].wait=0});await tap('Resume');await p.waitForFunction(()=>g.foes[0].checking&&g.foes[0].alert>5.5,{},{timeout:15000})
 assert.deepEqual(await p.evaluate(()=>g.foes[0].seen),proof.cues[0]);await p.screenshot({path:'/tmp/absent-263-metal-hearing.png'})
 // Mute the real output bus for the second guarded operation; same hearing.
 await p.evaluate(()=>{g.p=[-8,10.05];g.foes=[{id:0,p:[-8,18],home:[-8,18],hp:2,angle:0,wait:999,alert:0,seen:null}];g.grace=90;sound=false;play()})
 await tap('Shutter');await tap('Raise shutter');const muted=await p.evaluate(()=>({cue:g.foes[0].sound,audio:shutterCapture.capture.filter(r=>r.frequency[0]===2550).length,closed:g.free.garageShutter.closed}))
 assert.deepEqual(muted.cue,proof.cues[0]);assert.equal(muted.audio,1);assert.equal(muted.closed,false)
 await p.evaluate(()=>{const a=shutterCapture.original;ac.createBufferSource=a.source;ac.createBiquadFilter=a.filter;ac.createGain=a.gain;sound=true;})
 assert.deepEqual(errors,[]);console.log('Actual mobile shutter toggle, original WebAudio envelope, real infected threshold investigation, wall and distance effects, mute independence passed.',{audio:proof.audio,cues:proof.cues,muted})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
