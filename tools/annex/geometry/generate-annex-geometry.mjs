import fs from 'node:fs';
import vm from 'node:vm';
import {Bezier} from 'bezier-js';
import earcut,{deviation} from 'earcut';
const source=process.argv[2]||'../absent-room-generation/annex-layout-v1.js',out=process.argv[3]||'annex-geometry-v1.js';
const {d,u}=vm.runInNewContext(fs.readFileSync(source,'utf8')+'\n;({d:ABSENTAnnex,u:ABSENTAnnexUtil})');
const controls=[
 [[2.20,5.50],[3.20,5.50],[5.50,5.50],[6.50,5.50]],
 [[6.50,5.50],[7.10,5.50],[7.50,5.38],[7.50,4.80]],
 [[7.50,4.80],[7.50,4.25],[7.50,3.70],[7.80,3.60]],
 [[7.80,3.60],[8.10,3.50],[8.50,3.48],[8.94,3.48]]
];
const round=v=>+v.toFixed(4);
const route=[],v=[],f=[],half=.0375; // 15 cm wide painted line, grid=2m
for(const cp of controls){
 const bz=new Bezier(...cp.flat()),steps=Math.max(4,Math.ceil(bz.length()/.18));
 for(let i=0;i<=steps;i++){
  if(route.length&&i===0)continue;
  const p=bz.get(i/steps),n=bz.normal(i/steps);
  route.push([round(p.x),round(p.y)]);
  for(const sign of [-1,1]){
   const x=round(p.x+n.x*half*sign),y=round(p.y+n.y*half*sign);
   if(!u.clear([0,0],...u.world([0,0],x,y),.17))throw Error('Route not collision clear: '+[x,y]);
   v.push([x,y,.025]);
  }
 }
}
for(let i=0;i<route.length-1;i++){
 const j=i*2,c=i%9===5?0x997c45:0xb09242;
 f.push([j,j+1,j+2,c],[j+1,j+3,j+2,c]);
}
const outer=[[9.02,1.32],[10.25,1.32],[10.25,1.62],[11.60,1.62],[11.60,3.60],[10.78,3.60],[10.78,3.08],[10.02,3.08],[10.02,3.66],[9.02,3.66]];
const hole=[[10.40,2.12],[10.40,2.65],[11.02,2.65],[11.02,2.12]];
const points=outer.concat(hole), flat=points.flat(), indices=earcut(flat,[outer.length],2);
if(deviation(flat,[outer.length],2,indices)>1e-10)throw Error('Earcut coverage invalid');
const floor={v:points.map(([x,y])=>[x,y,.015]),f:[]};
for(let i=0;i<indices.length;i+=3) floor.f.push([indices[i],indices[i+2],indices[i+1],i%4===0?0x555e51:0x5b6256]);
const geom={version:1,coordinates:'annex local grid x/z (2m), height metres over floor',route:{controls,center:route,v,f},deck:{outer,hole,...floor}};
fs.writeFileSync(out,'// Original ABSENT Annex service-line and exposed floor overlay. See ANNEX_GEOMETRY_NOTICES.txt.\nconst ABSENTAnnexGeometry=Object.freeze('+JSON.stringify(geom)+');\n');
console.log('route',route.length,'segments',f.length,'tris; deck',floor.f.length,'tris; earcut deviation',deviation(flat,[outer.length],2,indices));
