import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {init,NavMeshQuery,getNavMeshPositionsAndIndices} from '@recast-navigation/core';
import {generateSoloNavMesh} from '@recast-navigation/generators';
const [input='annex-layout-v1.js',out='annex-nav-v1.js',report='RECAST_ANNEX_REPORT.json']=process.argv.slice(2);
const raw=fs.readFileSync(input,'utf8'), hash=x=>createHash('sha256').update(x).digest('hex');
const {d,u}=vm.runInNewContext(raw+'\n;({d:ABSENTAnnex,u:ABSENTAnnexUtil})');
assert.equal(d.version,1); const M=d.cellMeters, W=d.width,H=d.height, margin=.18;
const positions=[],indices=[],cells=[],walls=[];
for(let z=0;z<H;z++) for(let x=0;x<W;x++){
  if(d.layout[z][x]==='#'){walls.push([x,z]);continue}
  cells.push([x,z]);
  const i=positions.length/3;
  positions.push(x*M,0,z*M,(x+1)*M,0,z*M,(x+1)*M,0,(z+1)*M,x*M,0,(z+1)*M);
  indices.push(i,i+3,i+2,i,i+2,i+1);
}
await init();
const config={cs:.1,ch:.05,walkableSlopeAngle:45,walkableHeight:36,walkableClimb:0,walkableRadius:4,maxEdgeLen:100,maxSimplificationError:.5,minRegionArea:0,mergeRegionArea:0,maxVertsPerPoly:6,detailSampleDist:6,detailSampleMaxError:1};
const generated=generateSoloNavMesh(positions,indices,config);
assert.ok(generated.success,generated.error);
const mesh=generated.navMesh, query=new NavMeshQuery(mesh);
const [verts,tris]=getNavMeshPositionsAndIndices(mesh);
const vec=p=>({x:p[0]*M,y:0,z:p[1]*M});
const clear=p=>u.clear([0,0],...u.world([0,0],...p),margin);
function segmentHitsBox(a,b,min,max){
  let t0=0,t1=1;
  for(let j=0;j<2;j++){
    const v=b[j]-a[j];
    if(Math.abs(v)<1e-12){if(a[j]<min[j]||a[j]>max[j])return false;continue;}
    let l=(min[j]-a[j])/v,h=(max[j]-a[j])/v;
    if(l>h)[l,h]=[h,l];t0=Math.max(t0,l);t1=Math.min(t1,h);
    if(t0>t1)return false;
  }
  return true;
}
let checkedSegments=0,checkedPoints=0;
function validatePath(path){
  const extra=(margin+1e-6)/M;
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];
    for(const [x,z] of walls) assert.ok(!segmentHitsBox(a,b,[x-extra,z-extra],[x+1+extra,z+1+extra]),JSON.stringify({a,b,wall:[x,z]}));
    const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*M/.025));
    for(let j=0;j<=n;j++){let t=j/n;assert.ok(clear([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]),'collision helper rejected path');checkedPoints++}
    checkedSegments++;
  }
}
const round=x=>Math.round(x*1000)/1000;
const routes={}, details=[];
for(const [x,z] of cells){
  const start=[x+.5,z+.5], key=x+W*z;
  routes[key]=[];
  for(const cache of d.scatter){
    const end=[cache.x,cache.y], result=query.computePath(vec(start),vec(end),{halfExtents:{x:.15,y:.5,z:.15},maxPathPolys:256,maxStraightPathPoints:256});
    assert.ok(result.success && result.path.length,JSON.stringify({start,end,result}));
    const path=result.path.map(p=>[round(p.x/M),round(p.z/M)]);
    assert.ok(Math.hypot(path[0][0]-start[0],path[0][1]-start[1])<.002,'start snapped');
    assert.ok(Math.hypot(path.at(-1)[0]-end[0],path.at(-1)[1]-end[1])<.002,'end snapped');
    path[0]=start;path[path.length-1]=end;validatePath(path);
    const route=path.slice(1).flat();
    routes[key].push(route);
    const meters=path.slice(1).reduce((n,b,i)=>n+M*Math.hypot(b[0]-path[i][0],b[1]-path[i][1]),0);
    if(start[0]===d.entry.x&&start[1]===d.entry.y)details.push({cache:cache.id,route:path,distanceMeters:round(meters)});
  }
}
assert.equal(details.length,d.scatter.length);
const data={version:1,layoutId:d.id,layoutSHA256:hash(raw),width:W,height:H,cellMeters:M,cacheIds:d.scatter.map(c=>c.id),routes};
const script='// Native route hints from offline Recast/Detour. See RECAST_ANNEX_NOTICES.txt.\nconst ABSENTAnnexNav=Object.freeze('+JSON.stringify(data)+');\n';
fs.writeFileSync(out,script);
fs.writeFileSync(report,JSON.stringify({sourceSHA256:hash(raw),outputSHA256:hash(script),outputBytes:Buffer.byteLength(script),passableCells:cells.length,blockedCells:walls.length,inputFloorTriangles:indices.length/3,navmeshTriangles:tris.length/3,navmeshVertices:verts.length/3,config,queries:cells.length*d.scatter.length,checkedSegments,checkedPoints,entryRoutes:details,analyticalWallCheck:'All rounded segments tested against every solid tile expanded by exact 0.18m body margin + epsilon; sampled actual collision helper every <=0.025m'},null,2)+'\n');
query.destroy();mesh.destroy();
console.log('Recast success:',cells.length*d.scatter.length,'queries',checkedSegments,'segments',checkedPoints,'collision checks',Buffer.byteLength(script),'bytes');
