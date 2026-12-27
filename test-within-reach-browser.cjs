const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},target=p.getByRole('button',opts);if(!await target.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:20000})}}await target.tap({timeout:20000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in')
 const proof=await p.evaluate(()=>{g.p=[0,0];g.foes=[];g.grace=90;const k=g.free.kit;k.piles={};for(let i=1;i<=70;i++)k.piles['p'+i]={p:[100+i,100+(i%5)],stock:{water:1}};k.piles.p71={p:[.7,0],stock:{water:1}};k.piles.p72={p:[-.7,0],stock:{food:1}};k.piles.p73={p:[.2,0],stock:{water:1},cellar:true};k.serial=73;spatialPileDirty=true;const first=pileNear();return {first,dense:!!spatialPileNearest,water:g.water,stock:Object.keys(k.piles).length}})
 assert.deepEqual(proof,{first:'p71',dense:true,water:proof.water,stock:73})
 await p.evaluate(()=>play());await tap(/Bundle/);await tap(/Pick up clean water/)
 assert.deepEqual(await p.evaluate(()=>({id:pileNear(),water:g.water,removed:!g.free.kit.piles.p71})),{id:'p72',water:proof.water+1,removed:true})
 await p.getByRole('button',{name:/Pick up tinned/}).waitFor();await p.screenshot({path:'/tmp/absent-229-nearby.png'})
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.equal(await p.evaluate(()=>pileNear()),'p72');assert.equal(await p.evaluate(()=>g.water),proof.water+1);assert.deepEqual(errors,[])
 console.log('Actual mobile dense visible pile selection, same tie/layer, actual collection and index removal, offline reload passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
