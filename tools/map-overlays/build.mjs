/* Offline ABSENT map overlays. All units are fictional Blackwater grid coordinates,
 * not latitudes/longitudes or geographic data. See MAP_OVERLAY_NOTICES.txt. */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {contours} from 'd3-contour';
import clip from 'polygon-clipping';
import booleanPointInPolygon from '@turf/boolean-point-in-polygon';
import {point,multiPolygon} from '@turf/helpers';
const source=fs.readFileSync('terrain-data-v1.js','utf8');
const ctx=vm.createContext({});
vm.runInContext(source+'\nthis.relief=ABSENTTerrainData;',ctx);
const {size,heightHex}=ctx.relief;
assert.equal(size,32); assert.equal(heightHex.length,size*size*2);
const values=Array.from(Buffer.from(heightHex,'hex'),v=>v/255);
const sizePx=300,radiusM=750,scale=.06,radiusPx=radiusM*scale;
const names=['Four Corners','Orchard','Signal Hill','South Mill','Mercy Field','Ash Freight','Nine Pines','Red Hollow','Coldwater'];
const world=[[0,0],[-512,256],[768,-256],[256,1024],[-1536,-768],[1536,768],[2048,-1792],[-2048,1792],[-256,-2048]];
const centers=world.map(([x,z])=>[150+x*scale,150+z*scale]);
const square=[[[0,0],[sizePx,0],[sizePx,sizePx],[0,sizePx],[0,0]]];
function disk([cx,cy],r,n=32){
 const ring=Array.from({length:n},(_,i)=>{const t=i/n*Math.PI*2;return[cx+r*Math.cos(t),cy+r*Math.sin(t)]});
 ring.push(ring[0]);return[ring];
}
const districtPolys=centers.map(c=>clip.intersection(disk(c,radiusPx),square));
// Distinct circular catchments are only a wayfinding estimate, not actual claimed territory.
const reach=clip.union(...districtPolys);
const overlapPairs=[];
for(let i=0;i<districtPolys.length;i++)for(let j=i+1;j<districtPolys.length;j++){
 const shared=clip.intersection(districtPolys[i],districtPolys[j]);
 if(shared.length)overlapPairs.push(shared);
}
const shared=clip.union(...overlapPairs);
const remote=clip.difference(square,reach);
// D3 contour values are in cell-center coordinates. Scale entire 32x32 relief to county map.
const cut=v=>contours().size([size,size]).smooth(true).thresholds([v[0]])(v[1])[0].coordinates
 .map(poly=>poly.map(ring=>ring.map(([x,y])=>[x*sizePx/size,y*sizePx/size])));
const low=clip.intersection(cut([.68,values.map(v=>1-v)]),square);
const high=clip.intersection(cut([.72,values]),square);
// The union of low/high terrain caution regions crossed with district reach.
const risk=clip.union(low,high);
const cautionReach=clip.intersection(risk,reach);
function ringArea(r){let s=0;for(let i=1;i<r.length;i++)s+=r[i-1][0]*r[i][1]-r[i][0]*r[i-1][1];return Math.abs(s)/2}
function area(multi){return multi.reduce((s,p)=>s+ringArea(p[0])-p.slice(1).reduce((q,r)=>q+ringArea(r),0),0)}
// Turf's planar point-in-polygon predicate is used on fictional map coordinates.
// No geospatial distance/area methods are used, and no real coordinates are queried.
function has(c,mp){return mp.length?booleanPointInPolygon(point(c),multiPolygon(mp)):false}
const sites=centers.map((c,i)=>({i,name:names[i],
 terrain:has(c,low)?'Low ground':has(c,high)?'High ridge':'Mid relief',
 sharedReach:has(c,shared),
 nearbyDistricts: districtPolys.map((m,j)=>j!==i&&has(c,m)?j:-1).filter(j=>j>=0),
 cautionWithinReach:has(c,cautionReach)
}));
const shapes={reach,shared,remote,low,high,cautionReach};
const percent=a=>Math.round(area(a)/90000*1000)/10;
const stats=Object.fromEntries(Object.entries(shapes).map(([n,m])=>[n,percent(m)]));
function round(n){const v=Math.round(n*10)/10;return Object.is(v,-0)?0:v;}
function path(multi){return multi.map(p=>p.map(r=>{
 const pts=r.map(([x,y])=>[round(x),round(y)]);return 'M'+pts.map(p=>p.join(',')).join('L')+'Z';
}).join('')).join('')}
// Test geometry independently of SVG. Areas are in square fictional map pixels.
assert.ok(reach.length>0&&shared.length>0&&low.length>0&&high.length>0&&cautionReach.length>0);
assert.ok(Math.abs(area(reach)+area(remote)-90000)<1e-5);
assert.ok(area(shared)<area(reach));
assert.ok(area(clip.intersection(low,high))<1e-8);
assert.ok(area(cautionReach)<=area(reach)+1e-7&&area(cautionReach)<=area(risk)+1e-7);
assert.ok(centers.every(c=>has(c,reach)));
assert.ok(sites.some(x=>x.terrain!=='Mid relief')&&sites.some(x=>x.sharedReach));
assert.ok(shapes.low.flat(2).every(p=>p.length===2&&p.every(Number.isFinite)));
const paths=Object.fromEntries(Object.entries(shapes).map(([n,m])=>[n,path(m)]));
assert.ok(Object.values(paths).every(p=>/^[0-9.,MLZ]+$/.test(p)));
const data={width:300,height:300,radiusM, thresholds:{lowMax:.32,highMin:.72},
 notes:'Fictional relief and 750 m wayfinding catchments. Caution is a simulation heuristic: low ground may collect rain, high ridges may be exposed. Catchments estimate nearness to a district, not safety, actual supplies or ownership.',
 paths,sites,stats};
const js='// Fictional Blackwater map overlay data; build-time Turf, Polygon Clipping, D3 Contour.\nconst ABSENTMapOverlays=Object.freeze('+JSON.stringify(data)+');\n';
fs.writeFileSync('map-overlays-v1.js',js);
fs.writeFileSync('map-overlays-v1.json',JSON.stringify(data));
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
console.log('PASS geometry conservation, overlap/subset/disjoint, Turf pins, valid SVG',stats);
console.log('Sites',sites);
console.log('Path lengths',Object.fromEntries(Object.entries(paths).map(([n,p])=>[n,p.length])));
console.log('terrain SHA256',sha(source),'JS bytes',Buffer.byteLength(js),'SHA256',sha(js));
