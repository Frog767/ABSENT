const dep=name=>require(require.resolve(name,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict')
const root=path.resolve(process.argv[2])
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.png':'image/png','.mp3':'audio/mpeg','.woff2':'font/woff2'})[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000});const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});const p=await ctx.newPage(),err=[];p.on('pageerror',e=>err.push(e.message))
 await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'})
 await p.getByRole('button',{name:'New survival'}).tap();await p.getByRole('button',{name:'Move in'}).tap();await p.waitForFunction(()=>mode==='play')
 // Capture identical scene twice, using same frame timestamp and original GPU mesh.
 for(const orientation of [[390,844],[844,390]]){await p.setViewportSize({width:orientation[0],height:orientation[1]})
 for(const follow of [false,true]){await p.evaluate(({follow})=>{third=follow;g.foes=[];g.p=[-8,-8];g.free.minutes=720;g.quiet=true;walking=false;g.t=0;clock=3;last=1000;resize();const orig=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;window._absentRAF=orig},{follow})
 const r=await p.evaluate(()=>{const gpu=gl.drawArrays.bind(gl);let n=0,draws=0;gl.drawArrays=(...a)=>{if(gl.getParameter(gl.ARRAY_BUFFER_BINDING)===land.b){n+=a[2];draws++}return gpu(...a)}
 paintAfter=0;clock=3;last=1000;frame(1000);
 const original=()=>{n=0;draws=0;gl.uniform1f(loc('scenery'),1);const pixels=[];for(const m of [0,1]){gl.uniform1f(loc('mirror'),m);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);drawLand(m);gl.finish();pixels.push(W.toDataURL('image/png'))}return {n,draws,data:pixels.join('')}}
 meadowCull=false;const a=original();meadowCull=true;const b=original();gl.drawArrays=gpu;return {a:{n:a.n,draws:a.draws},b:{n:b.n,draws:b.draws},x:a.data,y:b.data,error:gl.getError()}})
 assert(r.a.n>0&&r.b.n<r.a.n);assert.equal(r.error,0);if(r.x!==r.y){console.log('different',orientation,follow,r.a,r.b);throw Error('framebuffer mismatch')}console.log(orientation,follow,r.a,r.b)
 }}
 assert.deepEqual(err,[]);console.log('PASS actual cull vs full pixels and reduced vertices')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
