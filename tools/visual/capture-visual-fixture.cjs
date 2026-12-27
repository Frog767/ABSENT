// Developer-only reproducible software-WebGL capture. Arguments: repo output
const dep=name=>require(require.resolve(name,{paths:[process.env.ABSENT_BROWSER_DEPS||'/tmp/absent-browser']}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict'),crypto=require('crypto')
const root=path.resolve(process.argv[2]||'visual-game'),out=path.resolve(process.argv[3]||'visual-fixtures')
fs.mkdirSync(out,{recursive:true})
const mime={'.html':'text/html','.js':'application/javascript','.mp3':'audio/mpeg','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const n=new URL(req.url,'http://localhost').pathname.replace(/^\//,'')||'index.html',f=path.join(root,n);if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{let browser;await new Promise(ok=>server.listen(0,'127.0.0.1',ok));try{
 browser=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:30000})
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'})
 // Stop automatic animation but allow explicit deterministic frame calls from the fixture.
 await ctx.addInitScript(()=>{let seq=0;window.requestAnimationFrame=()=>++seq;window.cancelAnimationFrame=()=>{};let n=3145;Math.random=()=>((n=Math.imul(n,1664525)+1013904223|0)>>>0)/4294967296;Date.now=()=>1760000000000})
 const p=await ctx.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'})
 await p.evaluate(async()=>{await document.fonts.ready;sound=false;create(true);start(true);g.p=[-8,-7.1];g.free.minutes=432;g.foes.forEach(f=>f.hp=0);last=1000;clock=0;third=false;play();frame(1000)})
 await p.waitForTimeout(400)
 await p.evaluate(()=>{last=1000;clock=0;frame(1000)})
 const info=await p.evaluate(()=>({mode,glError:gl.getError(),renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),canvas:[W.width,W.height],position:g.p,clock}))
 assert.equal(info.mode,'play');assert.equal(info.glError,0);assert.deepEqual(errors,[])
 const opts={animations:'disabled',caret:'hide',timeout:30000}
 await p.screenshot({...opts,path:path.join(out,'baseline.png')})
 // Unchanged frame, same browser context, fixed pose & game clock.
 await p.evaluate(()=>{last=1000;clock=0;frame(1000)})
 await p.screenshot({...opts,path:path.join(out,'repeat.png')})
 // Deliberate visible change: switch to third-person at same pose & game clock.
 await p.evaluate(()=>{third=true;last=1000;clock=0;frame(1000)})
 await p.screenshot({...opts,path:path.join(out,'intentional-camera-change.png')})
 assert.deepEqual(errors,[])
 fs.writeFileSync(path.join(out,'capture-report.json'),JSON.stringify({...info,indexSHA256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex')},null,2)+'\n')
 console.log(info)
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
