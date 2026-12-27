const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)})
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=n=>p.getByRole('button',{name:n,exact:true}).tap({timeout:20000})
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New survival');await tap('Move in')
 const view=async(pos,label)=>{await p.evaluate(pos=>{g.p=pos;g.foes=[];stream();play()},pos);await p.waitForTimeout(350);assert.equal(await p.evaluate(()=>gl.getError()),0);await p.screenshot({path:'/tmp/absent-072-'+label+'.png'})}
 await view([-8,-7.1],'diner');await view([-8,8],'garage');await view([8,-8],'clinic');await view([8,8],'relay');await view([-22,-8],'house1');await view([-22,8],'house2')
 await view([-10.2,7.2],'streetgarage');await view([8.6,5.1],'streetrelay');await view([8.7,-4.8],'streetclinic')
 const expected=await p.evaluate(()=>[...Object.keys(ABSENTFifthInteriors),...Object.keys(ABSENTFifthStreet)].sort());await p.waitForFunction(expected=>expected.every(n=>fifthUsed.has(n)),expected,{timeout:30000});const used=await p.evaluate(()=>[...fifthUsed].sort());assert.deepEqual(used,expected);assert.equal(used.length,18)
 const vertices=await p.evaluate(()=>land.n);assert.ok(vertices<550000,'bounded static geometry '+vertices)
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await p.getByRole('button',{name:/Continue survival/}).tap();await p.waitForFunction(()=>typeof ABSENTFifthInteriors==='object'&&typeof ABSENTFifthStreet==='object');assert.equal(await p.evaluate(()=>gl.getError()),0);assert.deepEqual(errors,[])
 console.log('18 native fitted source models drawn, bounded static vertices '+vertices+', mobile scene and offline passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
