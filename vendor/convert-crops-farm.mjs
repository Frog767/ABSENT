// Developer-only converter for verified CC0 Quaternius assets. Usage:
// node convert-crops-farm.mjs /path/to/pinned/source /path/to/output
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
const mirror='https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/e47a86cdc6a7c57ea8c8e515602953da2e24c50e/public/glb/crops_pack/';
const cropHashes=[
 '4824db356663f415cf1c09067ca56985fe049338d966825a055968722302c07f',
 '62ab2e3ba5acdc130a3db76dfd459dabec52e5200af036430b57aac5a524bf85',
 'a9ab0ab3f7fb8c70d1f746cf3bfcd357509195c51d2a41abc45feb6407a4916a',
 'e1b4d9f5be1d94b82b10ea21f7438d069d9f2a789fc83ab96d4c65ebb4821ea1'
];
const models=cropHashes.map((sha,i)=>({name:'lettuce'+(i+1),file:'Lettuce_'+(i+1)+'.glb',url:mirror+'Lettuce_'+(i+1)+'.glb',sha,error:i===0?.02:.045,ratio:.12,budget:[65,140,130,190][i],crop:true,pack:'Ultimate Crops Pack',license:'https://quaternius.com/packs/ultimatecrops.html'}));
models.push({name:'smallBarn',file:'SmallBarn.glb',url:'https://static.poly.pizza/f8d23d79-6dfd-4667-a961-5b4dad5a32d6.glb',sha:'6a3a2a3e8d735e240ec73bdaa365f46826e63a73745a113f02774aa012b386eb',error:.025,ratio:.20,budget:1200,target:[5/9,1,3.5/9],pack:'Farm Buildings Pack (2018), Small Barn',license:'https://poly.pizza/m/aTcDP7UERC'});
// Common scale in original source units across the whole same-crop sequence.
const matureSpan=1.044002;
const report={sourceLicense:'CC0-1.0 Universal',creator:'Quaternius',tools:{gltfTransform:'4.5.1',meshoptimizer:'1.3.0',gltfValidator:'2.0.0-dev.3.10'},models:{}},result={};
const bounds=v=>[0,1,2].map(i=>[Math.min(...v.map(a=>a[i])),Math.max(...v.map(a=>a[i]))]);
const summary=r=>({errors:r.issues.numErrors,warnings:r.issues.numWarnings,infos:r.issues.numInfos,issues:r.issues.messages.map(m=>m.code)});
const srgb=x=>Math.round(255*(x<=.0031308?x*12.92:1.055*x**(1/2.4)-.055));
for(const cfg of models){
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
 assert(b2.every((v,i)=>v.every((x,j)=>Math.abs(x-b1[i][j])<=(cfg.crop?.075:.045))),'asset extent error exceeds budget');
 // Retain shared leaf growth scale between stages, recenter above tray soil.
 // Fit barn inside the pre-existing 5 x 9 metre solid rectangle.
 const v=cfg.target?v0.map(p=>p.map((x,i)=>round((x-(i===2?b2[i][0]:(b2[i][0]+b2[i][1])/2))/(b2[i][1]-b2[i][0])*cfg.target[i]))):v0.map(p=>p.map((x,i)=>round((x-(i===2?b2[i][0]:(b2[i][0]+b2[i][1])/2))*span/matureSpan)));
 const f=faceColors.map((k,i)=>[compact[i*3],compact[i*3+1],compact[i*3+2],k]);
 assert(v.every(a=>a?.length===3&&a.every(Number.isFinite)));
 assert(f.every(t=>t.slice(0,3).every(i=>Number.isInteger(i)&&i>=0&&i<v.length)&&new Set(t.slice(0,3)).size===3));
 const asset={v,f};if(cfg.paint)asset.paint=colors.get(cfg.paint);
 assert(f.length<=cfg.budget);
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
const output='// Quaternius CC0 Ultimate Crops + Farm Buildings; optimized offline. See QUATERNIUS_FARM_NOTICES.txt.\nconst ABSENTFarmArt=Object.freeze('+JSON.stringify(result)+');\n';
await fs.writeFile(path.join(out,'farm-art-v1.js'),output);
report.shippedJSBytes=Buffer.byteLength(output);report.shippedJSSHA256=sha(output);
await fs.writeFile(path.join(out,'FARM_MESH_REPORT.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
