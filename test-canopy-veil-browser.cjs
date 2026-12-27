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
 // Real runtime alpha-cutout foliage across the survivor reveal. A one-pixel
 // opaque test texture isolates actual coverage without changing shader math.
 const proof=await p.evaluate(()=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const w=canvas.getContext('webgl'),program=w.createProgram()
  for(const [kind,src] of [[w.VERTEX_SHADER,ABSENTWorldShaders.vertex],[w.FRAGMENT_SHADER,ABSENTWorldShaders.fragment]]){const sh=w.createShader(kind);w.shaderSource(sh,src);w.compileShader(sh);if(!w.getShaderParameter(sh,w.COMPILE_STATUS))throw Error(w.getShaderInfoLog(sh));w.attachShader(program,sh)}
  w.linkProgram(program);if(!w.getProgramParameter(program,w.LINK_STATUS))throw Error(w.getProgramInfoLog(program));w.useProgram(program)
  const loc=n=>w.getUniformLocation(program,n),b=w.createBuffer();w.bindBuffer(w.ARRAY_BUFFER,b)
  for(const [name,offset] of [['pos',0],['col',12]]){const a=w.getAttribLocation(program,name);w.enableVertexAttribArray(a);w.vertexAttribPointer(a,3,w.FLOAT,false,24,offset)}
  const tex=w.createTexture();w.bindTexture(w.TEXTURE_2D,tex);w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MIN_FILTER,w.NEAREST);w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MAG_FILTER,w.NEAREST);w.texImage2D(w.TEXTURE_2D,0,w.RGBA,1,1,0,w.RGBA,w.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]))
  w.uniform4f(loc('cam'),0,0,.5,.5);w.uniform4f(loc('eye'),1,0,0,0);w.uniform2f(loc('tilt'),.789,.615);w.uniform1f(loc('scenery'),2);w.uniform2f(loc('hero'),0,0);w.uniform2f(loc('pixels'),256,256);w.uniform1f(loc('compactSolidCutaway'),1);w.uniform1f(loc('fifthAtlasReady'),1);for(let i=0;i<4;i++)w.uniform2f(loc('feet['+i+']'),999,999)
  const coverage=(tag,fade)=>{const data=[];for(const [x,h] of [[-.4,0],[.4,0],[.4,4],[-.4,0],[.4,4],[-.4,4]])data.push(x,2,h,tag*4+.5,.5,.5);w.bufferData(w.ARRAY_BUFFER,new Float32Array(data),w.STATIC_DRAW);w.uniform1f(loc('countyCanopyReveal'),fade);w.clearColor(0,0,0,1);w.clear(w.COLOR_BUFFER_BIT);w.drawArrays(w.TRIANGLES,0,6);const pix=new Uint8Array(256*256*4);w.readPixels(0,0,256,256,w.RGBA,w.UNSIGNED_BYTE,pix);return [[52,60],[110,180],[210,235]].map(([a,b])=>{let n=0,t=0;for(let y=a;y<b;y++)for(let x=106;x<150;x++){const i=(y*256+x)*4;t++;if(pix[i]||pix[i+1]||pix[i+2])n++}return n/t})}
  const old=coverage(56,0),soft=coverage(56,1),oak=coverage(58,1),solid0=coverage(46,0),solid1=coverage(46,1),error=w.getError();w.getExtension('WEBGL_lose_context')?.loseContext();return {old,soft,oak,solid0,solid1,error}
 })
 assert.ok(proof.old[0]>.9&&proof.old[1]<.01&&proof.soft[0]>.9&&proof.soft.slice(1).every(k=>k>.025&&k<.2)&&proof.oak.slice(1).every(k=>k>.025&&k<.2),JSON.stringify(proof));assert.deepEqual(proof.solid0,proof.solid1);assert.equal(proof.error,0)
 await p.evaluate(()=>{g.foes=[];g.grace=80;g.free.minutes=720;g.p=[-29,20];third=false;manualView='iso';quality=1;setVisualPreference('foliage',true);setVisualPreference('grain',true);globalThis.originalCanopyReveal=countyCanopyReveal;countyCanopyReveal=()=>0;play()})
 await p.waitForFunction(()=>gl.getUniform(prog,loc('countyCanopyReveal'))===0);await p.screenshot({path:'/tmp/absent-221-open-canopy.png'})
 const before=await p.evaluate(()=>JSON.stringify([...cells.values()].map(c=>c.blocks)))
 await p.evaluate(()=>{countyCanopyReveal=originalCanopyReveal;g.free.minutes=720;play()});await p.waitForFunction(()=>gl.getUniform(prog,loc('countyCanopyReveal'))===1);await p.screenshot({path:'/tmp/absent-221-veil.png'});assert.equal(await p.evaluate(()=>JSON.stringify([...cells.values()].map(c=>c.blocks))),before);assert.equal(await p.evaluate(()=>gl.getError()),0)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);await p.waitForFunction(()=>gl.getUniform(prog,loc('countyCanopyReveal'))===1);assert.deepEqual(errors,[])
 console.log('Actual mobile bounded actual alpha-cutout canopy coverage, unchanged solid surfaces and physical collision, real scene and offline render passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
