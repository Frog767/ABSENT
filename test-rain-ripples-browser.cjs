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
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const w=canvas.getContext('webgl'),program=w.createProgram();if(!w.getExtension('OES_standard_derivatives'))throw Error('Derivative extension unavailable in fixture');const pre='#extension GL_OES_standard_derivatives : enable\n#define ABSENT_DERIVATIVE_AA 1\n'
  for(const [kind,src] of [[w.VERTEX_SHADER,ABSENTWorldShaders.vertex],[w.FRAGMENT_SHADER,pre+ABSENTWorldShaders.fragment]]){const sh=w.createShader(kind);w.shaderSource(sh,src);w.compileShader(sh);if(!w.getShaderParameter(sh,w.COMPILE_STATUS))throw Error(w.getShaderInfoLog(sh));w.attachShader(program,sh)}
  w.linkProgram(program);if(!w.getProgramParameter(program,w.LINK_STATUS))throw Error(w.getProgramInfoLog(program));w.useProgram(program)
  const loc=n=>w.getUniformLocation(program,n),b=w.createBuffer();w.bindBuffer(w.ARRAY_BUFFER,b)
  for(const [name,offset] of [['pos',0],['col',12]]){const a=w.getAttribLocation(program,name);w.enableVertexAttribArray(a);w.vertexAttribPointer(a,3,w.FLOAT,false,24,offset)}
  const tex=w.createTexture();w.bindTexture(w.TEXTURE_2D,tex);w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MIN_FILTER,w.NEAREST);w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MAG_FILTER,w.NEAREST);w.texImage2D(w.TEXTURE_2D,0,w.RGBA,1,1,0,w.RGBA,w.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]))
  w.uniform4f(loc('eye'),1,0,0,0);w.uniform2f(loc('tilt'),0,1);w.uniform1f(loc('scenery'),1);w.uniform2f(loc('hero'),999,999);w.uniform2f(loc('pixels'),256,256);for(let i=0;i<4;i++)w.uniform2f(loc('feet['+i+']'),999,999)
  const light=(x,z,h,zoom,rain,on)=>{const data=[];for(const [u,v] of [[-4,-4],[4,-4],[4,4],[-4,-4],[4,4],[-4,4]])data.push(x+u,z+v,h,4*36+.28,.30,.29);w.bufferData(w.ARRAY_BUFFER,new Float32Array(data),w.STATIC_DRAW);w.uniform4f(loc('cam'),x,z,zoom,zoom);w.uniform1f(loc('countyRainAA'),on);w.uniform1f(loc('groundMoisture'),1);w.uniform1f(loc('shower'),rain);w.uniform1f(loc('wet'),1);w.uniform1f(loc('phase'),.37);w.clearColor(0,0,0,1);w.clear(w.COLOR_BUFFER_BIT);w.drawArrays(w.TRIANGLES,0,6);const pix=new Uint8Array(256*256*4);w.readPixels(0,0,256,256,w.RGBA,w.UNSIGNED_BYTE,pix);return pix}
  const pair=(x,z,h,zoom,rain)=>{const a=light(x,z,h,zoom,rain,0),b=light(x,z,h,zoom,rain,1);let total=0,n=0,changed=0;for(let y=10;y<246;y++)for(let x=10;x<246;x++){let diff=0;for(let k=0;k<3;k++){const i=(y*256+x)*4+k;diff+=Math.abs(a[i]-b[i]);n++}total+=diff;if(diff>0)changed++}return {mean:total/n,changed}}
  const result={wetNear:pair(0,20,.119,.55,1),wetWide:pair(0,20,.119,.25,1),dry:pair(0,20,.119,.55,0),ground:pair(20,20,-.02,.55,1),error:w.getError()};w.getExtension('WEBGL_lose_context')?.loseContext();return result
 })
 assert.ok(proof.wetNear.changed>10&&proof.wetWide.changed>10,JSON.stringify(proof));assert.equal(proof.dry.changed,0,JSON.stringify(proof));assert.equal(proof.ground.changed,0);assert.equal(proof.error,0)
 await p.evaluate(()=>{g.foes=[];g.grace=90;g.free.minutes=1120;g.p=[0,20];third=true;manualView='third';quality=1;globalThis.originalRainAA=countyRainAA;countyRainAA=()=>0;play()})
 await p.waitForFunction(()=>gl.getUniform(prog,loc('countyRainAA'))===0);await p.screenshot({path:'/tmp/absent-230-old-ripple.png'})
 await p.evaluate(()=>{countyRainAA=originalRainAA;play()});await p.waitForFunction(()=>gl.getUniform(prog,loc('countyRainAA'))===1);await p.screenshot({path:'/tmp/absent-230-ripple.png'})
 assert.equal(await p.evaluate(()=>gl.getError()),0)
 await p.evaluate(()=>{quality=.65;play()});await p.waitForFunction(()=>gl.getUniform(prog,loc('countyRainAA'))===0)
 await p.evaluate(()=>{quality=1;save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);await p.waitForFunction(()=>rainDerivatives&&gl.getUniform(prog,loc('countyRainAA'))===1);assert.deepEqual(errors,[])
 console.log('Actual mobile derivative-aware wet-road ripple raster at two zooms, dry/ground unchanged, reduced and offline passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
