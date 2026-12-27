const path=require('path'),fs=require('fs'),http=require('http'),assert=require('assert/strict')
const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default,{chromium:pw}=dep('playwright-core')
const root=__dirname
const server=http.createServer((req,res)=>{const f=path.resolve(root,new URL(req.url,'http://localhost').pathname.slice(1));if(!f.startsWith(root+'/')||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end()}res.setHeader('Content-Type',path.extname(f)==='.html'?'text/html':'application/javascript');fs.createReadStream(f).pipe(res)})
;(async()=>{
 const {defaults,simulate}=await import('./survival-model.mjs')
 assert.equal(simulate(defaults).hunger,34.36);assert.equal(simulate(defaults).thirst,37.6);assert.equal(simulate(defaults).condition,2)
 assert.equal(simulate({...defaults,hunger:100,thirst:100,fatigue:100,minutes:2400}).staminaCap,45)
 assert.equal(simulate({...defaults,resting:true,minutes:480}).fatigue,0)
 assert.equal(simulate({...defaults,guardReady:true,rainfall:0.7}).condition,3)
 assert.equal(simulate({...defaults,guardReady:true,rainfall:0.71}).condition,2)
 assert.equal(simulate({...defaults,rainfall:.8,nights:3}).condition,0)
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b
 try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args.filter(s=>!['--disable-web-security','--allow-running-insecure-content'].includes(s)),headless:true,timeout:30000})
 const p=await b.newPage({viewport:{width:390,height:844},acceptDownloads:true}),errors=[],externalRequests=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('request',req=>{if(!req.url().startsWith('http://127.0.0.1:')&&!req.url().startsWith('blob:'))externalRequests.push(req.url())})
 await p.goto('http://127.0.0.1:'+server.address().port+'/tuning.html')
 const result=()=>p.locator('#export').textContent().then(JSON.parse)
 await p.locator('#export').filter({hasText:'hungerRate'}).waitFor()
 assert.equal((await result()).parameters.hungerRate,.078)
 const field=p.locator('.tp-lblv').filter({hasText:'Hunger rate/min'}).locator('input')
 console.log('binding count',await field.count())
 await field.fill('0.200');await field.press('Enter')
 assert.equal((await result()).parameters.hungerRate,.2)
 assert.equal((await result()).projection.hunger,49)
 const reset=p.getByRole('button',{name:'Reset game defaults'});await reset.click()
 assert.equal((await result()).parameters.hungerRate,.078)
 const download=p.waitForEvent('download');await p.getByRole('button',{name:'Download JSON'}).click();const file=await download
 assert.equal(file.suggestedFilename(),'absent-tuning-proposal.json')
 assert.equal(JSON.parse(fs.readFileSync(await file.path(),'utf8')).parameters.thirstRate,.105)
 assert.deepEqual(errors,[]);assert.deepEqual(externalRequests,[])
 assert.deepEqual(await p.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0])
 console.log('Tweakpane rendered UI: rate edit, projection, reset, JSON download and no storage or external network passed.')
 }finally{await b?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
