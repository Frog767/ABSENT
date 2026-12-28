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
 // Establish actual pressure in the local road geometry; all observed
 // route menu choices and the optional compass bearing use mobile taps.
 await p.evaluate(()=>{const r=countyRoomAt(6);g.p=[r.x,r.front-1.2];cx=g.p[0];cz=g.p[1];stream();g.grace=90;g.cool=g.evade=0;g.foes=[{p:[g.p[0]+3,g.p[1]],home:[g.p[0]+3,g.p[1]],hp:2,visiblePlayer:true,alert:3,id:0,angle:0,wait:999}];travel(0)})
 await p.getByText('No time to leave',{exact:true}).waitFor();await p.getByText(/The mapped Nine Pines road/).waitFor();assert.equal(await p.getByRole('button',{name:'Travel now',exact:true}).count(),0);const before=await p.evaluate(()=>({p:g.p.slice(),time:g.free.minutes,hp:g.hp,food:g.food,water:g.water}));await p.screenshot({path:'/tmp/absent-372-blocked-road.png'});await tap(/^Mark local road/)
 const marked=await p.evaluate(()=>({p:g.p.slice(),time:g.free.minutes,hp:g.hp,food:g.food,water:g.water,pin:g.pin}));assert.equal(marked.pin,6);assert.deepEqual(marked.p,before.p);assert.ok(marked.time-before.time<2);assert.equal(marked.hp,before.hp);assert.equal(marked.food,before.food);assert.equal(marked.water,before.water)
 await p.evaluate(()=>{g.cool=1;travel(0)});await p.getByText(/Finish your current action/).waitFor();assert.equal(await p.getByRole('button',{name:'Travel now',exact:true}).count(),0);await tap('Back to county map');await p.getByText('County routes',{exact:true}).waitFor();assert.deepEqual(errors,[])
 console.log('Fixture-assisted actual mobile blocked travel, current mapped road compass and original denial, no teleport or stock mutation passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
