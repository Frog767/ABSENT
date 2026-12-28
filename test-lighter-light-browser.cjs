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
 await p.evaluate(()=>{g.foes=[];g.grace=90;g.p=[1,20];cx=g.p[0];cz=g.p[1];stream();g.free.minutes=720;third=true;manualView='third';boom=2.8;quality=1;g.quiet=false;play()});await p.waitForTimeout(300);await p.screenshot({path:'/tmp/absent-422-field-light.png'});await tap('Pack')
 const proof=await p.evaluate(()=>{
  const opt=actorLightShades,source=opt.toString(),old=source.replace('Math.sqrt(nx0*nx0+ny0*ny0+nz0*nz0)','Math.hypot(nx0,ny0,nz0)');if(old===source)throw Error('Missing old reference')
  const ref=new Function('return ('+old+')')(),oldV=v;let args
  actorLightShades=(...a)=>{args=a;return opt(...a)}
  v=[];person(g.p,paint[g.coat],false,false,0,true);const streamOpt=v.slice();actorLightShades=ref;v=[];person(g.p,paint[g.coat],false,false,0,true);const streamRef=v.slice();actorLightShades=opt;v=oldV
  if(!args||!args[0].lightNormals||!args[4])throw Error('Actual full-detail outdoor lighting missing')
  const exact=streamOpt.length===streamRef.length&&streamOpt.every((n,i)=>Math.abs(n-streamRef[i])<=1e-7),positions=streamOpt.every((n,i)=>i%6>=3||n===streamRef[i])
  function replay(fn,n){let sum=0;const start=performance.now();for(let i=0;i<n;i++){const shade=fn(...args);sum+=shade[i%shade.length]}return {ms:performance.now()-start,sum}}
  replay(ref,25);replay(opt,25);const a=[],b=[];for(let i=0;i<6;i++){if(i%2){b.push(replay(opt,120));a.push(replay(ref,120))}else{a.push(replay(ref,120));b.push(replay(opt,120))}}
  return {exact,positions,vertices:streamOpt.length/6,reference:a,optimized:b,finite:streamOpt.every(Number.isFinite)}
 })
 const median=xs=>{const a=xs.map(x=>x.ms).sort((a,b)=>a-b);return (a[2]+a[3])/2}
 const speed={reference:median(proof.reference),optimized:median(proof.optimized)};assert.ok(proof.exact&&proof.positions&&proof.finite&&proof.vertices>1000&&proof.reference.every((r,i)=>Math.abs(r.sum-proof.optimized[i].sum)<1e-6),JSON.stringify(proof));assert.ok(speed.optimized<speed.reference,JSON.stringify({speed,proof}))
 await tap('Resume');await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>gl.isContextLost()),false);assert.deepEqual(errors,[])
 console.log('Actual mobile browser posed colour/position parity and alternating native shading CPU replay medians (not phone FPS) passed.',JSON.stringify({speed,proof}))
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
