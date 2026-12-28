const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=n=>p.getByRole('button',{name:n,exact:typeof n==='string'}).tap({timeout:20000})
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in')
 // Initial obstruction positions are deliberate geometry fixtures; all
 // menu checks and clear open/close operations use actual mobile controls.
 await p.evaluate(()=>{const b=g.free;b.security={condition:2,door:{closed:false,wear:0}};g.p=[-8,-6.2];cx=-8;cz=-6.2;g.foes=[{p:[-8,-5.07],hp:1,id:0,angle:0,home:[-8,-4.5],wait:999,alert:0}];g.grace=90;stream();redPineDoorMenu()})
 let blocked=p.getByRole('button',{name:'Doorway obstructed · Cannot close',exact:true});assert.ok(await blocked.isDisabled());await p.getByText(/Another physical obstruction occupies the doorway/).waitFor();await p.screenshot({path:'/tmp/absent-363-other-obstruction.png'});assert.equal(await p.evaluate(()=>redPineDoorState().closed),false)
 await p.evaluate(()=>{g.foes=[];g.p=[-8,-5.11];redPineDoorMenu()});assert.ok(await p.getByRole('button',{name:'Step clear to close',exact:true}).isDisabled());await p.getByText(/You are in the doorway/).waitFor();await p.screenshot({path:'/tmp/absent-363-self-obstruction.png'});
 await p.evaluate(()=>{g.p=[-8,-6.2];redPineDoorMenu()});await tap('Close diner door');assert.equal(await p.evaluate(()=>redPineDoorState().closed),true);assert.equal(await p.evaluate(()=>clear(...redPineDoorPoint)),false);
 await p.evaluate(()=>{g.p=[-8.75,-5.85];redPineDoorMenu()});assert.ok(await p.getByRole('button',{name:'Step clear to open',exact:true}).isDisabled());await p.evaluate(()=>{g.p=[-8,-6.2];redPineDoorMenu()});await tap('Open diner door');assert.equal(await p.evaluate(()=>redPineDoorState().closed),false);assert.equal(await p.evaluate(()=>clear(...redPineDoorPoint)),true);assert.deepEqual(errors,[])
 console.log('Fixture-assisted actual mobile separate self/other obstruction labels and original physical closed/open collision passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
