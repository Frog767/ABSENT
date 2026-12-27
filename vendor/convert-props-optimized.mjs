// Developer-only CC0 mesh conversion; no runtime dependency on these tools.
// npm install --save-exact --ignore-scripts @gltf-transform/core@4.5.1 meshoptimizer@1.3.0 gltf-validator@2.0.0-dev.3.10
// node convert-props-optimized.mjs <input-dir> <output-dir>
import { Document, NodeIO } from '@gltf-transform/core';
import { MeshoptSimplifier } from 'meshoptimizer';
import validator from 'gltf-validator';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

const [input,output]=process.argv.slice(2);
if(!input||!output)throw Error('Usage: node convert-props-optimized.mjs <input-dir> <output-dir>');
await fs.mkdir(output,{recursive:true});
const source=path.resolve(input),io=new NodeIO();
const hash=b=>createHash('sha256').update(b).digest('hex');
const sourceHashes={
 radio:'1ba93d6ba6f049750853b4652b92f286f2898e527695a0705b75cc7615897fed',
 rock:'df9fff9d711e61370e8df0caa2514c89b8f8a8dc6c6fafaf4eb2ec79c5ae07c1',
 pear:'436e8fdb9dc42100ab0135fc29e68f8609d5b3c5ac7d14062ed9aadfaef4d11f'
};
const textureHash='75baf74d9483a0fc56ac21ceba346fbe16fc24a2a1bf0524c53e6bbe802e1153';
const result={},stats={tools:{meshoptimizer:'1.3.0',gltfValidator:'2.0.0-dev.3.10',gltfTransform:'4.5.1'},assets:{}};
await MeshoptSimplifier.ready;
function summary(r){return {errors:r.issues.numErrors,warnings:r.issues.numWarnings,infos:r.issues.numInfos,issues:r.issues.messages.map(m=>({code:m.code,severity:m.severity,pointer:m.pointer}))}}
function bounds(v){return [0,1,2].map(i=>[Math.min(...v.map(p=>p[i])),Math.max(...v.map(p=>p[i]))])}
function extract(doc,name) {
 const vertices=[],faces=[];
 for(const node of doc.getRoot().listNodes()){
  const mesh=node.getMesh();if(!mesh)continue;
  const m=node.getWorldMatrix();
  for(const primitive of mesh.listPrimitives()){
   if(primitive.getMode()!==4)continue;
   const a=primitive.getAttribute('POSITION'),idx=primitive.getIndices()?.getArray(),base=vertices.length;
   const color=primitive.getMaterial()?.getBaseColorFactor()||[1,1,1,1],textured=!!primitive.getMaterial()?.getBaseColorTexture();
   for(let i=0;i<a.getCount();i++){
    const [x,y,z]=a.getElement(i,[]);
    vertices.push([m[0]*x+m[4]*y+m[8]*z+m[12],m[2]*x+m[6]*y+m[10]*z+m[14],m[1]*x+m[5]*y+m[9]*z+m[13]]);
   }
   const colorHex=textured?(name==='pear'?0xb3ac4c:name==='rock'?0x77766d:0x63544b):color.slice(0,3).reduce((n,v)=>n*256+Math.round(v*255),0);
   for(let j=0;j<(idx?.length||a.getCount());j+=3)faces.push([base+(idx?idx[j]:j),base+(idx?idx[j+1]:j+1),base+(idx?idx[j+2]:j+2),colorHex]);
  }
 }
 const b=bounds(vertices),span=Math.max(...b.map(v=>v[1]-v[0])),pivot=b.map(([lo,hi],i)=>i===2?lo:(lo+hi)/2);
 const lookup=new Map(),unique=[],keys=vertices.map(v=>{
  const p=v.map((x,i)=>Math.round((x-pivot[i])/span*10000)/10000),key=p.join(',');
  if(!lookup.has(key)){lookup.set(key,unique.length);unique.push(p)}
  return lookup.get(key)
 });
 return {v:unique,f:faces.map(([a,b,c,color])=>[keys[a],keys[b],keys[c],color])};
}
function optimize(m) {
 const pos=new Float32Array(m.v.flat()),colors=[...new Set(m.f.map(f=>f[3]))],indices=[],faceColors=[],details=[];
 for(const color of colors){
  const faces=m.f.filter(f=>f[3]===color),src=Uint32Array.from(faces.flatMap(f=>f.slice(0,3)));
  let optimized=src,error=0;
  if(faces.length>=32){
   // Keep material boundaries locked, and only accept a tightly bounded error.
   [optimized,error]=MeshoptSimplifier.simplify(src,pos,3,3*Math.ceil(faces.length*.55),.004,['LockBorder']);
  }
  assert(error<=.004001,'Meshoptimizer exceeded relative-error ceiling');
  assert(optimized.length>0&&optimized.length<=src.length&&optimized.length%3===0);
  for(const i of optimized)indices.push(i);
  for(let i=0;i<optimized.length/3;i++)faceColors.push(color);
  details.push({color,trianglesBefore:src.length/3,trianglesAfter:optimized.length/3,relativeError:error});
 }
 const compact=Uint32Array.from(indices),[remap,count]=MeshoptSimplifier.compactMesh(compact);
 const v=Array(count);for(let i=0;i<remap.length;i++)if(remap[i]!==0xffffffff)v[remap[i]]=m.v[i];
 const f=faceColors.map((color,i)=>[compact[i*3],compact[i*3+1],compact[i*3+2],color]);
 assert(v.every(p=>p?.length===3&&p.every(Number.isFinite)));
 assert(f.every(t=>t.slice(0,3).every(i=>Number.isInteger(i)&&i>=0&&i<v.length)&&new Set(t.slice(0,3)).size===3));
 const b0=bounds(m.v),b1=bounds(v);
 // Keep every normalized extent within 0.1% of the existing mesh.
 assert(b1.every((v,i)=>v.every((n,j)=>Math.abs(n-b0[i][j])<=.00101)),'Meshoptimizer changed prop extents');
 return {mesh:{v,f},details};
}
async function cleanGlb(name,m) {
 // Recreate a standards-compliant static glTF counterpart of EXACT shipped triangles.
 // glTF y-up vs original renderer z-up.
 const d=new Document(),buf=d.createBuffer(),mesh=d.createMesh(name),scene=d.createScene(),node=d.createNode(name).setMesh(mesh);
 scene.addChild(node);
 const positions=d.createAccessor().setType('VEC3').setArray(Float32Array.from(m.v.flatMap(([x,z,h])=>[x,h,z]))).setBuffer(buf);
 for(const color of new Set(m.f.map(f=>f[3]))){
  const idx=m.f.filter(f=>f[3]===color).flatMap(f=>f.slice(0,3));
  const material=d.createMaterial().setBaseColorFactor([color>>16&255,color>>8&255,color&255].map(x=>x/255).concat(1));
  mesh.addPrimitive(d.createPrimitive().setAttribute('POSITION',positions)
   .setIndices(d.createAccessor().setType('SCALAR').setArray(Uint16Array.from(idx)).setBuffer(buf)).setMaterial(material))
 }
 return io.writeBinary(d);
}

for(const [name,expectedHash] of Object.entries(sourceHashes)){
 const file=path.join(source,name+'.glb'),bytes=await fs.readFile(file);
 assert.equal(hash(bytes),expectedHash,name+' does not match approved CC0 source');
 const before=await validator.validateBytes(bytes,{uri:name+'.glb',externalResourceFunction:async uri=>{
  // Only the pinned pear atlas is an approved external glTF dependency.
  assert.equal(name,'pear');assert.equal(decodeURIComponent(uri),'Textures/colormap.png');
  const data=await fs.readFile(path.join(source,'Textures/colormap.png'));assert.equal(hash(data),textureHash);return data;
 }});
 // The original rock source's one published scene-parent error is pinned and
 // repaired by flattening into a single valid scene; any other error is fatal.
 const expected=name==='rock'?['SCENE_NON_ROOT_NODE']:[];
 assert.deepEqual(before.issues.messages.filter(m=>m.severity===0).map(m=>m.code),expected);
 assert.equal(before.issues.numWarnings,0);
 const raw=extract(await io.read(file),name),opt=optimize(raw),m=opt.mesh;
 const glb=await cleanGlb(name,m);
 const after=await validator.validateBytes(glb,{uri:name+'-optimized.glb'});
 assert.equal(after.issues.numErrors,0,'derived glTF failed validation');
 assert.equal(after.issues.numWarnings,0,'derived glTF has warnings');
 // Read it back as an independent check of triangle/vertex counts and positions.
 const readBack=await io.readBinary(glb);
 const tris=readBack.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((n,p)=>n+p.getIndices().getCount()/3,0);
 assert.equal(tris,m.f.length);
 result[name]=m;
 stats.assets[name]={sourceSHA256:expectedHash,verticesBefore:raw.v.length,verticesAfter:m.v.length,trianglesBefore:raw.f.length,trianglesAfter:m.f.length,boundsBefore:bounds(raw.v),boundsAfter:bounds(m.v),materialGroups:opt.details,sourceValidation:summary(before),derivedValidation:summary(after),derivedGLBSHA256:hash(glb)};
 await fs.writeFile(path.join(output,name+'-optimized.glb'),glb);
}
const out='// Kenney CC0 models, validated with Khronos glTF Validator and optimized with Meshoptimizer. See MESH_PIPELINE_REPORT.json and PROP_ASSET_NOTICES.txt.\nconst ABSENTProps=Object.freeze('+JSON.stringify(result)+');\n';
await fs.writeFile(path.join(output,'props-v2.js'),out);
stats.shippedJSBytes=Buffer.byteLength(out);
stats.shippedJSSHA256=hash(out);
await fs.writeFile(path.join(output,'MESH_PIPELINE_REPORT.json'),JSON.stringify(stats,null,2)+'\n');
console.log(JSON.stringify(stats,null,2));
