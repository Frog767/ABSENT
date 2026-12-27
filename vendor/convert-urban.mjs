// Offline conversion of the two CC0 Quaternius building packs.
// npm install --save-exact --ignore-scripts --no-audit --no-fund @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 meshoptimizer@1.3.0 pngjs@7.0.0
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {MeshoptDecoder} from 'meshoptimizer'
import png from 'pngjs'
await MeshoptDecoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder})
const dir=process.argv[2]||'.',output=process.argv[3]||'urban-v1.js'
const sourceSpecs={
 facadeBrickwork:{file:'bricks-small.glb',sha:'bfce787646a1beb9aa711e3c18a15a606c37d8aed30fefd91e046964b016e4c0',mirror:true,tint:[.55,.32,.26]},
 roofConduit:{file:'pipe-l.glb',sha:'4493d667e486406aed0641cb55c4bda9fe9d6b09dd1b8d12cafa1dacfb6149ea',mirror:true,tint:[.47,.49,.46]},
 downtownWindowFrame:{file:'downtown-source/Brick_Window_Trim_Single.gltf',sha:'cd30951c3d67ba2e811367ed09d0714d4fecc62625ca8fb72642e86355447523',keepMaterials:['MI_Trim','MI_Glass']},
 downtownCornice:{file:'downtown-source/Cornice_Trim_Center.gltf',sha:'fe4c40e61284b264da4b366ae738d8e573afc2a536658bb4dedf2f1bdcc3d9b7'}
}
const dependencyHashes={
 'downtown-source/Brick_Window_Trim_Single.bin':'ef540db1d55ace3f0f02d6bc267afb53e7d4215bff9ddf75eb523e0d0872bd32',
 'downtown-source/T_RedBrick_Normal.png':'147f14d7f665d2598d0d796bd02a227f6b8b0fbc790c3e0737b1b90128101c93',
 'downtown-source/T_RedBrick_BaseColor.png':'ea85bfc02c4c807265a85f7ab50656f7eaa19f6567301d362d78c1d06da161ab',
 'downtown-source/T_RedBrick_ORM.png':'dfba8a1da5ca7dcff1b707a051e82717e93013c2ad36c93b7a41b0f331414b70',
 'downtown-source/Cornice_Trim_Center.bin':'ea818dfa37288175f7e2b9dd8431bc2505144b516e7a72d0481865d6ade81aeb',
 'downtown-source/T_Trim_Normal.png':'95fa43093067956fa6e206408f3e2f2302c18c7453b75a02f6e29fe57e2cd041',
 'downtown-source/T_Trim_BaseColor.png':'c3334902f8315783477eec63e2d462f8cefedf9c55b41ef452d8374b5603f08e',
 'downtown-source/T_Trim_ORM.png':'52449f201ad3cf606a2eb2972702b10051c369cdc67b6fadd109502b4735d7fb'
}
function verify(file,sha){
 const b=fs.readFileSync(path.join(dir,file)),got=crypto.createHash('sha256').update(b).digest('hex')
 if(got!==sha)throw new Error('source SHA changed, verify source again: '+file)
}
for(const [f,hash]of Object.entries(dependencyHashes))verify(f,hash)
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const norm=v=>{const m=Math.hypot(...v);return m?v.map(x=>x/m):v}
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
const sun=norm([-.42,.32,.86])
const srgbToLinear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4
const linearToSrgb=v=>v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055
const texCache=new Map()
function sampleTex(texture,uv,material){
 if(!texture)return [1,1,1]
 if(!texCache.has(texture))texCache.set(texture,png.PNG.sync.read(Buffer.from(texture.getImage())))
 const im=texCache.get(texture),info=material.getBaseColorTextureInfo()
 function wrap(t,code){
  if(code===33071)return Math.max(0,Math.min(1,t))
  if(code===33648){const f=Math.floor(t),r=t-f;return Math.abs(f%2)===1?1-r:r}
  return t-Math.floor(t)
 }
 const u=wrap(uv[0],info.getWrapS()),v=wrap(uv[1],info.getWrapT())
 // GLTF v origin upper left; PNG rows same direction.
 const x=Math.min(im.width-1,Math.floor(u*im.width)),y=Math.min(im.height-1,Math.floor(v*im.height))
 const p=(x+y*im.width)*4
 return [0,1,2].map(c=>srgbToLinear(im.data[p+c]/255))
}
function faceColour(material,uvs,n,spec){
 const tex=material?.getBaseColorTexture(),factor=material?.getBaseColorFactor()||[1,1,1,1]
 let rgb=[1,1,1]
 if(tex&&uvs){
  const bary=[[1/3,1/3,1/3],[.6,.2,.2],[.2,.6,.2],[.2,.2,.6]]
  const shades=bary.map(w=>sampleTex(tex,[0,1].map(k=>w.reduce((s,a,i)=>s+a*uvs[i][k],0)),material))
  rgb=[0,1,2].map(c=>shades.reduce((s,v)=>s+v[c],0)/shades.length)
 }
 rgb=rgb.map((c,i)=>linearToSrgb(c*factor[i]))
 // The verified mirror conversion of Ultimate Buildings uses a single neutral
 // material with no original image atlas; re-tint geometry explicitly as
 // brick and old metal while retaining its source factor/shading.
 if(spec.tint)rgb=rgb.map((v,i)=>v*spec.tint[i])
 else {
  const gray=.22*rgb[0]+.65*rgb[1]+.13*rgb[2]
  rgb=rgb.map(v=>.85*v+.15*gray)
 }
 const shade=.73+.25*Math.max(0,dot(norm(n),sun))
 return rgb.reduce((k,x)=>k*256+Math.round(Math.max(0,Math.min(1,x*shade))*255),0)
}
const out={}
for(const [name,spec] of Object.entries(sourceSpecs)){
 verify(spec.file,spec.sha)
 const doc=await io.read(path.join(dir,spec.file))
 if(spec.mirror&&doc.getRoot().getAsset().extras?.license!=='CC0-1.0')throw new Error('missing embedded CC0: '+name)
 const vertices=[],faces=[]
 for(const node of doc.getRoot().listNodes()){
  const mesh=node.getMesh();if(!mesh)continue
  const m=node.getWorldMatrix()
  for(const prim of mesh.listPrimitives()){
   if(prim.getMode()!==4||spec.keepMaterials&&!spec.keepMaterials.includes(prim.getMaterial()?.getName()))continue
   const a=prim.getAttribute('POSITION'),idx=prim.getIndices()?.getArray(),base=vertices.length
   const mat=prim.getMaterial(),uvName='TEXCOORD_'+(mat?.getBaseColorTextureInfo()?.getTexCoord()||0),uv=prim.getAttribute(uvName)
   for(let i=0;i<a.getCount();i++){
    const [x,y,z]=a.getElement(i,[])
    vertices.push([m[0]*x+m[4]*y+m[8]*z+m[12],m[2]*x+m[6]*y+m[10]*z+m[14],m[1]*x+m[5]*y+m[9]*z+m[13]])
   }
   for(let j=0;j<(idx?.length||a.getCount());j+=3){
    const ii=[0,1,2].map(k=>idx?idx[j+k]:j+k),p=ii.map(i=>vertices[base+i]),n=cross(sub(p[2],p[0]),sub(p[1],p[0]))
    const uvs=uv?ii.map(i=>uv.getElement(i,[])):null
    faces.push([...ii.map(i=>base+i),faceColour(mat,uvs,n,spec)])
   }
  }
 }
 const bounds=[0,1,2].map(i=>[Math.min(...vertices.map(v=>v[i])),Math.max(...vertices.map(v=>v[i]))])
 const span=Math.max(...bounds.map(([lo,hi])=>hi-lo)),pivot=bounds.map(([lo,hi],i)=>i===2?lo:(lo+hi)/2)
 const keys=new Map(),v=[],f=[],seen=new Set()
 const q=vertices.map(p=>p.map((a,i)=>Math.round((a-pivot[i])*10000/span)/10000||0))
 function index(i){const p=q[i],key=p.join(',');if(!keys.has(key)){keys.set(key,v.length);v.push(p)}return keys.get(key)}
 for(const [i,j,k,color] of faces){
  if(Math.hypot(...cross(sub(q[j],q[i]),sub(q[k],q[i])))<1e-8)continue
  const ii=[i,j,k].map(index),key=ii.slice().sort((a,b)=>a-b).join(',')
  if(seen.has(key))continue;seen.add(key);f.push([...ii,color])
 }
 if(!v.length||!f.length||v.flat().some(x=>!Number.isFinite(x))||f.length>400)throw new Error('invalid '+name)
 out[name]={v,f}
 console.log(name,'vertices',v.length,'triangles',f.length,'colors',new Set(f.map(x=>x[3])).size,'extent',v[0].map((_,i)=>[Math.min(...v.map(p=>p[i])),Math.max(...v.map(p=>p[i]))]))
}
fs.writeFileSync(output,'// Quaternius Ultimate Buildings + Downtown City MegaKit Standard CC0. See URBAN_ASSET_NOTICES.txt.\nconst ABSENTUrban=Object.freeze('+JSON.stringify(out)+');\n')
