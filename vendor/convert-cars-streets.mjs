// Developer-only converter for verified CC0 Quaternius assets. Usage:
// node convert-cars-streets.mjs /path/to/pinned/source /path/to/output
// Dependencies: @gltf-transform/core@4.5.1 meshoptimizer@1.3.0 gltf-validator@2.0.0-dev.3.10.
import {Document,NodeIO} from '@gltf-transform/core';
import {MeshoptSimplifier} from 'meshoptimizer';
import validator from 'gltf-validator';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const [src,out]=process.argv.slice(2);if(!src||!out)throw Error('source and output folders required');
await fs.mkdir(out,{recursive:true});
const io=new NodeIO(),sha=b=>createHash('sha256').update(b).digest('hex');
await MeshoptSimplifier.ready;
const mirror='https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/e47a86cdc6a7c57ea8c8e515602953da2e24c50e/public/glb/street_pack/';
const models=[
 {name:'sedan',file:'Car.glb',url:'https://static.poly.pizza/59a67a6c-490e-472e-bae6-5a4d2541f1c7.glb',sha:'bf00f2f0386a25aa310abc0424d22586e46a59ee6c737e6b375c97c9f01bd462',error:.012,ratio:.23,target:[1.85/3.9,1,1.4/3.9],paint:'Blue',pack:'Cars Pack (2018), NormalCar1',license:'https://poly.pizza/m/Cz6yDaUcM9'},
 {name:'streetStraight',file:'Street_Straight.glb',url:mirror+'Street_Straight.glb',sha:'85e165d204e8301fc7bf4abeda37d60559239936459b740c0f940436c878e748',error:.006,ratio:.23,target:[1,1,.018],pack:'Modular Streets (2018)',license:'https://quaternius.com/packs/modularstreets.html'},
 {name:'noParking',file:'Sign_NoParking.glb',url:mirror+'Sign_NoParking.glb',sha:'5a3c38bbfc13c2b14af3bd1a837e315614a4f5472a66261ee877b3660c1c3972',error:.006,ratio:.4,target:null,pack:'Modular Streets (2018)',license:'https://quaternius.com/packs/modularstreets.html'}
];
const report={sourceLicense:'CC0-1.0 Universal',creator:'Quaternius',tools:{gltfTransform:'4.5.1',meshoptimizer:'1.3.0',gltfValidator:'2.0.0-dev.3.10'},models:{}},result={};
const bounds=v=>[0,1,2].map(i=>[Math.min(...v.map(a=>a[i])),Math.max(...v.map(a=>a[i]))]);
const summary=r=>({errors:r.issues.numErrors,warnings:r.issues.numWarnings,infos:r.issues.numInfos,issues:r.issues.messages.map(m=>m.code)});
const srgb=x=>Math.round(255*(x<=.0031308?x*12.92:1.055*x**(1/2.4)-.055));
for(const cfg of models.filter(m=>!process.argv.includes('--no-road-tile')||m.name!=='streetStraight')){
 const bytes=await fs.readFile(path.join(src,cfg.file));assert.equal(sha(bytes),cfg.sha);
 const sourceValidation=await validator.validateBytes(bytes,{uri:cfg.file});
 assert.equal(sourceValidation.issues.numErrors,0);assert.equal(sourceValidation.issues.numWarnings,0);
 const doc=await io.readBinary(bytes),sourceVertices=[],sourceFaces=[],colors=new Map();
 for(const n of doc.getRoot().listNodes()){
  const m=n.getMesh();if(!m)continue;const t=n.getWorldMatrix();
  for(const p of m.listPrimitives()){
   assert.equal(p.getMode(),4);
   const a=p.getAttribute('POSITION'),idx=p.getIndices()?.getArray(),base=sourceVertices.length,material=p.getMaterial(),name=material.getName(),factor=material.getBaseColorFactor();
   assert(!material.getBaseColorTexture(),'expected source flat material');
   colors.set(name,factor.slice(0,3).reduce((n,x)=>n*256+srgb(x),0));
   for(let i=0;i<a.getCount();i++){
    const [x,y,z]=a.getElement(i,[]);
    sourceVertices.push([t[0]*x+t[4]*y+t[8]*z+t[12],t[2]*x+t[6]*y+t[10]*z+t[14],t[1]*x+t[5]*y+t[9]*z+t[13]]);
   }
   for(let j=0;j<(idx?.length||a.getCount());j+=3)sourceFaces.push([base+(idx?idx[j]:j),base+(idx?idx[j+1]:j+1),base+(idx?idx[j+2]:j+2),name]);
  }
 }
 const b0=bounds(sourceVertices),span=Math.max(...b0.map(v=>v[1]-v[0])),pivot=b0.map(([lo,hi],i)=>i===2?lo:(lo+hi)/2),unique=[],lookup=new Map(),round=x=>Math.round(x*10000)/10000;
 const remap=sourceVertices.map(v=>{const p=v.map((x,i)=>round((x-pivot[i])/span)),k=p.join(',');if(!lookup.has(k)){lookup.set(k,unique.length);unique.push(p)}return lookup.get(k)});
 const faces=sourceFaces.map(([a,b,c,name])=>[remap[a],remap[b],remap[c],name]).filter(t=>new Set(t.slice(0,3)).size===3);
 const pos=Float32Array.from(unique.flat()),indices=[],faceColors=[],groups=[];
 for(const [name,color] of colors){
  const group=faces.filter(f=>f[3]===name),original=Uint32Array.from(group.flatMap(f=>f.slice(0,3)));
  let simplified=original,error=0;
  if(group.length>=32)[simplified,error]=MeshoptSimplifier.simplify(original,pos,3,3*Math.ceil(group.length*cfg.ratio),cfg.error,['LockBorder']);
  assert(error<=cfg.error+.000001);assert(simplified.length<=original.length&&simplified.length%3===0&&simplified.length>0);
  indices.push(...simplified);faceColors.push(...Array(simplified.length/3).fill(color));
  groups.push({material:name,color,trianglesBefore:original.length/3,trianglesAfter:simplified.length/3,relativeError:error})
 }
 const compact=Uint32Array.from(indices),[compRemap,count]=MeshoptSimplifier.compactMesh(compact),v0=Array(count);
 for(let i=0;i<compRemap.length;i++)if(compRemap[i]!==0xffffffff)v0[compRemap[i]]=unique[i];
 const b1=bounds(unique),b2=bounds(v0);
 assert(b2.every((v,i)=>v.every((x,j)=>Math.abs(x-b1[i][j])<=.025)),'asset extent error exceeds budget');
 // Keep visual car inside the old 1.85 x 3.9 collision footprint. For street,
 // flatten vertical height into a shallow surface insert, leave collision geometry unchanged.
 const v=cfg.target?v0.map(p=>p.map((x,i)=>round((x-(i===2?b2[i][0]:(b2[i][0]+b2[i][1])/2))/(b2[i][1]-b2[i][0])*cfg.target[i]))):v0;
 const f=faceColors.map((k,i)=>[compact[i*3],compact[i*3+1],compact[i*3+2],k]);
 assert(v.every(a=>a?.length===3&&a.every(Number.isFinite)));
 assert(f.every(t=>t.slice(0,3).every(i=>Number.isInteger(i)&&i>=0&&i<v.length)&&new Set(t.slice(0,3)).size===3));
 const asset={v,f};if(cfg.paint)asset.paint=colors.get(cfg.paint);
 assert(f.length<=(cfg.name==='sedan'?1100:250));
 // Validate exact triangle geometry under reconstructed standards-compliant
 // glTF representation before emitting the native mesh fixture.
 const derived=new Document(),buf=derived.createBuffer(),mesh=derived.createMesh(cfg.name),scene=derived.createScene();
 scene.addChild(derived.createNode(cfg.name).setMesh(mesh));
 const a=derived.createAccessor().setType('VEC3').setArray(Float32Array.from(v.flatMap(([x,z,h])=>[x,h,z]))).setBuffer(buf);
 for(const color of new Set(f.map(t=>t[3]))){
  const m=derived.createMaterial().setBaseColorFactor([color>>16&255,color>>8&255,color&255].map(x=>x/255).concat(1));
  const idx=f.filter(t=>t[3]===color).flatMap(t=>t.slice(0,3));
  mesh.addPrimitive(derived.createPrimitive().setAttribute('POSITION',a).setIndices(derived.createAccessor().setType('SCALAR').setArray(Uint16Array.from(idx)).setBuffer(buf)).setMaterial(m));
 }
 const glb=await io.writeBinary(derived),derivedValidation=await validator.validateBytes(glb,{uri:cfg.name+'-derived.glb'});
 assert.equal(derivedValidation.issues.numErrors,0);assert.equal(derivedValidation.issues.numWarnings,0);
 await fs.writeFile(path.join(out,cfg.name+'-derived.glb'),glb);
 report.models[cfg.name]={pack:cfg.pack,licensePage:cfg.license,sourceURL:cfg.url,sourceSHA256:cfg.sha,sourceValidation:summary(sourceValidation),sourceBounds:b0,weldedVertices:unique.length,vertices:v.length,sourceTriangles:sourceFaces.length,triangles:f.length,groups,shippedBounds:bounds(v),derivedValidation:summary(derivedValidation),derivedGLBSHA256:sha(glb)};
 result[cfg.name]=asset;
}
const output='// Quaternius CC0 Cars Pack + Modular Streets Pack; validated & optimized offline. See QUATERNIUS_STREET_NOTICES.txt.\nconst ABSENTStreetArt=Object.freeze('+JSON.stringify(result)+');\n';
await fs.writeFile(path.join(out,'street-art-v1.js'),output);
report.shippedJSBytes=Buffer.byteLength(output);report.shippedJSSHA256=sha(output);
await fs.writeFile(path.join(out,'STREET_MESH_REPORT.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
