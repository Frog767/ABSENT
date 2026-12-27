const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');if(f.endsWith('/index.html'))return res.end(fs.readFileSync(f,'utf8').replace('<head>','<head><script src="tools/final-expansion/webgl-lint.js" data-gman-debug-helper=\'{"maxDrawCalls":3000,"throwOnError":false}\'></script>'));fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[],lint=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/WebGL|gl\.|uniform|texture|buffer/i.test(m.text()))lint.push(m.text().slice(0,1000))})
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/'
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000})
 assert(await p.evaluate(()=>!!gl.getExtension('GMAN_debug_helper')))
 await p.getByRole('button',{name:'New survival'}).tap();await p.getByRole('button',{name:'Move in'}).tap();await p.waitForTimeout(1800)
 const result=await p.evaluate(()=>{const ext=gl.getExtension('GMAN_debug_helper');return {mode,draws:ext.getAndResetRedundantCallInfo(),glError:gl.getError()}})
 assert.equal(result.mode,'play');assert.equal(result.glError,0);assert.deepEqual(errors,[])
 // Deliberate illegal enum in isolated fresh context proves actual instrumentation.
 const negative=await p.evaluate(()=>{const c=document.createElement('canvas'),test=c.getContext('webgl'),ext=test.getExtension('GMAN_debug_helper');ext.setConfiguration({throwOnError:true});try{test.enable(0xdead);return false}catch(e){return /enable|INVALID_ENUM/.test(String(e))}})
 assert.equal(negative,true)
 const report={mode:result.mode,glError:result.glError,lintCount:lint.length,distinctDiagnostics:[...new Set(lint)].slice(0,12),redundantCalls:result.draws,negativeControl:negative}
 fs.writeFileSync(path.join(root,'tools/final-expansion/webgl-report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report))
 assert.equal(lint.length,0,'Unexpected diagnostics in actual initial survival scene')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
