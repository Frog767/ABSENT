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

 // The compact plan shares the same current facts and guarded actions with
 // the original full plan. Both are visible in narrow portrait view.
 await p.evaluate(()=>{g.p=[-8,-8.4];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;g.hunger=90;g.thirst=20;g.food=1;g.water=1;const b=g.free;b.filter=true;b.security={condition:1,door:{closed:true,wear:0}};b.len={work:true};fieldPack()})
 const before=await p.evaluate(()=>JSON.stringify(g));await tap('Field brief');await p.getByRole('heading',{name:'Suggested next step',exact:true}).waitFor();await p.getByText('Eat or drink',{exact:true}).waitFor()
 async function check(size){await p.setViewportSize(size);await p.waitForTimeout(200);const q=await p.evaluate(()=>{const body=document.querySelector('.compact-field-brief'),s=body.closest('.field-report-shell');return {w:innerWidth,h:innerHeight,body:body.getBoundingClientRect().toJSON(),scroll:body.scrollWidth,client:body.clientWidth,shell:s.getBoundingClientRect().toJSON()}});assert.ok(q.scroll<=q.client+1&&q.body.left>=-1&&q.body.right<=q.w+1&&q.shell.bottom<=q.h+1,JSON.stringify(q));await p.screenshot({path:'/tmp/absent-429-brief-'+size.width+'.png'});return q}
 const portrait=await check({width:390,height:844}),small=await check({width:320,height:568});assert.equal(await p.evaluate(()=>JSON.stringify(g)),before)
 await tap('Full field plan');await p.getByRole('heading',{name:'Where you are',exact:true}).waitFor();assert.equal(await p.evaluate(()=>JSON.stringify(g)),before);await tap('Brief view');await tap(/^Eat one sealed meal/);await p.getByRole('heading',{name:'Suggested next step',exact:true}).waitFor();assert.deepEqual(await p.evaluate(()=>({food:g.food,hunger:g.hunger})),{food:0,hunger:25});assert.deepEqual(errors,[])
 console.log('Actual mobile Pocket Field Plan, 390/320 portrait, full plan toggle, no view mutation and original priority action passed.',JSON.stringify({portrait,small}))
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
