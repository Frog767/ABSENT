// Dev-only lossless icon optimization. Usage: node optimize-icons.mjs <oxipng-binary> <repo> <output>
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {PNG} from 'pngjs';
const [binary,repo,out]=process.argv.slice(2);
if(!binary||!repo||!out)throw Error('usage: optimize-icons.mjs <oxipng-binary> <repo> <output>');
fs.mkdirSync(out,{recursive:true});
const run=args=>{const r=spawnSync(binary,args,{encoding:'utf8'});if(r.status!==0)throw Error(r.stderr||r.error?.message||'oxipng failed');return r.stdout.trim()};
const sha=b=>createHash('sha256').update(b).digest('hex');
const report={tool:run(['--version']),icons:{}};
for(const name of ['app-180.png','app-192.png','app-512.png']){
 const original=fs.readFileSync(path.join(repo,name)),dest=path.join(out,name);fs.writeFileSync(dest,original);
 run(['-o','4','--strip','safe','--preserve',dest]);
 const optimized=fs.readFileSync(dest),a=PNG.sync.read(original),b=PNG.sync.read(optimized);
 assert.equal(a.width,b.width);assert.equal(a.height,b.height);assert.deepEqual(a.data,b.data);assert(optimized.length<=original.length);
 report.icons[name]={dimensions:[a.width,a.height],sourceBytes:original.length,optimizedBytes:optimized.length,sourceSHA256:sha(original),optimizedSHA256:sha(optimized),rgbaSHA256:sha(a.data)};
}
fs.writeFileSync(path.join(out,'OXIPNG_REPORT.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
