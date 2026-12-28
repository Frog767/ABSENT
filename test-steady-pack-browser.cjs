const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=n=>p.getByRole('button',{name:n,exact:typeof n==='string'}).tap({timeout:20000})
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in');await tap('Pack')
 const tab=async n=>p.getByRole('tab',{name:n,exact:true}).tap({timeout:20000})
 const geometry=async()=>{const selectors=['.pack-shell','.pack-heading','.section-tabs','.action-dock'],v=p.viewportSize(),rows=[];for(const sel of selectors){const b=await p.locator(sel).boundingBox();assert.ok(b&&b.x>=0&&b.y>=0&&b.x+b.width<=v.width+.7&&b.y+b.height<=v.height+.7,JSON.stringify({sel,b,v}));rows.push(b)}return rows}
 const compare=(base,now)=>{for(let i=0;i<base.length;i++)for(const k of ['x','y','width','height'])assert.ok(Math.abs(base[i][k]-now[i][k])<=1.1,JSON.stringify({i,k,base:base[i],now:now[i]}))}
 const before=await p.evaluate(()=>[g.food,g.water,g.free.minutes,g.p.slice()])
 for(const size of [{width:390,height:844},{width:320,height:568},{width:844,height:390}]){
  await p.setViewportSize(size);await tab('Items');const base=await geometry()
  for(const name of ['Equipment','Condition','Field','More','Items']){await tab(name);compare(base,await geometry());assert.equal(await p.locator('.tab-panel:not([hidden])').count(),1);if(size.width===390&&['Field','More','Items'].includes(name))await p.screenshot({path:'/tmp/absent-280-pack-'+name.toLowerCase()+'.png'})}
  if(size.width===320){await tab('Condition');const body=await p.locator('.tab-body').evaluate(e=>({client:e.clientHeight,scroll:e.scrollHeight}));assert.ok(body.scroll>=body.client&&body.client>40)}
  console.log('Stable actual pack viewport',JSON.stringify({size,base}))
 }
 assert.deepEqual(await p.evaluate(()=>[g.food,g.water,g.free.minutes,g.p.slice()]),before);await tap('Resume');assert.deepEqual(errors,[])
 console.log('Actual mobile stable pack geometry across all five sections, portrait, compact portrait, landscape, scrollable body and unchanged resources passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
