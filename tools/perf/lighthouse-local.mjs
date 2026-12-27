// Lighthouse dev-only local loopback mobile audit. Node24+, lighthouse@13.9.1.
// Usage: ABSENT_BROWSER_DEPS=/path/to/browser-deps node lighthouse-local.mjs /path/to/ABSENT output
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
const require=createRequire(import.meta.url);
const dep=name=>require(require.resolve(name,{paths:[process.env.ABSENT_BROWSER_DEPS||'/tmp/absent-browser']}));
const chromium=dep('@sparticuz/chromium').default;
const root=path.resolve(process.argv[2]||'game'),out=path.resolve(process.argv[3]||'reports');
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.js':'application/javascript','.mp3':'audio/mpeg','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 const n=new URL(req.url,'http://localhost').pathname.replace(/^\//,'')||'index.html',f=path.join(root,n);
 if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}
 res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res);
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url='http://127.0.0.1:'+server.address().port+'/';
let chrome;
try{
 chrome=await chromeLauncher.launch({
  chromePath:await chromium.executablePath(),
  chromeFlags:['--headless=new','--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars','--disable-background-networking','--disable-component-update','--disable-sync','--disable-default-apps','--no-first-run','--no-proxy-server'],
  handleSIGINT:false
 });
 const options={port:chrome.port,output:['json','html'],logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo'],formFactor:'mobile',throttlingMethod:'simulate',maxWaitForFcp:45000,maxWaitForLoad:90000,enableErrorReporting:false,disableFullPageScreenshot:true};
 const result=await lighthouse(url,options);
 if(!result?.lhr)throw Error('no local Lighthouse result');
 const lhr=result.lhr;
 if(lhr.runtimeError)throw Error(JSON.stringify(lhr.runtimeError));
 fs.writeFileSync(path.join(out,'lighthouse-full.json'),JSON.stringify(lhr,null,2));
 if(Array.isArray(result.report))fs.writeFileSync(path.join(out,'lighthouse-local.html'),result.report[1]);
 const selected=['first-contentful-paint','largest-contentful-paint','speed-index','total-blocking-time','cumulative-layout-shift','interactive','total-byte-weight','mainthread-work-breakdown','bootup-time','unused-javascript','network-requests','render-blocking-insight','viewport','document-latency-insight','largest-contentful-paint-element','layout-shifts','uses-responsive-images'];
 const metrics=Object.fromEntries(selected.filter(k=>lhr.audits[k]).map(k=>{const a=lhr.audits[k];return [k,{title:a.title,score:a.score,displayValue:a.displayValue,numericValue:a.numericValue,numericUnit:a.numericUnit}]}));
 const findings=[];
 for(const [id,a] of Object.entries(lhr.audits))if(a.score!==null&&a.score<.9&&a.scoreDisplayMode!=='informative')findings.push({id,title:a.title,score:a.score,displayValue:a.displayValue,description:a.description,details:Array.isArray(a.details?.items)?a.details.items.slice(0,8):undefined});
 const networkItems=lhr.audits['network-requests']?.details?.items||[],externalRequests=networkItems.filter(i=>i.url&&!i.url.startsWith(url)&&!i.url.startsWith('data:')&&!i.url.startsWith('blob:')).map(i=>i.url);
 if(externalRequests.length)throw Error('unexpected external requests: '+externalRequests.join(', '));
 const summary={externalRequests,tool:'Lighthouse '+lhr.lighthouseVersion,requestedUrl:lhr.requestedUrl,finalDisplayedUrl:lhr.finalDisplayedUrl,environment:lhr.environment,configSettings:lhr.configSettings,runWarnings:lhr.runWarnings,
  indexSHA256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'),
  scores:Object.fromEntries(Object.entries(lhr.categories).map(([k,v])=>[k,v.score])),metrics,findings,
  pwaCategoryAvailable:Object.hasOwn(lhr.categories,'pwa'),pwaAuditIDs:['installable-manifest','service-worker','works-offline','offline-start-url'].filter(k=>lhr.audits[k]),
  limitations:'Local loopback HTTP1 and software WebGL Chromium, simulated mobile throttling; not a physical iPhone nor deployed-host network audit. Lighthouse v13 no dedicated PWA category; verify manifest/service worker/offline separately. No report upload or error reporting.'};
 fs.writeFileSync(path.join(out,'lighthouse-summary.json'),JSON.stringify(summary,null,2)+'\n');
 console.log(JSON.stringify({tool:summary.tool,scores:summary.scores,metrics:summary.metrics,warnings:summary.runWarnings,pwaCategoryAvailable:summary.pwaCategoryAvailable},null,2));
}finally{await chrome?.kill();server.close()}
