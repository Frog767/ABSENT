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
 // Render the real runtime fragment on identical ground patches, varying
 // only the actual daylight uniform and world location.
 const proof=await p.evaluate(()=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const w=canvas.getContext('webgl'),program=w.createProgram()
  for(const [kind,src] of [[w.VERTEX_SHADER,ABSENTWorldShaders.vertex],[w.FRAGMENT_SHADER,ABSENTWorldShaders.fragment]]){const sh=w.createShader(kind);w.shaderSource(sh,src);w.compileShader(sh);if(!w.getShaderParameter(sh,w.COMPILE_STATUS))throw Error(w.getShaderInfoLog(sh));w.attachShader(program,sh)}
  w.linkProgram(program);if(!w.getProgramParameter(program,w.LINK_STATUS))throw Error(w.getProgramInfoLog(program));w.useProgram(program)
  const loc=n=>w.getUniformLocation(program,n),b=w.createBuffer();w.bindBuffer(w.ARRAY_BUFFER,b)
  for(const [name,offset] of [['pos',0],['col',12]]){const a=w.getAttribLocation(program,name);w.enableVertexAttribArray(a);w.vertexAttribPointer(a,3,w.FLOAT,false,24,offset)}
  const tex=w.createTexture();w.bindTexture(w.TEXTURE_2D,tex);w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MIN_FILTER,w.NEAREST);w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MAG_FILTER,w.NEAREST);w.texImage2D(w.TEXTURE_2D,0,w.RGBA,1,1,0,w.RGBA,w.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]))
  w.uniform4f(loc('eye'),1,0,0,0);w.uniform2f(loc('tilt'),0,1);w.uniform1f(loc('scenery'),1);w.uniform2f(loc('hero'),999,999);w.uniform2f(loc('pixels'),256,256);for(let i=0;i<4;i++)w.uniform2f(loc('feet['+i+']'),999,999)
  // Use actual baked game atlas, preserving RGB and the new alpha.
  w.texImage2D(w.TEXTURE_2D,0,w.RGBA,ABSENTAtmosphere.size,ABSENTAtmosphere.size,0,w.RGBA,w.UNSIGNED_BYTE,atmospherePixels);w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MIN_FILTER,w.LINEAR);w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MAG_FILTER,w.LINEAR);w.texParameteri(w.TEXTURE_2D,w.TEXTURE_WRAP_S,w.REPEAT);w.texParameteri(w.TEXTURE_2D,w.TEXTURE_WRAP_T,w.REPEAT)
  const light=(kind,h,moisture,on,quality=1,county=1)=>{const x=20,z=20,data=[];for(const [u,v] of [[-2,-2],[2,-2],[2,2],[-2,-2],[2,2],[-2,2]])data.push(x+u,z+v,h,4*kind+.28,.38,.27);w.bufferData(w.ARRAY_BUFFER,new Float32Array(data),w.STATIC_DRAW);w.uniform4f(loc('cam'),x,z,.5,.5);w.uniform1f(loc('countyGroundTransition'),county);w.uniform1f(loc('countyEarthworks'),on);w.uniform1f(loc('groundMoisture'),moisture);w.uniform1f(loc('atmosphereQuality'),quality);w.clearColor(0,0,0,1);w.clear(w.COLOR_BUFFER_BIT);w.drawArrays(w.TRIANGLES,0,6);const pix=new Uint8Array(256*256*4);w.readPixels(0,0,256,256,w.RGBA,w.UNSIGNED_BYTE,pix);return pix}
  const pair=(kind,h,moisture,quality=1,county=1)=>{const a=light(kind,h,moisture,0,quality,county),b=light(kind,h,moisture,1,quality,county);let total=0,n=0,changed=0;for(let y=75;y<181;y++)for(let x=75;x<181;x++){let diff=0;for(let k=0;k<3;k++){const i=(y*256+x)*4+k;diff+=Math.abs(a[i]-b[i]);n++}total+=diff;if(diff>3)changed++}return {mean:total/n,changed}}
  const result={dry:pair(10,-.02,.1),wet:pair(47,-.02,.9),road:pair(36,.119,.9),floor:pair(30,.08,.9),plant:pair(0,.3,.9),reduced:pair(10,-.02,.9,0),legacy:pair(10,-.02,.9,1,0),error:w.getError()};w.getExtension('WEBGL_lose_context')?.loseContext();return result
 })
 assert.ok(proof.dry.mean>1&&proof.dry.changed>1000&&proof.wet.mean>1&&proof.wet.changed>1000,JSON.stringify(proof))
 for(const k of ['road','floor','plant','reduced','legacy'])assert.equal(proof[k].mean,0,JSON.stringify(proof));assert.equal(proof.error,0)
 await p.evaluate(()=>{g.foes=[];g.grace=90;g.free.minutes=720;g.p=[20,20];third=false;manualView='iso';quality=1;globalThis.originalEarth=countyEarthworks;countyEarthworks=()=>0;play()})
 await p.waitForFunction(()=>gl.getUniform(prog,loc('countyEarthworks'))===0);await p.screenshot({path:'/tmp/absent-227-old-ground.png'})
 await p.evaluate(()=>{countyEarthworks=originalEarth;play()});await p.waitForFunction(()=>gl.getUniform(prog,loc('countyEarthworks'))===1);await p.screenshot({path:'/tmp/absent-227-earthworks.png'})
 assert.equal(await p.evaluate(()=>gl.getError()),0)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);await p.waitForFunction(()=>gl.getUniform(prog,loc('countyEarthworks'))===1);assert.deepEqual(errors,[])
 console.log('Actual mobile FastNoiseLite material atlas dry/wet raster, exact scope and offline scene passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
