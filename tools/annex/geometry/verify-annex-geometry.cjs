const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const layout=process.argv[2]||'../absent-room-generation/annex-layout-v1.js',geom=process.argv[3]||'annex-geometry-v1.js';
const {d,u,g}=vm.runInNewContext(fs.readFileSync(layout,'utf8')+'\n'+fs.readFileSync(geom,'utf8')+'\n;({d:ABSENTAnnex,u:ABSENTAnnexUtil,g:ABSENTAnnexGeometry})');
const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const polygonArea=p=>Math.abs(p.reduce((sum,a,i)=>sum+a[0]*p[(i+1)%p.length][1]-a[1]*p[(i+1)%p.length][0],0)/2);
function inside(p,poly){let ok=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
 const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])ok=!ok;
}return ok;}
const triInside=(p,a,b,c)=>area(a,b,p)<=1e-9&&area(b,c,p)<=1e-9&&area(c,a,p)<=1e-9;
const clear=(p,m)=>u.clear([0,0],...u.world([0,0],p[0],p[1]),m);
for(const key of ['route','deck']){
 const m=g[key];assert(m.v.length&&m.f.length);
 m.v.forEach(p=>{assert.equal(p.length,3);assert(p.every(Number.isFinite));assert(p[2]>0&&p[2]<.03);assert(clear(p,.17));});
 m.f.forEach(([i,j,k,color])=>{assert([i,j,k].every(n=>Number.isInteger(n)&&n>=0&&n<m.v.length));assert(color>=0&&color<=0xffffff);const [a,b,c]=[m.v[i],m.v[j],m.v[k]];assert(area(a,b,c)<-1e-7);assert(clear([(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3],.17));});
}
const r=g.route;assert.equal(r.v.length,r.center.length*2);
assert.equal(r.f.length,(r.center.length-1)*2);
assert.deepEqual(Array.from(r.center[0]),r.controls[0][0]&&[2.2,5.5]);
assert.deepEqual(Array.from(r.center.at(-1)),[8.94,3.48]);
assert(r.center.some(p=>p[1]>4&&p[1]<5&&p[0]>7&&p[0]<8));
for(let i=0;i<r.center.length;i++){
 const [a,b]=r.v.slice(i*2,i*2+2),p=r.center[i];
 assert(Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-.075)<.0002);
 assert(clear(p,.22));assert(Math.abs((a[0]+b[0])/2-p[0])<.0001);assert(Math.abs((a[1]+b[1])/2-p[1])<.0001);
 if(i){const last=r.center[i-1];assert(Math.hypot(last[0]-p[0],last[1]-p[1])<.27);for(let j=0;j<=20;j++)assert(clear([last[0]+(p[0]-last[0])*j/20,last[1]+(p[1]-last[1])*j/20],.22));}
 for(const cache of d.scatter)assert(Math.hypot(cache.x-p[0],cache.y-p[1])>.30);
}
const deck=g.deck;const tris=deck.f.map(([i,j,k])=>[deck.v[i],deck.v[j],deck.v[k]]);
assert(Math.abs(tris.reduce((s,[a,b,c])=>s-area(a,b,c)/2,0)-polygonArea(deck.outer)+polygonArea(deck.hole))<1e-8);
let holePts=0,covered=0,outside=0;
for(let x=8.913;x<11.73;x+=.0371)for(let y=1.217;y<3.78;y+=.0413){
 const p=[x,y],hits=tris.filter(t=>triInside(p,...t)).length;
 if(inside(p,deck.hole)){assert.equal(hits,0);holePts++;}
 else if(inside(p,deck.outer)){assert.equal(hits,1);covered++;}
 else{assert.equal(hits,0);outside++;}
}
assert(holePts>100&&covered>1000&&outside>400);
console.log('PASS: route passes authored door, clear width/collision sampling and cache separation; '+r.f.length+' route tris; '+deck.f.length+' deck tris; exact covered area; '+holePts+' hole, '+covered+' interior, '+outside+' exterior samples verified; upward-facing geometry, no layout changes.');
