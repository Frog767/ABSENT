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
 await p.evaluate(()=>{g.p=[0,0];cx=cz=0;stream();g.foes=[];g.grace=90;g.quiet=true;play()})
 // Fixture placements isolate the precise actual roof edge. Observe the
 // real rendered roof array while delegating to the unmodified draw.
 await p.evaluate(()=>{const old=drawTownBuildings;window.__roofFrames=[];drawTownBuildings=(roof,m,view)=>{if(!m&&mode==='play')window.__roofFrames.push({roof:[...roof],co:view.co,si:view.si,ca:view.ca,sa:view.sa,offset:view.offset,p:g.p.slice(),cx:view.cx,cz:view.cz});return old(roof,m,view)};g.p=serviceCover.slice();cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;if(third)toggleView();play()})
 await p.waitForFunction(()=>window.__roofFrames.length>=3,{},{timeout:60000});await p.waitForTimeout(1200)
 const actual=await p.evaluate(()=>window.__roofFrames.at(-1));assert.equal(actual.offset,0);assert.equal(actual.roof[3],false);assert.equal(actual.roof[0],true)
 const physical=await p.evaluate(()=>({p:g.p.slice(),clear:clear(...g.p),cover:serviceCoverNear(),stock:serviceCoverStock(),hp:g.hp}));assert.ok(physical.clear&&physical.cover&&physical.hp===3);await p.screenshot({path:'/tmp/absent-387-clear-feet.png'})
 const oldWouldDraw=await p.evaluate(()=>{const [x,z]=sites[3],f=window.__roofFrames.at(-1);return !(Math.abs(x-f.cx)<4.7&&Math.abs(z-f.cz)<4.7||Math.abs((x-f.cx)-(z-f.cz))<6.3&&x+z-f.cx-f.cz>0&&x+z-f.cx-f.cz<8.7)})
 assert.equal(oldWouldDraw,true,'Must exercise the old missed roof boundary')
 // An actual switch to third person continues its original predicate.
 await tap('View');await p.waitForFunction(()=>window.__roofFrames.at(-1)?.offset>0,{},{timeout:60000});assert.ok(await p.evaluate(()=>third));await tap('View');await p.waitForFunction(()=>window.__roofFrames.at(-1)?.offset===0,{},{timeout:60000})
 await p.evaluate(()=>{g.p=[0,0];cx=cz=0;stream();g.foes=[];g.grace=90;play();window.__roofFrames=[]});await p.waitForFunction(()=>window.__roofFrames.length>=3,{},{timeout:60000});await p.waitForTimeout(900)
 assert.ok((await p.evaluate(()=>window.__roofFrames.at(-1).roof)).every(Boolean));await p.screenshot({path:'/tmp/absent-387-distant-roofs.png'});assert.deepEqual(errors,[])
 console.log('Fixture-assisted actual WebGL mobile roof-edge cutaway at real maintenance cover, old missed boundary, intact distant roofs and unchanged third-person switch passed.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
