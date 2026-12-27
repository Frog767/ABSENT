const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),crypto=require('crypto'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.png':'image/png','.mp3':'audio/mpeg','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{const report=JSON.parse(fs.readFileSync(path.join(root,'tools/material-atlas/report.json')))
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'vendor/poly-surfaces-v1.png'))).digest('hex'),report.atlasSHA256);assert.equal(new Set(report.textures.map(t=>t.pixelHash)).size,20);assert(report.textures.every((t,i)=>t.cell[0]===(i%4)*48&&t.cell[1]===Math.floor(i/4)*48))
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'})
 await ctx.addInitScript(()=>{window.atlasCounts=Array(25).fill(0);const proto=WebGLRenderingContext.prototype,old=proto.bufferData;proto.bufferData=function(target,src,usage){if(target===this.ARRAY_BUFFER&&src instanceof Float32Array&&src.length%6===0){for(let i=3;i<src.length;i+=6){const m=Math.floor(src[i]/4);if(m>=5&&m<=24)window.atlasCounts[m]++}}return old.apply(this,arguments)}})
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=n=>p.getByRole('button',{name:n}).tap({timeout:20000})
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await p.waitForFunction(()=>polyAtlasReady,{},{timeout:30000});await tap('New survival');await tap('Move in')
 const visit=async(x,z)=>{await p.evaluate(([x,z])=>{g.foes=[];g.p=[x,z];cx=x;cz=z;stream();play()},[x,z]);await p.waitForTimeout(250)}
 // The central static scene, pantry cloth and dirt tray use their real tags.
 await p.evaluate(()=>{g.free.bed={crop:'lettuce',stage:1};g.p=[-8,-8];play()})
 await p.waitForTimeout(350)
 if(process.env.ABSENT_SCREENSHOTS)await p.screenshot({path:path.join(process.env.ABSENT_SCREENSHOTS,'weathered-county-diner.png')})
 await visit(-22,await p.evaluate(()=>firHomes[0].z))
 await p.evaluate(()=>{const h=firHomes[0],s=firState(h);s.doorBoard=true;g.p=[-22,h.z];play()});await p.waitForTimeout(300)
 await visit(-512,256);await visit(1536,768);await visit(0,64)
 if(process.env.ABSENT_SCREENSHOTS)await p.screenshot({path:path.join(process.env.ABSENT_SCREENSHOTS,'weathered-county-road.png')})
 await p.evaluate(()=>{g.foes=[];const h=firHomes[1];g.p=[-22,h.z];houseMenu(h)});await tap('Inspect cellar hatch');await p.evaluate(()=>{g.p=[cellarOrigin[0]+2.5,cellarOrigin[1]-.3];play()});await tap(/Cellar/);await tap('Enter maintenance annex')
 await p.waitForFunction(()=>g.free.cellarSession?.annex&&cells.size===1);await p.waitForTimeout(250)
 const counts=await p.evaluate(()=>atlasCounts.slice(5));console.log('Actual game material vertex uploads',counts);assert(counts.every(v=>v>0),'unassigned tagged material')
 // Independently draw 20 material-tagged quads through the actual shader,
 // toggling just the new sampler uniform. Pixel differences are measured
 // directly from WebGL, not inferred from package or texture metadata.
 const proof=await p.evaluate(()=>{
  const oldRAF=window.requestAnimationFrame;window.requestAnimationFrame=()=>0
  cursor=-1;v=[]
  for(let i=0;i<20;i++)box((i%5-2)*2,(Math.floor(i/5)-1.5)*2,.27,1.8,1.8,0,0x898989,i+5)
  const fixture=mesh();gl.useProgram(prog);gl.uniform4f(cam,0,0,.18,.22);gl.uniform4f(loc('eye'),1,0,0,0);gl.uniform2f(tilt,.8,.6);gl.uniform1f(loc('scenery'),0);gl.uniform1f(loc('mirror'),0);gl.uniform2f(loc('hero'),1000,1000);gl.uniform1f(loc('dusk'),0);gl.uniform1f(loc('atmosphereQuality'),1)
  const render=use=>{gl.uniform1f(loc('polyAtlasReady'),use);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);draw(fixture);const pixels=new Uint8Array(W.width*W.height*4);gl.readPixels(0,0,W.width,W.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);return pixels}
  const a=render(0),b=render(1);let changed=0
  for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])changed++
  gl.deleteBuffer(fixture.b);window.requestAnimationFrame=oldRAF
  return {changed,error:gl.getError(),size:[W.width,W.height]}
 });console.log('Actual WebGL material texture effect',proof);assert(proof.changed>1000);assert.equal(proof.error,0)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000})
 await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await p.waitForFunction(()=>polyAtlasReady,{},{timeout:30000});assert.deepEqual(errors,[])
 console.log('20 distinct source tiles, real game material tags, WebGL sample and offline atlas passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
