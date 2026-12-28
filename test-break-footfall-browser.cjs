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
 // Actual WebAudio source/filters from the original AI transition.
 const proof=await p.evaluate(async()=>{
  pack();g.foes=[];g.grace=90;g.p=[20,20];g.quiet=false;g.run=false;g.noise=0;walking=false;const b=g.free
  let wet=-1,dry=-1;for(let t=0;t<10080;t+=5){const m=groundMoisture(t);if(m>.65&&rainMaskAt(t)===0&&wet<0)wet=t;if(m<.2&&rainMaskAt(t)===0&&dry<0)dry=t}
  audio();await ac.resume();const events=[],mkSource=ac.createBufferSource.bind(ac),mkFilter=ac.createBiquadFilter.bind(ac),mkGain=ac.createGain.bind(ac),oldFx=fx,kind=[]
  let current=null
  const wrap=(param,arr)=>{const set=param.setValueAtTime.bind(param),ramp=param.exponentialRampToValueAtTime.bind(param);param.setValueAtTime=(v,t)=>{arr.push(v);return set(v,t)};param.exponentialRampToValueAtTime=(v,t)=>{arr.push(v);return ramp(v,t)}}
  ac.createBufferSource=()=>{const n=mkSource(),start=n.start.bind(n);current={frequency:[],gain:[],duration:null};events.push(current);const row=current;n.start=(...args)=>{row.duration=args[2];return start(...args)};return n}
  ac.createBiquadFilter=()=>{const n=mkFilter();wrap(n.frequency,current.frequency);return n}
  ac.createGain=()=>{const n=mkGain();wrap(n.gain,current.gain);return n}
  fx=(k,f)=>{kind.push(k);if(k==='lunge')oldFx(k,f)}
  function capture(t){g.p=[20,20];b.minutes=t;const f={id:0,hp:2,p:[20,21],home:[20,21],angle:0,alert:5,wind:.03,charge:0,wait:0,react:0,seen:[20,20],motion:0},before=events.length;const profile=infectedLungeProfile(f.p,t);infected(f,.015);const early=events.length===before;infected(f,.02);const start=f.charge,actual=events.at(-1),track=[...audible].at(-1);infected(f,.02);return {profile,actual,early,start,after:f.charge,exactlyOne:events.length===before+1,spatial:track.actor===f&&!!track.tone&&!!track.volume,noise:g.noise}}
  const cases=[capture(dry),capture(wet)]
  const count=events.length;sound=false;oldFx('lunge',{id:0,p:[20,21]});const muted=events.length===count;sound=true
  const profiles=[infectedLungeProfile([0,20],wet),infectedLungeProfile([-8,-7.1],wet),infectedLungeProfile(countyDebrisPoint(3),wet)]
  fx=oldFx;ac.createBufferSource=mkSource;ac.createBiquadFilter=mkFilter;ac.createGain=mkGain
  return {cases,profiles,muted,state:ac.state}
 })
 assert.equal(proof.state,'running');assert.ok(proof.muted&&proof.cases.every(q=>q.early&&q.exactlyOne&&q.spatial&&q.start===.19&&Math.abs(q.after-.17)<1e-8&&q.noise===0&&q.actual.frequency[0]===q.profile.cutoff&&q.actual.frequency[1]===q.profile.tail&&q.actual.gain[1]===q.profile.gain&&q.actual.duration===q.profile.duration),JSON.stringify(proof));assert.ok(proof.cases[0].profile.cutoff<proof.profiles[0].cutoff&&proof.cases[1].profile.cutoff>proof.profiles[0].cutoff);assert.deepEqual(proof.profiles.map(x=>x.surface),['Road / path','Covered floor','Glass debris'])
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.equal(await p.evaluate(()=>typeof infectedLungeProfile),'function');assert.deepEqual(errors,[])
 console.log('Actual mobile WebAudio infected lunge transition, distinct surface envelopes, spatial channels, mute, unchanged AI timing/noise and offline source passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
