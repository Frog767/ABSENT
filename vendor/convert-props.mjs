import {NodeIO} from '@gltf-transform/core';
import path from 'node:path';
const source=process.argv[2],io=new NodeIO(),result={};
for(const name of ['radio','rock','pear']){
 const doc=await io.read(path.join(source,name+'.glb'));const vertices=[],faces=[];
 for(const node of doc.getRoot().listNodes()){
  const mesh=node.getMesh();if(!mesh)continue;
  const m=node.getWorldMatrix();
  for(const primitive of mesh.listPrimitives()){
   if(primitive.getMode()!==4)continue;
   const a=primitive.getAttribute('POSITION'),idx=primitive.getIndices()?.getArray(),base=vertices.length;
   const color=primitive.getMaterial()?.getBaseColorFactor()||[1,1,1,1];const textured=!!primitive.getMaterial()?.getBaseColorTexture();
   for(let i=0;i<a.getCount();i++){
    const [x,y,z]=a.getElement(i,[]);vertices.push([m[0]*x+m[4]*y+m[8]*z+m[12],m[2]*x+m[6]*y+m[10]*z+m[14],m[1]*x+m[5]*y+m[9]*z+m[13]]);
   }
   const colorHex=textured?(name==='pear'?0xb3ac4c:name==='rock'?0x77766d:0x63544b):color.slice(0,3).reduce((n,v)=>n*256+Math.round(v*255),0);
   for(let j=0;j<(idx?.length||a.getCount());j+=3)faces.push([base+(idx?idx[j]:j),base+(idx?idx[j+1]:j+1),base+(idx?idx[j+2]:j+2),colorHex])
  }
 }
 const bounds=[0,1,2].map(i=>[Math.min(...vertices.map(v=>v[i])),Math.max(...vertices.map(v=>v[i]))]);
 const span=Math.max(...bounds.map(v=>v[1]-v[0]));const pivot=bounds.map(([lo,hi],i)=>i===2?lo:(lo+hi)/2);
 const lookup=new Map(),unique=[],keys=vertices.map(v=>{const p=v.map((x,i)=>Math.round((x-pivot[i])/span*10000)/10000),key=p.join(',');if(!lookup.has(key)){lookup.set(key,unique.length);unique.push(p)}return lookup.get(key)})
 result[name]={v:unique,f:faces.map(([a,b,c,color])=>[keys[a],keys[b],keys[c],color])};
 console.error(name,vertices.length,'->',unique.length,faces.length);
}
console.log('// Kenney CC0 models, flattened and deduplicated via glTF Transform. See PROP_ASSET_NOTICES.txt.\nconst ABSENTProps=Object.freeze('+JSON.stringify(result)+');');
