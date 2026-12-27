'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [layout='annex-layout-v1.js',nav='annex-nav-v1.js']=process.argv.slice(2);
const source=fs.readFileSync(layout,'utf8');
const {d,u,n}=vm.runInNewContext(source+'\n'+fs.readFileSync(nav,'utf8')+'\n;({d:ABSENTAnnex,u:ABSENTAnnexUtil,n:ABSENTAnnexNav})');
const origin=[-2368,2432];
assert.equal(n.layoutSHA256,crypto.createHash('sha256').update(source).digest('hex'));
assert.equal(n.layoutId,d.id);
assert.equal(JSON.stringify(n.cacheIds),JSON.stringify(d.scatter.map(c=>c.id)));
assert.equal(n.width,d.width);assert.equal(n.height,d.height);assert.equal(n.cellMeters,d.cellMeters);
let count=0,points=0;
for(let i=0;i<n.width*n.height;i++){
 if(!u.floor(i)){assert.equal(n.routes[i],undefined);continue;}
 const center=[i%n.width+.5,Math.floor(i/n.width)+.5];
 assert.equal(n.routes[i].length,d.scatter.length);
 for(let t=0;t<d.scatter.length;t++){
  const route=n.routes[i][t],cache=d.scatter[t];
  assert.equal(route.length%2,0);assert.ok(route.length>=2);
  assert.equal(route.at(-2),cache.x);assert.equal(route.at(-1),cache.y);
  let a=center;
  for(let k=0;k<route.length;k+=2){
    const b=[route[k],route[k+1]],steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*n.cellMeters/.02));
    for(let j=0;j<=steps;j++){
      const q=j/steps;assert.ok(u.clear(origin,...u.world(origin,a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q)));points++;
    } a=b;
  }
  count++;
 }
}
assert.equal(count,300);
assert.equal(Object.keys(n.routes).length,75);
const entry=u.index(origin,...u.world(origin,d.entry.x,d.entry.y));
assert.equal(entry,66);assert.equal(n.routes[entry].length,4);
console.log('Native ABSENT route verification passed:',count,'routes,',points,'actual game collision checks at world origin',origin);
