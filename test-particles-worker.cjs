const dep=name=>require(require.resolve(name,{paths:[process.env.ABSENT_BROWSER_DEPS||'/tmp/absent-browser']}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict')
const root=path.resolve(process.argv[2]||'.')
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.replace(/^\//,'')||'index.html',f=path.join(root,name)
 if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}
 res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.mp3':'audio/mpeg','.png':'image/png','.webmanifest':'application/manifest+json'})[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)
})
function parity(){
 const a=ABSENTParticleECS,checks=[]
 for(const [cw,ch] of [[390,844],[844,390],[1500,2000]])for(const q of [.65,1])for(const near of [false,true])for(const t of [0,.1,12345.598]){
  const d=a.rain(1,.18,near,cw,ch,q,t),len=near?18:9,span=ch+len*2
  for(let i=0;i<d.count;i++){const id=d.ids[i],y=(i*347.94+t*((near?530:334)+i%9*17))%span-len,x=(i*143.7+y*.18+cw*2+(near?187:0))%cw;if(d.index[id]!==i||d.x[id]!==x||d.y[id]!==y)throw Error('drop parity');checks.push(1)}
 }
 return {checks:checks.length,pool:a.poolSize()}
}
function validateFrames(){
 const result={}
 for(const [name,{motion:m}] of Object.entries(ABSENTWildlife)){
  const bytes=Uint8Array.from(atob(m.framesB64),c=>c.charCodeAt(0)),view=new DataView(bytes.buffer),frames=wildlifeFrames[name]
  if(!frames||frames.length!==m.vertices*3*m.count)throw Error('frames missing')
  for(let i=0;i<frames.length;i++)if(frames[i]!==view.getInt16(i*2,true))throw Error('frame mismatch')
  const pose=wildlifePose(name,.547);if(pose.length!==m.vertices||!pose.flat().every(Number.isFinite))throw Error('invalid pose')
  result[name]=frames.byteLength
 }
 return result
}
;(async()=>{
 let browser;await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 try{
  browser=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const p=await ctx.newPage(),errors=[],workers=[]
  p.on('pageerror',e=>errors.push(e.message));p.on('worker',w=>workers.push(w.url()))
  const url='http://127.0.0.1:'+server.address().port+'/'
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
  await p.evaluate(()=>ensureWildlife());await p.waitForFunction(()=>typeof ABSENTWildlife!=='undefined');
  await p.waitForFunction(()=>ABSENTWildlifeClient.metrics().status==='ready',{},{timeout:60000})
  assert(workers.some(x=>x.endsWith('wildlife-worker-v1.js')))
  console.log('Worker',await p.evaluate(()=>ABSENTWildlifeClient.metrics()),await p.evaluate(validateFrames))
  assert.deepEqual(await p.evaluate(()=>ABSENTWildlifeClient.metrics()),{status:'ready',received:47700})
  console.log('Rain parity',await p.evaluate(parity))
  await p.getByRole('button',{name:'New survival'}).tap({timeout:60000})
  await p.getByRole('button',{name:'Move in'}).tap({timeout:60000})
  await p.waitForFunction(()=>mode==='play',{},{timeout:60000})
  const state=await p.evaluate(()=>({mode,webgl:gl.getParameter(gl.VERSION),err:gl.getError(),pool:ABSENTParticleECS.poolSize()}))
  console.log('Portrait',state);assert.equal(state.err,0)
  await p.setViewportSize({width:844,height:390})
  await p.evaluate(()=>{quality=.65;resize();rainLayer(.75,.2,false);rainLayer(.75,.2,true)})
  console.log('Landscape reduced',await p.evaluate(()=>({quality,err:gl.getError(),pool:ABSENTParticleECS.poolSize()})))
  assert.equal(await p.evaluate(()=>gl.getError()),0)
  await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000})
  await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000})
  await p.evaluate(()=>ensureWildlife());await p.waitForFunction(()=>typeof ABSENTWildlife!=='undefined');
  await p.waitForFunction(()=>ABSENTWildlifeClient.metrics().status==='ready',{},{timeout:60000})
  console.log('Offline',await p.evaluate(()=>ABSENTWildlifeClient.metrics()),await p.evaluate(validateFrames))
  assert.equal(await p.evaluate(()=>gl.getError()),0);assert.deepEqual(errors,[])
  await ctx.close()
  const fallback=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})
  await fallback.addInitScript(()=>{window.Worker=function(){throw Error('worker unavailable')}})
  const q=await fallback.newPage()
  await q.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
  await q.evaluate(()=>ensureWildlife());await q.waitForFunction(()=>typeof ABSENTWildlife!=='undefined');
  await q.waitForFunction(()=>ABSENTWildlifeClient.metrics().status==='failed',{},{timeout:60000})
  await q.evaluate(()=>{wildlifePose('deer',.5);wildlifePose('fish',.5)})
  console.log('Fallback',await q.evaluate(()=>ABSENTWildlifeClient.metrics()),await q.evaluate(validateFrames))
  assert.equal(await q.evaluate(()=>gl.getError()),0)
  console.log('Actual WebGL, local worker, offline reload, exact rain positions and synchronous fallback passed')
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
