// Dev-only local diagnostics. Node24+, install stats.js@0.17.0 spectorjs@0.9.33 web-vitals@6.2.3 here.
// Usage: ABSENT_BROWSER_DEPS=/path/to/browser-deps node browser-diagnostics.cjs /path/to/ABSENT output
const dep=name=>require(require.resolve(name,{paths:[process.env.ABSENT_BROWSER_DEPS||'/tmp/absent-browser']}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict'),crypto=require('crypto')
const root=path.resolve(process.argv[2]||'game'),out=path.resolve(process.argv[3]||'reports')
fs.mkdirSync(out,{recursive:true})
const mime={'.html':'text/html','.js':'application/javascript','.mp3':'audio/mpeg','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.webp':'image/webp'}
const server=http.createServer((req,res)=>{
 const n=new URL(req.url,'http://localhost').pathname.replace(/^\//,'')||'index.html',f=path.join(root,n)
 if(n==='__diag__/instrument.js'){res.setHeader('Content-Type','application/javascript');res.end(diagScript);return}
 if(n==='index.html'){res.setHeader('Content-Type','text/html');res.end(fs.readFileSync(f,'utf8').replace('</head>','<script src="/__diag__/instrument.js"></script></head>'));return}
 if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}
 res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)
})
const lib=(...p)=>fs.readFileSync(path.join(__dirname,'node_modules',...p),'utf8')
const withSpector=process.env.ABSENT_DIAG_NO_SPECTOR!=='1';
const diagScript=lib('stats.js','build','stats.min.js')+';\n'+(withSpector?lib('spectorjs','dist','spector.bundle.js')+';\n':'')+lib('web-vitals','dist','web-vitals.iife.js')+';\n'+`
   ;(()=>{window.__absDiag={frames:0,times:[],spectorCapture:null,vitals:{},captureErrors:[]};
   const d=window.__absDiag;
   if(typeof SPECTOR!=='undefined'){const spector=new SPECTOR.Spector();
   window.__absSpector=spector;
   spector.onCapture.add(c=>{d.spectorCapture=c});
   if(spector.onError?.add)spector.onError.add(e=>d.captureErrors.push(String(e)));
   spector.spyCanvases();}
   const stats=new Stats();window.__absStats=stats;
   stats.showPanel(0);stats.dom.id='absent-dev-stats';stats.dom.style.top='auto';stats.dom.style.bottom='0';stats.dom.style.left='0';stats.dom.style.zIndex='2147483647';
   document.addEventListener('DOMContentLoaded',()=>document.body.append(stats.dom),{once:true});
   const raf=window.requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>raf(t=>{
    const start=performance.now();stats.begin();
    try{return fn(t)}finally{stats.end();d.frames++;d.times.push(performance.now()-start);if(d.times.length>240)d.times.shift()}
   });
   const remember=m=>{d.vitals[m.name]={value:m.value,delta:m.delta,rating:m.rating,id:m.id,navigationType:m.navigationType,entryCount:m.entries.length}};
   for(const key of ['onCLS','onFCP','onINP','onLCP','onTTFB'])if(typeof webVitals[key]==='function')webVitals[key](remember,{reportAllChanges:true});})();
  `
const percentile=(a,p)=>a.length?a.slice().sort((a,b)=>a-b)[Math.floor((a.length-1)*p)]:null
;(async()=>{
 let browser;await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const url='http://127.0.0.1:'+server.address().port+'/'
 try{
  browser=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args.filter(s=>!['--disable-web-security','--allow-running-insecure-content'].includes(s)),headless:true,timeout:30000})
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'})
  let blocked=[]
  await ctx.route('**/*',route=>{const u=route.request().url();if(u.startsWith(url)||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();blocked.push(u);return route.abort()})
  const page=await ctx.newPage(),errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error('pageerror',e.message)})
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000})
  await page.getByRole('button',{name:'New survival'}).waitFor({timeout:45000})
  await page.getByRole('button',{name:'New survival'}).tap()
  await page.getByRole('button',{name:'Move in'}).tap()
  await page.waitForFunction(()=>mode==='play',{},{timeout:30000})
  await page.evaluate(()=>{__absDiag.times=[];__absDiag.frames=0;__absDiag.sampleStart=performance.now()})
  await page.waitForTimeout(Math.max(1000,Math.min(15000,+process.env.ABSENT_DIAG_SAMPLE_MS||2200)))
  const perf=await page.evaluate(()=>({frames:__absDiag.frames,times:__absDiag.times,elapsedMS:performance.now()-__absDiag.sampleStart,statsCanvases:[...document.querySelectorAll('#absent-dev-stats canvas')].map(c=>[c.width,c.height]),renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),mode,viewport:[W.width,W.height]}))
  assert.equal(perf.mode,'play');assert(perf.frames>0&&perf.statsCanvases.length>=2)
  const statsSummary={...perf,callbackTimesMS:undefined,times:undefined,observedFPS:perf.frames/perf.elapsedMS*1000,callbackMedianMS:percentile(perf.times,.5),callbackP95MS:percentile(perf.times,.95),instrumentedWithSpector:withSpector,tool:'stats.js 0.17.0 (actual begin/end per RAF and visible FPS panel)'}
  fs.writeFileSync(path.join(out,'stats-report.json'),JSON.stringify(statsSummary,null,2)+'\n');console.log('Stats',statsSummary)
  await page.screenshot({path:path.join(out,'stats-panel.png'),timeout:30000})
  // Capture a single actual game frame, with Spector's quick mode to avoid enormous texture dumps.
  if(withSpector)try{
   await page.evaluate(()=>{__absDiag.spectorCapture=null;__absSpector.captureCanvas(W,0,true,false)})
   await page.waitForFunction(()=>__absDiag.spectorCapture!==null,{},{timeout:30000})
   const capture=await page.evaluate(()=>{const c=__absDiag.spectorCapture;return JSON.stringify(c)})
   fs.writeFileSync(path.join(out,'spector-capture.json'),capture)
   const c=JSON.parse(capture),names={}
   for(const x of c.commands||[]){const n=x.name||x.functionName||x.commandName||'unknown';names[n]=(names[n]||0)+1}
   const draws=Object.entries(names).filter(([n])=>/^draw/i.test(n)).reduce((n,[,a])=>n+a,0)
   assert(c.commands?.length>0);assert(draws>0,'Spector capture has no actual GL draws')
   const rawTriangles=c.commands.filter(x=>x.name==='drawArrays'&&x.commandArguments?.[0]===4).map(x=>x.commandArguments[2])
   const vertices=rawTriangles.reduce((n,v)=>n+v,0),largest=Math.max(0,...rawTriangles)
   const summary={tool:'spectorjs 0.9.33',submittedTriangleVertices:vertices,submittedTriangles:vertices/3,largestDrawTriangles:largest/3,largestDrawVertexFraction:largest/(vertices||1),note:'Raw GL.TRIANGLES drawArrays count is vertices; divide by 3. Spector Primitives analyser may label vertex count as triangles.',canvas:c.canvas,commandCount:c.commands.length,drawCalls:draws,commands:names,analyses:c.analyses,frameMemory:c.frameMemory,captureBytes:Buffer.byteLength(capture),captureSHA256:crypto.createHash('sha256').update(capture).digest('hex')}
   fs.writeFileSync(path.join(out,'spector-report.json'),JSON.stringify(summary,null,2)+'\n');console.log('Spector',JSON.stringify({commandCount:summary.commandCount,drawCalls:draws,commands:names}))
  }catch(e){fs.writeFileSync(path.join(out,'spector-error.txt'),String(e));console.error('Spector unavailable',e.message)}
  // A real input interaction commits LCP/INP. No sendBeacon/fetch/analytics reporting.
  await page.getByRole('button',{name:'Pack'}).tap()
  await page.getByRole('button',{name:'Resume'}).tap()
  await page.waitForTimeout(1500)
  const vitals=await page.evaluate(()=>({metrics:__absDiag.vitals,observerTypes:PerformanceObserver.supportedEntryTypes,nav:performance.getEntriesByType('navigation').map(e=>({type:e.type,responseStart:e.responseStart,domContentLoadedEventEnd:e.domContentLoadedEventEnd}))}))
  assert(vitals.metrics.FCP||vitals.metrics.TTFB,'no actual web-vitals callbacks')
  const vitalsReport={tool:'web-vitals 6.2.3',...vitals,notReported:['CLS','FCP','INP','LCP','TTFB'].filter(k=>!vitals.metrics[k]),instrumentedWithSpector:withSpector,externalRequestsBlocked:blocked,indexSHA256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'),pageErrors:errors}
  fs.writeFileSync(path.join(out,'web-vitals-report.json'),JSON.stringify(vitalsReport,null,2)+'\n');console.log('Web Vitals',JSON.stringify(vitalsReport.metrics))
  assert.equal(errors.length,0)
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
