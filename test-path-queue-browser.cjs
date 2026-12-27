const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),root=path.resolve(process.argv[2]||__dirname)
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/',tap=async n=>{const opts={name:n,exact:typeof n==='string'},target=p.getByRole('button',opts);if(!await target.count()){const hidden=p.getByRole('button',{...opts,includeHidden:true});if(await hidden.count()){const i=await hidden.first().evaluate(e=>e.closest('[data-tab-panel]')?.dataset.tabPanel);if(i!=null)await p.locator('[data-tab="'+i+'"]').tap({timeout:45000})}}await target.tap({timeout:45000})}
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await tap('New county sandbox');await tap('Move in')
 const proof=await p.evaluate(()=>{
  let oldComparisons=0,newComparisons=0;const less=detourQueueLess
  detourQueueLess=(a,b)=>{newComparisons++;return less(a,b)}
  const original=(a,b)=>{const open=[{p:a,n:0}],used=new Set();let best=open[0];for(let i=0;i<230&&open.length;i++){let idx=0;for(let j=1;j<open.length;j++){oldComparisons++;if(open[j].cost<open[idx].cost)idx=j}let cur=open.splice(idx,1)[0],p=cur.p;if(dist(p,b)<dist(best.p,b))best=cur;if(i&&sight(p,b)){best=cur;break}for(let [x,z] of [[1,0],[-1,0],[0,-1],[0,1]]){let q=[p[0]+x*.5,p[1]+z*.5],id=Math.round(q[0]*2)+','+Math.round(q[1]*2);if(used.has(id)||!clear(...q))continue;used.add(id);open.push({p:q,prev:cur,n:cur.n+1,cost:cur.n*.5+dist(q,b)*1.16})}}while(best.prev&&!sight(a,best.p))best=best.prev;if(dist(best.p,a)<.12){const alternate=boxedDetour(a,b);if(alternate)return alternate}return best.p.slice()}
  let checks=0,points=[];for(let x=-29;x<=29;x+=1.5)for(let z=-14;z<=14;z+=1.5)if(clear(x,z))points.push([x,z])
  for(let i=0;i<points.length&&checks<60;i++){const a=points[i],b=points[(i*137+97)%points.length];if(dist(a,b)<3||dist(a,b)>24||sight(a,b))continue;const old=original(a,b),next=detour(a,b);if(dist(old,next)>1e-9)throw Error('Route changed '+JSON.stringify({a,b,old,next}));checks++}
  detourQueueLess=less
  const heap=[];for(let i=0;i<7;i++)detourQueuePush(heap,{cost:i%2,order:i});const order=[];while(heap.length)order.push(detourQueuePop(heap).order)
  return {checks,oldComparisons,newComparisons,order}
 })
 assert.ok(proof.checks===60&&proof.newComparisons<proof.oldComparisons*.85&&proof.order.join(',')==='0,2,4,6,1,3,5',JSON.stringify(proof))
 await p.evaluate(()=>{save();menu()});await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:60000});await tap(/Continue sandbox/);assert.equal(await p.evaluate(()=>typeof detourQueuePop),'function');assert.equal(await p.evaluate(()=>ABSENT_INFECTED_BUILD),await p.evaluate(()=>ABSENT_BUILD_ID));assert.deepEqual(errors,[])
 console.log('Actual mobile blocked route parity, fewer frontier comparisons, stable ties and coherent offline AI passed.',proof)
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
