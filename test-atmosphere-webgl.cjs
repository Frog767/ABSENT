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
  const expected='5d889a8f0e69f3caab316fc6526c4085a4247769b6a63d570a23907587220d7d'
  const atmosphereState=()=>p.evaluate(async()=>({
    sha:[...new Uint8Array(await crypto.subtle.digest('SHA-256',atmospherePixels))].map(v=>v.toString(16).padStart(2,'0')).join(''),
    sampler:gl.getUniform(prog,loc('atmosphereTexture')),
    quality:gl.getUniform(prog,loc('atmosphereQuality')),
    linked:gl.getProgramParameter(prog,gl.LINK_STATUS),
    error:gl.getError(),canvas:[W.width,W.height],mode
  }))
  function verify(a,q){
   assert.equal(a.sha,expected);assert.equal(a.sampler,3);assert.equal(a.quality,q);
   assert.equal(a.linked,true);assert.equal(a.error,0);assert.equal(a.mode,'play')
  }
  const portrait=await atmosphereState();verify(portrait,1);console.log('portrait',portrait)
  if(process.env.ABSENT_SCREENSHOTS)await p.screenshot({path:path.join(process.env.ABSENT_SCREENSHOTS,'atmosphere-portrait.png'),timeout:60000})
  const client=await ctx.newCDPSession(p),s=await p.locator('#stick').boundingBox(),stickAt={x:s.x+s.width/2,y:s.y+s.height/2,id:1}
  const before=await state()
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[stickAt]})
  await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...stickAt,x:stickAt.x+s.width*.33}]})
  await p.waitForTimeout(500)
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  const moved=await state()
  assert(Math.hypot(moved.position[0]-before.position[0],moved.position[1]-before.position[1])>.05,'touch movement')
  await p.setViewportSize({width:844,height:390});await p.waitForTimeout(300)
  await tap('View');assert.equal((await state()).third,true)
  const landscape=await atmosphereState();verify(landscape,1);console.log('landscape',landscape)
  if(process.env.ABSENT_SCREENSHOTS)await p.screenshot({path:path.join(process.env.ABSENT_SCREENSHOTS,'atmosphere-landscape.png'),timeout:60000})
  // Actual settings toggle invokes the reduced renderer path.
  await tap('Pack');await tap('Controls & settings');await tap('Graphics · full')
  await tap('Back');await tap('Resume')
  await p.waitForFunction(()=>gl.getUniform(prog,loc('atmosphereQuality'))===0)
  const reduced=await atmosphereState();verify(reduced,0);console.log('reduced',reduced)
  if(process.env.ABSENT_SCREENSHOTS)await p.screenshot({path:path.join(process.env.ABSENT_SCREENSHOTS,'atmosphere-reduced.png'),timeout:60000})
  // Fixture only: verify cached source and sampler after actual offline reload.
  await p.evaluate(()=>{save();menu()})
  await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue survival/)
  const restored=await atmosphereState();verify(restored,1)
  assert.equal(errors.length,0,errors.join('; '))
  console.log('PASS atmosphere portrait, landscape, reduced, touch, cached offline WebGL',restored)
 }finally{if(b)await b.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
