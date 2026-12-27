// Parse a local Lighthouse LHR into a compact diagnostic report, no network.
// Usage: node summarize-lighthouse.mjs lighthouse-full.json repo/index.html lighthouse-summary.json
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
const [input,index,out]=process.argv.slice(2);assert(input&&index&&out);
const lhr=JSON.parse(fs.readFileSync(input));assert(!lhr.runtimeError,'Lighthouse runtime error');
const selected=['first-contentful-paint','largest-contentful-paint','speed-index','total-blocking-time','cumulative-layout-shift','interactive','total-byte-weight','mainthread-work-breakdown','bootup-time','unused-javascript','network-requests','render-blocking-insight','viewport','document-latency-insight'];
const metrics=Object.fromEntries(selected.filter(k=>lhr.audits[k]).map(k=>{const a=lhr.audits[k];return [k,{title:a.title,score:a.score,displayValue:a.displayValue,numericValue:a.numericValue,numericUnit:a.numericUnit}]}));
const findings=[];
for(const [id,a] of Object.entries(lhr.audits))if(a.score!==null&&a.score<.9&&a.scoreDisplayMode!=='informative')findings.push({id,title:a.title,score:a.score,displayValue:a.displayValue,description:a.description,details:Array.isArray(a.details?.items)?a.details.items.slice(0,8):undefined});
const networkItems=lhr.audits['network-requests']?.details?.items||[],base=new URL(lhr.requestedUrl).origin;
const externalRequests=networkItems.filter(i=>i.url&&!i.url.startsWith(base+'/')&&!i.url.startsWith('data:')&&!i.url.startsWith('blob:')).map(i=>i.url);
assert.equal(externalRequests.length,0,'unexpected external requests');
const summary={externalRequests,tool:'Lighthouse '+lhr.lighthouseVersion,requestedUrl:lhr.requestedUrl,finalDisplayedUrl:lhr.finalDisplayedUrl,environment:lhr.environment,configSettings:lhr.configSettings,runWarnings:lhr.runWarnings,indexSHA256:crypto.createHash('sha256').update(fs.readFileSync(index)).digest('hex'),scores:Object.fromEntries(Object.entries(lhr.categories).map(([k,v])=>[k,v.score])),metrics,findings,pwaCategoryAvailable:Object.hasOwn(lhr.categories,'pwa'),pwaAuditIDs:['installable-manifest','service-worker','works-offline','offline-start-url'].filter(k=>lhr.audits[k]),limitations:'Local loopback HTTP1 and software WebGL Chromium, simulated mobile throttling; not physical iPhone or deployed-host network audit. Lighthouse v13 no dedicated PWA category; verify manifest/service worker/offline separately. No report upload or error reporting.'};
fs.writeFileSync(out,JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify({tool:summary.tool,scores:summary.scores,externalRequests,findings:summary.findings.length,pwaCategoryAvailable:summary.pwaCategoryAvailable}));
