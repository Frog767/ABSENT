const path = require('path'), fs = require('fs'), http = require('http'), assert = require('assert')
const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const {chromium:pw}=dep('playwright-core'), chromium=dep('@sparticuz/chromium').default, axe=require('axe-core')
const root=path.resolve(process.argv[2]||path.join(__dirname,'../..')), output=process.argv[3]||'audit.json'
const mime={'.html':'text/html','.js':'application/javascript','.png':'image/png','.svg':'image/svg+xml','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=http.createServer((req,res)=>{let f=path.resolve(root,new URL(req.url,'http://localhost').pathname.replace(/^\/ABSENT\//,'')||'index.html');if(!f.startsWith(root+'/')||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end()}res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)})
;(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let b;try{
 b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args.filter(s=>!['--disable-web-security','--allow-running-insecure-content'].includes(s)),headless:true,timeout:30000})
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'})
 const p=await ctx.newPage(), errors=[], audits=[]
 p.on('pageerror',e=>errors.push(e.message))
 const url='http://127.0.0.1:'+server.address().port+'/ABSENT/'
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:30000});await p.getByRole('button',{name:'New survival'}).waitFor()
 await p.evaluate(axe.source)
 const audit=async(name)=>{const result=await p.evaluate(async()=>await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']},resultTypes:['violations','incomplete','passes']}));const summary={name,passes:result.passes.length,violations:result.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,html:n.html,summary:n.failureSummary}))})),incomplete:result.incomplete.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))}; audits.push(summary);console.log(name,summary.violations.map(v=>[v.id,v.impact,v.nodes.length]))}
 await audit('title');await p.getByRole('button',{name:'New survival'}).tap();await p.getByRole('button',{name:'Move in'}).waitFor();await audit('new-survival')
 await p.getByRole('button',{name:'Move in'}).tap();await p.waitForFunction(()=>mode==='play');await audit('survival-HUD')
 const {defaults,simulate}=await import('./survival-model.mjs')
 const live=await p.evaluate(()=>({hungerRate,thirstRate,fatigue:fatigueAfter(25,120,1,false),rested:fatigueAfter(25,480,1,true),limits:[needLimits(49,50),needLimits(90,85),needLimits(98,95)]}))
 assert.equal(live.hungerRate,defaults.hungerRate);assert.equal(live.thirstRate,defaults.thirstRate)
 assert.equal(live.fatigue,simulate(defaults).fatigue);assert.equal(live.rested,simulate({...defaults,minutes:480,resting:true}).fatigue)
 for(const [i,[hunger,thirst]] of [[49,50],[90,85],[98,95]].entries()){const projected=simulate({...defaults,minutes:0,hunger,thirst}),actual=live.limits[i];assert.equal(projected.staminaCap,actual.cap);assert.equal(projected.pace,actual.pace);assert.equal(projected.conditionName,actual.name)}
 await p.getByRole('button',{name:'Pack'}).tap();await p.waitForFunction(()=>mode==='pack');await audit('survival-pack')
 assert.deepEqual(errors,[]);fs.writeFileSync(output,JSON.stringify({tool:'axe-core '+axe.version,viewport:[390,844],audits,errors,runtimeRateChecks:live},null,2)+'\n')
 }finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
