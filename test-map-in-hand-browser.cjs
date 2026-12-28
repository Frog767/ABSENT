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
 const state=()=>p.evaluate(()=>({p:g.p.slice(),minute:g.free.minutes,route:g.free.localWalk||null}))
 await tap('Map');await tap(/GARAGE ·/);await tap('Map')
 const route=await state();assert.equal(route.route,'point-2')
 const bounds=()=>p.evaluate(()=>{const items=document.querySelector('#ui.map .choices'),r=e=>{const {left,top,right,bottom,width,height}=e.getBoundingClientRect();return {left,top,right,bottom,width,height}},chart=document.querySelector('.town-map-intro svg'),dock=document.querySelector('.town-map-dock button');const rects={chart:r(chart),dock:r(dock),choices:r(items),panel:r(items.parentElement)};return {...rects,scroll:items.scrollTop,scrollHeight:items.scrollHeight,clientHeight:items.clientHeight,w:innerWidth,h:innerHeight}})
 const verify=({chart,dock,choices,panel,scrollHeight,clientHeight,w,h})=>{for(const [name,r] of Object.entries({chart,dock,choices})){assert.ok(r.left>=0&&r.right<=w+1&&r.top>=0&&r.bottom<=h+1,name+' outside screen '+JSON.stringify(r));assert.ok(r.top>=panel.top-1&&r.bottom<=panel.bottom+1,name+' clipped by panel '+JSON.stringify(r))}assert.ok(dock.height>=44&&chart.height>=100&&clientHeight>=76)}
 let portrait=await bounds();verify(portrait);await p.screenshot({path:'/tmp/absent-257-map-portrait.png'})
 const oldCoords=await p.locator('[data-town-route]').getAttribute('points')
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(400)
 const landscape=await bounds();verify(landscape);assert.ok(landscape.chart.right<landscape.choices.left&&landscape.scrollHeight>landscape.clientHeight,JSON.stringify(landscape))
 await p.screenshot({path:'/tmp/absent-257-map-landscape.png'})
 // Touch scrolling the real destinations does not move the chart or dock.
 const sc=landscape.choices,client=await ctx.newCDPSession(p),sx=sc.left+sc.width*.5,sy=sc.bottom-22
 await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:sx,y:sy,id:1}]})
 for(let i=1;i<=8;i++){await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:sx,y:sy-i*(sc.height-40)/8,id:1}]});await p.waitForTimeout(40)}
 await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(400)
 const after=await bounds();assert.ok(after.scroll>landscape.scroll+20,JSON.stringify(after));assert.deepEqual(after.chart,landscape.chart);assert.deepEqual(after.dock,landscape.dock);assert.equal(await p.locator('[data-town-route]').getAttribute('points'),oldCoords)
 assert.equal((await state()).route,'point-2');await p.screenshot({path:'/tmp/absent-257-map-scrolled.png'})
 await tap(/PANEL ·/);assert.equal((await state()).route,'point-6');await tap('Map');await tap('Return');assert.equal((await state()).route,'point-6')
 // Swapping back to portrait still keeps Return visible and works.
 await p.setViewportSize({width:390,height:844});await tap('Map');verify(await bounds());await tap('Return')
 assert.deepEqual(errors,[]);console.log('Map in Hand: real portrait/landscape chart and dock fully visible, CDP touch scrolling isolated, hidden destination reachable, stable route and Return passed.',{portrait,landscape,afterScroll:after.scroll})
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
