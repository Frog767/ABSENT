import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const before=fs.readFileSync('map-overlays-v1.js','utf8');
execFileSync(process.execPath,['build.mjs']);
assert.equal(fs.readFileSync('map-overlays-v1.js','utf8'),before,'nondeterministic build');
const ctx=vm.createContext({});vm.runInContext(before+'\nthis.data=ABSENTMapOverlays;',ctx);
const data=JSON.parse(JSON.stringify(ctx.data));
assert.deepEqual(data,JSON.parse(fs.readFileSync('map-overlays-v1.json','utf8')));
assert.equal(data.width,300);assert.equal(data.height,300);assert.equal(data.radiusM,750);
for(const [key,path] of Object.entries(data.paths)){
 assert.match(path,/^[0-9.,MLZ]+$/,key);
 const nums=path.match(/\d+(?:\.\d+)?/g).map(Number);
 assert.ok(nums.every(x=>Number.isFinite(x)&&x>=0&&x<=300),key+' coordinate bounds');
}
assert.equal(data.sites.length,9);
assert.deepEqual(data.sites.map(s=>s.i),[0,1,2,3,4,5,6,7,8]);
assert.equal(data.stats.reach+data.stats.remote,100);
assert.ok(data.stats.cautionReach<=data.stats.reach);
assert.ok(data.sites.some(s=>s.cautionWithinReach));
assert.ok(data.sites.some(s=>s.sharedReach));
console.log('PASS deterministic JS/JSON, safe SVG path chars and map bounds, district metadata');
