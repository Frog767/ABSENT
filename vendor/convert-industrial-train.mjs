// Kenney CC0 texture-atlas meshes converted to ABSENT v/f. Development only.
// Usage: node convert-industrial-train.mjs <source> <output>
// npm install --save-exact --ignore-scripts @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 meshoptimizer@1.3.0 gltf-validator@2.0.0-dev.3.10 sharp@0.35.6
import {Document,NodeIO} from '@gltf-transform/core';
import {KHRTextureTransform} from '@gltf-transform/extensions';
import {MeshoptSimplifier} from 'meshoptimizer';
import validator from 'gltf-validator';
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const [src,out]=process.argv.slice(2);assert(src&&out);
await fs.mkdir(out,{recursive:true});
const io=new NodeIO().registerExtensions([KHRTextureTransform]),sha=x=>createHash('sha256').update(x).digest('hex');
await MeshoptSimplifier.ready;
const cfgs=[
 {name:'warehouse',file:'industrial/building-s.glb',sha:'065fbcbeb5e79ab21d8cd71b69b925a41d842e6f61296078619e6682d4487a82',texSha:'950f4f891ebd05a2affac810e6eeb0fea1511bc39039b65a3cbf2e17d17bc6a2',rotate:true,target:[5/9,1,3.2/9],error:.012,ratio:.5,budget:875,pack:'City Kit Industrial 2.0',page:'https://opengameart.org/content/city-kit-industrial',archive:'https://opengameart.org/sites/default/files/kenney_city-kit-industrial_2.0.zip',archiveSHA:'5b381164e5760f3830a2dbee43b972deee38b2a695d091b56e238ab2910c96d2'},
 {name:'damagedTrack',file:'train/railroad-damaged-straight.glb',sha:'da9f7d69c1c3902c2fa5058c2e2b9ebc67018b2852df99499c726d73c87f604a',texSha:'e264660f3fc9ecbd642bdb7fb7b7dc10755a061560a66651baf48274c729af09',rotate:false,target:[1.54/6,1,.15/6],error:.006,ratio:.7,budget:376,pack:'Train Kit 1.1',page:'https://opengameart.org/content/train-kit',archive:'https://opengameart.org/sites/default/files/kenney_train-kit_0.zip',archiveSHA:'cf50d77e8cbacbf38dd50826d4bce5392db8e4f67373d3c4e583b0ed0e474475'}
];
const report={creator:'Kenney',license:'CC0-1.0 Universal',tools:{gltfTransform:'4.5.1',meshoptimizer:'1.3.0',gltfValidator:'2.0.0-dev.3.10',sharp:sharp.versions.sharp},models:{}},result={};
const bounds=v=>[0,1,2].map(i=>[Math.min(...v.map(a=>a[i])),Math.max(...v.map(a=>a[i]))]);
const summary=r=>({errors:r.issues.numErrors,warnings:r.issues.numWarnings,infos:r.issues.numInfos,issues:r.issues.messages.map(m=>m.code)});
const round=x=>Math.round(x*10000)/10000;
for(const cfg of cfgs){
 const file=path.join(src,cfg.file),bytes=await fs.readFile(file),texFile=path.join(path.dirname(file),'Textures/colormap.png'),texture=await fs.readFile(texFile);
 assert.equal(sha(bytes),cfg.sha);assert.equal(sha(texture),cfg.texSha);
 const sourceValidation=await validator.validateBytes(bytes,{uri:path.basename(file),externalResourceFunction:async uri=>{
  assert.equal(decodeURIComponent(uri),'Textures/colormap.png');return texture;
 }});
 assert.equal(sourceValidation.issues.numErrors,0);assert.equal(sourceValidation.issues.numWarnings,0);
 const doc=await io.read(file),{data:pixels,info}=await sharp(texture).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.equal(info.width,512);assert.equal(info.height,512);assert.equal(info.channels,4);
 const sourceVertices=[],sourceFaces=[];
 function sample(u,v){
  // glTF UV origin is upper-left. Kenney's atlas uses flat colored swatches.
  const x=Math.max(0,Math.min(info.width-1,Math.floor(u*info.width))),y=Math.max(0,Math.min(info.height-1,Math.floor(v*info.height)));
  const p=(y*info.width+x)*4;
  return (pixels[p]<<16)|(pixels[p+1]<<8)|pixels[p+2];
 }
 for(const n of doc.getRoot().listNodes()){
  const mesh=n.getMesh();if(!mesh)continue;const t=n.getWorldMatrix();
  for(const pr of mesh.listPrimitives()){
   assert.equal(pr.getMode(),4);
   const pos=pr.getAttribute('POSITION'),idx=pr.getIndices()?.getArray(),base=sourceVertices.length,mat=pr.getMaterial(),ti=mat.getBaseColorTextureInfo(),transform=ti.getExtension('KHR_texture_transform'),tex=mat.getBaseColorTexture();
   assert.equal(sha(tex.getImage()),cfg.texSha);
   assert.deepEqual(transform.getOffset(),[0,0]);assert.deepEqual(transform.getScale(),[1,1]);assert.equal(transform.getRotation(),0);
   assert.equal(ti.getTexCoord(),0);
   const uv=pr.getAttribute('TEXCOORD_0');
   for(let i=0;i<pos.getCount();i++){
    const [x,y,z]=pos.getElement(i,[]),wx=t[0]*x+t[4]*y+t[8]*z+t[12],wz=t[2]*x+t[6]*y+t[10]*z+t[14],h=t[1]*x+t[5]*y+t[9]*z+t[13];
    sourceVertices.push(cfg.rotate?[wz,-wx,h]:[wx,wz,h]);
   }
   for(let i=0;i<(idx?.length||pos.getCount());i+=3){
    const ids=[0,1,2].map(j=>idx?idx[i+j]:i+j),uvs=ids.map(k=>uv.getElement(k,[]));
    const [u,v]=[0,1].map(k=>uvs.reduce((s,a)=>s+a[k],0)/3),color=sample(u,v);
    sourceFaces.push([...ids.map(k=>base+k),color]);
   }
  }
 }
 const b0=bounds(sourceVertices),span=Math.max(...b0.map(a=>a[1]-a[0])),pivot=b0.map(([a,b],i)=>i===2?a:(a+b)/2),unique=[],lookup=new Map();
 const remap=sourceVertices.map(v=>{const p=v.map((x,i)=>round((x-pivot[i])/span)),k=p.join(',');if(!lookup.has(k)){lookup.set(k,unique.length);unique.push(p)}return lookup.get(k)});
 const raw=sourceFaces.map(([a,b,c,color])=>[remap[a],remap[b],remap[c],color]).filter(t=>new Set(t.slice(0,3)).size===3);
 const colors=[...new Set(raw.map(t=>t[3]))];assert(colors.length>=3&&colors.length<=100,'unexpected texture atlas palette');
 const pos=Float32Array.from(unique.flat()),indices=[],faceColors=[],groups=[];
 for(const color of colors){
  const faces=raw.filter(t=>t[3]===color),original=Uint32Array.from(faces.flatMap(f=>f.slice(0,3)));let simplified=original,error=0;
  if(faces.length>=32)[simplified,error]=MeshoptSimplifier.simplify(original,pos,3,3*Math.ceil(faces.length*cfg.ratio),cfg.error,['LockBorder']);
  assert(simplified.length>0&&simplified.length<=original.length&&simplified.length%3===0&&error<=cfg.error+.000001);
  indices.push(...simplified);faceColors.push(...Array(simplified.length/3).fill(color));groups.push({color,trianglesBefore:original.length/3,trianglesAfter:simplified.length/3,relativeError:error});
 }
 const compact=Uint32Array.from(indices),[compRemap,count]=MeshoptSimplifier.compactMesh(compact),v0=Array(count);
 for(let i=0;i<compRemap.length;i++)if(compRemap[i]!==0xffffffff)v0[compRemap[i]]=unique[i];
 const b1=bounds(unique),b2=bounds(v0);assert(b2.every((p,i)=>p.every((x,j)=>Math.abs(x-b1[i][j])<=.025)),'extent simplification');
 const v=v0.map(p=>p.map((x,i)=>round((x-(i===2?b2[i][0]:(b2[i][0]+b2[i][1])/2))/(b2[i][1]-b2[i][0])*cfg.target[i])));
 const f=faceColors.map((color,i)=>[compact[i*3],compact[i*3+1],compact[i*3+2],color]);
 assert(v.every(a=>a?.length===3&&a.every(Number.isFinite)));
 assert(f.every(t=>t.slice(0,3).every(i=>Number.isInteger(i)&&i>=0&&i<v.length)&&new Set(t.slice(0,3)).size===3));
 console.error(cfg.name,sourceFaces.length,f.length,colors.length);assert(f.length<=cfg.budget,'triangle budget');
 const d=new Document(),buf=d.createBuffer(),mesh=d.createMesh(cfg.name),scene=d.createScene();scene.addChild(d.createNode(cfg.name).setMesh(mesh));
 const a=d.createAccessor().setType('VEC3').setArray(Float32Array.from(v.flatMap(([x,z,h])=>[x,h,z]))).setBuffer(buf);
 for(const color of colors){
  const mat=d.createMaterial().setBaseColorFactor([color>>16&255,color>>8&255,color&255].map(x=>x/255).concat(1)),idx=f.filter(t=>t[3]===color).flatMap(t=>t.slice(0,3));
  mesh.addPrimitive(d.createPrimitive().setAttribute('POSITION',a).setIndices(d.createAccessor().setType('SCALAR').setArray(Uint16Array.from(idx)).setBuffer(buf)).setMaterial(mat));
 }
 const glb=await io.writeBinary(d),derivedValidation=await validator.validateBytes(glb,{uri:cfg.name+'-derived.glb'});
 assert.equal(derivedValidation.issues.numErrors,0);assert.equal(derivedValidation.issues.numWarnings,0);
 await fs.writeFile(path.join(out,cfg.name+'-derived.glb'),glb);
 result[cfg.name]={v,f};report.models[cfg.name]={pack:cfg.pack,page:cfg.page,archive:cfg.archive,archiveSHA256:cfg.archiveSHA,sourceFile:cfg.file,sourceSHA256:cfg.sha,textureSHA256:cfg.texSha,sourceValidation:summary(sourceValidation),sourceTriangles:sourceFaces.length,weldedVertices:unique.length,triangles:f.length,vertices:v.length,groups,shippedBounds:bounds(v),derivedGLBSHA256:sha(glb),derivedValidation:summary(derivedValidation)};
}
const js='// Kenney CC0 City Kit Industrial + Train Kit; native texture-atlas colors extracted and validated offline. See KENNEY_INDUSTRY_NOTICES.txt.\nconst ABSENTIndustryArt=Object.freeze('+JSON.stringify(result)+');\n';
await fs.writeFile(path.join(out,'industry-art-v1.js'),js);
report.shippedJSBytes=Buffer.byteLength(js);report.shippedJSSHA256=sha(js);
await fs.writeFile(path.join(out,'INDUSTRY_MESH_REPORT.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
