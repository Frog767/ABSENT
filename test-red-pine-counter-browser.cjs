const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',errors=[]
 const scene=async old=>{
  const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'})
  if(old)await ctx.route('**/vendor/game-core-v1.js',async route=>{const res=await route.fetch(),code=await res.text(),a=code.indexOf('function dinerCounterArt(x,z){'),c=code.indexOf('function townInteriorSurface',a);assert.ok(a>=0&&c>a);const original="function dinerCounterArt(x,z){box(x,z-2,.2,4,.7,.91,0x5f4536);box(x,z-2,1.1,4.2,.85,.12,0xd2b891);box(x+1,z-2,1.22,.65,.4,.5,0x243536);box(x+1,z-1.78,1.4,.36,.04,.15,0xffbc66)}\n";await route.fulfill({response:res,body:code.slice(0,a)+original+code.slice(c)})})
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await p.getByRole('button',{name:'New county sandbox'}).tap();await p.getByRole('button',{name:'Move in'}).tap()
  await p.waitForTimeout(500)
  const result=await p.evaluate(()=>{
   g.foes=[];g.grace=90;g.p=[-8,-6.25];cx=g.p[0];cz=g.p[1];g.free.minutes=720;third=true;manualView='third';boom=3.0;quality=1;g.quiet=false;walking=false;g.t=0;clock=3;last=1000;paintAfter=0;yaw=0;resize();window.requestAnimationFrame=()=>0;frame(1000)
   const gpu=gl.drawArrays.bind(gl);let draws=0,verts=0;gl.drawArrays=(...a)=>{draws++;verts+=a[2];return gpu(...a)}
   const state=JSON.stringify(g);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W.width,W.height);gl.useProgram(prog);gl.uniform1f(loc('scenery'),2);gl.uniform1f(loc('mirror'),0);gl.uniform1f(loc('wet'),0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);drawLand(0);gl.finish()
   const pixels=W.toDataURL('image/png');gl.drawArrays=gpu;const iso=land.n,error=gl.getError(),same=JSON.stringify(g)===state
   frame(1000);gl.finish();return {pixels,draws,verts,land:iso,error,same}
  })
  await p.screenshot({path:'/tmp/absent-343-counter-'+(old?'old':'new')+'.png'});await ctx.close();return result
 }
 const before=await scene(true),after=await scene(false)
 assert.equal(after.land-before.land,1290);assert.equal(after.draws,before.draws);assert.equal(after.verts-before.verts,1290);assert.notEqual(after.pixels,before.pixels);assert.equal(before.error,0);assert.equal(after.error,0);assert.equal(before.same,true);assert.equal(after.same,true);assert.deepEqual(errors,[])
 console.log('Actual mobile WebGL counter: original/new static land geometry, changed framebuffer, same draws, exact bounded vertices and unchanged state.',{before:{draws:before.draws,verts:before.verts,land:before.land},after:{draws:after.draws,verts:after.verts,land:after.land}})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
