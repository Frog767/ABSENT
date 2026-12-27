const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},button=p.getByRole('button',opts);if(!await button.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:20000})}}await button.tap({timeout:20000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in')
 const before=await p.evaluate(()=>{const b=g.free,k=b.kit,site=4,r=countyRoomAt(site),p=countyCotPoint(r);g.foes=[];g.grace=80;g.p=[p[0]+1,p[1]];cx=g.p[0];cz=g.p[1];b.countyDoors={[site]:{closed:true,wear:0}};g.hunger=g.thirst=0;g.scrap=1;b.fatigue=50;k.items.cotCloth1={type:'cloth',place:'pack',left:0};k.items.cotCloth2={type:'cloth',place:'pack',left:0};recalcKit();stream();play();countyRoomMenu(r);return b.minutes})
 await tap(/^Fit roadside cot/);assert.deepEqual(await p.evaluate(()=>{const r=countyRoomAt(4);return [g.free.countyCots[4],g.scrap,g.free.minutes,clear(...countyCotPoint(r)),countyCotRate(r)]}),[true,0,before+25,false,1.25])
 const fat=await p.evaluate(()=>g.free.fatigue);await tap('Rest 30 min');await tap('Rest here');assert.ok(Math.abs(await p.evaluate(()=>g.free.fatigue)-(fat-100/480*1.25*30))<.001)
 await tap('Leave');await p.waitForTimeout(250);await p.screenshot({path:'/tmp/absent-158-road-cot.png'});assert.equal(await p.evaluate(()=>gl.getError()),0)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/)
 assert.equal(await p.evaluate(()=>g.free.countyCots[4]),true);assert.equal(await p.evaluate(()=>countyCotRate(countyRoomAt(4))),1.25);assert.deepEqual(errors,[])
 console.log('Actual mobile regional cot fitting, finite material/time and collision, improved rest and offline regional ownership passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
