const dep=name=>require(require.resolve(name,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict')
const root=path.resolve(process.argv[2]||__dirname)
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.png':'image/png','.mp3':'audio/mpeg','.woff2':'font/woff2'})[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000});const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});const p=await ctx.newPage(),err=[];p.on('pageerror',e=>err.push(e.message))
 await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'})
 await p.getByRole('button',{name:'New county sandbox'}).tap();await p.getByRole('button',{name:'Move in'}).tap();await p.waitForFunction(()=>mode==='play')
 const cases=[{name:'town portrait iso',p:[-8,-8],size:[390,844],third:false},{name:'town landscape third',p:[-8,-3],size:[844,390],third:true},{name:'edge portrait iso',p:[19,5],size:[390,844],third:false},{name:'far portrait iso',p:[-256,-2048],size:[390,844],third:false},{name:'far landscape third',p:[-2048,1792],size:[844,390],third:true}]
 const results=[]
 for(const item of cases){await p.setViewportSize({width:item.size[0],height:item.size[1]});const r=await p.evaluate(item=>{
  third=item.third;manualView=third?'third':'iso';g.foes=[];g.p=item.p.slice();cx=g.p[0];cz=g.p[1];g.free.minutes=720;g.quiet=true;walking=false;g.t=0;clock=3;last=1000;paintAfter=0;yaw=Math.PI;resize();window.requestAnimationFrame=()=>0;frame(1000)
  const view={cx,cz,co,si,ca,sa,scale,cw,ch,offset,eyeY},gpu=gl.drawArrays.bind(gl);let n=0,draws=0;gl.drawArrays=(...a)=>{n+=a[2];draws++;return gpu(...a)}
  const render=(m,cull,mask)=>{townBuildingCull=cull;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W.width,W.height);gl.useProgram(prog);gl.uniform1f(loc('scenery'),0);gl.uniform1f(loc('mirror'),m);gl.uniform1f(loc('wet'),0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);n=0;draws=0;drawTownBuildings(mask,m,view);gl.finish();return {n,draws,pixels:W.toDataURL('image/png')}}
  const rows=[];for(const m of [0,1]){const mask=[true,true,true,true],a=render(m,false,mask),b=render(m,true,mask);rows.push({m,baseline:a.n,culled:b.n,draws:[a.draws,b.draws],same:a.pixels===b.pixels})}
  gl.drawArrays=gpu;townBuildingCull=true;return {rows,error:gl.getError(),bounds:buildings.map(o=>o.bounds)}
 },item);assert.equal(r.error,0);for(const row of r.rows){assert.equal(row.baseline,36012);assert.ok(row.culled<=row.baseline);assert.equal(row.same,true,JSON.stringify({item,row}));if(item.name.startsWith('far'))assert.equal(row.culled,0)}assert.equal(r.bounds.length,4);results.push(r.rows);console.log(item.name,JSON.stringify(r.rows))}
 assert.ok(results.some(x=>x[0].culled<x[0].baseline||x[1].culled<x[1].baseline));assert.deepEqual(err,[]);console.log('PASS actual direct and mirrored town mesh framebuffer parity, 36012 vertices skipped per far pass, with real mobile portrait/landscape isometric/third camera. No physical device FPS claim.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
