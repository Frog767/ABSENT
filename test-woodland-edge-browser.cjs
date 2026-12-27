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
 // Rasterize two real adjacent ground materials using the exact runtime
 // vertex and fragment shaders, not a mirrored JS colour formula.
 const proof=await p.evaluate(()=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const w=canvas.getContext('webgl'),program=w.createProgram()
  for(const [kind,src] of [[w.VERTEX_SHADER,ABSENTWorldShaders.vertex],[w.FRAGMENT_SHADER,ABSENTWorldShaders.fragment]]){const sh=w.createShader(kind);w.shaderSource(sh,src);w.compileShader(sh);if(!w.getShaderParameter(sh,w.COMPILE_STATUS))throw Error(w.getShaderInfoLog(sh));w.attachShader(program,sh)}
  w.linkProgram(program);if(!w.getProgramParameter(program,w.LINK_STATUS))throw Error(w.getProgramInfoLog(program));w.useProgram(program)
  const loc=n=>w.getUniformLocation(program,n),b=w.createBuffer();w.bindBuffer(w.ARRAY_BUFFER,b)
  const data=[],quad=(x1,x2,tag,c,h)=>{for(const [x,z] of [[x1,18],[x2,18],[x2,22],[x1,18],[x2,22],[x1,22]])data.push(x,z,h,tag*4+(c>>16)/255,(c>>8&255)/255,(c&255)/255)}
  quad(-34,-32,47,0x354435,-.02);quad(-32,-30,0,0x374b43,-.01)
  w.bufferData(w.ARRAY_BUFFER,new Float32Array(data),w.STATIC_DRAW)
  for(const [name,offset] of [['pos',0],['col',12]]){const a=w.getAttribLocation(program,name);w.enableVertexAttribArray(a);w.vertexAttribPointer(a,3,w.FLOAT,false,24,offset)}
  const tex=w.createTexture();w.bindTexture(w.TEXTURE_2D,tex);w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MIN_FILTER,w.NEAREST);w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MAG_FILTER,w.NEAREST);w.texImage2D(w.TEXTURE_2D,0,w.RGBA,1,1,0,w.RGBA,w.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]))
  w.uniform4f(loc('cam'),-32,20,.5,.5);w.uniform4f(loc('eye'),1,0,0,0);w.uniform2f(loc('tilt'),0,1);w.uniform1f(loc('scenery'),1);w.uniform2f(loc('hero'),999,999);w.uniform2f(loc('pixels'),256,256);for(let i=0;i<4;i++)w.uniform2f(loc('feet['+i+']'),999,999)
  const difference=blend=>{w.uniform1f(loc('countyGroundTransition'),blend);w.clearColor(0,0,0,1);w.clear(w.COLOR_BUFFER_BIT);w.drawArrays(w.TRIANGLES,0,12);const pix=new Uint8Array(256*256*4);w.readPixels(0,0,256,256,w.RGBA,w.UNSIGNED_BYTE,pix);let sum=0;for(let y=70;y<186;y++)for(let ch=0;ch<3;ch++)sum+=Math.abs(pix[(y*256+126)*4+ch]-pix[(y*256+129)*4+ch]);return sum/(116*3)}
  const old=difference(0),soft=difference(1),error=w.getError();w.getExtension('WEBGL_lose_context')?.loseContext();return {old,soft,error}
 })
 assert.ok(proof.old>2&&proof.soft<proof.old*.6,JSON.stringify(proof));assert.equal(proof.error,0)
 await p.evaluate(()=>{g.foes=[];g.grace=80;g.free.minutes=720;g.p=[-29,20];third=false;manualView='iso';quality=1;setVisualPreference('foliage',true);setVisualPreference('grain',true);globalThis.originalGroundTransition=countyGroundTransition;countyGroundTransition=()=>0;play()})
 await p.waitForFunction(()=>gl.getUniform(prog,loc('countyGroundTransition'))===0);await p.screenshot({path:'/tmp/absent-215-hard-edge.png'})
 const before=await p.evaluate(()=>JSON.stringify([...cells.values()].map(c=>c.blocks)))
 await p.evaluate(()=>{countyGroundTransition=originalGroundTransition;g.free.minutes=720;play()});await p.waitForFunction(()=>gl.getUniform(prog,loc('countyGroundTransition'))===1);await p.screenshot({path:'/tmp/absent-215-soft-edge.png'})
 assert.equal(await p.evaluate(()=>JSON.stringify([...cells.values()].map(c=>c.blocks))),before);assert.equal(await p.evaluate(()=>gl.getError()),0)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);await p.waitForFunction(()=>gl.getUniform(prog,loc('countyGroundTransition'))===1);assert.deepEqual(errors,[])
 console.log('Actual mobile new terrain seam raster contrast, real county old/new screenshots, unchanged collision and offline render passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
