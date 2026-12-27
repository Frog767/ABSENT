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
 // Render the actual game vertex shader in a separate WebGL canvas with
 // isolated tagged triangles. Test raster movement, not a hand-copied formula.
 const proof=await p.evaluate(()=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const w=canvas.getContext('webgl'),program=w.createProgram()
  for(const [kind,src] of [[w.VERTEX_SHADER,ABSENTWorldShaders.vertex],[w.FRAGMENT_SHADER,'precision mediump float; void main(){gl_FragColor=vec4(1.); }']]){
   const sh=w.createShader(kind);w.shaderSource(sh,src);w.compileShader(sh);if(!w.getShaderParameter(sh,w.COMPILE_STATUS))throw Error(w.getShaderInfoLog(sh));w.attachShader(program,sh)
  }w.linkProgram(program);if(!w.getProgramParameter(program,w.LINK_STATUS))throw Error(w.getProgramInfoLog(program));w.useProgram(program)
  const loc=n=>w.getUniformLocation(program,n),b=w.createBuffer();w.bindBuffer(w.ARRAY_BUFFER,b)
  for(const [name,offset] of [['pos',0],['col',12]]){const a=w.getAttribLocation(program,name);w.enableVertexAttribArray(a);w.vertexAttribPointer(a,3,w.FLOAT,false,24,offset)}
  w.uniform4f(loc('cam'),0,0,1,1);w.uniform4f(loc('eye'),1,0,0,0);w.uniform2f(loc('tilt'),1,0);w.uniform1f(loc('scenery'),1);w.uniform1f(loc('mirror'),0)
  const measure=(tag,uv,wind,phase)=>{w.bufferData(w.ARRAY_BUFFER,new Float32Array([-.1,0,-.1,tag*4+.5,0,uv,.1,0,-.1,tag*4+.5,0,uv,0,0,.1,tag*4+.5,0,uv]),w.STATIC_DRAW);w.uniform1f(loc('phase'),phase);w.uniform1f(loc('foliageWind'),wind);w.clearColor(0,0,0,1);w.clear(w.COLOR_BUFFER_BIT);w.drawArrays(w.TRIANGLES,0,3);const pix=new Uint8Array(256*256*4);w.readPixels(0,0,256,256,w.RGBA,w.UNSIGNED_BYTE,pix);let sum=0,count=0;for(let i=0;i<256*256;i++)if(pix[i*4]>200){sum+=i%256;count++}if(!count)throw Error('No actual pixels');return sum/count}
  const result={still:measure(56,1,0,1),tip:measure(56,1,.1,1),oak:measure(58,1,.1,1),root:measure(56,0,.1,1),solid:measure(46,1,.1,1),car:measure(60,1,.1,1),error:w.getError()}
  w.getExtension('WEBGL_lose_context')?.loseContext();return result
 })
 assert.ok(Math.abs(proof.tip-proof.still)>5,JSON.stringify(proof));assert.equal(proof.tip,proof.oak);assert.equal(proof.still,proof.root);assert.equal(proof.still,proof.solid);assert.equal(proof.still,proof.car);assert.equal(proof.error,0)
 await p.evaluate(()=>{g.foes=[];g.grace=80;g.free.minutes=720;g.p=[-29,20];third=false;manualView='iso';quality=1;play()})
 await p.waitForFunction(()=>gl.getUniform(prog,loc('foliageWind'))>0);await p.screenshot({path:'/tmp/absent-211-wind.png'})
 await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>gl.getUniform(prog,loc('foliageWind'))===0);await p.screenshot({path:'/tmp/absent-211-still.png'})
 await p.locator('button[data-i="0"]').tap();await tap('Controls & settings');await tap('Graphics · Visual comfort');await tap('Still foliage · On');await tap('Back to settings');await tap('Back');await tap('Resume')
 await p.waitForFunction(()=>gl.getUniform(prog,loc('foliageWind'))>0)
 await p.locator('button[data-i="0"]').tap();await tap('Controls & settings');await tap('Graphics · full');await tap('Back');await tap('Resume');await p.waitForFunction(()=>gl.getUniform(prog,loc('foliageWind'))===0);assert.equal(await p.evaluate(()=>gl.getError()),0)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.equal(await p.evaluate(()=>stillFoliage),false);assert.deepEqual(errors,[])
 console.log('Actual mobile wind uniform, raster tip motion with rooted/solid/car invariance, device reduced motion, explicit override, reduced graphics and offline saved setting passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
