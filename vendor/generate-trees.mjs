// ABSENT original deterministic, vertex-coloured tree templates.
// Offline build only. npm install --save-exact --ignore-scripts @dgreenheck/ez-tree@1.1.0 three@0.180.0
// The EZ-Tree module initializes a TextureLoader on import; provide a headless
// image stub because we only bake raw generated geometry, not maps or images.
import fs from 'node:fs';
globalThis.document={createElementNS(_namespace,name){
 if(name!=='img')throw new Error('unexpected element '+name);
 return {addEventListener(){},removeEventListener(){},set src(_s){},set crossOrigin(_s){}};
}};
const {Tree,TreeType,Billboard,BarkType,LeafType}=await import('@dgreenheck/ez-tree');

const specs={
 pineA:{pine:true,seed:1849342,lod:'near'},
 pineB:{pine:true,seed:639532,lod:'near'},
 pineFar:{pine:true,seed:1898722,lod:'far'},
 oakA:{pine:false,seed:625812,lod:'near'},
 oakB:{pine:false,seed:874115,lod:'near'},
 oakFar:{pine:false,seed:404131,lod:'far'}
};
const clamp=(x,a=0,b=255)=>Math.max(a,Math.min(b,x));
function vec(a,b){return a.map((v,i)=>v-b[i]);}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function norm(p){const m=Math.hypot(...p);return m?p.map(v=>v/m):p;}
function dot(a,b){return a.reduce((v,c,i)=>v+c*b[i],0);}
function mix(a,b,t){return a.map((v,i)=>(1-t)*v+b[i]*t);}
function add(a,b){return a.map((v,i)=>v+b[i]);}
function mul(p,k){return p.map(v=>k*v);}
const sun=norm([-0.42,0.74,0.52]);
function shade(k, f){return [16,8,0].reduce((sum,bits)=>sum|(Math.round(clamp((k>>bits&255)*f))<<bits),0);}
function hash(a,b){return ((Math.imul(a+0x119,b+0x179d)^Math.imul(a,b+31))>>>0)/4294967296;}

function generate(name,spec){
 const tree=new Tree(),o=tree.options,near=spec.lod==='near',pine=spec.pine;
 o.seed=spec.seed;
 o.type=pine?TreeType.Evergreen:TreeType.Deciduous;
 o.bark.type=pine?BarkType.Pine:BarkType.Oak;
 o.bark.textured=false;
 o.bark.flatShading=true;
 o.trellis.enabled=false;
 const br=o.branch;
 br.levels=pine?1:2;
 br.angle={1:pine?109:54,2:59,3:30};
 br.children=pine?{0:near?14:9,1:0,2:0}:{0:near?4:3,1:near?2:1,2:0};
 br.gnarliness={0:pine?.045:.105,1:pine?.075:.15,2:.12,3:0};
 br.length=pine?{0:50,1:23,2:6,3:1}:{0:26,1:13,2:8,3:1};
 br.radius=pine?{0:.96,1:.20,2:.4,3:.3}:{0:1.2,1:.48,2:.56,3:.3};
 br.sections=pine?{0:near?7:4,1:near?2:1,2:1,3:1}:{0:near?4:3,1:near?2:1,2:1,3:1};
 br.segments={0:near?6:4,1:3,2:3,3:3};
 br.start={1:pine?.26:.33,2:.18,3:.12};
 br.taper={0:.76,1:.66,2:.7,3:.8};
 br.twist={0:0,1:0,2:0,3:0};
 br.force.direction={x:0,y:1,z:0};
 br.force.strength=pine?-.003:-.005;
 o.leaves.type=pine?LeafType.Pine:LeafType.Oak;
 o.leaves.billboard=Billboard.Single;
 o.leaves.angle=pine?39:55;
 o.leaves.count=pine?(near?4:2):(near?2:2);
 o.leaves.start=pine?.10:.06;
 o.leaves.size=pine?(near?9.5:12):(near?11:13);
 o.leaves.sizeVariance=pine?.24:.32;
 tree.generate();
 const v=[],f=[],quant=new Map();
 function vertex(p){
   // Re-map Three's Y-up to ABSENT's [x,z,height] coordinates.
   const key=[p[0],p[2],p[1]].map(x=>Math.round(x*1000000)/1000000).join(',');
   let i=quant.get(key);
   if(i===undefined){i=v.length;quant.set(key,i);v.push(key.split(',').map(Number));}
   return i;
 }
 function face(a,b,c,color,light=1){
   if(Math.hypot(...cross(vec(b,a),vec(c,a)))<1e-7)return;
   if([a,b,c].flat().some(x=>!Number.isFinite(x)))throw new Error('nonfinite source geometry '+name);
   f.push([vertex(a),vertex(b),vertex(c),shade(color,light)]);
 }
 const barkBase=pine?0x514137:0x59483a;
 const {verts,indices,normals}=tree.branches;
 for(let j=0;j<indices.length;j+=3){
  const ii=indices.slice(j,j+3);
  const [a,b,c]=ii.map(i=>verts.slice(i*3,i*3+3));
  const ns=ii.map(i=>normals.slice(i*3,i*3+3));
  const n=norm(add(add(ns[0],ns[1]),ns[2]));
  const light=.67+.39*Math.max(0,dot(n,sun))+.09*hash(j,spec.seed);
  face(a,b,c,barkBase,light);
 }
 // EZ-Tree leaf cards express the organic branch/needle placement. Convert
 // their points to tapering folded lobes instead of opaque rectangular cards.
 // This is our authored texture-free geometry; no upstream bitmaps shipped.
 const cards=tree.leaves.verts;
 const palette=pine?[0x263f35,0x304d3e,0x3a5947,0x48664c,0x4b6951]:[0x68563b,0x846f40,0x917844,0x806639,0x6d7246];
 for(let j=0;j<cards.length;j+=12){
  const a=cards.slice(j,j+3),b=cards.slice(j+3,j+6),
        c=cards.slice(j+6,j+9),d=cards.slice(j+9,j+12);
  const base=mix(b,c,.5);
  const taper=pine?(.38+.9*Math.max(0,1-base[1]/50)):1;
  const top=add(base,mul(vec(mix(a,d,.5),base),taper));
  const dir=vec(top,base),side=mul(vec(c,b),taper),n=norm(cross(dir,side));
  const k=palette[Math.floor(hash(j+3,spec.seed)*palette.length)];
  if(pine){
   // Real needle clusters read as feathery little sprays with gaps, not flat
   // solid triangles. Taper the sprays near the crown of the tree.
   const w=Math.hypot(...side),axis=norm(side),stem=mul(axis,w*.016);
   face(add(base,stem),add(base,mul(stem,-1)),top,0x514f37,.8);
   const rows=near?3:2;
   for(let i=0;i<rows;i++){
    const at=.04+i*.79/rows;
    const fan=(1-at)*.52+.08;
    for(const sign of [-1,1]){
     const root=mix(base,top,at);
     const peak=add(add(mix(base,top,at+.24),mul(side,fan*sign)),mul(n,(i%2===0?1:-1)*w*.04));
     const end=mix(base,top,Math.min(1,at+.29));
     // Needle-rich lobe with lateral gap/negative space.
     face(root,peak,end,k,.87+hash(j+i+sign,spec.seed)*.22);
    }
   }
  }else{
   // Rounded deciduous clusters follow generated leaf placement. Polygon
   // silhouette plus a slightly convex ridge works in an untextured renderer.
   const mid=mix(base,top,.55);
   const ridge=add(mid,mul(n,Math.hypot(...dir)*.12));
   const rim=[
    base,
    add(mix(base,top,.18),mul(side,-.37)),
    add(mix(base,top,.48),mul(side,-.50)),
    add(mix(base,top,.76),mul(side,-.40)),
    top,
    add(mix(base,top,.78),mul(side,.36)),
    add(mix(base,top,.49),mul(side,.49)),
    add(mix(base,top,.17),mul(side,.35))
   ];
   const sides=near?rim.filter((_,i)=>i!==2&&i!==6):rim.filter((_,i)=>i%2===0);
   for(let i=0;i<sides.length;i++) face(sides[i],sides[(i+1)%sides.length],ridge,k,.85+i*.024);
  }
 }
 // Normalise to one metre in height (base at tree origin); the existing
 // tree placement code chooses actual height, preserving look/collision.
 const minY=Math.min(...v.map(p=>p[2])),maxY=Math.max(...v.map(p=>p[2]));
 const h=maxY-Math.min(0,minY);
 const model={v:v.map(p=>[
   Math.round(p[0]*(pine?.79:.85)*10000/h)/10000,
   Math.round(p[1]*(pine?.79:.85)*10000/h)/10000,
   Math.round((p[2]-Math.min(0,minY))*10000/h)/10000,
 ]),f};
 // Drop zero-area faces introduced by final quantization.
 model.f=model.f.filter(([i,j,k])=>Math.hypot(...cross(vec(model.v[j],model.v[i]),vec(model.v[k],model.v[i])))>1e-9);
 // Re-index only used quantized points, reducing repeat data and orphan vertices.
 const compact=[],lookup=new Map(),oldVertices=model.v;
 model.f=model.f.map(face=>[...face.slice(0,3).map(i=>{
  const p=oldVertices[i],key=p.join(',');
  if(!lookup.has(key)){lookup.set(key,compact.length);compact.push(p)}
  return lookup.get(key);
 }),face[3]]);
 model.v=compact;
 if(model.v.flat().some(x=>!Number.isFinite(x)))throw new Error('nonfinite mesh '+name);
 if(!process.env.SEARCH)console.log(name,JSON.stringify({vertices:model.v.length,triangles:model.f.length,sourceTriangles:tree.triangleCount,extent:model.v[0].map((_,i)=>[Math.min(...model.v.map(p=>p[i])),Math.max(...model.v.map(p=>p[i]))])}));
 return model;
}
function silhouetteScore(m){
 let total=0;
 for(let angle of [0,1.1,2.2]){
  const w=28,h=42,buf=new Uint8Array(w*h),s=Math.sin(angle),c=Math.cos(angle);
  const p=m.v.map(([x,z,y])=>[(x*c-z*s)*w/.78+w/2,y*h]);
  for(const [a,b,c] of m.f){
   const q=[p[a],p[b],p[c]],minX=Math.max(0,Math.floor(Math.min(...q.map(p=>p[0])))),maxX=Math.min(w-1,Math.ceil(Math.max(...q.map(p=>p[0]))));
   const minY=Math.max(0,Math.floor(Math.min(...q.map(p=>p[1])))),maxY=Math.min(h-1,Math.ceil(Math.max(...q.map(p=>p[1]))));
   const sign=(a,b,x,y)=>(x-b[0])*(a[1]-b[1])-(a[0]-b[0])*(y-b[1]);
   for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
    const v=q.map((p,i)=>sign(p,q[(i+1)%3],x+.5,y+.5));
    if(v.every(p=>p>=0)||v.every(p=>p<=0))buf[y*w+x]=1;
   }
  }
  let all=0,yes=0,outer=0,ys=[];
  for(let y=0;y<h;y++){
   const ratio=(y+.5)/h;
   if(ratio<.25)continue;
   const target=.38*(1-ratio)/.75+.015;
   let ht=0,hc=0;
   for(let x=0;x<w;x++){
    if(Math.abs((x+.5-w/2)*.78/w)<target){
      all++;ht++;if(buf[y*w+x]){yes++;hc++}
    }else outer+=buf[y*w+x];
   }
   if(ht)ys.push(hc/ht);
  }
  const med=ys.reduce((a,b)=>a+b,0)/ys.length,variance=ys.reduce((a,b)=>a+(b-med)**2,0)/ys.length;
  total+=yes/all - .22*variance - .045*outer/(all||1);
 }
 return total/3;
}
if(process.env.SEARCH){
 const scores=[];
 for(let k=1;k<=200;k++){
  let seed=12345*k+34627;
  const m=generate('test',{pine:true,seed,lod:process.env.SEARCH});
  scores.push([silhouetteScore(m),seed]);
 }
 console.log(scores.sort((a,b)=>b[0]-a[0]).slice(0,15));
}else{
const out=Object.fromEntries(Object.entries(specs).map(([n,s])=>[n,generate(n,s)]));
const filepath=process.argv[2]||'trees-v1.js';
fs.writeFileSync(filepath,'// Offline EZ-Tree 1.1.0 procedural geometry; see TREE_ASSET_NOTICES.txt. ABSENT texture-free foliage adaptation.\nconst ABSENTTrees=Object.freeze('+JSON.stringify(out)+');\n');

}
