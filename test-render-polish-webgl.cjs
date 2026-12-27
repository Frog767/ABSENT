// Optional dev-only dependencies, installed outside the game.
// Set ABSENT_BROWSER_DEPS to the directory containing node_modules.
const path=require('path');
const dep=name=>require(require.resolve(name,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}));
const chromium=dep('@sparticuz/chromium').default;
const {chromium:pw}=dep('playwright-core');
const http=require('http'),fs=require('fs'),assert=require('assert');
const root=path.resolve(process.argv[2]||__dirname);
const mime={'.html':'text/html','.js':'application/javascript','.png':'image/png','.svg':'image/svg+xml','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const f=path.join(root,pathname.replace(/^\/ABSENT\//,'')||'index.html');
 if(!f.startsWith(root+'/')||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res);
});
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 let b;
 try{
  b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args.filter(s=>!['--disable-web-security','--allow-running-insecure-content'].includes(s)),headless:true,timeout:30000});
  const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'allow'});
  const p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error('pageerror',e.message)});
  const url='http://127.0.0.1:'+server.address().port+'/ABSENT/';
  const button=label=>p.getByRole('button',{name:label});
  const tap=async(label)=>{await button(label).tap({timeout:60000});};
  const state=()=>p.evaluate(()=>({mode,position:g?.p?.slice(),quiet:g?.quiet,stick:{id:stick.id,x:stick.x,y:stick.y},third,food:g?.food,breakfast:g?.free?.rations?.enabled,stamina:g?.stam}));
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
  await button('New survival').waitFor();
  await p.waitForFunction(()=>document.querySelector('#offline')?.innerText==='Ready offline',{},{timeout:45000});
  console.log('engine',await p.evaluate(()=>({ua:navigator.userAgent,renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),touch:navigator.maxTouchPoints,canvas:[W.width,W.height]})));
  await tap('New survival');await tap('Move in');await p.waitForFunction(()=>mode==='play');
  assert.equal((await state()).third,false);
  const normal=await p.evaluate(()=>{
   gl.bindBuffer(gl.ARRAY_BUFFER,land.b)
   return {fxaaRequested,fxaaActive,allocated:!!fxaaPass?.target,
    nativeAA:gl.getContextAttributes().antialias,
    meshBytes:gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE),expected:land.n*24,
    season:[...gl.getUniform(prog,loc('seasonMist'))],pal:ABSENTRenderPolish.palette.autumn.mist,
    winter:seasonForDay(96).mist,spring:seasonForDay(180).mist,summer:seasonForDay(270).mist,
    error:gl.getError()}
  })
  assert.equal(normal.fxaaRequested,false);assert.equal(normal.allocated,false)
  assert.equal(normal.nativeAA,true);assert.equal(normal.meshBytes,normal.expected)
  assert(normal.season.every((v,i)=>Math.abs(v-normal.pal[i])<1e-6),'HSLuv season GPU uniform')
  assert.notDeepEqual(normal.winter,normal.spring);assert.notDeepEqual(normal.spring,normal.summer)
  assert.equal(normal.error,0);console.log('native default and TWGL/HSLuv',normal)
  if(process.env.ABSENT_SCREENSHOTS)await p.screenshot({path:path.join(process.env.ABSENT_SCREENSHOTS,'polish-native.png'),timeout:60000})
  // Exercise genuine original FXAA shader on a known binary diagonal, so
  // merely loading an unused program cannot pass this assertion.
  const synthetic=await p.evaluate(()=>{
   const can=document.createElement('canvas');can.width=can.height=64
   const g2=can.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:true}),size=64
   const program=g2.createProgram()
   function compile(kind,code){const s=g2.createShader(kind);g2.shaderSource(s,code);g2.compileShader(s);if(!g2.getShaderParameter(s,g2.COMPILE_STATUS))throw Error(g2.getShaderInfoLog(s));g2.attachShader(program,s)}
   compile(g2.VERTEX_SHADER,ABSENTRenderPolish.vertex);compile(g2.FRAGMENT_SHADER,ABSENTRenderPolish.fragment);g2.linkProgram(program);assertLinked()
   function assertLinked(){if(!g2.getProgramParameter(program,g2.LINK_STATUS))throw Error(g2.getProgramInfoLog(program))}
   g2.useProgram(program)
   const pixelData=new Uint8Array(size*size*4)
   for(let y=0;y<size;y++)for(let x=0;x<size;x++){const j=(y*size+x)*4,v=x>=y?255:0;pixelData.set([v,v,v,255],j)}
   const t=g2.createTexture();g2.bindTexture(g2.TEXTURE_2D,t);g2.texImage2D(g2.TEXTURE_2D,0,g2.RGBA,size,size,0,g2.RGBA,g2.UNSIGNED_BYTE,pixelData)
   for(const [key,val]of [[g2.TEXTURE_MIN_FILTER,g2.LINEAR],[g2.TEXTURE_MAG_FILTER,g2.LINEAR],[g2.TEXTURE_WRAP_S,g2.CLAMP_TO_EDGE],[g2.TEXTURE_WRAP_T,g2.CLAMP_TO_EDGE]])g2.texParameteri(g2.TEXTURE_2D,key,val)
   g2.uniform1i(g2.getUniformLocation(program,'aaColor'),0);g2.uniform2f(g2.getUniformLocation(program,'aaResolution'),size,size)
   const b=ABSENTTWGL.createBufferFromTypedArray(g2,new Float32Array([-1,-1,3,-1,-1,3]),g2.ARRAY_BUFFER,g2.STATIC_DRAW),pos=g2.getAttribLocation(program,'aaPosition')
   g2.bindBuffer(g2.ARRAY_BUFFER,b);g2.enableVertexAttribArray(pos);g2.vertexAttribPointer(pos,2,g2.FLOAT,false,0,0);g2.viewport(0,0,size,size);g2.disable(g2.DITHER);g2.drawArrays(g2.TRIANGLES,0,3)
   const out=new Uint8Array(size*size*4);g2.readPixels(0,0,size,size,g2.RGBA,g2.UNSIGNED_BYTE,out)
   let mids=0,changed=0;for(let i=0;i<out.length;i+=4){if(out[i]>4&&out[i]<251)mids++;if(out[i]!==pixelData[i])changed++}
   return {mids,changed,flatWhite:out[60*4],flatBlack:out[(60*64+1)*4],error:g2.getError()}
  })
  assert(synthetic.mids>0&&synthetic.mids<1000,'FXAA must actually soften binary edges')
  assert.equal(synthetic.flatWhite,255);assert.equal(synthetic.flatBlack,0);assert.equal(synthetic.error,0)
  console.log('original FXAA synthetic edge result',synthetic)
  await tap('Pack');await tap('Controls & settings');await tap('FXAA edges · Off');await tap('Back');await tap('Resume')
  await p.waitForFunction(()=>fxaaActive&&fxaaFrames>0,{},{timeout:60000})
  const aaState=()=>p.evaluate(()=>({frames:fxaaFrames,active:fxaaActive,requested:fxaaRequested,quality,allocated:!!fxaaPass?.target,w:fxaaPass?.w,h:fxaaPass?.h,cw:W.width,ch:W.height,error:gl.getError(),unavailable:fxaaUnavailable}))
  let aa=await aaState();assert(aa.active&&aa.allocated&&aa.w===aa.cw&&aa.h===aa.ch&&!aa.unavailable);assert.equal(aa.error,0);console.log('portrait FXAA',aa)
  if(process.env.ABSENT_SCREENSHOTS)await p.screenshot({path:path.join(process.env.ABSENT_SCREENSHOTS,'polish-fxaa-portrait.png'),timeout:60000})
  const client=await ctx.newCDPSession(p),s=await p.locator('#stick').boundingBox(),at={x:s.x+s.width/2,y:s.y+s.height/2,id:1},before=await state()
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[at]});await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...at,x:at.x+s.width*.33}]})
  await p.waitForTimeout(500);await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  const moved=await state();assert(Math.hypot(moved.position[0]-before.position[0],moved.position[1]-before.position[1])>.05,'FXAA movement')
  await p.setViewportSize({width:844,height:390});await p.waitForFunction(()=>fxaaActive&&fxaaPass.w===844&&fxaaPass.h===390,{},{timeout:60000})
  await tap('View');assert.equal((await state()).third,true)
  aa=await aaState();assert(aa.active&&aa.w===844&&aa.h===390);assert.equal(aa.error,0);console.log('landscape FXAA/reflection',aa)
  if(process.env.ABSENT_SCREENSHOTS)await p.screenshot({path:path.join(process.env.ABSENT_SCREENSHOTS,'polish-fxaa-landscape.png'),timeout:60000})
  await tap('Pack');await tap('Controls & settings');await tap('Graphics · full');await tap('Back');await tap('Resume')
  await p.waitForFunction(()=>quality<1&&!fxaaActive&&!fxaaPass?.target)
  aa=await aaState();assert.equal(aa.allocated,false);assert.equal(aa.requested,true);assert.equal(aa.error,0);console.log('reduced native fallback',aa)
  const pausedFrames=aa.frames;await p.waitForTimeout(350);assert.equal((await aaState()).frames,pausedFrames)
  // Re-enable full, persist request, and ensure cached source works offline.
  await tap('Pack');await tap('Controls & settings');await tap('Graphics · reduced');await tap('Back');await tap('Resume')
  await p.waitForFunction(()=>fxaaActive&&fxaaPass?.target)
  await p.evaluate(()=>{save();menu()})
  await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue survival/)
  await p.waitForFunction(()=>fxaaActive&&fxaaFrames>0,{},{timeout:60000})
  aa=await aaState();assert(aa.requested&&aa.active&&aa.allocated);assert.equal(aa.error,0)
  assert.equal(errors.length,0,errors.join('; '))
  console.log('PASS native default, real FXAA portrait/landscape/touch, reduced bypass, TWGL buffer, HSLuv palette, offline preference',aa)
 }finally{if(b)await b.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
