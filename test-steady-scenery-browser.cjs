const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=n=>p.getByRole('button',{name:n,exact:typeof n==='string'}).tap({timeout:20000})
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in')
 await p.evaluate(()=>{g.foes=[];g.grace=90;g.p=[-8,7];cx=-8;cz=7;stream();play()})
 await p.waitForFunction(()=>typeof ABSENTThirdWorks==='object'&&typeof ABSENTFourthWorkshop==='object',{},{timeout:25000})
 const proof=await p.evaluate(()=>{
  const oldV=v,oldCursor=cursor,fixtures=[]
  const defs=[['works','metal_tool_chest',-6.01,9.02,.24,.86,1.44,1.1,Math.PI/2,thirdFitted,thirdFitCache,ABSENTThirdWorks],['workshop','drill_press_01',-7.30,5.93,1.22,.29,.24,.57,0,fourthFitted,fourthFitCache,ABSENTFourthWorkshop]]
  const legacy=(pts,faces)=>{for(const [i,j,k,col] of faces)tri(pts[i],pts[j],pts[k],col,.9)}
  let vertices=0
  try{
   cursor=-1
   for(const [group,name,x,z,y,w,d,h,angle,fit,cache,lib] of defs){v=[];if(!fit(group,name,x,z,y,w,d,h,angle))throw Error('Missing prop');const packed=v.slice(),pts=cache.get([name,x,z,y,w,d,h,angle].join(':')),faces=lib[name].f;v=[];legacy(pts,faces);if(v.length!==packed.length||!v.every((n,i)=>n===packed[i]))throw Error('Changed vertex data');vertices+=v.length/6;fixtures.push([pts,faces]);if(!fittedFaceCache.get(pts)?.chunks.length)throw Error('No cache')}
   const run=fn=>{const start=performance.now();for(let i=0;i<120;i++){v=[];for(const [pts,faces] of fixtures)fn(pts,faces)}return performance.now()-start};run(legacy);run(emitFittedFaces);const baseline=[],cached=[];for(let i=0;i<5;i++){if(i%2){cached.push(run(emitFittedFaces));baseline.push(run(legacy))}else{baseline.push(run(legacy));cached.push(run(emitFittedFaces))}}
   return {vertices,baseline,cached,contextLost:gl.isContextLost()}
  }finally{v=oldV;cursor=oldCursor}
 });assert.ok(proof.vertices>0);assert.equal(proof.contextLost,false)
 await p.waitForTimeout(600);await p.screenshot({path:'/tmp/absent-279-garage.png'});assert.equal(await p.evaluate(()=>gl.isContextLost()),false);assert.deepEqual(errors,[])
 console.log('Actual mobile WebGL real lazy scenery asset rendering and exact emission compatibility; local browser CPU replay only.',JSON.stringify(proof))
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
