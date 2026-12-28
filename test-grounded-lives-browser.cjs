const dep=name=>require(require.resolve(name,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict')
const root=path.resolve(process.argv[2]||__dirname)
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.png':'image/png','.mp3':'audio/mpeg','.woff2':'font/woff2'})[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:60000});const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});const p=await ctx.newPage(),err=[];p.on('pageerror',e=>err.push(e.message))
 await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'})
 await p.getByRole('button',{name:'New county sandbox'}).tap();await p.getByRole('button',{name:'Move in'}).tap();await p.waitForFunction(()=>mode==='play')
 // Fixed actual scene comparison: visible ordinary Cal, two living infected,
 // one fallen infected, with actual WebGL and identical camera and clock.
 const q=await p.evaluate(()=>{
  third=false;manualView='iso';g.p=[-1,0];cx=g.p[0];cz=g.p[1];g.free.minutes=720;g.free.rounds[0]=0;g.free.watch={site:0,offset:0,angle:0,stride:0,walk:0,shift:0,until:0,calm:0};g.quiet=true;walking=false;g.t=0;clock=3;last=1000;paintAfter=0;yaw=Math.PI;resize();window.requestAnimationFrame=()=>0
  const seed=g.foes[0];g.foes=[{...seed,id:0,p:[2,0],hp:2},{...seed,id:1,p:[0,2],hp:2},{...seed,id:2,p:[-1,2],hp:0,fall:0}]
  frame(1000)
  const contacts=actorShadowContacts.map(q=>[q.x,q.z]),slots=Array.from({length:4},(_,j)=>Array.from(gl.getUniform(prog,loc('feet['+j+']'))))
  const state=JSON.stringify({p:g.p,foes:g.foes,free:g.free}),gpu=gl.drawArrays.bind(gl);let draws=0,verts=0;gl.drawArrays=(...args)=>{draws++;verts+=args[2];return gpu(...args)}
  const original=finishActorShadows
  const render=old=>{
   finishActorShadows=old?function(){original();for(let j=0;j<4;j++){const f=g.foes[j];gl.uniform2f(loc('feet['+j+']'),...(f?f.p:[-9999,-9999]))}}:original
   clock=3;last=1000;paintAfter=0;draws=verts=0;frame(1000);gl.finish();return {draws,verts,pixels:W.toDataURL('image/png')}
  }
  const before=render(true),after=render(false);finishActorShadows=original;gl.drawArrays=gpu
  return {contacts,slots,cal:traveler(),before:{draws:before.draws,verts:before.verts},after:{draws:after.draws,verts:after.verts},changed:before.pixels!==after.pixels,unchanged:state===JSON.stringify({p:g.p,foes:g.foes,free:g.free}),error:gl.getError()}
 })
 console.log('Actual County frame',JSON.stringify(q));assert.equal(q.error,0);assert.ok(q.contacts.some(r=>r[0]===q.cal[0]&&r[1]===q.cal[1]));assert.ok(q.contacts.some(r=>r[0]===2&&r[1]===0));assert.ok(!q.contacts.some(r=>r[0]===-1&&r[1]===2));assert.deepEqual(q.before,q.after);assert.equal(q.changed,true);assert.equal(q.unchanged,true);for(let i=0;i<q.contacts.length;i++)assert.ok(q.slots[i].every((x,j)=>Math.abs(x-q.contacts[i][j])<.001));assert.deepEqual(err,[])
 await p.screenshot({path:'/tmp/absent-332-grounding.png'})
 // Actual legacy render still writes first four original foe slots.
 const legacy=await p.evaluate(()=>{create(true);start(true);g.p=[0,0];g.foes=[{...g.foes[0],id:0,p:[3,1],hp:0}];last=1000;paintAfter=0;frame(1000);return {active:actorShadowGathering,contactCount:actorShadowContacts.length,slot:Array.from(gl.getUniform(prog,loc('feet[0]'))),error:gl.getError()}})
 assert.deepEqual(legacy,{active:false,contactCount:0,slot:[3,1],error:0});assert.deepEqual(err,[])
 console.log('PASS actual mobile WebGL ground-contact pixel change, exact visible living companion slots, no added draws/vertices or simulation mutation, legacy original slot parity.')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
