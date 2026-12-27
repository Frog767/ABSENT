const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},button=p.getByRole('button',opts);if(!await button.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:45000})}}await button.tap({timeout:45000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in')
 const proof=await p.evaluate(()=>{const b=g.free,k=b.kit;k.items={};k.slots={};recalcKit();g.p=[0,0];g.foes=[];g.grace=90;g.hunger=g.thirst=0;let t=-1,w=0
 for(let i=0;i<180*1440;i+=15){let mid=i+7.5,wind=countyWindCooling(mid),temp=climateProfile(mid).temperature,wet=(temp-6.5)/.045;if(wind>1.2&&wet>10&&wet<70){t=i;w=wet;break}}
 if(t<0)throw Error('No windy fixture')
 b.minutes=t;b.wetness=w;b.coldStrain=35;const windy=exposedComfort(t+7.5,w,false,false),forecast=weatherWindowRows()[0]
 const old=countyWindCooling;countyWindCooling=()=>0;const calm=exposedComfort(t+7.5,w,false,false),without=thermalAfter(35,w,t,t+15,false,false,false);countyWindCooling=old
 const withWind=thermalAfter(35,w,t,t+15,false,false,false),protectedWind=countyWindCooling(t+7.5,true)
 stream();play();nutritionMenu();return {t,w,windy,calm,forecast,without,withWind,protectedWind}})
 assert.ok(proof.windy.cold&&!proof.calm.cold&&proof.windy.wind>1.2&&proof.withWind>proof.without&&proof.protectedWind<proof.windy.wind,JSON.stringify(proof))
 await p.getByText(/Exposed wind cooling/).waitFor();await p.getByText('Cold exposure',{exact:true}).waitFor();await p.screenshot({path:'/tmp/absent-244-wind-report.png'})
 await tap('Weather window · Next 3 hours');const row=p.locator('.forecast-card').first();assert.ok((await row.innerText()).includes('Cold strain '+Math.round(proof.forecast.cold)+'%'))
 await p.evaluate(()=>advanceField(30,1,false,true));const actual=await p.evaluate(()=>({cold:g.free.coldStrain,wet:g.free.wetness}));assert.ok(Math.abs(actual.cold-proof.forecast.cold)<.001&&Math.abs(actual.wet-proof.forecast.wet)<.001,JSON.stringify(actual))
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);const resumed=await p.evaluate(()=>({cold:g.free.coldStrain,wet:g.free.wetness}));assert.ok(Math.abs(resumed.cold-actual.cold)<.1&&Math.abs(resumed.wet-actual.wet)<.1);assert.deepEqual(errors,[])
 console.log('Actual mobile wind exposure, oilskin reduction, field report, exact elapsed forecast and offline saved condition passed.',proof,actual)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
