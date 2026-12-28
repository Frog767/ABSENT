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
 await p.evaluate(()=>{g.p=[-8,-7];cx=-8;cz=-7;g.foes=[];g.grace=80;g.scrap=12;g.parts=3;stream();hud()})
 await tap(/^Diner/);await p.getByRole('tab',{name:'Upgrades',exact:true}).tap();await tap(/^Perimeter/);await tap(/^Build watch post/);await tap(/^Fit diner door/);assert.deepEqual(await p.evaluate(()=>[g.scrap,g.parts,redPineDoorState().closed]),[8,2,false])
 await tap('Back to diner');await tap('Step away');const [x,z]=await p.evaluate(()=>redPineDoorPoint);const at=delta=>p.evaluate(([x,z,delta])=>{g.p=[x,z+delta];cx=x;cz=z+delta;g.foes=[];g.cool=0;g.evade=0;g.grace=80;stream();hud()},[x,z,delta])
 await at(-1.2);await tap(/^Diner door/);await tap('Close diner door');assert.deepEqual(await p.evaluate(()=>[clear(...redPineDoorPoint),sight([-8,-6.3],[-8,-3.9])]),[false,false]);await p.screenshot({path:'/tmp/absent-349-diner-door-closed.png'})
 const visual=await p.evaluate(()=>{
  const art=redPineDoorArt,old=d=>{const x=-8,z=-5.07;for(const side of [-1,1])box(x+side*.96,z,.22,.12,.18,2.03,0x473c31,MAT.weatheredTimber);const a=d.closed?x:x-.91,c=d.closed?z:z-.91,W=d.closed?1.84:.10,L=d.closed?.10:1.84;box(a,c,.24,W,L,1.95,0x655441,MAT.weatheredTimber);for(let i=0;i<3;i++)box(a,c,.47+i*.63,W+.035,L+.035,.09,0x343b36,MAT.rustShutter);box(d.closed?a+.68:a+.07,d.closed?c-.07:c-.68,1.14,.14,.12,.12,0x9a9d87)}
  const original=JSON.stringify(g),savedV=v,savedCursor=cursor
  v=[];cursor=-1;old(redPineDoorState());const oldVertices=v.length/6;v=[];cursor=-1;art(redPineDoorState());const currentVertices=v.length/6;v=savedV;cursor=savedCursor
  return {oldVertices,currentVertices,stateSame:JSON.stringify(g)===original,error:gl.getError()}
 })
 assert.equal(visual.oldVertices,252);assert.equal(visual.currentVertices,1368);assert.equal(visual.stateSame,true);assert.equal(visual.error,0);console.log('Actual browser dynamic door mesh',visual)
 await at(1.2);await tap(/^Diner door/);await tap('Open diner door');assert.equal(await p.evaluate(()=>clear(...redPineDoorPoint)),true);await p.screenshot({path:'/tmp/absent-349-diner-door-open.png'})
 await at(0);await tap(/^Diner door/);assert.equal(await p.getByRole('button',{name:'Step clear to close'}).isDisabled(),true);await tap('Step away')
 await at(-1.2);await tap(/^Diner door/);await tap('Close diner door')
 await p.evaluate(()=>{const [x,z]=redPineDoorPoint;const f={p:[x,z+1.02],home:[x,z+5],angle:0,hp:2,id:0,wait:0,alert:5.5,seen:g.p.slice()};g.foes=[f];for(let i=0;i<9;i++)infected(f,.1);g.foes=[];hud()})
 assert.equal(await p.evaluate(()=>redPineDoorState().wear),1);await tap(/^Diner door/);await tap(/^Repair diner door/);assert.deepEqual(await p.evaluate(()=>[g.scrap,redPineDoorState().wear,redPineDoorState().closed]),[7,0,true])
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.deepEqual(await p.evaluate(()=>[redPineDoorState().closed,clear(...redPineDoorPoint),g.scrap]),[true,false,7]);assert.deepEqual(errors,[])
 console.log('Actual mobile Red Pine watch construction, physical door fit/close/open, occupancy, observed damage, finite repair and offline reload passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
