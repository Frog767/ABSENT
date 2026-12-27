import {NodeIO} from '@gltf-transform/core'
import {MeshoptSimplifier} from 'meshoptimizer'
import sharp from 'sharp'
import fs from 'node:fs/promises'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const [source,out]=process.argv.slice(2);assert(source&&out);await fs.mkdir(out,{recursive:true});await MeshoptSimplifier.ready
const names=["pliers", "rusted_hacksaw", "cross_pein_hammer", "tire_pump", "rusted_wheel_rim_01", "industrial_storage_cart", "modular_chainlink_fence", "rollershutter_door", "modular_industrial_pipes_01", "korean_fire_extinguisher_01"]
const limits={"pliers": 600, "rusted_hacksaw": 600, "cross_pein_hammer": 600, "tire_pump": 600, "rusted_wheel_rim_01": 600, "industrial_storage_cart": 1200, "modular_chainlink_fence": 1200, "rollershutter_door": 600, "modular_industrial_pipes_01": 1200, "korean_fire_extinguisher_01": 600}
const selected={modular_chainlink_fence:'modular_chainlink_fence',modular_industrial_pipes_01:'modular_industrial_pipes_01_pipe01',rollershutter_door:'rollershutter_door'}
const sourceMeta=JSON.parse(await fs.readFile(new URL('./source-metadata.json',import.meta.url),'utf8'));
const io=new NodeIO(),result={},report={},md5=b=>createHash('md5').update(b).digest('hex')
const rnd=x=>Math.round(x*10000)/10000
function bb(v){return [0,1,2].map(i=>{let a=Infinity,b=-Infinity;for(const p of v){a=Math.min(a,p[i]);b=Math.max(b,p[i])}return [a,b]})}
for(const name of names){
 const root=path.join(source,name),raw=await fs.readFile(path.join(root,name+'_1k.gltf')),meta={...sourceMeta[name].gltf,include:sourceMeta[name].files}
 assert.equal(md5(raw),meta.md5);const original=JSON.parse(raw)
 // Read only original geometry and diffuse maps in the derived copy. Original glTF is untouched.
 const d=structuredClone(original),images=[],textures=[],kept=new Map()
 for(const m of d.materials){
  const p=m.pbrMetallicRoughness||{},b=p.baseColorTexture
  if(b){const source=d.textures[b.index].source,uri=d.images[source].uri;if(!kept.has(uri)){kept.set(uri,images.length);images.push({uri});textures.push({source:images.length-1})}p.baseColorTexture={index:kept.get(uri),texCoord:b.texCoord||0}}
  delete p.metallicRoughnessTexture;delete m.normalTexture;delete m.occlusionTexture;delete m.emissiveTexture;delete m.extensions
 }
 d.images=images;d.textures=textures;delete d.extensionsUsed;delete d.extensionsRequired
 for(const f of d.buffers)assert.equal(md5(await fs.readFile(path.join(root,f.uri))),meta.include[f.uri].md5)
 for(const t of images)assert.equal(md5(await fs.readFile(path.join(root,t.uri))),meta.include[t.uri].md5)
 const clean=path.join(root,'derived-diffuse.gltf');await fs.writeFile(clean,JSON.stringify(d))
 const doc=await io.read(clean),prims=[],all=[]
 for(const n of doc.getRoot().listNodes()){
  const mesh=n.getMesh();if(!mesh||(selected[name]&&n.getName()!==selected[name]))continue;const world=n.getWorldMatrix()
  for(const p of mesh.listPrimitives()){
   if(p.getMode()!==4)continue
   const positions=p.getAttribute('POSITION'),uv=p.getAttribute('TEXCOORD_0'),idx=p.getIndices()?.getArray(),v=[],u=[]
   assert(uv&&idx)
   for(let k=0;k<positions.getCount();k++){
    const [x,y,z]=positions.getElement(k,[]);v.push([world[0]*x+world[4]*y+world[8]*z+world[12],world[2]*x+world[6]*y+world[10]*z+world[14],world[1]*x+world[5]*y+world[9]*z+world[13]]);u.push(uv.getElement(k,[]))
   }
   all.push(...v);prims.push({v,u,idx:Uint32Array.from(idx),wire:name==='modular_chainlink_fence'&&p.getMaterial()?.getName()==='modular_chainlink_fence_wire',tex:p.getMaterial()?.getBaseColorTexture(),factor:p.getMaterial()?.getBaseColorFactor()||[1,1,1,1]})
  }
 }
 const bounds=bb(all),span=Math.max(...bounds.map(([a,b])=>b-a)),pivot=bounds.map(([a,b],i)=>i===2?a:(a+b)/2)
 assert(span>0);let verts=[],faces=[],total=prims.reduce((s,p)=>s+p.idx.length/3,0),maxErr=0
 const texCache=new Map()
 for(const a of prims){const normalized=a.v.map(p=>p.map((c,i)=>(c-pivot[i])/span));const pos=Float32Array.from(normalized.flat()),uv=Float32Array.from(a.u.flat())
  const target=Math.min(a.idx.length,3*Math.max(24,Math.round(limits[name]*(a.idx.length/3)/total)))
  let [idx,error]=MeshoptSimplifier.simplifyWithAttributes(a.idx,pos,3,uv,2,[.04,.04],null,target,.04,['Permissive','RegularizeLight'])
  if(idx.length>target*1.7){const [sl,e]=MeshoptSimplifier.simplifySloppy(a.idx,pos,3,null,target,.025);if(sl.length&&sl.length<idx.length&&e<=.025){idx=sl;error=e}}
  maxErr=Math.max(maxErr,error);let img
  if(a.tex){if(!texCache.has(a.tex)){texCache.set(a.tex,await sharp(a.tex.getImage()).removeAlpha().raw().toBuffer({resolveWithObject:true}))}img=texCache.get(a.tex)}
  const base=verts.length,[remap,num]=MeshoptSimplifier.compactMesh(idx),compact=Array(num),texUV=Array(num)
  for(let i=0;i<remap.length;i++)if(remap[i]!==0xffffffff){compact[remap[i]]=normalized[i].map(rnd);texUV[remap[i]]=a.u[i]}
  verts.push(...compact)
  for(let i=0;i<idx.length;i+=3){const ids=[idx[i],idx[i+1],idx[i+2]],ps=ids.map(k=>compact[k]);if(new Set(ps.map(p=>p.join(','))).size!==3)continue
   let rgb=a.factor.slice(0,3).map(x=>Math.round(x*255));if(img){const t=ids.map(k=>texUV[k]),uv=[0,1].map(k=>t.reduce((n,a)=>n+a[k],0)/3);const {width,height,channels}=img.info,x=Math.min(width-1,Math.max(0,Math.floor((uv[0]-Math.floor(uv[0]))*width))),y=Math.min(height-1,Math.max(0,Math.floor((uv[1]-Math.floor(uv[1]))*height))),at=(y*width+x)*channels;rgb=[0,1,2].map(k=>img.data[at+k]*a.factor[k])}
   const color=rgb.reduce((n,c)=>n*256+Math.max(0,Math.min(255,Math.round(c/8)*8)),0)
   const face=[...ids.map(k=>k+base),color];if(a.wire)face.push(25);faces.push(face)
  }
 }
 assert(verts.every(v=>v.every(Number.isFinite)));assert(faces.length>0&&faces.length<limits[name]*4);assert(faces.every(f=>f.slice(0,3).every(i=>i>=0&&i<verts.length)))
 const clipped=bb(verts);assert(clipped[2][0]>=-.02&&clipped[2][0]<.04)
 result[name]={v:verts,f:faces};report[name]={sourceMD5:meta.md5,trianglesBefore:total,trianglesAfter:faces.length,vertices:verts.length,maxRelativeError:maxErr,bounds:clipped,colors:new Set(faces.map(f=>f[3])).size}
 console.log(name,JSON.stringify(report[name]))
}
await fs.writeFile(path.join(out,'garage-props-v1.js'),'// Poly Haven original CC0 derived geometry; see GARAGE_PROP_NOTICES.txt\nconst ABSENTGarageProps=Object.freeze('+JSON.stringify(result)+');\n')
await fs.writeFile(path.join(out,'garage-report.json'),JSON.stringify(report,null,2)+'\n')
