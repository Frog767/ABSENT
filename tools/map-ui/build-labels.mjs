import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const root=path.resolve(process.argv[2]||'.'),require=createRequire(path.join(process.env.ABSENT_MAP_UI_DEPS||path.dirname(new URL(import.meta.url).pathname),'package.json'));
const {default:polylabel}=await import(pathToFileURL(require.resolve('polylabel')));
const d=vm.runInNewContext(fs.readFileSync(path.join(root,'vendor/annex-layout-v1.js'),'utf8')+'\nABSENTAnnex');
const result=[];
for(const z of d.zones){
 const cells=[];for(let y=0;y<d.height;y++)for(let x=0;x<d.width;x++)if(d.layout[y][x]!=='#'&&Number(d.districts[y][x])===z.id)cells.push([x,y]);
 // Maximal rectangular patches of navigable tiles are valid interior polygons.
 // Choose the largest inscribed-label distance across every rectangle, avoiding walls.
 const set=new Set(cells.map(p=>p.join(',')));let best=null;
 for(const [x,y] of cells)for(let right=x+1;right<=d.width;right++)for(let bottom=y+1;bottom<=d.height;bottom++){
  let valid=true;for(let a=x;a<right&&valid;a++)for(let b=y;b<bottom;b++)if(!set.has([a,b].join(','))){valid=false;break}if(!valid)continue;
  const p=polylabel([[[x,y],[right,y],[right,bottom],[x,bottom],[x,y]]],.025);const cell=Math.floor(p[1])*d.width+Math.floor(p[0]);
  if(!best||p.distance>best.distance||(p.distance===best.distance&&(right-x)*(bottom-y)>best.area))best={id:z.id,name:z.name,x:p[0],y:p[1],cell,distance:p.distance,area:(right-x)*(bottom-y)};
 }
 assert.ok(best);assert.equal(Number(d.districts[Math.floor(best.cell/d.width)][best.cell%d.width]),z.id);assert.notEqual(d.layout[Math.floor(best.cell/d.width)][best.cell%d.width],'#');result.push(best);
}
fs.writeFileSync(path.join(root,'vendor/annex-labels-v1.js'),'// Derived from original annex floor cells with Polylabel; visible only when explored.\nconst ABSENTAnnexLabels=Object.freeze('+JSON.stringify(result)+');\n');console.log(result);
