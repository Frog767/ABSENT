const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=n=>p.getByRole('button',{name:n,exact:typeof n==='string'}).tap({timeout:20000})
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await p.getByLabel('Starting location').selectOption({label:'Orchard road'});await tap('Move in')
 // Geometry fixtures only for the obstruction positions. Actual menu
 // buttons exercise the unchanged operation and offline storage.
 const setup=(kind,who)=>p.evaluate(({kind,who})=>{const r=countyRoomAt(1),h=countyHatchPoint(r),point=kind==='door'?[r.x,r.front]:h,clearPoint=kind==='door'?[r.x,r.front+1.2]:[h[0]+.9,h[1]];
 g.p=who==='self'?point:clearPoint;cx=g.p[0];cz=g.p[1];g.foes=who==='other'?[{p:point,hp:1,id:0,angle:0,home:point,wait:999,alert:0}]:[];g.grace=90;stream();kind==='door'?countyDoorMenu(r):countyHatchMenu(r)}, {kind,who})
 await setup('door','other');assert.ok(await p.getByRole('button',{name:'Doorway obstructed · Cannot close',exact:true}).isDisabled());await p.getByText(/Another physical obstruction occupies the doorway/).waitFor();await p.screenshot({path:'/tmp/absent-369-county-obstruction.png'});
 await setup('door','self');assert.ok(await p.getByRole('button',{name:'Step clear to close',exact:true}).isDisabled());await p.getByText(/You are in the doorway/).waitFor()
 await setup('door','clear');await tap('Close door');assert.equal(await p.evaluate(()=>countyDoorState(countyRoomAt(1)).closed),true)
 await setup('hatch','other');assert.ok(await p.getByRole('button',{name:'Hatch obstructed · Cannot open',exact:true}).isDisabled());await p.getByText(/Another physical obstruction occupies the hatch opening/).waitFor()
 await setup('hatch','clear');await tap('Slide hatch open from inside');assert.equal(await p.evaluate(()=>countyHatchState(countyRoomAt(1)).open),true)
 await setup('hatch','self');assert.ok(await p.getByRole('button',{name:'Step clear to shut hatch',exact:true}).isDisabled())
 await setup('hatch','clear');await tap('Slide hatch shut');assert.equal(await p.evaluate(()=>countyHatchState(countyRoomAt(1)).open),false)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 assert.deepEqual(await p.evaluate(()=>[countyDoorState(countyRoomAt(1)).closed,countyHatchState(countyRoomAt(1)).open]),[true,false]);assert.deepEqual(errors,[])
 console.log('Fixture-assisted actual mobile county door and hatch obstruction, clear real operations and offline save passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
