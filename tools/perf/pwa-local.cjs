// Companion to modern Lighthouse, whose dedicated PWA category was removed.
// Actual local manifest/service worker/offline resume smoke; no uploads.
const dep=name=>require(require.resolve(name,{paths:[process.env.ABSENT_BROWSER_DEPS||'/tmp/absent-browser']}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict')
const root=path.resolve(process.argv[2]||'game'),out=path.resolve(process.argv[3]||'reports')
fs.mkdirSync(out,{recursive:true})
const mime={'.html':'text/html','.js':'application/javascript','.mp3':'audio/mpeg','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.webp':'image/webp','.svg':'image/svg+xml'}
const server=http.createServer((req,res)=>{const n=new URL(req.url,'http://localhost').pathname.replace(/^\//,'')||'index.html',f=path.join(root,n);if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{let b;await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const url='http://127.0.0.1:'+server.address().port+'/'
 try{
  b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args.filter(s=>!['--disable-web-security','--allow-running-insecure-content'].includes(s)),headless:true,timeout:30000})
  const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'})
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:30000})
  await p.getByRole('button',{name:'New survival'}).waitFor({timeout:45000})
  await p.waitForFunction(()=>document.querySelector('#offline')?.innerText==='Ready offline',{},{timeout:60000})
  await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:20000})
  const manifest=await p.evaluate(async()=>{
   const href=document.querySelector('link[rel="manifest"]').href,r=await fetch(href),m=await r.json(),icons=[]
   for(const i of m.icons||[]){const r=await fetch(new URL(i.src,href));icons.push({src:i.src,sizes:i.sizes,type:i.type,status:r.status})}
   const registration=await navigator.serviceWorker.ready,keys=await caches.keys(),details=[]
   for(const name of keys){const cache=await caches.open(name),requests=await cache.keys();let bytes=0;for(const req of requests){const r=await cache.match(req);bytes+=(await r.arrayBuffer()).byteLength}details.push({name,entries:requests.length,bytes})}
   return {secureContext:isSecureContext,manifestStatus:r.status,name:m.name,display:m.display,startURL:m.start_url,scope:m.scope||null,icons,serviceWorker:{controller:navigator.serviceWorker.controller?.scriptURL,state:registration.active?.state,scope:registration.scope},caches:details}
  })
  assert(manifest.secureContext&&manifest.manifestStatus===200&&manifest.icons.length>=2&&manifest.icons.every(i=>i.status===200)&&manifest.serviceWorker.state==='activated')
  await p.getByRole('button',{name:'New survival'}).tap();await p.getByRole('button',{name:'Move in'}).tap();await p.waitForFunction(()=>mode==='play')
  const before=await p.evaluate(()=>({name:g.name,position:g.p,day:dayNumber()}))
  await p.getByRole('button',{name:'Pack'}).tap();await p.getByRole('button',{name:'Save and exit'}).tap()
  await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:30000})
  await p.getByRole('button',{name:/Continue survival/}).tap();await p.waitForFunction(()=>mode==='play')
  const after=await p.evaluate(()=>({name:g.name,position:g.p,day:dayNumber(),glError:gl.getError()}))
  assert.equal(after.name,before.name);assert.equal(after.day,before.day);assert.deepEqual(after.position,before.position);assert.equal(after.glError,0);assert.deepEqual(errors,[])
  const report={tool:'actual Playwright / software WebGL Chromium',lighthousePwaCategory:'removed in modern Lighthouse; this explicit check is separate',...manifest,offlineContinue:{before,after,passed:true},limitations:'Loopback secure context and isolated desktop Chromium mobile emulation; native install prompt/physical iPhone home-screen behavior not assessed.'}
  fs.writeFileSync(path.join(out,'pwa-report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2))
 }finally{await b?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
