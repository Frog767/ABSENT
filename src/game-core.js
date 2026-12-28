'use strict'
const ABSENT_BUILD_ID='2980-1'
const coreBootStarted=performance.now();let coreBootReady=null
// Uncontrolled first loads also fail closed before touching a checkpoint.
const pageBuild=document.querySelector?.('meta[name="absent-build"]')?.content
if((pageBuild&&pageBuild!==ABSENT_BUILD_ID)||typeof ABSENT_SHADER_BUILD!=='string'||ABSENT_SHADER_BUILD!==ABSENT_BUILD_ID||typeof ABSENT_ACTOR_BUILD!=='string'||ABSENT_ACTOR_BUILD!==ABSENT_BUILD_ID||typeof ABSENT_MOTION_MATH_VERSION!=='string'||ABSENT_MOTION_MATH_VERSION!=='motion-v1'||typeof ABSENTMotionMath!=='object'||typeof ABSENT_NEAREST_PILE_VERSION!=='string'||ABSENT_NEAREST_PILE_VERSION!=='nearest-v1'||typeof ABSENTNearestPile!=='object'||typeof ABSENT_SURVIVAL_BUILD!=='string'||ABSENT_SURVIVAL_BUILD!==ABSENT_BUILD_ID||typeof ABSENT_INFECTED_BUILD!=='string'||ABSENT_INFECTED_BUILD!==ABSENT_BUILD_ID||typeof ABSENT_AUDIO_BUILD!=='string'||ABSENT_AUDIO_BUILD!==ABSENT_BUILD_ID){
 const mount=document.getElementById('ui')
 mount.innerHTML='<section class="panel"><small>ABSENT · Game update</small><h2>Update still downloading</h2><p>These files belong to different releases. Your saved game has not changed. Refresh once the download is ready.</p><button id="buildReload">Refresh game</button></section>'
 const reload=document.getElementById('buildReload');if(reload)reload.onclick=()=>location.reload()
 if(typeof navigator!=='undefined'&&navigator.serviceWorker)navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{})
 throw Error('ABSENT build mismatch; checkpoint untouched')
}

const $=id=>document.getElementById(id),ui=$('ui'),W=$('world'),F=$('fx'),c=F.getContext('2d'),gl=W.getContext('webgl',{antialias:true,alpha:false})
if(!gl){ui.innerHTML='<section class="panel">3D graphics unavailable. Open this file in a browser with WebGL enabled.</section>';throw Error('WebGL unavailable')}
const prog=gl.createProgram()
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s)}
shader(gl.VERTEX_SHADER,ABSENTWorldShaders.vertex)
// Extension is optional; any compile failure falls back to the exact old path.
let rainDerivatives=false
try{
 if(gl.getExtension('OES_standard_derivatives')){
  shader(gl.FRAGMENT_SHADER,'#extension GL_OES_standard_derivatives : enable\n#define ABSENT_DERIVATIVE_AA 1\n'+ABSENTWorldShaders.fragment)
  rainDerivatives=true
 }else shader(gl.FRAGMENT_SHADER,ABSENTWorldShaders.fragment)
}catch{shader(gl.FRAGMENT_SHADER,ABSENTWorldShaders.fragment)}
gl.linkProgram(prog);gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.36,.47,.48,1)
const uniforms={},loc=n=>uniforms[n]??(uniforms[n]=gl.getUniformLocation(prog,n)),cam=loc('cam'),tilt=loc('tilt')
// The WebGL1 texture is power-of-two, locally bundled, and ready before
// the first frame. Unit zero remains reserved for the rain reflection.
const groundTexture=gl.createTexture()
gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,groundTexture)
const groundPixels=new Uint8Array(4096)
for(let i=0;i<groundPixels.length;i++)groundPixels[i]=parseInt(ABSENTArt.forestHex.slice(i*2,i*2+2),16)
// Basis Universal transcodes ETC1 blocks offline; ETC2 RGB8 is compatible.
function uploadGroundCompressed(){
 try{
  if(typeof atob!=='function'||!ABSENTGroundCompressed)return null
  const a=ABSENTGroundCompressed
  const etc1=gl.getExtension('WEBGL_compressed_texture_etc1')
  const etc2=etc1?null:gl.getExtension('WEBGL_compressed_texture_etc')
  const format=etc1?.COMPRESSED_RGB_ETC1_WEBGL||etc2?.COMPRESSED_RGB8_ETC2
  if(typeof format!=='number')return null
  const blocks=Uint8Array.from(atob(a.etc1),c=>c.charCodeAt(0))
  if(a.width!==128||a.height!==128||blocks.length!==8192)return null
  gl.compressedTexImage2D(gl.TEXTURE_2D,0,format,a.width,a.height,0,blocks)
  return gl.getError()===gl.NO_ERROR?(etc1?'ETC1':'ETC2'):null
 }catch{return null}
}
const groundTextureMode=uploadGroundCompressed()||'LUMINANCE'
if(groundTextureMode==='LUMINANCE')gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,64,64,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,groundPixels)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT)
gl.uniform1i(loc('groundTexture'),1);gl.uniform1i(loc('reflection'),0)
// A single power-of-two texture carries four independent grayscale maps.
const surfaceAtlas=gl.createTexture(),surfaceSize=ABSENTMaterials.size
const surfacePixels=new Uint8Array(surfaceSize*surfaceSize*4)
for(let i=0;i<surfacePixels.length;i++)surfacePixels[i]=parseInt(ABSENTMaterials.rgbaHex.slice(i*2,i*2+2),16)
gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,surfaceAtlas)
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,surfaceSize,surfaceSize,0,gl.RGBA,gl.UNSIGNED_BYTE,surfacePixels)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT)
gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(loc('surfaceAtlas'),2)
// Two film-grain frames and a seamless cloud tile, baked from actual
// source GLSL by the development-only glslify builder. One tiny texture.
const atmosphereTexture=gl.createTexture(),atmosphereSize=ABSENTAtmosphere.size
const atmospherePixels=new Uint8Array(atmosphereSize*atmosphereSize*4)
for(let i=0;i<atmospherePixels.length;i++)atmospherePixels[i]=parseInt(ABSENTAtmosphere.rgbaHex.slice(i*2,i*2+2),16)
gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,atmosphereTexture)
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,atmosphereSize,atmosphereSize,0,gl.RGBA,gl.UNSIGNED_BYTE,atmospherePixels)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT)
gl.uniform1i(loc('atmosphereTexture'),3);gl.activeTexture(gl.TEXTURE0)
const MAT=Object.freeze({asphalt:5,pavement:6,moss:7,roadDamage:8,gravel:9,forest:10,leaves:11,mud:12,soil:13,path:14,burned:15,plaster:16,boards:17,corrugated:18,grate:19,rust:20,roof:21,clinic:22,carpet:23,denim:24,plywood:26,peelingWood:27,wornWood:28,wornConcrete:29,wornTile:30,rustShutter:31,weatherSiding:32,peelingWall:33,brickPatch:34,garageWood:35,mainRoad:36,countyAsphalt:37,crosswalkBrick:38,mossBrick:39,dinerBrick:40,brokenBrick:41,clinicCrack:42,weatheredBlue:43,damagedFloor:44,debris:45,blockWall:46,grassGround:47,ruralPath:48,brownMud:49,gravelVerge:50,oldFloor:51,weatheredTimber:52,wallpaper:53,paintedRust:54,oldShutter:55})
const polySurfaceTexture=gl.createTexture();let polyAtlasReady=false
gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,polySurfaceTexture)
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]))
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
gl.uniform1i(loc('polySurfaceTexture'),4);gl.activeTexture(gl.TEXTURE0)
if(typeof Image==='function'){
 const img=new Image();img.onload=()=>{
  if(img.naturalWidth!==256||img.naturalHeight!==256)return
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,polySurfaceTexture)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
  polyAtlasReady=gl.getError()===gl.NO_ERROR;gl.activeTexture(gl.TEXTURE0)
 };img.src='vendor/poly-surfaces-v1.png'
}
const fourthSurfaceTexture=gl.createTexture();let fourthAtlasReady=false
gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,fourthSurfaceTexture)
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]))
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
gl.uniform1i(loc('fourthSurfaceTexture'),6);gl.activeTexture(gl.TEXTURE0)
if(typeof Image==='function'){const img=new Image();img.onload=()=>{if(img.naturalWidth!==256||img.naturalHeight!==256)return;gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,fourthSurfaceTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);fourthAtlasReady=gl.getError()===gl.NO_ERROR;gl.activeTexture(gl.TEXTURE0)};img.src='vendor/fourth-surfaces-v1.png'}
const fifthSurfaceTexture=gl.createTexture();let fifthAtlasReady=false
gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,fifthSurfaceTexture)
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]))
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
gl.uniform1i(loc('fifthSurfaceTexture'),7);gl.activeTexture(gl.TEXTURE0)
if(typeof Image==='function'){const img=new Image();img.onload=()=>{if(img.naturalWidth!==1024||img.naturalHeight!==512)return;gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,fifthSurfaceTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);fifthAtlasReady=gl.getError()===gl.NO_ERROR;gl.activeTexture(gl.TEXTURE0)};img.src='vendor/fifth-world-surfaces-v1.png'}
const fenceWireMask=gl.createTexture();let fenceMaskReady=false
gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,fenceWireMask)
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]))
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT)
gl.uniform1i(loc('fenceWireMask'),5);gl.activeTexture(gl.TEXTURE0)
if(typeof Image==='function'){const img=new Image();img.onload=()=>{if(img.naturalWidth!==128||img.naturalHeight!==128)return;gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,fenceWireMask);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);fenceMaskReady=gl.getError()===gl.NO_ERROR;gl.activeTexture(gl.TEXTURE0)};img.src='vendor/fence-wire-mask.png'}
let v=[],seed=3145,rand=()=>((seed=seed*16807%2147483647)/2147483647)
// Reuse one tightly packed staging buffer while streaming static terrain.
// Dynamic actors keep their editable vertex array for per-frame transforms.
let terrain=new Float32Array(131072),cursor=-1
function tri(a,b,d,k,f=1,material=0){
 const red=(k>>16)*f/255+4*material,green=((k>>8)&255)*f/255,blue=(k&255)*f/255
 if(cursor<0){
  v.push(a[0],a[1],a[2],red,green,blue,b[0],b[1],b[2],red,green,blue,d[0],d[1],d[2],red,green,blue)
  return
 }
 if(cursor+18>terrain.length){
  const grown=new Float32Array(terrain.length*2)
  grown.set(terrain);terrain=grown
 }
 for(let i=0;i<3;i++){
  const p=i===0?a:i===1?b:d
  terrain[cursor++]=p[0];terrain[cursor++]=p[1];terrain[cursor++]=p[2]
  terrain[cursor++]=red;terrain[cursor++]=green;terrain[cursor++]=blue
 }
}
function quad(a,b,d,e,k,f,material=0){tri(a,b,d,k,f,material);tri(a,d,e,k,f,material)}
function importedProp(name,x,z,y,size,angle=0,material=0,light=null){
 const data=ABSENTProps[name]||ABSENTScans[name]||ABSENTForest[name]||ABSENTKayTools[name]||ABSENTKayDinerCity[name]||ABSENTFarmArt[name]||ABSENTUrban[name]||ABSENTIndustryArt[name]||ABSENTDungeonRuins[name]
 const pts=ABSENTLib.modelVertices(data.v,x,z,y,size,angle)
 for(const [i,j,k,c] of data.f)tri(pts[i],pts[j],pts[k],light?lightColor(c,light,.24):c,.88,material)
}
// Fitted CC0 geometry preserves the existing solid world footprints.
// Main furniture is built once into static buffers, exterior pieces load only nearby.
const fifthBounds=new Map(),fifthFitCache=new Map(),fifthUsed=new Set()
function fifthModel(group,name){const data=group==='interiors'?(typeof ABSENTFifthInteriors==='object'?ABSENTFifthInteriors:null):group==='street'?(typeof ABSENTFifthStreet==='object'?ABSENTFifthStreet:null):(typeof ABSENTFifthItems==='object'?ABSENTFifthItems:null);return data?.[name]}
function fifthFitted(group,name,x,z,y,w,d,h,angle=0,finish=null){
 const m=fifthModel(group,name);if(!m)return false
 let a=fifthBounds.get(name);if(!a){a=[0,1,2].map(i=>{let lo=Infinity,hi=-Infinity;for(const v of m.v){lo=Math.min(lo,v[i]);hi=Math.max(hi,v[i])}return [lo,hi]});fifthBounds.set(name,a)}
 const key=[name,x,z,y,w,d,h,angle].join(':');let pts=fifthFitCache.get(key)
 if(!pts){const c=Math.cos(angle),s=Math.sin(angle),span=i=>Math.max(.0001,a[i][1]-a[i][0]);pts=m.v.map(v=>{const u=(v[0]-(a[0][0]+a[0][1])/2)*w/span(0),t=(v[1]-(a[1][0]+a[1][1])/2)*d/span(1);return [x+u*c-t*s,z+u*s+t*c,y+(v[2]-a[2][0])*h/span(2)]});if(fifthFitCache.size>=100)fifthFitCache.delete(fifthFitCache.keys().next().value);fifthFitCache.set(key,pts)}
 for(const [i,j,k,col] of m.f){const shade=finish?((Math.round((col>>16)*finish[0])<<16)|(Math.round(((col>>8)&255)*finish[1])<<8)|Math.round((col&255)*finish[2])):col;tri(pts[i],pts[j],pts[k],shade,.94,finish?.[3]||0)}
 fifthUsed.add(name);return true
}
// Alpha-cutout crossed foliage uses the existing interleaved position/color
// layout: G/B hold local UV only for the two explicit sprite material tags.
function foliageBillboard(x,z,h,angle,tag,width){
 const push=(p,u,vv)=>{const red=tag*4+.5;if(cursor<0){v.push(p[0],p[1],p[2],red,u,vv);return}if(cursor+6>terrain.length){const grown=new Float32Array(terrain.length*2);grown.set(terrain);terrain=grown}terrain[cursor++]=p[0];terrain[cursor++]=p[1];terrain[cursor++]=p[2];terrain[cursor++]=red;terrain[cursor++]=u;terrain[cursor++]=vv}
 for(const a of [angle,angle+Math.PI/2]){const dx=Math.cos(a)*width/2,dz=Math.sin(a)*width/2,A=[x-dx,z-dz,.01],B=[x+dx,z+dz,.01],C=[x+dx,z+dz,h],D=[x-dx,z-dz,h];push(A,0,0);push(B,1,0);push(C,1,1);push(A,0,0);push(C,1,1);push(D,0,1)}
}
function pineSprite(x,z,h,angle,variant,widthScale=1){
 foliageBillboard(x,z,h,angle,56+(variant%2),h*(variant%2?.55:.43)*widthScale)
 cylinder(x,z,.02,.10,h*.76,0x433c2e,6,.04,63)
}
function oakSprite(x,z,h,angle,variant,widthScale=1){
 foliageBillboard(x,z,h,angle,58+(variant%2),h*1.94*widthScale)
 cylinder(x,z,.02,.17,h*.53,0x493c30,7,.045,63)
}
function importedTree(name,x,z,h,angle=0){
 const model=ABSENTTrees[name],pts=ABSENTLib.modelVertices(model.v,x,z,0,h,angle)
 for(const [i,j,k,c] of model.f)tri(pts[i],pts[j],pts[k],c)
}
// CC0 fitted interior and survival props; each normalized asset occupies
// exactly the old displayed dimensions. Inventory and collision stay native.
function houseItem(name,x,z,y,w,d,h,angle=0){
 const data=ABSENTHouseItems[name],a=Math.cos(angle),b=Math.sin(angle)
 const pts=data.v.map(([u,v,t])=>[x+u*w*a-v*d*b,z+u*w*b+v*d*a,y+t*h])
 for(const [i,j,k,c] of data.f)tri(pts[i],pts[j],pts[k],c)
}
// Real food/paddle-boat geometry fitted to native coordinates and colors.
function foodShipItem(name,x,z,y,w,d,h,angle=0){
 const data=ABSENTFoodShips[name],a=Math.cos(angle),b=Math.sin(angle)
 const points=data.v.map(([u,v,t])=>[x+u*w*a-v*d*b,z+u*w*b+v*d*a,y+t*h])
 for(const [i,j,k,c] of data.f)tri(points[i],points[j],points[k],c)
}
// The free modular kit provides grounded wall fittings, not futuristic machinery.
function labNatureItem(name,x,z,y,w,d,h,angle=0){
 const data=ABSENTLabNature[name],a=Math.cos(angle),b=Math.sin(angle)
 const pts=data.v.map(([u,v,t])=>[x+u*w*a-v*d*b,z+u*w*b+v*d*a,y+t*h])
 for(const [i,j,k,c] of data.f)tri(pts[i],pts[j],pts[k],c)
}
function box(x,z,y,w,l,h,k,material=0){
let A=[x-w/2,z-l/2,y],B=[x+w/2,z-l/2,y],D=[x+w/2,z+l/2,y],E=[x-w/2,z+l/2,y],up=p=>[p[0],p[1],p[2]+h],a=up(A),b=up(B),d=up(D),e=up(E)
quad(a,b,d,e,k,1,material);if(h){quad(A,B,b,a,k,.67,material);quad(A,E,e,a,k,.72,material);quad(A,B,D,E,k,.4,material);quad(E,D,d,e,k,.81,material);quad(B,D,d,b,k,.61,material)}
}
// Lightweight tapered ground cover instead of little rectangular blocks.
 // Deterministic angles do not alter the original world RNG or collision.
function grassClump(x,z,y,w,h,k,phase=0){
 if(h<.035)return
 const width=Math.max(.035,w*.22),height=Math.max(.07,h*1.8)
 for(let j=0;j<3;j++){
  const a=phase+j*2.399963,dx=Math.cos(a),dz=Math.sin(a),b=width*(.6+.24*j),ox=x+dx*w*.19,oz=z+dz*w*.19,lean=.10+.19*j,top=height*(.68+.16*j)
  const l=[ox-dz*b,oz+dx*b,y],r=[ox+dz*b,oz-dx*b,y],m=[ox+dx*lean*top,oz+dz*lean*top,y+top*.56],tip=[ox+dx*lean*top*2.8,oz+dz*lean*top*2.8,y+top]
  tri(l,r,m,k,.76+j*.09);tri(l,m,tip,k,.90+j*.045)
 }
}
function cone(x,z,y,r,h,k,n=8){let at=i=>[x+r*Math.cos(i*6.283185/n),z+r*Math.sin(i*6.283185/n),y];for(let i=0;i<n;i++)tri(at(i),at(i+1),[x,z,y+h],k,.72+.21*Math.sin((i+.5)*6.28/n))}
function beam(a,b,w,k){for(let i=0;i<3;i++){let f=(p,s)=>p.map((q,j)=>q+(i==j?s*w:0));quad(f(a,-1),f(b,-1),f(b,1),f(a,1),k)}}
function mesh(){
 const data=cursor<0?new Float32Array(v):terrain.subarray(0,cursor)
 // TWGL's tree-shaken upstream buffer uploader preserves the original
 // interleaved six-float vertex layout and native WebGL draw path.
 const b=ABSENTTWGL.createBufferFromTypedArray(gl,data,gl.ARRAY_BUFFER,gl.STATIC_DRAW)
 if(cursor<0)v=[]
 cursor=-1
 return {b,n:data.length/6}
}
const attributes={}
function bindMesh(o){gl.bindBuffer(gl.ARRAY_BUFFER,o.b);for(let [i,name] of ['pos','col'].entries()){let a=attributes[name]??(attributes[name]=gl.getAttribLocation(prog,name));gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,i*12)}}
function draw(o){bindMesh(o);gl.drawArrays(gl.TRIANGLES,o.first||0,o.n)}
// Reorder only tiny noninteractive meadow geometry, preserving each triangle
// and its material attributes. Native world collision, terrain, roads, buildings
// and the world RNG remain unchanged. One VBO, contiguous bounded ranges.
function meadowMesh(data,start,end,cell=8){
 const bins=new Map(),out=new Float32Array(data.length),ranges=[]
 out.set(data.slice(0,start),0);let pos=start
 for(let at=start;at<end;at+=18){
  const x=(data[at]+data[at+6]+data[at+12])/3,z=(data[at+1]+data[at+7]+data[at+13])/3,key=Math.floor(x/cell)+','+Math.floor(z/cell)
  let bin=bins.get(key);if(!bin){bin={offsets:[],lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity]};bins.set(key,bin)}
  bin.offsets.push(at)
  for(let k=0;k<18;k+=6)for(let i=0;i<3;i++){const n=data[at+k+i];bin.lo[i]=Math.min(bin.lo[i],n);bin.hi[i]=Math.max(bin.hi[i],n)}
 }
 for(const [,bin] of [...bins].sort(([a],[b])=>{const [ax,az]=a.split(',').map(Number),[bx,bz]=b.split(',').map(Number);return az-bz||ax-bx})){
  const first=pos/6
  for(const at of bin.offsets){for(let k=0;k<18;k++)out[pos++]=data[at+k]}
  ranges.push({first,n:pos/6-first,lo:bin.lo,hi:bin.hi})
 }
 out.set(data.slice(end),pos)
 return {data:out,ranges,base:start/6,after:end/6}
}
// All eight exact AABB corners use the original shader's clip transform.
// Suppress a range only when every corner falls outside the same plane.
// The tolerance protects float32 GPU rounding and touching boundaries.
function meadowVisible(r,m,view){
 const {cx,cz,co,si,ca,sa,scale,cw,ch,offset,eyeY}=view
 let outside=63
 for(let j=0;j<8;j++){
  const x=(j&1?r.hi:r.lo)[0]-cx,z=(j&2?r.hi:r.lo)[1]-cz,height=(j&4?r.hi:r.lo)[2]
  const a=x*co-z*si,b=x*si+z*co,h=(m?.26-height:height)-eyeY
  const depth=offset-b*ca-h*sa,q=h*ca-b*sa,xx=a*2*scale/cw,yy=q*2*scale/ch,w=offset>0?depth:1,zz=offset>0?depth*1.004-.24:depth*.012
  let mask=0,eps=.002+.00001*Math.abs(w)
  if(w+xx<-eps)mask|=1;if(w-xx<-eps)mask|=2;if(w+yy<-eps)mask|=4;if(w-yy<-eps)mask|=8;if(w+zz<-eps)mask|=16;if(w-zz<-eps)mask|=32
  outside&=mask;if(!outside)return true
 }
 return false
}
let meadowCull=true
function drawLand(m){
 bindMesh(land)
 const view={cx,cz,co,si,ca,sa,scale,cw,ch,offset,eyeY}
 if(!meadowCull){gl.drawArrays(gl.TRIANGLES,0,land.n);return}
 // Adjacent eligible ranges stay a single draw; merge tiny gaps to avoid
 // paying an extra mobile GPU submission for just a handful of triangles.
 let first=0,end=land.base
 const add=(a,b)=>{if(a-end<=360){end=b;return}if(end>first)gl.drawArrays(gl.TRIANGLES,first,end-first);first=a;end=b}
 for(const r of land.ranges)if(meadowVisible(r,m,view))add(r.first,r.first+r.n)
 if(land.after<land.n)add(land.after,land.n)
 if(end>first)gl.drawArrays(gl.TRIANGLES,first,end-first)
}
const sites=[[-8,-8,'DINER',0xb45438],[8,-8,'CLINIC',0x4e8081],[-8,8,'GARAGE',0x996843],[8,8,'RELAY',0x5d7166]],lights=[]
const garageShutterPoint=[sites[2][0],sites[2][1]+3.19]
// Sky band and layered ridges
for(let j=0;j<64;j++){
 const a=(i,h,r=35)=>[Math.cos(i*Math.PI/32)*r,Math.sin(i*Math.PI/32)*r,h]
 quad(a(j,-6),a(j+1,-6),a(j+1,80),a(j,80),0xcccccc)
}
const heavens=mesh()
box(0,0,-.1,64,64,.09,0x374b43)
const meadowStart=v.length
for(let i=0;i<4200;i++){
 let x=rand()*62-31,z=rand()*62-31,w=rand()*.55,l=rand()*.3,h=rand()*.09,c=rand()<.5?0x49594a:0x243f38
 if(i%89===0&&Math.max(Math.abs(x),Math.abs(z))>16&&Math.min(Math.abs(x),Math.abs(z))>4)importedProp(i%178?'grassTuft':'bushRound',x,z,0,.4+w,i*2.39996)
 else grassClump(x,z,0,Math.max(w,l),h,c,i*2.39996)
}
const meadowEnd=v.length
for(let t=0;t<2;t++){
let slab=(x,z,y,w,l,k,material=0)=>t?box(z,x,y,l,w,0,k,material):box(x,z,y,w,l,0,k,material)
slab(0,0,.11,7.6,65,0x717874,MAT.pavement);slab(0,0,.12,6,65,0x353e43,t?1:MAT.mainRoad)
for(let i=-30;i<31;i++){if(Math.abs(i)>3){for(let a of [-1,1]){slab(a*2.79,i,.13,.047,.94,0x9daba4);slab(a*.09,i,.13,.054,.94,0xce9c58);slab(a*3.41,i,.116,.74,.96,0x656c68,i%4===0?MAT.crosswalkBrick:0)}}
for(let j=0;j<8;j++)slab(rand()*5.5-2.75,i+rand(),.125,.05+rand()*.4,.02+rand()*.12,rand()<.5?0x465257:0x303a3d)}
for(let a of [-1,1])for(let j=-2;j<3;j++)slab(j*.85,3.65*a,.14,.4,1,0xa1aba3)
}

const firTrees=[],townTrees=[],townFoliageCounts={pine:0,oak:0}
for(let i=0;i<435;i++){
 const treeStart=v.length
 let x=rand()*60-30,z=rand()*60-30
 if(Math.max(Math.abs(x),Math.abs(z))<15.65||Math.min(Math.abs(x),Math.abs(z))<3.8||x>12&&Math.abs(z)<12)continue
 let h=3.6+rand()*8
 cylinder(x,z,0,.14,h*.86,0x4c3930,6,.05)
 const isPine=rand()<.78
 if(isPine){
 for(let j=0;j<6;j++){
  let r=h*(.21-j*.027),y=h*(.18+j*.125)
  let k=[0x132d29,0x18382f,0x244538,0x305443,0x395c4b,0x486453][j]
  for(let l=0;l<9;l++){
   let t=l*.698+j*3.7
   let a=(d,off,u)=>[x+Math.cos(t+off)*d,z+Math.sin(t+off)*d,y+u]
   tri(a(r*(.7+rand()*.53),0,-rand()*r*.38),a(.52*r,-.8,.15*r),a(0,0,h*.29),k,.6+.4*rand())
  }
  cone(x,z,y,r*.76,h*.288,k,7)
 }
 }else{
 for(let j=0;j<8;j++){
 let a=j*2.4,r=rand()*h*.22,l=x+Math.sin(a)*r,m=z+Math.cos(a)*r,y=h*(.55+rand()*.38)
 beam([x,z,h*.38],[l,m,y],.055,0x4a3529)
 cone(l,m,y,h*.16,h*.165,j%2?0x996536:0xaa4f23,7);cone(l,m,y,h*.16,-h*.126,0x76442a,7)
 }}
 // Retain the random draws above so every downstream placement stays
 // identical. Only the rendered canopy and its dedicated draw range change.
 v.length=treeStart
 if(isPine){townFoliageCounts.pine++;pineSprite(x,z,h,i*2.39996,i%2)}
 else{townFoliageCounts.oak++;oakSprite(x,z,h,i*2.39996,i%2)}
 const destination=x< -14.5&&Math.abs(z)<14.6?firTrees:townTrees
 destination.push(...v.splice(treeStart))
}
for(let [x,z] of [[-3.5,-4],[3.5,4],[-3.5,12],[3.5,-12]]){
box(x,z,.1,.11,.11,4.4,0x233538);box(x-Math.sign(x)*.6,z,4.44,1.3,.1,.12,0x384447);let a=x-Math.sign(x)*1.18;box(a,z,4.35,.48,.35,.12,0xffcf80);lights.push([a,z,4.34])}
for(let x=-24;x<=24;x+=12){box(x,-13,0,.18,.18,6,0x463c31);box(x,-13,5.6,.16,2.2,.13,0x40332e);for(let z of [-13.9,-12.1])for(let j=0;j<12;j++){let p=j=>[x+j,z,5.7-.62*Math.sin(j*Math.PI/12)];beam(p(j),p(j+1),.026,0x202929)}}
let sedanFaceCache=null
function sedanProfile(){
 if(sedanFaceCache)return sedanFaceCache
 const data=ABSENTStreetArt.sedan
 sedanFaceCache=data.f.map(([i,j,k,c])=>{
  const a=data.v[i],b=data.v[j],d=data.v[k],u=b.map((n,q)=>n-a[q]),v=d.map((n,q)=>n-a[q])
  let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n)||1
  n=n.map(x=>x/len);const mid=a.map((x,q)=>(x+b[q]+d[q])/3)
  if(n[0]*mid[0]+n[1]*mid[1]+n[2]*(mid[2]-.17)<0)n=n.map(x=>-x)
  return {i,j,k,c,n,mid,material:c===data.paint?60:c===0x2f2f2f?61:c===0x1b1b1b?62:0}
 })
 return sedanFaceCache
}
function sedanTint(color,condition){
 const fade=(100-Math.max(0,Math.min(100,Number(condition)||0)))*.002
 const rgb=[color>>16&255,color>>8&255,color&255].map((v,i)=>Math.round(v*(1-fade)+[104,90,76][i]*fade))
 return rgb[0]<<16|rgb[1]<<8|rgb[2]
}
function sedanDamageVertex(point,condition,variant){
 if(variant==null)return point
 const [x,z,y]=point,d=Math.max(0,Math.min(1,(65-condition)/65)),side=variant%2?1:-1,arm=variant%3===0?-1:1
 const zone=Math.max(0,(arm*z-.25)/.25)*Math.max(.1,(side*x+.10)/.34)
 const dent=Math.min(1,zone)*d
 return [x*(1-.14*dent),z*(1-.11*dent),Math.max(0,y-.045*dent)]
}
function sedanArt(x,z,paint,condition=50,variant=null,openTrunk=false){
 const data=ABSENTStreetArt.sedan,points=variant==null?data.v:data.v.map(p=>sedanDamageVertex(p,condition,variant)),pts=ABSENTLib.modelVertices(points,x,z,.12,3.9,0),tone=sedanTint(paint??data.paint,condition),weather=variant==null?0:Math.max(0,Math.min(1,(70-condition)/70))
 for(const f of sedanProfile()){
  const light=.79+.28*Math.max(0,f.n[0]*.40-f.n[1]*.30+f.n[2]*.86)
  if(openTrunk&&f.material===60&&f.mid[1]<-.30&&f.mid[2]>.222&&Math.abs(f.mid[0])<.205)continue
  const h=hash(f.i+(variant||0)*43,f.j+f.k),rust=f.material===60&&weather>0&&(f.mid[2]<.22||Math.abs(f.mid[1])>.34)&&h<weather*.11
  const k=rust?0x8b6c52:f.material===60?tone:f.material===61?(weather>.65&&h<.25?0x52626a:0x344951):f.c
  tri(pts[f.i],pts[f.j],pts[f.k],k,f.material?light:f.c===0xd14d45||f.c===0xd1955a?1.05:light,rust?MAT.rust:f.material)
  if(f.material===61&&weather>.50&&h<weather*.12){
   const a=pts[f.i],b=pts[f.j],c=pts[f.k],mid=a.map((v,j)=>(v+b[j]+c[j])/3)
   beam([mid[0],mid[1],mid[2]+.006],[a[0],a[1],a[2]+.006],.003,0x918b7c)
   beam([mid[0],mid[1],mid[2]+.006],[(b[0]+c[0])/2,(b[1]+c[1])/2,(b[2]+c[2])/2+.006],.003,0x918b7c)
  }
 }
 // Fine door handles, panel seams and unmarked number plate inserts
 // follow the same source sedan footprint. They never enlarge collision.
 for(const side of [-1,1]){
  const a=x+side*.80
  beam([a,z-.18,.57],[a,z-.18,1.01],.009,0x392f2d)
  for(const az of [-.48,.24])box(a,z+az,.94,.035,.12,.035,0x777a71)
 }
 for(const side of [-1,1]){
  box(x,z+side*1.945,.39,.35,.032,.115,0x272d2b)
  box(x,z+side*1.962,.408,.29,.015,.075,0xb4b7a4)
 }
 if(openTrunk){
  // Former lid is lifted in place, inside the original horizontal footprint.
  box(x,z-1.59,.94,1.27,.61,.026,0x343a34,MAT.wornConcrete)
  const a=[x-.68,z-1.26,1.14],b=[x+.68,z-1.26,1.14],c=[x+.65,z-1.86,1.63],e=[x-.65,z-1.86,1.63]
  quad(a,b,c,e,tone,.95,MAT.corrugated);quad(a.map((n,i)=>i===2?n-.025:n),e.map((n,i)=>i===2?n-.025:n),c.map((n,i)=>i===2?n-.025:n),b.map((n,i)=>i===2?n-.025:n),0x525b53,.82,MAT.corrugated)
  for(const [l,r] of [[a,b],[b,c],[c,e],[e,a]])beam(l,r,.018,0x62675d)
  for(const side of [-1,1])beam([x+side*.57,z-1.72,.99],[x+side*.57,z-1.49,1.34],.015,0x73796e)
 }
}
function streetProp(name,x,z,y,size,angle=0,paint=null){
 const data=ABSENTStreetArt[name],pts=ABSENTLib.modelVertices(data.v,x,z,y,size,angle)
 for(const [i,j,k,c] of data.f)tri(pts[i],pts[j],pts[k],paint!==null&&c===data.paint?paint:c)
}
function car(x,z,k){if(Math.abs(x)<5&&Math.abs(z)<16){sedanArt(x,z,k);return}box(x,z,.22,1.85,3.9,.65,k);box(x,z-.18,.85,1.62,2.27,.62,0x23343b);box(x,z-.18,1.46,1.73,2.35,.11,k);for(let i of [-1,1]){for(let j of [-1,1]){box(x+.84*i,z+j*1.25,.12,.3,.62,.56,0x1c2425);box(x+i*.79,z-.18+j*1.09,.86,.1,.1,.65,k)}box(x+i*.63,z+1.96,.6,.37,.05,.2,0xf1c985)}box(x,z+1.97,.3,1.8,.09,.11,0x889090)}
const sedanStart=v.length;car(-1.55,-12,0x914d38);const titleSedanData=new Float32Array(v.splice(sedanStart)),titleSedan={b:ABSENTTWGL.createBufferFromTypedArray(gl,titleSedanData,gl.ARRAY_BUFFER,gl.STATIC_DRAW),n:titleSedanData.length/6};car(1.65,12,0x748b8a)
streetProp('noParking',-3.45,-10.2,.12,2.1,Math.PI/2)
// Replace the featureless garage furniture blocks inside their original
// solid strips. No loot or new collision is introduced by static art.
function garageBenchArt(x,z){
 const B=(a,b,y,w,d,h,col,mat=0)=>box(x+a,z+b,y,w,d,h,col,mat)
 const steel=0x424a46,edge=0x71766b,drawer=0x6c5c45
 for(const a of [-1.92,-.74,.74,1.92])for(const b of [-2.28,-1.72]){
  B(a,b,.24,.105,.102,.86,steel,MAT.paintedRust);B(a,b,.235,.18,.17,.055,0x373a36)
 }
 for(const b of [-2.28,-1.72])B(0,b,.42,3.82,.075,.08,steel)
 for(const a of [-1.92,-.74,.74,1.92])B(a,-2,.42,.09,.60,.075,steel)
 B(-1.31,-2,.48,1.02,.58,.52,drawer,MAT.paintedRust)
 B(1.31,-2,.48,1.02,.58,.52,steel,MAT.paintedRust)
 for(const a of [-1.31,1.31])for(let i=0;i<3;i++){
  B(a,-1.69,.52+i*.155,.97,.035,.137,a<0?0x82735a:0x636e65,MAT.paintedRust)
  B(a,-1.662,.575+i*.155,.36,.035,.025,edge)
 }
 B(0,-2,.49,1.38,.60,.055,0x5b5341,MAT.wornWood)
 // The working surface stays at the existing item elevation, y=1.22.
 B(0,-2,1.1,4.2,.85,.12,0x826d50,MAT.wornWood)
 B(0,-1.573,1.1,4.16,.025,.045,0x96917a,MAT.rust)
 B(0,-2.404,1.22,4.10,.04,.07,0x685d47,MAT.wornWood)
 // Pegboard, steel fittings and an original fixed bench vise (not loot).
 B(0,-2.52,1.27,4.0,.065,.79,0x615844,MAT.plywood)
 for(const a of [-1.98,1.98])B(a,-2.48,1.28,.055,.035,.77,0x777666)
 for(let i=0;i<12;i++)for(let j=0;j<4;j++)B(-1.8+i*.326,-2.48,1.42+j*.145,.026,.018,.025,0x363b34)
 B(1.46,-2,1.22,.40,.29,.07,0x444d4a,MAT.rust)
 B(1.46,-2,1.29,.19,.17,.18,0x54665c,MAT.paintedRust)
 for(const a of [1.31,1.61])B(a,-2,1.44,.11,.25,.10,0x7c8377,MAT.rust)
 B(1.79,-2,1.34,.15,.055,.05,0x7e8173)
 B(1.87,-2,1.27,.036,.036,.20,0x9b9a86)
}
function garageCabinetArt(x,z){
 const B=(a,b,y,w,d,h,col,mat=0)=>box(x+a,z+b,y,w,d,h,col,mat)
 const frame=0x3a443f,rust=0x864a3a
 // Preserve the credited Poly Haven shelf geometry, adding a local
 // weathered finish. Use a matching framed fallback if unavailable.
 if(!fifthFitted('interiors','Shelf_01',x-2.15,z+.32,.24,.92,.93,1.26,0,[.57,.65,.59,MAT.paintedRust])){
 for(const a of [-2.56,-1.75])for(const b of [-.06,.70])B(a,b,.25,.065,.065,1.29,frame,MAT.paintedRust)
 for(let j=0;j<4;j++){
  const y=.27+j*.38
  B(-2.15,.32,y,.88,.90,.055,0x61695f,MAT.rust)
  B(-2.15,.762,y,.87,.034,.09,frame)
 }
 }
 // Permanently mounted shallow trays and folded workshop rags.
 B(-2.15,.30,.65,.66,.60,.075,0x7c7259,MAT.wornWood)
 B(-2.38,.29,1.03,.28,.49,.10,0x777368,MAT.denim)
 B(-1.97,.27,1.03,.26,.48,.065,0x64645a,MAT.denim)
 for(const a of [1.55,2.45])for(const b of [.32,1.68])B(a,b,.24,.12,.12,.09,frame)
 B(2,1,.32,1.09,1.57,1.02,rust,MAT.paintedRust)
 for(let j=0;j<4;j++){
  const y=.37+j*.216
  B(2,1.801,y,1.01,.032,.188,j===3?0x69564a:0x895245,MAT.paintedRust)
  B(2,1.813,y+.124,.57,.052,.036,0xa6a18c,MAT.rust)
 }
 B(2,1,1.34,1.13,1.62,.075,frame,MAT.rust)
 B(2.58,1,.54,.035,.75,.05,0x969783)
}
// Distinct old floor finish and matte exposed wall caps on the four
// original walk-in town rooms. Static geometry, no new bodies or RNG.
function townInteriorSurface(name){
 return name==='DINER'?{floor:MAT.wornTile,tint:0x948674,cap:0x63665a,trim:0x716652,mat:0x5e6250,matMaterial:MAT.carpet}:name==='CLINIC'?{floor:MAT.clinic,tint:0x9a8b76,cap:0x7b847b,trim:0x74847a,mat:0x607d75,matMaterial:MAT.wornTile}:name==='GARAGE'?{floor:MAT.damagedFloor,tint:0x9a8b76,cap:0x535b56,trim:0x655d4c,mat:0x554f43,matMaterial:MAT.denim}:{floor:MAT.wornConcrete,tint:0x78817c,cap:0x566662,trim:0x53645f,mat:0x4c5a56,matMaterial:MAT.denim}
}
function townInteriorFinish(x,z,name,draw=box){
 const a=townInteriorSurface(name),B=(u,v,y,w,l,h,k,m=0)=>draw(x+u,z+v,y,w,l,h,k,m)
 // Cap the two existing rear cutaway walls rather than projecting their
 // upright brick texture across the horizontal sawn edge.
 B(0,-2.8,2.501,6.04,.25,.028,a.cap)
 B(-2.8,.1625,2.501,.25,5.675,.028,a.cap)
 // Flush old skirting stays inside the actual rear wall footprint.
 B(0,-2.665,.213,5.27,.055,.11,a.trim)
 B(-2.665,.01,.213,.055,5.26,.11,a.trim)
 // A low mat inside the existing front opening, under the character.
 B(0,2.42,.216,1.36,.60,.008,a.mat,a.matMaterial)
 for(const side of [-1,1])B(side*.64,2.42,.225,.048,.54,0,a.trim)
 for(const side of [-1,1])B(0,2.42+side*.27,.225,1.28,.041,0,a.trim)
}
for(let [x,z,n] of sites){const finish=townInteriorSurface(n);box(x,z,.1,8.6,8.6,.08,0x686f69,2);box(x,z,.18,6,6,.03,finish.tint,finish.floor);if(n==='CLINIC')box(x,z+.10,.212,2.36,2.8,.008,0x9baaa0,MAT.wornTile);for(let i=-2;i<3;i++){box(x+i,z,.214,.02,6,0,0x60594c);box(x,z+i,.214,6,.02,0,0x60594c)}
box(x,z-2.8,.2,6,.22,2.3,0x8c988b,n==='DINER'?MAT.dinerBrick:n==='CLINIC'?MAT.clinicCrack:n==='RELAY'?MAT.weatheredBlue:MAT.blockWall);box(x-2.8,z,.2,.22,6,2.3,0x70827a,n==='DINER'?MAT.dinerBrick:n==='CLINIC'?MAT.clinicCrack:n==='RELAY'?MAT.weatheredBlue:MAT.blockWall);townInteriorFinish(x,z,n);if(n==='GARAGE')garageBenchArt(x,z);else{if(n!=='CLINIC'||!fifthFitted('interiors','painted_wooden_cabinet_02',x-1,z-2,.2,1.86,.7,.91,0)){box(x,z-2,.2,4,.7,.91,0x5f4536)}else fifthFitted('interiors','painted_wooden_cabinet_02',x+1,z-2,.2,1.86,.7,.91,0);box(x,z-2,1.1,4.2,.85,.12,0xd2b891);box(x+1,z-2,1.22,.65,.4,.5,0x243536);box(x+1,z-1.78,1.4,.36,.04,.15,0xffbc66)}}
for(let j of [-1,1]){box(8+j*.87,5,0,.13,.14,10,0x485959);for(let i=3;i<10;i+=2)beam([8+j*.87,5,i],[8-j*.87,5,i+2],.06,0x83483d)}
box(8,5,10,.12,.14,2,0xd9c6ac);box(8,5,12,.2,.2,.22,0xff3827)
for(let [x,z,n,k] of sites){
let B=(a,b,y,w,l,h,col,mat=0)=>box(x+a,z+b,y,w,l,h,col,mat)
for(let side of [-1,1]){
 B(side*2.93,0,.22,.14,6,.32,k);B(side*1.96,2.93,.22,2,.14,.32,k);B(side*1.03,2.93,.22,.11,.16,.84,0xffc582)
}
B(0,2.79,.225,1.85,.52,.02,0xe7a366)
if(n!=='GARAGE')for(let j=-2;j<=2;j++)B(j, -2.65,1.42,.79,.09,.64,j%2?k:0xd8ceac)
if(n==='DINER'){
 for(let i of [-1,1]){
  const group=i===1&&fifthFitted('interiors','outdoor_table_chair_set_01',x+1.96,z+1.12,.24,1.62,1.95,.80,0)
  if(!group){
   const couch=i===-1&&fifthFitted('interiors','Sofa_01',x+i*2.16,z+1.12,.24,1.95,.92,.99,Math.PI/2)
   if(!couch){B(i*2.16,1.12,.24,.92,1.95,.45,0xa83c2e);B(i*2.58,1.12,.6,.13,1.95,.63,0xb54232)}
   B(i*1.6,1.12,.24,.15,.15,.75,0x363c3c);B(i*1.6,1.12,.96,.79,1.48,.08,0xf3d8ac)
  }
  B(i*1.6,1.13,1.04,.14,.14,.22,0xe2e6d9)
 }
 for(let j=-1;j<=1;j++){if(!fifthFitted('interiors',['SchoolChair_01','folding_wooden_stool','plastic_monobloc_chair_01'][j+1],x+j*.9,z-.98,.25,.42,.42,j===0?.56:.84,Math.PI)){B(j*.9,-.98,.25,.12,.12,.44,0x413d37);B(j*.9,-.98,.69,.42,.42,.12,0xc65439)}}
 fifthFitted('interiors','painted_wooden_bench',x-2.64,z+2.43,.24,.96,.35,.55,Math.PI/2)
 importedProp('radio',x+1.6,z+1.12,1.05,.36,Math.PI)
 importedProp('dinerStove',x-1.35,z-2,1.22,.62,0)
 importedProp('dinerPot',x-1.35,z-2,1.22+.62*.159,.42,.35)
}else if(n==='GARAGE'){
 garageCabinetArt(x,z)
 importedProp('benchWrench',x-.55,z-2,1.22,.32,.4)
}else if(n==='CLINIC'){
 fifthFitted('interiors','WetFloorSign_01',x+2.4,z+2.08,.24,.24,.23,.56,.15)
 // Flush with the existing walls: ordinary ventilation and a dead strip light.
 labNatureItem('vent',x-2.65,z+.85,1.48,.72,.055,.46,-Math.PI/2)
 labNatureItem('light',x+1.4,z-2.60,2.15,1.18,.09,.16,0)
 for(let i of [-1,1]){B(i*2,.8,.23,1.17,2.34,.51,0x658d8e);B(i*2,.8,.74,1.23,2.32,.22,0xcdded6);B(i*2,.02,.96,.88,.57,.12,0xffffff)}
 B(0,-2.54,1.31,.25,.09,.85,0xac3a33);B(0,-2.54,1.62,.8,.09,.25,0xac3a33)
}else{
 importedProp('telegraph',x+.15,z-2,1.22,.43,0)
 importedProp('chesterRelay',x-.55,z-2,1.22,.48,0)
 for(let i of [-1,1]){B(i*2.16,.45,.23,.93,1.62,1.89,0x38434c,MAT.rust);for(let j=0;j<6;j++){B(i*2.16,1.29,.52+j*.25,.8,.08,.12,0x1b2323);B(i*2.33,1.34,.52+j*.25,.12,.05,.06,j%2?0xf2bf51:0x64ccb8)}}
}}
// Grass along the shoulder, fence posts and fallen leaves
for(let i=0;i<1450;i++){
 let x=rand()*32-16,z=rand()*32-16
 if(Math.min(Math.abs(x),Math.abs(z))<3.8||Math.max(Math.abs(x),Math.abs(z))<12.4)continue
 for(let j=0;j<4;j++)tri([x,z,.02],[x+.08,z+.05,.02],[x+rand()*.42-.18,z+rand()*.3,.12+rand()*.39],j%2?0x64754a:0x526641)
}
for(let i=0;i<490;i++){
 let x=rand()*28-14,z=rand()*28-14
 if(Math.min(Math.abs(x),Math.abs(z))<3.7)tri([x,z,.145],[x+.07,z+.05,.145],[x+.12,z-.03,.146],i%2?0xb17a42:0x855133)
}
for(let sign of [-1,1])for(let side of [-1,1]){
 for(let j=5;j<=15;j+=2)box(j*sign,side*14.6,0,.18,.15,1.26,0x785b41)
 for(let j of [.44,1])box(10*sign,side*14.6,j,10,.15,.17,0x937056)
}
for(let [x,z] of sites){
 for(let j of [-1,1]){
  box(x+j*3.73,z+3.77,.18,.47,.49,.51,0x604332)
  for(let b of [-1,0,1])cone(x+j*3.73+b*.13,z+3.77,.67,.165,.44+rand()*.33,0x4b693f,6)
 }
 for(let i=0;i<4;i++){box(x+3.78,z-1+i*.56,.2,.24,.38,.32,0x536457);box(x+3.78,z-1+i*.56,.52,.28,.44,.06,0x26393c)}
}
for(let [x,z] of [[-4,4],[4,-4]]){
 box(x,z,.1,.075,.075,2.4,0x596361)
 box(x,z,2.31,1.5,.09,.28,0x246453);box(x,z,2.04,.09,1.36,.26,0x286654)
 for(let i=-5;i<6;i++){box(x+i*.1,z+.05,2.4,.05,.02,.1,0xe5d6ae);box(x+.05,z+i*.1,2.13,.02,.05,.09,0xe5d6ae)}
}
// Route 9, an eastbound extension of the old county road.
const depot=[20.7,-4.1,'BUS'],stop=[17.8,4.45,'STOP'],boxNine=[26,4.6,'PANEL'],post=[-12.6,-4.7,'POST'],points=[...sites,stop,depot,boxNine,post]
function cylinder(x,z,y,r,h,k,n=12,top=r,material=0){
 function pt(i,a,t){return [x+Math.cos(i*6.283185/n)*a,z+Math.sin(i*6.283185/n)*a,y+t]}
 for(let i=0;i<n;i++){
 let a=pt(i,top,h),b=pt(i+1,top,h)
 quad(pt(i,r,0),pt(i+1,r,0),b,a,k,.73+.2*Math.sin(i*6.28/n),material)
 tri(a,b,[x,z,y+h],k,1,material)
 }}
function wheel(x,z,y,r){
 for(let i=0;i<16;i++){
 let a=i*Math.PI/8,b=a+Math.PI/8
 for(let j of [-1,1]){
 const p=(t,m,u)=>[x+u*j,z+r*m*Math.cos(t),y+r*m*Math.sin(t)]
 quad(p(a,1,0),p(b,1,0),p(b,1,.14),p(a,1,.14),0x121922,.75+.25*Math.sin(a))
 quad(p(a,1,.14),p(b,1,.14),p(b,.55,.14),p(a,.55,.14),0x222529)
 tri(p(a,.56,.15),p(b,.56,.15),p(a,0,.15),i%2?0x626567:0x878c86)
 }}}
function marker(x,z){
 cylinder(x,z,.12,.32,.065,0x251f1e);cylinder(x,z,.18,.226,.55,0xff6332,8,.056);cylinder(x,z,.41,.159,.109,0xffeaba,8,.124)
}
// Keep original shelter geometry, but isolate overhead and upper rear
// cladding in one small static draw so local camera cutaway can reach it.
function shelter(x,z){
 for(let a of [-1.9,1.9])for(let b of [-.82,.82])cylinder(x+a,z+b,.1,.065,2.9,0x3a514e)
 const upper=[],capture=fn=>{const start=v.length;fn();upper.push(...v.splice(start))}
 capture(()=>{box(x,z,2.84,4.6,2.28,.18,0x486562);box(x,z-.97,2.77,3.93,.065,.07,0xffcf87)})
 for(let j=0;j<9;j++){const plank=()=>box(x,z+.88,.28+j*.255,4,.1,.22,0x715746);if(j<3)plank();else capture(plank)}
 for(let i of [-1,1])box(x+i*1.4,z+.4,.14,.18,.64,.47,0x394747)
 for(let i=0;i<4;i++)box(x,z+.09+i*.15,.59,3.57,.13,.09,0xb88351)
 capture(()=>{box(x+.8,z+.78,1,1.1,.04,1.45,0xded0ad)
  for(let j=0;j<10;j++)box(x+.8,z+.746,1.27+j*.1,.76,.025,.026,j==9?0xb0361f:0x475555)})
 const data=new Float32Array(upper)
 return {b:ABSENTTWGL.createBufferFromTypedArray(gl,data,gl.ARRAY_BUFFER,gl.STATIC_DRAW),n:data.length/6}
}
box(21,0,.105,14,21,.009,0x4a5351,MAT.asphalt)
const busShelterUpper=shelter(18,5.73)
for(let i=0;i<6;i++){box(14.5+i*2.5,-7,.13,.075,6,0,0xcab58d);box(14.5+i*2.5,8.7,.13,.075,4.6,0,0xcab58d)}
// County bus. Slatted grille, divided windows, stop lights, livery and mirrors.
{
 const x=22.5,z=-7.9
 const B=(a,b,y,w,l,h,k)=>box(x+a,z+b,y,w,l,h,k)
 B(0,0,.48,2.45,7.4,1.22,0xe2982f);B(0,0,1.67,2.38,7.24,1.12,0x213a44)
 B(0,0,2.78,2.52,7.48,.33,0xe5a437);B(0,0,3.1,2.39,7.37,.13,0xffd68d)
 B(0,4.14,.54,2.06,1,.88,0xcf8027);B(0,4.66,.67,1.1,.05,.7,0x1b2120)
 B(0,4.68,.47,2.49,.16,.22,0x4c4843)
 for(let j=0;j<6;j++)B(0,4.71,.73+j*.105,1,.04,.03,0xc7b796)
 for(let a of [-1,1]){
  for(let b of [-2.4,2.66])wheel(x+1.22*a,z+b,.634,.52)
  for(let j=0;j<=7;j++)B(a*1.19,-3.54+j*1.01,1.6,.1,.1,1.26,0xffb640)
  for(let h of [.67,1.25,1.58,2.42])B(a*1.236,0,h,.047,7.31,.076,0x222422)
  for(let j=0;j<7;j++){B(a*.77,-3+j,1.6,.54,.26,.7,0x46504a);B(a*1.257,-3+j,1.12,.12,.033,.07,0xffd36d)}
  B(a*.812,4.67,1.04,.38,.06,.22,0xffd882);B(a*.98,3.76,2.85,.31,.1,.17,0xff4233)
  B(a*1.38,3.36,2.29,.49,.07,.055,0x252c2f);B(a*1.58,3.36,1.94,.18,.13,.4,0x262e30)
  B(a*1.03,-3.71,.93,.2,.07,.31,0xb12020)
  beam([x+a*.1,z+3.66,1.7],[x+a*1.02,z+3.66,2.18],.023,0x202322)
 }
 B(0,3.66,1.68,.065,.09,1.14,0xd4b78d);B(0,3.76,2.85,1.42,.07,.18,0x242728)
 B(0,4.78,.52,.42,.05,.155,0xd3cda7)
}
for(let j=0;j<5;j++)marker(26+j*.4,-3+j*1.43)
for(let j=0;j<3;j++){
 let x=28.2+.16*j,z=-2.7+j*2.65
 for(let b of [-1,1])box(x,z+.9*b,.12,.25,.19,1.1,0x252c29)
 for(let a=-5;a<=5;a++)box(x,z+a*.23,.74,.29,.23,.45,a%2?0xd75633:0xd5d7c8)
}
box(26,5.87,.14,1.46,.75,1.83,0x5a6b64)
for(let a of [-1,1]){
 box(26+a*.33,5.46,.29,.59,.09,1.48,0x33463f)
 for(let j=0;j<4;j++)box(26+a*.33,5.39,.49+j*.22,.44,.048,.045,0x73867b)
 box(26+a*.33,5.39,1.54,.13,.07,.09,0xfa752e)
}
for(let j=0;j<2;j++){
 let x=15+j*11
 cylinder(x,4,.11,.088,5,0x394950)
 box(x,3.2,5,.14,1.8,.14,0x26393f);box(x,2.47,4.91,.55,.63,.12,0xffdb8f)
 lights.push([x,2.47,4.9])
}
for(let j=0;j<3;j++){
 let x=-13.2+j*.53
 box(x,-5.25,.11,.085,.09,1.09,0x60432c)
 box(x,-5.25,1.12,.455,.68,.34,j===1?0xac4332:0x3f5c5f)
 box(x,-4.89,1.22,.31,.025,.052,0x242629)
}
for(let j=0;j<43;j++){
 let x=rand()*39-12,z=rand()*5.26-2.6
 box(x,z,.151,.145,.209,0,0xbbaf91)
 for(let b=0;b<3;b++)box(x,z+b*.035,.152,.115,.014,0,0x777067)
}
// Elevated water tank at the eastern treeline
for(let a of [-1,1])for(let b of [-1,1]){
 cylinder(19+1.78*a,-14+b*1.78,0,.108,10,0x514d42)
 for(let i=1;i<10;i+=3){
 beam([19+1.78*a,-14+b*1.78,i],[19-1.78*a,-14+b*1.78,i+3],.052,0x6a5645)
 beam([19+1.78*a,-14+b*1.78,i],[19+1.78*a,-14-b*1.78,i+3],.052,0x6a5645)
 }}
cylinder(19,-14,8,.73,2,0x764839,20,3);cylinder(19,-14,10,3,3.8,0xb3a389,20)
for(let h of [10,11.2,12.6,13.8])cylinder(19,-14,h,3.05,.13,0x483d35,20)
cone(19,-14,13.9,3.4,1.34,0x6f4637,20)
function streetBin(x,z,y,color=0x39564b){
 const w=.49,d=.60,h=.66,lo=.43,ld=.51
 const a=[x-lo/2,z-ld/2,y+.10],b=[x+lo/2,z-ld/2,y+.10],c=[x+lo/2,z+ld/2,y+.10],e=[x-lo/2,z+ld/2,y+.10]
 const A=[x-w/2,z-d/2,y+h],B=[x+w/2,z-d/2,y+h],C=[x+w/2,z+d/2,y+h],D=[x-w/2,z+d/2,y+h]
 quad(a,b,B,A,color,.84,MAT.paintedRust);quad(b,c,C,B,color,.69,MAT.paintedRust);quad(c,e,D,C,color,.94,MAT.paintedRust);quad(e,a,A,D,color,.80,MAT.paintedRust)
 box(x,z,y+h,.52,.64,.07,0x263a32);box(x,z-.24,y+h+.07,.32,.06,.035,0x58675a)
 for(const side of [-1,1]){
  const xx=x+side*.23,zz=z+.22
  for(let i=0;i<10;i++){const t=i*Math.PI/5,u=(i+1)*Math.PI/5;tri([xx,zz,y+.09],[xx,zz+Math.cos(t)*.085,y+.09+Math.sin(t)*.085],[xx,zz+Math.cos(u)*.085,y+.09+Math.sin(u)*.085],0x252a28)}
 }
}
for(let x of [-10,-5,8,14,22])for(let z of [14,-14]){
 if(x>13&&z>0)continue
 if(x===8&&z===-14)importedProp('cityDumpster',x+.64,z,.23,1.02,0)
 else for(let j=0;j<3;j++){if(x===-5&&z===14&&j===0)importedProp('cityHydrant',x,z,.23,.68,.35);else streetBin(x+j*.64,z,.23,[0x39564b,0x4b5950,0x46584e][j])}
}
// Glass, awnings and room fixtures.
for(let [x,z,n,k] of sites){
 for(let j of [-1,1]){
  for(let i=0;i<4;i++){
   box(x+j*2.84,z-2.2+i*1.4,.83,.065,1.25,1.35,0x415653)
   box(x+j*2.80,z-2.2+i*1.4,.93,.055,1.11,1.15,0x81938d)
   box(x+j*2.76,z-2.2+i*1.4,1.53,.05,1.11,.044,0x3d4542)
  }
  box(x+j*2.85,z,.35,.088,5.5,.45,k)
  box(x+j*2.85,z,2.24,.117,5.55,.25,k)
 }
 for(let j=0;j<5;j++)box(x-1.74+.12*j,z-1.81,1.225,.075,.083,.1+j*.036,j%2?k:0xf0dbb3)
 box(x+.03,z-2.6,2.32,2.3,.17,.065,0xffebb8)
 for(let j=0;j<4;j++){
  let a=x+1.99,b=z-1.36+j*.19
  box(a,b,.22,.526,.074,1.06,0x644735)
 }
 if(n==='DINER'){
  for(let j of [-1,1])for(let r of [1,1.37]){
   cylinder(x+1.58*j,z+r,1.055,.11,.018,0xf9dcbc)
   cylinder(x+1.58*j,z+r,1.075,.068,.116,0xcdb79c)
   cylinder(x+1.58*j,z+r,1.192,.059,.003,0x543a28)
  }
 }
}
let land=(()=>{
 const split=meadowMesh(v,meadowStart,meadowEnd)
 const b=ABSENTTWGL.createBufferFromTypedArray(gl,split.data,gl.ARRAY_BUFFER,gl.STATIC_DRAW)
 v=[];cursor=-1
 return {b,n:split.data.length/6,ranges:split.ranges,base:split.base,after:split.after}
})()
v=firTrees;const oldGrove=mesh();v=townTrees;const townGrove=mesh()
// Four distinct physical silhouettes over the original collision shell.
// This static geometry is in the existing building cutaway mesh: no
// extra per-frame draw call, obstacle, RNG draw or external asset.
function townRoofline(x,z,idx){
 const p=(a,b,h)=>[x+a,z+b,h],Q=(a,b,c,d,k,f=1,m=0)=>quad(p(...a),p(...b),p(...c),p(...d),k,f,m),B=(a,b,h,w,l,d,k,m=0)=>box(x+a,z+b,h,w,l,d,k,m)
 const base=3.76
 if(idx===0){
  // An old diner with a raised Art Deco bonnet and stepped metal edge.
  for(const [w,d,h,k] of [[6.20,5.0,.17,0x4e5e59],[5.80,4.64,.20,0x64736b],[5.28,4.24,.13,0x738075]]){B(0,-.25,base+(6.20-w)*.43,w,d,h,k,MAT.roof)}
  for(const side of [-1,1]){B(side*3.22,-.28,3.84,.13,5.20,.22,0x8c5947,MAT.paintedRust);B(side*3.19,-.28,4.05,.105,5.1,.035,0xd2b08a)}
  for(let j=-2;j<=2;j++)B(j*1.04,-2.82,3.91,.84,.09,.14,0x4c5854,MAT.rust)
  // Cylindrical kitchen flue with an angled cap, not a placeholder box.
  cylinder(x+1.7,z-1.25,4.18,.19,.66,0x6c7773,10,.15);cylinder(x+1.7,z-1.25,4.80,.27,.09,0x54615c,10,.19)
  for(const side of [-1,1])B(side*2.5,2.28,3.79,.16,.64,.16,0xaa7656,MAT.rust)
 }else if(idx===1){
  // Clinic's shallow hipped roof: four pitched planes and copper fascia.
  const a=[-3.25,-3.25,base],b=[3.25,-3.25,base],c=[3.25,3.25,base],d=[-3.25,3.25,base],l=[-1.82,0,4.54],r=[1.82,0,4.54]
  Q(a,b,r,l,0x627972,.82,MAT.roof);Q(d,c,r,l,0x82918a,1,MAT.roof)
  tri(p(...a),p(...d),p(...l),0x758780,.90,MAT.roof);tri(p(...b),p(...c),p(...r),0x758780,.72,MAT.roof)
  B(0,0,4.52,3.70,.14,.09,0x9ba6a0,MAT.paintedRust)
  for(const s of [-1,1]){B(0,s*3.25,base-.025,6.60,.13,.11,0x7b958a,MAT.paintedRust);B(s*3.25,0,base-.025,.13,6.60,.11,0x698879,MAT.paintedRust)}
  for(const side of [-1,1]){beam(p(-3.16,side*3.18,base+.02),p(-2.88,side*3.18,base+.02),.033,0x92a4a0);beam(p(3.16,side*3.18,base+.02),p(2.88,side*3.18,base+.02),.033,0x92a4a0)}
 }else if(idx===2){
  // Two industrial sawtooth bays with real sloped corrugated planes and
  // recessed clerestory glazing, all above the old fixed footprint.
  for(let bay=0;bay<2;bay++){
   const a=-3.24+bay*3.24,b=a+3.24,peak=4.70
   Q([a,-3.21,base],[b,-3.21,peak],[b,3.21,peak],[a,3.21,base],0x777b72,.94,MAT.corrugated)
   Q([b,-3.21,base],[b,-3.21,peak],[b,3.21,peak],[b,3.21,base],0x3a5559,.92,MAT.paintedRust)
   for(const side of [-1,1])tri(p(a,side*3.21,base),p(b,side*3.21,base),p(b,side*3.21,peak),0x74736a,.76,MAT.corrugated)
   for(let j=0;j<10;j++){const zz=-3.14+j*.68;beam(p(a,zz,base+.018),p(b,zz,peak+.018),.025,0x8f9184)}
   for(let j=0;j<6;j++){const zz=-2.74+j*1.07;B(b+.015,zz,base+.12,.045,.09,.73,0x7b8580)}
   B(b,0,peak-.035,.10,6.52,.10,0x4d5e5c,MAT.paintedRust)
  }
 }else{
  // Relay service roof: textured raised equipment platform, rounded exhaust
  // housings, low weathered rails and protected cable trunk along the back.
  B(0,-.35,base,4.5,4.65,.24,0x566462,MAT.wornConcrete)
  B(0,-.35,4.0,4.12,4.20,.075,0x87938e,MAT.grate)
  for(const a of [-1.35,1.35]){cylinder(x+a,z-.7,4.08,.53,.35,0x73837f,10,.43);cylinder(x+a,z-.7,4.43,.58,.10,0x4e5e59,10,.49);for(let j=0;j<5;j++)B(a,-1.05+j*.17,4.54,.65,.045,.02,0x2d3f3b)}
  B(0,-2.69,3.94,4.90,.26,.18,0x526672,MAT.paintedRust)
  for(const a of [-2.14,2.14]){for(const zz of [-2.55,-.35,1.85])B(a,zz,4.07,.07,.07,.49,0x7d8984);beam(p(a,-2.55,4.48),p(a,1.85,4.48),.035,0x657873)}
  for(const zz of [-2.55,1.85])beam(p(-2.14,zz,4.48),p(2.14,zz,4.48),.035,0x657873)
 }
}
const buildings=sites.map(([x,z,name,k],idx)=>{
box(x,z,.21,6.1,6.1,3.3,0x899185,[MAT.dinerBrick,MAT.clinicCrack,MAT.brickPatch,MAT.weatheredBlue][idx])
for(let i=-2;i<=2;i++){for(let t=0;t<2;t++){let part=(a,b,y,w,d,h,col)=>t?box(x+b,z+a,y,d,w,h,col):box(x+a,z+b,y,w,d,h,col)
part(i,3.07,.9,.95,.12,1.88,0x354544);part(i,3.15,1.04,.83,.06,1.59,idx==0||i%2?0xf7b56d:0x53808a);part(i,3.2,2.22,.92,.02,.07,0x46433a);part(i,3.2,.5,.99,.06,.22,k)
}}
box(x,z+3.24,.22,1.24,.17,2.56,0x293a38);box(x,z+3.35,1,.94,.1,1.62,0xd29c62);box(x,z+3.42,1.38,.99,.05,.08,0x403c34)
box(x,z,2.9,6.95,7.1,.33,k);box(x,z,3.25,7,7.13,.085,0xfec285);box(x,z,3.38,6.82,6.85,.32,k);box(x,z,3.71,6.5,6.54,.05,0x505d5a)
townRoofline(x,z,idx)
box(x,z+2.85,3.75,4.95,.23,1.32,0x233334);box(x,z+2.9,5.05,5,.28,.08,k)
for(let t=0;t<2;t++){
 const part=(a,b,h,w,l,d,col)=>t?box(x+b,z+a,h,l,w,d,col):box(x+a,z+b,h,w,l,d,col)
 for(let j=0;j<13;j++)part(0,-3.09,.32+j*.195,6.12,.065,.16,j%2?0x677677:0x788483)
 for(let j of [-1.7,1.7]){part(j,-3.15,1.16,1.34,.11,1.09,0x343e44);part(j,-3.23,1.26,1.17,.05,.9,0xd39a60);part(j,-3.27,1.26,.06,.05,.9,0x3e4949)}
 for(let j of [-2.85,2.85])part(j,3.39,.18,.1,.1,2.78,0x505350)
}
// Residue on the window frames and worn paint below the drip edge.
// Keep the opening and the silhouette of each business readable.
for(let t=0;t<2;t++){
 const panel=(l,r,low,high,depth,k)=>{
  const at=(a,h)=>t?[x+depth,z+a,h]:[x+a,z+depth,h]
  quad(at(l,low),at(r,low),at(r,high),at(l,high),k)
 }
 for(let j=0;j<22;j++){
  const a=-2.92+j*.268,u=hash(j+idx*13,t+3)
  panel(a,a+.025+u*.11,2.91-u*.23,2.91,3.052,0x525849)
  panel(a,a+.21,.23,.29+u*.18,3.055,u>.5?0x5c5f50:0x6d705e)
 }
 // An open service call, a triage notice, and handwritten word of a convoy.
 const sign=(idx===1?1:-1)*2.04
 panel(sign-.19,sign+.19,1.34,1.89,3.214,0xd2c8a9)
 panel(sign-.16,sign+.16,1.76,1.86,3.217,idx===1?0x933729:0x3b5149)
 for(let j=0;j<4;j++)panel(sign-.15,sign+.12-(j%2)*.07,1.68-j*.067,1.698-j*.067,3.219,0x615d50)
 if(idx===0||idx===1){
  // Rough boards, two nail heads per end. Leave the doorway clear.
  const u=idx===0?1.88:-1.88
  for(const slope of [-.18,.11]){
   const h=slope>0?1.99:1.34
   const at=(a,b)=>t?[x+3.236,z+u+a,h+b+a*slope]:[x+u+a,z+3.236,h+b+a*slope]
   quad(at(-.83,0),at(.83,0),at(.83,.19),at(-.83,.19),slope>0?0x775139:0x896447)
   for(const side of [-.68,.68])for(const y of [.055,.14])
    panel(u+side-.017,u+side+.017,h+y+side*slope,h+y+side*slope+.033,3.239,0x282523)
  }
 }
}
const letters={D:'6535556',I:'7222227',N:'5577755',E:'7446447',R:'6556655',C:'3444443',L:'4444447',G:'3445553',A:'2557555',Y:'5552222'}
letters.D='6555556'
for(let i=0;i<name.length;i++)for(let j=0;j<7;j++)for(let b=0;b<3;b++)
 if(+letters[name[i]][j]&(4>>b))box(x+(i*4+b-name.length*2+1)*.19,z+3.005,4.86-j*.155,.16,.05,.135,0xffce7b)
if(idx===0){
 for(let j=-9;j<=9;j++){
  let a=x+j*.344
  let fabric=j%2?0xe1c9a4:0xb43724
  quad([a-.172,z+3.14,2.91],[a+.172,z+3.14,2.91],[a+.172,z+3.87,2.55],[a-.172,z+3.87,2.55],fabric)
  box(a,z+3.87,2.424,.34,.038,.13,fabric)
 }
 for(let j=-12;j<=12;j++)box(x+j*.195,z+3.013,3.834,.064,.05,.064,0xffaf54)
}
if(idx===1){
 for(let j of [-1,1]){box(x+3.34,z+j*1.5,1.65,.14,1.18,.305,0xfe603d);box(x+3.34,z+j*1.5,1.21,.14,.305,1.18,0xfe603d)}
}
if(idx===2){
 for(let j=0;j<11;j++)box(x+3.31,z, .25+.225*j,.07,4.77,.194,j%2?0x636762:0x757770,j<3?MAT.rustShutter:j<6?MAT.oldShutter:MAT.garageWood)
 for(let j of [-1,0,1])box(x+3.36,z+j,1.846,.08,.78,.3,0x2a3b41)
}
if(idx===3){
 for(let i=-2;i<3;i++)for(let j=0;j<3;j++)box(x+i,z+3.245,1+j*.47,.83,.08,.065,0x3a4341)
}
if(idx===2||idx===3){
 importedProp('facadeBrickwork',x+2.15,z-3.18,.62,.62,0)
 importedProp('roofConduit',x-.40,z-1.47,3.82,1.2,.25)
}
if(idx===1||idx===2){
 importedProp('downtownWindowFrame',x-.86,z-3.22,.93,1.58,0)
 importedProp('downtownWindowFrame',x+.86,z-3.22,.93,1.58,0)
 importedProp('downtownCornice',x,z-3.25,2.86,1.55,0)
}
return mesh()})
let g=null,mode='menu',cw,ch,scale,ca,sa,cx,cz,ratio,quality=1,sound=true,ac,wind,keys={},path=[],msg='',until=0,actions=[],clock=0,autosave=0,walking=false,blocked=false
let manualQuality=1,adaptiveGraphics=false,frameSamples=[],lastFrameSample=0,lastFrameReview=0,lastQualityChange=0,adaptiveLow=0,adaptiveHigh=0,measuredFrame=null
try{manualQuality=localStorage.getItem('absent-graphics-quality')==='reduced'?.65:1;adaptiveGraphics=localStorage.getItem('absent-adaptive-graphics')==='on';quality=manualQuality}catch{}
function persistGraphics(){
 try{localStorage.setItem('absent-graphics-quality',manualQuality===1?'full':'reduced');localStorage.setItem('absent-adaptive-graphics',adaptiveGraphics?'on':'off')}catch{}
}
function resetAdaptiveSample(now=performance.now()){frameSamples=[];lastFrameSample=0;lastFrameReview=0;adaptiveLow=adaptiveHigh=0;lastQualityChange=now}
function selectManualGraphics(){
 adaptiveGraphics=false;manualQuality=quality===1?.65:1;quality=manualQuality;resetAdaptiveSample();persistGraphics();resize()
}
function toggleAdaptiveGraphics(){
 adaptiveGraphics=!adaptiveGraphics
 if(!adaptiveGraphics&&quality!==manualQuality){quality=manualQuality;resize()}
 resetAdaptiveSample();persistGraphics()
}
function adaptiveFrameDecision(current,mean,low,high,elapsed){
 if(elapsed<8000)return current
 if(current===1&&mean>43&&low>=4)return .65
 if(current===.65&&mean<22&&high>=16)return 1
 return current
}
function sampleGameplayFrame(ms,now){
 if(mode!=='play'||document.hidden===true||!Number.isFinite(ms)||ms<5||ms>1000)return
 if(lastFrameSample&&now-lastFrameSample>1500){frameSamples=[];adaptiveLow=adaptiveHigh=0}
 lastFrameSample=now;frameSamples.push(ms);if(frameSamples.length>60)frameSamples.shift()
 if(frameSamples.length<24||now-lastFrameReview<500)return
 lastFrameReview=now
 const mean=frameSamples.reduce((a,b)=>a+b,0)/frameSamples.length,sorted=frameSamples.slice().sort((a,b)=>a-b)
 measuredFrame={fps:Math.round(1000/mean*10)/10,median:Math.round(sorted[Math.floor(sorted.length/2)]*10)/10,samples:frameSamples.length,quality}
 if(!adaptiveGraphics)return
 adaptiveLow=mean>43?adaptiveLow+1:0;adaptiveHigh=mean<22?adaptiveHigh+1:0
 const next=adaptiveFrameDecision(quality,mean,adaptiveLow,adaptiveHigh,now-lastQualityChange)
 if(next!==quality){quality=next;lastQualityChange=now;frameSamples=[];adaptiveLow=adaptiveHigh=0;resize()}
}
function measuredGraphicsText(){
 const r=measuredFrame
 return r?'Last measured gameplay sample · '+r.fps+' FPS · median '+r.median+' ms · '+r.samples+' frames · '+(r.quality===1?'Full':'Reduced')+' resolution. Device and browser measurements vary.':'No gameplay samples yet. Play for a few seconds, then return.'
}
const slot='absent-day-zero-01',paint=[0xf4a24b,0x83cacc,0xc96b68,0x657054,0x565e66,0x80684e,0x4c626c],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),copy=o=>JSON.parse(JSON.stringify(o)),safe=s=>String(s).replace(/[<>&"']/g,'')
const wildSlot='absent-blackwater-free-01'
const sandboxSlot='absent-blackwater-sandbox-01'
function isCountySandbox(d=g){return d?.free?.worldMode==='county-v1'}
function checkpointKey(d){return d?.free?(isCountySandbox(d)?sandboxSlot:wildSlot):slot}
// New touch survival saves can start overhead without changing older campaigns.
const touchDevice=typeof navigator!=='undefined'&&navigator.maxTouchPoints>0
let manualView=null,isoScale=1,offlineStatus='',indoorFocusOn=true,indoorFocusScale=1
try{
 manualView=localStorage.getItem('absent-view')
 indoorFocusOn=localStorage.getItem('absent-indoor-focus')!=='off'
 isoScale=Math.max(.72,Math.min(1.85,Number(localStorage.getItem('absent-iso-zoom'))||1))
}catch{}
function offlineMessage(s){
 offlineStatus=s
 const node=$('offline')
 if(node)node.textContent=s
}
let updateReady=false,offlineRegistration=null,lastUpdateCheck=0
function offerGameUpdate(){
 if(updateReady)return
 updateReady=true
 if(mode==='menu')menu()
 else if(g)notice('Update ready · Save and refresh from Pack → More')
}
function checkGameUpdate(){
 if(!offlineRegistration||Date.now()-lastUpdateCheck<60000)return
 lastUpdateCheck=Date.now()
 offlineRegistration.update().catch(()=>{})
}
async function saveAndRefresh(){
 if(g&&!g.drill){
  const key=checkpointKey(g);save()
  try{if(localStorage.getItem(key)!==JSON.stringify(g))throw Error('save not confirmed')}
  catch{show('pack','<h2>Update waiting</h2><p>The current checkpoint could not be confirmed. Keep playing or export a backup before refreshing.</p>',[['Back to pack',pack],['Resume',play]]);return}
  await backupQueue
 }
 location.reload()
}
async function prepareOffline(){
 if(typeof navigator==='undefined'||!navigator.serviceWorker||location.protocol==='file:')return
 offlineMessage('Preparing offline play…')
 try{
  let hadController=!!navigator.serviceWorker.controller
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController)offerGameUpdate();hadController=true})
  offlineRegistration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  checkGameUpdate()
  window.addEventListener('visibilitychange',()=>{if(!document.hidden)checkGameUpdate()})
  await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,45000))])
  offlineMessage('Ready offline')
 }catch{offlineMessage('Offline copy unavailable')}
}
const fingers=new Map()
let pinch=0
function dropCameraTouches(){
 fingers.clear();pinch=0;look=null
}
function fingerGap(){
 const [a,b]=fingers.values()
 return Math.hypot(a.x-b.x,a.y-b.y)
}
function saveIsoScale(){try{localStorage.setItem('absent-iso-zoom',String(isoScale))}catch{}}
function changeIsoScale(value){
 isoScale=Math.max(.72,Math.min(1.85,value))
}
function indoorFocusTarget(p=g?.p,portrait=cw<650,follow=third){
 if(!p||follow||!indoorFocusOn||!isCountySandbox())return 1
 if(g.free.cellarSession)return portrait?1.38:1.2
 if(firInside(p)||countyRoomInterior(p)?.roofed||sites.some(([x,z])=>Math.abs(x-p[0])<2.72&&Math.abs(z-p[1])<2.72))return portrait?1.23:1.12
 return 1
}
let indoorSpring=null
function indoorFocusStep(target,dt){
 dt=Math.max(0,Number(dt)||0)
 if(!isCountySandbox()){
  indoorSpring=null;indoorFocusScale=target+(indoorFocusScale-target)*Math.exp(-dt*6)
  if(Math.abs(target-indoorFocusScale)<.002)indoorFocusScale=target
  return indoorFocusScale
 }
 // A continuous analytical spring only for visual focus. Reversing near
 // a doorway retains the existing camera velocity. Never move the player
 // or change the user's manual zoom, and bound the automatic view range.
 const old=indoorSpring,resync=!old||old.owner!==g||old.last!==indoorFocusScale
 if(resync||old.target!==target){
  const velocity=resync?0:old.velocity
  indoorSpring={owner:g,target,elapsed:0,last:indoorFocusScale,velocity,solver:ABSENTMotionMath.createSpring({from:indoorFocusScale,to:target,velocity,stiffness:144,damping:24,mass:1,restDistance:.001,restVelocity:.012})}
 }
 const state=indoorSpring;state.elapsed+=dt
 const next=state.solver.at(state.elapsed),value=Math.max(1,Math.min(1.38,next.value))
 state.last=indoorFocusScale=next.done?target:value;state.velocity=next.done||value!==next.value?0:next.velocity
 return indoorFocusScale
}
function countySearchReach(progress){
 const q=clamp01(progress)
 return isCountySandbox()?ABSENTMotionMath.reachIn(clamp01(q*4))*ABSENTMotionMath.reachOut(clamp01((1-q)*5)):ease(q*4)*ease((1-q)*5)
}
function indoorFocusToggle(){
 indoorFocusOn=!indoorFocusOn
 try{localStorage.setItem('absent-indoor-focus',indoorFocusOn?'on':'off')}catch{}
}
function isoZoomFor(focus=indoorFocusScale){return Math.min(1.85,Math.max(.72,isoScale*focus))}
function touchView(){
 toggleView()
 hud()
}

function read(key=slot){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
// LocalStorage remains authoritative and compatible with every older save.
// IndexedDB mirrors successful checkpoints asynchronously, never replacing
// an intact save or circumventing a recorded final death.
let backupQueue=Promise.resolve(),backupFailure=false
function backupEnabled(){try{return !!globalThis.indexedDB}catch{return false}}
function validBackup(text,key){
 if(!text)return null
 try{
  const d=JSON.parse(text)
  if(!ABSENTLib.validCheckpoint(d,key===wildSlot||key===sandboxSlot)||checkpointKey(d)!==key)return null
  return d
 }catch{return null}
}
function queueBackup(key,text,prior){
 if(!backupEnabled()||!validBackup(text,key))return
 backupQueue=backupQueue.then(()=>ABSENTLib.backupWrite(key,text,validBackup(prior,key)?prior:null)).then(()=>{backupFailure=false},()=>{backupFailure=true})
}
function save(){
 if(!g||g.drill)return
 const key=checkpointKey(g)
 let prior=null,text
 try{text=JSON.stringify(g)}catch{blocked=true;return}
 try{prior=localStorage.getItem(key);localStorage.setItem(key,text)}catch{blocked=true}
 queueBackup(key,text,prior)
}
function backupMenu(){
 const token=()=>menu()
 show('pack','<small>Local recovery</small><h2>Save backups</h2><p>Checking a separate local copy of each save…</p>',[['Back',token]])
 const stillHere=()=>mode==='pack'&&actions[0]===token
 ;(async()=>{
  await backupQueue
  const rows=[['Back',menu],['Portable recovery file',portableRecoveryMenu]],lines=[]
  for(const [key,name] of [[sandboxSlot,'County sandbox'],[wildSlot,'Survival'],[slot,'Story']]){
   try{
    let primary=null
    try{primary=validBackup(localStorage.getItem(key),key)}catch{}
    const r=await ABSENTLib.backupRead(key),copy=validBackup(r?.current,key)||validBackup(r?.previous,key),raw=validBackup(r?.current,key)?r.current:r?.previous
    lines.push(name+' · '+(primary?'Active save intact'+(primary.dead?' (final loss)':'') : copy?'Local backup available':'No backup yet'))
    if(!primary&&copy&&!copy.dead)rows.push(['Restore '+name.toLowerCase()+' backup',()=>show('pack','<small>Recovery · '+name+'</small><h2>Restore local copy?</h2><p>'+safe(copy.name)+' · '+(copy.free?'Day '+(Math.floor(copy.free.minutes/1440)+1):'Story checkpoint')+'<br>Only a missing or unreadable save can be restored. Your other mode stays unchanged.</p>',[
     ['Cancel',backupMenu],['Restore',()=>{
      try{
       if(validBackup(localStorage.getItem(key),key))return backupMenu()
       localStorage.setItem(key,raw);menu();notice(name+' backup restored')
      }catch{show('pack','<h2>Restore unavailable</h2><p>This browser is not allowing local writes. The backup was not removed.</p>',[['Back',backupMenu]])}
     }]] )])
   }catch{lines.push(name+' · Backup unavailable in this browser')}
  }
  if(stillHere())show('pack','<small>Local recovery</small><h2>Save backups</h2><p>'+lines.join('<br>')+'</p><p>Backups remain on this browser or installed app. They are not cloud saves; clearing all site data may erase both copies.'+(backupFailure?' The latest backup could not be written.':'')+'</p>',rows)
 })()
}
let recoveryScript=null
function ensureRecovery(){
 if(typeof ABSENTRecovery==='object')return Promise.resolve(ABSENTRecovery)
 if(!recoveryScript)recoveryScript=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='vendor/recovery-v1.js';script.onload=()=>resolve(ABSENTRecovery);script.onerror=()=>{recoveryScript=null;script.remove();reject(Error('Recovery tools unavailable'))};document.head.appendChild(script)})
 return recoveryScript
}
async function finalCheckpointRecorded(key){
 if(validBackup(localStorage.getItem(key),key)?.dead)return true
 if(backupEnabled()){try{await backupQueue;const r=await ABSENTLib.backupRead(key);return !!validBackup(r?.current,key)?.dead}catch{}}
 return false
}
function portableRecoveryMenu(){
 const rows=[['Back to backups',backupMenu]]
 for(const [key,kind,label] of [[sandboxSlot,'survival','county sandbox'],[wildSlot,'survival','survival'],[slot,'story','story']]){
  let payload=null;try{payload=localStorage.getItem(key)}catch{}
  if(validBackup(payload,key))rows.push(['Export '+label+' checkpoint',()=>exportRecovery(kind,payload,label)])
 }
 show('pack','<small>Local recovery</small><h2>Portable recovery file</h2><p>Save a private copy to your device. Checksums detect accidental corruption, not authenticity. A file cannot overwrite an intact checkpoint or restore a recorded final loss.</p><label for="recoveryFile">Choose a recovery file (JSON)</label><input type="file" id="recoveryFile" accept=".json,application/json" style="display:block;max-width:100%"><p id="recoveryStatus" role="status"></p>',rows)
 const file=$('recoveryFile')
 if(file)file.onchange=async()=>{const source=file.files?.[0];if(!source)return;const status=$('recoveryStatus');try{if(source.size>8000000)throw Error('Recovery file too large');const lib=await ensureRecovery(),record=await lib.verifyEnvelope(await source.text());if($('recoveryFile')!==file)return;const parsed=JSON.parse(record.payload),key=record.mode==='survival'&&isCountySandbox(parsed)?sandboxSlot:record.mode==='survival'?wildSlot:slot,checkpoint=validBackup(record.payload,key);if(!checkpoint||checkpoint.dead)throw Error('Missing, invalid or final-loss checkpoint');if(await finalCheckpointRecorded(key))throw Error('A final loss is recorded for this mode.');if($('recoveryFile')!==file)return;if(validBackup(localStorage.getItem(key),key))throw Error('An intact checkpoint already exists. No overwrite permitted.');show('pack','<small>Local recovery</small><h2>Restore '+safe(record.mode)+'?</h2><p>'+safe(checkpoint.name)+' · Checksum verified. Only the missing checkpoint will be written.</p>',[['Cancel',portableRecoveryMenu],['Restore checked file',async()=>{try{if(await finalCheckpointRecorded(key))throw Error('A final loss is recorded.');if(validBackup(localStorage.getItem(key),key))throw Error('An intact checkpoint now exists.');localStorage.setItem(key,record.payload);queueBackup(key,record.payload,null);menu();notice('Portable checkpoint restored')}catch{portableRecoveryMenu();$('recoveryStatus').textContent='Could not restore. Existing saves remain unchanged.'}}]])}catch(e){if($('recoveryFile')===file)status.textContent=e?.message||'Cannot read recovery file.'}}
}
async function exportRecovery(kind,payload,label=kind){
 const status=$('recoveryStatus')
 try{const lib=await ensureRecovery(),raw=await lib.createEnvelope(kind,payload);if($('recoveryStatus')!==status)return;const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='absent-'+label.replace(/ /g,'-')+'-checkpoint.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);status.textContent='Checkpoint prepared for download.'}catch(e){if($('recoveryStatus')===status)status.textContent=e?.message||'Export unavailable.'}
}
let toastTween=null,toastVisual={opacity:1}
function notice(s){msg=s;until=clock+3.6;toastVisual={opacity:1};toastTween=ABSENTLib.toastFade(toastVisual,(clock+3)*1000)}
let textureNoise
// Listener stays at the survivor. Orbit and zoom change the screen, not range.
const audible=new Set()



// Device-local sound mix. Separate buses do not change game AI sound
// events, the actual acoustic profile or the original master sound switch.
const mixLevels=[0,35,70,100],soundMix={ambience:100,effects:100,dialogue:100}
let ambienceBus=null,effectsBus=null
try{const saved=JSON.parse(localStorage.getItem('absent-sound-mix')||'{}');for(const key of Object.keys(soundMix))if(mixLevels.includes(saved[key]))soundMix[key]=saved[key]}catch{}







// Local player footfall colour from the same actual county road/verge and
// wetness model used by AI. This is audible feedback only, no extra AI cue.



const uiClips=new Map()

let porchRain=null,rainNext=0,annexDraft=null,draftNext=0,stoveAudioNext=0,stoveAudioOwner=null






const pad=$('stick'),nub=$('nub'),stick={id:null,x:0,y:0}
function release(e){
 if(e&&e.pointerId!==stick.id)return
 stick.id=null;stick.x=stick.y=0;nub.style.transform=''
}
function touchStickVector(x,y,width,preset='standard'){
 const len=Math.hypot(x,y),reach=Math.max(1,width*.32),unit=Math.min(1,len/reach),dead=preset==='fine'?.06:preset==='steady'?.20:.12
 const gain=Math.max(0,(unit-dead)/(1-dead))/(len||1),v=unit*reach/(len||1)
 return {x:x*gain,y:y*gain,nx:x*v,ny:y*v}
}
function drag(e){
 if(e.pointerId!==stick.id)return
 const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
 const q=touchStickVector(x,y,r.width,touchDeadzone)
 stick.x=q.x;stick.y=q.y
 nub.style.transform='translate('+q.nx+'px,'+q.ny+'px)'
}
pad.onpointerdown=e=>{
 if(mode!=='play'||stick.id!==null||e.button!==0)return
 e.preventDefault();pad.setPointerCapture(e.pointerId);stick.id=e.pointerId;drag(e)
}
pad.onpointermove=drag
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=release
pad.oncontextmenu=e=>e.preventDefault()
window.addEventListener('resize',()=>{release();dropCameraTouches()})
// A phone may freeze the app immediately after the hidden event.
function interruptPlay(){
 if(pinch)saveIsoScale()
 release();dropCameraTouches();keys={};silence()
 if(mode==='play')pack()
 if(g?.free&&!g.dead&&mode!=='setup')save()
}
window.addEventListener('pagehide',interruptPlay)
window.addEventListener('visibilitychange',()=>{if(document.hidden)interruptPlay()})
const cast=[["June", "Can you come by? I’m at the diner. Dad’s truck is parked outside. Same dent, same stupid bumper sticker. We sold that truck after the funeral."], ["Ellis", "My wife works dispatch. I can get a message through."], ["June", "He won’t tell me whose that is."], ["Ellis", "I’m Ellis."], ["June", "Take the relay key. I’ll stay here."], ["June", "Here. Take the relay key. I’ll wait for you."], ["June", "If I’m still at the diner, who signed him in?"], ["Ellis", "Dispatch found a call from the missing bus."], ["June", "That’s Dad. He always got the words wrong."], ["June", "That’s my handwriting."], ["Dad", "Keep the porch light on."], ["June", "There’s a message. Do you want me to play it?"], ["June", "We can take people in. Or we can keep this place quiet."]]
cast.push(...[["June", "Listen. That's the bus turning over. Nobody's driven it since the road washed out."], ["June", "If you see a dog with a blue collar, that's Penny. She used to ride up front."], ["Ellis", "Red switch under the dash. You want the last call, not the live channel."], ["Nora", "This is Nora, county dispatch. I heard you on the radio. Please tell me you can still hear me."], ["Nora", "Unit nine, if you can hear me, give me two clicks. Anybody?"], ["Dad", "Penny, down. Stay with the bus. I'll be back before the lights come on."], ["Nora", "There's a woman in the pump house. I can light the way out for her, or keep this line open. I can't do both."], ["June", "I know what he sounds like. I also know who needs us right now."], ["Nora", "She's out. I can see her waving. Tell whoever turned those lights on, she made it."], ["Dad", "June? You were six. There was a mouse in the kitchen. We slept in the truck that night."], ["June", "I never told anybody about that mouse."], ["Nora", "That's my voice on the tape. That's my call sign. But I didn't work yesterday."], ["June", "Penny's asleep under the counter. She still smells like the seats on that bus."], ["Nora", "We can get her to your clinic. Keep that door open for us."], ["June", "The bridge is gone. Look at the clock in that photo. It hasn't happened yet."], ["June", "Leave the light on for her, okay? She hates the dark."]])
const synth=window.speechSynthesis
let linePlayer=null,voiceHowl=null,session=0
function playCast(lines){
 silence()
 if(!voiceOn||!sound||!lines.length)return
 if(typeof Audio==='undefined')return say(lines)
 const id=session
 let remaining=lines.slice()
 if(!linePlayer)linePlayer=new Audio()
 const a=linePlayer;a.volume=mixGain('dialogue')
 function next(){
  if(session!==id)return
  if(!remaining.length){if($('voiceStatus'))$('voiceStatus').textContent='Dialogue on';return}
  const [who,line]=remaining[0]
  const index=cast.findIndex(([r,t])=>r===who&&t===line)
  function fallback(){
   if(session!==id)return
   if($('voiceStatus'))$('voiceStatus').textContent=synth?'Device voice':'Subtitles only'
   say(remaining)
  }
  if(index<0)return fallback()
  if($('voiceStatus'))$('voiceStatus').textContent=who+' · Speaking'
  const url='voices/'+index+'.mp3'
  const native=()=>{
   if(session!==id)return
   a.onended=()=>{remaining.shift();next()}
   a.onerror=fallback;a.src=url;a.play().catch(fallback)
  }
  // Howler handles HTML5 voice playback in real browsers. Leave the
  // existing native path as a fallback and for the lightweight VM tests.
  if(typeof navigator!=='undefined'&&navigator.userAgent&&typeof Audio.prototype?.canPlayType==='function'){
   let settled=false,clip
   function dispose(){if(voiceHowl===clip)voiceHowl=null;try{clip?.unload()}catch{}}
   function failed(){if(settled||session!==id)return;settled=true;dispose();native()}
   try{
    clip=ABSENTLib.voiceClip(url,{onend:()=>{if(settled||session!==id)return;settled=true;dispose();remaining.shift();next()},onloaderror:failed,onplayerror:failed})
    voiceHowl=clip;clip.volume?.(mixGain('dialogue'));clip.play();return
   }catch{failed();return}
  }
  native()
 }
 next()
}
let voices=[],speaking=[],voiceOn=true
try{voiceOn=localStorage.getItem('absent-voice')!=='off'}catch{}
function loadVoices(){voices=(synth?.getVoices()||[]).filter(v=>/^en/i.test(v.lang))}
if(synth){loadVoices();synth.onvoiceschanged=loadVoices}
function silence(){
 if(porchRain&&!porchRain.paused)porchRain.pause()
 if(annexDraft&&!annexDraft.paused)annexDraft.pause()
 for(const track of audible)track.volume.disconnect()
 audible.clear()
 session++
 if(voiceHowl){const clip=voiceHowl;voiceHowl=null;try{clip.unload()}catch{}}
 if(linePlayer){linePlayer.onended=null;linePlayer.onerror=null;linePlayer.pause()}

 if(speaking.length){speaking=[];synth?.cancel()}
}
function pickVoice(role){
 const pattern=role==='June'?/samantha|ava|victoria|karen|jenny|zira|aria|serena|susan|female/i:role==='Ellis'?/daniel|david|guy|aaron|alex|james|ryan/i:/fred|george|tom|ralph|arthur|reed/i
 const score=v=>Number(pattern.test(v.name))*8+Number(/neural|natural|premium|enhanced/i.test(v.name))*4+Number(v.lang==='en-US')*2+Number(!!v.localService)
 const ranked=voices.slice().sort((a,b)=>score(b)-score(a))
 if(role==='June'||!ranked.length)return ranked[0]
 const june=pickVoice('June'),ellis=role==='Dad'?pickVoice('Ellis'):null
 return ranked.find(v=>v!==june&&v!==ellis)||ranked.find(v=>v!==june)||ranked[0]
}
function voiceSetting(){
 voiceOn=!voiceOn;silence()
 try{localStorage.setItem('absent-voice',voiceOn?'on':'off')}catch{}
}
function say(lines){
 silence()
 if(!synth||!voiceOn||!sound||!lines.length)return
 loadVoices()
 for(const [role,line] of lines){
  let u=new SpeechSynthesisUtterance(line),v=pickVoice(role)
  if(v)u.voice=v
  u.lang=v?.lang||'en-US';u.volume=mixGain('dialogue')
  u.rate=role==='June'?.96:role==='Ellis'?.93:.83
  u.pitch=role==='June'?1.06:role==='Ellis'?.93:.79
  u.onerror=e=>{if(speaking.includes(u)&&!['canceled','interrupted'].includes(e.error)&&$('voiceStatus'))$('voiceStatus').textContent='Speech unavailable · Subtitles'}
  speaking.push(u);synth.speak(u)
 }
}
function linesFor(t,s){
 let q=Array.from(s.matchAll(/“([^”]+)”/g),m=>m[1])
 switch(t){
 case '“Can you come by?”':return [['June',['Can you come by?',...q].join(' ')]]
 case 'A voice at the back door':return [['Ellis',q[0]],['June',q[1]]]
 case '“I’m Ellis.”':return [['Ellis','I’m Ellis.'],['June','Take the relay key. I’ll stay here.']]
 case 'The knocking stops.':return [['June','Here. Take the relay key. I’ll wait for you.']]
 case 'The other June':return [['June',q[0]]]
 case 'The wrong words':return [['Ellis','Dispatch found a call from the missing bus.'],['June','That’s Dad. He always got the words wrong.'],...(g.tape?[['June',q[0]]]:[])]
 case 'The porch light':return [['Dad',q[0]],...(g.tape?[['June',q[1]]]:[])]
 case 'One message waiting':return [['June','There’s a message. Do you want me to play it?']]
 case 'What should this place become?':return [['June','We can take people in. Or we can keep this place quiet.']]
 default:return []
 }
}
let paintAfter=0
let packSorter=null
let readableUI=false,compactHUD=false,compactHUDExplicit=false
try{readableUI=localStorage.getItem('absent-readable')==='on';const saved=localStorage.getItem('absent-compact-hud');compactHUDExplicit=saved==='on'||saved==='off';compactHUD=saved==='on'}catch{}
let lowProfileControls=null
try{const saved=localStorage.getItem('absent-low-profile-controls');if(saved==='on'||saved==='off')lowProfileControls=saved==='on'}catch{}
let mirrorTouch=false,touchStickSize='standard',touchDeadzone='standard'
function readTouchPreferences(){
 try{mirrorTouch=localStorage.getItem('absent-touch-mirror')==='on'
  const size=localStorage.getItem('absent-touch-stick-size'),dead=localStorage.getItem('absent-touch-deadzone')
  touchStickSize=['small','standard','large'].includes(size)?size:'standard';touchDeadzone=['fine','standard','steady'].includes(dead)?dead:'standard'
 }catch{}
}
function applyTouchPreferences(){
 const classes=document.body?.classList
 classes?.toggle('mirrored-touch',mirrorTouch)
 classes?.toggle('small-touch-stick',touchStickSize==='small');classes?.toggle('large-touch-stick',touchStickSize==='large')
}
function setTouchPreferences(key,value){
 if(key==='mirror'&&typeof value==='boolean')mirrorTouch=value
 else if(key==='size'&&['small','standard','large'].includes(value))touchStickSize=value
 else if(key==='deadzone'&&['fine','standard','steady'].includes(value))touchDeadzone=value
 else return false
 release();dropCameraTouches()
 try{localStorage.setItem('absent-touch-mirror',mirrorTouch?'on':'off');localStorage.setItem('absent-touch-stick-size',touchStickSize);localStorage.setItem('absent-touch-deadzone',touchDeadzone)}catch{}
 applyTouchPreferences();return true
}
readTouchPreferences();applyTouchPreferences()
function touchPreferencesMenu(){
 const label=key=>({small:'Small',standard:'Standard',large:'Large',fine:'Fine response',steady:'Steady response'})[key]
 show('settings','<small>Blackwater County · Touch accessibility</small><h2>Touch layout</h2><p>Move with your '+(mirrorTouch?'right':'left')+' thumb and use action buttons with your '+(mirrorTouch?'left':'right')+' thumb. Stick size changes the visible pad; input still uses the actual pad dimensions. Fine response starts movement with less thumb deflection; steady response ignores a little more accidental drift. Full movement at the outer reach is unchanged.</p>',[
  ['Back to settings',settings],['Action hand · '+(mirrorTouch?'Left':'Right'),()=>{setTouchPreferences('mirror',!mirrorTouch);touchPreferencesMenu()}],
  ...['small','standard','large'].map(key=>['Stick size · '+label(key)+(touchStickSize===key?' · Selected':''),touchStickSize===key?null:()=>{setTouchPreferences('size',key);touchPreferencesMenu()}]),
  ...['fine','standard','steady'].map(key=>['Stick response · '+label(key)+(touchDeadzone===key?' · Selected':''),touchDeadzone===key?null:()=>{setTouchPreferences('deadzone',key);touchPreferencesMenu()}])])
}
let wideCountyCutaway=false
try{wideCountyCutaway=localStorage.getItem('absent-county-cutaway')==='wide'}catch{}
function solidCutawayValue(){return isCountySandbox()&&!wideCountyCutaway?1:0}
function toggleCountyCutaway(){wideCountyCutaway=!wideCountyCutaway;try{localStorage.setItem('absent-county-cutaway',wideCountyCutaway?'wide':'balanced')}catch{}settings()}
let brighterScene=false,gentlerGrain=false,gentlerRain=false,stillFoliage=null
const foliageMotionMedia=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null
function readVisualPreferences(){try{brighterScene=localStorage.getItem('absent-brighter-scene')==='on';gentlerGrain=localStorage.getItem('absent-gentler-grain')==='on';gentlerRain=localStorage.getItem('absent-gentler-rain')==='on';const motion=localStorage.getItem('absent-still-foliage');stillFoliage=motion==='on'?true:motion==='off'?false:null}catch{}}
function countyDaylight(shower,minutes=g?.free?.minutes){return isCountySandbox()&&!g.free.cellarSession&&Number.isFinite(minutes)?Math.pow(clamp01(1-fieldDusk(minutes)),1.2)*(.55+.45*(1-clamp01(shower))):0}
function countyCanopyReveal(){return isCountySandbox()&&!g.free.cellarSession?1:0}
function countyTreeCutaway(){return isCountySandbox()&&!g.free.cellarSession?1:0}
function countyGroundTransition(){return isCountySandbox()&&!g.free.cellarSession?1:0}
function countyEarthworks(){return countyGroundTransition()}
function countyRainAA(){return countyGroundTransition()&&rainDerivatives&&quality===1?1:0}
function sceneReadability(){return brighterScene?.22:0}
function sceneGrain(){return gentlerGrain?.25:1}
function stillFoliageActive(){return stillFoliage??!!foliageMotionMedia?.matches}
function foliageWind(amount){return quality===1&&!stillFoliageActive()&&!g?.free?.cellarSession?(.026+.074*Math.max(0,Math.min(1,amount))):0}
// Fictional wind reconstructed from the absolute game clock. It serves
// both outdoor scene direction and a limited observation-only scent check.



function visibleRain(amount){return gentlerRain?amount*.42:amount}
function setVisualPreference(key,value){
 if(typeof value!=='boolean')return false
 if(key==='brightness')brighterScene=value
 else if(key==='grain')gentlerGrain=value
 else if(key==='rain')gentlerRain=value
 else if(key==='foliage')stillFoliage=value
 else return false
 try{localStorage.setItem('absent-brighter-scene',brighterScene?'on':'off');localStorage.setItem('absent-gentler-grain',gentlerGrain?'on':'off');localStorage.setItem('absent-gentler-rain',gentlerRain?'on':'off');if(stillFoliage!==null)localStorage.setItem('absent-still-foliage',stillFoliage?'on':'off')}catch{}
 return true
}
readVisualPreferences()
function visualComfortMenu(){
 show('settings','<small>Blackwater County · Visual accessibility</small><h2>Visual comfort</h2><p>Lift scene midtones slightly to read terrain and silhouettes on a small screen, reduce the moving film grain, or reduce visible foreground rain streak density, or keep tree foliage still (automatically still in reduced graphics). Dark and light still differ. None of these changes the actual weather, enemy hearing or sight, light batteries, collision, or other survival rules.</p>',[
  ['Back to settings',settings],['Brighter scene · '+(brighterScene?'On':'Off'),()=>{setVisualPreference('brightness',!brighterScene);visualComfortMenu()}],['Gentler film grain · '+(gentlerGrain?'On':'Off'),()=>{setVisualPreference('grain',!gentlerGrain);visualComfortMenu()}],['Gentler rain streaks · '+(gentlerRain?'On':'Off'),()=>{setVisualPreference('rain',!gentlerRain);visualComfortMenu()}],['Still foliage · '+(stillFoliageActive()?'On':'Off'),()=>{setVisualPreference('foliage',!stillFoliageActive());visualComfortMenu()}]])
}
function lowProfileActive(){return lowProfileControls??(touchDevice&&!!isCountySandbox())}
function toggleLowProfile(){lowProfileControls=!lowProfileActive();try{localStorage.setItem('absent-low-profile-controls',lowProfileControls?'on':'off')}catch{}settings()}
function compactHudActive(){return compactHUDExplicit?compactHUD:!!isCountySandbox()}
function toggleCompactHUD(){compactHUD=!compactHudActive();compactHUDExplicit=true;try{localStorage.setItem('absent-compact-hud',compactHUD?'on':'off')}catch{}settings()}
function applyReadableUI(){document.body?.classList?.toggle('readable',readableUI)}
applyReadableUI()
function toggleReadableUI(){readableUI=!readableUI;try{localStorage.setItem('absent-readable',readableUI?'on':'off')}catch{}applyReadableUI()}
let mobileToolsLoad=null,directoryCleanup=null,mobileFade=null
function loadMobileTools(){
 if(typeof ABSENTMobileTools==='object')return Promise.resolve(ABSENTMobileTools)
 if(!mobileToolsLoad)mobileToolsLoad=new Promise((ok,no)=>{const script=document.createElement('script');script.src='vendor/mobile-tools-v1.js';script.onload=()=>ok(ABSENTMobileTools);script.onerror=()=>{mobileToolsLoad=null;script.remove();no(Error('Local interface tools unavailable'))};document.head.appendChild(script)})
 return mobileToolsLoad
}
function closeMobileTools(){if(directoryCleanup){directoryCleanup.destroy();directoryCleanup=null}if(mobileFade){try{mobileFade.cancel()}catch{}mobileFade=null}}
let dirQuery=''
function itemDirectory(){
 const b=g.free,k=b.kit
 const all=orderedPack().filter(id=>k.items[id]&&patterns[k.items[id].type]).map(id=>{const o=k.items[id],slot=slots11.find(a=>k.slots[a]===id);return {id,label:patterns[o.type][0],detail:(slot||'In pack')+' · '+kitHint(o)}})
 show('gear','<small>'+loadText()+'</small><h2>Quick item directory</h2><p>Carried items only. Search by name, condition or slot. Select an item to open the original item actions.</p><label for="directorySearch">Find equipment</label><input id="directorySearch" type="search" maxlength="80" value="'+safe(dirQuery)+'" placeholder="Name or condition"><p id="directoryCount" role="status"></p><div id="directoryViewport" tabindex="0" aria-label="Carried items" class="directory-viewport"><div id="directoryItems" class="directory-items"></div></div>',[['Back to pack',fieldPack],['Original inventory',()=>gearMenu('Worn')],['Resume',play]])
 const owner=$('directoryViewport'),items=$('directoryItems'),input=$('directorySearch')
 const matches=()=>all.filter(row=>(row.label+' '+row.detail).toLowerCase().includes(dirQuery.toLowerCase()))
 const pick=id=>{if(g?.free===b&&k.items[id]?.place==='pack')itemMenu(id,'Directory')}
 const setCount=rows=>{$('directoryCount').textContent=rows.length+' / '+all.length+' carried items';return rows}
 const fallback=()=>{if($('directoryViewport')!==owner)return;const rows=setCount(matches());items.innerHTML='';for(const row of rows){const bt=document.createElement('button');bt.type='button';bt.textContent=row.label+' · '+row.detail;bt.onclick=()=>pick(row.id);items.appendChild(bt)}input.oninput=()=>{dirQuery=input.value.trim().slice(0,80);fallback()}}
 if(!owner)return
 loadMobileTools().then(lib=>{if(g?.free!==b||$('directoryViewport')!==owner)return;directoryCleanup=lib.mountDirectory(owner,items,setCount(matches()),pick);mobileFade=lib.gentleFade(owner);input.oninput=()=>{dirQuery=input.value.trim().slice(0,80);directoryCleanup?.update(setCount(matches()))}}).catch(fallback)
}
function localCoreLoadStats(entries=performance.getEntriesByType?.('resource')||[],boot=coreBootReady){
 const e=Array.from(entries).find(q=>typeof q?.name==='string'&&/\/vendor\/game-core-v1\.js(?:[?#]|$)/.test(q.name))
 const size=n=>Number.isFinite(n)&&n>=0?Math.round(n):null
 return {decoded:e?size(e.decodedBodySize):null,transferred:e?size(e.transferSize):null,loadMs:e?size(e.duration):null,bootMs:size(boot)}
}
function localCoreLoadText(){
 const q=localCoreLoadStats(),bytes=n=>(n/1024).toFixed(1)+' KiB'
 return 'Core script startup '+(q.bootMs==null?'not measured':q.bootMs+' ms')+' · '+(q.decoded>0?'Decoded core '+bytes(q.decoded):'Core size not reported')+' · '+(q.transferred==null?'Transfer not reported':q.transferred===0?'No network bytes recorded (local cache may be used)':'Transferred '+bytes(q.transferred))+(q.loadMs==null?'':' · Resource load '+q.loadMs+' ms')+'. These are local timing/resource measurements, not a full download or benchmark.'
}
function deviceChecks(){
 show('settings','<small>Local device compatibility</small><h2>Device checks</h2><p>Optional checks run locally. GPU tier is an estimate; the gameplay sample is measured on this device. No telemetry or network benchmark service. Only opt-in Adaptive graphics can change resolution during play.</p><p>'+measuredGraphicsText()+'</p><p>'+localCoreLoadText()+'</p><p id="deviceResult" role="status">Checking device capabilities…</p>',[['Back',settings]])
 const owner=$('deviceResult')
 if(!owner)return
 loadMobileTools().then(lib=>lib.deviceReport(gl)).then(report=>{if($('deviceResult')!==owner)return;const estimate=report.type==='BENCHMARK'?'Estimated GPU tier '+report.tier+' (catalogue comparison, not measured game FPS).':'No matching local GPU benchmark; use your preferred graphics setting.';owner.textContent=estimate+' WebAssembly SIMD: '+(report.simd?'supported':'not available')+'. Bulk memory: '+(report.bulk?'supported':'not available')+'. Threads: '+(report.threads?'supported':'not available')+'. Original renderer remains unchanged.'}).catch(()=>{if($('deviceResult')===owner)owner.textContent='Compatibility check unavailable. Original graphics settings remain unchanged.'})
}
let notebookTrap=null,notebookFloat=null,notebookLoad=null
let mapUiCleanup=null,mapUiScript=null,mapUiLanguage='en'
try{mapUiLanguage=localStorage.getItem('absent-map-language')==='es'?'es':'en'}catch{}
const mapUiEnglish={mapTools:'Pinch to zoom or drag the county map',reset:'Reset map view',contacts:'Contact network',history:'Resource history',noHistory:'No morning snapshots yet. Enable community routines to record real daily values.',food:'Food',water:'Water',scrap:'Scrap',back:'Back',language:'UI language · English'}
function mapText(key){return typeof ABSENTMapUI==='object'?ABSENTMapUI.t(key):mapUiEnglish[key]||key}
function closeMapUI(){if(mapUiCleanup){mapUiCleanup();mapUiCleanup=null}}
function ensureMapUI(id,ready){
 const active=()=>$(id)
 if(typeof ABSENTMapUI==='object'){ABSENTMapUI.setLocale(mapUiLanguage);if(active())ready();return}
 if(!mapUiScript&&typeof document.createElement==='function'){
  const script=document.createElement('script');mapUiScript=script;script.src='vendor/map-ui-v1.js'
  script.onload=()=>{mapUiScript=null;ABSENTMapUI.setLocale(mapUiLanguage);if(active())ready()}
  script.onerror=()=>{mapUiScript=null;script.remove()}
  document.head.appendChild(script)
 }else if(mapUiScript)mapUiScript.addEventListener('load',()=>{if(active())ready()},{once:true})
}
function toggleMapLocale(){
 mapUiLanguage=mapUiLanguage==='es'?'en':'es'
 try{localStorage.setItem('absent-map-language',mapUiLanguage)}catch{}
 if(typeof ABSENTMapUI==='object')ABSENTMapUI.setLocale(mapUiLanguage)
 settings()
}
function closeNotebookUI(){
 if(notebookTrap){try{notebookTrap()}catch{}notebookTrap=null}
 if(notebookFloat){try{notebookFloat()}catch{}notebookFloat=null}
}
function ensureNotebook(back){
 if(typeof ABSENTNotebook!=='undefined')return true
 if(!notebookLoad&&typeof document.createElement==='function'){
  const owner=g,script=document.createElement('script');script.src='vendor/notebook-v1.js';notebookLoad=script
  script.onload=()=>{notebookLoad=null;if(g===owner&&mode==='journal'&&$('nbLoading'))back()}
  script.onerror=()=>{notebookLoad=null;script.remove();if(g===owner&&$('nbLoading'))$('nbLoading').textContent='Notebook still loading. Go back and retry.'}
  document.head.appendChild(script)
 }
 show('journal','<small>Field notebook</small><h2>Local field notes</h2><p id="nbLoading">Opening local notebook…</p>',[['Back',fieldNotes]])
 return false
}
function choiceButton(b,i){return '<button '+(b[1]?'':'disabled')+' class="'+(!i&&b[1]?'primary':'')+'" data-i="'+i+'">'+b[0]+'</button>'}
let panelOwner=null
const panelTabs={}
let packScrollOwner=null
const packScrollByTab=new Map()
function packScrollSession(){if(packScrollOwner!==g){packScrollOwner=g;packScrollByTab.clear()}}
function capturePackScroll(){if(mode!=='pack'||packScrollOwner!==g)return;const body=ui.querySelector?.('.pack-shell .tab-body');if(body)packScrollByTab.set(panelTabs['pack-shell']||0,body.scrollTop||0)}
function restorePackScroll(){const body=ui.querySelector?.('.pack-shell .tab-body');if(body&&packScrollOwner===g)body.scrollTop=packScrollByTab.get(panelTabs['pack-shell']||0)||0}
function currentPanelTab(layout){return Math.max(0,Math.min(layout.groups.length-1,panelTabs[layout.shell]||0))}
function selectPanelTab(button){
 const shell=button.closest('.tabbed-shell'),index=Number(button.dataset.tab)
 if(!shell||!Number.isInteger(index))return
 const packTab=shell.dataset.panelKey==='pack-shell';if(packTab)capturePackScroll()
 panelTabs[shell.dataset.panelKey]=index
 for(const tab of shell.querySelectorAll('[data-tab]')){const selected=Number(tab.dataset.tab)===index;tab.setAttribute('aria-selected',selected?'true':'false');tab.tabIndex=selected?0:-1}
 for(const panel of shell.querySelectorAll('[data-tab-panel]'))panel.hidden=Number(panel.dataset.tabPanel)!==index
 const body=shell.querySelector('.tab-body');if(body)body.scrollTop=packTab?packScrollByTab.get(index)||0:0
}
const menuModeHints={
 'New county sandbox':'Full open-world survival',
 'New survival':'Classic town survival',
 'Street drills':'Practice without a save',
 'New story':'Voiced original story'
}
function menuModeChoice(b,i){
 const hint=b[2]||menuModeHints[b[0]]
 if(!hint)return choiceButton(b,i)
 return '<button '+(b[1]?'':'disabled')+' class="mode-choice '+(!i&&b[1]?'primary':'')+'" data-i="'+i+'" aria-label="'+safe(b[0])+'" aria-describedby="mode-hint-'+i+'">'+b[0]+'<small class="mode-hint" id="mode-hint-'+i+'">'+safe(hint)+'</small></button>'
}
function choiceMarkup(buttons,layout){
 const button=layout?.shell==='menu-shell'?menuModeChoice:choiceButton
 if(!layout)return buttons.map(button).join('')
 if(layout.tabs){
  const used=new Set(),dock=[],panels=[],tabs=[],selected=currentPanelTab(layout)
  for(const [n,group] of layout.groups.entries()){
   const ids=buttons.map((b,i)=>group.match(b[0],i)&&!used.has(i)?i:-1).filter(i=>i>=0)
   ids.forEach(i=>used.add(i))
   const markup=ids.map(i=>button(buttons[i],i)).join('')
   if(group.dock){dock.push(markup);continue}
   tabs.push('<button type="button" id="'+layout.shell+'-tab-'+n+'" role="tab" data-tab="'+n+'" aria-controls="'+layout.shell+'-panel-'+n+'" aria-selected="'+(n===selected)+'" tabindex="'+(n===selected?'0':'-1')+'">'+group.title+'</button>')
   panels.push('<div id="'+layout.shell+'-panel-'+n+'" role="tabpanel" aria-labelledby="'+layout.shell+'-tab-'+n+'" data-tab-panel="'+n+'" class="tab-panel choice-block '+group.kind+'" '+(n===selected?'':'hidden')+'>'+(group.intro||'')+(group.note?'<p class="tab-note">'+group.note+'</p>':'')+'<div class="choice-grid">'+(markup||'<p class="tab-empty">Nothing here yet.</p>')+'</div></div>')
  }
  const other=buttons.map((b,i)=>used.has(i)?'':button(b,i)).join('')
  if(other)dock.push(other)
  return '<div class="section-tabs" style="--section-count:'+tabs.length+'" role="tablist" aria-label="Sections">'+tabs.join('')+'</div><div class="tab-body">'+panels.join('')+'</div><div class="action-dock">'+dock.join('')+'</div>'
 }
 const used=new Set(),blocks=[]
 for(const group of layout.groups){
  const ids=buttons.map((b,i)=>group.match(b[0],i)&&!used.has(i)?i:-1).filter(i=>i>=0)
  if(!ids.length&&!group.always)continue;ids.forEach(i=>used.add(i))
  blocks.push('<div class="choice-block '+group.kind+'">'+(group.title?'<h3>'+group.title+'</h3>':'')+'<div class="choice-grid">'+ids.map(i=>button(buttons[i],i)).join('')+'</div></div>')
 }
 const other=buttons.map((b,i)=>used.has(i)?'':button(b,i)).join('')
 if(other)blocks.push('<div class="choice-block secondary"><div class="choice-grid">'+other+'</div></div>')
 return blocks.join('')
}
const menuLayout={shell:'menu-shell',groups:[
 {title:'Continue',kind:'continue-block',match:s=>s.startsWith('Continue')},
 {title:'Play',kind:'play-block',match:s=>s==='New county sandbox'||s==='New survival'||s==='New story'||s==='Street drills'},
 {title:'Settings & saves',kind:'secondary',match:()=>true}
]}
const baseLayout={shell:'base-shell',tabs:true,groups:[
 {title:'Supplies',kind:'supplies-tab',match:s=>/^(Search pantry|Shared locker|Water station|Kitchen garden|Shared table)/.test(s)},
 {title:'People',kind:'people-tab',match:s=>/^(Give June|Sit with June|Morning runs|Supply board|Cache collection|Medical support|Mechanic support|Pantry support|County radio|Community ·|Community noticeboard|Community objectives)/.test(s)},
 {title:'Upgrades',kind:'upgrades-tab',match:s=>/^(Fit rain filter|Porch light|Workbench|Workshop power|Perimeter|Refuse station|Powered kitchen)/.test(s)},
 {title:'Rest',kind:'rest-tab',match:s=>/^(Sleep|Eat and drink before sleeping|Too dangerous to sleep|Set alarm|Last sleep summary)/.test(s)},
 {dock:true,match:()=>true}
]}
const packLayout={shell:'pack-shell',tabs:true,groups:[
 {title:'Items',kind:'items-tab',match:s=>/^(Detailed inventory|Eat$|Drink$|Ground|Food clock)/.test(s)||s.includes('class="pack-item')},
 {title:'Equipment',kind:'equipment-tab',match:s=>/^(Quick |Swap |Belt |Equip |Use )/.test(s)||s.includes('class="pack-slot')},
 {title:'Condition',kind:'condition-tab',match:s=>/^(First aid|Field nutrition|Pack review|Personal care)/.test(s)},
 {title:'More',kind:'more-tab',match:s=>!/^(Resume)$/.test(s)},
 {dock:true,match:()=>true}
]}
const benchLayout={shell:'bench-shell',tabs:true,groups:[
 {title:'Craft',kind:'craft-tab',match:s=>s.startsWith('Craft ')},
 {title:'Repair',kind:'repair-tab',match:s=>/^(Patch |Clamp patch |Saw-cut )/.test(s)},
 {dock:true,match:()=>true}
]}
const storageLayout={shell:'storage-shell',tabs:true,groups:[
 {title:'Take',kind:'take-tab',match:s=>s.startsWith('Take ')||s==='Resupply pack'},
 {title:'Store',kind:'store-tab',match:s=>s.startsWith('Store ')},
 {title:'Fresh food',kind:'fresh-tab',match:s=>s.startsWith('Fresh shelf')||s.startsWith('Cold cabinet')},
 {dock:true,match:()=>true}
]}
const residentLayout={shell:'resident-shell',tabs:true,groups:[
 {title:'Roster',kind:'roster-tab',match:s=>s===mapText('contacts')||(s==='Medical support'||s==='Mechanic support'||s==='Pantry support')||s.startsWith('Spare cot')||s.startsWith('Care for ')||s==='Care board'||s==='Ask Len to leave'},
 {title:'Duties',kind:'duties-tab',match:s=>/^(Assign Len|Let Len rest|End maintenance|Enable rest rota|Disable rest rota|Discuss assignments|Rest planning|Enable self-directed|Disable self-directed|Optional work reserves|Work readiness)/.test(s)},
 {title:'Records',kind:'records-tab',match:s=>s!=='Back to diner'},
 {dock:true,match:()=>true}
]}
function gearLayout(groupCount,searching=false){return {shell:'gear-shell',groups:[
 {title:'',kind:'gear-top',match:(s,i)=>i<2||i===3},
 {title:'Categories',kind:'gear-tabs',match:(s,i)=>i>=5&&i<5+groupCount},
 {title:'Inventory items',kind:'gear-items',always:searching,match:(s,i)=>i>=5+groupCount},
 {title:'Tools',kind:'secondary',match:()=>true}
]}}
function show(m,html,buttons=[],after='',layout=null){capturePackScroll();releaseBodyDrag(false);closeMobileTools();closeMapUI();closeNotebookUI();if(packSorter){packSorter.destroy();packSorter=null}paintAfter=0;scouting=null;dropCameraTouches();release();pad.hidden=true;silence();mode=m;keys={};path=[];actions=buttons.map(b=>b[1]);ui.className=m;if(panelOwner!==g){panelOwner=g;for(const k of Object.keys(panelTabs))delete panelTabs[k]}ui.innerHTML='<section class="'+(m=='menu'?'brand':'panel')+(layout?' '+layout.shell:'')+(layout?.tabs?' tabbed-shell" data-panel-key="'+layout.shell:'')+'">'+(layout?.tabs?'<div class="panel-intro">'+html+'</div>':html)+'<div class="choices'+(layout?' grouped':'')+(layout?.tabs?' tabbed-choices':'')+'">'+choiceMarkup(buttons,layout)+'</div>'+after+(m=='menu'?'<div class="tag">BLACKWATER COUNTY &nbsp; / &nbsp; 2.98 · REST WITH RESERVES<span id="offline">'+offlineStatus+'</span></div>':'')+'</section>'}
ui.onpointerdown=e=>{
 const id=+e.target.dataset.i
 if(mode!=='play'||e.button!==0||![1,2,5,6,7,8,9,10].includes(id))return
 e.preventDefault();audio();actions[id]();hud()
}
ui.addEventListener?.('keydown',e=>{
 const tab=e.target.closest?.('[data-tab]')
 if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
 const tabs=[...tab.closest('[role=tablist]').querySelectorAll('[data-tab]')],i=tabs.indexOf(tab)
 if(i<0)return
 e.preventDefault();const next=tabs[e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];selectPanelTab(next);next.focus()
})
ui.onclick=e=>{const tab=e.target.closest('[data-tab]');if(tab){selectPanelTab(tab);return}let i=e.target.closest('button')?.dataset.i;if(mode==='play'&&e.detail&&[1,2,5,6,7,8,9,10].includes(+i))return;if(i!==undefined){audio();note(332,.1,.03);actions[+i]?.()}}
function menu(){
 bundleDrops.clear()
 if(g?.free?.overhead&&!manualView)third=true
 g=null
 const sandbox=read(sandboxSlot),wild=read(wildSlot),s=read()
 show('menu','<div class="menu-brand"><small>BLACKWATER COUNTY · SURVIVAL</small><h1>ABSENT</h1><p>Some things never return.</p><span>County sandbox &nbsp; / &nbsp; Survival &nbsp; / &nbsp; Story</span></div>'+(sandbox&&!sandbox.dead?'<div class="save-preview"><small>County sandbox</small><strong>'+safe(sandbox.name)+'</strong><span>Day '+(1+Math.floor((sandbox.free?.minutes||0)/1440))+' · '+clockLabel(sandbox.free?.minutes||0)+'</span></div>':'') +((!sandbox||sandbox.dead)&&wild&&!wild.dead?'<div class="save-preview"><small>Last survivor</small><strong>'+safe(wild.name)+'</strong><span>Day '+(1+Math.floor((wild.free?.minutes||0)/1440))+' · '+clockLabel(wild.free?.minutes||0)+'</span></div>':''),[
 ...(sandbox&&!sandbox.dead?[['Continue sandbox · '+safe(sandbox.name),()=>{g=sandbox;play()},'County · Day '+(1+Math.floor((sandbox.free?.minutes||0)/1440))+' · '+clockLabel(sandbox.free?.minutes||0)]]:[]),
 ...(wild&&!wild.dead?[['Continue survival · '+safe(wild.name),()=>{g=wild;play()},'Classic · Day '+(1+Math.floor((wild.free?.minutes||0)/1440))+' · '+clockLabel(wild.free?.minutes||0)]]:[]),
 ...(s&&!s.dead?[['Continue story · '+safe(s.name),()=>{g=s;play()},'Original story · separate checkpoint']]:[]),
 ...(updateReady?[['Update ready · refresh game',saveAndRefresh]]:[]),['New county sandbox',()=>create(true,true)],['New survival',()=>create(true)],['Street drills',practice],['New story',()=>create()],['Controls & settings',settings],...(backupEnabled()?[['Save backups',backupMenu]]:[])],'',menuLayout)
}
function captureSetup(){
 const pick=id=>Math.max(0,Math.floor(Number($(id)?.selectedIndex)||0))
 return {name:$('name')?.value||'Alex',job:pick('job'),coat:pick('coat'),complexion:pick('complexion'),headwear:pick('headwear'),diff:pick('diff'),sandboxCareer:pick('sandboxCareer'),sandboxStart:pick('sandboxStart'),appearanceOpen:!!$('setupAppearance')?.open}
}
function create(free=false,sandbox=false,draft=null){
 const label=sandbox?'County sandbox':free?'Open survival':'Before the rain',existing=read(sandbox?sandboxSlot:free?wildSlot:slot)
 const base='<div class="setup-form"><small>Blackwater County</small><h2>'+label+'</h2><label>First name<input id="name" value="Alex" maxlength="16"></label><label>Morning shift<select id="job"><option>Mechanic</option><option>Paramedic</option></select></label>'
 const world=sandbox?'<label>Background<select id="sandboxCareer"><option>Untrained survivor</option><option>Tradesperson</option><option>Store worker</option><option>Gardener</option><option>Cook</option><option>Angler</option></select></label><label>Starting location<select id="sandboxStart"><option>Red Pine Diner</option><option>14 Fir Street</option><option>Orchard road</option><option>Random county stop</option></select></label>':free?'':'<label>Campaign<select id="diff"><option>Story · Retry after a loss</option><option>Survival · Permanent death and succession</option></select></label>'
 const appearance='<details class="setup-extra" id="setupAppearance"><summary>Appearance <span>Optional</span></summary><label>Jacket<select id="coat"><option>Ochre</option><option>Sea glass</option><option>Rust</option><option>Field olive</option><option>Charcoal</option><option>Weathered tan</option><option>Slate blue</option></select></label><label>Complexion<select id="complexion"><option>Warm light</option><option>Light</option><option>Medium</option><option>Deep</option><option>Dark</option></select></label><label>Everyday headwear<select id="headwear"><option>Charcoal cap</option><option>No cap</option><option>Olive cap</option></select></label><p>Appearance is cosmetic; equipped protective clothing still takes precedence.</p></details>'
 const help=free?'<details class="setup-extra"><summary>Survival guide</summary><p>'+(sandbox?'Persistent patrols remember your actions across travel and rest. Severe hunger or thirst leave strain that takes time to recover. Start where you choose. Your old survival and story saves stay separate. ':'')+'June has the diner. Try Map → 17 Fir St. Close the door and open Pack → House to settle in. Pinch to zoom overhead or tap View for the other camera. Search the town, share supplies or head out alone. After one death Robin can carry on.</p></details>':''
 show('setup',base+world+appearance+help+'<p class="setup-save-note">'+(existing?'This mode already has a saved run. Replacing it requires separate confirmation.':'Progress saves in this browser.')+'</p></div>',[[free?'Move in':'Start the morning',()=>beginSetup(free,sandbox,captureSetup())],['Back',menu]])
 if(draft){$('name').value=draft.name;for(const id of ['job','coat','complexion','headwear','diff','sandboxCareer','sandboxStart'])if($(id))$(id).selectedIndex=draft[id];if($('setupAppearance'))$('setupAppearance').open=draft.appearanceOpen}
}
function beginSetup(free,sandbox,draft){
 const key=sandbox?sandboxSlot:free?wildSlot:slot,existing=read(key)
 if(!existing)return start(free,sandbox,draft)
 const expected=JSON.stringify(existing),label=sandbox?'county sandbox':free?'survival':'story'
 show('setup','<div class="setup-form"><small>Save protection</small><h2>Replace this saved run?</h2><p><strong>'+safe(existing.name||'Previous survivor')+'</strong>'+(existing.free?' · Day '+(1+Math.floor((existing.free.minutes||0)/1440)):' · Story')+'</p><p>Starting a new '+label+' will replace this run in this browser. Your other game modes will not be touched.</p><p>Keep the existing run if you want to continue it later.</p></div>',[['Keep existing run',menu],['Back to setup',()=>create(free,sandbox,draft)],['Replace saved run',()=>{
  if(JSON.stringify(read(key))!==expected)return beginSetup(free,sandbox,draft)
  start(free,sandbox,draft)
 }]])
}
function start(free=false,sandbox=false,draft=null){const form=draft||captureSetup();gaitAngle=Math.PI;let job=form.job;yaw=Math.PI;pitch=.35;facing=yaw;g={name:safe(form.name).trim()||'Alex',job,coat:form.coat,complexion:form.complexion,headwear:form.headwear,hard:free||!!form.diff,p:job?[8,-6]:[-8,10],e:[3,0],hp:3,kits:job?1:0,parts:job?0:1,loot:[false,false,false,false],stage:0,quiet:false,trust:0,events:[],noise:0,grace:0,t:0,legacy:false,rest:false}
 if(free){
  g.p=[-8,-7.1];g.grace=6
  const worldSeed=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
  g.free={overhead:touchDevice&&!manualView,injuries:[],worldSeed,rounds:visitorRounds(worldSeed),minutes:432,stock:{},store:{water:0,food:0,kits:0,parts:0,scrap:0},nextRain:1080}
  if(sandbox){g.free.worldMode='county-v1';g.free.starterFinds=1;g.free.career=Object.keys(countyCareers)[form.sandboxCareer]||'none';g.free.patrols={};const pick=form.sandboxStart;g.p=pick===1?[-22,-8]:pick===2?districts[1].slice(0,2):pick===3?districts[1+Math.floor(Math.random()*8)].slice(0,2):[-8,-7.1];g.grace=8;fieldLog('You began a separate county sandbox. Patrols remember each sector.') }
  g.scrap=0;g.quiet=true;until=0
  return play()
 }
 prepare();save();talk('07:12 · '+(job?'County clinic':'Bell’s garage'),'The second shift',job?'Your replacement is late. Three overnight calls, all from empty houses. You tuck a dressing into your bag. The phone rings again.':'You finish a repair on the school bus and pocket a spare fuse. The driver never shows. As you wipe your hands, the phone rings.',[['Pick up',()=>talk('June · Your sister','“Can you come by?”','“I’m at the diner. Dad’s truck is parked outside. Same dent, same stupid bumper sticker.” She pauses. “We sold that truck after the funeral.”',[['Head to the diner',play]])]])}
function talk(k,t,s,b,custom){
 const lines=custom||linesFor(t,s)
 for(const [role,line] of lines)if(!s.includes(line)&&!t.includes(line)&&t!=='“Can you come by?”')s+=' <br>'+role+' · “'+line+'”'
 const status=()=>!sound?'Sound off':voiceOn?'Dialogue on':'Dialogue muted'
 const controls=lines.length?'<div class="voicebox"><small id="voiceStatus">'+status()+'</small>'+(sound?'<button data-i="'+b.length+'">Replay</button><button id="voiceToggle" data-i="'+(b.length+1)+'">'+(voiceOn?'Mute':'Unmute')+'</button>':'')+'</div>':''
 show('story','<small>'+k+'</small><h2>'+t+'</h2><p>'+s+'</p>'+controls,b)
 actions.push(()=>{if(!voiceOn)voiceSetting();$('voiceToggle').textContent='Mute';$('voiceStatus').textContent=status();playCast(lines)},()=>{voiceSetting();$('voiceToggle').textContent=voiceOn?'Mute':'Unmute';$('voiceStatus').textContent=status();playCast(lines)})
 playCast(lines)
}
const settingsLayout={shell:'settings-shell',tabs:true,groups:[
 {title:'Controls',kind:'settings-play',match:s=>/^(Survival HUD|Touch controls|Map Room language|Idioma de Map Room)/.test(s),note:'Survival HUD, touch input and map text.'},
 {title:'Camera',kind:'settings-camera',match:s=>/^(Shoulder|Camera|View)/.test(s),note:'Set your field of view and indoor camera behaviour.'},
 {title:'Graphics',kind:'settings-display',match:s=>/^(Graphics|Adaptive graphics|FXAA edges|Readable text)/.test(s),note:'Performance, scene comfort and text readability.'},
 {title:'Audio',kind:'settings-audio',match:s=>/^(Sound|Voice dialogue)/.test(s),note:'Master sound, dialogue and individual volume.'},
 {title:'Help',kind:'settings-device',match:s=>s==='Device checks'||s==='Quick field guide',note:'Device checks and the full quick field guide.'},
 {dock:true,match:()=>true}
]}
function quickFieldGuide(){
 const sections=[
 ['Move and look','Drag the movement stick to move (left by default). Push farther for speed and release to stop. In survival tap View to change cameras. Pinch the isometric scene with two fingers to zoom, or swipe to look around. County isometric interiors gently zoom closer; disable Camera indoor focus in settings if desired. Map marks routes and building entrances.'],
 ['Search and survive','Gold crates and furniture hold real supplies. Stand still while searching. Sneaking is slower but quieter; moving, fighting or taking a hit interrupts a search. Get clear before trying again. Pack contains food, water, tools, clothing and first aid. Clean or dress wounds in First aid. Ground lets you drop or collect bundles. Visit the garage for tools and the Orchard for a larger pack.'],
 ['Defend or escape','Use Sneak, Sprint, Dodge, Strike and Shove on the action side (right by default). A carried flashlight adds a Lamp switch near View; the remaining charge is shown when on. Aim a strike or shove with the stick. When infected plant their feet and lean in, dodge sideways and strike only if there is an opening; sprint away if you need to escape. While sneaking, throw a stone using the camera or stick. Make distance before using a menu.'],
 ['Keyboard','WASD or arrows move; E interacts; C toggles quiet steps; Shift sprints; F strikes; G shoves; X dodges; T throws a stone; L switches a carried flashlight; Space calls out; Esc pauses. Q/R turn, V changes view, Z changes shoulder, and +/− zoom.']
 ]
 const guide=sections.map(([title,body],i)=>'<details class="settings-guide" '+(i===0?'open':'')+'><summary>'+title+'</summary><p>'+body+'</p></details>').join('')
 show('settings','<small>Blackwater County · Field guide</small><h2>How to play</h2>'+guide,[['Back to settings',settings]],'',{shell:'settings-shell',groups:[{title:'',kind:'settings-start',match:()=>true}]})
}
function settings(){
 const rows=[['Sound · '+(sound?'on':'off'),()=>{sound=!sound;audio();settings()}],['Voice dialogue · '+(voiceOn?'on':'off'),()=>{voiceSetting();settings()}],['Sound balance',soundMixMenu],['Shoulder · '+(shoulder===1?'Right':shoulder?'Left':'Centre'),()=>{swapSide();settings()}],['Camera − · '+(third?boom.toFixed(1)+' m':Math.round(isoScale*100)+'%'),()=>{zoom(-.6);settings()}],['Camera +',()=>{zoom(.6);settings()}],['View · '+(third?'Third person':'Isometric'),()=>{toggleView();settings()}],['Camera indoor focus · '+(indoorFocusOn?'on':'off'),()=>{indoorFocusToggle();settings()}],['Camera cutaway · '+(wideCountyCutaway?'Wide':'Balanced'),toggleCountyCutaway],['Graphics · '+(quality==1?'full':'reduced'),()=>{selectManualGraphics();settings()}],['Adaptive graphics · '+(adaptiveGraphics?'on':'off'),()=>{toggleAdaptiveGraphics();settings()}],['Graphics · Visual comfort',visualComfortMenu],[fxaaLabel(),()=>{toggleFXAA();settings()}],['Readable text · '+(readableUI?'on':'off'),()=>{toggleReadableUI();settings()}],[mapUiLanguage==='es'?'Idioma de Map Room · Español':'Map Room language · English',toggleMapLocale],['Survival HUD · '+(compactHudActive()?'Compact':'Standard'),toggleCompactHUD],['Survival HUD · Action costs '+(showStaminaCosts?'On':'Off'),toggleStaminaCosts],['Touch controls · '+(lowProfileActive()?'Low profile':'Standard'),toggleLowProfile],['Touch controls · Layout and response',touchPreferencesMenu],['Device checks',deviceChecks],['Quick field guide',quickFieldGuide],['Back',()=>g?pack():menu()]]
 show('settings','<small>Blackwater County · Preferences</small><h2>Controls &amp; settings</h2><p class="settings-lead">Choose a category. Your current section stays selected when you return from a setting.</p>',rows,'',settingsLayout)
}
window.addEventListener('pagehide',()=>{if(g&&!g.free&&!g.dead)save()});
function scene(title,body,ids,buttons){
 const lines=ids.map(i=>cast[i])
 const names=lines.map(l=>l[0])
 talk('Last Stop  /  '+[...new Set(names)].join(' & '),title,body,buttons,lines)
}
function setStage(stage,event){
 g.stage=stage;g.events.push(event);g.grace=5;play()
}
function beginNight(){
 scene('The last service','June turns the radio down. A diesel engine coughs beyond the eastern trees. Stay until dusk to follow it. Your shelter will be ready when you leave.',[13,14],[
 ['Stay until dusk · Start chapter two',()=>{
 resetMotion();g.foes=null;g.night=true;g.since=g.t;g.hp=3;g.e=[12,-2];g.quiet=true
 g.broadcast??=g.events.some(s=>s.includes('broadcast the message'))
 setStage(5,'At dusk you heard the missing school bus beyond the trees.')
 }],['Keep exploring this morning',play]])
}
function eastAction(i){
 if(i===7){
  if(g.photo)return notice('The empty envelope is addressed to June.')
  g.photo=true;g.events.push('The old mailbox contained a photograph of the county bridge.');save()
  return scene('Return to sender','Inside a damp envelope, the county bridge lies broken in the river. On the back someone has drawn a radio dial with a mark at 91.7.',[27],[['Keep the photograph',play]])
 }
 if(i===4&&g.stage===5)return scene('A blue collar','A dog is wedged under the seat. Her tag says PENNY. A brass key hangs beside it. Across the road, something is listening.',[g.open?15:28],[
 ['Wait quietly for Penny',()=>{g.dog=[18,4.5];g.trust++;setStage(6,'You let Penny approach in her own time. She brought you the bus key.')}],
 ['Take the spare under the bench · Make noise',()=>{pulse();g.noise=8;disperse(16,1);setStage(6,'The bench scraped the pavement. Penny stayed behind.')}]
 ])
 if(i===4&&g.stage>5&&!g.dog)return talk('Route 9 · Rain shelter','Still waiting','Penny lifts her head. The traffic has gone quiet.',[['Bring her along',()=>{g.dog=[18,4.5];g.events.push('You returned for Penny.');play()}],['Leave her here',play]])
 if(i===5&&g.stage===6)return scene('The driver’s seat',g.open?'Ellis left a red tab on the recorder. You recognise his handwriting.':'The passenger list is blank except for a paw print. Three stations still have power.',[18],[
 ['Tune the receiver',()=>tune(0)],['Step away',play]])
 if(i===6&&g.stage===7)return panelChoice()
 if(i===6&&g.stage===8)return conclude()
 if(i===0&&g.stage===9)return returnHome()
 if(i===0&&g.stage===10)return talk('Four Corners · After hours','Under the awning','June keeps a chair by the door. A few hours of quiet are yours.',[['Rest and recover',()=>{g.hp=3;disperse(20,4);g.grace=6;play()}],['Go back outside',play]])
 if(i>=4){
 notice(i===4?'An old bus timetable. The last departure is circled.':i===5?'The door is locked. Check the stop after dusk.':'The last circuit connects to the bus radio.')
 return
 }
}
function tune(n){
 const f=['88.3','91.7','99.1','104.5'][n]
 const hint=g.photo?'Your photo is marked 91.7.':g.open?'Ellis marked the second preset in red.':g.dog?'Penny pricks her ears at the second station.':'Listen for a familiar voice.'
 const words=['A weather report repeats the same four seconds.','A man whistles. Then a dog barks, close to the microphone.','A woman is arguing with someone you can’t hear.','Static. In the gaps, a school bell.']
 uiClip('radio-static');note([143,298,390,188][n],.26)
 show('radio','<small>County dispatch · Bus 09</small><h2>'+f+' FM</h2><div class="dial"><i style="left:'+(10+n*26)+'%"></i></div><p>'+words[n]+'</p><p>'+hint+'</p>',[
 ['Listen',()=>{if(n===1)return scene('The missing minute','A blue light appears on the roadside panel. Dispatch is waiting for a reply.',[g.broadcast?16:17],[['Follow the cable to the panel',()=>setStage(7,'You found Dad’s voice on 91.7 FM.')]])
 if(n===2)return scene('Crossed lines','The caller reads out a date. It matches the one on the diner recording.',[24],[['Return to the dial',()=>{g.crossed=true;save();tune(n)}]])
 notice('No reply.');tune((n+1)%4)}],
 ['◀  Previous station',()=>tune((n+3)%4)],['Next station  ▶',()=>tune((n+1)%4)],['Get out',play]])
}
function panelChoice(){
 const bonus=g.tape&&g.parts>0
 scene('One good circuit','The floodlights and recorder share a fuse. '+(bonus?'The clinic clue revealed a bypass. Your spare fuse fits.':g.tape?'There’s a second socket. Check the garage for a spare fuse.':'The other socket has no label.'),[19,20],[
 ['Light the road for the woman',()=>decide('road')],
 ['Keep Dad on the line',()=>decide('line')],
 ...(bonus?[['Use the spare fuse · Power both',()=>decide('both')]]:[]),['Check the town first',play]])
}
function decide(result){
 g.result=result
 if(result==='both')g.parts--
 g.stage=8
 g.events.push(result==='both'?'The archived recording and a spare fuse let you save both circuits.':result==='line'?'You kept the line open. The road went dark.':'You lit the road. The recording stopped.')
 save();conclude()
}
function conclude(){
 const rescue=g.result!=='line',message=g.result!=='road'
 scene('What came through',rescue?'Footsteps crackle through the dispatch radio.':'The last window of the pump house goes dark. No one answers Nora.',[...(rescue?[21]:[]),...(message?[22]:[])],[['Return to June',()=>setStage(9,'You brought the dispatch report back towards the diner.')]])
}
function returnHome(){
 const help=g.result!=='line'
 const clips=[...(g.result!=='road'?[23]:[]),...(g.camp==='Clinic'&&help?[26]:[]),...(g.dog?[25]:[])]
 const body=(help?g.camp==='Clinic'?'June clears a bed. A woman with a split lip curls up in a borrowed coat.':'Nora takes the woman to the fire station. Two mugs of tea wait for you in the diner.':'June moves the radio away from the window. Neither of you says the woman’s name.')+(g.crossed?' The second tape is still running. It has started recording this conversation.':' A bus ticket slips from the radio. It is stamped with tomorrow’s date.')
 scene(g.result==='both'?'The extra seat':help?'A light on the road':'The kitchen mouse',body,clips,[['End chapter two · Stay in town',()=>{g.trust+=help?1:-1;setStage(10,'June remembers the night you chose '+(help?'the road.':'the voice.'))}],['Review the connections',review]])
}
const countyDogStop=[18,4.98]
let countyDogGuide=null,countyDogMoved=false,countyDogAngle=.25,countyDogVisual=null
function countyDogPosition(){
 if(!isCountySandbox())return null
 return g.free.penny?.joined?(Array.isArray(g.dog)?g.dog:null):countyDogStop
}
function countyDogNear(){
 const p=countyDogPosition()
 return !!(p&&!g.free.cellarSession&&dist(g.p,p)<1.95&&sight(g.p,p))
}
function countyDogStatus(){
 const d=g.free.penny,p=countyDogPosition()
 const needs=countyDogNeeds(),concern=needs.thirst>=80?' · Thirsty':needs.hunger>=80?' · Hungry':''
 return !d?.joined?'At the bus stop':(d.follow?'Following':'Waiting')+(p?' · '+Math.round(dist(g.p,p))+' m':'')+concern
}
// A return mark is a fixed remembered waiting place, not a live tracker.
function countyDogWaitingPoint(){
 const p=countyDogPosition(),d=g.free?.penny
 return d?.joined&&!d.follow&&Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)?p:null
}
function validPennyBearing(w=g.free?.supplyBearing){
 const p=countyDogWaitingPoint()
 return w?.kind==='penny'&&p&&Array.isArray(w.p)&&w.p.length===2&&w.p.every(Number.isFinite)&&dist(p,w.p)<.001
}
function clearPennyBearing(){if(g.free?.supplyBearing?.kind==='penny'){clearSupplyBearing();path=[]}}
function restorePennyBearing(){
 const mark=g.free?.supplyBearing
 if(mark?.kind!=='penny')return
 if(!validPennyBearing(mark)||countyDogNear()){clearPennyBearing();return}
 if(!g.free.cellarSession&&dist(g.p,mark.p)<40)path=countyLocalPath(mark.p)
}
function markPennyWaiting(){
 const p=countyDogWaitingPoint()
 if(!p||g.free.cellarSession||countyDogNear())return countyPennyMenu()
 g.pin=null;delete g.free.bearing;clearCountyBearing();clearLocalWalk()
 g.free.supplyBearing={id:'penny:waiting',kind:'penny',p:p.slice()}
 play();notice(path.length?'Penny’s waiting place marked · Follow the dotted walk':'Penny’s waiting place marked · Compass')
}
// Preserve contextual building/search/ground-bundle actions while making
// the bonded companion one-tap reachable in ordinary open walking space.
function countyDogFieldReady(){
 if(!isCountySandbox()||!countyDogNear())return false
 if(!g.free.penny?.joined)return true
 const i=nearby()
 return i===4||i<0&&!pileNear()&&dist(g.p,[0,0])<=38
}
function countyDogAccess(b=g.free){return isCountySandbox()&&g.free===b&&countyDogNear()&&shelterQuiet()}
const countyDogFeedGap=360,countyDogOfferMinutes=5
function countyDogOfferReady(kind,b=g.free){
 const d=b.penny||{},last=d[kind==='food'?'lastFood':'lastWater']
 const needs=countyDogNeeds(b),wanted=d.joined?needs[kind==='food'?'hunger':'thirst']>=10:!Number.isFinite(last)||b.minutes-last>=countyDogFeedGap
 return ['food','water'].includes(kind)&&countyDogAccess(b)&&g[kind]>0&&wanted&&canAffordRest(countyDogOfferMinutes)
}
// Fictional optional companionship. A real quiet, physically nearby dog
// and finite world time are required; it is not health or wound treatment.
const pennyPauseMinutes=10,pennyPauseRecovery=4,pennyPauseCooldown=180
function pennyPauseReason(b=g.free){
 if(!isCountySandbox()||g.free!==b||!b.penny?.joined)return 'Unavailable'
 if(!countyDogNear())return 'Approach Penny'
 if(!shelterQuiet())return 'Clear nearby danger'
 const needs=countyDogNeeds(b)
 if(Math.max(needs.hunger,needs.thirst)>=75)return 'Offer supplies first'
 if(fieldTension(b)<1)return 'Already calm'
 if(Number.isFinite(b.penny.pauseNext)&&b.minutes<b.penny.pauseNext)return 'Penny needs space'
 if(!canAffordRest(pennyPauseMinutes))return 'Eat or drink first'
 return ''
}
function pennyPauseQuote(){
 const owner=g,b=g.free,d=b.penny,start=b.minutes,before=fieldTension(b)
 const reason=()=>g!==owner||g.free!==b||b.penny!==d||b.minutes!==start?'Time changed · Try again':pennyPauseReason(b)
 const unavailable=reason(),after=Math.max(0,tensionAfter(before,pennyPauseMinutes,false,weatherSheltered(),false)-pennyPauseRecovery)
 show('gear','<small>Blackwater · Penny</small><h2>A moment of calm</h2><p>Spend ten quiet minutes next to Penny. Field tension '+Math.round(before)+'% → '+Math.round(after)+'% if uninterrupted. Supplies are not consumed automatically, and no wounds are treated.</p><p>'+timePreview(pennyPauseMinutes,false,false,1,false,1,.45,pennyPauseRecovery)+'</p>',[
 ['Back to Penny',countyPennyMenu],[unavailable||'Sit with Penny · 10 min',unavailable?null:()=>{
  if(reason())return pennyPauseQuote()
  advanceField(pennyPauseMinutes)
  if(g!==owner||b.penny!==d||!countyDogNear()||!shelterQuiet()){save();return countyPennyMenu()}
  b.tension=strainLevel(fieldTension(b)-pennyPauseRecovery);d.pauseNext=b.minutes+pennyPauseCooldown
  fieldLog('Spent a quiet moment with Penny.');save()
  show('gear','<small>Blackwater · Penny</small><h2>A quieter moment</h2><p>Field tension '+Math.round(before)+'% → '+Math.round(b.tension)+'% · '+pennyPauseMinutes+' min passed.</p>',[['Back to Penny',countyPennyMenu],['Resume',play]])
 }]])
}
function countyPennyMenu(){
 if(!isCountySandbox())return play()
 const b=g.free,d=b.penny||{},owner=g,near=countyDogAccess(b),joined=!!d.joined
 const rows=[['Leave',play]]
 for(const kind of ['food','water']){
  const key=kind==='food'?'lastFood':'lastWater',offered=Number.isFinite(d[key])
  const need=kind==='food'?'hunger':'thirst',notNeeded=joined&&countyDogNeeds(b)[need]<10
  rows.push([(kind==='food'?'Offer one tinned meal':'Offer one clean bottle')+' · 5 min'+(notNeeded?' · Not needed':!joined&&offered&&b.minutes-d[key]<countyDogFeedGap?' · Already offered':''),countyDogOfferReady(kind,b)?()=>{
   if(g!==owner||!countyDogOfferReady(kind,b))return countyPennyMenu()
   g[kind]--;advanceField(countyDogOfferMinutes)
   const bond=b.penny??={};bond[key]=b.minutes
   if(bond.joined){const n=countyDogNeeds(b);n[need]=Math.max(0,n[need]-(kind==='food'?60:75));bond.needs=n}
   fieldLog('Penny accepted '+(kind==='food'?'a meal':'a bottle')+' beside you.');save();countyPennyMenu()
  }:null])
 }
 if(!joined)rows.push(['Invite Penny to follow',near&&Number.isFinite(d.lastFood)&&Number.isFinite(d.lastWater)?()=>{
  if(g!==owner||!countyDogAccess(b)||b.penny?.joined||!Number.isFinite(b.penny?.lastFood)||!Number.isFinite(b.penny?.lastWater))return countyPennyMenu()
  b.penny.joined=true;b.penny.follow=true;b.penny.needs={hunger:0,thirst:0};g.dog=countyDogStop.slice();countyDogGuide=null
  fieldLog('Penny chose to follow you from the bus stop.');save();play()
 }:null])
 else rows.push([d.follow?'Ask Penny to wait here':'Ask Penny to follow',near?()=>{
  if(g!==owner||!countyDogAccess(b)||b.penny!==d)return countyPennyMenu()
  d.follow=!d.follow;if(d.follow)clearPennyBearing();countyDogGuide=null;countyDogMoved=false;fieldLog(d.follow?'Penny followed you again.':'Penny waited at your chosen spot.');save();play()
 }:null])
 if(joined&&!d.follow){
  if(validPennyBearing())rows.push(['Clear Penny’s waiting-place mark',()=>{if(g===owner){clearPennyBearing();save()}countyPennyMenu()}])
  else rows.push(['Mark Penny’s waiting place',countyDogWaitingPoint()&&!g.free.cellarSession&&!countyDogNear()?()=>{if(g===owner)markPennyWaiting()}:null])
 }
 if(joined&&fieldTension(b)>=1){const reason=pennyPauseReason(b);rows.push(['Sit with Penny · '+(reason||'10 min'),reason?null:pennyPauseQuote])}
 if(nearby()===4)rows.push(['Search bus stop',()=>{play();if(nearby()===4)startSearch(4)}])
 const needs=countyDogNeeds(b),care=joined?'<div class="base-summary"><div><small>Hunger</small><strong>'+Math.round(needs.hunger)+'%</strong></div><div><small>Thirst</small><strong>'+Math.round(needs.thirst)+'%</strong></div></div><p>High needs slow her following pace. Nothing is consumed automatically. This is fictional companion care, not animal health advice.</p>':''
 show('gear','<small>Blackwater · Blue collar</small><h2>Penny</h2><p>'+countyDogStatus()+'</p><p>'+(joined?'Penny moves beside you or waits where you leave her. A waiting-place mark remembers the last spot, not a live tracker. She does not attack infected or supply resources.':'A dog waits beside the road. Her blue collar reads PENNY. Give her time and space; food and water are optional actual supplies.')+'</p>'+care+'<p>Meal offered · '+(Number.isFinite(d.lastFood)?'Yes':'Not yet')+'<br>Water offered · '+(Number.isFinite(d.lastWater)?'Yes':'Not yet')+(near?'':'<br>Approach Penny in a quiet area to interact.')+'</p>',rows)
}
// Cosmetic motion follows physical travel; it never moves or feeds the dog.
function countyPennyVisual(){
 const waiting=!!(g.free?.penny?.joined&&!g.free.penny.follow)
 if(countyDogVisual?.owner!==g)countyDogVisual={owner:g,angle:countyDogAngle,phase:0,gait:0,sit:waiting?1:0}
 return countyDogVisual
}
function updateCountyPennyVisual(dt,distance=0){
 const q=countyPennyVisual(),waiting=!!(g.free?.penny?.joined&&!g.free.penny.follow)
 const blend=(a,b,rate)=>a+(b-a)*Math.min(1,dt*rate)
 q.sit=blend(q.sit,waiting?1:0,3.8)
 q.gait=blend(q.gait,distance>.002?1:0,9)
 q.phase=(q.phase+distance*8.2)%(Math.PI*2)
 if(distance>.002){const turn=Math.atan2(Math.sin(countyDogAngle-q.angle),Math.cos(countyDogAngle-q.angle));q.angle+=Math.max(-dt*9,Math.min(dt*9,turn))}
 return q
}
function advanceCountyDog(dt){
 countyDogMoved=false
 if(!g.free.penny?.joined||!g.free.penny.follow||g.free.cellarSession||!g.dog)return
 const a=g.dog,b=g.p,d=dist(a,b)
 if(d>32){g.free.penny.follow=false;countyDogGuide=null;fieldLog('Penny waited where you left her.');notice('Penny is waiting behind you');save();return}
 if(d<1.45){countyDogGuide=null;return}
 let target=b
 if(!sight(a,b)){
  if(!countyDogGuide||countyDogGuide.owner!==g||g.t-countyDogGuide.at>.8||g.t-countyDogGuide.at>.25&&(dist(countyDogGuide.goal,b)>1.6||dist(a,countyDogGuide.target)<.3))countyDogGuide={owner:g,at:g.t,goal:b.slice(),target:detour(a,b)}
  target=countyDogGuide.target
 }else countyDogGuide=null
 const n=dist(a,target)
 if(n<.08)return
 const old=a.slice(),pace=Math.min(n,dt*countyDogPace())
 step(a,(target[0]-a[0])*pace/n,(target[1]-a[1])*pace/n)
 countyDogMoved=dist(a,old)>.002
 if(countyDogMoved)countyDogAngle=Math.atan2(old[0]-a[0],old[1]-a[1])
}
// Long-distance travel is an explicit abstract transition. Only a dog
// actually beside the survivor and invited to follow travels with them.
function countyDogTravelReady(){return !!(isCountySandbox()&&!g.free.cellarSession&&g.dog&&g.free.penny?.joined&&g.free.penny.follow&&dist(g.dog,g.p)<4.5&&sight(g.p,g.dog))}
function countyDogJourneyStatus(){
 if(!isCountySandbox()||!g.free.penny?.joined)return 'none'
 if(!g.free.penny.follow)return 'waiting'
 if(countyDogTravelReady())return 'together'
 return 'separated'
}
function countyDogJourneyLine(status=countyDogJourneyStatus()){
 return status==='together'?'Penny is following beside you and will join the trip.':status==='waiting'?'Penny is waiting at her saved location. This trip leaves her there.':status==='separated'?'Penny is not close with a clear physical approach. Departing leaves her at her last location.':''
}
function countyDogJourneySeparated(status){return status==='waiting'||status==='separated'}

function countyDogArrive(x,z,comes){
 if(!g.dog)return
 if(!comes){if(g.free.penny?.joined&&g.free.penny.follow){g.free.penny.follow=false;fieldLog('Penny remained at her last location.')}countyDogGuide=null;return}
 let placed=false;for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[0,0]])if(clear(x+dx,z+dz)){g.dog=[x+dx,z+dz];placed=true;break}
 if(!placed&&g.free.penny?.joined)g.free.penny.follow=false;countyDogGuide=null
}
function advanceDog(dt){
 if(isCountySandbox()){
  const before=countyDogPosition()?.slice();advanceCountyDog(dt)
  if(before)updateCountyPennyVisual(dt,dist(before,countyDogPosition()||before))
  return
 }
 if(!g.dog)return
 let a=g.dog,b=g.p,d=dist(a,b)
 if(d>1.45)step(a,(b[0]-a[0])*dt*4.9/d,(b[1]-a[1])*dt*4.9/d)
 if(d>5.5){for(let [x,z] of [[1,0],[-1,0],[0,1],[0,-1]])if(clear(b[0]+x,b[1]+z)){g.dog=[b[0]+x,b[1]+z];break}}
}

const goals=['Meet June at the diner','Find a fuse at the garage','Restore power at the relay','Take the call at the diner','Explore the crossroads']
goals.push('Find Penny at the bus stop','Check the bus radio','Reach the road panel','Listen to dispatch','Get home to June','Explore after dark')
function objective(){if(g.free)return [bodyDrag?'Dragging body':'',g.hp<3?'Wounded':'',openBleeding()?'Bleeding':'',g.hunger>=70?'Hungry':'',g.thirst>=70?'Thirsty':'',conditionName(),heavy()?'Heavy pack':'',fever()?'Fever':''].filter(Boolean).join(' · ');if(g.blindside)return 'Slip both rushes';if(g.infiltrate)return g.ready?'Throw a stone · Slip inside':'Reach the clinic unseen';if(g.escape)return g.ready?'Move to start · Reach the diner':'Reach the diner door';if(g.drill)return 'Practice · '+g.foes.filter(f=>f.hp).length+' left';return g.stage===4?(g.camp?'Return to June for Last Stop':'Set up shelter at the diner'):goals[g.stage]}
function goal(){if(g.free)return -1;return [0,2,3,0,0,4,5,6,6,0,-1][g.stage]}
function nearby(){
 const i=sites.findIndex(([x,z])=>Math.abs(g.p[0]-x)<2.7&&Math.abs(g.p[1]-z)<3.32)
 if(i>=0)return i
 return points.findIndex((p,j)=>j>3&&dist(p,g.p)<2.26)
}
function verb(){if(g.free)return fieldVerb();if(g.escape)return 'Call out';if(g.drill)return 'Restart';if(!atBox()&&canTalk())return "Talk";if(dist(g.p,[0,0])>38&&!atBox())return 'County';if(atBox())return 'Search crate';let i=nearby();if(i<0)return 'Guide'
 if(i===goal())return ['Talk to June','Take fuse','Power up','Answer',g.camp?'Last Stop':'Shelter','Penny','Receiver','Panel','Listen','June'][g.stage]
 if(i>=4)return ['Bus stop','Bus','Panel','Mail'][i-4]
 return ['Diner','First aid','Search','Radio'][i]}
let lastHUD=''
const combatKeys=[['strike',11],['dodge',18],['shove',24]]
let showStaminaCosts=false
try{showStaminaCosts=localStorage.getItem('absent-stamina-costs')==='on'}catch{}
function toggleStaminaCosts(){showStaminaCosts=!showStaminaCosts;try{localStorage.setItem('absent-stamina-costs',showStaminaCosts?'on':'off')}catch{}settings()}
const combatNames={strike:'Strike',dodge:'Dodge',shove:'Shove'}
function staminaActionState(key,cap=needLimits().cap){
 const cost=key==='strike'?strikeCost():key==='dodge'?18:24,missing=Math.max(0,cost-(g.stam||0))
 return {cost,cap,missing,ready:missing<=0,name:combatNames[key]||'Action'}
}
function staminaDenied(key){
 if(!isCountySandbox())return notice('Catch your breath')
 const q=staminaActionState(key)
 return notice(q.name+' · Need '+Math.ceil(q.missing)+' more stamina')
}
function staminaReviewText(){
 const cap=needLimits().cap,rate=staminaRecoveryRate(),seconds=Math.max(0,cap-g.stam)/Math.max(.01,rate)
 return 'Current maximum '+cap+' · Recovery '+(Math.round(rate*10)/10)+' stamina/sec · About '+Math.ceil(seconds+(seconds>0?Math.max(0,g.cool||0):0))+'s to refill if resting without interruption. Needs, injury, weather and exertion can change this.'
}

function hudUrgentStatus(){
 if(!isCountySandbox())return null
 const b=g.free
 if(openBleeding(b)>0)return {name:'Bleeding · First aid',care:true}
 if(wounds().some((_,i)=>{const left=wrapLeft(b,i);return left>0&&left<=10}))return {name:'Wrap expiring · First aid',care:true}
 if(fever())return {name:'Fever · First aid',care:true}
 if(strainLevel(b.bloodLoss)>=50)return {name:'Blood-loss strain · Condition',care:false}
 if(g.thirst>=85||g.hunger>=90)return {name:'Needs critical · Condition',care:false}
 if(strainLevel(b.coldStrain)>=50)return {name:'Cold strain · Condition',care:false}
 if(b.fatigue>=85)return {name:'Exhausted · Condition',care:false}
 return null
}
function urgentHUDAction(){
 const warning=hudUrgentStatus();if(!warning)return pack()
 if(panelOwner!==g){panelOwner=g;for(const key of Object.keys(panelTabs))delete panelTabs[key]}
 packScrollSession();resetPackFilter();packScrollByTab.clear();panelTabs['pack-shell']=2
 if(warning.care)return firstAid()
 return fieldPack()
}
function hud(){
 // Keep touch targets mounted while the clock, objective or stamina changes.
 if(!lastHUD)ui.innerHTML=`
  <div class="hud${g.free&&compactHudActive()?' compact-hud':''}"><small id="watch"></small><br><span id="task" role="status"></span><div id="condition"></div><div class="breath" role="meter" aria-label="Stamina" aria-valuemin="0" aria-valuemax="100"><i id="stamina"></i><b id="staminaLimit" hidden aria-hidden="true"></b></div>${isCountySandbox()&&compactHudActive()?'<div class="need-readout"><div><span>Hunger <b id="hudHungerText"></b></span><div class="need-meter" role="meter" aria-label="Hunger" aria-valuemin="0" aria-valuemax="100"><i id="hudHunger"></i></div></div><div><span>Thirst <b id="hudThirstText"></b></span><div class="need-meter" role="meter" aria-label="Thirst" aria-valuemin="0" aria-valuemax="100"><i id="hudThirst"></i></div></div></div>':''}${isCountySandbox()?'<button type="button" id="urgentCondition" class="urgent-condition" data-i="11" hidden aria-live="polite"></button><div id="searchReadout" class="search-readout" hidden><span>Searching <b id="searchPct">0%</b></span><div class="search-meter" role="progressbar" aria-label="Search progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="searchFill"></i></div></div>':''}</div>
  <div class="pause"><button data-i="0">Pack</button><br><button data-i="4">Map</button>${g.free?'<button data-i="9" id="swapView">View</button>':''}${flashlightPackId()?'<button data-i="10" id="quickLamp">Lamp</button>':''}</div>
  <div class="bar${lowProfileActive()&&g.free?' low-profile':''}">
   <button id="toss" data-i="8" hidden>Throw stone</button>
   <button data-i="1" id="stance"></button><button data-i="2" id="pace"></button>
   <button data-i="6" id="dodge">Dodge</button><button data-i="5" id="strike">Strike</button>
   <button data-i="7" id="shove">Shove</button><button class="primary" id="fieldInteract" data-i="3"><span id="verb"></span><span class="shortcut"> [E]</span></button>
  </div><div id="toast" class="notice" role="status" aria-live="polite" hidden></div>`
 const compact=!!g.free&&compactHudActive()
 const watch=g.free?(compact?'D':'Day ')+dayNumber()+' · '+time():'Day 0 · '+time()+(g.blindside?' · Blindside':g.infiltrate?' · Hush':g.escape?' · Breakaway':g.night?' · Last Stop':g.stage==4?' · Aftermath':'')
 const hearts='♥'.repeat(g.hp)+'♡'.repeat(3-g.hp)
 const status=compact?hearts+(g.quiet?' · Sneaking':running()?' · Sprint':''):g.name+'   '+hearts+' · '+(g.quiet?'Sneaking':running()?'Sprint':'Walk')
 const warning=g.free?[g.free.fatigue>=85?'Exhausted':'',clothingWetness()>=60?'Soaked':''].filter(Boolean).join(' · '):''
 const task=[objective(),warning].filter(Boolean).join(' · '),action=verb(),toast=until>clock?msg:''
 const label=[watch,status,task,action,toast,g.run,g.quiet].join('|')
 if(label!==lastHUD){
  $('watch').textContent=watch;const taskNode=$('task');if(taskNode.textContent!==task)taskNode.textContent=task;taskNode.hidden=!!g.free&&!task;$('condition').textContent=status
  $('stance').textContent=g.quiet?'Stand':'Sneak';$('pace').textContent=g.run?'Walk':'Sprint'
  $('stance').setAttribute?.('data-active',g.quiet?'true':'false');$('pace').setAttribute?.('data-active',g.run?'true':'false')
  $('verb').textContent=action;$('fieldInteract').hidden=isCountySandbox()&&action==='Pack';$('toast').hidden=!toast;$('toast').textContent=toast
  lastHUD=label
 }
 if(toastTween&&toast)toastTween.update(clock*1000)
 $('toast').style.opacity=toast?String(toastVisual.opacity):'1'
 const energy=$('stamina')
 energy.style.transform='scaleX('+Math.max(0,g.stam/100)+')'
 energy.style.background=g.stam<22?'#ed7353':'#85d2b0'
 const meter=energy.parentNode,energyValue=String(Math.round(g.stam));if(meter?.getAttribute&&meter.getAttribute('aria-valuenow')!==energyValue)meter.setAttribute('aria-valuenow',energyValue)
 const cap=isCountySandbox()?needLimits().cap:100,limit=$('staminaLimit')
 if(limit){limit.hidden=cap>=100;limit.style.left=cap+'%';limit.title='Maximum stamina '+cap+'%'}
 if(meter?.setAttribute&&meter.getAttribute?.('aria-label')!==(cap<100?'Stamina · maximum '+cap+'%':'Stamina'))meter.setAttribute('aria-label',cap<100?'Stamina · maximum '+cap+'%':'Stamina')
 const urgent=$('urgentCondition'),alertStatus=hudUrgentStatus()
 if(urgent){urgent.hidden=!alertStatus;if(alertStatus&&urgent.textContent!==alertStatus.name)urgent.textContent=alertStatus.name}
 const searching=$('searchReadout')
 if(searching){
  const value=searchProgressValue();searching.hidden=value===null
  if(value!==null){const label=$('searchPct'),fill=$('searchFill'),meter=fill.parentNode
   if(label.textContent!==value+'%'){label.textContent=value+'%';fill.style.transform='scaleX('+value/100+')';meter?.setAttribute?.('aria-valuenow',String(value))}
  }
 }
 if(isCountySandbox()&&compact){
  // Needs are displayed as deprivation percentages, exactly like the pack.
  // Only write labels/ARIA when their rounded value changes.
  for(const [id,value] of [['hudHunger',g.hunger],['hudThirst',g.thirst]]){
   const bar=$(id),label=$(id+'Text'),v=Math.round(Math.max(0,Math.min(100,value||0)))
   if(label.textContent!==v+'%'){label.textContent=v+'%';bar.style.transform='scaleX('+(v/100)+')';bar.style.background=v>=85?'#ed7353':id==='hudHunger'?'#cfad70':'#73b8ca'
    const meter=bar.parentNode;if(meter?.setAttribute)meter.setAttribute('aria-valuenow',String(v))
   }
  }
 }
 const quickLamp=$('quickLamp'),lampId=flashlightPackId()
 if(quickLamp&&lampId){const q=flashlightCharge(g.free.kit.items[lampId]),on=!!activeFlashlight(),caption=q<=0?'Lamp empty':on?'Lamp '+Math.ceil(q)+'m':'Lamp off';if(quickLamp.textContent!==caption)quickLamp.textContent=caption;quickLamp.disabled=q<=0;quickLamp.setAttribute?.('data-active',on?'true':'false')}
 const stoneButton=$('toss')
 if(stoneButton.hidden!==!g.quiet)stoneButton.hidden=!g.quiet
 if(g.quiet){
  const readyIn=Math.max(0,Math.ceil((g.stoneReady||0)-g.t))
  const caption=readyIn?'Stone · '+readyIn+'s':'Throw stone'
  if(stoneButton.textContent!==caption)stoneButton.textContent=caption
  stoneButton.disabled=!!readyIn
 }
 for(const [key,cost] of combatKeys){
  const button=$(key),q=staminaActionState(key,cap),label=q.name+(isCountySandbox()&&showStaminaCosts?' · '+q.cost:'')
  if(button.textContent!==label)button.textContent=label
  const state=q.ready?'':'spent'
  if(button.className!==state)button.className=state
  if(isCountySandbox()){const desc=q.cost+' stamina'+(q.ready?' available':' · '+Math.ceil(q.missing)+' more needed');if(button.getAttribute?.('aria-description')!==desc)button.setAttribute?.('aria-description',desc);if(button.title!==desc)button.title=desc}
 }
}
function time(){let n=g.free?Math.floor(g.free.minutes):g.night?1112+Math.floor((g.t-g.since)/6):432+Math.floor(g.t/6)+(g.rest?120:0);return clockLabel(n)}
function clockLabel(minutes){let n=Math.floor(minutes);return String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function play(){packUseFeedback=null;closeMobileTools();closeMapUI();closeNotebookUI();followDistance=0;prepare();if(g.free?.overhead&&!manualView)third=false
 walking=false;g.speed=0;dropCameraTouches();silence();release();pad.hidden=false;mode='play';ui.className='';lastHUD='';path=[];keys={};actions=[pack,sneak,sprint,interact,map,fight,dodge,shove,toss,touchView,quickLampToggle,urgentHUDAction];restoreLocalWalk();restorePennyBearing();save();if(blocked)notice('Local saves unavailable in this browser');hud()}
function sneak(){if(bodyDrag)return notice('Release the body first');g.run=false;g.quiet=!g.quiet}
// Resolve against the same obstructions as movement. A throw cannot pass
// through a wall, and a blocked throw spends no cooldown.
function throwPoint(){
 const a=aimInput()??(third?yaw:facing)
 const x=-Math.sin(a),z=-Math.cos(a)
 let r=0
 for(let i=1;i<=50;i++){
  const d=i*.2
  if(!clear(g.p[0]+x*d,g.p[1]+z*d))break
  r=d
 }
 return r>=2?{a,p:[g.p[0]+x*r,g.p[1]+z*r],duration:.28+r*.046}:null
}
function toss(){
 if(!g.quiet)return notice('Sneak to throw a stone')
 if(g.stoneReady>g.t||g.cool||g.evade)return
 const aim=throwPoint()
 if(!aim)return notice('No room to throw')
 g.ready=false;facing=aim.a;g.guardUntil=0
 g.stone={from:g.p.slice(),p:aim.p,start:g.t+.16,flight:aim.duration}
 g.stoneReady=g.t+5;g.tosses=(g.tosses||0)+1
}
function flyStone(){
 const s=g.stone
 if(!s)return
 const elapsed=g.t-s.start-s.flight
 if(elapsed>=0&&!s.landed){
  s.landed=true;fx('stone',s)
  for(const f of g.foes){
   if(!f.hp||f.wait||f.wind||f.charge)continue
   const d=dist(f.p,s.p)
   if(d>15||d>10&&!sight(f.p,s.p))continue
   f.sound=s.p.slice()
  }
 }
 if(elapsed>.85)g.stone=null
}
function call(){pulse();g.noise=4;note(540,.8);notice('Your voice carries across the street.')}
function chart(plot=null){
 const modern=isCountySandbox(),w=720,h=420,X=x=>Math.round((x+16)*15.65),Z=z=>Math.round((z+15)*14)
 let rows=points.map(([x,z,n],i)=>{
  let u=X(x),v=Z(z),highlight=goal()===i||plot?.target.id==='point-'+i,ink=highlight?'#ffc888':'#c2d3c7'
  if(i===7&&!modern)v-=24
  return '<g fill="'+ink+'">'+(i<4?'<rect x="'+(u-46)+'" y="'+(v-42)+'" width="92" height="84" fill="#3d504b" stroke="'+ink+'" rx="3"/><path stroke="#f6bb77" stroke-width="4" d="M'+(u-10)+' '+(v+42)+'h20"/>':'<circle cx="'+u+'" cy="'+v+'" r="6"/>')+'<text font-weight="bold" x="'+u+'" y="'+(v+(i<4?7:i===7&&!modern?-13:modern?29:27))+'">'+n+'</text></g>'
 }).join('')
 if(g.free)for(const h of firHomes)rows+='<rect x="-157" y="'+(Z(h.z)-48)+'" width="126" height="96" rx="4" fill="#42605a" stroke="'+(plot?.target.id==='house-'+h.id?'#ffc888':'#d1b482')+'"/><text x="-94" y="'+(Z(h.z)+6)+'" fill="#f1d5a3">'+h.name+'</text>'
 const x=X(g.p[0]),z=Z(g.p[1]),angle=-(third?yaw:Math.PI/4)*180/Math.PI
 const line=plot?.points.length>1?[g.p,...plot.points].map(([a,b])=>X(a)+','+Z(b)).join(' '):''
 const trail=line?'<g aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round"><polyline points="'+line+'" stroke="#0b1717" stroke-width="11"/><polyline data-town-route points="'+line+'" stroke="#ffce8d" stroke-width="5" stroke-dasharray="10 8"/></g>':''
 const end=plot?.points.at(-1),destination=end&&(!plot.penny||plot.partial)?'<circle data-town-destination cx="'+X(end[0])+'" cy="'+Z(end[1])+'" r="11" fill="#192920" stroke="#ffce8d" stroke-width="5"'+(plot.partial?' stroke-dasharray="4 5"':'')+'/>':''
 const remembered=plot?.penny&&!plot.outside?'<g data-penny-waiting-mark aria-hidden="true" transform="translate('+X(plot.target.p[0])+' '+Z(plot.target.p[1])+')"><circle r="14" fill="#192920" stroke="#ffce8d" stroke-width="4"/><path d="M0 -7L7 0L0 7L-7 0Z" fill="#ffce8d"/></g>':''
 return '<svg role="img" aria-label="Town map with player heading'+(plot?' and planned walking guide to '+safe(plot.target.label):'')+'" viewBox="'+(g.free?'-185 0 905 420':'0 0 720 420')+'" style="display:block;width:100%;margin-bottom:12px;font:'+(modern?'23':'18')+'px monospace;text-anchor:middle;background:#182a29"><defs><pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#293d39"/></pattern></defs><rect width="100%" height="100%" fill="url(#grid)"/><path d="M-185 210H720M250 0V420" stroke="#4d5d57" stroke-width="70"/><path d="M0 210H720M250 0V420" stroke="#c8bb90" fill="none" stroke-dasharray="12 10"/>'+rows+trail+destination+remembered+'<circle r="15" fill="#103233" stroke="#8addde" cx="'+x+'" cy="'+z+'"/><path fill="#93fbf8" transform="translate('+x+' '+z+') rotate('+angle+')" d="M0 -13L9 9L0 5L-9 9Z"/></svg>'
}
function map(){if(g.free?.cellarSession)return cellarMenu();if(g.drill)return pack();if(dist(g.p,[0,0])>38)return county();
 const plot=localWalkPlot()||pennyWaitingMapPlot()
 const pennyCaption=plot?.penny?'<div class="town-route-card"><strong>Penny’s remembered waiting place</strong><span>'+(plot.points.length?Math.ceil(plot.metres)+' m along the marked walk':plot.outside?'Outside local map · Compass only':'Local path unavailable · Compass only')+' · '+Math.round(plot.direct)+' m direct</span><small>Fixed remembered location · No live tracking or safety guarantee.</small></div>':''
 const caption=pennyCaption||(plot?'<div class="town-route-card"><strong>Walking route · '+safe(plot.target.label)+'</strong><span>'+Math.ceil(plot.metres)+' m '+(plot.partial?'to reachable approach · Access may be blocked':'along the marked walk')+' · '+Math.round(plot.direct)+' m direct</span><small>Walking guide · No safety guarantee.</small></div>':'')
 const intro='<small>Four Corners · Select a walking route</small><h2>County Road 9</h2>'+caption+chart(plot)
 const rows=[['County · 25 km²',county],...(plot?.penny?[['Clear Penny mark',()=>{clearPennyBearing();save();map()}]]:[]),...(isCountySandbox()&&g.free.localWalk?[['Clear walking route',()=>{clearLocalWalk();save();map()}]]:[]),...(isCountySandbox()?[['Supply ledger',()=>openSupplyLedger(map)],['Shelter register',()=>shelterRegisterMenu(map)]]:[]),...(g.free?firHomes.map(h=>[h.name+(claimed(h)?' · Home':'')+' · '+Math.round(dist(g.p,[-20,h.z+4.5*h.dir]))+' m',()=>{
  g.pin=null;delete g.free.bearing;clearCountyBearing();clearSupplyBearing();selectLocalWalk('house-'+h.id,-20,h.z+4.5*h.dir,h.name)
 }]):[]),...points.map(([x,z,n],i)=>[(i===goal()?'◆ ':'')+n+' · '+Math.round(dist(g.p,[x,z]))+' m',()=>{g.pin=null;if(g.free)delete g.free.bearing;clearCountyBearing();clearSupplyBearing();selectLocalWalk('point-'+i,x,z+(i<4?1:0),n)}])]
 if(isCountySandbox()){
  // Keep the map and the exit stable; only the destinations scroll.
  show('map','<div class="town-map-intro">'+intro+'</div>',rows,'<div class="town-map-dock"><button data-i="'+rows.length+'">Return</button></div>');actions.push(play)
 }else show('map',intro,[...rows,['Return',play]])
}

function pack(){if(g.free){packScrollSession();if(mode==='play'||packFilterOwner!==g){panelTabs['pack-shell']=0;resetPackFilter();packScrollByTab.clear()}return fieldPack()}if(g.drill)return show('pack','<h2>Street drills</h2>',[['Resume',play],['Restart',()=>training(g.drill)],['Controls & settings',settings],['Title',menu]]);show('pack','<small>'+g.name+' · '+(g.hard?'Survival':'Story')+'</small><h2>'+objective()+'</h2><p>Health '+g.hp+'/3 · Dressings '+g.kits+' · Fuses '+g.parts+'<br>Diner power '+(g.camp||(g.power?'on':'off'))+' · '+(g.legacy?'Carrying the previous shift’s pack':'June is '+(g.trust>0?'close to you':g.trust<0?'guarded':'uncertain'))+'</p>',[['Resume',play],['Use dressing',g.hp<3&&g.kits?()=>{g.hp++;g.kits--;play()}:null],['Review choices',review],['Controls & settings',settings],['Provisions & call',supplies],['County map',county],['Save and exit',()=>{save();menu()}]])}
function review(){talk('Discovered consequences','What carried over',g.events.join('<br><br>')||'No connections discovered yet.',[['Back to pack',pack]])}
function interact(){if(g.free)return fieldAction();if(g.escape)return call();if(g.drill)return training(g.drill);if(atBox())return searchBox();if(canTalk())return trade();if(dist(g.p,[0,0])>38)return county();g.pin=null;let i=nearby()
if(i===0&&g.stage===4&&g.camp)return beginNight()
if(i>=4||i===0&&g.stage>=9)return eastAction(i)
if(i===0&&g.night)return notice('June is listening to dispatch. Check your map.')
if(i<0){let target=points[goal()]||sites.slice().sort((a,b)=>dist(a,g.p)-dist(b,g.p))[0];route(target[0],target[1]+(sites.includes(target)?1:0));return notice(target[2]+' · Follow the dots')}
if(i==0&&g.stage==0)return talk('June · Red Pine Diner','A voice at the back door','A man is knocking, holding a folded bus timetable. “My wife works dispatch. I can get a message through.” June points to the blood on his cuff. “He won’t tell me whose that is.” The lights fail.',[['Let him in and give him a seat',()=>choice(true)],['Keep the door shut. Stay with June.',()=>choice(false)]])
if(i==0&&g.stage==3&&!g.rest)return talk('Diner · Power restored','One message waiting','The machine blinks beside the heater. You can listen now or wait two hours in the warmth. Rest restores one heart and the stranger outside moves to the garage.',[['Listen now',ending],['Rest together for two hours',()=>{g.rest=true;g.hp=Math.min(3,g.hp+1);disperse(-5,6);g.events.push('You stayed by the heater until the street cleared.');save();ending()}],['Leave the diner',play]])
if(i==0&&g.stage==3)return ending()
if(i==0&&g.stage==4&&!g.camp)return talk('Aftermath · Your first shelter','What should this place become?','June has one working circuit and a cupboard of supplies. How should she use them?',[["Open a first-aid station · Gain two dressings",()=>camp('Clinic')],['Keep a quiet refuge · Recover fully',()=>camp('Refuge')],['Decide later',play]])
if(i==0){if(g.rest)return notice('You’ve already rested here.');if(!g.power)return notice('No heat. Restore the relay first.');if(g.foes.some(f=>f.hp&&dist(g.p,f.p)<5))return notice('Too close to danger to rest.');return talk('Shelter · Diner','Wait out the downpour?','Skip two hours by the heater and recover one heart. The stranger in the street will move on to the garage. The recorded call stays on the machine.',[['Rest two hours',()=>{g.rest=true;g.hp=Math.min(3,g.hp+1);disperse(-5,6);g.events.push('The heater bought you two hours of rest.');play()}],['Stay awake',play]])}
if(i===3&&g.power&&g.loot[1]&&!g.tape){g.tape=true;g.events.push('The clinic slip led to a second recording at the relay.');save();return talk('Relay archive · Channel two','The other June','There’s a channel number on the back of the intake slip. You turn the dial. June’s voice comes through, clear and close. “If I’m still at the diner, who signed him in?”',[['Keep listening to the rain',play]])}
if(i===2&&g.night&&!g.extraFuse&&g.tape&&!g.parts&&!g.result){g.extraFuse=true;g.parts++;save();return notice('Found a spare fuse in the bus repair kit.')}
if(i===3){if(g.stage===2&&g.parts){g.parts--;g.power=true;g.stage=3;g.events.push('The relay brought the diner’s heater and answering machine back to life.');note(220,2);play();notice('Power restored · A message is waiting.');return}return notice(g.power?'The relay hums.':'The diner holds the relay key.')}
if(g.loot[i])return notice('Already searched.');g.loot[i]=true;if(i===1){g.kits+=2;g.events.push('You found a clinic intake slip dated tomorrow.');save();return talk('Clinic · Two dressings recovered','A carbon copy','On the bottom sheet of the intake pad you find an impression. “Bell, Edward. Driver. Brought in by June.” The date is tomorrow. Edward was the name of June’s father.',[['Keep the slip',play]])}else{g.parts++;if(g.stage===1)g.stage=2;notice('Spare fuse recovered')}note(465);save()}
function camp(type){g.camp=type;if(type==='Clinic')g.kits+=2;else g.hp=3;g.events.push('June turned the diner into a '+type.toLowerCase()+'.');play();notice('Shelter established · '+type)}
function choice(open){g.open=open;g.trust=open?-1:1;g.stage=g.parts?2:1;g.events.push(open?'You offered the stranger shelter. June keeps her distance.':'You stayed with June. She handed you the relay key herself.');save();note(196,2);note(293,2);talk('⋈  A choice will echo',open?'“I’m Ellis.”':'The knocking stops.',(open?'He writes a number on a napkin. June steps away.':'June squeezes your hand. Through the glass, the man disappears into the rain.')+' Outside, a figure drags itself towards a car alarm. June gives you the relay key. '+(g.parts?'Your spare fuse should fit.':'Find a fuse at the garage first.'),[['Step back into the rain',play]])}
function ending(){let text=g.open?'Ellis has reached dispatch. His wife plays a recorded call from the missing bus. In the background, June’s father is singing the wrong words to the same old song.':'June has spent the morning tracing the number on the machine. The call came from the bus depot. The message is in the voice of June’s father. “Keep the porch light on.”'
talk('07:11 · Recorded message',g.open?'The wrong words':'The porch light',text+(g.legacy?' Robin recognises the voice from the clinic.':'')+' The recording is dated tomorrow.'+(g.tape?' June reads the slip twice. “That’s my handwriting.”':''),[['Share the recording over the radio',()=>finish(true)],['Keep it in the family',()=>finish(false)]])}
function finish(b){g.broadcast=b;g.stage=4;g.events.push(g.open?'Ellis made contact with dispatch because you let him inside.':'June traced the call while you were away because you stood by her.',b?'You broadcast the message. Other families heard it too.':'The recording stayed inside the diner.');save();note(146,3);note(220,3);talk('Chapter one complete · '+(g.legacy?'Legacy':'Day zero'),b?'An open frequency':'Just us',b?'One by one, voices crackle through the speaker. Six people recognise the voice. Each gives a different name.':'You pull the plug. For a while there’s only rain. Then the disconnected phone rings.',[['Continue exploring',play],['Review the consequences',review],['Return to title',menu]])}
function hurt(attacker){
 const interrupted=!!scouting&&isCountySandbox();releaseBodyDrag(false);scouting=null
 if(attacker&&isCountySandbox())raiseFieldTension(14)
 if(attacker&&g.free&&kitHit()){if(interrupted)notice('Search interrupted · Your gear took the hit');return}
 g.run=false;g.hp--;g.grace=g.foes.filter(f=>f.hp&&dist(f.p,g.p)<2.75).length>1?.84:1.45;g.noise=0;g.wound=.42;note(57,.47,.11)
 if(g.hp){if(g.free)recordWound(attacker);if(interrupted)notice(attacker?'Search interrupted · Hit. Get clear first.':'Search interrupted · Injured');save();return}
 if(g.drill)return score(false)
 g.grace=4;resetMotion();g.stam=100
if(!g.hard){g.hp=3;g.p=[-8,-6];spawn();g.e=[4,0];save();return talk('Story mode','Try again','Resume at the diner with your choices intact.',[['Retry',play]])}
if(!g.legacy){if(isCountySandbox()){rememberPatrol();clearLocalWalk();delete g.free.skills;delete g.free.searchedPractice;g.free.career='none';delete g.free.bleedOpen;delete g.free.bleedWrapUntil;delete g.free.bloodLoss;delete g.free.coldStrain;delete g.free.tension;if(g.free.penny?.joined)g.free.penny.follow=false;if(g.free.kit){delete g.free.kit.risk;delete g.free.kit.ease}}if(g.free){delete g.free.cellarSession;g.free.injuries=[];g.free.fatigue=0;delete g.free.wetness;delete g.free.grime;delete g.free.needStrain;delete g.free.nutrition;g.hunger=0;g.thirst=0}let old=g.name;g.legacy=true;g.name='Robin';g.coat=1;g.complexion=0;g.headwear=0;g.hp=3;g.p=[8,-6];if(isCountySandbox())persistentSpawn();else spawn();g.e=[0,1];g.events.push(old+' died. Robin recovered the pack.');save();return talk('Survival · Succession','Robin takes over',old+' didn’t make it. Robin, the clinic volunteer, recovers the pack. The diner is still standing.',[['Continue as Robin',play]])}
g.dead=true;save();talk('Survival · Final loss','The line goes quiet',g.free?'You survived into day '+dayNumber()+'. The diner falls silent.':'There is nobody left to carry the message.',[['Return to title',menu]])}
// Dense immutable streamed cells use a spatial index. Small cells retain
// the cheaper original linear check. Strict-edge semantics do not change.
function tileBlocked(tile,x,z){
 if(tile.blocks.length<20)return tile.blocks.some(([a,b,r,s])=>Math.abs(a-x)<r&&Math.abs(b-z)<s)
 if(!tile.blockIndex)tile.blockIndex=ABSENTLib.makeBlockIndex(tile.blocks)
 return ABSENTLib.indexedBlocked(tile.blockIndex,x,z)
}
function clear(x,z){if(g?.free?.cellarSession?.annex)return ABSENTAnnexUtil.clear(annexOrigin,x,z)
if(g?.free?.cellarSession&&(Math.abs(x+2432)>3.55||Math.abs(z-2432)>3.55))return false
if(x< -17&&x> -27&&firSolid(x,z))return false
if(Math.max(Math.abs(x),Math.abs(z))>2500)return false
if(g?.free?.garageShutter?.installed&&g.free.garageShutter.closed&&Math.abs(x-garageShutterPoint[0])<1.19&&Math.abs(z-garageShutterPoint[1])<.28)return false
if(isCountySandbox()&&redPineDoorState()?.closed&&Math.abs(x+8)<1.12&&Math.abs(z+5.07)<.28)return false
 let tile=cells.get(Math.round(x/64)+','+Math.round(z/64))
 if(tile&&tileBlocked(tile,x,z))return false
if((x>20.98&&x<24.04&&z> -11.96&&z< -2.9)||(x>15.73&&x<20.3&&z>5.26&&z<6.99)||(Math.abs(x-26)<1&&Math.abs(z-5.87)<.75))return false
const sedan=vehiclePosition();if(Math.abs(x-sedan[0])<1.17&&Math.abs(z-sedan[1])<2.2||Math.abs(x-1.65)<1.17&&Math.abs(z-12)<2.2)return false
for(let [a,b] of sites){let dx=Math.abs(x-a),dz=z-b;if(dx<3.35&&dz>-3.35&&dz<3.35&&(dx>2.42||dx>1.26&&dz>-.36&&dz<2.46||dz<-1.35||dz>2.46&&dx>.94))return false}return true}
function step(p,x,z){if(clear(p[0]+x,p[1]))p[0]+=x;if(clear(p[0],p[1]+z))p[1]+=z}
// Resolve steps, rushes and knockback against the same standing bodies.
// Only the inward component is blocked. Overlapping old saves can move apart.
function movePlayer(dx,dz){moveBody(null,dx,dz)}
function moveBody(actor,dx,dz){
 const p=actor?actor.p:g.p,steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.09))
 for(let i=0;i<steps;i++){
  const ox=p[0],oz=p[1]
  let x=dx/steps,z=dz/steps
  for(let k=actor?-1:0;k<g.foes.length;k++){
   const other=g.foes[k]
   if(other&&(other===actor||!other.hp))continue
   const q=other?other.p:g.p,a=ox-q[0],b=oz-q[1],r=(actor&&other) ? .68 : .76
   if(a*a+b*b>(r+.1)**2)continue
   const d=Math.hypot(a,b)
   if(d<.0001)continue
   const inward=(a*x+b*z)/d+Math.max(0,d-r)
   if(inward<0){x-=a*inward/d;z-=b*inward/d}
  }
  step(p,x,z)
  // A wall slide or a second contact must not undo the first constraint.
  for(let k=actor?-1:0;k<g.foes.length;k++){
   const other=g.foes[k]
   if(other&&(other===actor||!other.hp))continue
   const q=other?other.p:g.p,r=(actor&&other) ? .68 : .76
   const gap=(p[0]-q[0])**2+(p[1]-q[1])**2
   if(gap<r*r-.000001&&gap<(ox-q[0])**2+(oz-q[1])**2-.000001){
    p[0]=ox;p[1]=oz;break
   }
  }
 }
}
// Test the corridor between the combatants, including bodies in front.
function reachClear(f){
 const x=f.p[0]-g.p[0],z=f.p[1]-g.p[1],length2=x*x+z*z
 for(const h of g.foes){
  if(h===f||!h.hp)continue
  const a=h.p[0]-g.p[0],b=h.p[1]-g.p[1],along=a*x+b*z
  if(along>0&&along<length2&&(a*z-b*x)**2<.105*length2)return false
 }
 return sight(g.p,f.p)
}
// Keep the same half-metre grid. Reuse a predecessor array and a queue
// instead of building string keys and nested arrays for every step.
let townGrid
function townRoute(x,z,preview=false){
 const size=209,N=size*size
 townGrid??={from:new Uint16Array(N),queue:new Uint16Array(N)}
 const {from,queue}=townGrid
 from.fill(0)
 const start=(104+Math.round(g.p[1]*2))*size+104+Math.round(g.p[0]*2)
 let best=start,score=Infinity,count=1
 queue[0]=start;from[start]=start
 function visit(k,u,v,parent){
  if(from[k]||Math.abs(u)>=52||Math.abs(v)>=52)return
  if(clear(u,v)){from[k]=parent;queue[count++]=k}
  else from[k]=65535
 }
 for(let i=0;i<count;i++){
  const a=queue[i],u=(a%size-104)*.5,v=(Math.floor(a/size)-104)*.5
  const d=(u-x)**2+(v-z)**2
  if(d<score){score=d;best=a;if(score<.09)break}
  visit(a+1,u+.5,v,a);visit(a+size,u,v+.5,a)
  visit(a-1,u-.5,v,a);visit(a-size,u,v-.5,a)
 }
 const result=[]
 for(let k=best;;k=from[k]){
  result.push([(k%size-104)*.5,(Math.floor(k/size)-104)*.5])
  if(k===start)break
 }
 result.reverse();if(!preview)path=result;return result
}
// An explicit county town-map walking destination survives ordinary menus
// and reloads. It is only a guide; no movement ever happens automatically.
function localWalkTarget(id=g?.free?.localWalk){
 if(!isCountySandbox()||typeof id!=='string')return null
 const m=id.match(/^(house|point)-(\d+)$/);if(!m)return null
 const n=Number(m[2])
 if(m[1]==='house'&&firHomes[n]){const h=firHomes[n];return {id,p:[-20,h.z+4.5*h.dir],label:h.name}}
 if(m[1]==='point'&&points[n]){const [x,z,label]=points[n];return {id,p:[x,z+(n<4?1:0)],label}}
 return null
}
// A map preview builds the same collision-aware walk, but does not alter
// the active path, movement, guide cache, clock, or save.
function localWalkPlot(){
 const target=localWalkTarget()
 if(!target||g.free.cellarSession||g.pin!=null||g.free.bearing!=null||g.free.roomBearing!=null||g.free.supplyBearing)return null
 const destination=normalizedTownTarget(...target.p),points=townRoute(...destination,true),end=points.at(-1)
 let metres=dist(g.p,points[0]||g.p)
 for(let i=1;i<points.length;i++)metres+=dist(points[i-1],points[i])
 return {target,points,metres,direct:dist(g.p,destination),partial:!end||dist(end,destination)>.8}
}
// Read-only map preview of an explicitly marked fixed spot. Do not
// disclose an animal position before the survivor has chosen that mark.
function pennyWaitingMapPlot(){
 if(!isCountySandbox()||g.free.cellarSession||!validPennyBearing())return null
 const p=g.free.supplyBearing.p.slice(),target={id:'penny:waiting',label:'Penny’s waiting place',p}
 const direct=dist(g.p,p),outside=p[0]<-27.8||p[0]>29.95||p[1]<-15||p[1]>15
 const points=outside?[]:countyLocalPath(p)
 const end=points.at(-1)
 let metres=dist(g.p,points[0]||g.p)
 for(let i=1;i<points.length;i++)metres+=dist(points[i-1],points[i])
 return {target,points,metres,direct,partial:!end||dist(end,p)>.8,penny:true,outside}
}
function normalizedTownTarget(x,z){
 for(const site of sites)if(dist(site,[x,z])<3.6){x=site[0];z=site[1]+1}
 return [x,z]
}
// This guide cache is transient, never part of a saved survivor or route.
// A missed dot should not point backwards forever; rebuild only after
// meaningful movement, at most once per elapsed second of play.
let localWalkGuide=null
function clearLocalWalk(){
 if(isCountySandbox()){delete g.free.localWalk;path=[];localWalkGuide=null}
}
function rebuildLocalWalk(target){
 route(...target.p)
 const destination=normalizedTownTarget(...target.p),end=path.at(-1)
 localWalkGuide={owner:g,id:target.id,at:g.t,position:g.p.slice(),end:end?.slice()||g.p.slice(),
  partial:!end||dist(end,destination)>.8}
}
// Reaching a collision-limited guide is not reaching the destination.
// Report the real reachable end once, retain the chosen target, and let
// opening access or meaningful deviation rebuild the guide normally.
function localWalkPartialNotice(guide){
 if(!guide?.partial||path.length||dist(g.p,guide.end)>.72)return false
 if(!guide.approachNoted){guide.approachNoted=true;notice('Route stops here · Access may be blocked')}
 return true
}
function updateLocalWalk(){
 const target=localWalkTarget()
 if(!target)return
 if(Math.max(Math.abs(g.p[0]),Math.abs(g.p[1]))>=51.5){clearLocalWalk();save();return}
 if(localWalkArrival())return
 const guide=localWalkGuide
 if(!guide||guide.owner!==g||guide.id!==target.id){rebuildLocalWalk(target);return}
 // Consume missed dots when a real player crosses back onto the nearby route.
 // Keep the check bounded: a loop further along isn't a valid shortcut.
 let nearest=Infinity,passed=-1
 for(let i=0;i<Math.min(path.length,12);i++){
  const d=dist(g.p,path[i]);nearest=Math.min(nearest,d)
  if(d<.65)passed=i
 }
 if(passed>=0){path.splice(0,passed+1);localWalkPartialNotice(guide);return}
 if(localWalkPartialNotice(guide))return
 if(g.t-guide.at<1||dist(g.p,guide.position)<1.25)return
 if(path.length?nearest>1.25:dist(g.p,guide.end)>1.25)rebuildLocalWalk(target)
}
function restoreLocalWalk(){
 if(!isCountySandbox()||!g.free.localWalk)return
 const target=localWalkTarget()
 if(!target||g.free.cellarSession||Math.max(Math.abs(g.p[0]),Math.abs(g.p[1]))>=51.5||g.pin!=null||g.free.bearing!=null||g.free.roomBearing!=null||g.free.supplyBearing){clearLocalWalk();return}
 if(dist(g.p,normalizedTownTarget(...target.p))<.8){clearLocalWalk();return}
 rebuildLocalWalk(target)
}
function selectLocalWalk(id,x,z,label){
 if(isCountySandbox()){const target=localWalkTarget(id);if(!target)return map();g.pin=null;delete g.free.bearing;clearCountyBearing();clearSupplyBearing();g.free.localWalk=id;play();notice(target.label+(localWalkGuide?.partial?' · Nearest reachable approach':' · Follow the dotted line'));return}
 play();route(x,z);notice(label+' · Follow the dotted line')
}
function localWalkArrival(){
 const target=localWalkTarget()
 if(target&&dist(g.p,normalizedTownTarget(...target.p))<.8){clearLocalWalk();notice('Arrived · '+target.label);save();return true}return false
}
function route(x,z){if(dist(g.p,[x,z])>48&&!g.free){g.pin=0;return} [x,z]=normalizedTownTarget(x,z)
if(Math.max(Math.abs(g.p[0]),Math.abs(g.p[1]))<51.5)return townRoute(x,z)
let point=p=>p.map(n=>Math.round(n*2)/2),id=p=>p.join(),q=[point(g.p)],from=new Map([[id(q[0]),null]]),best=q[0]
for(let i=0;i<q.length;i++){let a=q[i];if(dist(a,[x,z])<dist(best,[x,z]))best=a;if(dist(best,[x,z])<.3)break
for(let [u,w] of [[.5,0],[0,.5],[-.5,0],[0,-.5]]){let b=[a[0]+u,a[1]+w];if(Math.abs(b[0])<52&&Math.abs(b[1])<52&&!from.has(id(b))&&clear(...b)){from.set(id(b),a);q.push(b)}}}
path=[];while(best){path.unshift(best);best=from.get(id(best))}}
function readDirection(){let p=g.p,x=+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),z=+(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0),dx=z+x,dz=z-x
let speed=1
if(!x&&!z){dx=stick.y+stick.x;dz=stick.y-stick.x;speed=Math.min(1,Math.hypot(stick.x,stick.y))}

let angle=third?yaw:Math.PI/4,rx=(dx-dz)*.5,rz=(dx+dz)*.5
dx=rx*Math.cos(angle)+rz*Math.sin(angle);dz=-rx*Math.sin(angle)+rz*Math.cos(angle)
return {dx,dz,speed}}
function update(dt){
 if(g.ready){
  if(!readDirection().speed&&!g.cool&&!g.noise){
   if(third)yaw+=dt*2.25*((keys.r?1:0)-(keys.q?1:0))
   hud();return
  }
  g.ready=false
 }
 advanceDog(dt);g.t+=dt;g.grace-=dt;g.noise-=dt;if(third)yaw+=dt*2.25*((keys.r?1:0)-(keys.q?1:0));let p=g.p,{dx,dz,speed}=readDirection()
// Keep a loaded attack in view while stepping off its line. The camera and
// stick remain independent. Explicit attack directions always take priority.
const turnFree=g.swing<.12&&!g.brace&&(!g.stone||g.t>g.stone.start)
let guard=null
if(turnFree&&!running()&&!g.quiet){
 if(g.guardUntil>g.t)guard=g.foes.find(f=>f.id===g.focusId&&f.hp&&dist(f.p,p)<3.25&&sight(p,f.p))
 if(!guard&&!g.evade){
  let nearest=1.87
  for(const f of g.foes){
   if(!f.hp||!(f.wind||f.charge))continue
   const d=dist(f.p,p)
   if(d<nearest&&reachClear(f)){guard=f;nearest=d}
  }
 }
}
if(guard)facing=Math.atan2(p[0]-guard.p[0],p[1]-guard.p[1])
if(speed&&Math.hypot(dx,dz)>.001){
 g.moveAngle=Math.atan2(-dx,-dz)
 if(running()||g.quiet)g.guardUntil=0
 if(turnFree&&!guard&&!g.evade)facing=g.moveAngle
}
while(path.length&&dist(p,path[0])<.65)path.shift()
let len=Math.hypot(dx,dz),old=p.slice()
 g.speed+=(speed*pace()-g.speed)*(1-Math.exp(-dt*24))
 if(len&&!g.evade&&!g.impact&&!g.palms){
  const mobility=g.brace>.12?.48:g.swing>.13?.38:1
  movePlayer(dx*dt*g.speed*mobility/len,dz*dt*g.speed*mobility/len)
 }else g.speed=0
 stepBodyDrag(old,p)
 let moved=dist(p,old);walking=moved>.00001;if(walking&&isCountySandbox()&&g.free.localWalk)updateLocalWalk()
 if(walking)g.travelAngle=Math.atan2(old[0]-p[0],old[1]-p[1])
 const strideBefore=g.stride||0
 g.jog=(g.jog||0)+((running()&&walking?clamp01((moved/dt-3)/3):0)-(g.jog||0))*(1-Math.exp(-dt*16))
 g.stride=strideBefore+moved*(4.49-1.7*g.jog)
 if(Math.floor(g.stride/Math.PI)!==Math.floor(strideBefore/Math.PI)){fx('step');if(walking&&countyDebrisAt(g.p))fx('rustle')}
 g.guard=(g.guard||0)+((g.swing||g.cool||g.foes.some(f=>f.hp&&f.alert&&dist(f.p,g.p)<3.25)?1:0)-(g.guard||0))*Math.min(1,dt*12)
 g.blend=(g.blend||0)+((walking?Math.min(1,moved/(dt*1.55)):0)-(g.blend||0))*Math.min(1,dt*17)
 g.low=(g.low||0)+((g.quiet?1:0)-(g.low||0))*Math.min(1,dt*13)
live(dt);if(mode!=="play")return
 if(scouting){checkSearch();if(mode!=="play")return}
 // Integrate turns with the same short substeps as collisions, even on slow frames.
 const rate=g.swing||g.brace?39:guard||g.evade?21:16
 gaitAngle+=angleGap(facing,gaitAngle)*(1-Math.exp(-dt*rate))
 if(clock>autosave){save();autosave=clock+3}hud()}
// Half-resolution planar reflection. Bind a separate blank texture during the mirror pass.
const glass=gl.createTexture(),blank=gl.createTexture(),target=gl.createFramebuffer(),zbuf=gl.createRenderbuffer()
function texture(t,w,h){
 gl.bindTexture(gl.TEXTURE_2D,t)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
}
// Optional mobile FXAA: off by default, full graphics only, bounded
// framebuffer allocation (RGBA + depth, maximum 1.2 million pixels).
// Native antialiasing and the old reflection path stay available.
let fxaaRequested=false,fxaaPass=null,fxaaUnavailable=false,fxaaActive=false,fxaaFrames=0
try{fxaaRequested=localStorage.getItem('absent-fxaa')==='on'}catch{}
const fxaaPixelLimit=1200000
function fxaaLabel(){
 if(!fxaaRequested)return 'FXAA edges · Off'
 if(quality!==1)return 'FXAA edges · On (paused reduced)'
 if(W.width*W.height>fxaaPixelLimit)return 'FXAA edges · On (paused large canvas)'
 return fxaaUnavailable?'FXAA edges · On (native fallback)':'FXAA edges · On'
}
function toggleFXAA(){
 fxaaRequested=!fxaaRequested;fxaaUnavailable=false
 try{localStorage.setItem('absent-fxaa',fxaaRequested?'on':'off')}catch{}
 if(!fxaaRequested){releaseFXAATarget();fxaaActive=false}
 paintAfter=0
}
function releaseFXAATarget(){
 const f=fxaaPass
 if(!f)return
 if(f.target)gl.deleteFramebuffer(f.target)
 if(f.depth)gl.deleteRenderbuffer(f.depth)
 if(f.color)gl.deleteTexture(f.color)
 f.target=f.depth=f.color=null;f.w=f.h=0
}
function makeFXAAProgram(){
 let p=null,vs=null,fs=null,quad=null
 try{
  function compile(type,source){
   const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){const message=gl.getShaderInfoLog(shader);gl.deleteShader(shader);throw Error(message)}
   return shader
  }
  vs=compile(gl.VERTEX_SHADER,ABSENTRenderPolish.vertex)
  fs=compile(gl.FRAGMENT_SHADER,ABSENTRenderPolish.fragment)
  p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  const pos=gl.getAttribLocation(p,'aaPosition'),resolution=gl.getUniformLocation(p,'aaResolution'),sampler=gl.getUniformLocation(p,'aaColor')
  if(pos<0||resolution===null||sampler===null)throw Error('FXAA locations missing')
  quad=ABSENTTWGL.createBufferFromTypedArray(gl,new Float32Array([-1,-1,3,-1,-1,3]),gl.ARRAY_BUFFER,gl.STATIC_DRAW)
  return {program:p,quad,pos,resolution,sampler,target:null,depth:null,color:null,w:0,h:0}
 }catch(e){if(quad)gl.deleteBuffer(quad);if(p)gl.deleteProgram(p);throw e}
 finally{if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs)}
}
function ensureFXAA(){
 // Never allocate while reduced, unrequested or beyond explicit mobile limit.
 if(!fxaaRequested||quality!==1||!W.width||!W.height||W.width*W.height>fxaaPixelLimit){
  if(fxaaPass?.target)releaseFXAATarget()
  return null
 }
 if(fxaaUnavailable)return null
 try{
  const max=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE))
  if(W.width>max||W.height>max)throw Error('FXAA target exceeds device limit')
  const f=fxaaPass||(fxaaPass=makeFXAAProgram())
  if(!f.target||f.w!==W.width||f.h!==W.height){
   releaseFXAATarget();f.w=W.width;f.h=W.height
   f.target=gl.createFramebuffer();f.depth=gl.createRenderbuffer();f.color=gl.createTexture()
   if(!f.target||!f.depth||!f.color)throw Error('FXAA target unavailable')
   // Existing texture allocator: clamp-to-edge and linear, no mipmaps.
   gl.activeTexture(gl.TEXTURE0);texture(f.color,f.w,f.h)
   gl.bindFramebuffer(gl.FRAMEBUFFER,f.target)
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,f.color,0)
   gl.bindRenderbuffer(gl.RENDERBUFFER,f.depth)
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,f.w,f.h)
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,f.depth)
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('FXAA framebuffer incomplete')
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  }
  return f
 }catch(e){
  fxaaUnavailable=true;gl.bindFramebuffer(gl.FRAMEBUFFER,null);releaseFXAATarget();gl.useProgram(prog)
  console.warn('FXAA falling back to native antialiasing',e.message)
  return null
 }
}
function finishFXAA(f){
 // Original 3D scene has already rendered to the complete offscreen target;
 // the transparent 2D effects canvas and UI stay crisp, untouched by FXAA.
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W.width,W.height)
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(f.program)
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,f.color)
 gl.uniform1i(f.sampler,0);gl.uniform2f(f.resolution,f.w,f.h)
 gl.bindBuffer(gl.ARRAY_BUFFER,f.quad);gl.enableVertexAttribArray(f.pos)
 gl.vertexAttribPointer(f.pos,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3)
 gl.disableVertexAttribArray(f.pos);gl.useProgram(prog);gl.enable(gl.DEPTH_TEST)
 fxaaFrames++
}
let rw=0,rh=0,reflectOK=false
function allocate(){
 rw=Math.max(1,Math.floor(W.width*.42));rh=Math.max(1,Math.floor(W.height*.42))
 texture(blank,1,1);texture(glass,rw,rh)
 gl.bindFramebuffer(gl.FRAMEBUFFER,target)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,glass,0)
 gl.bindRenderbuffer(gl.RENDERBUFFER,zbuf)
 gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,rw,rh)
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,zbuf)
 reflectOK=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
}
function resize(){paintAfter=0;cw=innerWidth;ch=innerHeight;ratio=Math.min(1.7,devicePixelRatio)*quality;for(let el of [W,F]){el.width=cw*ratio;el.height=ch*ratio}allocate();if(fxaaPass?.target)releaseFXAATarget();fxaaUnavailable=false;gl.viewport(0,0,W.width,W.height);c.setTransform(ratio,0,0,ratio,0,0)}
window.onresize=resize;resize()
let shoulder=1
try{let n=localStorage.getItem('absent-shoulder');if(n!==null&&[-1,0,1].includes(+n))shoulder=+n}catch{}
function swapSide(){
 shoulder=shoulder===1?-1:shoulder===-1?0:1
 try{localStorage.setItem('absent-shoulder',shoulder)}catch{}
 notice(shoulder===1?'Right shoulder':shoulder===-1?'Left shoulder':'Centred')
}
let third=true,yaw=Math.PI,pitch=.35,facing=Math.PI,look=null,offset=0,eyeY=0,co=0,si=0
try{third=localStorage.getItem('absent-view')!=='iso'}catch{}
function toggleView(){third=!third;dropCameraTouches();manualView=third?'third':'iso';try{localStorage.setItem('absent-view',third?'third':'iso')}catch{};notice(third?'Third person · Drag to look':'Isometric')}
F.onpointerdown=e=>{
 if(mode!=='play'||e.button!==0)return
 if(!third){
  if(fingers.size>=2)return
  F.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(fingers.size===2)pinch=fingerGap()
  return
 }
 if(look)return
 F.setPointerCapture(e.pointerId);look={id:e.pointerId,x:e.clientX,y:e.clientY}
}
F.onpointermove=e=>{
 if(!third){
  if(!fingers.has(e.pointerId))return
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(fingers.size===2){
   const distance=fingerGap()
   if(pinch>12&&distance>12)changeIsoScale(isoScale*distance/pinch)
   pinch=distance
  }
  return
 }
 if(!look||e.pointerId!==look.id)return
 yaw-=(e.clientX-look.x)*.007;pitch=Math.max(.08,Math.min(.91,pitch+(e.clientY-look.y)*.005))
 look.x=e.clientX;look.y=e.clientY
}
F.onpointerup=F.onlostpointercapture=F.onpointercancel=e=>{
 if(fingers.delete(e.pointerId)){if(pinch)saveIsoScale();pinch=0}
 if(look?.id===e.pointerId)look=null
}
function project(x,z,h=0){
 let a=(x-cx)*co-(z-cz)*si,b=(x-cx)*si+(z-cz)*co
 let d=offset?offset-b*ca-(h-eyeY)*sa:1
 if(d<.17)return [-9999,-9999,0]
 return [cw/2+a*scale/d,ch/2+(b*sa-(h-eyeY)*ca)*scale/d,scale/d]
}
onkeydown=e=>{let k=e.key.toLowerCase();if(mode!='play'){if(k=='escape'&&mode=='pack')play();return}if(k===' ')e.preventDefault();if(e.repeat)return;keys[k]=1;if(k==='f')fight();if(k==='g')shove();if(k==='t')toss();if(k==='l')quickLampToggle();if(k==='x')dodge();if(k==='+'||k==='=')zoom(.6);if(k==='-')zoom(-.6);if(k==='z')swapSide();if(k==='v')toggleView();if(k=='e')interact();if(k=='c')sneak();if(k==' ')call();if(k=='escape')pack();if(k=='m')map()}
onkeyup=e=>delete keys[e.key.toLowerCase()];onblur=interruptPlay
// Tapered sections around an animated skeleton. Local forward is negative z.
function limb(a,b,r,s,k,n=8){
 let dx=b[0]-a[0],dz=b[1]-a[1],dy=b[2]-a[2],len=Math.hypot(dx,dz,dy)||1
 dx/=len;dz/=len;dy/=len
 let t=Math.hypot(dz,dy)||1,ax=0,az=dy/t,ay=-dz/t
 if(!dy&&!dz){az=1;ay=0}
 let bx=ay*dz-az*dy,bz=az*dx,by=-ay*dx
 function vertex(p,w,i){
  let x=Math.cos(i*2*Math.PI/n)*w,y=Math.sin(i*2*Math.PI/n)*w
  return [p[0]+x*ax+y*bx,p[1]+x*az+y*bz,p[2]+x*ay+y*by]
 }
 for(let i=0;i<n;i++){
 let A=vertex(a,r,i),B=vertex(a,r,i+1),C=vertex(b,s,i+1),D=vertex(b,s,i)
 quad(A,B,C,D,k,.78+Math.cos(i*2*Math.PI/n)*.17)
 tri(b,C,D,k,.93);tri(a,A,B,k,.63)
 }}
function oval(x,z,y,w,d,h,k,n=9){
 function at(i,t){let u=i*6.283185/n;return [x+w*Math.cos(u)*Math.cos(t),z+d*Math.sin(u)*Math.cos(t),y+h*Math.sin(t)]}
 for(let j=0;j<4;j++){
 let a=(j-2)*.7854,b=a+.7854
 for(let i=0;i<n;i++)quad(at(i,a),at(i+1,a),at(i+1,b),at(i,b),k,.52+j*.132+Math.cos(i*6.283/n)*.083)
 }}
function turnMesh(start,x,z,angle,level=0){
 let sin=Math.sin(angle),cos=Math.cos(angle)
 for(let i=start;i<v.length;i+=6){let a=v[i],b=v[i+1];v[i]=x+a*cos+b*sin;v[i+1]=z-a*sin+b*cos;v[i+2]+=level}
}
// Body space is [right, back, up]. A pose contains affine frames for the skeleton.
// Bind a garment once. Adjacent bones share weighted vertices at each flex joint.
const bodies=new Map(),heroBodyKeys=new Set(), XYZ=[[1,0,0],[0,1,0],[0,0,1]]
const add3=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]
const sub3=(a,b)=>add3(a,b,-1)
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const norm3=a=>{let d=Math.hypot(...a)||1;return [a[0]/d,a[1]/d,a[2]/d]}
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const mix3=(a,b,t)=>add3(a,sub3(b,a),t)
const clamp01=x=>Math.min(1,Math.max(0,x))
const ease=x=>{x=clamp01(x);return x*x*(3-2*x)}
function atBone(M,x,y,z){return add3(add3(add3(M[0],M[1],x),M[2],y),M[3],z)}
function rotateJoint(p,twist,bend,side=0){
 const a=Math.cos(twist),b=Math.sin(twist),c=Math.cos(bend),d=Math.sin(bend)
 let right=[a,-b,0],back=[b*c,a*c,d],up=[-b*d,-a*d,c]
 return [p,add3(right,up,-side),back,add3(up,right,side)]
}
function section(A,B){
 const z=norm3(sub3(A,B)),x=norm3(cross3([0,1,0],Math.abs(z[1])>.996?[0,z[1],.11]:z))
 return [A,x,cross3(z,x),z]
}
// Resolve a two-bone chain toward an end effector with a preferred bend plane.
function solveChain(a,b,pole,len){
 let axis=norm3(sub3(b,a)),d=Math.min(len*1.999,Math.hypot(...sub3(b,a)))
 let side=norm3(add3(pole,axis,-dot3(axis,pole)))
 let mid=add3(add3(a,axis,d*.5),side,Math.sqrt(Math.max(0,len*len-d*d*.25)))
 let end=add3(a,axis,d)
 return [section(a,mid),section(mid,end),end]
}
function gearWearTier(item){
 if(!item)return 0
 const max=patterns[item.type]?.[3]||0
 if(!max)return 0
 return item.left<=max*.15?2:item.left<=max*.5?1:0
}
// Cosmetic persistent grime derives only from actual county outdoor mud
// and body handling. No medical diagnosis or newly invented health penalty.
function fieldGrime(b=g?.free){return isCountySandbox()&&b?strainLevel(b.grime):0}
function addFieldGrime(b,amount){
 if(isCountySandbox()&&b===g.free&&Number.isFinite(amount)&&amount>0)b.grime=Math.min(100,fieldGrime(b)+amount)
}
function countyMudStep(b,minutes,effort,walkingTime,resting,exposedRoute){
 if(walkingTime&&walking&&!resting&&!exposedRoute&&isCountySandbox())addFieldGrime(b,minutes*effort*.25*softGroundFooting(g.p,b.minutes))
}
function heroGrimeTier(){const v=fieldGrime();return v>=65?2:v>=25?1:0}
function grimeTint(c,tier){
 if(!tier)return c
 const f=tier===2?.23:.12,soil=[93,74,55]
 return ((Math.round((c>>16&255)*(1-f)+soil[0]*f)<<16)|(Math.round((c>>8&255)*(1-f)+soil[1]*f)<<8)|Math.round((c&255)*(1-f)+soil[2]*f))>>>0
}
function fieldCareReason(){
 if(!isCountySandbox()||!weatherSheltered())return 'Find shelter first'
 if(!shelterQuiet())return 'Too dangerous to wash up'
 if(fieldGrime()<1)return 'Clothes are clean enough'
 if(g.water<1)return 'Need a clean bottle'
 if(!canAffordRest(10))return 'Eat or drink first'
 return ''
}
function fieldCareMenu(){
 if(!isCountySandbox())return fieldPack()
 const b=g.free,dirty=fieldGrime(),reason=fieldCareReason(),owner=g,start=b.minutes,origin=g.p.slice()
 show('care','<small>Survivor · Clothing</small><h2>Personal care</h2><p>Field grime '+Math.round(dirty)+'%. A purely fictional clothing condition, not illness or a medical risk. Mud and physical body handling leave traces on gear.</p><p>Wash up with one clean bottle in quiet shelter and ten game minutes, removing up to 40 grime. Your hunger and thirst advance normally; no healing or free water.</p><p>'+timePreview(10)+'</p>',[['Back to pack',fieldPack],[reason||'Wash up · 1 clean bottle · 10 min',reason?null:()=>{
  if(g!==owner||g.free!==b||b.minutes!==start||dist(g.p,origin)>.01||fieldGrime()!==dirty||fieldCareReason())return fieldCareMenu()
  g.water--;advanceField(10);b.grime=Math.max(0,dirty-40);fieldLog('Washed field grime from clothing using one carried bottle.');save();fieldCareMenu()
 }],['Resume',play]])
}
function heroVisualWear(){
 if(!isCountySandbox())return {wet:0,back:0,feet:0}
 const wetness=clothingWetness()
 return {wet:wetness>=60?2:wetness>=20?1:0,back:gearWearTier(worn('Back')),feet:gearWearTier(worn('Feet'))}
}
function visualTint(c,tier,wet=false){
 if(!tier)return c
 const factor=wet?(tier===2?.61:.81):(tier===2?.74:.88)
 return ((Math.round((c>>16&255)*factor)<<16)|(Math.round((c>>8&255)*factor)<<8)|Math.round((c&255)*factor))>>>0
}
// Cosmetic status only. The wound simulation does not track left/right;
 // one representative wrap per affected body region follows the actual rig.
function heroWrapMask(){
 if(!isCountySandbox()||!Array.isArray(g.free.injuries))return 0
 const b=g.free,flags={arm:1,leg:2,ribs:4};let live=0,spent=0
 for(let i=0;i<Math.min(b.injuries.length,3-g.hp);i++){
  const flag=flags[b.injuries[i]]
  if(!flag||b.bleedOpen?.[i]!==true||!Number.isFinite(b.bleedWrapUntil?.[i])||b.bleedWrapUntil[i]<=0)continue
  if(wrapLeft(b,i))live|=flag;else spent|=flag
 }
 return live|((spent&~live)<<3)
}
function wrapColour(mask,flag){return mask&flag?0xc5c0a2:mask&(flag<<3)?0x81725b:0}
const heroComplexions=[0xd4a180,0xe0ba9b,0xbd825d,0x94603f,0x6e4633]
const heroLipColours=[0xa66b59,0xb7837a,0x995a51,0x754838,0x583933]
function heroAppearance(){return {complexion:heroComplexions[g?.complexion]===undefined?0:Number(g.complexion),headwear:[0,1,2].includes(g?.headwear)?g.headwear:0}}


// An original Animated Zombie Pack action, independent of the UAL walk cycle.
// Apply only in calm stationary patrol pauses and never drive gameplay state.


// Conservative bounds cover both the upright and reflected character.
function visible(x,z,r){
 const dx=x-cx,dz=z-cz,horiz=Math.abs(dx*co-dz*si)
 if(!offset)return horiz<=cw*.5/scale+r
 const depth=offset-(dx*si+dz*co)*ca+eyeY*sa
 return depth+r>.1&&depth-r<61&&horiz<r+(depth+r)*cw*.5/scale
}
function lightBlend(base,sample,strength){
 const scale=Math.max(...base)/Math.max(...sample)
 return base.map((v,i)=>v*(1-strength)+sample[i]*scale*strength)
}
function lightColor(color,sample,strength){
 const c=[color>>16&255,color>>8&255,color&255],rgb=lightBlend(c,sample,strength)
 return rgb.reduce((n,v)=>n*256+Math.max(0,Math.min(255,Math.round(v))),0)
}
function countyLight(palette,minutes,shower,night){
 const h=minutes%1440,daybreak=Math.max(0,1-Math.abs(h-365)/105)
 let mist=palette.mist.slice(),sky=palette.sky.slice()
 if(night>.45){mist=lightBlend(mist,ABSENTLightSamples.night,.18*night);sky=lightBlend(sky,ABSENTLightSamples.night,.22*night)}
 if(daybreak){mist=lightBlend(mist,ABSENTLightSamples.dawn,.32*daybreak);sky=lightBlend(sky,ABSENTLightSamples.dawn,.35*daybreak)}
 if(shower){mist=lightBlend(mist,ABSENTLightSamples.storm,.32*shower);sky=lightBlend(sky,ABSENTLightSamples.storm,.30*shower)}
 return {mist,sky}
}
// Fitted static detail positions already have bounded transform caches.
// Keep their exact interleaved triangles beside those cached arrays. Weak
// ownership lets the old transform eviction release both without a
// second unbounded cache. Chunk size stays below mobile call-stack limits.
const fittedFaceCache=new WeakMap()
function emitFittedFaces(pts,faces,brightness=.9){
 let cached=fittedFaceCache.get(pts)
 if(!cached||cached.faces!==faces||cached.brightness!==brightness){
  const chunks=[];let out=[]
  for(const [i,j,k,col] of faces){
   const r=(col>>16)*brightness/255,gc=((col>>8)&255)*brightness/255,b=(col&255)*brightness/255
   for(const p of [pts[i],pts[j],pts[k]])out.push(p[0],p[1],p[2],r,gc,b)
   if(out.length>=4096){chunks.push(out);out=[]}
  }
  if(out.length)chunks.push(out)
  cached={faces,brightness,chunks};fittedFaceCache.set(pts,cached)
 }
 for(const chunk of cached.chunks){
  if(cursor<0)v.push(...chunk)
  else{
   while(cursor+chunk.length>terrain.length){const grow=new Float32Array(terrain.length*2);grow.set(terrain);terrain=grow}
   terrain.set(chunk,cursor);cursor+=chunk.length
  }
 }
}
// Third expansion: compact low-polygon scene details, loaded by location.
const thirdRequests={},thirdRetry={},thirdBounds=new Map(),thirdFitCache=new Map()
const thirdLibrary=group=>group==='interior'?(typeof ABSENTThirdInterior==='object'?ABSENTThirdInterior:null):group==='works'?(typeof ABSENTThirdWorks==='object'?ABSENTThirdWorks:null):(typeof ABSENTThirdTown==='object'?ABSENTThirdTown:null)
function ensureThird(group){
 const data=thirdLibrary(group);if(data)return data
 if(!thirdRequests[group]&&typeof document.createElement==='function'&&clock>=(thirdRetry[group]||0)){
  const script=document.createElement('script');script.src='vendor/third-'+group+'-v1.js';thirdRequests[group]=script
  script.onload=()=>{delete thirdRequests[group]};script.onerror=()=>{delete thirdRequests[group];thirdRetry[group]=clock+5;script.remove()};document.head.appendChild(script)
 }
 return null
}
function thirdFitted(group,name,x,z,y,w,d,h,angle=0){
 const model=ensureThird(group)?.[name];if(!model)return false
 let a=thirdBounds.get(name);if(!a){a=[0,1,2].map(i=>{let lo=Infinity,hi=-Infinity;for(const v of model.v){lo=Math.min(lo,v[i]);hi=Math.max(hi,v[i])}return [lo,hi]});thirdBounds.set(name,a)}
 const key=[name,x,z,y,w,d,h,angle].join(':');let pts=thirdFitCache.get(key)
 if(!pts){const c=Math.cos(angle),s=Math.sin(angle),span=i=>Math.max(.0001,a[i][1]-a[i][0]);pts=model.v.map(v=>{const u=(v[0]-(a[0][0]+a[0][1])/2)*w/span(0),t=(v[1]-(a[1][0]+a[1][1])/2)*d/span(1);return [x+u*c-t*s,z+u*s+t*c,y+(v[2]-a[2][0])*h/span(2)]});if(thirdFitCache.size>=96)thirdFitCache.delete(thirdFitCache.keys().next().value);thirdFitCache.set(key,pts)}
 emitFittedFaces(pts,model.f,.9)
 return true
}
function thirdProp(group,name,x,z,y,size,angle=0){
 const m=ensureThird(group)?.[name];if(!m)return false
 const pts=ABSENTLib.modelVertices(m.v,x,z,y,size,angle)
 for(const [i,j,k,col] of m.f)tri(pts[i],pts[j],pts[k],col,.9)
 return true
}
// Non-blocking ambient details only over existing furniture, ledges and solid strips.
const thirdScene=[
 // clinic: within existing furniture footprint, wall, and counter surface
 ['interior','wheelchair_01',10.39,-5.52,.24,.58,.60,.91,Math.PI/2],
 ['interior','bleach_bottle',7.76,-10.12,1.245,.16,.15,.29,0],
 ['interior','multi_cleaner_bottle',8.12,-10.12,1.245,.15,.15,.25,.25],
 // diner: props over original corner counter and booth
 ['interior','binder_notebook',-9.24,-9.84,1.245,.24,.31,.045,.15],
 ['interior','dining_chair_02',-8.90,-8.98,.24,.42,.42,.92,Math.PI/2],
 ['works','desk_lamp_arm_01',-8.54,-9.93,1.245,.21,.2,.4,.3],
 ['works','barrel_stove',-5.94,-9.12,.18,.38,.38,.7,0],
 ['works','compost_bags',-5.14,-4.37,.16,.44,.34,.23,.4],
 // garage work surfaces and existing tool chest footprint
 ['works','metal_tool_chest',-6.01,9.02,.24,.86,1.44,1.1,Math.PI/2],
 ['works','adjustable_wrench',-8.4,6.04,1.245,.27,.09,.035,.55],
 ['works','tool_cart',-10.14,8.31,.24,.8,.78,.72,0],
 ['works','hand_truck',-10.05,10.42,.22,.42,.28,1.07,.25],
 ['works','portable_welding_cart',-5.91,9.76,.24,.54,.44,.9,.3],
 ['works','cement_bag',-9.16,5.91,1.245,.35,.22,.085,.1],
 ['works','industrial_wall_lamp',-5.34,7.2,1.7,.20,.23,.35,-Math.PI/2],
 ['works','hanging_industrial_lamp',-8,8.1,2.17,.3,.3,.4,0],
 // native roads, existing solid masonry/strip
 ['town','street_lamp_01',-10.83,-4.83,.16,.22,.24,2.28,0],
 ['town','street_lamp_02',10.80,5.19,.16,.24,.23,2.28,Math.PI],
 ['town','rollershutter_window_01',10.95,-8.68,1.05,.91,.10,1.03,Math.PI/2],
 ['town','modular_street_seating',-10.82,-5.03,.2,.48,.42,.48,0],
 ['town','signal_flashlight',7.56,5.96,1.245,.08,.08,.21,.2],
 ['town','portable_cassette_player',-8.0,-6.88,1.05,.29,.19,.15,.2],
]
// Fourth expansion: actual local settlement objects; lazy, location-capped.
const fourthRequests={},fourthRetry={},fourthBounds=new Map(),fourthFitCache=new Map()
const fourthLibrary=group=>group==='supplies'?(typeof ABSENTFourthSupplies==='object'?ABSENTFourthSupplies:null):group==='workshop'?(typeof ABSENTFourthWorkshop==='object'?ABSENTFourthWorkshop:null):(typeof ABSENTFourthTown==='object'?ABSENTFourthTown:null)
function ensureFourth(group){
 const data=fourthLibrary(group);if(data)return data
 if(!fourthRequests[group]&&typeof document.createElement==='function'&&clock>=(fourthRetry[group]||0)){
  const script=document.createElement('script');script.src='vendor/fourth-'+group+'-v1.js';fourthRequests[group]=script
  script.onload=()=>{delete fourthRequests[group]};script.onerror=()=>{delete fourthRequests[group];fourthRetry[group]=clock+5;script.remove()};document.head.appendChild(script)
 }
 return null
}
function fourthFitted(group,name,x,z,y,w,d,h,angle=0){
 const model=ensureFourth(group)?.[name];if(!model)return false
 let a=fourthBounds.get(name);if(!a){a=[0,1,2].map(i=>{let lo=Infinity,hi=-Infinity;for(const v of model.v){lo=Math.min(lo,v[i]);hi=Math.max(hi,v[i])}return [lo,hi]});fourthBounds.set(name,a)}
 const key=[name,x,z,y,w,d,h,angle].join(':');let pts=fourthFitCache.get(key)
 if(!pts){const c=Math.cos(angle),s=Math.sin(angle),span=i=>Math.max(.0001,a[i][1]-a[i][0]);pts=model.v.map(v=>{const u=(v[0]-(a[0][0]+a[0][1])/2)*w/span(0),t=(v[1]-(a[1][0]+a[1][1])/2)*d/span(1);return [x+u*c-t*s,z+u*s+t*c,y+(v[2]-a[2][0])*h/span(2)]});if(fourthFitCache.size>=80)fourthFitCache.delete(fourthFitCache.keys().next().value);fourthFitCache.set(key,pts)}
 emitFittedFaces(pts,model.f,.9)
 return true
}
const fourthScene=[
 // The original garage counter, shelves and existing tool/work area.
 ['workshop','measuring_tape_01',-9.48,5.97,1.245,.19,.15,.08,.2],
 ['workshop','flathead_screwdriver',-9.13,5.96,1.245,.23,.05,.045,.1],
 ['workshop','combination_wrench',-8.66,5.96,1.245,.22,.08,.035,-.35],
 ['workshop','hand_plane_no4',-7.86,5.98,1.245,.25,.10,.13,.3],
 ['workshop','handsaw_wood',-8.17,5.77,1.245,.35,.11,.045,.1],
 ['workshop','drill_press_01',-7.30,5.93,1.22,.29,.24,.57,0],
 ['workshop','lubricant_spray',-6.82,5.87,1.245,.07,.07,.21,.1],
 ['workshop','drain_cleaner',-9.25,-10.18,1.245,.11,.11,.23,0],
 ['workshop','dustpan',-9.78,-10.04,1.245,.24,.16,.05,0],
 ['workshop','cleaner_tin_01',-9.56,-10.1,1.245,.12,.12,.12,.3],
 ['town','fire_alarm',5.55,-9.55,1.55,.19,.085,.21,Math.PI/2],
 ['town','fire_hydrant',11.35,-11.63,.18,.34,.34,.68,.15],
 ['town','exterior_aircon_unit',-5.17,6.92,1.45,.61,.32,.47,Math.PI/2],
 ['town','industrial_microscope',8.73,-9.97,1.245,.23,.22,.37,0],
 ['town','concrete_road_barrier',26,5.87,.14,1.75,.82,.68,0],
 ['town','covered_car',1.65,12,.12,2.02,4.02,1.57,0]
]
function fourthSceneDetails(){
 if(!g?.free)return
 const b=g.free
 if(b.cellarSession){
  if(!b.cellarSession.annex&&dist(g.p,[cellarOrigin[0],cellarOrigin[1]+2.65])<10)fourthFitted('supplies','ladder_sectioned_01',cellarOrigin[0],cellarOrigin[1]+3.13,.14,.73,.18,2.51,0)
  return
 }
 for(const [group,name,x,z,y,w,d,h,angle] of fourthScene)if(dist(g.p,[x,z])<14&&visible(x,z,2))fourthFitted(group,name,x,z,y,w,d,h,angle)
 if(dist(g.p,[-8,-8])<16){
  if(b.cookPower)fourthFitted('supplies','food_ginger_01',-6.34,-9.83,1.245,.16,.13,.09,.25)
  if(b.bed&&b.gardenWater?.hose)fourthFitted('supplies','garden_sprinkler_01',-5.92,-4.75,.93,.25,.14,.22,0)
  if(b.security?.fence)fourthFitted('supplies','gate_latch_01',-9.24,-4.45,.94,.15,.07,.05,0)
  if(b.security&&b.porch!=null&&dist(g.p,[-10,-4.4])<12)fourthFitted('town','flood_lights',-10.38,-4.7,.23,.45,.31,.90,.25)
 }
 if(here().site===1&&!b.mixedFruitFound){const [x,z]=crate(here());if(dist(g.p,[x,z])<14&&visible(x,z,2)){fourthFitted('supplies','food_apple_01',x-.38,z-.12,.80,.13,.13,.14,0);fourthFitted('supplies','bananas',x+.04,z-.16,.80,.22,.15,.12,.25)}}
}
let fifthStreetLoad=null,fifthStreetRetry=0,fifthItemLoad=null,fifthItemRetry=0
const fifthStreetScene=[
 ['rollershutter_window_02',-11.05,7.1,1.05,1.05,.15,1.14,Math.PI/2],
 ['rollershutter_window_03',8.58,4.87,1.03,1.15,.14,1.17,0],
 ['utility_box_01',-10.8,10.28,.24,.36,.24,.64,Math.PI/2],
 ['utility_box_02',10.78,10.27,.24,.39,.24,.66,Math.PI/2],
 ['security_light',8.94,-4.7,2.15,.27,.35,.29,0],
 ['industrial_pipe_lamp',-6.47,5.55,1.85,.21,.20,.39,.15]
]
function ensureFifthItems(){
 if(typeof ABSENTFifthItems==='object')return true
 if(!fifthItemLoad&&typeof document.createElement==='function'&&clock>=fifthItemRetry){const q=document.createElement('script');q.src='vendor/fifth-items-v1.js';fifthItemLoad=q;q.onload=()=>{fifthItemLoad=null};q.onerror=()=>{fifthItemLoad=null;fifthItemRetry=clock+5;q.remove()};document.head.appendChild(q)}
 return false
}
function fifthItemDetails(){
 if(!g?.free||g.free.cellarSession||dist(g.p,[0,0])>30||!ensureFifthItems())return
 const b=g.free
 if(dist(g.p,[-8,-8])<16){
  fifthFitted('items','vintage_oil_lamp',-9.86,-9.57,1.245,.17,.17,.32,.12)
  if(b.cookPower)fifthFitted('items','brass_pan_01',-6.35,-9.72,1.245,.34,.25,.105,.35)
 }
 if(dist(g.p,[8,8])<14&&!(isCountySandbox()&&g.free.flashlightFound))fifthFitted('items','vintage_flashlight',7.7,6.1,1.245,.20,.08,.08,.4)
}
function fifthStreetDetails(){
 if(!g?.free||g.free.cellarSession||dist(g.p,[0,0])>30)return
 if(typeof ABSENTFifthStreet==='undefined'){
  if(!fifthStreetLoad&&typeof document.createElement==='function'&&clock>=fifthStreetRetry){const q=document.createElement('script');q.src='vendor/fifth-street-v1.js';fifthStreetLoad=q;q.onload=()=>{fifthStreetLoad=null};q.onerror=()=>{fifthStreetLoad=null;fifthStreetRetry=clock+5;q.remove()};document.head.appendChild(q)}
  return
 }
 for(const [name,x,z,y,w,d,h,angle] of fifthStreetScene)if(dist(g.p,[x,z])<18&&visible(x,z,2))fifthFitted('street',name,x,z,y,w,d,h,angle)
}
function thirdSceneDetails(){
 if(!g?.free||g.free.cellarSession)return
 for(const [group,name,x,z,y,w,d,h,angle] of thirdScene){
  if(dist(g.p,[x,z])>17||!visible(x,z,2))continue
  // Compost is scenery only when the existing garden is built.
  if(name==='compost_bags'&&!g.free.bed)continue
  if(name==='barrel_stove'&&!g.free.cookPower)continue
  thirdFitted(group,name,x,z,y,w,d,h,angle)
 }
 if(g.free.porch!=null&&dist(g.p,[-9.28,-4.8])<15)thirdFitted('works','portable_searchlight',-9.28,-4.8,1.85,.35,.26,.34,.25)
 // Small deterministic ambient rat motion in a fixed exterior waste strip.
 if(dist(g.p,[-4.71,-7.65])<14&&visible(-4.71,-7.65,2)){
  const retreat=dist(g.p,[-4.71,-7.65])<2.2,phase=clock*(retreat?2.5:.8),x=-4.71+.09*Math.sin(phase),z=-7.65+.32*Math.cos(phase)
  thirdProp('town','street_rat',x,z,.14,.29,Math.atan2(Math.cos(phase),-Math.sin(phase)))
 }
 if(here().site===8){const [x,z]=crate(here());if(dist(g.p,[x,z])<16)thirdFitted('town','life_jacket',x-.16,z+.02,.8,.34,.28,.12,.1)}
}
let garagePropsRequest=null,garagePropsRetryAt=0
function ensureGarageProps(){
 if(typeof ABSENTGarageProps!=='undefined')return true
 if(!garagePropsRequest&&typeof document.createElement==='function'&&clock>=garagePropsRetryAt){
  const script=document.createElement('script');script.src='vendor/garage-props-v1.js';garagePropsRequest=script
  script.onload=()=>{garagePropsRequest=null;if(g?.free?.cellarSession?.annex){discardAnnexTile();stream()}}
  script.onerror=()=>{garagePropsRequest=null;garagePropsRetryAt=clock+5;script.remove()};document.head.appendChild(script)
 }
 return false
}
function garageProp(name,x,z,y,size,angle=0){
 if(!ensureGarageProps()){box(x,z,y,size*.55,size*.44,size*.35,0x595e54);return}
 const data=ABSENTGarageProps[name],pts=ABSENTLib.modelVertices(data.v,x,z,y,size,angle)
 for(const [i,j,k,c,tag=0] of data.f)tri(pts[i],pts[j],pts[k],c,.88,tag)
}
const garageShapeCache=new Map()
function garageFitted(name,x,z,y,w,d,h,angle=0){
 if(!ensureGarageProps()){box(x,z,y,w,d,h,0x646960);return}
 const o=ABSENTGarageProps[name]
 if(!garageShapeCache.has(name)){const bounds=[0,1,2].map(i=>{let lo=Infinity,hi=-Infinity;for(const p of o.v){lo=Math.min(lo,p[i]);hi=Math.max(hi,p[i])}return [lo,hi]});garageShapeCache.set(name,bounds)}
 const bounds=garageShapeCache.get(name),a=Math.cos(angle),b=Math.sin(angle),pts=o.v.map(p=>{
  const u=(p[0]-(bounds[0][0]+bounds[0][1])/2)*w/(bounds[0][1]-bounds[0][0]),v=(p[1]-(bounds[1][0]+bounds[1][1])/2)*d/(bounds[1][1]-bounds[1][0]),t=(p[2]-bounds[2][0])*h/(bounds[2][1]-bounds[2][0]);return [x+u*a-v*b,z+u*b+v*a,y+t]
 });for(const [i,j,k,c,tag=0] of o.f)tri(pts[i],pts[j],pts[k],c,.88,tag)
}
let comfortRequest=null,comfortRetryAt=0
function ensureComfort(){
 if(typeof ABSENTComfort!=='undefined')return true
 if(!comfortRequest&&typeof document.createElement==='function'&&clock>=comfortRetryAt){
  const script=document.createElement('script');script.src='vendor/comfort-props-v1.js';comfortRequest=script
  script.onload=()=>{comfortRequest=null};script.onerror=()=>{comfortRequest=null;comfortRetryAt=clock+5;script.remove()};document.head.appendChild(script)
 }
 return false
}
function comfortProp(name,x,z,y,size,angle=0){
 if(!ensureComfort()){box(x,z,y,size*.48,size*.43,size*.34,0x585b55);return}
 const d=ABSENTComfort[name],pts=ABSENTLib.modelVertices(d.v,x,z,y,size,angle)
 for(const [i,j,k,c] of d.f)tri(pts[i],pts[j],pts[k],c,.88)
}
function comfortBed(x,z,y,dir){
 const m=ABSENTComfort.old_bed_frame
 const pts=m.v.map(([a,b,h])=>[x+a*(1.27/.452)*dir,z+b*(2.26/.998)*dir,y+h*(.98/.5986)])
 for(const [i,j,k,c] of m.f)tri(pts[i],pts[j],pts[k],c,.88)
}
let storageRequest=null,storageRetryAt=0
function ensureStorageModels(){
 if(typeof ABSENTStorageModels!=='undefined')return true
 if(!storageRequest&&typeof document.createElement==='function'&&clock>=storageRetryAt){
  const script=document.createElement('script');script.src='vendor/storage-models-v1.js';storageRequest=script
  script.onload=()=>{storageRequest=null};script.onerror=()=>{storageRequest=null;storageRetryAt=clock+5;script.remove()};document.head.appendChild(script)
 }
 return false
}
const storageTagColors={food:0xc29964,water:0x76b6c4,medical:0xc07870,tools:0x889b83,mixed:0xb3a0bf}
function storageTagPlate(x,z,y,w,d,h,tag){
 if(!Object.hasOwn(storageTagColors,tag))return
 box(x,z+d*.5+.009,y+h*.46,Math.min(.18,w*.38),.014,Math.min(.075,h*.28),storageTagColors[tag])
}
function storageProp(kind,x,z,y,size,tag=null){
 if(kind==='storageCrate'&&g?.free&&y<.16&&ensureFifthItems()&&fifthFitted('items','plastic_crate_02',x,z,y,size*.78,size*.62,size*.47,0)){storageTagPlate(x,z,y,size*.78,size*.62,size*.47,tag);return}
 if(!ensureStorageModels()){box(x,z,y,size*.7,size*.58,size*.28,kind==='storageCrate'?0x57685f:0x9e7853);storageTagPlate(x,z,y,size*.7,size*.58,size*.28,tag);return}
 const model=ABSENTStorageModels[kind==='storageCrate'?'plastic_crate_01':'cardboard_box_01'],pts=ABSENTLib.modelVertices(model.v,x,z,y,size,0)
 for(const [i,j,k,c] of model.f)tri(pts[i],pts[j],pts[k],c,.9)
 if(Object.hasOwn(storageTagColors,tag)){
  let maxX=-Infinity,minX=Infinity,maxZ=-Infinity,minZ=Infinity,maxY=-Infinity,minY=Infinity
  for(const q of pts){maxX=Math.max(maxX,q[0]);minX=Math.min(minX,q[0]);maxZ=Math.max(maxZ,q[1]);minZ=Math.min(minZ,q[1]);maxY=Math.max(maxY,q[2]);minY=Math.min(minY,q[2])}
  if([maxX,minX,maxZ,minZ,maxY,minY].every(Number.isFinite))storageTagPlate((maxX+minX)/2,(maxZ+minZ)/2,minY,maxX-minX,maxZ-minZ,maxY-minY,tag)
 }
}
let gardenRequest=null,gardenRetryAt=0
function ensureGardenProps(){
 if(typeof ABSENTGardenProps!=='undefined')return true
 if(!gardenRequest&&typeof document.createElement==='function'&&clock>=gardenRetryAt){
  const script=document.createElement('script');script.src='vendor/garden-props-v1.js';gardenRequest=script
  script.onload=()=>{gardenRequest=null}
  script.onerror=()=>{gardenRequest=null;gardenRetryAt=clock+5;script.remove()}
  document.head.appendChild(script)
 }
 return false
}
function gardenProp(name,x,z,y,size,angle=0,light=null){
 if(!ensureGardenProps()){box(x,z,y,size*.46,size*.4,size*.35,0x6d715f);return}
 const data=ABSENTGardenProps[name],pts=ABSENTLib.modelVertices(data.v,x,z,y,size,angle)
 for(const [i,j,k,c] of data.f)tri(pts[i],pts[j],pts[k],light?lightColor(c,light,.24):c,.88)
}
let mechanicsRequest=null,mechanicsRetryAt=0
function ensureMechanics(){
 if(typeof ABSENTMechanics!=='undefined')return true
 if(!mechanicsRequest&&typeof document.createElement==='function'&&clock>=mechanicsRetryAt){
  const script=document.createElement('script');script.src='vendor/mechanics-v1.js';mechanicsRequest=script
  script.onload=()=>{mechanicsRequest=null}
  script.onerror=()=>{mechanicsRequest=null;mechanicsRetryAt=clock+5;script.remove()}
  document.head.appendChild(script)
 }
 return false
}
function mechanicProp(name,x,z,y,size,angle=0,light=null){
 if(!ensureMechanics()){box(x,z,y,size*.57,size*.45,size*.32,0x696457);return}
 const data=ABSENTMechanics[name],pts=ABSENTLib.modelVertices(data.v,x,z,y,size,angle)
 for(const [i,j,k,c] of data.f)tri(pts[i],pts[j],pts[k],light?lightColor(c,light,.23):c,.89)
}
let wildlifeRequest=null,wildlifeRetryAt=0
function ensureWildlife(){
 if(typeof ABSENTWildlife!=='undefined')return true
 if(!wildlifeRequest&&typeof document.createElement==='function'&&clock>=wildlifeRetryAt){
  const script=document.createElement('script');script.src='vendor/wildlife-v1.js'
  wildlifeRequest=script
  script.onload=()=>{wildlifeRequest=null;warmWildlifeFrames()}
  script.onerror=()=>{wildlifeRequest=null;wildlifeRetryAt=clock+5;script.remove()}
  document.head.appendChild(script)
 }
 return false
}
const wildlifeFrames={}
function warmWildlifeFrames(){
 if(typeof ABSENTWildlife!=='undefined'&&typeof Worker==='function')
  ABSENTWildlifeClient.prepare(ABSENTWildlife,(name,frames)=>{if(!wildlifeFrames[name])wildlifeFrames[name]=frames})
}

function wildlifePose(name,t){
 const data=ABSENTWildlife[name],m=data.motion
 if(typeof atob!=='function')return data.model.v
 if(!wildlifeFrames[name]){
  const bytes=Uint8Array.from(atob(m.framesB64),c=>c.charCodeAt(0)),view=new DataView(bytes.buffer)
  wildlifeFrames[name]=Int16Array.from({length:bytes.length/2},(_,i)=>view.getInt16(i*2,true))
 }
 const f=wildlifeFrames[name],step=m.vertices*3,u=((t/m.period)%1+1)%1*m.count,i=Math.floor(u),j=(i+1)%m.count,w=u-i
 return data.model.v.map((_,v)=>[0,1,2].map(k=>(f[i*step+3*v+k]*(1-w)+f[j*step+3*v+k]*w)*m.scale))
}
function wildlifeModel(name,x,z,y,size,angle,t,still=false){
 const data=ABSENTWildlife[name].model,p=ABSENTLib.modelVertices(still?data.v:wildlifePose(name,t),x,z,y,size,angle)
 for(const [i,j,k,c] of data.f)tri(p[i],p[j],p[k],c)
}
// Deer simulation is transient and keyed to the current world/day. The
// existing deerFled/deerSeen fields remain the sole persistent wildlife ledger.
let deerLocal=null
function deerPatrolPoint(o=here()){
 const u=g.t*.22
 return [o.x+5.6+Math.sin(u)*1.15,o.z+3.6+Math.cos(u)*1.15]
}
function liveDeerLocal(o=here()){
 const a=deerLocal
 return a&&g?.free&&o.site===1&&a.owner===g&&a.day===dayNumber()&&Math.abs(g.free.minutes-a.minutes)<2?a:null
}
function deerPosition(o=here()){
 return liveDeerLocal(o)?.state.p.slice()||deerPatrolPoint(o)
}
function wildlifeModels(){
 if(!g?.free)return
 const o=here()
 if((o.site!==1&&o.site!==8)||!ensureWildlife())return
 const local=liveDeerLocal(o)
 if(o.site===1&&(g.free.deerFled!==dayNumber()||local?.flightUntil>g.t)){
  const p=deerPosition(o),pose=local?.state
  if(dist(g.p,p)<16&&clear(...p)&&visible(...p,2))wildlifeModel('deer',p[0],p[1],.05,1.75,pose?.angle??g.t*.22+Math.PI/2,pose?.phase??g.t*.6,pose?.mode==='watch')
 }
 if(o.site===8&&fishingLeft()>0){
  const x=o.x+3.8+Math.sin(g.t*.65)*.8,z=o.z+3.15+Math.cos(g.t*.65)*.35
  if(dist(g.p,[x,z])<12&&visible(x,z,1))wildlifeModel('fish',x,z,.095,.38,g.t*.65+Math.PI/2,g.t)
 }
}
function wildlifeStep(dt=1/60){
 if(!g?.free||here().site!==1){deerLocal=null;return}
 const o=here(),day=dayNumber(),target=deerPatrolPoint(o)
 let local=liveDeerLocal(o)
 if(g.free.deerFled===day&&!(local?.flightUntil>g.t)){deerLocal=null;return}
 // A legacy patrol point can initially fall inside a tree. Prefer a nearby
 // clear spawn, and recover only before the animal has entered flight.
 if(local&&!(local.flightUntil>g.t)&&!clear(...local.state.p)&&clear(...target))local=null
 // Keep the legacy patrol point when far from the player; initialize the
 // steering and behaviour tree only for an encountered deer.
 if(!local){
  if(dist(g.p,target)>20){deerLocal=null;return}
  const origin=[target,...[[.55,0],[-.55,0],[0,.55],[0,-.55]].map(([x,z])=>[target[0]+x,target[1]+z])].find(p=>clear(...p))||target
  const ai=ABSENTLocalAI.createDeerController(origin,g.t*.22+Math.PI/2)
  local=deerLocal={owner:g,day,minutes:g.free.minutes,ai,state:ai.snapshot(),flightUntil:0}
 }
 const p=local.state.p
 const danger=dist(g.p,p)<8&&(g.noise>0||walking&&running())
 local.state=local.ai.step({target,player:g.p,danger,escaping:local.flightUntil>g.t,dt,clear:(x,z)=>clear(x,z)})
 local.minutes=g.free.minutes
 if(local.state.mode==='flee'&&g.free.deerFled!==day){
  local.flightUntil=g.t+1.2
  // Immediate, exactly-once original ledger/log/save; the subsequent
  // short visible escape is visual only, never an extra encounter.
  g.free.deerFled=day
  fieldLog('The deer heard you and fled from the orchard.');save()
 }
}


function glow(x,y,r,color){let a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'transparent');c.fillStyle=a;c.fillRect(x-r,y-r,r*2,r*2)}
function text(s,x,y,size,col='#fff2d5'){c.fillStyle=col;c.font='bold '+size+'px monospace';c.textAlign='center';c.fillText(s,x,y)}
let dynamic=gl.createBuffer(),last=performance.now()
let staging=new Float32Array(196608)
let gaitAngle=0,followDistance=0
// Limit the fade to the part of the player blocking a close attacker.
// Recompute from projection so shoulder changes and zoom require no camera motion.
function threatOverlap(){
 if(!third||!offset||mode!=='play')return null
 const [hx,hy,hs]=project(...g.p,1.43)
 let best=null,score=0
 for(const f of g.foes){
  if(!f.hp||!(f.visiblePlayer||f.wind||f.charge||f.follow))continue
  const dx=f.p[0]-g.p[0],dz=f.p[1]-g.p[1],forward=-(dx*si+dz*co)
  if(forward<.35||forward>5.5)continue
  const [x,y,r]=project(...f.p,1.38-.19*(f.follow||0))
  if(!r)continue
  const overlap=1-ease((Math.abs(x-hx)-.14*hs)/(.24*hs+.34*r))
  const amount=.84*overlap*(1-ease((forward-3.1)/2.4))*(1-ease((Math.abs(y-hy)-.33*hs)/(.37*hs+.4*r)))
  const rank=amount*(f.wind||f.charge?2:1)
  if(rank<=score||!sight(g.p,f.p))continue
  best={x,y,r,amount};score=rank
 }
 return best
}
// Only fade the part covering a nearby, visible interaction. An attacker
// takes priority. Do not pan the camera or rotate movement or strike input.
function interactionOverlap(){
 if(!g.free||!third||!offset||mode!=='play')return null
 const box=atBox(),human=box?null:juneClose()||(canTalk()?traveler():null)
 const dog=!box&&!human&&isCountySandbox()&&countyDogNear()
 const p=box?crate():human||(dog?countyDogPosition():null)
 if(!p)return null
 const dx=p[0]-g.p[0],dz=p[1]-g.p[1],ahead=-(dx*si+dz*co)
 if(ahead<=.08||!sight(g.p,p))return null
 const [x,y,r]=project(...p,box?.79:dog?.48:1.43)
 if(!r||x<0||x>cw||y<0||y>ch)return null
 const [hx,hy,hs]=project(...g.p,(dog?.62:1.12)-.18*(g.low||0))
 const across=1-ease((Math.abs(x-hx)-.12*hs)/(.2*hs+.27*r))
 const vertical=1-ease((Math.abs(y-hy)-.38*hs)/(.32*hs))
 const amount=.86*across*vertical*ease((ahead-.08)/.26)*(1-ease((dist(p,g.p)-1.95)/.4))
 // A small companion is obscured by the lower silhouette; use the existing
 // low-crate easing. There is no outline, live tracker, camera pan or reveal
 // for a dog behind another physical barrier.
 return amount>.015?{x,y,r,amount,box:box||dog,dog}:null
}
function viewOverlap(){return threatOverlap()||interactionOverlap()}
// Continuous time keeps weather stable through reloads. The evening shower
// coincides with the rain filter's existing 18:00 collection.
let climateDay=-1,climateState=null
function climateProfile(minutes){
 const day=Math.max(0,Math.floor(minutes/1440))
 if(climateDay!==day){const date=new Date(Date.UTC(2026,9,14+day)),m=ABSENTClimateData.months[date.getUTCMonth()];climateDay=day;climateState={m,month:date.getUTCMonth()+1,wet:hash(day+731,31)<m.wetDayRate}}
 const {m,month,wet}=climateState,h=minutes%1440,t=m.meanC+(m.maxC-m.minC)*.5*Math.cos((h-900)*Math.PI/720)
 return {month,temperature:t,wet,wetRate:m.wetDayRate}
}
function seasonalRain(minutes){
 const raw=rainfall(minutes),profile=climateProfile(minutes)
 return Math.max(0,Math.min(1,raw*(profile.wet?1.14:.86)))
}
function rainfall(minutes){
 const h=minutes%1440
 const evening=ease((h-940)/125)*(1-ease((h-1110)/134))
 const overcast=.5+.5*Math.sin(minutes*.017+1.6*Math.sin(minutes*.006))
 return .065+.49*overcast*overcast+.42*evening
}
// A short deterministic memory of actual game rain, with gradual drying.
// It is derived from the clock, so travel/reload cannot reset the road.
function groundMoistureAt(minutes){
 if(!Number.isFinite(minutes))return 0
 const t=Math.max(0,minutes),sample=rain=>clamp01((rain-.15)/.68)
 let moisture=sample(seasonalRain(t))
 for(let elapsed=15;elapsed<=180&&t>=elapsed;elapsed+=15)moisture=Math.max(moisture,sample(seasonalRain(t-elapsed))*Math.exp(-elapsed/92))
 return moisture
}
let moistureBucket=-1,moistureCached=0
function groundMoisture(minutes){
 const bucket=Math.max(0,Math.floor(minutes/5))
 if(bucket!==moistureBucket){moistureBucket=bucket;moistureCached=groundMoistureAt(bucket*5)}
 return Math.max(moistureCached,clamp01((seasonalRain(minutes)-.15)/.68))
}
function roadMoistureLabel(minutes){const n=groundMoisture(minutes);return n>=.65?'Wet road':n>=.35?'Damp road':n>=.15?'Drying road':'Mostly dry road'}



// The visible road/path widths are the same ones used by buildCell.
 // Soft footing only applies to exposed wet natural ground, smoothly
 // increasing beyond the actual verge. Existing travel and combat stay intact.





const particleAtlas=typeof Image==='function'?new Image():null
if(particleAtlas)particleAtlas.src='vendor/particle-atlas.png'
function particleReady(){return !!(particleAtlas?.complete&&particleAtlas.naturalWidth===128)}
function rainLayer(amount,lean,near){
 const n=Math.ceil(Math.min(cw,1500)*amount*(near?.16:.56)*quality)
 const len=near?18:9,span=ch+len*2
 c.strokeStyle=near?'#d8e8f041':'#c4d6e128'
 c.lineWidth=near?1:.72;c.beginPath()
 const drops=typeof ABSENTParticleECS!=='undefined'?ABSENTParticleECS.rain(amount,lean,near,cw,ch,quality,clock):null
 for(let j=0;j<n;j++){
  const e=drops?.ids[j],i=drops?drops.index[e]:j
  const y=drops?drops.y[e]:(i*347.94+clock*((near?530:334)+i%9*17))%span-len
  const x=drops?drops.x[e]:(i*143.7+y*lean+cw*2+(near?187:0))%cw
  if(near&&particleReady()&&quality===1&&i%7===0){c.save();c.globalAlpha=.26;c.drawImage(particleAtlas,0,64,64,64,x-4,y,8,len);c.restore()}else{c.moveTo(x,y);c.lineTo(x+lean*len,y+len)}
 }
 c.stroke()
}
// Only the actual accessible front approach enables the existing
// screen-space solid aperture. The rear obstacle and collision stay put.
function busShelterReadabilityActive(m=0){
 return m<.5&&isCountySandbox()&&!g.free.cellarSession&&g.p[0]>=15.35&&g.p[0]<=20.65&&g.p[1]>=2.75&&g.p[1]<=5.27
}
function frame(now){const rawFrame=now-last;sampleGameplayFrame(rawFrame,now);let dt=Math.max(0,Math.min(.115,rawFrame/1000));last=now;clock+=dt
 let slices=Math.ceil(dt/.025)
 for(let n=0;n<slices&&mode==='play';n++)update(dt/slices)
updateFieldAudio()
// Keep input timing and audio current even when a menu covers the scene.
// A new panel, resize or resume always gets the very next frame.
if(mode!=='play'&&now<paintAfter){requestAnimationFrame(frame);return}
// Do not start another expensive paused-world paint immediately after a slow draw.
paintAfter=0
let home=!g,portrait=cw<650;

const focus=indoorFocusStep(home?1:indoorFocusTarget(g.p,portrait,third),dt)
sa=home?.39:.615;ca=Math.sqrt(1-sa*sa);scale=home?Math.min(cw/(portrait?12:19),ch/10.5):Math.min(cw/12,ch/10,78)*isoZoomFor(focus)
if(home){cx=-1.75;cz=-1;sa=portrait?.21:.13;ca=Math.sqrt(1-sa*sa)}else{cx=g.p[0]-.7;cz=g.p[1]-.7}
let follow=third&&!home
co=Math.cos(follow?yaw:Math.PI/4);si=Math.sin(follow?yaw:Math.PI/4);offset=0;eyeY=0
if(home){
  let angle=(portrait?.69:.99)+Math.sin(clock*.085)*.06
  co=Math.cos(angle);si=Math.sin(angle);offset=4.3;eyeY=portrait?1.78:1.48;scale=Math.min(ch*.91,cw*1.21)
 }
 if(follow){
 let shift=shoulder*Math.min(.62,cw/ch*.6)*Math.min(boom/4,1)
 cx=g.p[0]+co*shift;cz=g.p[1]-si*shift;sa=Math.sin(pitch);ca=Math.cos(pitch);eyeY=1.32-.23*(g.low||0)
 offset=boom;scale=Math.min(ch*.89,cw*1.04)
 for(let r=.65;r<boom;r+=.1){
  let x=cx+si*r*ca,z=cz+co*r*ca
  if(sites.some(([a,b])=>Math.max(Math.abs(a-x),Math.abs(b-z))<3.22&&Math.max(Math.abs(a-cx),Math.abs(b-cz))>3.3)){offset=Math.max(2.3,r-.1);break}
 }
 // Retract at once near walls and ease back out after corners.
 if(followDistance>0&&offset>followDistance)offset=followDistance+(offset-followDistance)*(1-Math.exp(-dt*8))
 followDistance=offset
}
stream();gl.uniform1f(loc('wet'),0);gl.uniform4f(loc('sightline'),0,0,1,0);gl.uniform4f(loc('eye'),co,si,eyeY,offset);gl.uniform1f(loc('phase'),clock)
gl.uniform4f(cam,cx,cz,2*scale/cw,2*scale/ch);gl.uniform2f(tilt,ca,sa);gl.uniform2f(loc('pixels'),W.width,W.height);gl.uniform2f(loc('hero'),...(g?g.p:[99,99]))
for(let j=0;j<4;j++){
 const f=g?.foes?.[j]
 gl.uniform2f(loc('feet['+j+']'),...(f?f.p:[-9999,-9999]))
}
let night=g?.free?fieldDusk(g.free.minutes):g?.night?1:home?.64:0
if(g?.free?.cellarSession)night=.88
else if(g?.free&&night>.58){const moon=moonField(dayNumber());night*=1-.085*moon.fraction}
const shower=home?.53:g.free?.cellarSession?0:g.free?seasonalRain(g.free.minutes):g.night?.23:g.rest?.12:g.stage>=1&&g.stage<3?1:.35
gl.uniform1f(loc('shower'),shower);gl.uniform1f(loc('countyDaylight'),countyDaylight(shower));gl.uniform1f(loc('foliageWind'),foliageWind(shower));const countyWind= isCountySandbox()&&!g.free.cellarSession?countyWindAt(g.free.minutes):null;gl.uniform2f(loc('foliageDirection'),countyWind?.x||0,countyWind?.z||0);gl.uniform1f(loc('groundMoisture'),isCountySandbox()?(g.free.cellarSession?0:groundMoisture(g.free.minutes)):-1);gl.uniform1f(loc('atmosphereQuality'),quality===1?1:0);gl.uniform1f(loc('polyAtlasReady'),polyAtlasReady?1:0);gl.uniform1f(loc('fourthAtlasReady'),fourthAtlasReady?1:0);gl.uniform1f(loc('fifthAtlasReady'),fifthAtlasReady?1:0);gl.uniform1f(loc('fenceMaskReady'),fenceMaskReady?1:0)
gl.uniform1f(loc('dusk'),night);gl.uniform2f(loc('visualAid'),sceneReadability(),sceneGrain());gl.uniform1f(loc('compactSolidCutaway'),solidCutawayValue());gl.uniform1f(loc('countyGroundTransition'),countyGroundTransition());gl.uniform1f(loc('countyEarthworks'),countyEarthworks());gl.uniform1f(loc('countyRainAA'),countyRainAA());gl.uniform1f(loc('countyTreeCutaway'),countyTreeCutaway());gl.uniform1f(loc('countyCanopyReveal'),countyCanopyReveal())
 const season=g?.free?countyLight(seasonForDay(dayNumber()),g.free.minutes,shower,night):ABSENTRenderPolish.palette.autumn
 gl.uniform3f(loc('seasonMist'),...season.mist);gl.uniform3f(loc('seasonSky'),...season.sky);gl.uniform1f(loc('seasonAmount'),g?.free?1:0)
gl.uniform1f(loc('porch'),g?.free&&porchOn(g.free)?1:0)
 const lamp=flashlightVisual(night);gl.uniform4f(loc('carriedLamp'),lamp.x,lamp.z,lamp.ranges[0],lamp.ranges[1]);gl.uniform2f(loc('carriedLampRight'),lamp.ranges[2],lamp.strength)
gl.uniform4f(loc('shelterHeat0'),...homeHeatInfo(firHomes[0]));gl.uniform4f(loc('shelterHeat1'),...homeHeatInfo(firHomes[1]))
const refugeLighting=countyRefugeLightInfo();gl.uniform4f(loc('refugeLamp'),...refugeLighting.lamp);gl.uniform4f(loc('refugeHeat'),...refugeLighting.heat);gl.uniform4f(loc('refugeDay'),...refugeLighting.day);gl.uniform2f(loc('refugeRoom'),...refugeLighting.room)
const underground=isCountySandbox()&&!!g.free.cellarSession
if(underground)gl.clearColor(.047,.060,.065,1);else gl.clearColor(.44-night*.17,.54-night*.25,.555-night*.165,1)
let reflect=reflectOK&&quality===1&&offset>0
function backdrop(m){
 gl.uniform1f(loc('mirror'),m);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 if(offset&&!underground){gl.uniform1f(loc('scenery'),3);draw(heavens)}
 // The southern tree line projects over Fir Street in isometric view.
 // Give it the same foreground cutaway as the surrounding county canopy.
 gl.uniform1f(loc('scenery'),g?.free&&cx< -15&&cz>1?2:1)
 if(Math.abs(cx)<90&&Math.abs(cz)<90){drawLand(m);gl.uniform1f(loc('scenery'),busShelterReadabilityActive(m)?2:1);draw(busShelterUpper);gl.uniform1f(loc('scenery'),g?.free&&cx< -15&&cz>1?2:1);if(home||!isCountySandbox()||!g.free.vehicle?.roadReady)draw(titleSedan);gl.uniform1f(loc('scenery'),2);draw(townGrove);if(!g?.free)draw(oldGrove)}
 gl.uniform1f(loc('scenery'),2)
 for(let tile of cells.values())if(Math.abs(tile.i*64-cx)<82&&Math.abs(tile.j*64-cz)<82&&visible(tile.i*64,tile.j*64,51))draw(tile.model)
 gl.uniform1f(loc('scenery'),0)
 drawFir()
}

let roof=sites.map(([x,z],i)=>{
 let hide=!home&&(follow?Math.max(Math.abs(x-cx),Math.abs(z-cz))<3.63||Math.max(Math.abs(x-cx-si*offset*ca),Math.abs(z-cz-co*offset*ca))<3.6:(Math.abs(x-cx)<4.7&&Math.abs(z-cz)<4.7||Math.abs((x-cx)-(z-cz))<6.3&&x+z-cx-cz>0&&x+z-cx-cz<8.7))
 return !hide})
let count=0,heroCount=0;if(!home){person(g.p,paint[g.coat]??paint[0],walking&&mode=='play',false,gaitAngle,true);heroCount=v.length/6;actors();groundModels();wildlifeModels();forageModels();homeHeatModels();cellarFruitModels();if(g.camp)box(-8,-9.94,1.42,.65,.44,.4,g.camp=='Clinic'?0xe55949:0x77a49b);if(g.power)box(-8,-10,2.1,3,.1,.18,0xffc16e)
if(isCountySandbox()){const d=countyDogPosition();if(d&&!g.free.cellarSession&&dist(g.p,d)<35&&visible(...d,1)){const pose=countyPennyVisual();countyPennyMesh(...d,g.free.penny?.joined?pose.angle:.25,pose)}}
else if(g.dog){let d=g.dog;penny(...d,Math.atan2(d[0]-g.p[0],d[1]-g.p[1]),dist(g.p,d)>1.45)}
else penny(18,4.98,.25,false)
if(g.result&&g.result!=='line')for(let j=0;j<6;j++)box(15+j*2.4,3.27,.16,.51,.23,.12,0xffdf85)
if(!roof[0]&&g.camp){
 for(let j=0;j<3;j++)box(-9+j*.43,-10,1.24,.37,.33,.24,g.camp==='Clinic'?0xe9dfd2:0xb6844a)
}
gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);if(v.length>staging.length)staging=new Float32Array(v.length*2)
 staging.set(v)
 gl.bufferData(gl.ARRAY_BUFFER,staging.subarray(0,v.length),gl.DYNAMIC_DRAW);count=v.length/6;v.length=0}
function characters(mainView=false){
 if(!count)return
 const mask=mainView&&viewOverlap()
 gl.uniform1f(loc('scenery'),-1)
 if(!mask)draw({b:dynamic,n:count})
 else{
  // The nearest layer alone should blend. Otherwise the back of the pack
  // and the jacket underneath it still obscure the threat.
  draw({b:dynamic,first:heroCount,n:count-heroCount})
  gl.colorMask(false,false,false,false)
  gl.drawArrays(gl.TRIANGLES,0,heroCount)
  gl.colorMask(true,true,true,true)
  gl.uniform4f(loc('sightline'),mask.x*ratio,(ch-mask.y)*ratio,.67*mask.r*ratio,mask.amount)
  gl.uniform1f(loc('scenery'),mask.box?-3:-2)
  gl.enable(gl.BLEND)
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  gl.drawArrays(gl.TRIANGLES,0,heroCount)
  gl.disable(gl.BLEND)
 }
 gl.uniform1f(loc('scenery'),0)
}
if(reflect){
 gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(0,0,rw,rh)
 gl.bindTexture(gl.TEXTURE_2D,blank);backdrop(1)
 buildings.forEach((o,i)=>{if(roof[i])draw(o)});characters()
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W.width,W.height)
}
const aa=ensureFXAA();fxaaActive=!!aa
if(aa){gl.bindFramebuffer(gl.FRAMEBUFFER,aa.target);gl.viewport(0,0,W.width,W.height)}
gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,reflect?glass:blank)
gl.uniform1f(loc('wet'),reflect?1:0)
backdrop(0);buildings.forEach((o,i)=>{if(roof[i])draw(o)});characters(true)
if(aa){finishFXAA(aa);gl.bindTexture(gl.TEXTURE_2D,reflect?glass:blank)}

c.clearRect(0,0,cw,ch)
for(let [x,z,h] of lights){let [a,b,r]=project(x,z,h);if(r&&r<420)glow(a,b,r*.89,'#ffd38985')}
if(follow||home){
 let sky=c.createLinearGradient(0,0,0,ch*.33)
 sky.addColorStop(0,'#1a354665');sky.addColorStop(1,'#a0b7b400')
 c.fillStyle=sky;c.fillRect(0,0,cw,ch*.33)
}
if(g?.escape){
 for(const x of [-8.89,-7.11]){
  const [a,b,r]=project(x,-4.55,2.02)
  if(r>0&&r<380&&g.p[1]>-4.7)glow(a,b,r*.61,'rgba(255,190,73,.49)')
 }
}
if(g?.night){
 let blink=.5+.5*Math.sin(clock*4)
 let [a,b,r]=project(26,5.38,1.58);if(r>0&&r<370)glow(a,b,r*.4,'rgba(255,75,31,'+(.33+.28*blink)+')')
}
if(!home&&mode=='play'){if(path.length){c.fillStyle='#ffda96';for(let i=0;i<path.length;i+=2){let [x,y]=project(...path[i],.32);if(x>=0&&y>=0){c.beginPath();c.arc(x,y,3.5,0,Math.PI*2);c.fill()}}}
let i=goal(),mark=g.infiltrate?[8,-5.9,'CLINIC']:g.escape?[-8,-5.9,'DINER']:g.pin!=null?districts[g.pin]:g.free?(countyRoomBearing()||bagRoute()||supplyWaypoint()):dist(g.p,[0,0])>38?[...crate(),g.found[here().key]?'CACHE ✓':'CACHE']:points[i]
 if(g.pin!=null&&dist(g.p,mark)<4)g.pin=null
 if(g.free?.bearing!=null&&mark&&dist(g.p,mark)<2.1)delete g.free.bearing
 if(g.free?.roomBearing!=null&&mark&&dist(g.p,mark)<1.15){clearCountyBearing();path=[];save()}
 if(g.free?.supplyBearing&&['SUPPLY','SHELTER'].includes(mark?.[2])&&dist(g.p,mark)<1.2){clearSupplyBearing();path=[];save()}
 if(g.free?.supplyBearing?.kind==='penny'&&(!validPennyBearing()||countyDogNear())){clearPennyBearing();mark=null;save()}
 if(mark&&!g.free?.cellarSession&&(!g.drill||g.escape||g.infiltrate)){
 let [x,z,n]=mark,dx=x-g.p[0],dz=z+(mark===points[i]&&i<4?3:0)-g.p[1],ang=Math.atan2(dx*co-dz*si,-dx*si-dz*co)
 let u=cw*.5,w=ch<500?124:Math.max(132,Math.min(154,ch*.18))
 c.fillStyle='#112021ed';c.fillRect(u-82,w-18,164,28);c.save();c.translate(u-53,w-4);c.rotate(ang);text('↑',0,6,20,'#ffbd82');c.restore();text(n+' '+Math.round(Math.hypot(dx,dz))+'m',u+7,w,13,'#ffc385')
}
if(g.wound>0){c.strokeStyle='rgba(192,39,22,'+g.wound+')';c.lineWidth=38;c.strokeRect(0,0,cw,ch)}
}
let indoors=g&&weatherSheltered()
const rain=indoors?0:shower
if(wind){
 const target=(voiceHowl?.playing()||linePlayer&&!linePlayer.paused)?.012:(.025+rain*.05)*countyAcousticProfile().wind
 if(isCountySandbox())wind.gain.value+=(target-wind.gain.value)*Math.min(1,dt*7);else wind.gain.value=target
}
if(!home&&g?.free&&walking&&running()&&rain<.25&&particleReady()&&quality===1){const [px,py,r]=project(...g.p,.10);if(r>0){c.save();c.globalAlpha=.18;c.drawImage(particleAtlas,64,0,64,64,px-13,py-8,26,16);c.restore()}}
if(rain){
 const windLean=countyWind?(countyWind.x*co-countyWind.z*si)*(.14+.20*countyWind.strength):null
 const lean=windLean==null?-(.175+.079*Math.sin(clock*.77)+.045*Math.sin(clock*1.8))*(co-.45*si):windLean*(.86+.14*Math.sin(clock*.77))
 rainLayer(visibleRain(rain),lean,false);rainLayer(visibleRain(rain),lean,true)
}
if(mode!=='play')paintAfter=Math.max(now,performance.now())+(!g||mode==='story'?50:160)
requestAnimationFrame(frame)}
// Stream square 64 m cells around the camera. All locations use metres.
const districts=[
[0,0,'Four Corners','June marked the diner on every road atlas.'],
[-512,256,'Orchard','Someone carved the names of six missing drivers into a crate.'],
[768,-256,'Signal Hill','The tower still repeats a dispatch from tomorrow.'],
[256,1024,'South Mill','Fresh boot prints lead out of the sawdust. None lead in.'],
[-1536,-768,'Mercy Field','The last ambulance crew left a list of empty houses.'],
[1536,768,'Ash Freight','Every delivery was signed for by the same dead man.'],
[2048,-1792,'Nine Pines','Dad’s shift card has a second punch, six hours after the funeral.'],
[-2048,1792,'Red Hollow','A woman on the radio wants to know if June still has the original tape.'],
[-256,-2048,'Coldwater','A dog’s brass tag hangs from the dispatch mast. It reads PENNY.']]
// Each named county site has a concrete, finite original interior in sandbox.
const countyRooms={
 1:{roofed:true,name:'Orchard packing shed',wall:0x74664b,material:MAT.peelingWood,floor:MAT.wornWood,fixtures:[['Produce crates',{food:2,water:1}],['Tool cupboard',{scrap:1,parts:1}]]},
 2:{roofed:true,name:'Signal Hill service hut',wall:0x53676a,material:MAT.corrugated,floor:MAT.wornConcrete,fixtures:[['Service desk',{parts:2}],['Drinking station',{water:2,food:1}],['Relay wall locker',{parts:1}]],wallLocker:0x546568},
 3:{name:'South Mill workshop',wall:0x655642,material:MAT.boards,floor:MAT.wornWood,fixtures:[['Workshop bench',{scrap:2,parts:1}],['Lunch cabinet',{food:2}]]},
 4:{roofed:true,name:'Mercy Field aid station',wall:0x8c9590,material:MAT.plaster,floor:MAT.wornTile,fixtures:[['Medicine cabinet',{kits:2}],['Staff table',{water:1,food:1}],['Emergency wall cabinet',{kits:1}]],wallLocker:0x81958c},
 5:{name:'Ash Freight dispatch office',wall:0x6f5847,material:MAT.corrugated,floor:MAT.wornConcrete,fixtures:[['Dispatch counter',{parts:1,scrap:1}],['Freight crate',{food:1,water:2}]]},
 6:{roofed:true,name:'Nine Pines forester hut',wall:0x6a623f,material:MAT.peelingWood,floor:MAT.wornWood,fixtures:[['Ration chest',{food:2,water:1}],['Maintenance rack',{scrap:2}]]},
 7:{name:'Red Hollow caretaker room',wall:0x79584e,material:MAT.plaster,floor:MAT.wornTile,fixtures:[['Pantry shelves',{food:2}],['First-aid drawer',{kits:1,water:1}]]},
 8:{roofed:true,name:'Coldwater boathouse',wall:0x48636c,material:MAT.boards,floor:MAT.wornWood,fixtures:[['Fishing locker',{scrap:1,parts:1}],['Dry cabinet',{water:2,food:1}],['Boathouse wall locker',{water:1}]],wallLocker:0x647b78}
}
const cells=new Map()
let countyGeometryMode=null,countyGeometryOwner=null,countyRoofCutSite=null,countyRevealSite=null
function countyRoomAt(site){
 const d=districts[site],r=countyRooms[site]
 if(!d||!r)return null
 const info=cellInfo(d[0]/64,d[1]/64),x=d[0]-Math.sign(info.x-d[0])*10,z=d[1]+13
 const patched=!r.roofed&&isCountySandbox()&&g.free.countyRoofs?.[site]===true
 return {...r,roofed:!!r.roofed||patched,patched,site,x,z,front:z-4.5,spots:[[x-1.55,z+.75],[x+1.55,z+2.45],...(r.wallLocker?[[x+2.22,z-1.3]]:[])]}
}
function countyRoomZone(site,x,z,pad=0){
 const r=countyRoomAt(site);return !!r&&Math.abs(r.x-x)<2.5+pad&&Math.abs(r.z-z)<4.5+pad
}
// County doors use a separate sparse save ledger. Previously created rooms
// and older checkpoints default to open doors, so no upgrade traps a body.
function countyDoorState(r){
 const d=g.free?.countyDoors?.[r.site],wear=Math.max(0,Math.min(3,Math.floor(Number(d?.wear)||0)))
 return {closed:!!d?.closed&&wear<3,wear,broken:wear>=3}
}
// Alternate service entrances at three specific county buildings.
function countyHatchPoint(r){return [1,5,8].includes(r?.site)?[r.x-2.4,r.z+2.55]:null}
function countyHatchState(r){
 const state=g.free?.countyHatches?.[r.site],wear=Math.max(0,Math.min(3,Math.floor(Number(state?.wear)||0)))
 return {open:!!state?.open||wear>=3,wear,broken:wear>=3}
}
function countyHatchFocus(p=g?.p){
 if(!p||!isCountySandbox()||g.free.cellarSession)return null
 const r=countyRoomAt(here(p).site),at=countyHatchPoint(r)
 return at&&Math.abs(p[0]-at[0])<1.25&&Math.abs(p[1]-at[1])<1.02?r:null
}
function countyHatchOccupied(r){
 const [x,z]=countyHatchPoint(r)
 return [g,...(g.foes||[])].some(o=>o?.hp&&Math.abs(o.p[0]-x)<.52&&Math.abs(o.p[1]-z)<1.02)
}
function countyHatchWrite(r,open,wear){
 (g.free.countyHatches??={})[r.site]={open:!!open,wear};refreshCountyRoom(r.site)
}
function countyHatchNoise(r,radius){
 const [x,z]=countyHatchPoint(r);fx('rustle')
 for(const f of g.foes||[])if(f.hp&&dist(f.p,[x,z])<radius){f.sound=[x+(f.p[0]>x?.4:-.4),z];f.way=null}
}
function countyHatchMenu(r){
 if(!r||countyHatchFocus()?.site!==r.site)return play()
 const b=g.free,s=countyHatchState(r),inside=countyRoomZone(r.site,...g.p,-.21),current=()=>g.free===b&&countyHatchFocus()?.site===r.site
 const available=()=>current()&&!countyHatchOccupied(r),safe=()=>available()&&shelterQuiet()
 const rows=[['Step away',play]]
 if(s.broken)rows.push(['Restore side hatch · 2 scrap · 30 min',inside&&safe()&&g.scrap>=2?()=>{
  if(!safe()||!countyRoomZone(r.site,...g.p,-.21)||!countyHatchState(r).broken||g.scrap<2)return countyHatchMenu(r)
  g.scrap-=2;advanceField(30);countyHatchWrite(r,false,0);countyHatchNoise(r,10);fieldLog(r.name+' · Restored the side hatch.');save();play()
 }:null])
 else if(s.open)rows.push(['Slide hatch shut',available()?()=>{
  const d=countyHatchState(r);if(!available()||d.broken||!d.open)return countyHatchMenu(r)
  countyHatchWrite(r,false,d.wear);countyHatchNoise(r,3);fieldLog(r.name+' · Shut side hatch.');save();play()
 }:null])
 else rows.push(['Slide hatch open from inside',inside&&available()?()=>{
  const d=countyHatchState(r);if(!available()||!countyRoomZone(r.site,...g.p,-.21)||d.open)return countyHatchMenu(r)
  countyHatchWrite(r,true,d.wear);countyHatchNoise(r,4);fieldLog(r.name+' · Opened side hatch.');save();play()
 }:null])
 show('house','<small>'+r.name+'</small><h2>Side service hatch</h2><p>'+(s.broken?'Splintered · opening cannot close':s.open?'Open · use the gap to enter or leave':'Shut · '+(3-s.wear)+'/3 impacts remaining')+'</p><p>Open from inside and return through the same real opening. A closed hatch is not an indestructible barrier. Keep the opening clear, and shut or repair it before using the room as shelter.</p>',rows)
}
function countyHatchBreach(f,dt){
 if(!isCountySandbox())return false
 const r=!g.free.cellarSession&&f.hp&&f.alert&&f.seen?countyRoomAt(here(f.p).site):null,at=countyHatchPoint(r)
 if(!at||countyHatchState(r).open||Math.abs(f.p[0]-at[0])>1.25||Math.abs(f.p[1]-at[1])>1.04||((f.p[0]-at[0])*(f.seen[0]-at[0])>0&&dist(f.seen,at)>1.1)){if(f.hatchPound)delete f.hatchPound;return false}
 f.angle=Math.atan2(f.p[0]-at[0],f.p[1]-at[1]);f.hatchPound=(f.hatchPound||0)+dt;f.uncoil=Math.max(0,1-Math.abs(.7-f.hatchPound)*4)
 if(f.hatchPound>=.85){f.hatchPound=0;fx('impact',f);const damage=countyHatchState(r).wear+1;countyHatchWrite(r,damage>=3,damage)
  if(damage>=3){f.way=null;f.seen=[at[0]+Math.sign(at[0]-f.p[0])*1.1,at[1]];f.checking=false;fieldLog(r.name+' · Side hatch gave way.')}save()}
 return true
}
function countyDoorFocus(p=g?.p){
 if(!p||!isCountySandbox()||g.free.cellarSession)return null
 const r=countyRoomAt(here(p).site)
 return r&&Math.abs(p[0]-r.x)<1.45&&Math.abs(p[1]-r.front)<1.55?r:null
}
function countyDoorOccupied(r,close=true){
 const x=r.x+(close?0:-.77),z=r.front+(close?0:.77)
 return [g,...(g.foes||[])].some(o=>o?.hp&&Math.abs(o.p[0]-x)<(close?1.08:.45)&&Math.abs(o.p[1]-z)<(close?.52:1.08))
}
function countyDoorBrace(r,b=g.free){return countyDoorState(r).broken?0:Math.max(0,Math.min(2,Math.floor(Number(b.countyDoorBraces?.[r.site])||0)))}
function countyDoorBraceWrite(r,remaining){
 const b=g.free,ledger=b.countyDoorBraces??={}
 if(remaining>0)ledger[r.site]=Math.min(2,remaining);else delete ledger[r.site]
 refreshCountyRoom(r.site)
}
function countyDoorWrite(r,closed,wear){
 (g.free.countyDoors??={})[r.site]={closed:!!closed&&wear<3,wear}
 if(wear>=3&&g.free.countyDoorBraces)delete g.free.countyDoorBraces[r.site]
 refreshCountyRoom(r.site)
}
function countyDoorNoise(r,radius){
 const p=[r.x,r.front];fx('rustle')
 for(const f of g.foes||[])if(f.hp&&dist(f.p,p)<radius){
  f.sound=[p[0],p[1]+Math.sign(f.p[1]-p[1])*.58];f.way=null
 }
}
function countyDoorMenu(r){
 if(!r||countyDoorFocus()?.site!==r.site)return play()
 const state=countyDoorState(r),occupied=countyDoorOccupied(r,!state.closed),inside=countyRoomZone(r.site,...g.p,-.21)
 const owner=g,current=()=>g===owner&&countyDoorFocus()?.site===r.site
 const workSafe=()=>current()&&countyRoomZone(r.site,...g.p,-.21)&&!countyDoorOccupied(r)&&!countyDoorOccupied(r,false)&&shelterQuiet()
 const rows=[['Step away',play]]
 const interact=(close)=>{const d=countyDoorState(r);if(!current()||d.broken||d.closed===close||countyDoorOccupied(r,close))return countyDoorMenu(r)
  countyDoorWrite(r,close,d.wear);uiClip('door-creak','mp3');countyDoorNoise(r,close?4:3);fieldLog(r.name+' · '+(close?'Closed':'Opened')+' door.');save();play()
 }
 if(!state.broken)rows.push([occupied?(state.closed?'Step clear to open':'Step clear to close'):state.closed?'Open door':'Close door',!occupied?()=>interact(!state.closed):null])
 if(inside&&(state.broken||state.wear>0)){
  const restore=state.broken,cost=restore?2:1,minutes=restore?30:15,safe=workSafe()&&g.scrap>=cost
  rows.push([(restore?'Restore door':'Repair door')+' · '+cost+' scrap · '+minutes+' min',safe?()=>{
   const before=countyDoorState(r);if(!workSafe()||g.scrap<cost||restore!==before.broken||!before.wear)return countyDoorMenu(r)
   g.scrap-=cost;advanceField(minutes);countyDoorWrite(r,restore?false:before.closed,0);countyDoorNoise(r,12);fieldLog(r.name+' · '+(restore?'Restored':'Repaired')+' door.');save();play()
  }:null])
 }
 const brace=countyDoorBrace(r)
 if(inside&&state.closed&&!state.broken&&brace<2){
  const fit=()=>workSafe()&&countyDoorState(r).closed&&!countyDoorState(r).broken&&countyDoorBrace(r)<2&&g.scrap>=1&&g.parts>=1&&canAffordRest(20)
  rows.push([(brace?'Renew door reinforcement':'Fit door reinforcement')+' · 1 scrap + 1 fuse · 20 min',fit()?()=>{
   if(!fit()||countyDoorBrace(r)!==brace)return countyDoorMenu(r)
   g.scrap--;g.parts--;advanceField(20);countyDoorBraceWrite(r,2);countyDoorNoise(r,9);fieldLog(r.name+' · Fitted fictional door reinforcement.');save();countyDoorMenu(r)
  }:null])
 }
 const status=state.broken?'Splintered frame · cannot close':state.closed?'Shut · '+(3-state.wear)+'/3 impacts remaining':'Open · '+(3-state.wear)+'/3 impacts remaining'
 show('house','<small>'+r.name+'</small><h2>Door</h2><p>'+status+(brace?'<br>Reinforcement · '+brace+'/2 additional impacts':'')+'</p><p>'+(inside?'Repair work requires a clear opening, scrap and a quiet area.':'A weak door buys time but is not a permanent defence.')+'</p>',rows)
}
// Existing infected awareness drives hits; no knowledge of an unobserved survivor.
function countyDoorBreach(f,dt){
 if(!isCountySandbox())return false
 const r=!g.free.cellarSession&&f.hp&&f.alert&&f.seen?countyRoomAt(here(f.p).site):null
 if(!r||!countyDoorState(r).closed||Math.abs(r.x-f.p[0])>1.02||Math.abs(r.front-f.p[1])>1.25||((f.seen[1]-r.front)*(f.p[1]-r.front)>0&&dist(f.seen,[r.x,r.front])>1.1)){if(f.countyPound)delete f.countyPound;return false}
 f.angle=Math.atan2(f.p[0]-r.x,f.p[1]-r.front)
 f.countyPound=(f.countyPound||0)+dt;f.uncoil=Math.max(0,1-Math.abs(.7-f.countyPound)*4)
 if(f.countyPound>=.85){
  f.countyPound=0;fx('impact',f);const brace=countyDoorBrace(r)
  if(brace>0){countyDoorBraceWrite(r,brace-1);if(brace===1)fieldLog(r.name+' · Door reinforcement gave way; the door still holds.');save();return true}
  const damage=countyDoorState(r).wear+1
  countyDoorWrite(r,damage<3,damage)
  if(damage>=3){f.way=null;f.seen=[r.x,r.front+Math.sign(r.front-f.p[1])*1.1];f.checking=false;fieldLog(r.name+' · Door gave way.')}
  save()
 }
 return true
}
// Some rooms retain a complete roof; the others remain visibly ruined.
function countyRoomInterior(p=g?.p){
 if(!p||!isCountySandbox()||g.free.cellarSession)return null
 const r=countyRoomAt(here(p).site)
 return r&&countyRoomZone(r.site,...p,-.21)?r:null
}
function countyWeatherCovered(p=g?.p){return !!countyRoomInterior(p)?.roofed}
function countyRestReason(r,minutes){
 if(countyRoomInterior()?.site!==r.site)return 'Move inside first'
 if(!r.roofed)return 'Roof damaged · exposed to weather'
 if(!countyDoorState(r).closed)return 'Close or restore the door first'
 if(countyHatchPoint(r)&&countyHatchState(r).open)return 'Close or restore the side hatch first'
 if(!shelterQuiet())return 'Clear nearby danger first'
 if(!canAffordRest(minutes))return 'Eat or drink first'
 return ''
}
function countyCotPoint(r){return [r.x-1.83,r.z-1.75]}
function countyCotNear(r){return countyRoomInterior()?.site===r.site&&dist(g.p,countyCotPoint(r))<1.65}
function countyCotRate(r,b=g.free){return isCountySandbox()&&b.countyCots?.[r.site]&&countyCotNear(r)?1.25:1}
function countyCotFitReady(r,b){
 if(!isCountySandbox()||g.free!==b||!r.roofed||b.countyCots?.[r.site]||!countyCotNear(r)||countyRestReason(r,25)||g.scrap<1||clothIds().length<2)return false
 const [x,z]=countyCotPoint(r)
 return Math.abs(g.p[0]-x)>.58||Math.abs(g.p[1]-z)>1.04
}
function countyCotFit(r,b){
 if(!countyCotFitReady(r,b))return countyRoomMenu(r)
 const ids=clothIds().slice(0,2);g.scrap--;for(const id of ids)delete b.kit.items[id];recalcKit();advanceField(25)
 ;(b.countyCots??={})[r.site]=true;refreshCountyRoom(r.site);fieldLog(r.name+' · Fitted a temporary roadside cot.');save();countyRoomMenu(r)
}
const countyWaterCapacity=3,countyFilterCapacity=3
function countyFilterLeft(w){return w?.filter?Math.max(0,countyFilterCapacity-Math.max(0,Math.floor(Number(w.used)||0))):0}
function countyWaterCount(w){return Math.max(0,Math.min(countyWaterCapacity,Math.floor(Number(w?.count)||0)))}
function countyWaterPoint(r){return [r.x+2.16,r.z-2.72]}
function countyWaterAccess(r,b){return isCountySandbox()&&g.free===b&&r.roofed&&countyRoomInterior()?.site===r.site&&dist(g.p,countyWaterPoint(r))<1.75&&shelterQuiet()}
function countyWaterMenu(r){
 if(!isCountySandbox()||countyRoomInterior()?.site!==r.site||!r.roofed)return play()
 const b=g.free,w=b.countyWater?.[r.site],at=()=>countyWaterAccess(r,b),build=()=>at()&&!countyRestReason(r,25),back=()=>countyWaterMenu(r),rows=[['Back to shelter',()=>countyRoomMenu(r)],['Resume',play]]
 if(!w)rows.push(['Fit road collector · 2 scrap + 1 cloth · 25 min',build()&&g.scrap>=2&&clothIds().length?()=>{
  if(!build()||b.countyWater?.[r.site]||g.scrap<2||!clothIds().length)return back()
  g.scrap-=2;delete b.kit.items[clothIds()[0]];recalcKit();advanceField(25);(b.countyWater??={})[r.site]={count:0};refreshCountyRoom(r.site);fieldLog(r.name+' · Fitted a small roadside rain collector.');save();back()
 }:null])
 else{
  const valid=()=>at()&&b.countyWater?.[r.site]===w
  rows.push(['Draw untreated portion · 5 min',valid()&&countyWaterCount(w)>0?()=>{
   if(!valid()||!countyWaterCount(w))return back()
   w.count=countyWaterCount(w)-1;b.kit.items['road-raw'+ ++b.kit.serial]={type:'raw',place:'pack',left:0};recalcKit();refreshCountyRoom(r.site);advanceField(5);fieldLog(r.name+' · Drew one untreated roadside portion.');save();back()
  }:null])
  if(!w.filter)rows.push(['Fit road game filter · 1 scrap + 1 cloth · 25 min',valid()&&build()&&g.scrap>0&&clothIds().length?()=>{
   if(!valid()||!build()||w.filter||g.scrap<1||!clothIds().length)return back()
   g.scrap--;delete b.kit.items[clothIds()[0]];recalcKit();advanceField(25);w.filter=true;w.used=0;refreshCountyRoom(r.site);fieldLog(r.name+' · Fitted a small fictional road game filter.');save();panelTabs['road-water-shell']=1;back()
  }:null])
  else{
   rows.push(['Treat stored portion · 15 min',valid()&&countyWaterCount(w)>0&&countyFilterLeft(w)>0?()=>{
    if(!valid()||!countyWaterCount(w)||!countyFilterLeft(w))return back()
    w.count=countyWaterCount(w)-1;w.used=(w.used||0)+1;g.water++;refreshCountyRoom(r.site);advanceField(15);fieldLog(r.name+' · Treated one actual stored game water portion.');save();back()
   }:null])
   rows.push(['Treat carried untreated portion · 15 min',valid()&&rawBottles().length&&countyFilterLeft(w)>0?()=>{
    const id=rawBottles()[0];if(!valid()||!id||!countyFilterLeft(w))return back()
    delete b.kit.items[id];recalcKit();w.used=(w.used||0)+1;g.water++;refreshCountyRoom(r.site);advanceField(15);fieldLog(r.name+' · Treated one actual carried game water portion.');save();back()
   }:null])
   rows.push(['Service road filter · 1 cloth · 20 min',valid()&&build()&&countyFilterLeft(w)<countyFilterCapacity&&clothIds().length?()=>{
    if(!valid()||!build()||countyFilterLeft(w)>=countyFilterCapacity||!clothIds().length)return back()
    delete b.kit.items[clothIds()[0]];recalcKit();advanceField(20);w.used=0;refreshCountyRoom(r.site);fieldLog(r.name+' · Serviced the finite game filter.');save();back()
   }:null])
  }
 }
 if(!w)panelTabs['road-water-shell']=2
 const cards='<div class="base-summary"><div><small>Untreated</small><strong>'+countyWaterCount(w)+'/'+countyWaterCapacity+'</strong></div><div><small>Filter</small><strong>'+(w?.filter?countyFilterLeft(w)+'/3':'—')+'</strong></div><div><small>Pack untreated</small><strong>'+rawBottles().length+'</strong></div><div><small>Clean water</small><strong>'+g.water+'</strong></div></div>'
 show('pack','<small>'+r.name+' · Local provisions</small><h2>Road rain collector</h2>'+cards+'<details class="base-context"><summary>'+(at()?'At the right-wall collection point':'Approach the right wall')+'</summary><p>'+(w?'Next scheduled rain · '+(countyWaterCount(w)<countyWaterCapacity?'one untreated portion':'full'):'Fit a collector from inside this actual secured roofed room.')+'</p><p>Each fitted collector catches one portion at the existing game rain event, up to three. An optional fictional local filter treats a real stored or carried untreated portion and consumes one of its three charges. The filter requires actual material to service. No automatic clean water or extra rain. These are fictional game mechanics, not real water-treatment instructions.</p></details>',rows,'',{shell:'road-water-shell',tabs:true,groups:[{title:'Collect',kind:'house-water-collect',match:s=>s.startsWith('Draw untreated')},{title:'Treat',kind:'house-water-projects',match:s=>s.startsWith('Treat ')},{title:'Projects',kind:'house-water-projects',match:s=>/^(Fit road|Service road)/.test(s)},{dock:true,match:()=>true}]})
}

function collectCountyRain(b){
 for(const [raw,w] of Object.entries(b.countyWater||{})){
  const site=Number(raw),r=countyRoomAt(site)
  if(!r?.roofed||!w||countyWaterCount(w)>=countyWaterCapacity)continue
  w.count=countyWaterCount(w)+1;refreshCountyRoom(site);fieldLog(r.name+' · One untreated roadside rain portion collected.')
 }
}
const countyRoofCost={scrap:3,parts:1,cloth:2,minutes:60}
function countyRoofRepairReason(site,b){
 const r=countyRoomAt(site),c=countyRoofCost
 if(!isCountySandbox()||g.free!==b||!r||countyRoomInterior()?.site!==site)return 'Move inside this room first'
 if(r.roofed)return 'Roof already sheltered'
 if(!countyDoorState(r).closed||countyHatchPoint(r)&&countyHatchState(r).open)return 'Secure the openings first'
 if(!shelterQuiet())return 'Clear nearby danger first'
 if(!canAffordRest(c.minutes))return 'Eat or drink first'
 if(g.scrap<c.scrap||g.parts<c.parts||clothIds().length<c.cloth)return 'Need 3 scrap, 1 fuse and 2 cloth'
 return ''
}
function countyRoofRepairQuote(r,b){
 const site=r.site,c=countyRoofCost,ids=clothIds().slice(0,c.cloth),items=ids.map(id=>b.kit.items[id])
 const back=()=>countyRoomMenu(countyRoomAt(site)),valid=()=>g.free===b&&!countyRoofRepairReason(site,b)&&ids.length===c.cloth&&ids.every((id,i)=>b.kit.items[id]===items[i]&&clothIds().includes(id))
 if(!valid())return back()
 show('house','<small>'+r.name+' · Road refuge project</small><h2>Mend the roof</h2><p>Repair the damaged roof with salvaged material. Until the work is complete the room is exposed to the weather.</p><p>3 scrap · 1 fuse · 2 cloth · 60 min<br>'+timePreview(c.minutes,false,false,1)+'</p><p>Creates a genuine sheltered refuge, not a permanent claim. The door and any side hatch must still be shut for rest.</p>',[['Back to shelter',back],['Mend roof · 60 min',()=>{
  if(!valid())return back()
  g.scrap-=c.scrap;g.parts-=c.parts;for(const id of ids)delete b.kit.items[id];recalcKit()
  advanceField(c.minutes);(b.countyRoofs??={})[site]=true;(b.countyVisits??={})[site]=true
  countyRoofCutSite=site;refreshCountyRoom(site);countyDoorNoise(countyRoomAt(site),9)
  fieldLog(r.name+' · Patched the roof with salvaged materials.');save();back()
 }],['Resume',play]])
}
const countyStoveDuration=90
function countyStovePoint(r){return [r.x+1.91,r.z+.12]}
function countyStoveNear(r){return !!r&&countyRoomInterior()?.site===r.site&&dist(g.p,countyStovePoint(r))<1.72}
function countyStoveSecure(r,b=g.free){return isCountySandbox()&&g.free===b&&!!r?.roofed&&countyDoorState(r).closed&&(!countyHatchPoint(r)||!countyHatchState(r).open)}
function countyStoveAccess(r,b){return countyStoveNear(r)&&countyStoveSecure(countyRoomAt(r.site),b)&&shelterQuiet()}
function countyStoveOccupied(r){
 const [x,z]=countyStovePoint(r)
 return [g,...(g.foes||[])].some(o=>o?.hp&&Math.abs(o.p[0]-x)<.52&&Math.abs(o.p[1]-z)<.61)
}
function countyStoveLeft(r,b=g.free){return Math.max(0,(Number(b.countyStoves?.[r.site]?.until)||0)-b.minutes)}
function countyStovePowered(r,minutes=1,b=g.free){return countyStoveAccess(r,b)&&countyStoveLeft(r,b)+1e-7>=minutes}
function countyStoveMenu(r){
 r=countyRoomAt(r.site)
 if(!isCountySandbox()||!r?.roofed||countyRoomInterior()?.site!==r.site)return play()
 const b=g.free,stove=b.countyStoves?.[r.site],c=countyStoveAccess,back=()=>countyStoveMenu(r),rows=[['Back to shelter',()=>countyRoomMenu(r)],['Resume',play]]
 const at=()=>g.free===b&&c(r,b),fit=()=>at()&&!b.countyStoves?.[r.site]&&!countyStoveOccupied(r)&&canAffordRest(25)&&g.scrap>=2&&g.parts>0
 if(!stove){rows.push(['Fit road stove · 2 scrap + 1 fuse · 25 min',fit()?()=>{
  if(!fit())return back()
  g.scrap-=2;g.parts--;advanceField(25);(b.countyStoves??={})[r.site]={until:0};refreshCountyRoom(r.site);fieldLog(r.name+' · Fitted a finite fictional road cooking station.');save();back()
 }:null]);panelTabs['road-cook-shell']=1}
 else{
  const ready=()=>at()&&b.countyStoves?.[r.site]===stove,heat=minutes=>ready()&&countyStovePowered(r,minutes,b)
  if(countyStoveLeft(r,b)>1e-7)rows.push(['Stop stove · discard remaining run',ready()?()=>{
   if(!ready()||countyStoveLeft(r,b)<=1e-7)return back();stove.until=b.minutes;fieldLog(r.name+' · Stopped the road stove.');save();back()
  }:null])
  else rows.push(['Start stove · 1 sealed can · 90 min',ready()&&fuelIds().length&&canAffordRest(5)?()=>{
   const id=fuelIds()[0];if(!ready()||countyStoveLeft(r,b)>1e-7||!id||!canAffordRest(5))return back()
   delete b.kit.items[id];recalcKit();advanceField(5);stove.until=b.minutes+countyStoveDuration;countyDoorNoise(r,6);fieldLog(r.name+' · Started the finite road stove.');save();back()
  }:null])
  rows.push(['Prepare fish',heat(skillMinutes('cooking',20))?()=>cookFish(null,r):null])
  rows.push(['Cook hot pot · 1 tin + 1 fresh crop + 1 water · 15 min',heat(15)&&g.food&&g.water&&cookedTin().length?()=>prepareHotPotAt(()=>heat(15),back,r.name):null])
  rows.push(['Seal fruit ration · 2 fruit + 1 scrap + 1 water · 20 min',fruitPreserveReady(heat)?()=>preservePackedFruit(heat,back,r.name):null])
  rows.push(['Dry clothing · '+Math.round(clothingWetness())+'% wet · 20 min',heatDryReady(heat)?()=>heatDryQuote(heat,back,r.name):null])
 }
 const detail=countyStoveNear(r)?countyStoveSecure(r,b)?'At the cooking point':'Secure the openings first':'Approach the right-wall cooking point'
 show('gear','<small>'+r.name+' · Local cookery and warmth</small><h2>Road kitchen</h2><div class="base-summary"><div><small>Heat</small><strong>'+(stove?Math.ceil(countyStoveLeft(r,b))+'m':'—')+'</strong></div><div><small>Fuel</small><strong>'+fuelIds().length+'</strong></div><div><small>Water</small><strong>'+g.water+'</strong></div></div><p>'+detail+'</p><p>Use actual saved fuel and existing recipes. Heat runs down with the game clock, including while away. No free food, fuel or private claim. These are fictional game abstractions, not real stove instructions.</p>',rows,'',{...houseCookLayout,shell:'road-cook-shell',groups:houseCookLayout.groups.map(group=>group.kind==='house-cook-stove'?{...group,match:s=>/^(Fit road stove|Start stove|Stop stove)/.test(s)}:group)})
}
// A fitted regional cot supports longer sleep, subject to the same actual
// local safety, needs, warmth and clock integration as ordinary shelter rest.
function countySleepOptions(b=g.free){
 const rows=[120,240,360].map(minutes=>({minutes,label:'Sleep '+minutes/60+' hours'}))
 const current=b.minutes%1440
 for(const [at,label] of [[360,'Wake at dawn'],[1110,'Wake at dusk']]){
  const minutes=(at-current+1440)%1440
  if(minutes<=60||minutes>360+1e-7)continue
  const same=rows.find(r=>Math.abs(r.minutes-minutes)<1e-7)
  if(same)same.label+=' · '+label
  else rows.push({minutes,label})
 }
 return rows.sort((a,c)=>a.minutes-c.minutes)
}
function countySleepReason(r,b,minutes){
 if(!isCountySandbox()||g.free!==b||countyRoomInterior()?.site!==r.site)return 'Move inside this refuge first'
 if(!b.countyCots?.[r.site]||!countyCotNear(r))return 'Approach a fitted road cot'
 if(minutes<=60||minutes>360+1e-7)return 'Choose two to six hours or a nearby alarm'
 return countyRestReason(countyRoomAt(r.site),minutes)
}
function countySleepVitals(b=g.free){return {fatigue:Number(b.fatigue)||0,cold:strainLevel(b.coldStrain),wet:clothingWetness(b),hunger:g.hunger,thirst:g.thirst,tension:fieldTension(b)}}
function countySleepSummary(r,record){
 const back=()=>countyRoomMenu(countyRoomAt(r.site))
 if(!record||!record.before||!record.after)return back()
 const stat=(key,label)=>'<div><small>'+label+'</small><strong>'+Math.round(Number(record.before[key])||0)+'% → '+Math.round(Number(record.after[key])||0)+'%</strong></div>'
 show('alarm','<small>'+r.name+' · Last road sleep</small><h2>How you woke</h2><p>Day '+(1+Math.floor(record.end/1440))+' · '+clockLabel(record.end%1440)+' · '+Math.round(record.end-record.start)+' min elapsed</p><div class="base-summary sleep-summary">'+stat('fatigue','Fatigue')+stat('cold','Cold strain')+stat('wet','Wetness')+stat('hunger','Hunger')+stat('thirst','Thirst')+(record.before.tension>0||record.after.tension>0?stat('tension','Field tension'):'')+'</div><p>The actual world clock advanced. Patrols, supplies and needs were not reset. Check your surroundings before leaving.</p>',[['Back to shelter',back],['Resume',play]])
}
function countySleepQuote(r,b,choice){
 const site=r.site,minutes=choice.minutes,start=b.minutes,back=()=>countySleepMenu(countyRoomAt(site)),reason=()=>g.free!==b||b.minutes!==start?'Time changed · Select a fresh alarm':countySleepReason(r,b,minutes)
 const blocked=reason(),rate=countyCotRate(r,b)
 show('alarm','<small>'+r.name+' · Road cot</small><h2>'+choice.label+'</h2><p>'+timePreview(minutes,true,false,1,false,rate)+'</p><p>Sleep consumes actual time, hunger and thirst. Local patrols may have changed by the time you wake. No immunity or free supplies.</p>',[['Back to alarms',back],[blocked||'Sleep now',blocked?null:()=>{
  if(reason()||countyCotRate(r,b)!==rate)return back()
  const before=countySleepVitals(b);resetMotion();advanceField(minutes,1,true,false,rate);g.stam=Math.min(needLimits().cap,g.stam+minutes*.8);g.tired=0;g.grace=3;patrolRefresh()
  const record={start,end:b.minutes,before,after:countySleepVitals(b)}
  ;(b.countySleepLog??={})[site]=record;fieldLog('Slept '+Math.round(minutes)+' min at '+r.name+'.');save();countySleepSummary(r,record)
 }],['Resume',play]])
}
function countySleepMenu(r){
 const b=g.free,local=countyRoomInterior()?.site===r.site
 if(!isCountySandbox()||!local||!b.countyCots?.[r.site])return countyRoomMenu(r)
 const rows=countySleepOptions(b).map(choice=>{
  const reason=countySleepReason(r,b,choice.minutes)
  return [choice.label+' · '+Math.round(choice.minutes)+' min'+(reason?' · '+reason:''),reason?null:()=>countySleepQuote(r,b,choice)]
 })
 show('alarm','<small>'+r.name+' · Fitted road cot</small><h2>Set an alarm</h2><p>Longer sleep requires the fitted cot, a secure roof and closed openings, a quiet room and sufficient food and water needs. Wake at the actual clock time you choose.</p>',[['Back to shelter',()=>countyRoomMenu(r)],...rows,...restPrepRows(()=>g.free===b&&restPrepAllowed(countySleepReason(r,b,120)),()=>countySleepMenu(r)),['Resume',play]])
}
const countyLampCapacity=120
function countyLampPoint(r){return [r.x-2.22,r.z-2.82]}
function countyLampLeft(state,b=g.free){
 if(!state)return 0
 const charge=Math.max(0,Math.min(countyLampCapacity,Number(state.charge)||0))
 return Math.max(0,charge-(Number.isFinite(state.onAt)?Math.max(0,b.minutes-state.onAt):0))
}
function countyLampOn(state,b=g.free){return Number.isFinite(state?.onAt)&&countyLampLeft(state,b)>1e-7}
function countyLampAccess(r,b){
 return isCountySandbox()&&g.free===b&&countyRoomInterior()?.site===r.site&&dist(g.p,countyLampPoint(r))<1.72&&shelterQuiet()
}
function countyRefugeLightInfo(){
 const dark={lamp:[0,0,0,0],heat:[0,0,0,0],day:[0,0,0,0],room:[0,0]}
 if(!isCountySandbox()||g.free.cellarSession)return dark
 const r=countyRoomAt(here().site)
 if(!r?.roofed)return dark
 const b=g.free,state=b.countyLamps?.[r.site],left=countyLampLeft(state,b),warm=countyStoveLeft(r,b)
 return {room:[r.x,r.z],lamp:[...countyLampPoint(r),1.62,countyLampOn(state,b)?Math.min(1,left/10):0],heat:[...countyStovePoint(r),1.12,warm>0?Math.min(1,warm/10):0],day:[1,countyDoorState(r).closed?0:1,countyHatchPoint(r)&&countyHatchState(r).open?1:0,[2,5].includes(r.site)?.22:.48]}
}
function countyLampMenu(r){
 if(!isCountySandbox()||!r?.roofed||countyRoomInterior()?.site!==r.site)return play()
 const b=g.free,state=b.countyLamps?.[r.site],back=()=>countyLampMenu(countyRoomAt(r.site)),at=()=>g.free===b&&countyLampAccess(r,b),rows=[['Back to shelter',()=>countyRoomMenu(r)],['Resume',play]]
 const fit=()=>at()&&countyStoveSecure(r,b)&&!b.countyLamps?.[r.site]&&g.scrap>0&&g.parts>0&&canAffordRest(15)
 if(!state)rows.push(['Fit wall lamp · 1 scrap + 1 fuse · 15 min',fit()?()=>{
  if(!fit())return back();g.scrap--;g.parts--;advanceField(15);(b.countyLamps??={})[r.site]={charge:0,onAt:null};refreshCountyRoom(r.site);fieldLog(r.name+' · Fitted a fictional battery-powered wall lamp.');save();back()
 }:null])
 else{
  const valid=()=>at()&&b.countyLamps?.[r.site]===state
  const left=countyLampLeft(state,b),on=countyLampOn(state,b)
  if(left>1e-7)rows.push([on?'Switch lamp off · keep remaining charge':'Switch lamp on',valid()?()=>{
   if(!valid()||countyLampLeft(state,b)<=1e-7)return back()
   if(countyLampOn(state,b)){state.charge=countyLampLeft(state,b);state.onAt=null}else state.onAt=b.minutes
   fieldLog(r.name+' · Switched '+(state.onAt==null?'off':'on')+' the road lamp.');save();back()
  }:null])
  else rows.push(['Fit spare lamp battery · 5 min',valid()&&lampBatteryIds().length&&canAffordRest(5)?()=>{
   const id=lampBatteryIds()[0];if(!valid()||countyLampLeft(state,b)>1e-7||!id||!canAffordRest(5))return back()
   delete b.kit.items[id];recalcKit();advanceField(5);state.charge=countyLampCapacity;state.onAt=null;fieldLog(r.name+' · Installed one actual spare lamp battery.');save();back()
  }:null])
 }
 const charge=countyLampLeft(state,b)
 show('gear','<small>'+r.name+' · Local lighting</small><h2>Refuge wall lamp</h2><div class="base-summary"><div><small>Charge</small><strong>'+Math.ceil(charge)+'/'+countyLampCapacity+' min</strong></div><div><small>Switch</small><strong>'+(countyLampOn(state,b)?'On':'Off')+'</strong></div><div><small>Spare batteries</small><strong>'+lampBatteryIds().length+'</strong></div></div><p>'+(at()?'At the actual wall lamp':'Approach the left-front wall')+'</p><p>The lamp illuminates the actual room. While on, charge drains with the game clock even while away. Switching off preserves remaining charge. It creates no free electricity or extra equipment.</p>',rows)
}
function countyRoomMenu(r){
 if(!r||countyRoomInterior()?.site!==r.site)return play()
 r=countyRoomAt(r.site)
 const owner=g,b=g.free,state=countyDoorState(r),status=r.roofed?(r.patched?'Patched roof · sheltered from rain':'Intact roof · sheltered from rain'):'Damaged roof · exposed to rain'
 const reason=countyRestReason(r,30)
 const rows=[['Leave',play]]
 if(!r.roofed){const repair=countyRoofRepairReason(r.site,b);rows.push(['Mend roof · 3 scrap + 1 fuse + 2 cloth · 60 min'+(repair?' · '+repair:''),repair?null:()=>countyRoofRepairQuote(r,b)])}
 if(r.roofed)rows.push(['Road rain collector · '+(b.countyWater?.[r.site]?countyWaterCount(b.countyWater[r.site])+'/3':'Not fitted'),()=>countyWaterMenu(r)],['Road kitchen · '+(b.countyStoves?.[r.site]?Math.ceil(countyStoveLeft(r,b))+' min heat':'Not fitted'),()=>countyStoveMenu(r)],['Refuge lamp · '+(b.countyLamps?.[r.site]?Math.ceil(countyLampLeft(b.countyLamps[r.site],b))+' min charge':'Not fitted'),()=>countyLampMenu(r)])
 if(r.roofed&&!b.countyCots?.[r.site])rows.push(['Fit roadside cot · 2 cloth + 1 scrap · 25 min',countyCotFitReady(r,b)?()=>countyCotFit(r,b):null])
 if(r.roofed&&b.countyCots?.[r.site])rows.push(['Long sleep · road cot',()=>countySleepMenu(r)])
 if(b.countySleepLog?.[r.site])rows.push(['Last road sleep summary',()=>countySleepSummary(r,b.countySleepLog[r.site])])
 if(r.roofed)for(const minutes of [15,30,60]){
  rows.push(['Rest '+minutes+' min',()=>{const blocked=countyRestReason(r,minutes),rate=countyCotRate(r)
   show('alarm','<small>'+r.name+' · '+minutes+' min</small><h2>Take shelter</h2><p>'+timePreview(minutes,true,false,1,false,rate)+'</p>',[
    ['Back',()=>countyRoomMenu(r)],[blocked||'Rest here',blocked?null:()=>{
     if(g!==owner||countyRestReason(r,minutes)||countyCotRate(r)!==rate)return countyRoomMenu(r)
     resetMotion();advanceField(minutes,1,true,false,rate);g.stam=Math.min(needLimits().cap,g.stam+minutes*.8);g.tired=0;g.grace=3
     patrolRefresh();fieldLog('You rested for '+minutes+' min at '+r.name+'.');save();countyRoomMenu(r)
    }],['Leave',play]])
  }])
 }
 show('house','<small>'+r.name+'</small><h2>County shelter</h2><p>'+status+'<br>Door: '+(state.broken?'splintered':state.closed?'shut · '+(3-state.wear)+'/3 impacts remaining':'open')+'</p><p>'+(reason?reason:'Quiet room · short rest available')+'</p>'+(r.roofed?'<p>Road cot · '+(b.countyCots?.[r.site]?(countyCotNear(r)?'Fitted · 25% faster fatigue recovery nearby':'Fitted · approach the left-wall cot'):'Not fitted · stand near the left wall to fit')+'</p>':'')+'<p>Rest spends actual time, food and water needs continue, and local threats may return. This is a temporary refuge, not a permanent safehouse.</p>',rows)
}
// Record only physical discoveries. Older saves with searched fixtures
// already know that particular building; a map preview reveals no loot.
// Original site-specific fragments, read only at a real noticeboard before
 // appearing in the personal notebook. A clue reports a place, never its loot.
const countyNoticeDefs={
 1:{title:'Packing shift note',lead:6,text:'The last truck left before the storm. If the orchard road washes out, the forester hut at Nine Pines was our agreed fallback. Someone circled Thursday twice on the rota.'},
 2:{title:'Relay maintenance slip',lead:4,text:'Switchboard out of service. The ambulance crew were holding at Mercy Field. They asked us to leave the spare wire on the desk, but nobody returned to sign the receipt.'},
 4:{title:'Aid station departure list',lead:8,text:'The relief team left by the Coldwater road. The names on the second page were crossed out in pencil, not marked as evacuated. The boathouse was mentioned as a temporary waiting point.'},
 6:{title:'Forester watch sheet',lead:1,text:'Keep the packing shed route clear if the pines come down. The morning tally lists six people, the evening tally seven, and the last signature belongs to neither crew.'},
 8:{title:'Boathouse delivery note',lead:2,text:'The last delivery went to Signal Hill. Do not leave the boat out overnight. A message came back asking whether we had heard a dog on the radio.'}
}
function countyNoticePoint(r){return countyNoticeDefs[r?.site]?[r.x,r.z+4.23]:null}
function countyNoticeFocus(p=g?.p){
 if(!isCountySandbox()||!p||g.free.cellarSession)return null
 const r=countyRoomInterior(p),at=countyNoticePoint(r)
 return at&&dist(p,at)<1.56?r:null
}
function knownCountyNotices(b=g.free){
 if(!isCountySandbox())return []
 return Object.entries(countyNoticeDefs).filter(([site])=>b.countyNotices?.[site]===true).map(([site,def])=>({site:Number(site),...def}))
}
function countyNoticeMenu(r){
 if(!r||countyNoticeFocus()?.site!==r.site)return play()
 const b=g.free,def=countyNoticeDefs[r.site],read=b.countyNotices?.[r.site]===true,current=()=>g.free===b&&countyNoticeFocus()?.site===r.site&&shelterQuiet()
 const rows=[['Leave',play]]
 if(!read)rows.push(['Read faded notice · 5 min',current()?()=>{
  if(!current()||b.countyNotices?.[r.site])return countyNoticeMenu(r)
  advanceField(5);(b.countyNotices??={})[r.site]=true;(b.countyRumors??={})[def.lead]=true;fieldLog(r.name+' · Read '+def.title.toLowerCase()+'. Reported shelter: '+countyRooms[def.lead].name+'.');save();countyNoticeMenu(r)
 }:null])
 else rows.push(['Mark reported entrance',()=>{if(g.free!==b||!b.countyNotices?.[r.site])return countyNoticeMenu(r);markCountyRoom(def.lead);save()}],['All recovered notices',countyNoticesMenu])
 show('journal','<small>'+r.name+' · Physical noticeboard</small><h2>'+(read?safe(def.title):'Unread notice')+'</h2><p>'+(read?safe(def.text):'There is a faded page pinned to the old board. Read it when the room is quiet.')+'</p>'+(read?'<p>Reported shelter · '+safe(countyRooms[def.lead].name)+'. The report gives no guarantee of supplies or safety.</p>':''),rows)
}
function countyNoticesMenu(){
 const records=knownCountyNotices(),rows=[['Back to field notes',fieldNotes]]
 for(const def of records)rows.push([safe(countyRooms[def.site].name)+' · '+safe(def.title),()=>show('journal','<small>'+safe(countyRooms[def.site].name)+' · Recovered notice</small><h2>'+safe(def.title)+'</h2><p>'+safe(def.text)+'</p><p>Reported shelter · '+safe(countyRooms[def.lead].name)+'</p>',[['Back to recovered notices',countyNoticesMenu],['Mark reported entrance',()=>{if(!knownCountyNotices().some(n=>n.site===def.site))return countyNoticesMenu();markCountyRoom(def.lead);save()}]])])
 show('journal','<small>Blackwater · Original field records</small><h2>Recovered notices</h2><p>'+(records.length?records.length+' recovered notices.':'No notices read yet.')+' Actual physical discoveries only.</p>',rows)
}
function countyRoomKnown(site){return !!g.free?.countyVisits?.[site]||!!Object.keys(g.free?.countyInteriors?.[site]||{}).length}
function observeCountyRoom(){
 if(!isCountySandbox()||mode!=='play')return
 const r=countyRoomInterior();if(!r||g.free.countyVisits?.[r.site])return
 (g.free.countyVisits??={})[r.site]=true
 fieldLog('Discovered '+r.name+'.');save()
}
function countyRoomRecord(site){
 const r=countyRoomAt(site),known=countyRoomKnown(site)
 if(!r||!known)return (g.free?.countyRumors?.[site]?'Reported shelter · Not explored':'Not explored')+countyRadioSummary(site)+countyHazardSummary(site)
 const stocks=g.free.countyInteriors?.[site]||{},searched=r.fixtures.map((_,i)=>i).filter(i=>Object.hasOwn(stocks,i))
 const remaining=searched.reduce((n,i)=>n+lootSnapshot(stocks[i]).total,0)
 const d=countyDoorState(r),door=d.broken?'door splintered':d.closed?'door shut':'door open'
 return (r.roofed?(r.patched?'Patched roof':'Intact roof'):'Damaged roof')+' · '+door+(countyDoorBrace(r)?' · reinforcement '+countyDoorBrace(r)+'/2':'')+(countyHatchPoint(r)?(countyHatchState(r).broken?' · hatch broken':countyHatchState(r).open?' · hatch open':' · hatch shut'):'')+' · '+searched.length+'/'+r.fixtures.length+' searched'+(searched.length?' · '+remaining+' known supplies':'')+(searched.some(n=>kitIds(countyGearPlace(site,n)).length)?' · '+searched.reduce((sum,n)=>sum+kitIds(countyGearPlace(site,n)).length,0)+' equipment finds':'')+(g.free.countyNotices?.[site]?' · Notice read':'')+(g.free.countyCots?.[site]?' · Road cot fitted':'')+(g.free.countyWater?.[site]?' · Road collector '+countyWaterCount(g.free.countyWater[site])+'/3'+(g.free.countyWater[site].filter?' · Filter '+countyFilterLeft(g.free.countyWater[site])+'/3':''):'')+countyRadioSummary(site)+countyHazardSummary(site)
}
function countyRoomEntrance(site){
 const r=countyRoomAt(site);return r?[r.x,r.front-1.2,'ENTRANCE']:null
}
function countyRoomBearing(){return isCountySandbox()&&countyRoomEntrance(g.free.roomBearing)||null}
// Bounded local half-metre grid around the actual loaded district, not
// world-origin coordinates. Midpoints prevent paths tunnelling thin walls.
function countyLocalPath(target,avoidKnown=true){
 const start=g.p.slice(),dx=target[0]-start[0],dz=target[1]-start[1]
 if(Math.hypot(dx,dz)>40)return []
 const site=here(start).site,patch=avoidKnown&&countyHazardStatus(site)==='glass'?countyDebrisPoint(site):null
 // Add a small clearance around the real noisy glass ellipse. The survivor
 // can step out of a patch they already occupy, never be trapped by a guide.
 const onGlass=p=>patch&&((p[0]-patch[0])/.95)**2+((p[1]-patch[1])/1.16)**2<=1

 const loX=Math.floor(Math.min(0,dx)*2)-8,hiX=Math.ceil(Math.max(0,dx)*2)+8
 const loZ=Math.floor(Math.min(0,dz)*2)-8,hiZ=Math.ceil(Math.max(0,dz)*2)+8
 const w=hiX-loX+1,h=hiZ-loZ+1,n=w*h,from=new Int32Array(n),queue=new Int32Array(n)
 from.fill(-2);const first=-loZ*w-loX;from[first]=-1;queue[0]=first
 const point=id=>[start[0]+(id%w+loX)*.5,start[1]+(Math.floor(id/w)+loZ)*.5]
 let tail=1,best=-1
 for(let head=0;head<tail;head++){
  const id=queue[head],a=point(id),u=id%w,v=Math.floor(id/w)
  if(dist(a,target)<.43){best=id;break}
  for(const [x,z] of [[u-1,v],[u+1,v],[u,v-1],[u,v+1]]){
   if(x<0||x>=w||z<0||z>=h)continue
   const next=z*w+x;if(from[next]!==-2)continue
   const b=point(next)
   if(!clear(...b)||!clear((a[0]+b[0])*.5,(a[1]+b[1])*.5))continue
   if(!onGlass(a)&&(onGlass(b)||onGlass([(a[0]+b[0])*.5,(a[1]+b[1])*.5])))continue
   from[next]=id;queue[tail++]=next
  }
 }
 if(best<0)return []
 const steps=[];for(let id=best;id>=0;id=from[id])steps.unshift(point(id));return steps
}
function clearCountyBearing(){if(g?.free)delete g.free.roomBearing}
function markCountyRoom(site){
 const target=countyRoomEntrance(site);if(!isCountySandbox()||!target)return
 g.pin=null;delete g.free.bearing;clearSupplyBearing();g.free.roomBearing=site;play()
 if(here().site===site)path=countyLocalPath(target)
 notice(here().site===site?(path.length?'Entrance · Follow the dotted walk'+(countyHazardStatus(site)==='glass'?' · Avoids known glass':''):'Entrance · Compass only; access may be blocked'):'Building entrance marked')
}
function countyRoomBrief(site){
 const r=countyRoomAt(site);if(!isCountySandbox()||!r)return county()
 show('county','<small>'+districts[site][2]+' · County exploration</small><h2>'+r.name+'</h2><p>'+countyRoomRecord(site)+'</p><p>Recorded conditions reflect only what you explored. Supplies and danger not yet observed are unknown. The entrance waypoint is optional and does not track infected.</p>',[
  ['Back to county',county],['Mark building entrance',()=>markCountyRoom(site)],...(here().site!==site?[['Travel to district',()=>travel(site,true)]]:[])])
}
const countyMapLayout={shell:'county-map-shell',tabs:true,groups:[
 {title:'Districts',kind:'county-routes',match:s=>s.startsWith('Four Corners')||/^\d+ ·/.test(s)},
 {title:'Buildings',kind:'county-buildings',match:s=>s.startsWith('Building ·')},
 {dock:true,match:()=>true}
]}
// Rare, temporary contacts are distinct from the standard roadside rotation.
const countyContactDefs={
 2:{name:'Rhea',order:0,color:0x67898c,want:'water',reward:'kits',amount:1,pack:{kits:1},lead:1,line:'I have a sealed dressing, but my last bottle ran dry. I am waiting for the tracks to clear.'},
 3:{name:'Ellis',order:1,color:0x8c795f,want:'food',reward:'scrap',amount:2,pack:{scrap:2},lead:6,line:'I found some salvage in the mill. I have not had a meal since yesterday.'},
 4:{name:'Inez',order:2,color:0x6c7c93,want:'food',reward:'water',amount:2,pack:{water:2},lead:2,line:'I saved a pair of clean bottles from the station. A meal would get me through the next stretch.'},
 8:{name:'Noel',order:3,color:0x8b6755,want:'water',reward:'parts',amount:1,pack:{parts:1},lead:4,line:'There is a spare fuse in my coat. I need a bottle before the next leg of the walk.'}
}
function countyContactWindow(site){
 const def=countyContactDefs[site];if(!def)return null
 let seed=2166136261;for(const c of String(g.free.worldSeed||'county'))seed=Math.imul(seed^c.charCodeAt(0),16777619)
 const first=1+def.order*3+((seed>>>((def.order*5)%24))&1)
 return {first,last:first+1}
}
function countyContactRecord(site,create=false){
 const b=g.free,d=countyContactDefs[site],old=b.countyContacts?.[site]
 if(!create||old||!d)return old||null
 return (b.countyContacts??={})[site]={pack:{...d.pack},helped:false,dealt:false,rumor:false,trust:0}
}
function countyContactActor(){
 if(!isCountySandbox()||g.free.cellarSession)return null
 const r=countyRoomAt(here().site),def=r&&countyContactDefs[r.site];if(!def)return null
 const dates=countyContactWindow(r.site),rec=countyContactRecord(r.site)
 if(dayNumber()<dates.first||dayNumber()>Math.max(dates.last,rec?.waitUntil||0)||rec?.departed||rec?.recruited)return null
 const base=[r.x+1.48,r.z-2.14],retreat=Math.max(0,Math.min(1,Number(rec?.retreat)||0))
 const p=[base[0],base[1]+(rec?.side||1)*retreat*1.05],point=clear(...p)?p:base
 if(dist(g.p,point)>20||!clear(...point))return null
 return {r,def,rec,p:point,alarmed:(rec?.scaredUntil||0)>g.free.minutes,injured:!!rec?.injured,walk:Math.max(0,Number(rec?.walk)||0)}
}
function countyContactNear(){
 const a=countyContactActor()
 if(!a||a.alarmed||dist(g.p,a.p)>1.9||!sight(g.p,a.p)||!shelterQuiet())return null
 const door=countyDoorFocus();if(door&&dist(g.p,[door.x,door.front])<dist(g.p,a.p))return null
 return a
}
function countyContactStep(dt){
 const a=countyContactActor();if(!a)return
 let nearest=null,range=5.6
 for(const f of g.foes||[])if(f.hp&&dist(a.p,f.p)<range&&sight(a.p,f.p)){nearest=f;range=dist(a.p,f.p)}
 const rec=nearest?countyContactRecord(a.r.site,true):a.rec;if(!rec)return
 const now=g.free.minutes,before=Number(rec.retreat)||0
 if(nearest){
  if(!(rec.scaredUntil>now)){fieldLog(a.def.name+' is taking cover from nearby infected.');rec.dangerSince=now;rec.side=nearest.p[1]<a.p[1]?1:-1}
  rec.dangerSince??=now;rec.scaredUntil=now+3.5
  // Mere distant fear is not an injury. A sustained immediate visible threat
  // must remain close to the actual actor; breaking contact resets exposure.
  if(range<1.35&&(nearest.alert||nearest.wind||nearest.charge)){
   rec.closeThreat=Math.min(2.2,(Number(rec.closeThreat)||0)+dt)
   if(!rec.injured&&rec.closeThreat>=2.2-1e-7){rec.injured=true;rec.injuryAt=now;rec.closeThreat=0;fieldLog(a.def.name+' was hurt while trapped in immediate infected danger.');save()}
  }else rec.closeThreat=0
  // A frightened contact withdraws only if they have a clear open escape.
  const lane=[a.r.x,a.p[1]],exit=[a.r.x,a.r.front-.7]
  if(now-(rec.dangerSince??now)>=3&&!countyDoorState(a.r).closed&&clear(...lane)&&clear(...exit)&&sight(a.p,lane)&&sight(lane,exit)){
   rec.departed=true;fieldLog(a.def.name+' abandoned the room while it was unsafe.');save();return
  }
 }else {rec.closeThreat=0;if(rec.dangerSince!=null){delete rec.dangerSince;rec.clearedThreatAt=now;save()}}
 const target=rec.scaredUntil>now?1:0,rate=rec.injured?.44:.8
 rec.retreat=Math.max(0,Math.min(1,before+Math.max(-dt*rate,Math.min(dt*rate,target-before))))
 rec.walk=Math.min(1,Math.abs(rec.retreat-before)/Math.max(.0001,dt))
}
const contactReassuranceLines={
 2:'I thought I would have to abandon the dressings. Thank you for waiting until it was quiet.',
 3:'I was ready to leave through the trees. It is good to have a minute without footsteps outside.',
 4:'I have not been able to sit down since the trucks stopped. Thank you for staying.',
 8:'I was trying to find a way out without making noise. I can think straight again now.'
}
function contactReassuranceReady(site,rec,b=g.free){
 if(!isCountySandbox()||g.free!==b||!rec)return false
 const a=countyContactNear(),window=countyContactWindow(site)
 return !!window&&a?.r.site===site&&countyContactRecord(site)===rec&&!rec.reassured&&!rec.departed&&Number.isFinite(rec.clearedThreatAt)&&rec.clearedThreatAt<=b.minutes&&b.minutes-rec.clearedThreatAt<=60&&shelterQuiet()&&1+Math.floor((b.minutes+5)/1440)<=Math.max(window.last,rec.waitUntil||0)
}
function reassureCountyContact(site,rec,b){
 if(!contactReassuranceReady(site,rec,b))return play()
 advanceField(5);const def=countyContactDefs[site]
 if(g.free===b&&countyContactNear()?.r.site===site&&countyContactRecord(site)===rec&&!rec.reassured){
  rec.reassured=true;rec.reassuredAt=b.minutes;rec.trust=Math.min(3,(rec.trust||0)+1)
  fieldLog('You waited with '+def.name+' after the observed danger passed.');save()
 }
 countyContactTalk()
}
// Only an actual encounter can create or fulfill a supply promise. The
// existing rare contact schedule is unchanged; the clock resolves deadlines.
function countyPromiseDue(site,b,rec){
 return Math.min(b.minutes+720,Math.max(countyContactWindow(site).last,Number(rec.waitUntil)||0)*1440)
}
function countyPromisePending(rec,b){return rec?.promise?.state==='pending'&&Number.isFinite(rec.promise.due)&&rec.promise.due>b.minutes&&!rec.departed&&!rec.recruited}
function countyPromiseTick(b){
 if(!isCountySandbox()||g.free!==b)return
 let changed=false
 for(const [raw,rec] of Object.entries(b.countyContacts||{})){
  const site=Number(raw),p=rec?.promise,def=countyContactDefs[site]
  if(!def||p?.state!=='pending'||!Number.isFinite(p.due))continue
  if(rec.departed||rec.recruited){p.state='unavailable';p.resolved=b.minutes;fieldLog(def.name+' · Promise closed because they are no longer waiting.');changed=true}
  else if(b.minutes>=p.due){p.state='missed';p.resolved=p.due;rec.trust=Math.max(-2,(Number(rec.trust)||0)-1);fieldLog(def.name+' · Missed the supply promise.');changed=true}
 }
 if(changed)save()
}
function countyPromiseOffer(site,rec,b){
 const a=countyContactNear(),def=countyContactDefs[site]
 return isCountySandbox()&&g.free===b&&a?.r.site===site&&countyContactRecord(site)===rec&&!rec.helped&&!rec.promise&&g[def.want]<1&&countyPromiseDue(site,b,rec)-b.minutes>=60
}
function countyPromiseMake(site,rec,b){
 if(!countyPromiseOffer(site,rec,b))return countyContactTalk()
 const d=countyContactDefs[site],due=countyPromiseDue(site,b,rec)
 rec.promise={state:'pending',want:d.want,due,created:b.minutes};fieldLog('Promised '+d.name+' one '+goods[d.want].toLowerCase()+' before '+clockLabel(due%1440)+'.');save();countyContactTalk()
}
function countyPromiseLocal(site,rec,b){
 return isCountySandbox()&&g.free===b&&countyContactNear()?.r.site===site&&countyContactRecord(site)===rec&&countyPromisePending(rec,b)&&!rec.helped
}
function countyPromiseResolve(site,rec,b,fulfill){
 if(!countyPromiseLocal(site,rec,b))return countyContactTalk()
 const d=countyContactDefs[site],key=d.want,p=rec.promise
 if(p.want!==key||fulfill&&g[key]<1)return countyContactTalk()
 if(fulfill){g[key]--;rec.pack[key]=(rec.pack[key]||0)+1;rec.helped=true;rec.trust=(Number(rec.trust)||0)+2;p.state='kept';fieldLog('Kept the supply promise to '+d.name+'.')}
 else{p.state='released';fieldLog('Told '+d.name+' in person that the supply promise could not be kept.')}
 p.resolved=b.minutes;save();countyContactTalk()
}
function countyPromiseText(rec){
 const p=rec?.promise;if(!p)return ''
 const date='Day '+(1+Math.floor(p.due/1440))+' · '+clockLabel(p.due%1440)
 return p.state==='pending'?'Pending · due '+date:p.state==='kept'?'Kept':p.state==='missed'?'Missed · trust fell':p.state==='released'?'Released in person':'Closed · contact left'
}
function countyPromiseRows(b=g.free){
 if(!isCountySandbox()||g.free!==b)return []
 return Object.entries(b.countyContacts||{}).filter(([raw,rec])=>countyContactDefs[Number(raw)]&&rec.promise&&Number.isFinite(rec.promise.due)).map(([raw,rec])=>({site:Number(raw),rec,def:countyContactDefs[Number(raw)]})).sort((a,c)=>Number(c.rec.promise.state==='pending')-Number(a.rec.promise.state==='pending')||a.rec.promise.due-c.rec.promise.due)
}
function countyPromisesMenu(){
 const b=g.free,rows=countyPromiseRows(b),buttons=[['Back to field notes',fieldNotes]]
 for(const {site,rec,def} of rows)buttons.push([def.name+' · '+countyPromiseText(rec),()=>show('journal','<small>'+countyRooms[site].name+' · Recorded promise</small><h2>'+def.name+'</h2><p>One '+goods[def.want].toLowerCase()+' · '+countyPromiseText(rec)+'</p><p>Only an actual local encounter can fulfill or release the promise. The contact may have moved on.</p>',[['Back to promises',countyPromisesMenu],...(countyPromisePending(rec,b)?[['Mark recorded meeting place',g.free.cellarSession?null:()=>{if(g.free!==b||!countyPromisePending(rec,b))return countyPromisesMenu();markCountyRoom(site);save()}]]:[])] )])
 show('journal','<small>Field notes · Recorded commitments</small><h2>Supply promises</h2><p>'+rows.filter(r=>countyPromisePending(r.rec,b)).length+' active · No supplies are reserved or transferred automatically.</p>',buttons)
}
function countyContactAidReady(site,rec,b){
 const a=countyContactNear()
 return isCountySandbox()&&g.free===b&&a?.r.site===site&&countyContactRecord(site)===rec&&rec.injured&&!rec.departed&&!rec.recruited&&g.kits>0&&canAffordRest(5)&&b.minutes+5<Math.max(countyContactWindow(site).last,Number(rec.waitUntil)||0)*1440
}
function countyContactAid(site,rec,b){
 if(!countyContactAidReady(site,rec,b))return countyContactTalk()
 const def=countyContactDefs[site],wasAided=!!rec.aided
 g.kits--;advanceField(5);rec.injured=false;rec.closeThreat=0;rec.lastAidAt=b.minutes
 if(!wasAided){rec.aided=true;rec.trust=(Number(rec.trust)||0)+1}
 fieldLog('Used one actual dressing to help '+def.name+'.');save();countyContactTalk()
}
function countyContactCareRows(b=g.free){
 if(!isCountySandbox()||g.free!==b)return []
 return Object.entries(b.countyContacts||{}).filter(([raw,rec])=>countyContactDefs[Number(raw)]&&(Number.isFinite(rec.injuryAt)||Number.isFinite(rec.lastAidAt))).map(([raw,rec])=>({site:Number(raw),rec,def:countyContactDefs[Number(raw)]}))
}
function countyContactCareJournal(){
 const entries=countyContactCareRows(),rows=[['Back to field notes',fieldNotes]]
 for(const {site,rec,def} of entries)rows.push([def.name+' · '+(rec.injured?'Last seen injured':'Dressing given'),()=>show('journal','<small>'+countyRooms[site].name+' · Actual witnessed condition</small><h2>'+def.name+'</h2><p>'+(rec.injured?'Last seen injured':'Last seen after you provided a dressing')+' · '+(rec.departed?'Moved on':'Location only from last encounter')+'</p><p>No live health tracking or remote care. Meet them physically if they are still in the county.</p>',[['Back to care records',countyContactCareJournal]])])
 show('journal','<small>Field notes · Witnessed survivor encounters</small><h2>Survivor care records</h2><p>Only actual witnessed injuries or aid are recorded. Passing survivors are not tracked after moving on.</p>',rows)
}
// Record the actual local conversation, never a contact's unseen schedule.
function recordCountyMeeting(site,rec,b){
 const meeting={at:Math.floor(b.minutes),until:Math.max(countyContactWindow(site).last,rec.waitUntil||0),trust:Number(rec.trust)||0,injured:!!rec.injured}
 if(JSON.stringify(rec.meeting)!==JSON.stringify(meeting)){rec.meeting=meeting;save()}
}
function countyMeetings(b=g?.free){
 if(!isCountySandbox()||g.free!==b)return []
 return Object.entries(b.countyContacts||{}).flatMap(([raw,rec])=>{
  const site=Number(raw),def=countyContactDefs[site],m=rec?.meeting
  if(!def||!rec)return []
  // Legacy records only if an earlier actual interaction is provable.
  const observed=Number.isFinite(m?.at)&&m.at>=0&&m.at<=b.minutes&&Number.isInteger(m.until)&&m.until>=1
  if(!observed&&!rec.dealt&&!rec.helped&&!rec.rumor&&!rec.promise&&!rec.invited&&!rec.aided&&!rec.reassured)return []
  return [{site,def,rec,meeting:observed?m:null}]
 }).sort((a,c)=>(c.meeting?.at??-1)-(a.meeting?.at??-1))
}
function countyMeetingTime(m){return m?'Day '+(1+Math.floor(m.at/1440))+' · '+clockLabel(m.at):'Earlier encounter · time not recorded'}
function countyMeetingBrief(site){
 const entry=countyMeetings().find(q=>q.site===site);if(!entry)return countyMeetingsMenu()
 const {rec,def,meeting:m}=entry,b=g.free,room=countyRoomAt(site)
 const details=m?'<p>Last spoken · '+countyMeetingTime(m)+'<br>Stated stay through day '+m.until+'<br>Last condition · '+(m.injured?'Injured':'No observed injury')+'<br>Last trust · '+(m.trust>=2?'Trusting':m.trust>0?'Receptive':m.trust<0?'Wary':'Uncertain')+'</p>':'<p>Earlier confirmed interaction. This save did not record the meeting time or stated stay.</p>'
 show('journal','<small>'+safe(room.name)+' · Recorded meeting</small><h2>'+safe(def.name)+'</h2>'+details+'<p>'+(rec.recruited?'Joined or left community. ':rec.departed?'Recorded departure. ':'')+'This is a last-known meeting place, not a current position or promise of safety.</p>',[['Back to meetings',countyMeetingsMenu],['Mark last meeting entrance',!b.cellarSession?()=>{if(g.free!==b||!countyMeetings(b).some(q=>q.site===site))return countyMeetingsMenu();markCountyRoom(site);save()}:null]])
}
function countyMeetingsMenu(){
 const rows=countyMeetings();show('journal','<small>Field notes · Actual conversations</small><h2>Survivor meetings</h2><p>'+rows.length+' recorded · Only people you actually spoke with or helped. No live tracking or unknown contacts.</p>',[['Back to field notes',fieldNotes],...rows.map(q=>[q.def.name+' · '+countyMeetingTime(q.meeting),()=>countyMeetingBrief(q.site)])])
}
function countyContactTalk(){
 const a=countyContactNear();if(!a)return play()
 const owner=g,b=g.free,site=a.r.site,def=a.def,rec=countyContactRecord(site,true),d=def.want,reward=def.reward
 countyPromiseTick(b);recordCountyMeeting(site,rec,b)
 const current=()=>g===owner&&countyContactNear()?.r.site===site&&countyContactRecord(site)===rec
 const rows=[['Leave',play]]
 if(contactReassuranceReady(site,rec,b))rows.push(['Wait together after the danger · 5 min',()=>reassureCountyContact(site,rec,b)])
 if(rec.injured)rows.push(['Help injured survivor · 1 dressing · 5 min',countyContactAidReady(site,rec,b)?()=>countyContactAid(site,rec,b):null])
 if(!rec.dealt)rows.push(['Trade 1 '+goods[d].toLowerCase()+' for '+def.amount+' '+goods[reward].toLowerCase(),g[d]>0&&(rec.pack[reward]||0)>=def.amount?()=>{
  if(!current()||rec.dealt||g[d]<1||(rec.pack[reward]||0)<def.amount)return play()
  g[d]--;rec.pack[d]=(rec.pack[d]||0)+1;rec.pack[reward]-=def.amount;g[reward]=(g[reward]||0)+def.amount;rec.dealt=true;rec.trust++;fieldLog('Traded with '+def.name+' at '+a.r.name+'.');save();countyContactTalk()
 }:null])
 if(countyPromisePending(rec,b))rows.push(['Keep promise · Give 1 '+goods[d].toLowerCase(),g[d]>0?()=>countyPromiseResolve(site,rec,b,true):null],['Tell them you cannot bring it',()=>countyPromiseResolve(site,rec,b,false)])
 else if(countyPromiseOffer(site,rec,b))rows.push(['Promise to bring 1 '+goods[d].toLowerCase(),()=>countyPromiseMake(site,rec,b)])
 if(!rec.helped&&!countyPromisePending(rec,b))rows.push(['Share 1 '+goods[d].toLowerCase()+' without a trade',g[d]>0?()=>{
  if(!current()||rec.helped||g[d]<1)return play()
  g[d]--;rec.pack[d]=(rec.pack[d]||0)+1;rec.helped=true;rec.trust++;fieldLog('Shared supplies with '+def.name+' without asking for anything.');save();countyContactTalk()
 }:null])
 if(rec.trust>0&&!rec.rumor)rows.push(['Ask about shelter',()=>{
  if(!current()||rec.rumor||rec.trust<=0)return play()
  rec.rumor=true;(g.free.countyRumors??={})[def.lead]=true
  fieldLog(def.name+' mentioned shelter at '+countyRooms[def.lead].name+' · not yet verified.');save();countyContactTalk()
 }])
 if(site===2&&rec.trust>=2&&!g.free.rhea&&!rec.recruited){
  if(!rec.invited)rows.push(['Discuss joining Red Pine',()=>{
   if(!current()||rec.trust<2||rec.invited)return play()
   show('rounds','<small>Signal Hill · Rhea</small><h2>Medical support</h2><p>“I can help prepare dressings if you have a dry place at the old clinic.” Fit a clinic berth, then return here within three days to confirm the invitation. Rhea will need a real meal and bottle every morning.</p>',[
    ['Agree to meet again',()=>{if(!current()||rec.invited)return play();rec.invited=true;rec.waitUntil=dayNumber()+3;fieldLog('Rhea agreed to wait at Signal Hill for a fitted clinic berth.');save();countyContactTalk()}],['Not now',countyContactTalk]]) 
  }])
  else rows.push(['Invite Rhea to clinic',g.free.medCot?()=>{if(!current()||!g.free.medCot||g.free.rhea||rec.recruited)return play()
   g.free.rhea={arrives:g.free.minutes+90,work:true};rec.recruited=true;rec.departed=true;fieldLog('Rhea set out for the Blackwater clinic.');save();play()}:null])
 }
 if(site===8&&rec.trust>=2&&!g.free.noel&&!rec.recruited){
  if(!rec.invited)rows.push(['Discuss joining Red Pine',()=>{
   if(!current()||rec.trust<2||rec.invited)return play()
   show('rounds','<small>Coldwater · Noel</small><h2>Garage crew</h2><p>“Give me a dry cot in the garage and I can look after the sedan.” Fit a garage berth, then return within three days. Noel needs a real meal and bottle each morning.</p>',[
    ['Agree to meet again',()=>{if(!current()||rec.invited)return play();rec.invited=true;rec.waitUntil=dayNumber()+3;fieldLog('Noel agreed to wait at Coldwater for a fitted garage berth.');save();countyContactTalk()}],['Not now',countyContactTalk]])
  }])
  else rows.push(['Invite Noel to garage',g.free.garageCot?()=>{if(!current()||!g.free.garageCot||g.free.noel||rec.recruited)return play()
   g.free.noel={arrives:g.free.minutes+120,work:true};rec.recruited=true;rec.departed=true;fieldLog('Noel set out for the Blackwater garage.');save();play()}:null])
 }
 if(site===4&&rec.trust>=2&&!g.free.inez&&!rec.recruited){
  if(!rec.invited)rows.push(['Discuss joining Red Pine',()=>{
   if(!current()||rec.trust<2||rec.invited)return play()
   show('rounds','<small>Mercy Field · Inez</small><h2>Pantry keeper</h2><p>“I can help keep the shared food from spoiling. Fit a dry spare berth at the diner and come back for me.” Inez needs a real breakfast every morning.</p>',[
    ['Agree to meet again',()=>{if(!current()||rec.invited)return play();rec.invited=true;rec.waitUntil=dayNumber()+3;fieldLog('Inez agreed to wait at Mercy Field for a spare pantry berth.');save();countyContactTalk()}],['Not now',countyContactTalk]])
  }])
  else rows.push(['Invite Inez to diner',g.free.pantryCot?()=>{if(!current()||!g.free.pantryCot||g.free.inez||rec.recruited)return play()
   g.free.inez={arrives:g.free.minutes+120,work:true};rec.recruited=true;rec.departed=true;fieldLog('Inez set out for Red Pine.');save();play()}:null])
 }
 const detail=rec.rumor?'<br><br>“Try '+countyRooms[def.lead].name+'. I cannot promise what is left there.”':''
 show('story','<small>'+a.r.name+' · Passing survivor</small><h2>'+def.name+'</h2><p>'+def.line+(rec.reassured?'<br><br>“'+safe(contactReassuranceLines[site]||'Thank you for waiting.')+'”':'')+detail+'</p><p>Travel pack · '+inventory(rec.pack)+'<br>Trust · '+rec.trust+' · here through day '+Math.max(countyContactWindow(site).last,rec.waitUntil||0)+(rec.promise?'<br>Promise · '+countyPromiseText(rec):'')+(rec.injured?'<br>Condition · Injured in witnessed danger':rec.aided?'<br>Condition · You provided help':'')+'</p>',rows)
}
function countyRoomFocus(p=g?.p){
 if(!p||!isCountySandbox()||g.free.cellarSession)return null
 const site=here(p).site,r=countyRoomAt(site)
 if(!r||!countyRoomZone(site,...p,-.14))return null
 let best=null,range=1.55
 for(const [n,at] of r.spots.entries()){
  const d=dist(p,at);if(d<range){best={r,n,at,id:n<2?100+site*2+n:160+site};range=d}
 }
 return best
}
function sameCountySearch(i){return countyRoomFocus()?.id===i}
function countyInteriorStock(focus){
 const b=g.free,site=focus.r.site,rooms=b.countyInteriors??={}
 const room=rooms[site]??={}
 if(!Object.hasOwn(room,focus.n)){room[focus.n]={...focus.r.fixtures[focus.n][1]};fieldLog(focus.r.name+' · Searched '+focus.r.fixtures[focus.n][0].toLowerCase()+'.')}
 return room[focus.n]
}
// A searched shelf is a real, finite regional cache. It still uses exactly
// the same resource counters that supply the player's pack and existing loot.
function countyFixtureCapacity(focus){return focus.n===0?8:focus.n===1?6:4}
function countyStoreLimit(focus,key,stock){
 if(!Object.hasOwn(goods,key))return 0
 const unit=key==='scrap'?2:1
 return Math.max(0,Math.min(Math.floor(Number(g[key])||0),Math.floor((countyFixtureCapacity(focus)-lootSnapshot(stock).weight)/unit)))
}
const countyCacheLayout={shell:'county-cache-shell',tabs:true,groups:[
 {title:'Take',kind:'county-cache-take',match:s=>s.startsWith('Take ')},
 {title:'Store',kind:'county-cache-store',match:s=>s.startsWith('Store ')||s==='Pack goal transfers'},
 {title:'Gear',kind:'county-cache-gear',match:s=>s.startsWith('Gear compartment')},
 {dock:true,match:()=>true}
]}
function countyStoreQuote(focus,key,stock){
 const owner=g,label=focus.r.fixtures[focus.n][0],current=()=>g===owner&&sameCountySearch(focus.id)&&g.free.countyInteriors?.[focus.r.site]?.[focus.n]===stock&&!underPressure()
 const back=()=>countyRoomSearch(countyRoomFocus())
 if(!current())return back()
 const available=countyStoreLimit(focus,key,stock),unit=key==='scrap'?2:1,weight=lootSnapshot(stock).weight,source=g[key],cap=countyFixtureCapacity(focus)
 const amounts=[...new Set([1,3,5,available])].filter(n=>n>0&&n<=available)
 show('loot','<small>'+focus.r.name+' · '+label+'</small><h2>Store '+goods[key].toLowerCase()+'</h2><p>Carried '+source+' · stored '+(stock[key]||0)+'</p><div class="resource-stack"><strong>'+weight+' / '+cap+'</strong><span>Fixture load · '+available+' more fit</span></div><p>These supplies stay in this exact fixture. They will not be carried, consumed or duplicated while away.</p>',[
  ['Back to container',back],...amounts.map(n=>['Store '+n+' '+goods[key].toLowerCase()+' · '+(weight+n*unit)+'/'+cap+' load',()=>{
   if(!current()||g[key]!==source||lootSnapshot(stock).weight!==weight||countyStoreLimit(focus,key,stock)<n)return back()
   g[key]-=n;stock[key]=(stock[key]||0)+n;refreshCountyRoom(focus.r.site);fieldLog('Stored '+n+' '+goods[key].toLowerCase()+' at '+focus.r.name+'.');save();back()
  }])])
}
function countyGearPlace(site,n){return 'county-fixture-'+site+'-'+n}
function countyGearCapacity(focus){return focus.n===0?6:focus.n===1?4:3}
function countyGearLoad(focus){return kitLoad(countyGearPlace(focus.r.site,focus.n))}
function countyGearAccess(focus,b,stock){return isCountySandbox()&&g.free===b&&sameCountySearch(focus.id)&&b.countyInteriors?.[focus.r.site]?.[focus.n]===stock&&shelterQuiet()}
function countyGearStoreReason(focus,id,b,stock){
 const o=b.kit.items[id]
 if(!countyGearAccess(focus,b,stock)||o?.place!=='pack')return 'Local access required'
 if(Object.values(b.kit.slots).includes(id))return 'Unequip first'
 if(b.flashlightOn===id)return 'Switch off first'
 if(countyGearLoad(focus)+patterns[o.type][2]>countyGearCapacity(focus))return 'No space'
 return ''
}
function countyGearMenu(focus,stock){
 const b=g.free,place=countyGearPlace(focus.r.site,focus.n),back=()=>countyRoomSearch(countyRoomFocus()),again=()=>countyGearMenu(focus,stock)
 if(!sameCountySearch(focus.id)||b.countyInteriors?.[focus.r.site]?.[focus.n]!==stock)return back()
 const k=b.kit,cap=countyGearCapacity(focus),used=countyGearLoad(focus),rows=[['Back to container',back],['Resume',play]]
 for(const id of kitIds(place)){
  const o=k.items[id],p=patterns[o.type]
  rows.push(['Take gear · '+p[0]+'<small>'+p[2]+' load · '+kitHint(o)+'</small>'+itemIcon(o.type),countyGearAccess(focus,b,stock)?()=>{
   if(!countyGearAccess(focus,b,stock)||k.items[id]!==o||o.place!==place)return again()
   if(kitMove(id,'pack')){refreshCountyRoom(focus.r.site);fieldLog(focus.r.name+' · Recovered '+p[0].toLowerCase()+' from gear compartment.');save()}again()
  }:null])
 }
 for(const id of orderedPack()){
  const o=k.items[id],p=patterns[o.type],reason=countyGearStoreReason(focus,id,b,stock)
  rows.push(['Store gear · '+p[0]+'<small>'+p[2]+' load · '+(reason||kitHint(o))+'</small>'+itemIcon(o.type),reason?null:()=>{
   if(k.items[id]!==o||countyGearStoreReason(focus,id,b,stock))return again()
   if(kitMove(id,place)){refreshCountyRoom(focus.r.site);fieldLog(focus.r.name+' · Stored '+p[0].toLowerCase()+' in gear compartment.');save()}again()
  }])
 }
 show('loot','<small>'+focus.r.name+' · '+focus.r.fixtures[focus.n][0]+'</small><h2>Gear compartment</h2><div class="resource-stack"><strong>'+used+' / '+cap+'</strong><span>Independent equipment load</span></div><p>Stash actual carried equipment and perishables here; existing ordinary supply load is unchanged. Unequip anything you want to store first. This is not powered cold storage: freshness and warmth still expire with time. No new supplies are created.</p>',rows,'',{shell:'county-gear-shell',tabs:true,groups:[{title:'Take gear',kind:'county-cache-take',match:s=>s.startsWith('Take gear')},{title:'Store gear',kind:'county-cache-store',match:s=>s.startsWith('Store gear')},{dock:true,match:()=>true}]})
}
// Distinct finite new finds are delivered once to sandbox saves. They never
// replenish the existing ordinary loot or reappear after use or disposal.
function ensureCountyFieldGear(){
 if(!isCountySandbox())return
 const k=g.free.kit;if(k.countyFieldV>=1)return;k.countyFieldV=1
 const finds=[[1,1,'cloth'],[3,1,'cloth'],[3,1,'cloth'],[4,0,'cloth'],[4,0,'cloth'],[6,1,'toolPliers']]
 finds.forEach(([site,n,type],i)=>{const id='county-field-'+i;if(!k.items[id])k.items[id]={type,place:countyGearPlace(site,n),left:patterns[type][3]||0}})
}
function countyBenchKind(focus){return focus?.n===0?(focus.r.site===3?'Workshop bench':focus.r.site===4?'Aid station':null):null}
function countyGoalAccess(focus,stock,b){
 return isCountySandbox()&&g.free===b&&sameCountySearch(focus.id)&&b.countyInteriors?.[focus.r.site]?.[focus.n]===stock&&shelterQuiet()
}
function countyGoalQuote(focus,stock,direction,b=g.free){return goalTransferQuote(stock,lootSnapshot(stock).weight,countyFixtureCapacity(focus),direction,b)}
function countyGoalCommit(focus,stock,b,quote){
 if(!countyGoalAccess(focus,stock,b)||!quote.total||JSON.stringify(countyGoalQuote(focus,stock,quote.direction,b))!==JSON.stringify(quote))return countyGoalMenu(focus,stock,quote.direction)
 const store=quote.direction==='store'
 for(const row of quote.rows)if(row.move){const n=store?row.move:-row.move;stock[row.key]=(stock[row.key]||0)+n;g[row.key]-=n}
 refreshCountyRoom(focus.r.site);fieldLog(focus.r.name+' · '+(store?'Stored ':'Took ')+quote.total+' actual goal-managed supplies '+(store?'in':'from')+' the '+focus.r.fixtures[focus.n][0].toLowerCase()+'.');save();countyGoalMenu(focus,stock,quote.direction)
}
function countyGoalMenu(focus,stock,direction='store'){
 if(!isCountySandbox()||g.free.countyInteriors?.[focus.r.site]?.[focus.n]!==stock)return play()
 const b=g.free,q=countyGoalQuote(focus,stock,direction,b),store=direction==='store',rows=q.rows.filter(r=>r.target),verb=store?'Store':'Take'
 const cards='<div class="base-summary"><div><small>Pack load</small><strong>'+q.load+' → '+q.afterPack+'/'+q.capacity+'</strong></div><div><small>Fixture load</small><strong>'+q.used+' → '+q.afterStorage+'/'+q.limit+'</strong></div><div><small>Units moved</small><strong>'+q.total+'</strong></div></div>'
 const plan=rows.map(r=>'<p><strong>'+safe(goods[r.key])+' · '+r.carried+' → '+(r.carried+(store?-r.move:r.move))+' / '+r.target+'</strong><br>'+verb+' '+r.move+' · Fixture '+r.n+' → '+(r.n+(store?r.move:-r.move))+'</p>').join('')
 const back=()=>countyRoomSearch(countyRoomFocus())
 show('loot','<small>'+focus.r.name+' · '+focus.r.fixtures[focus.n][0]+'</small><h2>'+(store?'Store county surplus':'Refill from county fixture')+'</h2>'+cards+(plan||'<p>Set active pack goals first. Off means leave that category alone.</p>')+'<details class="base-context"><summary>Actual searched ordinary supplies only</summary><p>'+(store?'Store only carried ordinary units above enabled goals, heavy scrap first, stopping at actual fixture capacity.':'Refill only missing enabled goals, water first, up to normal pack capacity.')+' Individual equipment and unconfigured categories remain separate. Stock, load and goal changes require a new quote; actual physical quiet access is required.</p></details>',[['Back to fixture',back],[store?'Switch to refill':'Switch to store surplus',()=>countyGoalMenu(focus,stock,store?'take':'store')],['Set pack goals',()=>packGoalsMenu(()=>countyGoalMenu(focus,stock,direction))],[verb+' '+q.total+' planned supplies',q.total&&countyGoalAccess(focus,stock,b)?()=>countyGoalCommit(focus,stock,b,q):null]])
}
function countyRoomSearch(focus){
 if(!focus||!sameCountySearch(focus.id))return play()
 const owner=g,stock=countyInteriorStock(focus),label=focus.r.fixtures[focus.n][0]
 const current=()=>g===owner&&sameCountySearch(focus.id)&&g.free.countyInteriors?.[focus.r.site]?.[focus.n]===stock&&!underPressure()
 const back=()=>countyRoomSearch(countyRoomFocus()),changed=()=>refreshCountyRoom(focus.r.site)
 const rows=[['Leave',play],['Pack goal transfers',()=>countyGoalMenu(focus,stock)],...Object.entries(goods).filter(([key])=>stock[key]).map(([key,name])=>['Take '+name.toLowerCase()+' · '+stock[key],()=>{if(current()&&stock[key]>0){stock[key]--;g[key]=(g[key]||0)+1;changed();save()}back()}])]
 const place=countyGearPlace(focus.r.site,focus.n),k=g.free.kit
 rows.push(['Gear compartment · '+countyGearLoad(focus)+'/'+countyGearCapacity(focus),()=>countyGearMenu(focus,stock)])
 for(const id of kitIds(place)){const item=k.items[id],p=patterns[item.type]
  rows.push(['Take '+p[0].toLowerCase()+'<small>'+p[2]+' load</small>'+itemIcon(item.type),()=>{if(current()&&k.items[id]===item&&item.place===place&&kitMove(id,'pack'))changed();back()}])
 }
 const bench=countyBenchKind(focus)
 if(bench)rows.push(['Use '+bench.toLowerCase(),current()&&shelterQuiet()?()=>{if(current()&&shelterQuiet())workbench(0,focus);else back()}:null])

 if(lootSnapshot(stock).total)rows.push(['Take all supplies',current()?()=>quickLoot(stock,label,current,back,changed):null])
 for(const [key,name] of Object.entries(goods))if(g[key]>0){const available=countyStoreLimit(focus,key,stock)
  rows.push(['Store '+name.toLowerCase()+' · '+(available?available+' fit':'No space'),current()&&available?()=>countyStoreQuote(focus,key,stock):null])
 }
 save();show('loot','<small>'+focus.r.name+' · '+loadText()+'</small><h2>'+label+'</h2><p>'+inventory(stock)+'</p><p>Ordinary fixture load · '+lootSnapshot(stock).weight+'/'+countyFixtureCapacity(focus)+' · County supplies and separate equipment finds remain here until taken.</p>'+(kitIds(place).length?'<p>Equipment finds · '+kitIds(place).length+'</p>':''),rows,'',countyCacheLayout)
}
// Previously credited CC0 furniture, visibly fitted into existing collision boxes.
const countyFurniture=[
 null,
 ['painted_wooden_bench','painted_wooden_cabinet'],
 ['painted_wooden_bench','Shelf_01'],
 ['painted_wooden_bench','painted_wooden_cabinet_02'],
 ['painted_wooden_cabinet','painted_wooden_bench'],
 ['painted_wooden_bench','Shelf_01'],
 ['painted_wooden_cabinet_02','Shelf_01'],
 ['Shelf_01','painted_wooden_cabinet'],
 ['painted_wooden_cabinet_02','painted_wooden_cabinet']
]
function refreshCountyRoom(site){
 const d=districts[site],key=d&&d[0]/64+','+d[1]/64,tile=cells.get(key)
 if(!tile)return
 const fresh=buildCell(tile.i,tile.j)
 gl.deleteBuffer(tile.model.b);cells.set(key,{i:tile.i,j:tile.j,...fresh})
}
function countySurfaceItems(r,n){
 const initial=r.fixtures[n][1],source=g.free.countyInteriors?.[r.site]?.[n]??initial,limit=countyFixtureCapacity({n})
 return Object.keys(goods).flatMap(key=>Array(Math.max(0,Math.min(limit,Math.floor(Number(source[key])||0)))).fill(key)).slice(0,limit)
}
function countySurface(r,n,x,z,y){
 const items=countySurfaceItems(r,n)
 for(const [i,key] of items.entries()){
  const row=Math.floor(i/4),count=Math.min(4,items.length-row*4),a=x+((i%4)-(count-1)/2)*.255,b=z+(items.length>4?(row===0?-.21:.17):-.07)
  if(key==='food'){
   cylinder(a,b,y,.097,.21,0xa34a34,7)
   cylinder(a,b,y+.07,.098,.072,0xddc69e,7)
   cylinder(a,b,y+.21,.095,.012,0xb1aaa0,7)
  }else if(key==='water')houseItem('water',a,b,y,.154,.154,.351)
  else if(key==='kits')houseItem('aid',a,b,y,.21,.26,.12)
  else if(key==='parts'){
   box(a,b,y,.105,.2,.09,0xc7a675)
   for(const side of [-1,1])box(a,b+side*.08,y,.111,.045,.096,0x86928e)
  }else for(let t=0;t<3;t++)box(a,b,y+t*.05,.246,.2,.049,t===1?0x5c554a:0x918572)
 }
}
// Shallow wall-mounted storage occupies only the existing wall's blocked
 // strip. It adds a new searchable fixture without trapping older saves.
// Small actual packed gear bundles on the lower compartment, not new loot.
function countyGearIndicator(r,n,a,b,y,wall=false){
 const place=countyGearPlace(r.site,n),ids=kitIds(place),k=g.free.kit
 for(const [i,id] of ids.slice(0,3).entries()){
  const o=k.items[id],type=patterns[o.type][1],ink=type==='Food'?0x8d7855:type==='Care'?0x94a08b:type==='Weapon'?0x68736c:0x6e7856
  const x=wall?a-.055:a-.32+i*.28,z=wall?b-.27+i*.27:b+.18
  box(x,z,y,wall?.15:.22,.20,.13,ink,MAT.denim)
  box(x,z,y+.13,wall?.15:.22,.055,.015,0xa29978,MAT.denim)
 }
}
function countyWallLocker(r,n,a,b){
 const k=r.wallLocker
 box(a+.07,b,.73,.10,1.02,1.02,k,MAT.corrugated)
 for(const z of [b-.46,b+.46]){box(a,z,.72,.24,.07,.98,0x514f49);box(a-.08,z,1.74,.25,.09,.06,0x4d4d46)}
 box(a,b,.72,.24,.96,.062,k,MAT.wornConcrete)
 box(a,b,1.15,.24,.96,.062,k,MAT.wornConcrete)
 box(a,b,1.69,.24,.96,.08,k,MAT.corrugated)
 for(const [i,key] of countySurfaceItems(r,n).entries()){
  const z=b+(i-1.5)*.19,x=a-.055,y=1.21
  if(key==='water')houseItem('water',x,z,y,.125,.125,.27)
  else if(key==='kits')houseItem('aid',x,z,y,.15,.17,.10)
  else if(key==='food')cylinder(x,z,y,.067,.14,0xa34a34,7)
  else box(x,z,y,.13,.14,.085,key==='parts'?0xc7a675:0x817861)
 }
 countyGearIndicator(r,n,a,b,.79,true)
}
// Distinct roofs over the original unchanged regional collision shell.
 // Intact sites use locally authored pitched geometry, never imply extra floors.
function countyRoofStyle(site){return ({1:'packing',2:'utility',4:'clinic',6:'forester',8:'boathouse'})[site]||'damaged'}
function countyRoofline(r){
 const {x,z,site,wall,material}=r,style=r.patched?'patched':countyRoofStyle(site),base=2.44,w=2.72,d=4.73
 const P=(a,b,h)=>[x+a,z+b,h],Q=(a,b,c,e,k,f=1,m=MAT.roof)=>quad(P(...a),P(...b),P(...c),P(...e),k,f,m),T=(a,b,c,k,f=1,m=material)=>tri(P(...a),P(...b),P(...c),k,f,m),B=(a,b,y,ww,dd,hh,k,m=MAT.roof)=>box(x+a,z+b,y,ww,dd,hh,k,m)
 if(style==='patched'){
  const ridge=2.99,k=site===5?0x6a7772:site===7?0x817866:0x786951
  for(const side of [-1,1])for(let n=0;n<6;n++){
   const a=-d+n*d/3,b=a+d/3
   Q([side*w,a,base],[side*w,b,base],[0,b,ridge],[0,a,ridge],n%3===0?0x686f68:k,side<0?.86:1,MAT.corrugated)
   beam(P(side*w,a,base+.025),P(0,a,ridge+.025),.019,0x96998b)
  }
  for(const side of [-1,1]){T([-2.5,side*4.5,base],[2.5,side*4.5,base],[0,side*4.5,ridge],wall,.91,material);beam(P(-w,side*d,base),P(0,side*d,ridge),.05,0x827d66);beam(P(w,side*d,base),P(0,side*d,ridge),.05,0x827d66)}
  B(0,0,ridge-.015,.15,d*2+.08,.09,0x8d8b78,MAT.paintedRust)
 }else if(style==='utility'){
  const high=3.22,low=2.46,k=0x71817e
  Q([-w,-d,low],[w,-d,high],[w,d,high],[-w,d,low],k,.96,MAT.corrugated)
  Q([-2.5,-4.5,base],[2.5,-4.5,base],[2.5,-4.5,high],[-2.5,-4.5,low],wall,.92,material)
  Q([-2.5,4.5,base],[2.5,4.5,base],[2.5,4.5,high],[-2.5,4.5,low],wall,.82,material)
  Q([2.5,-4.5,base],[2.5,4.5,base],[2.5,4.5,high],[2.5,-4.5,high],wall,.86,material)
  for(let z0=-4.5;z0<=4.5;z0+=1.5)beam(P(-w,z0,low+.018),P(w,z0,high+.018),.025,0x8f9990)
  B(-w,0,low-.035,.11,d*2+.12,.09,0x596a65,MAT.paintedRust)
  cylinder(x+.85,z+1.6,base+.52,.135,.55,0x88938a,10,.105)
 }else if(style==='clinic'){
  const h=3.10,k=0x71817c,a=[-w,-d,base],b=[w,-d,base],c=[w,d,base],e=[-w,d,base],near=[0,-2.02,h],far=[0,2.02,h]
  Q(a,e,far,near,k,.88);Q(b,c,far,near,0x87958d,1)
  T(a,b,near,0x798983,.88,MAT.roof);T(e,c,far,0x798983,.78,MAT.roof)
  B(0,0,h-.02,.13,4.2,.09,0x9da99f,MAT.paintedRust)
  for(const side of [-1,1]){B(side*w,0,base-.02,.10,d*2,.13,0x6c8a82,MAT.paintedRust);B(0,side*d,base-.02,w*2,.10,.13,0x6c8a82,MAT.paintedRust)}
 }else if(style!=='damaged'){
  const h=style==='boathouse'?3.70:style==='forester'?3.52:3.20,k=style==='forester'?0x656a4d:style==='boathouse'?0x567479:0x8a7660,materialRoof=style==='forester'?MAT.roof:MAT.corrugated
  Q([-w,-d,base],[-w,d,base],[0,d,h],[0,-d,h],k,.88,materialRoof)
  Q([w,-d,base],[w,d,base],[0,d,h],[0,-d,h],k,1,materialRoof)
  for(const s of [-1,1]){T([-2.5,s*4.5,base],[2.5,s*4.5,base],[0,s*4.5,h],wall,.88,material);beam(P(-w,s*d,base),P(0,s*d,h),.065,0x9c9581);beam(P(w,s*d,base),P(0,s*d,h),.065,0x9c9581)}
  B(0,0,h-.04,.13,d*2+.13,.11,0x5b625a,MAT.paintedRust)
  for(const s of [-1,1])B(s*w,0,base-.035,.11,d*2,.10,0x776e5c,MAT.paintedRust)
  if(style==='forester'){B(1.05,1.35,base+.66,.38,.42,.90,0x8b6d5a,MAT.brokenBrick);B(1.05,1.35,base+1.56,.48,.52,.11,0x4b5149)}
  if(style==='packing')for(const s of [-1,1])beam(P(s*w,-d+.35,base-.07),P(s*w,d-.35,base-.07),.045,0x8c8c7e)
  if(style==='boathouse'){B(0,-d-.01,h-.39,.58,.09,.20,0x3c5457);for(const a of [-.18,0,.18])B(a,-d-.07,h-.38,.038,.025,.18,0x9caaa2)}
 }else B(0,0,base,w*2,d*2,.19,0x353f3d)
}
// Fixed, role-specific environment details remain inside wall-blocked strips.
 // These are scenery, not additional simulated items or loot.
function countyIdentity(r,cut,reveal){
 const {x,z,front,site}=r,B=(a,b,y,w,d,h,k,m=0)=>box(x+a,z+b,y,w,d,h,k,m),C=(a,b,y,rad,h,k,n=8)=>cylinder(x+a,z+b,y,rad,h,k,n)
 const windowInk=[0,0x6b755c,0x536c71,0x6b5b44,0x8a9b92,0x6d7370,0x66735b,0x88786a,0x5e8583][site]
 if(!cut){
  for(const side of [-1,1]){
   const a=side*1.68,b=front-z-.115
   B(a,b,.91,1.18,.07,.84,0x524e43,MAT.wornWood)
   B(a,b-.045,1.00,1.02,.026,.66,windowInk)
   for(const u of [-.32,0,.32])B(a+u,b-.067,1.00,.035,.026,.66,0x48534f)
   B(a,b-.068,1.32,1.03,.025,.044,0x48534f);B(a,b-.07,.93,1.25,.10,.065,0x85877b)
   if(site===2||site===5)for(let j=0;j<5;j++)B(a,b-.09,1.03+j*.12,.98,.033,.025,0x79827c,MAT.corrugated)
  }
 }
 // Each scene has its own stationary role detail on the far wall(s).
 if(site===1){ // packing gridded trays and a fixed sorting-scale dial
  for(let j=0;j<3;j++)B(-2.25,-.55+j*.37,.70,.13,.32,.52,0x8b7554,MAT.wornWood)
  for(let j=0;j<4;j++)B(-2.17,-.55+j*.24,.96,.08,.026,.31,0x4f5141)
 }else if(site===2){ // relay switch panel and conduit housing
  B(-2.25,-1.45,1.16,.16,.72,.65,0x536365,MAT.corrugated)
  for(let j=0;j<3;j++)B(-2.15,-1.65+j*.20,1.32,.045,.11,.085,0x84978d)
  B(-2.27,-1.45,1.82,.07,.07,.42,0x949b8d)
 }else if(site===3){ // workshop timber rack, separated from actual salvage
  for(let j=0;j<5;j++)B(-2.23,-1.60+j*.30,.38,.15,.22,1.48,0x786044,MAT.boards)
  for(const h of [.61,1.40])B(-2.16,-1.0,h,.08,1.55,.07,0x4f5149,MAT.rust)
 }else if(site===4){ // folded medical screen, mounted on the far wall strip
  for(let j=0;j<3;j++)B(-2.23,-1.60+j*.29,.52,.12,.27,1.43,0x8c9990,MAT.plaster)
  for(let j=0;j<4;j++)B(-2.16,-1.73+j*.29,.27,.055,.055,1.78,0x6e7774)
  B(-2.17,-1.30,2.02,.08,1.00,.06,0xa4aca2)
 }else if(site===5){ // dispatch pigeonholes, no letters or items generated
  B(-2.24,-1.45,1.07,.16,1.21,.64,0x736248,MAT.wornWood)
  for(let j=0;j<4;j++)B(-2.145,-1.85+j*.27,1.12,.045,.18,.40,0x343d39)
  B(-2.14,-1.45,1.30,.04,1.05,.035,0xb0a48a)
 }else if(site===6){ // hanging canvas rain cape and peg strip
  B(-2.24,-1.1,1.72,.12,1.35,.11,0x66523b,MAT.wornWood)
  for(let j=0;j<4;j++){B(-2.145,-1.55+j*.30,1.71,.08,.045,.11,0x7d7c6b)}
  B(-2.21,-1.22,.65,.13,.52,1.0,0x656c51);B(-2.14,-1.22,1.37,.11,.66,.30,0x78816a)
 }else if(site===7){ // caretaker picture frames and calendar
  for(const [b,h,k] of [[-1.7,1.36,0x8f856e],[-1.05,1.47,0x737d70],[-.5,1.38,0xb6ab92]]){B(-2.25,b,h,.12,.46,.43,0x6c5843);B(-2.17,b,h+.055,.04,.35,.32,k)}
 }else if(site===8){ // a fixed life-ring and paddle rack
  for(let j=0;j<12;j++){const a=j*Math.PI/6,u=(j+1)*Math.PI/6;beam([x-2.19,z-1.5+Math.cos(a)*.37,1.3+Math.sin(a)*.37],[x-2.19,z-1.5+Math.cos(u)*.37,1.3+Math.sin(u)*.37],.075,j%3===0?0xb7b5a0:0xad6f4b)}
  for(const b of [-.55,-.25]){B(-2.23,b,.41,.08,.08,1.55,0x806b4c);B(-2.19,b,1.46,.09,.20,.56,0x8d795b,MAT.wornWood)}
 }
}
// Original low-profile floor finishing and wear. All detail stays below
// furniture and feet, so previously saved player positions stay traversable.
function countyRoomFinish(r){
 const {x,z,site}=r,B=(a,b,w,d,k,m=0,y=.247)=>box(x+a,z+b,y,w,d,0,k,m)
 const cloth=[0,0x857252,0,0,0x657e75,0,0x76815b,0x886550,0x4b7779][site]
 const work=[2,3,5].includes(site)
 // Each original site retains its base floor, but has a visible worn route.
 if(work){
  const ink=site===2?0x9b9b70:site===3?0xae9060:0xa99b78
  for(const side of [-1,1])for(let n=0;n<5;n++){
   const d=-2.2+n*.90
   B(side*.92,d,.055,.66,ink,0,.249)
   if(n!==4)B(side*.92,d+.4,.038,.09,0x77735f,0,.25)
  }
  for(const side of [-1,1])for(let n=0;n<3;n++){B(side*(.48+n*.17),-2.75,.093,.32,ink,0,.249)}
 }else{
  // Woven runner, clinic washable mat, or boathouse rubber tread.
  const a=site===4?.46:site===8?.52:.38,b=-1.36,w=site===4?1.40:1.26,d=site===7?2.62:2.22
  B(a,b,w,d,cloth,site===4?MAT.wornTile:site===8?MAT.denim:MAT.carpet)
  B(a-w/2+.095,b,.060,d-.08,0xa79a79,0,.250);B(a+w/2-.095,b,.060,d-.08,0xa79a79,0,.250)
  for(const side of [-1,1])B(a,b+side*(d/2-.06),w-.10,.075,0x555847,0,.250)
  if(site===6||site===7)for(let n=0;n<5;n++)B(a,b-.70+n*.34,w-.24,.034,site===7?0xb3a07b:0x9ca17d,MAT.carpet,.251)
  if(site===8)for(let n=0;n<9;n++)B(a,b-.92+n*.22,w-.25,.028,0x425659,MAT.denim,.251)
 }
 // Visible threshold mat (outside the actual doorway swing); no pickup.
 B(.02,-3.12,.92,.49,site===4?0x566d64:0x534e43,MAT.carpet,.259)
 for(let n=0;n<5;n++)B(.02,-3.32+n*.10,.82,.023,0x807765,0,.260)
 // Narrow floor trim remains flush with the existing wall's collision strip.
 const trim=site===4?0x667b72:site===5||site===2?0x626761:0x655b48
 for(const side of [-1,1])for(let n=0;n<7;n++){
  const b=(n-3)*1.17
  if(side===-1&&countyHatchPoint(r)&&Math.abs(b-2.55)<1.30)continue
  B(side*2.22,b,.085,1.11,trim,0,.249)
 }
 for(let n=0;n<4;n++)B((n-1.5)*1.13,4.18,1.08,.09,trim,0,.249)
 // Deterministic, faint scuffs concentrated near workbench legs and room edges.
 for(let n=0;n<9;n++){
  const side=n%2?1:-1,a=side*(1.35+hash(site*103,n)*.39),b=-.1+hash(n*93,site*59)*3.45
  const ink=site===4?0x666c63:work?0x51554c:0x665e4c
  countyWornPatch({x:x+a,z:z+b,angle:hash(site,n+48)*6.28,wide:.07+hash(n,site+21)*.12,long:.16+hash(n+73,site)*.26},.249,ink,site===4?MAT.wornTile:work?MAT.wornConcrete:MAT.wornWood)
 }
}
// Original shallow exterior detail follows the actual wall shell, cutaway,
// side hatch, roof state and site material. No new collision or items.
function countyFacadeProfile(r,cut,reveal){
 const metal=[2,5].includes(r.site),plaster=[4,7].includes(r.site)
 return {kind:metal?'metal':plaster?'plaster':'timber',left:cut?1.65:2.2,right:reveal?.54:cut?1.65:2.2,back:reveal?.72:2.2,front:cut?1.3:2.2,roof:!!r.roofed&&!cut&&!reveal,hatch:!!countyHatchPoint(r),patched:!!r.patched}
}
function countyFacadeTrim(r,cut,reveal){
 const {x,z,front,site}=r,f=countyFacadeProfile(r,cut,reveal)
 const B=(a,b,y,w,d,h,k,m=0)=>box(x+a,z+b,y,w,d,h,k,m)
 const ink=f.kind==='metal'?0x4a5654:f.kind==='plaster'?0x6f7569:0x574e40,edge=f.kind==='metal'?0x89908a:f.kind==='plaster'?0x929d91:0x8b7b60
 // Real shallow foundation skirt remains only in the existing wall strips.
 for(const a of [-1,1]){
  const h=a<0?f.left:f.right
  for(const b of [-3.25,-1.05,1.15,3.35]){
   if(a<0&&f.hatch&&Math.abs(b-2.55)<1.60)continue
   B(a*2.5,b,.24,.055,2.05,.24,ink,MAT.wornConcrete)
   B(a*2.534,b,.48,.035,2.03,.055,edge,MAT.wornConcrete)
  }
  // Vertical seams and small cladding supports stay aligned to actual wall.
  for(const b of [-3.56,-1.74,.08,1.90,3.72]){
   if(a<0&&f.hatch&&Math.abs(b-2.55)<.86)continue
   if(h>.85)B(a*2.515,b,.51,.045,.065,h-.31,ink,f.kind==='metal'?MAT.corrugated:MAT.wornWood)
  }
 }
 // Recesses are decorative, not pretend windows; no panels across openings.
 for(const a of [-1,1]){
  B(a*1.68,front-z-.13,.24,1.62,.06,.24,ink,MAT.wornConcrete)
  B(a*1.68,front-z-.16,.48,1.61,.035,.055,edge,MAT.wornConcrete)
  B(a*.89,front-z-.14,.32,.095,.065,Math.max(.20,f.front-.15),edge,MAT.wornWood)
 }
 B(0,front-z-.175,.24,1.49,.13,.045,0x82735c,MAT.wornConcrete)
 // Bounded deterministic chips/oxidation along the material base. Flat quads
 // avoid mesh clutter and keep floors and the cutaway walls unobstructed.
 for(const a of [-1,1])for(let i=0;i<8;i++){
  const b=-4.1+i*1.14+hash(site,i)*.15
  if(a<0&&f.hatch&&Math.abs(b-2.55)<.87)continue
  const h=.56+hash(i+21,site)*.18,w=.10+hash(site*13,i)*.16
  const c=f.kind==='metal'?0x756351:f.kind==='plaster'?0x656e60:0x655744,xx=x+a*2.552
  tri([xx,z+b-w,h],[xx,z+b+w,h+.04],[xx,z+b+.025,h+.13],c,.86)
 }
 // Fully visible actual roofs have rain gutters and fixed downpipes.
 // Damaged/unrepaired roof gets only short remaining lower brackets.
 if(f.roof){
  const material=f.kind==='metal'?MAT.paintedRust:MAT.corrugated
  for(const a of [-1,1]){
   const y=countyRoofStyle(site)==='utility'&&!f.patched&&a>0?3.13:2.34
   B(a*2.69,0,y,.16,9.25,.095,0x505f5b,material)
   B(a*2.65,0,y+.075,.035,9.25,.04,0x87938a,material)
   const b=-3.95
   beam([x+a*2.69,z+b,y+.02],[x+a*2.54,z+b,y-.19],.045,0x6c7a73)
   B(a*2.54,b,.42,.09,.11,y-.55,0x6c7a73,material)
   for(const yy of [.66,y-.40])B(a*2.55,b,yy,.11,.135,.053,0x414e49)
   beam([x+a*2.54,z+b,.45],[x+a*2.61,z+b-.13,.30],.048,0x59675e)
  }
 }else if(!r.roofed){
  for(const a of [-1,1])for(const b of [-3.8,.45])B(a*2.51,b,1.61,.08,.11,.13,0x6b6557,MAT.paintedRust)
 }
}
function drawCountyRoom(r,hard){
 const {x,z,front,wall,material,floor,site}=r,cut=!r.roofed||countyRoofCutSite===site,reveal=countyRevealSite===site
 box(x,z,.11,5,9,.13,0x736c5a,floor);countyRoomFinish(r)
 const barrier=(a,b,w,d,h)=>{box(a,b,.24,w,d,h,wall,material);hard(a,b,w,d)}
 // Damaged roof and low cutaway frontage expose a genuine traversable interior.
 const hatch=countyHatchPoint(r)
 if(hatch){
  const [a,b]=hatch,state=countyHatchState(r),h=cut?1.65:2.2
  barrier(a,z-1.35,.2,6.3,h);barrier(a,z+3.90,.2,1.2,h)
  for(const side of [-1,1])box(a,b+side*.755,.24,.26,.09,h,0x594b40,MAT.wornWood)
  box(a,b,.24+h-.12,.28,1.60,.12,0x655747,MAT.corrugated)
  if(!state.open){box(a,b,.24,.15,1.50,h-.12,0x68746f,MAT.corrugated);hard(a,b,.2,1.50);box(a-.095,b+.51,.99,.058,.13,.07,0xa5956e)}
  else if(state.broken)for(const side of [-1,1])box(a,b+side*.68,.24,.12,.13,.44,0x6c5e4e)
 }else barrier(x-2.4,z,.2,9,cut?1.65:2.2)
 barrier(x+2.4,z,.2,9,reveal?.54:cut?1.65:2.2);barrier(x,z+4.4,5,.2,reveal?.72:2.2)
 barrier(x-1.68,front,1.64,.2,cut?1.3:2.2);barrier(x+1.68,front,1.64,.2,cut?1.3:2.2)
 for(const a of [-2.33,2.33]){box(x+a,z,reveal&&a>0?.78:1.91,.42,9,reveal&&a>0?.12:.18,0x353f3d,MAT.roof);box(x+a,front,.22,.28,.26,1.95,0x514938)}
 if(reveal)box(x,z+4.4,.96,5,.26,.10,0x353f3d,MAT.roof)
 else if(cut)box(x,z+3.95,2.44,5,1.08,.19,0x353f3d,MAT.roof)
 else countyRoofline(r)
 box(x,front,.24,1.55,.32,.08,0x655747,MAT.wornConcrete)
 const d=countyDoorState(r),wood=0x66503a
 for(const a of [-.82,.82])box(x+a,front,.24,.095,.18,1.94,0x4d4338,MAT.wornWood)
 box(x,front,2.16,1.73,.18,.09,0x4d4338,MAT.wornWood)
 if(d.closed){
  box(x,front,.31,1.5,.13,1.82,wood,MAT.peelingWood);hard(x,front,1.5,.13)
  box(x+.58,front-.09,1.16,.12,.06,.065,0xb3a06f)
  for(let n=0;n<d.wear;n++)box(x-.37+n*.38,front-.075,.64+n*.26,.28,.026,.06,0x302721)
  for(let n=0;n<countyDoorBrace(r);n++){const y=.73+n*.62;box(x,front-.095,y,1.27,.045,.12,0x778077,MAT.paintedRust);for(const side of [-1,1])box(x+side*.54,front-.12,y+.025,.045,.025,.055,0xb0a78e)}
 }else if(!d.broken){
  // Hinge leaf rests against the side, leaving the centre walkable.
  box(x-.77,front+.77,.31,.10,1.44,1.82,wood,MAT.peelingWood)
  hard(x-.77,front+.77,.10,1.44)
  for(let n=0;n<countyDoorBrace(r);n++){const y=.73+n*.62;box(x-.84,front+.77,y,.045,1.27,.12,0x778077,MAT.paintedRust);for(const side of [-1,1])box(x-.87,front+.77+side*.54,y+.025,.025,.045,.055,0xb0a78e)}
 }else{
  for(const a of [-.66,.66])box(x+a,front,.31,.17,.11,.52,a<0?wood:0x493a2e,MAT.wornWood)
 }
 // Left work surface and right cabinet are the actual collision/search locations.
 for(const [n,[a,b]] of r.spots.entries()){
  if(n===2){countyWallLocker(r,n,a,b);continue}
  const k=site===4?0x78877f:site===2||site===5?0x47534d:0x725c46
  const h=n===0?.89:1.35
  const fitted=fifthFitted('interiors',countyFurniture[site][n],a,b,.24,1.14,.84,h,0)
  if(!fitted){
   box(a,b,.24,1.14,.84,h,k,n===0?MAT.wornWood:MAT.corrugated)
   box(a,b,.24+h,1.14,.84,.04,0x4b5149,n===0?MAT.wornWood:MAT.wornConcrete)
  }
  hard(a,b,1.14,.84)
  countySurface(r,n,a,b,.24+h+(fitted?.004:.044));countyGearIndicator(r,n,a,b,.28)
 }
 if(countyNoticeDefs[site]){
  const [a,b]=countyNoticePoint(r)
  for(const u of [-.48,.48])box(a+u,b,.24,.07,.10,1.68,0x6c6751,MAT.wornWood)
  box(a,b,1.13,1.05,.09,.64,0x7a715e,MAT.wornWood)
  box(a-.21,b-.064,1.22,.29,.022,.42,0xd1c3a1)
  box(a+.21,b-.064,1.31,.28,.022,.29,0xb7b3a0)
  for(let j=0;j<4;j++)box(a-.21,b-.079,1.31+j*.065,.18,.01,.012,0x827e70)
 }
 const water=g.free.countyWater?.[site]
 if(water){
  const [a,b]=countyWaterPoint(r)
  box(a+.12,b,.24,.30,.72,1.03,0x596e70,MAT.corrugated)
  box(a+.14,b,1.27,.36,.78,.10,0x59615c)
  box(a+.12,b+.20,1.37,.09,.10,.80,0x807c69)
  box(a-.012,b,.40,.08,.13,.10,0x9d8d60)
  const fill=countyWaterCount(water)/countyWaterCapacity;if(fill)box(a-.005,b+.17,.31,.022,.05,.79*fill,0x6ea9ad)
  if(water.filter){box(a-.06,b-.19,.97,.15,.18,.22,0x68736b);box(a-.13,b-.19,1.04,.025,.05,.045,countyFilterLeft(water)?0x8dbb96:0x9c6c58)}
 }
 if(g.free.countyCots?.[site]){
  const [a,b]=countyCotPoint(r)
  for(const u of [-.26,.26])for(const v of [-.71,.71])box(a+u,b+v,.24,.065,.065,.42,0x626963)
  box(a,b,.61,.60,1.55,.075,0x6f7660,MAT.wornWood)
  box(a,b-.42,.69,.54,.55,.085,0x7d867d,MAT.wornWood)
  box(a,b+.51,.69,.49,.32,.08,0xb8b69d)
  hard(a,b,.64,1.60)
 }
 if(g.free.countyLamps?.[site]){
  const [a,b]=countyLampPoint(r)
  box(a-.055,b,1.38,.11,.29,.40,0x4a5853,MAT.paintedRust)
  box(a+.038,b,1.43,.13,.24,.29,0x8d9383,MAT.corrugated)
  box(a+.12,b,1.48,.025,.18,.19,0xc6bc9b)
 }
 if(g.free.countyStoves?.[site]){
  const [a,b]=countyStovePoint(r)
  for(const u of [-.23,.23])for(const q of [-.29,.29])box(a+u,b+q,.24,.055,.055,.53,0x4e5751)
  box(a,b,.76,.60,.74,.10,0x626d63,MAT.corrugated)
  box(a,b,.86,.52,.65,.22,0x4b534d,MAT.paintedRust)
  cylinder(a,b,1.08,.18,.028,0x313a36,12,.15)
  box(a-.28,b,1.01,.035,.18,.09,0x969077)
  hard(a,b,.60,.74)
 }
 countyIdentity(r,cut,reveal);countyFacadeTrim(r,cut,reveal)
 // A weathered threshold and cracked plaster/paint are static details, not loot.
 for(let q=-2;q<=2;q++){box(x+q*.7,z-3.65,.245,.18,.6,.012,0x6d6458,MAT.wornConcrete);if(!reveal)box(x+q*.7,z+4.26,1.58,.15,.03,.44,0x57584e)}
}

function hash(i,j){let a=Math.imul(i,73856093)^Math.imul(j,19349663);a=Math.imul(a^(a>>>16),2246822519);return ((a^(a>>>13))>>>0)/4294967296}
function cellInfo(i,j){
 let site=districts.findIndex(d=>d[0]===64*i&&d[1]===64*j),kind=site>0?site%4:Math.floor(hash(i,j)*4)
 return {site,kind,x:i*64+(hash(j+42,i)>.5?10:-10),z:j*64+10,key:i+','+j}
}
// Faded enamel lettering. Columns run from the top down, one bit per row.
// Merge adjacent painted pixels into strips on the existing shelter fascia.
const stencil={
 A:[126,9,9,9,126],B:[127,73,73,73,54],C:[62,65,65,65,34],D:[127,65,65,34,28],
 E:[127,73,73,73,65],F:[127,9,9,9,1],G:[62,65,73,73,58],H:[127,8,8,8,127],
 I:[65,65,127,65,65],L:[127,64,64,64,64],M:[127,2,12,2,127],N:[127,4,8,16,127],
 O:[62,65,65,65,62],P:[127,9,9,9,6],R:[127,9,25,41,70],S:[38,73,73,73,50],
 T:[1,1,127,1,1],U:[63,64,64,64,63],W:[63,64,56,64,63],Y:[3,4,120,4,3],' ':[]
}
const enamel=[0,0x8f3e2c,0x365865,0x744022,0x33685c,0x714733,0x344c3a,0x843835,0x324c67]
function waypointPaint(x,z,site){
 const label=districts[site][2].toUpperCase()
 const w=label.length*.54+.49
 const panel=(l,r,b,t,k,depth=.11)=>{
  const at=(a,h)=>[x+a,z-2+depth,h]
  quad(at(l,b),at(r,b),at(r,t),at(l,t),k)
 }
 box(x,z-2,3.33,w,.18,1.02,enamel[site])
 for(const y of [3.39,4.26])panel(-w/2+.06,w/2-.06,y,y+.022,0xc8b998)
 for(const edge of [-1,1]){
  const a=edge*(w/2-.096)
  for(const h of [3.52,4.12])panel(a-.03,a+.03,h,h+.06,0x36291f)
 }
 // Glyph geometry sampled offline from actual Barlow MSDF atlas.
 const font=ABSENTSignArt,advance=[...label].reduce((n,c)=>n+(font.glyphs[c]?.a||0),0)
 const em=Math.min(.95,(w-.45)/Math.max(advance,1)),u=em/font.size,baseline=3.53
 let pen=-advance*em/2
 for(const c of label){
  const glyph=font.glyphs[c]
  if(!glyph)continue
  for(const [a,b,c,d] of glyph.r||[]){
   const left=pen+glyph.x*em,top=baseline-glyph.y*em
   panel(left+a*u,left+c*u,top-d*u,top-b*u,0xe4d4ae,.12)
  }
  pen+=glyph.a*em
 }
 for(let i=0;i<17;i++){
  const a=(hash(site,i+377)-.5)*(w-.2),h=3.33+.98*hash(i+21,site)
  panel(a,a+.025+.06*hash(i,site),h,h+.02,0x634334,.13)
 }
 // Old fittings remain bolted to the posts even after the last shift.
 if(site===4){
  box(x-3,z-2.86,1.51,.95,.085,1.12,0x2e594e)
  box(x-3,z-2.80,1.7,.19,.04,.74,0xd3dbba)
  box(x-3,z-2.80,1.97,.73,.04,.19,0xd3dbba)
 }else if(site===5){
  for(const n of [-3,3])for(let j=0;j<6;j++)
   box(x+n,z-3,.35+j*.29,.18,.18,.15,0xd79b3a)
 }else if(site===6){
  const at=(i,r,d=0)=>[x-3+r*Math.sin(i),z-2.76+d,2.29+r*Math.cos(i)]
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   tri(at(0,0),at(a,.49),at(a+Math.PI/6,.49),0xc8c0a2)
   beam(at(a,.37,.018),at(a,.44,.018),.022,0x232323)
  }
  box(x-3,z-2.9,1.84,.91,.2,.91,0x392f27)
  beam([x-3,z-2.72,2.29],[x-2.81,z-2.72,2.51],.026,0x251b1a)
  beam([x-3,z-2.72,2.29],[x-3.32,z-2.72,2.13],.018,0x251b1a)
 }else if(site===8){
  box(x-3,z-2.88,.1,.32,.12,2.45,0xdfc797)
  for(let i=0;i<16;i++)box(x-3.08,z-2.80,.21+i*.15,i%4?.1:.26,.042,.043,0x713525)
  for(const n of [-6,-3,0,3,6])box(x+n,z-3,.15,.18,.18,.66,0x39463b)
 }
 // Traces are independent of visitors. No new blockers or navigation targets.
 const floor=(u,v,w,d,k,h=.106)=>box(x+u,z+v,h,w,d,0,k)
 if(site===1){
  for(let j=0;j<12;j++){
   const u=x-1.62+.76*hash(j,42),v=z-1+2*hash(19,j)
   if(j===0)importedProp('pear',u,v,.105,.18,j*.7)
   else if(j===3)foodShipItem('apple',u,v,.105,.15,.15,.16,j*.7)
   else if(j>=4){cylinder(u,v,.105,.075,.12,j%3?0x9c3924:0xbe8137,6,.055);box(u,v,.224,.015,.015,.04,0x472e22)}
  }
 }else if(site===3){
  for(let j=0;j<54;j++)floor(-.95+hash(j,41)*2.25,.31+hash(31,j)*3,.07,.055,j%3?0xaf8345:0xb29a76)
  for(let j=0;j<6;j++){
   const u=.32+j*.27+(j%2?.18:-.18),v=.72+j*.47
   floor(u,v,.15,.18,0x372c1d,.111);floor(u-.04,v-.15,.12,.07,0x413526,.111)
  }
 }else if(site===2||site===7){
  // Coiled feed line with a broken tail.
  for(let j=0;j<25;j++){
   const at=t=>[x-1.28+Math.cos(t*.49)*(.26+t*.009),z+Math.sin(t*.49)*(.26+t*.009),.137]
   beam(at(j),at(j+1),.024,0x272220)
  }
  beam([x-.83,z-.16,.135],[x-.86,z-1.73,.135],.024,0x272220)
  box(x-.86,z-1.73,.115,.085,.17,.088,0xbc935a)
 }else{
  for(let j=0;j<4;j++){
   const u=-1.6+hash(j,site),v=-1.4+j*.69+hash(site,j)*.24
   floor(u,v,.29,.42,j===0?0xaf996b:0xd0c8af)
   floor(u,v-.13,.22,.049,enamel[site],.112)
   for(let k=0;k<3;k++)floor(u,v+k*.05,.15+.02*k,.016,0x524b43,.112)
  }
 }
}

const reliefGrid=Uint8Array.from({length:ABSENTTerrainData.size**2},(_,i)=>parseInt(ABSENTTerrainData.heightHex.slice(i*2,i*2+2),16))
function terrainRelief(i,j){
 const size=ABSENTTerrainData.size,x=(i%size+size)%size,z=(j%size+size)%size
 return reliefGrid[z*size+x]/127.5-1
}
// Deterministic hand-shaped verge patches, seed heads and old road repairs.
// Bounded to streamed county cells, never touch the original world RNG or collision.
function countyRoadDetails(i,j,t){
 const X=i*64,Z=j*64,main=(t?j:i)%4===0,crossing=(t?i:j)%4===0?3.55:1.95,edge=main?3:1.45,out=[]
 const point=(a,b)=>t?[X+b,Z+a]:[X+a,Z+b],r=(n,k)=>hash(i*127+j*53+t*431+n*97,k*79+j*181-19)
 for(const side of [-1,1])for(let n=0;n<14;n++){
  const id=n+(side+1)*9,along=(n-6.5)*4.15+(r(id,0)-.5)*1.3
  if(Math.abs(along)<crossing+1.6||Math.abs(along)>29.8)continue
  const [x,z]=point(side*(edge+.83+r(id,1)*.32),along)
  out.push({kind:'verge',x,z,angle:t?0:Math.PI/2,wide:.26+r(id,2)*.28,long:.55+r(id,3)*.66,shade:r(id,4)})
  if(r(id,5)>.32)for(let q=0;q<3;q++){
   const [a,b]=point(side*(edge+1.27+r(id,q+6)*.56),along+(q-1)*.32)
   out.push({kind:'grass',x:a,z:b,angle:r(id,q+9)*6.28,wide:.28+r(id,q+12)*.26,height:.18+r(id,q+15)*.23,shade:r(id,q+18)})
  }
  if(main&&r(id,22)>.67){
   const [a,b]=point(side*(1.78+r(id,23)*.38),along)
   out.push({kind:'repair',x:a,z:b,angle:t?0:Math.PI/2,wide:.24+r(id,24)*.24,long:.52+r(id,25)*.71,shade:r(id,26)})
  }
 }
 return out
}
function countyWornPatch(o,y,k,material){
 const ca=Math.cos(o.angle),sa=Math.sin(o.angle),corners=[[-.46,-.70],[.24,-1],[.91,-.57],[.72,.53],[-.20,.94],[-.86,.37]]
 const pts=corners.map(([a,b])=>[o.x+b*o.long*ca-a*o.wide*sa,o.z+b*o.long*sa+a*o.wide*ca,y])
 for(let q=0;q<pts.length;q++)tri([o.x,o.z,y],pts[q],pts[(q+1)%pts.length],k,.93+(q%3)*.035,material)
}
function drawCountyRoadDetails(i,j,t){
 for(const o of countyRoadDetails(i,j,t)){
  if(o.kind==='verge')countyWornPatch(o,.030,o.shade>.5?0x686759:0x514f43,o.shade>.5?MAT.gravelVerge:MAT.leaves)
  else if(o.kind==='repair')countyWornPatch(o,.127,o.shade>.5?0x323735:0x3f403c,MAT.countyAsphalt)
  else{
   grassClump(o.x,o.z,.023,o.wide,o.height,o.shade>.5?0x687450:0x4b5940,o.angle)
   if(o.shade>.75){const tip=[o.x+.06,o.z+.035,.023+o.height*1.78];for(const side of [0,1]){const dx=side?.008:0,dz=side?0:.008;tri([o.x-dx,o.z-dz,.023],[o.x+dx,o.z+dz,.023],tip,0x665f3b);tri([tip[0]-dx*3,tip[1]-dz*3,tip[2]-.04],[tip[0]+dx*3,tip[1]+dz*3,tip[2]-.04],[tip[0],tip[1],tip[2]+.045],0x9b8650)}}
  }
 }
}
function countyFoundationGrowth(r){
 // Decorate only the exterior side/rear edge, leaving both working doors clear.
 const out=[]
 for(const side of [-1,1])for(let n=0;n<7;n++){
  const b=r.z+(n-3)*1.15
  if(side===-1&&countyHatchPoint(r)&&Math.abs(b-(r.z+2.55))<1.35)continue
  const q=hash(r.site*91+n*7,side*163+18),x=r.x+side*(2.74+q*.19)
  out.push({x,z:b,angle:q*6.28,wide:.28+q*.20,height:.18+q*.13})
 }
 return out
}
function drawCountyFoundationGrowth(r){
 for(const o of countyFoundationGrowth(r)){
  countyWornPatch({...o,long:.28,angle:Math.PI/2},.017,0x494d3c,MAT.leaves)
  grassClump(o.x,o.z,.023,o.wide,o.height,0x5f6847,o.angle)
 }
}
// County lane markings are clipped to actual cross-road dimensions. No
// collider, gameplay traffic rule or random world draw is added by signage.
function countyJunctionMarkings(i,j,t){
 const main=(t?j:i)%4===0,otherMain=(t?i:j)%4===0,edge=main?3:1.45,otherEdge=otherMain?3:1.45,gap=otherEdge+.40,out=[]
 if(main){
  for(let d=-31;d<32;d+=4){
   for(const side of [-1,1]){
    const lo=Math.max(d-1,side<0?-32:gap),hi=Math.min(d+1,side<0?-gap:32)
    if(hi-lo>.18)out.push({kind:'centre',across:0,along:(lo+hi)/2,w:.09,l:hi-lo,y:.123,k:0xb09651})
   }
  }
  for(const side of [-1,1])for(const arm of [-1,1])out.push({kind:'edge',across:side*2.8,along:arm*(gap+32)/2,w:.068,l:32-gap,y:.124,k:0x827f6e})
 }
 if(otherMain)for(const arm of [-1,1]){
  // Only the approach half of this road, never the opposite departing lane.
  const side=t?-arm:arm
  out.push({kind:'stop',across:side*edge/2,along:arm*(gap+.27),w:edge-.25,l:.12,y:main?.129:.084,k:0xbab6a5})
  out.push({kind:'sign',across:side*(edge+.86),along:arm*(gap+1.20),face:arm})
 }
 return out
}
function countyStopSign(i,j,t,o){
 const X=i*64,Z=j*64,point=(a,b,y)=>t?[X+b,Z+a,y]:[X+a,Z+b,y],P=(a,h,depth=0)=>point(o.across+a,o.along+o.face*depth,h)
 const base=point(o.across,o.along,0),top=point(o.across,o.along,1.62)
 beam(base,top,.025,0x6e7268)
 const oct=[[-.115,-.278],[.115,-.278],[.278,-.115],[.278,.115],[.115,.278],[-.115,.278],[-.278,.115],[-.278,-.115]]
 for(let n=0;n<8;n++){
  const [a,h]=oct[n],[b,k]=oct[(n+1)%8]
  tri(P(0,1.73,-.026),P(a,1.73+h,-.026),P(b,1.73+k,-.026),0x5a625e,.9)
  tri(P(0,1.73,.026),P(a,1.73+h,.026),P(b,1.73+k,.026),0xc5bba5,.94)
  tri(P(0,1.73,.029),P(a*.87,1.73+h*.87,.029),P(b*.87,1.73+k*.87,.029),0x8d4a3a,.96)
 }
 const glyphs=['111100111001111','111010010010010','111101101101111','110101110100100']
 for(let q=0;q<4;q++)for(let row=0;row<5;row++)for(let col=0;col<3;col++)if(glyphs[q][row*3+col]==='1'){
  const a=(q*4+col-7.5)*.025*(t?-o.face:o.face),h=1.79-row*.026
  quad(P(a-.012,h,.036),P(a+.012,h,.036),P(a+.012,h+.023,.036),P(a-.012,h+.023,.036),0xe2d6b9)
 }
}
function drawCountyJunction(i,j,t,slab){
 for(const o of countyJunctionMarkings(i,j,t)){
  if(o.kind==='sign')countyStopSign(i,j,t,o)
  else slab(o.across,o.along,o.y,o.w,o.l,o.k)
 }
}
// Replace only the already-solid decorative regional outbuilding geometry.
// Footprints, hard collision, real enterable rooms and loot remain unchanged.
function countyOutbuildingProfile(site,index){
 const industrial=[2,3,5].includes(site),residential=[4,6,7].includes(site),coastal=site===8
 const wall=industrial?0x655d53:residential?0x77705f:coastal?0x597175:0x70604a
 const roof=industrial?0x606b66:residential?0x5e6253:coastal?0x687e80:0x796d56
 return {form:industrial&&index%2?'mono':residential&&index%2?'hip':'gable',wall,roof,metal:industrial||coastal,material:industrial||coastal?MAT.corrugated:residential?MAT.plaster:MAT.boards}
}
function drawCountyOutbuilding(x,z,w,d,h,site,index,short=false){
 const f=countyOutbuildingProfile(site,index),P=(a,b,y)=>[x+a,z+b,y],B=(a,b,y,ww,dd,hh,k,m=0)=>box(x+a,z+b,y,ww,dd,hh,k,m)
 const Q=(a,b,c,e,k,m)=>quad(P(...a),P(...b),P(...c),P(...e),k,.92,m),T=(a,b,c,k,m)=>tri(P(...a),P(...b),P(...c),k,.88,m)
 const a=w/2,b=d/2,ra=a+.21,rb=b+.24,ridge=h+(short?.55:.82+(index%2)*.26),roofMaterial=f.metal?MAT.corrugated:MAT.roof
 B(0,0,0,w,d,h,f.wall,f.material)
 // Recessed masonry foot and corner trim produce depth without walk blockers.
 const base=f.metal?0x565a52:0x6e6856,trim=f.metal?0x7e8880:0x9b9078
 for(const side of [-1,1]){
  B(side*a,0,.02,.08,d,.30,base,MAT.wornConcrete)
  B(0,side*b,.02,w,.08,.30,base,MAT.wornConcrete)
  for(const end of [-1,1])B(side*(a-.035),end*(b-.035),.25,.13,.13,h-.26,trim,f.material)
 }
 if(f.form==='mono'){
  Q([-ra,-rb,h],[ra,-rb,ridge],[ra,rb,ridge],[-ra,rb,h],f.roof,roofMaterial)
  T([-a,-b,h],[a,-b,h],[a,-b,ridge],f.wall,f.material)
  T([-a,b,h],[a,b,h],[a,b,ridge],f.wall,f.material)
  Q([a,-b,h],[a,b,h],[a,b,ridge],[a,-b,ridge],f.wall,f.material)
  for(let n=0;n<5;n++){const zz=-rb+n*rb/2;beam(P(-ra,zz,h+.025),P(ra,zz,ridge+.025),.021,trim)}
  B(-ra,0,h-.03,.10,rb*2,.09,base,MAT.paintedRust)
 }else if(f.form==='hip'){
  const r=rb*.48
  Q([-ra,-rb,h],[-ra,rb,h],[0,r,ridge],[0,-r,ridge],f.roof,roofMaterial)
  Q([ra,-rb,h],[ra,rb,h],[0,r,ridge],[0,-r,ridge],f.roof,roofMaterial)
  T([-ra,-rb,h],[ra,-rb,h],[0,-r,ridge],f.roof,roofMaterial);T([-ra,rb,h],[ra,rb,h],[0,r,ridge],f.roof,roofMaterial)
  B(0,0,ridge-.035,.15,2*r+.08,.09,trim,MAT.paintedRust)
  for(const side of [-1,1])B(side*ra,0,h-.045,.10,rb*2,.11,base,MAT.paintedRust)
 }else{
  for(const side of [-1,1]){
   Q([side*ra,-rb,h],[side*ra,rb,h],[0,rb,ridge],[0,-rb,ridge],f.roof,roofMaterial)
   T([-a,side*b,h],[a,side*b,h],[0,side*b,ridge],f.wall,f.material)
   beam(P(side*ra,-rb,h),P(0,-rb,ridge),.045,trim)
   B(side*ra,0,h-.04,.12,rb*2,.11,base,MAT.paintedRust)
  }
  B(0,0,ridge-.04,.14,rb*2+.08,.10,trim,MAT.paintedRust)
 }
 // Existing solid frontage becomes unmistakably boarded or shuttered. These
 // are fixed wall details with no interactable doorway or false open window.
 const front=-b-.035,doorColor=f.metal?0x5f6964:0x6d5946
 B(0,front,.34,Math.min(1.85,w*.38),.09,Math.min(1.75,h-.50),doorColor,f.metal?MAT.corrugated:MAT.wornWood)
 for(const side of [-1,1]){
  const xx=side*a*.67
  B(xx,front,1.04,w*.20,.07,.85,0x3f4844,MAT.wornWood)
  B(xx,front-.055,1.10,w*.19,.035,.72,0x80705b,MAT.peelingWood)
  if(f.metal)for(let row=0;row<4;row++)B(xx,front-.080,1.18+row*.17,w*.18,.035,.055,trim,MAT.corrugated)
  else for(const yy of [1.24,1.62])B(xx,front-.08,yy,w*.20,.045,.11,0x6c5d47,MAT.wornWood)
 }
 for(const yy of [.67,1.46])B(0,front-.08,yy,Math.min(1.95,w*.40),.045,.12,trim,MAT.wornWood)
 // Visible shallow side seams and roof vents vary with purpose.
 for(const side of [-1,1])for(let n=1;n<4;n++)B(side*(a+.025),-b+n*d/4,.45,.035,.075,h-.55,base,f.material)
 if(!short&&f.metal){const yy=f.form==='mono'?h+.35:ridge-.12;B(a*.38,b*.35,yy,.44,.38,.48,0x697773,MAT.paintedRust);B(a*.38,b*.35,yy+.48,.54,.48,.07,trim,MAT.corrugated)}
 if(!short&&[4,6,7].includes(site)&&f.form!=='mono'){B(-a*.43,b*.26,h+.45,.33,.37,.66,0x8b6d57,MAT.brokenBrick);B(-a*.43,b*.26,h+1.11,.44,.48,.08,0x56594e)}
}
// Only the original fixed county buildings constrain procedural greenery.
// Ground clearance, eaves and the existing real openings are separate:
 // no new blocker, tree location, loot or random world draw is introduced.
function countyVegetationFootprints(info,X,Z){
 if(info.site<=0)return []
 const sign=Math.sign(info.x-X),out=[]
 for(let n=0;n<3;n++)out.push({x:X-sign*(10+6*n),z:Z+13,w:2.8,d:4.8})
 if(info.kind===3)out.push({x:info.x,z:info.z+5,w:3.3,d:2.3})
 return out
}
function countyVegetationDistance(rects,x,z){
 let nearest=Infinity
 for(const r of rects)nearest=Math.min(nearest,Math.hypot(Math.max(0,Math.abs(x-r.x)-r.w),Math.max(0,Math.abs(z-r.z)-r.d)))
 return nearest
}
function countyCanopyScale(rects,x,z,radius){
 const clearance=countyVegetationDistance(rects,x,z)-.12
 const scale=Math.min(1,clearance/Math.max(.01,radius))
 return scale>=.62?scale:0
}
function countyGroundClear(rects,room,x,z,radius=0){
 if(countyVegetationDistance(rects,x,z)<radius+.10)return false
 // Existing functional exits must remain legible, without placing new props.
 if(room){
  if(Math.abs(x-room.x)<1.05+radius&&Math.abs(z-(room.front-.7))<.90+radius)return false
  const hatch=countyHatchPoint(room);if(hatch&&Math.abs(x-(hatch[0]-.65))<.88+radius&&Math.abs(z-hatch[1])<.95+radius)return false
 }
 return true
}
function buildCell(i,j){
 if(g?.free?.cellarSession?.annex&&i===-37&&j===38)return annexCell(i,j)
 if(g?.free?.cellarSession&&i===-38&&j===38)return cellarCell(i,j)
 cursor=0
 let X=i*64,Z=j*64,inner=!i&&!j,info=cellInfo(i,j),{x,z,site,kind}=info,blocks=[]
 const old=seed;seed=1+Math.floor(hash(i+41,j+97)*2000000000)
 const hard=(a,b,w,h)=>blocks.push([a,b,w/2+.2,h/2+.2]),room=isCountySandbox()?countyRoomAt(site):null
 const vegetation=isCountySandbox()?countyVegetationFootprints(info,X,Z):[]
 const tint=j< -11?0x454338:i>9?0x53523e:0x354435
 const fieldColor=(color,n)=>{
  const d=Math.round(n*13),ch=c=>Math.max(0,Math.min(255,c+d))
  return ch(color>>16)*65536+ch((color>>8)&255)*256+ch(color&255)
 }
 box(X,Z,-.2,64,64,.18,inner?tint:fieldColor(tint,ABSENTLib.groundTint(i,j)*.65+terrainRelief(i,j)*.35),inner?0:j>10?(i%2?MAT.brownMud:MAT.mud):i< -4?MAT.leaves:(i%2?MAT.grassGround:MAT.forest))
 if(!inner){
 // Vary existing small decorative rock slots without a new collision or RNG draw.
 for(let q=0;q<4;q++){
  const a=X+(q%2?1:-1)*(13+q*3),b=Z+(q<2?1:-1)*(11+q*2)
  if(isCountySandbox()&&!countyGroundClear(vegetation,room,a,b,.4))continue
  if(q===0)labNatureItem('mossRock',a,b,.02,.34,.43,.29,.8)
  else if(q===1&&hash(i+13,j)>.35)labNatureItem('mossLog',a,b,.01,.23,.56,.19,q)
  else if(q===2&&hash(i,j+17)>.55)labNatureItem('mossStump',a,b,.01,.42,.35,.23,q)
  else importedProp('rock',a,b,.03,.3+q*.06,q)
 }
 for(let t=0;t<2;t++){
 let main=(t?j:i)%4===0
 let slab=(a,b,y,w,h,k,material=0)=>t?box(X+b,Z+a,y,h,w,0,k,material):box(X+a,Z+b,y,w,h,0,k,material)
 slab(0,0,main?.119:.074,main?6:2.9,64,main?0x343737:0x645340,main?(site===3||site===5?MAT.roadDamage:(i+j+t)%2?MAT.countyAsphalt:1):(i+j+t)%3===0?MAT.ruralPath:(i+j+t)%3===1?MAT.gravelVerge:MAT.gravel)
 if(isCountySandbox())for(const side of [-1,1])for(const segment of [-1,1]){
  const crossing=(t?i:j)%4===0?3.55:1.95,span=32-crossing,center=segment*(crossing+span/2),edge=(main?3:1.45)
  slab(side*(edge+.34),center,.024,.68,span,main?0x646356:0x655c49,MAT.gravelVerge)
  slab(side*(edge+.92),center,.021,.48,span,0x55604b,(i+j)%2?MAT.leaves:MAT.grassGround)
 }
 if(isCountySandbox())drawCountyRoadDetails(i,j,t)
 if(isCountySandbox())drawCountyJunction(i,j,t,slab)
 else if(main)for(let d=-31;d<32;d+=4){slab(0,d,.123,.09,2,0xb09651);for(let a of [-1,1])slab(a*2.8,d,.124,.068,4,0x827f6e)}
 for(let q=0;q<45;q++)slab(rand()*2-1,rand()*64-32,main?.125:.078,.14,.35,main?0x484642:0x443936)
 }
 for(let n=0;n< (i<0?87:47);n++){
 let a=X+rand()*62-31,b=Z+rand()*62-31
 if(Math.abs(a-X)<4||Math.abs(b-Z)<4||Math.hypot(a-x,b-z)<8)continue
 let h=3+rand()*11
 if(room&&countyRoomZone(site,a,b,1.2))continue
 const crown=countyCanopyScale(vegetation,a,b,h*(n%2?.55:.43)/2);if(!crown)continue
 hard(a,b,.39,.39)
 if(isCountySandbox()||n%3!==0)pineSprite(a,b,h,n*2.39996,n%2,crown);else if(n%9===0&&h>=6.5)importedTree('pineFar',a,b,h,n*2.39996)
 else{cylinder(a,b,0,.23,h*.72,0x463931,5,.09);for(let m=0;m<3;m++)cone(a,b,h*(.19+m*.2),h*(.27-m*.05),h*.48,[0x152521,0x223027,0x354033][m],7)}
 }
 for(let n=0;n<340;n++){
 let a=X+rand()*64-32,b=Z+rand()*64-32
 if(Math.min(Math.abs(a-X),Math.abs(b-Z))<3.2)continue
 const r=rand()*.75,h=.1+rand()*.55,k=rand()<.5?0x47513c:0x272f24
 if(room&&countyRoomZone(site,a,b,.35))continue
 if(isCountySandbox()&&!countyGroundClear(vegetation,room,a,b,n%47===0?.8+r*.35:.26+r*.18))continue
 if(n%47===0)importedProp(n%94?'bushThicket':'bushRound',a,b,-.04,.45+r,n*2.39996)
 else if(n%19===0)importedProp(n%38?'grassTuft':'grassCluster',a,b,-.04,h,n*2.39996)
 else grassClump(a,b,-.01,r,h*.62,k,n*2.39996)
 }
 let side=Math.sign(x-X)
 for(let n=-2;n<=2;n++){
  let b=Z+n*13
  box(X-4.2,b,0,.19,.19,6.8,0x493529)
  box(X-4.2,b,6.2,2,.12,.15,0x382b24)
  for(let r of [-1,1]){
   let a=X-4.2+r*.78
   beam([a,b,6.38],[a,b+6.5,5.96],.018,0x171915)
   beam([a,b+6.5,5.96],[a,b+13,6.38],.018,0x171915)
  }
 }
 if(site>0||hash(i-5,j)>.6){
 const paint=[0x764033,0x555f52,0x817c67,0x454853][kind];if(isCountySandbox()&&site>0)sedanArt(X+side*1.7,Z+9,paint,20,site,!!g.free.wreckTrunks?.[site]);else car(X+side*1.7,Z+9,paint);hard(X+side*1.7,Z+9,1.91,4)
 for(let n=0;n<4;n++){
 let a=X+side*(4.6+n*.4),b=Z+5.5-n*.36
 cone(a,b,.12,.23,.67,0xb64c24);cone(a,b,.4,.14,.21,0xcccac4);box(a,b,.11,.54,.54,.05,0x272827)
 }
 }
 if(site===5){box(X+7,Z+15,.10,3,1.8,.025,0x514638,MAT.burned);for(const q of [-9,-3,3,9])importedProp('damagedTrack',X+q,Z+20,.127,6,Math.PI/2)}
 if(site===8){box(x+3.8,z+3.15,.105,2.8,1.65,.018,0x456b66);box(x+3.8,z+3.15,.124,2.35,1.24,0,0x527f7a)}
 if(site>0){
 waypointPaint(x,z,site)
 box(x,z,.015,10,8,.085,site===5?0x49423a:site===1?0x526346:0x544e41,site===5?MAT.debris:site===1?MAT.path:0)
 for(let n=0;n<18;n++){
 let a=x+side*(6+rand()*7),b=z-5+rand()*18,h=6+rand()*11
 const crown=countyCanopyScale(vegetation,a,b,h*(n%2?.55:.43)/2);if(!crown)continue
 hard(a,b,.3,.3)
 if(isCountySandbox()||n%3!==0)pineSprite(a,b,h,n*2.39996,n%2,crown);else if(n%6===0)importedTree(n%2?'pineA':'pineB',a,b,h,n*2.39996)
 else{cylinder(a,b,0,.18,h*.8,0x4f4030,6,.07);for(let k=0;k<5;k++)cone(a,b,h*(.16+k*.135),h*(.24-k*.026),h*.42,0x172b24+k*0x060606,8)}
 }
 for(let n=-3;n<4;n++){
 let a=x+side*4.25,b=z+n*1.75
 box(a,b,0,.13,.13,1.38,0x523e2d)
 for(let k of [.45,.95])box(a,b,k,.06,1.8,.13,0x83634a)
 }
 hard(x+side*4.25,z,.1,12)
 for(let n=0;n<6;n++){
 let a=x+side*3,b=z+rand()*3
 box(a,b,.14,.72,.74,.5+rand()*.45,0x64553d)
 }
 box(x,z-3,3.82,12,.14,.13,0x433930)
 box(x,z-3,3.98,12.6,2,.18,0x6d3c2f)
 for(let k of [-1,1])box(x+k*2.4,z-3,3.67,1.3,.32,.12,0xffcc75)
 }
 if(kind===0){
 for(let n=-3;n<=3;n++){const a=x+n*2,b=Z+18,crown=countyCanopyScale(vegetation,a,b,3.2*1.94/2);if(!crown)continue;if(isCountySandbox())oakSprite(a,b,3.2,n*2.39996,(n+3)%2,crown);else{cylinder(a,b,0,.11,2,0x523925,6);cone(a,b,1,1.35,2.2,0x605428)}hard(a,b,.3,.3)}
 }else if(kind===1){
 for(let a of [-3,3])for(let b of [2,7]){box(x+a,z+b,0,.2,.2,3.3,0x544432);hard(x+a,z+b,.2,.2)}
 box(x,z+4.5,3.3,7,6,.17,0x763e30)
 for(let n=-2;n<=2;n++)cylinder(x+n,z+6,0,.49,1.4,0x775335,8)
 hard(x,z+6,5,1)
 }else if(kind===2){
 for(let a of [-1,1])for(let b of [3,5])beam([x+a,z+b,0],[x,z+4,14],.095,0x604437)
 for(let h=1;h<=14;h+=2)box(x,z+4,h,2-h*.11,2-h*.11,.12,0x89847a)
 box(x,z+4,14,.33,.33,.52,0xff5726);hard(x,z+4,2,2)
 }else{
 if(isCountySandbox()&&site>0)drawCountyOutbuilding(x,z+5,6,4,3.2,site,0,true)
 else{box(x,z+5,0,6,4,3.2,0x503c2f)
 for(let n=-3;n<=3;n++)box(x+n*.93,z+2.93,.2,.78,.1,2.8,0x62493a)
 box(x,z+5,3.2,6.8,4.7,.23,0x24272b);box(x,z+2.81,1.22,1.34,.1,.81,0xd49153)}
 hard(x,z+5,6,4)
 }
 if(site>0){
 for(let n=-2;n<=2;n++){let a=x+n*3;box(a,z-3,0,.16,.16,3.9,0x574635);box(a,z-3,3.7,.37,.37,.4,0xffc16b)}
 for(let n=0;n<3;n++){let a=X-Math.sign(x-X)*(10+6*n)
 if(n===0&&room){drawCountyRoom(room,hard);drawCountyFoundationGrowth(room);continue}
 if(site===1&&n===0)importedProp('smallBarn',a,Z+13,0,9,0)
 else if(site===5&&n===0)importedProp('warehouse',a,Z+13,0,9,0,MAT.corrugated)
 else if(isCountySandbox())drawCountyOutbuilding(a,Z+13,5,9,2.7+n*.7,site,n)
 else{box(a,Z+13,0,5,9,2.7+n*.7,0x504740);box(a,Z+13,2.7+n*.7,5.5,9.5,.2,0x2a3031);box(a,Z+8.45,1,3,.1,.8,0x956541)}
 hard(a,Z+13,5,9)
}
 }
 }
 for(let n of [-1,1])if(Math.abs(i)===39||Math.abs(j)===39){
 if(i*n===39)box(X+n*5,Z,0,.12,64,1.2,0x5e4840)
 if(j*n===39)box(X,Z+n*5,0,64,.12,1.2,0x5e4840)
 }
 for(let n=0;n<20;n++){
 let a=X+(rand()-.5)*55,b=Z+(rand()-.5)*55
 if(inner&&Math.min(Math.abs(a),Math.abs(b))>3)continue
 for(let k=0;k<7;k++)box(a+rand()*.8,b+rand()*.9,.144,rand()*.22,.08,0,k%2?0x482b26:0x332726)
 }
 // An abandoned small boat next to the existing shallow Coldwater pool.
 // A low scenic footprint keeps prior save positions and collision unchanged.
 if(site===8)foodShipItem('boat',x+4.55,z+4.1,.09,.9,1.75,.29,Math.PI/2)
 if(isCountySandbox()&&site>0)countyDebrisMesh(site)
 seed=old;return {blocks,model:mesh(),info}
}
function stream(){
 const layoutMode=isCountySandbox()?'county-interiors':'legacy';if(layoutMode!==countyGeometryMode||(layoutMode==='county-interiors'&&countyGeometryOwner!==g)){for(const o of cells.values())gl.deleteBuffer(o.model.b);cells.clear();countyGeometryMode=layoutMode;countyGeometryOwner=layoutMode==='county-interiors'?g:null;countyRoofCutSite=null;countyRevealSite=null}
 if(g?.free?.cellarSession){
  const annex=!!g.free.cellarSession.annex,a=annex?-37:-38,b=38,key=a+','+b
  for(const [k,o] of cells)if(k!==key){gl.deleteBuffer(o.model.b);cells.delete(k)}
  if(!cells.has(key))cells.set(key,{i:a,j:b,...(annex?annexCell(a,b):cellarCell(a,b))})
  return
 }

 if(isCountySandbox()&&g?.p){
  const near=countyRoomAt(here().site),close=near&&countyRoomZone(near.site,...g.p,2.5),cut=close&&near.roofed?near.site:null,reveal=close&&!third?near.site:null
  if(cut!==countyRoofCutSite||reveal!==countyRevealSite){
   const affected=new Set([countyRoofCutSite,countyRevealSite,cut,reveal]);countyRoofCutSite=cut;countyRevealSite=reveal
   for(const site of affected)if(site!=null)refreshCountyRoom(site)
  }
 }
 const i=Math.round(cx/64),j=Math.round(cz/64)
 for(let [k,o] of cells)if(Math.abs(o.i-i)>1||Math.abs(o.j-j)>1){gl.deleteBuffer(o.model.b);cells.delete(k)}
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
 let key=a+','+b
 if(!cells.has(key))cells.set(key,{i:a,j:b,...buildCell(a,b)})
 }
 observeCountyRoom();observeCountyDebris()
}
function here(p=g.p){return cellInfo(Math.round(p[0]/64),Math.round(p[1]/64))}
function crate(o=here()){return o.site===0?[-5,3.85]:[o.x,o.z]}
function atBox(){
 const d=dist(g.p,crate())
 if(d>=2.35)return false
 const june=juneClose()
 return (!june||d<dist(g.p,june))&&(!canTalk()||d<dist(g.p,traveler()))
}
// Old deals and meal replies share one lead per district. The destination
// stays fixed even when that day's visitor has moved on.
const trails=[
 [1,0,'Dispatch pouch','The zip is held shut with a school bus key.',{parts:1,scrap:1}],
 [0,-1,'Picking bag','Three names on the strap. Only the smallest handwriting is fresh.',{food:2,water:1}],
 [-1,0,'Line kit','A test lamp still glows when you squeeze the handle.',{parts:2}],
 [0,1,'Mill lunchbox','Cal’s initials are stamped into the lid. Someone scratched a second C beside them.',{food:1,kits:1}],
 [-1,0,'Ambulance roll','The inventory is signed off for a shift that never started.',{kits:2}],
 [0,1,'Tool wrap','The station master stitched a ticket home into the lining.',{scrap:2,parts:1}],
 [1,0,'Watch bag','Nine brass punches sit in a row. The tenth slot is empty.',{parts:1,water:2}],
 [0,-1,'Radio satchel','A child drew every house on the street except one.',{kits:1,water:1}],
 [1,0,'Dry bag','A loop of dog lead has been knotted into a handle.',{food:2,water:1}]
].map(([dx,dz,title,line,stock],i)=>{
 const [x,z,name]=districts[i],o=cellInfo(x/64+dx,z/64+dz)
 const dir=dx?dx>0?'east':'west':dz>0?'south':'north'
 return {i,key:o.key,title,line,stock,target:[o.x,o.z,'Red bag'],hint:'One crossing '+dir+' of '+name+'. Look '+(o.x>x+dx*64?'southeast':'southwest')+' of the junction.'}
})
const bagsByKey=new Map(trails.map(t=>[t.key,t]))
function available(t){
 return t&&g.free&&(g.deals?.[t.i]||g.free.caches?.[t.i]?.answered)&&(!g.free.bags?.[t.i]||packed(g.free.bags[t.i]))
}
function redBag(o){
 const t=bagsByKey.get(o.key)
 return available(t)?t:null
}
function bagRoute(){
 const t=trails[g.free?.bearing]
 return available(t)?t.target:null
}
function notebookNotes(){
 const raw=g.free?.notebook;if(!Array.isArray(raw))return []
 const ids=new Set()
 return raw.filter(n=>{if(!n||typeof n.text!=='string'||typeof n.id!=='string'||!/^note-[0-9]+$/.test(n.id)||ids.has(n.id))return false;ids.add(n.id);return true}).slice(-40)
}
function saveNotebookText(text,id=null){
 if(!g?.free)return false
 const value=String(text??'').trim().slice(0,400);if(!value)return false
 const b=g.free,notes=b.notebook=notebookNotes()
 if(id!=null){const item=notes.find(n=>n.id===id);if(!item)return false;item.text=value;item.edited=b.minutes}
 else{if(notes.length>=40)return false;let serial=Number.isSafeInteger(b.notebookSerial)&&b.notebookSerial>=0?b.notebookSerial+1:1;while(notes.some(n=>n.id==='note-'+serial))serial++;b.notebookSerial=serial;notes.push({id:'note-'+serial,text:value,day:dayNumber(),minute:b.minutes})}
 save();return true
}
function notebookEntries(){
 const authored=ABSENTFieldGuide.map(n=>({...n,kind:'Guide'}))
 const notes=notebookNotes().slice().reverse().map(n=>({id:n.id,title:n.text.split('\n')[0].replace(/[*_#]/g,'').slice(0,74),body:n.text,kind:'Personal · Day '+n.day}))
 const logs=g.events.slice(-100).reverse().map((s,i)=>({id:'log-'+i,title:String(s).slice(0,76),body:String(s),kind:'Discovered event'}))
 const discovered=isCountySandbox()?knownCountyNotices().map(n=>({id:'county-notice-'+n.site,title:countyRooms[n.site].name+' · '+n.title,body:n.text,kind:'Recovered notice'})):[]
 return [...notes,...discovered,...logs,...authored]
}
function notebookView(id,q=''){
 const entry=notebookEntries().find(e=>e.id===id);if(!entry)return notebookMenu(q)
 const isNote=id.startsWith('note-'),body=entry.kind==='Discovered event'?'<p>'+safe(entry.body)+'</p>':ABSENTNotebook.noteHtml(entry.body)
 const rows=[['Back to notebook',()=>notebookMenu(q)]]
 if(isNote)rows.push(['Edit note',()=>notebookEdit(id,q)],['Delete note',()=>show('journal','<small>Personal field note</small><h2>Delete this note?</h2><p>The rest of your notebook stays unchanged.</p>',[['Keep note',()=>notebookView(id,q)],['Delete',()=>{g.free.notebook=notebookNotes().filter(n=>n.id!==id);save();notebookMenu(q)}]])])
 show('journal','<small>'+safe(entry.kind)+'</small><h2>'+safe(isNote?'Personal note':entry.title)+'</h2><div class="nb-render">'+body+'</div>',rows)
}
function notebookEdit(id=null,q=''){
 const note=id==null?null:notebookNotes().find(n=>n.id===id)
 if(id!=null&&!note)return notebookMenu(q)
 const text=note?.text||''
 show('journal','<small>Personal notebook · local only</small><h2>'+(note?'Edit field note':'New field note')+'</h2><p>Use plain text, **bold**, or simple Markdown lists. Notes stay in this survival save.</p><textarea id="nbEditor" class="nb-editor" maxlength="400" aria-label="Field note" placeholder="What did you discover?">'+safe(text)+'</textarea><p class="nb-count" id="nbCount">'+text.length+'/400 characters</p>',[
  ['Save note',()=>{if(saveNotebookText($('nbEditor').value,id))notebookMenu(q)}],['Cancel',()=>id?notebookView(id,q):notebookMenu(q)]])
 const area=$('nbEditor'),count=$('nbCount');area.addEventListener('input',()=>count.textContent=area.value.length+'/400 characters')
 try{notebookTrap=ABSENTNotebook.activateEditor(ui.firstElementChild,area)}catch{}
}
function notebookMenu(q=''){
 if(!g?.free)return menu()
 if(!ensureNotebook(()=>notebookMenu(q)))return
 const entries=notebookEntries(),rows=[['Back to field notes',fieldNotes],['New note · '+notebookNotes().length+'/40',notebookNotes().length<40?()=>notebookEdit(null,$('nbSearch')?.value||''):null]]
 show('journal','<small>Local survivor journal</small><h2>Field notebook</h2><p>Search discovered history, personal notes and the original field guide. No online search.</p><input type="search" id="nbSearch" class="nb-search" aria-label="Search notebook" placeholder="Search notes, gear, survival" autocomplete="off"><p id="nbResultsCount" class="nb-count" aria-live="polite"></p>',rows,'<div id="nbResults" class="nb-list"></div><div id="nbFloat" class="nb-float" role="region" aria-label="Top notebook match"></div>')
 const input=$('nbSearch'),results=$('nbResults'),top=$('nbFloat'),count=$('nbResultsCount')
 input.value=q
 const refresh=()=>{
  const query=input.value.trim().slice(0,100),ids=ABSENTNotebook.search(entries,query),by=new Map(entries.map(e=>[e.id,e])),matches=ids.map(id=>by.get(id)).filter(Boolean)
  count.textContent=matches.length+' match'+(matches.length===1?'':'es')+' · '+entries.length+' local entries'
  results.replaceChildren()
  for(const e of matches.slice(0,24)){const btn=document.createElement('button');btn.type='button';btn.className='nb-card';btn.textContent=e.title;const small=document.createElement('small');small.textContent=e.kind;btn.appendChild(small);btn.addEventListener('click',()=>notebookView(e.id,query));results.appendChild(btn)}
  if(notebookFloat){notebookFloat();notebookFloat=null}
  top.replaceChildren();top.style.display='none'
  if(query&&matches.length){const btn=document.createElement('button');btn.type='button';btn.textContent='Top match: '+matches[0].title;btn.addEventListener('click',()=>notebookView(matches[0].id,query));top.appendChild(btn);top.style.display='block';notebookFloat=ABSENTNotebook.anchorMatch(input,top)}
 }
 input.addEventListener('input',refresh);refresh()
}
// Optional orientation, based on this survivor's actual local state. No
// tutorial rewards, forced waypoints, time advancement or assumed stock.
// A return guide is a declared walking destination, never a teleport or
// promise that the shelter is safe. Prefer the actually claimed town house.
function fieldReturnTarget(){
 if(!isCountySandbox()||g.free.cellarSession||dist(g.p,[0,0])>38)return null
 const h=firHomes.find(claimed)
 if(h?firInside(g.p)===h:nearby()===0)return null
 const target=localWalkTarget(h?'house-'+h.id:'point-0')
 if(!target)return null
 const direct=dist(g.p,normalizedTownTarget(...target.p))
 if(direct<.8)return null
 return {...target,name:h?h.name+' approach':'Red Pine Diner',direct:Math.round(direct),marked:g.free.localWalk===target.id}
}
function firstDayFacts(){
 const b=g.free,dinerHere=nearby()===0&&!b.cellarSession,house=firInside(g.p),room=countyRoomInterior(),site=here().site,quiet=shelterQuiet(),covered=weatherSheltered()
 const place=dinerHere?'Red Pine Diner':b.cellarSession?'Underground shelter':house?house.name:room?room.name:site>0?districts[site][2]:'Blackwater County'
 const pantry=dinerHere?b.stock[0]:null,pantryOpened=!!pantry,pantryStock=pantryOpened?{food:Math.max(0,Number(pantry.food)||0),water:Math.max(0,Number(pantry.water)||0)}:null
 const readyFood=foodClockRows(b).filter(r=>!r.raw&&r.left>0).length
 const main=readyWeapon(),starter=b.kit.items.dinerChairLeg
 const equipment={held:main?patterns[main.type][0]:null,starterKnown:dinerHere&&pantryOpened&&starter?.place==='t0',starterCarried:starter?.place==='pack'&&starter.left>0&&!main,usable:Object.keys(b.kit.items).filter(id=>slotEligible(b.kit.items[id],'Main'))}
 const needs={food:g.food,water:g.water,readyFood,hunger:Math.floor(g.hunger),thirst:Math.floor(g.thirst),fatigue:Math.floor(b.fatigue||0),bleeding:openBleeding(b),health:g.hp}
 const night=b.minutes%1440>=1080||b.minutes%1440<360
 let priority='Check supplies',advice='Look for actual containers nearby. Keep a meal and clean water for the road.'
 if(!quiet){priority='Make distance';advice='Nearby danger makes work and rest unsafe. Resume and move to a quieter position before using supplies.'}
 else if(needs.bleeding||g.hp<3||fever()){priority='Check your condition';advice='Open First aid to see your actual wounds and available treatment.'}
 else if(needs.thirst>=65||needs.hunger>=65){priority='Eat or drink';advice='Use the carried provisions in your pack if available. The need bars tell you when to replenish.'}
 else if(!covered&&(night||needs.fatigue>=70)){priority='Find shelter';advice='Use Map and the known shelter register. A recorded refuge is not proof it is safe now.'}
 else if(dinerHere&&!pantryOpened){priority='Check the diner pantry';advice='Open the local diner and inspect its finite pantry. Nothing is granted for reading this plan.'}
 else if(dinerHere&&pantryStock&&(pantryStock.food||pantryStock.water)&&(!g.food||g.water<2)){priority='Take local provisions';advice='The opened pantry has recorded supplies. Take what you need before leaving.'}
 else if(!g.water||(!g.food&&!readyFood)){priority='Find provisions';advice='The pack lacks a ready meal or clean bottle. Search real nearby containers or consult the supply ledger.'}
 else if(house&&!claimed(house)){priority='Inspect the house';advice='Look at the openings, then use Pack → House to inspect this location. Claiming is optional.'}
 else if(covered&&needs.fatigue>=70){priority='Rest when safe';advice='Use the shelter’s actual rest or alarm action. Time advances and patrols can change.'}
 else if(dinerHere&&!b.filter&&g.scrap>=2&&g.parts>=1){priority='Fit the rain filter';advice='You carry the actual materials. Open the existing diner upgrade to choose whether to use two scrap and one fuse.'}
 else if(dinerHere){priority='Choose a short outing';advice=equipment.starterKnown?'Your opened pantry has an optional chair leg. Take it or leave it. Check the map, avoid infected and keep a way back.':equipment.starterCarried?'The chair leg is in your pack, not your hands. Use the ready-tool option if you want it equipped. Avoid infected and keep a way back.':'Visit the map, check what you carry and leave a route back to the diner. Avoid infected rather than fighting every one.'}
 else if(covered){priority='Check the shelter';advice='Use the local physical interaction to inspect storage and rest options. Keep enough supplies for the return route.'}
 const waterProject=(dinerHere||b.stock?.[0]||b.helped||b.filter)?{installed:!!b.filter,scrap:Math.max(0,Math.floor(g.scrap||0)),fuse:Math.max(0,Math.floor(g.parts||0)),ready:g.scrap>=2&&g.parts>=1,garageMarked:b.localWalk==='point-2'}:null
 return {place,dinerHere,house:house?.id??null,quiet,covered,pantryOpened,pantryStock,equipment,needs,night,priority,advice,waterProject,returnTarget:fieldReturnTarget()}
}
function firstDayPlan(back=fieldPack,backLabel='Back to pack'){
 if(!isCountySandbox())return back()
 const b=g.free,f=firstDayFacts(),n=f.needs,owner=g,w=f.waterProject
 const waterCard=w?'<section class="field-report-card"><h3>Red Pine water project</h3>'+(w.installed?'<p class="field-report-hint">Rain filter fitted. The barrel collects at 18:00 while capacity remains.</p>':'<div class="field-report-grid three">'+fieldReportMetric('Pack scrap',w.scrap+'/2')+fieldReportMetric('Pack fuse',w.fuse+'/1')+fieldReportMetric('Filter',w.ready?'Ready':'Unbuilt')+'</div><p class="field-report-hint">'+(w.ready?'Bring these actual materials to the diner upgrade. Nothing is spent before you choose to fit it.':'The garage is one known town building to inspect for useful salvage. Unsearched stock and route safety are not guaranteed.')+'</p>')+'</section>':''
 const detail=(f.dinerHere?'<div class="field-report-row"><strong>Pantry</strong><span>'+(f.pantryOpened?f.pantryStock.food+' meal'+(f.pantryStock.food===1?'':'s')+' · '+f.pantryStock.water+' bottle'+(f.pantryStock.water===1?'':'s')+' recorded':'Not checked')+'</span></div>':'')+'<div class="field-report-row"><strong>Held tool</strong><span>'+safe(f.equipment.held||'None equipped')+'</span></div>'+(f.equipment.starterKnown?'<div class="field-report-row"><strong>Pantry find</strong><span>Chair leg · Optional</span></div>':f.equipment.starterCarried?'<div class="field-report-row"><strong>Carried tool</strong><span>Chair leg · Not equipped</span></div>':'')
 const report='<div class="field-report-body"><section class="field-report-card"><h3>Suggested next step</h3><p class="field-report-hint"><strong>'+safe(f.priority)+'</strong></p><p class="field-report-hint">'+safe(f.advice)+'</p></section><section class="field-report-card"><h3>What you have</h3><div class="field-report-grid three">'+fieldReportMetric('Sealed meals',n.food)+fieldReportMetric('Clean bottles',n.water)+fieldReportMetric('Fresh food',n.readyFood)+'</div><div class="field-report-row"><strong>Hunger '+n.hunger+'% · Thirst '+n.thirst+'%</strong><span>Fatigue '+n.fatigue+'%</span></div>'+detail+'</section>'+waterCard+'<section class="field-report-card"><h3>Where you are</h3><div class="field-report-row"><strong>'+safe(f.place)+'</strong><span>'+(f.covered?'Under cover':'Exposed outdoors')+'</span></div><div class="field-report-row'+(!f.quiet?' caution':'')+'"><strong>'+(f.quiet?'Quiet for now':'Nearby danger')+'</strong><span>'+(f.night?'Night / low light':'Daylight')+'</span></div>'+(f.returnTarget?'<div class="field-report-row"><strong>Return guide'+(f.returnTarget.marked?' · Marked':'')+'</strong><span>'+safe(f.returnTarget.name)+' · '+f.returnTarget.direct+' m direct</span></div><p class="field-report-hint">A marked walk is not proof of safety.</p>':'')+'<p class="field-report-hint">Start small: inspect containers, carry provisions, rest when safe. This plan reads current conditions only; it does not advance time or control the game.</p></section></div>'
 const rows=[[backLabel,back],['Open map',map],['Resume',play]]
 // A concrete optional action from the current actual carried gear. Never
 // replace an equipped usable tool or silently change the selected loadout.
 const again=()=>firstDayPlan(back,backLabel),ready=()=>g===owner&&g.free===b&&firstDayFacts().quiet&&!readyWeapon()
 const projectAccess=()=>g===owner&&g.free===b&&firstDayFacts().quiet&&firstDayFacts().dinerHere&&!b.filter
 if(f.quiet&&f.dinerHere&&w&&!w.installed){
  if(w.ready)rows.splice(1,0,['Open filter upgrade',()=>{if(!projectAccess()||!firstDayFacts().waterProject?.ready)return again();panelTabs['base-shell']=2;diner()}])
  else if(!w.garageMarked&&n.water>0&&(n.food>0||n.readyFood>0))rows.splice(1,0,['Mark garage walk',()=>{const fresh=firstDayFacts(),target=localWalkTarget('point-2');if(!projectAccess()||!target||fresh.waterProject?.ready||fresh.waterProject?.garageMarked||!fresh.needs.water||(!fresh.needs.food&&!fresh.needs.readyFood))return again();selectLocalWalk(target.id,...target.p,target.label)}])
 }
 if(f.returnTarget&&!f.returnTarget.marked){
  const target=f.returnTarget
  rows.splice(1,0,['Mark return walk',()=>{if(g!==owner||g.free!==b)return again();const fresh=fieldReturnTarget();if(!fresh||fresh.id!==target.id)return again();selectLocalWalk(fresh.id,...fresh.p,fresh.label)}])
 }
 if(f.quiet&&!f.equipment.held&&f.equipment.usable.length===1){
  const id=f.equipment.usable[0],o=b.kit.items[id]
  rows.splice(1,0,['Ready '+safe(patterns[o.type][0]),()=>{if(!ready()||b.kit.items[id]!==o||!slotEligible(o,'Main'))return again();fitItem(id,'Main');again()}])
 }else if(f.quiet&&!f.equipment.held&&f.equipment.usable.length>1)rows.splice(1,0,['Choose held tool',()=>{if(!ready())return again();slotPicker('Main',again,'Back to field plan',ready)}])
 if(f.quiet&&f.dinerHere)rows.splice(1,0,['Open local diner',()=>{if(g!==owner||g.free!==b||!firstDayFacts().quiet||!firstDayFacts().dinerHere)return firstDayPlan(back,backLabel);diner()}])
 else if(f.quiet&&f.house!=null)rows.splice(1,0,['Open local house',()=>{const fresh=firstDayFacts(),h=firInside(g.p);if(g!==owner||g.free!==b||!fresh.quiet||fresh.house!==f.house||!h)return firstDayPlan(back,backLabel);houseMenu(h)}])
 else if(f.quiet&&f.needs.health<3)rows.splice(1,0,['First aid',firstAid])
 show('pack',fieldReportHead('Blackwater · Day '+dayNumber(),'Field plan',clockLabel(b.minutes)+' · '+f.place)+report,rows,'',fieldReportLayout)
}
function fieldNotes(){
 const leads=trails.filter(available)
 const buttons=[['Back',pack]]
 if(g.free.bearing!=null||g.pin!=null||g.free.roomBearing!=null||g.free.supplyBearing||g.free.localWalk)buttons.push(['Clear compass',()=>{delete g.free.bearing;clearCountyBearing();clearSupplyBearing();clearLocalWalk();g.pin=null;save();fieldNotes()}])
 for(const t of leads)buttons.push([t.title+' · '+Math.round(dist(g.p,t.target))+' m',()=>show('journal','<small>'+districts[t.i][2]+'</small><h2>'+t.title+'</h2><p>'+t.hint+' The red bag is strapped to a roadside crate.</p>',[
  ['Mark bag on compass',()=>{g.pin=null;clearCountyBearing();clearSupplyBearing();g.free.bearing=t.i;play()}],['Back',fieldNotes]])])
 buttons.push(['Field notebook · '+notebookNotes().length+' notes',()=>notebookMenu()]);if(isCountySandbox())buttons.push(['Field plan',()=>firstDayPlan(fieldNotes,'Back to journal')],['Shelter register',()=>shelterRegisterMenu(fieldNotes)],['Recovered notices · '+knownCountyNotices().length,countyNoticesMenu],['Supply promises · '+countyPromiseRows().filter(q=>countyPromisePending(q.rec,g.free)).length+' active',countyPromisesMenu],['Survivor meetings · '+countyMeetings().length,countyMeetingsMenu],['Survivor care records · '+countyContactCareRows().length,countyContactCareJournal],['Road hazards · '+countyHazardRows().length,countyHazardJournal])
 // Keep navigation above the history even after a long campaign.
 show('journal','<small>Last 100 entries</small><h2>Field notes</h2>'+(leads.length?'<p>Red bags · Select a route for directions.</p>':'')+cacheNotes(),buttons,'<p>'+(g.events.slice().reverse().join('<br><br>')||'No entries yet.')+'</p>')
}
function unpackBag(t){
 if(!available(t))return play()
 const stock=(g.free.bags??={})[t.i]??={...t.stock}
 const buttons=Object.keys(stock).filter(k=>stock[k]).map(k=>['Take '+goods[k].toLowerCase()+' · '+stock[k],()=>{
  if(stock[k]>0){
   stock[k]--;g[k]++
   if(!packed(stock)){
    if(g.free.bearing===t.i)delete g.free.bearing
    fieldLog(t.title+' · '+t.line)
   }
   save()
  }
  if(packed(stock))unpackBag(t)
  else play()
 }])
 show('loot','<small>Red canvas · Pack '+loadUnits()+'/'+kitCapacity()+'</small><h2>'+t.title+'</h2><p>'+t.line+'</p><p>'+inventory(stock)+'</p>',[...buttons,['Leave',play]])
}
function searchBox(){
 let o=here()
 const bag=redBag(o)
 if(bag&&g.found[o.key])return unpackBag(bag)
 const away=g.free&&o.site>=0&&!visiting(o.site)
 if(g.free&&o.site>=0&&g.found[o.key])return trailCache(o)
 if(g.found[o.key])return notice(away?'A note under a stone. “Back tomorrow.”':'Already searched')
 let loot=['Water and apples','A dressing and rations','Two bottles of water','Rations and coffee'][o.kind]
 let line=o.site>=0?districts[o.site][3]:['Someone has been eating here. The coals are warm.','A family has packed everything except the baby shoes.','The last call went unanswered.','A coat hangs by the door. The pockets are sewn shut.'][o.kind]
 if(away)line+=o.site===8&&g.free.len?'<br><br>Len has left for Red Pine.':o.site===7&&g.free.dee?'<br><br>Dee has left for Red Pine.':'<br><br>Under a stone, a scrap of paper. “Back tomorrow. — '+visitors[o.site][0]+'”'
 talk(o.site>=0?districts[o.site][2]:'Roadside cache',loot,line+(g.free&&o.site>=0?'<br><br>Once emptied, reopen this crate to stash supplies.':''),[['Take supplies',()=>{
 g.found[o.key]=true;g.food+=o.kind===2?0:1;g.water+=o.kind===2?2:o.kind===1?0:1;g.kits+=o.kind===1?1:0
 if(o.site>=0){
  const entry=districts[o.site][2]+' — '+line
  if(g.free)fieldLog(entry)
  else g.events.push(entry)
 }
 play()}],...(bag?[['Open red bag',()=>unpackBag(bag)]]:[]),['Leave it',play]])
}
function county(){
 if(g.free?.cellarSession)return cellarMenu()
 const layer=g.free?.mapLayer||'routes',over=ABSENTMapOverlays
 const path=(name,color,opacity)=>'<path d="'+over.paths[name]+'" fill="'+color+'" opacity="'+opacity+'" fill-rule="evenodd"/>'
 const overlay=!g.free||layer==='routes'?'':layer==='terrain'?path('low','#4a90a1',.44)+path('high','#ac8a55',.42):path('reach','#5b886a',.4)+path('shared','#edc080',.5)+path('remote','#1b2223',.35)
 const legend=layer==='terrain'?'Blue · relative low ground; ochre · ridges. Fictional terrain classes, not a flood or safety forecast.':layer==='reach'?'Green · 750 m district reach; amber · overlapping reach. Proximity only, not territory ownership or guaranteed safety. Remote areas '+over.stats.remote+'%.':'Blue marks your position.'

 let pins=districts.map(([x,z,n],i)=>'<circle fill="#ffc381" cx="'+(150+x*.06)+'" cy="'+(150+z*.06)+'" r="9"/><text text-anchor="middle" x="'+(150+x*.06)+'" y="'+(154+z*.06)+'">'+(i+1)+'</text>').join('')
 show('county','<small>Blackwater · 5 × 5 km · North up</small><h2>County routes</h2><svg id="countyInteractive" viewBox="0 0 300 300" style="display:block;margin:auto;width:min(100%,31vh);font:bold 11px monospace;background:#213735"><defs><pattern id="roads" width="15.36" height="15.36" patternUnits="userSpaceOnUse" x="150" y="150"><path d="M0 15.36V0H15.36" fill="none" stroke="#59716a"/></pattern></defs><rect width="300" height="300" fill="url(#roads)"/>'+overlay+pins+'<circle cx="'+(150+g.p[0]*.06)+'" cy="'+(150+g.p[1]*.06)+'" r="5" fill="#64faff" stroke="black"/></svg><p>'+legend+' Travel advances the clock and increases thirst. '+(isCountySandbox()?'Choose Buildings for nearby or recorded interiors.'+(g.free.vehicle?.roadReady?' Sedan parked at '+districts[vehicleSite()][2]+'.':''):'Find the amber supply crate at each stop.')+'</p><p id="countyMapTools" hidden></p><button id="countyReset" type="button" hidden>Reset map view</button>',[['Back',play],...(isCountySandbox()?[['Supply ledger',()=>openSupplyLedger(county)],['Shelter register',()=>shelterRegisterMenu(county)]]:[]),['Four Corners',()=>travel(0)],...(g.free?[[layer==='routes'?'Map layer · Routes':layer==='terrain'?'Map layer · Terrain':'Map layer · District reach',()=>{g.free.mapLayer=layer==='routes'?'terrain':layer==='terrain'?'reach':'routes';save();county()}]]:[]),...districts.map(([x,z,n],i)=>[(i+1)+' · '+n+' · '+(dist(g.p,[x,z])/1000).toFixed(2)+' km'+(g.found[here([x,z]).key]?' ✓':'')+countyHazardSummary(i)+(g.free&&layer==='terrain'?' · '+over.sites[i].terrain:g.free&&layer==='reach'?' · '+over.sites[i].nearbyDistricts.length+' nearby':''),()=>travel(i)]),...(isCountySandbox()?Object.keys(countyRooms).map(k=>{const r=countyRooms[k];return ['Building · '+r.name+'<br><small>'+countyRoomRecord(Number(k))+'</small>',()=>countyRoomBrief(Number(k))]}):[]),...(isCountySandbox()&&g.free.roomBearing!=null?[['Clear building waypoint',()=>{clearCountyBearing();save();county()}]]:[]),...(isCountySandbox()&&g.free.supplyBearing?[[(g.free.supplyBearing.kind==='shelter'?'Clear shelter waypoint':g.free.supplyBearing.kind==='penny'?'Clear Penny mark':'Clear supply waypoint'),()=>{clearSupplyBearing();save();county()}]]:[])],'',isCountySandbox()?countyMapLayout:null)
 ensureMapUI('countyInteractive',()=>{const svg=$('countyInteractive'),reset=$('countyReset'),note=$('countyMapTools');if(!svg||!reset||!note)return;reset.hidden=false;note.hidden=false;reset.textContent=mapText('reset');note.textContent=mapText('mapTools');closeMapUI();mapUiCleanup=ABSENTMapUI.attachGesture(svg,reset)})
}
// Read-only ledger of actual saved resource ownership. Never call a stock
// initializer or reveal a fixture that has not been recorded by the player.
function supplyLedgerRows(b=g.free){
 if(!isCountySandbox()||!b?.kit)return []
 const rows=[],k=b.kit,goodKeys=Object.keys(goods)
 const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)
 const push=(id,label,stock,place,p=null,extra=[])=>{
  const amounts=Object.fromEntries(goodKeys.map(key=>{const n=Number(stock?.[key]);return [key,Number.isFinite(n)?Math.max(0,Math.floor(n)):0]}))
  const items=[...(place?Object.entries(k.items).filter(([_,o])=>o?.place===place&&patterns[o.type]).map(([id,o])=>({id,name:patterns[o.type][0],spoiled:!!(o.until&&o.until<=b.minutes)})):[]),...extra]
  if(!goodKeys.some(key=>amounts[key])&&!items.length)return
  rows.push({id,label,amounts,items,p:point(p)?p.slice():null})
 }
 push('locker','Red Pine · Shared locker',b.store,null,[-8,-6.1])
 push('fresh','Red Pine · Fresh shelf',null,freshShelf,[-8,-6.1])
 if(b.coldReserve)push('cold','Red Pine · '+(b.coldReserve.shared?'Shared':'Private')+' cold cabinet',null,coldShelf,[-8,-6.1])
 if(b.cellarShelf)push('cellar-fruit','17 Fir St · Private cellar fruit shelf',null,cellarShelfPlace,[-20,3.5])
 for(const [raw,stock] of Object.entries(b.stock||{})){
  const i=Number(raw);if(!Number.isInteger(i)||!cupboards[i]||!stock)continue
  const [x,z]=points[i],p=i<4?[x,z+1]:[x,z]
  push('town:'+i,points[i][2]+' · '+cupboards[i][0],stock,'t'+i,p)
 }
 for(const [raw,room] of Object.entries(b.countyInteriors||{})){
  const i=Number(raw),r=countyRoomAt(i);if(!r||!room)continue
  for(const [key,stock] of Object.entries(room)){const n=Number(key);if(!r.fixtures[n]||!stock)continue
   const entrance=countyRoomEntrance(i);push('county:'+i+':'+n,r.name+' · '+r.fixtures[n][0],stock,countyGearPlace(i,n),entrance?.slice(0,2))
  }
 }
 for(const h of firHomes){const s=b.fir?.[h.id]
  for(const [raw,stock] of Object.entries(s?.stock||{})){const i=Number(raw);if(!firFurniture[i]||!stock)continue
   push('house:'+h.id+':'+i,h.name+' · '+firFurniture[i][4],stock,'f'+h.id+i,[-20,h.z+4.5*h.dir])
  }
 }
 for(const [raw,c] of Object.entries(b.caches||{})){const i=Number(raw);if(!districts[i]||!c?.bag)continue
  const d=districts[i],o=cellInfo(d[0]/64,d[1]/64);push('cache:'+i,d[2]+' · Hidden compartment',c.bag,'c'+i,crate(o))
 }
 for(const [raw,stock] of Object.entries(b.bags||{})){const i=Number(raw),t=trails[i];if(!t||!stock)continue
  push('bag:'+i,districts[i][2]+' · '+t.title,stock,null,t.target.slice(0,2))
 }
 for(const [raw,record] of Object.entries(b.wreckTrunks||{})){const i=Number(raw),p=wreckPoint(i);if(!p||!record?.stock)continue;push('wreck:'+i,districts[i][2]+' · Abandoned trunk',record.stock,null,p,record.fuel?[{id:'wreck-fuel-'+i,name:'Sealed fuel can',spoiled:false}]:[])}
 if(b.vehicle?.roadReady)push('vehicle','Sedan · '+districts[vehicleSite(b)][2]+' trunk',b.vehicle.cargo,sedanCargoPlace,vehicleParking(vehicleSite(b)))
 for(const [id,pile] of Object.entries(k.piles||{})){
  if(!pile||!point(pile.p))continue
  const site=here(pile.p).site,name=pile.kind&&patterns[pile.kind]?storageLabelText(pile)||patterns[pile.kind][0]:'Ground bundle'
  push('pile:'+id,(pile.cellar?'Cellar':site>=0?districts[site][2]:'County roadside')+' · '+name,pile.stock,id,pile.cellar?null:pile.p)
 }
 return rows.sort((a,c)=>(a.p?dist(g.p,a.p):Infinity)-(c.p?dist(g.p,c.p):Infinity)||a.label.localeCompare(c.label)||a.id.localeCompare(c.id))
}
function supplyLedgerMatch(row,filter){return filter==='all'||filter==='items'?filter==='all'||row.items.length>0:!!row.amounts[filter]}
function supplyLedgerCount(row,filter){return filter==='all'?Object.values(row.amounts).reduce((a,c)=>a+c,0)+row.items.length:filter==='items'?row.items.length:row.amounts[filter]||0}
function supplyWaypoint(){
 const w=g.free?.supplyBearing,p=w?.id==='vehicle'&&g.free.vehicle?.roadReady?vehiclePosition():w?.p
 return isCountySandbox()&&(!w||w.kind!=='penny'||validPennyBearing(w))&&Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)?[p[0],p[1],w?.kind==='shelter'?'SHELTER':w?.kind==='penny'?'PENNY':'SUPPLY']:null
}
function clearSupplyBearing(){if(g?.free)delete g.free.supplyBearing}
function markSupplyLocation(row){
 if(!isCountySandbox()||!row?.p)return
 const current=supplyLedgerRows().find(q=>q.id===row.id)
 if(!current?.p)return notice('Recorded supplies changed.')
 const p=current.p.slice();g.pin=null;delete g.free.bearing;clearCountyBearing();g.free.supplyBearing={id:current.id,p}
 play()
 if(dist(g.p,p)<40)path=countyLocalPath(p)
 notice(path.length?'Supply location marked · Follow dotted walk':'Supply location marked · Compass')
}
const supplyLedgerLayout={shell:'supply-ledger-shell',tabs:true,groups:[
 {title:'Filters',kind:'supply-filter',match:s=>s.startsWith('Filter ·')},
 {title:'Locations',kind:'supply-locations',match:s=>s.startsWith('Locate ·')},
 {dock:true,match:()=>true}
]}
const supplyLedgerFilters=[['all','All known'],['food','Meals'],['water','Clean water'],['kits','Dressings'],['scrap','Scrap'],['parts','Fuses'],['items','Individual items']]
function openSupplyLedger(back=county){panelTabs['supply-ledger-shell']=1;supplyLedgerMenu('all',back)}
function supplyLocationMenu(id,filter,back){
 const row=supplyLedgerRows().find(r=>r.id===id),again=()=>supplyLedgerMenu(filter,back)
 if(!row)return again()
 const content=row.items.map(o=>'<p>'+safe(o.name)+(o.spoiled?' · Spoiled':'')+'</p>').join('')
 show('county','<small>Known storage · Current record</small><h2>'+safe(row.label)+'</h2><p>'+inventory(row.amounts)+'</p>'+(content||'')+'<p>Recorded supplies only. No remote collection, and a waypoint is not proof of safe access. '+(row.p?'Mark the actual storage or its building entrance.':'This underground bundle has no surface waypoint.')+'</p>',[['Back to ledger',again],['Mark supply location',row.p?()=>markSupplyLocation(row):null]])
}
// Optional carried-resource goals are a read-only planning aid, not a
// reservation or transfer. They never change any stock or weight.
function packGoalValue(key,b=g.free){
 const n=b?.packGoals?.[key]
 return Object.hasOwn(goods,key)&&Number.isInteger(n)&&n>=0&&n<=20?n:0
}
function packGoalFacts(b=g.free){
 return Object.keys(goods).map(key=>{const target=packGoalValue(key,b),raw=Number(g[key]),carried=Number.isFinite(raw)?Math.max(0,Math.floor(raw)):0
 return {key,target,carried,missing:Math.max(0,target-carried)}})
}
function packGoalStatus(){
 const active=packGoalFacts().filter(q=>q.target)
 return active.length?active.filter(q=>!q.missing).length+'/'+active.length+' met':'Off'
}
function packGoalSetMenu(key,back){
 if(!isCountySandbox()||!Object.hasOwn(goods,key))return packGoalsMenu(back)
 const owner=g,b=g.free,active=packGoalValue(key,b),q=packGoalFacts(b).find(q=>q.key===key)
 show('pack','<small>Pack goals · Planning only</small><h2>Set '+goods[key].toLowerCase()+' target</h2><p>Currently carried '+q.carried+' · Target '+(active||'Off')+'. Choose a minimum carried amount, not an automatic collection.</p>',[
  ['Back to pack goals',()=>packGoalsMenu(back)],...[0,1,2,3,5,8,10,15,20].map(n=>[n===0?'Turn off':n+' carried'+(n===active?' · Selected':''),n===active?null:()=>{
   if(g!==owner||g.free!==b)return packGoalsMenu(back)
   const goals=b.packGoals??={};if(n)goals[key]=n;else delete goals[key];save();packGoalsMenu(back)
  }])])
}
const packGoalsLayout={shell:'pack-goals-shell',tabs:true,groups:[
 {title:'Targets',kind:'pack-goals-targets',match:s=>s.startsWith('Set ')},
 {title:'Find supplies',kind:'pack-goals-find',match:s=>s.startsWith('Find ')||s==='Resupply pack'},
 {dock:true,match:()=>true}
]}
function packGoalsMenu(back=fieldPack){
 if(!isCountySandbox())return back()
 const facts=packGoalFacts(),active=facts.filter(q=>q.target),missing=active.reduce((n,q)=>n+q.missing,0),known=supplyLedgerRows(),rows=[['Back',back],...(restockAccess(g.free)?[['Resupply pack',restockMenu]]:[])]
 for(const q of facts){
  rows.push(['Set '+goods[q.key].toLowerCase()+' · '+q.carried+'/'+(q.target||'Off')+(q.target?' · '+(q.missing?q.missing+' short':'Met'):''),()=>packGoalSetMenu(q.key,back)])
  if(q.target&&q.missing){const stock=known.reduce((n,row)=>n+row.amounts[q.key],0)
   rows.push(['Find '+goods[q.key].toLowerCase()+' · '+q.missing+' needed / '+stock+' known',()=>{panelTabs['supply-ledger-shell']=1;supplyLedgerMenu(q.key,()=>packGoalsMenu(back))}])
  }
 }
 show('pack','<small>Survival pack · Planning</small><h2>Pack goals</h2><div class="base-summary"><div><small>Targets met</small><strong>'+active.filter(q=>!q.missing).length+'/'+active.length+'</strong></div><div><small>Units short</small><strong>'+missing+'</strong></div></div><p>Optional minimums for actual carried tins, bottles, dressings, scrap and fuses. Fresh individual food is separate. Nothing is reserved, collected or discarded automatically.</p>',rows,'',packGoalsLayout)
}
function supplyLedgerMenu(filter='all',back=county){
 if(!isCountySandbox())return back()
 if(!supplyLedgerFilters.some(q=>q[0]===filter))filter='all'
 const all=supplyLedgerRows(),matches=all.filter(q=>supplyLedgerMatch(q,filter)),total=matches.reduce((n,q)=>n+supplyLedgerCount(q,filter),0)
 const rows=[['Back',back],['Pack goals',()=>packGoalsMenu(()=>supplyLedgerMenu(filter,back))],...supplyLedgerFilters.map(([id,label])=>['Filter · '+label+(id===filter?' · Selected':''),id===filter?null:()=>{panelTabs['supply-ledger-shell']=1;supplyLedgerMenu(id,back)}])]
 for(const row of matches.slice(0,36))rows.push(['Locate · '+safe(row.label)+'<small>'+safe(filter==='all'?inventory(row.amounts)+(row.items.length?' · '+row.items.length+' items':''):(filter==='items'?row.items.length+' individual items':row.amounts[filter]+' '+goods[filter].toLowerCase()))+(row.p?' · '+Math.round(dist(g.p,row.p))+' m':'')+'</small>',()=>supplyLocationMenu(row.id,filter,back)])
 if(matches.length>36)rows.push(['Show remaining '+(matches.length-36)+' locations',()=>supplyLedgerMore(matches,filter,back)])
 show('county','<small>County · Actual storage records</small><h2>Supply ledger</h2><div class="base-summary"><div><small>Locations</small><strong>'+matches.length+'</strong></div><div><small>Recorded units</small><strong>'+total+'</strong></div></div><p>'+supplyLedgerFilters.find(q=>q[0]===filter)[1]+' · Player pack and unsearched supplies excluded. Current recorded stock, not a safety forecast.</p>'+(Object.hasOwn(goods,filter)&&packGoalValue(filter)?'<p>Pack goal · '+packGoalFacts().find(q=>q.key===filter).missing+' still needed.</p>':''),rows,'',supplyLedgerLayout)
}
function supplyLedgerMore(matches,filter,back){
 show('county','<small>County · Additional records</small><h2>More supply locations</h2><p>Only actual saved stock.</p>',[['Back to ledger',()=>supplyLedgerMenu(filter,back)],...matches.slice(36).map(row=>['Locate · '+safe(row.label),()=>supplyLocationMenu(row.id,filter,back)])])
}
function underPressure(){
 return g.cool||g.evade||g.foes.some(f=>f.hp&&dist(f.p,g.p)<12&&(f.wind||f.charge||f.visiblePlayer||f.alert&&sight(f.p,g.p)))
}
const hungerRate=.078,thirstRate=.105
// Fatigue is a slow, persistent need, separate from a short burst of exertion.

// Sandbox-only persistent strain. These are fictional bounded game values,
// not medical measures. Integrate exact time below/above each threshold.




// Fictional sandbox wound pressure, integrated on the same time clock as
// food and fatigue. Older wounds are not retroactively declared bleeding.
const fieldWrapDuration=90






// Regular survival keeps the original two severity bands. Sandbox adds a
// slow recovery penalty after severe deprivation; movement never reaches zero.




// In-game quarter-hour conditions for a proposed exposed journey. These
 // use the same deterministic clock and wetting thresholds as actual travel.





const countyWalkPaces={careful:{name:'Careful walk',speed:65,effort:.62},normal:{name:'Normal walk',speed:90,effort:1},hurry:{name:'Hurry',speed:120,effort:1.65}}
function countyWalkPlan(i,pace='normal',b=g.free){
 const def=countyWalkPaces[pace]||countyWalkPaces.normal,p=districts[i].slice(0,2),distance=dist(g.p,p),minutes=Math.ceil(distance/def.speed)
 const staminaCost=pace==='hurry'&&minutes>0?Math.min(35,Math.ceil(8+minutes*.55)):0
 const reason=underPressure()?'Break sight and get clear of pursuit':pace==='hurry'&&((g.stam||0)-staminaCost<10||(b.fatigue||0)>=85)?'Too exhausted to hurry':''
 return {i,pace:countyWalkPaces[pace]?pace:'normal',name:def.name,minutes,effort:def.effort,staminaCost,distance,reason,dogStatus:countyDogJourneyStatus()}
}
function countyWalkCommit(plan,room,owner,started,origin){
 if(g!==owner||!isCountySandbox()||g.free.cellarSession||g.free.minutes!==started||dist(g.p,origin)>.01)return travel(plan.i,room)
 const live=countyWalkPlan(plan.i,plan.pace)
 if(live.reason||live.minutes!==plan.minutes||live.effort!==plan.effort||live.staminaCost!==plan.staminaCost||live.dogStatus!==plan.dogStatus)return countyWalkMenu(plan.i,room,plan.pace)
 const [x,z,n]=districts[plan.i],dogComes=countyDogTravelReady()
 rememberPatrol();resetMotion();g.free.hold=null;advanceField(live.minutes,live.effort,false,true)
 if(live.staminaCost)g.stam=Math.max(0,g.stam-live.staminaCost)
 g.p=[x,z];cx=x;cz=z;stream();g.pin=null;delete g.free.bearing;clearCountyBearing();clearLocalWalk();g.grace=7;g.foes=null;g.noise=0
 countyDogArrive(x,z,dogComes);yaw=gaitAngle=facing=Math.PI
 if(live.pace!=='normal')fieldLog('Reached '+n+' after '+live.minutes+' min · '+live.name.toLowerCase()+'.')
 play();if(room)markCountyRoom(plan.i);else notice(n+' · Find the amber crate')
}
function countyWalkPaceMenu(i,room,pace){
 const rows=Object.keys(countyWalkPaces).map(key=>{
  const q=countyWalkPlan(i,key)
  return [q.name+' · '+q.minutes+' min'+(key===pace?' · Selected':'')+(q.reason?' · '+q.reason:''),key!==pace?()=>countyWalkMenu(i,room,key):null]
 })
 show('county','<small>County routes · On foot</small><h2>Choose walking pace</h2><p>Careful walking uses less effort but takes longer in the weather. Hurrying shortens travel and consumes more needs, fatigue and stamina. Normal preserves the original route pace. No vehicle moves.</p>',[['Back to route',()=>countyWalkMenu(i,room,pace)],...rows])
}
function countyWalkPrep(i,room,pace){
 if(!isCountySandbox()||g.free.cellarSession||underPressure())return travel(i,room)
 const b=g.free,owner=g,back=()=>countyWalkPrep(i,room,pace),valid=()=>g===owner&&g.free===b&&!underPressure()&&!b.cellarSession
 show('county','<small>County routes · Carried provisions</small><h2>Prepare to walk</h2><p>Actual hunger '+Math.round(g.hunger)+'% · thirst '+Math.round(g.thirst)+'%<br>Carried '+g.food+' tinned meals · '+g.water+' clean bottles</p><p>Use the same carried meal and drink actions as your pack, without starting travel. The route forecast recalculates when you return.</p>',[
  ['Back to route',()=>countyWalkMenu(i,room,pace)],['Eat one carried meal',g.food&&g.hunger>=1?()=>{
   if(!valid()||!g.food||g.hunger<1)return back();g.food--;trackIntake('tin');g.hunger=Math.max(0,g.hunger-65);save();back()
  }:null],['Drink one clean bottle',g.water&&g.thirst>=1?()=>{
   if(!valid()||!g.water||g.thirst<1)return back();g.water--;g.thirst=Math.max(0,g.thirst-65);save();back()
  }:null]])
}
function countyWalkMenu(i,room=false,pace='normal'){
 if(!isCountySandbox()||g.free.cellarSession||underPressure())return travel(i,room)
 const owner=g,started=g.free.minutes,origin=g.p.slice(),q=countyWalkPlan(i,pace),n=districts[i][2]
 const body='Travel now · '+q.minutes+' min · '+q.name+'<br>'+timePreview(q.minutes,false,true,q.effort)+(q.staminaCost?'<br>Additional stamina cost '+q.staminaCost:'')+(q.reason?'<br>'+q.reason:'')+(q.dogStatus!=='none'?'<br><strong>'+countyDogJourneyLine(q.dogStatus)+'</strong>':'')+(countyHazardStatus(i)?'<br>Recorded local hazard'+countyHazardSummary(i)+'. Applies when walking in the actual district, not a new travel cost.':'')+'<br><br>Mark the route instead to walk it yourself.'
 talk('County routes',n,body,[[room?'Mark building entrance':'Mark on compass',()=>{if(room)return markCountyRoom(i);delete g.free.bearing;clearCountyBearing();clearSupplyBearing();g.pin=i;play()}],[countyDogJourneySeparated(q.dogStatus)?'Travel without Penny':'Travel now',!q.reason?()=>countyWalkCommit(q,room,owner,started,origin):null],['Choose walking pace · '+q.name,()=>countyWalkPaceMenu(i,room,pace)],['Prepare carried provisions',()=>countyWalkPrep(i,room,pace)],['Cancel',county]])
}
function travel(i,room=false){
 if(g.free?.cellarSession)return cellarMenu()
 if(g.free&&underPressure())
  return talk('County routes','No time to leave','Break sight and get clear of pursuit before taking the road.',[['Return',play]])
 if(isCountySandbox())return countyWalkMenu(i,room)
 let [x,z,n]=districts[i],p=[x,z],d=dist(g.p,p)
 talk('County routes',n,g.free?'Travel now · '+Math.ceil(d/90)+' min<br>'+timePreview(Math.ceil(d/90),false,true)+'<br><br>Mark the route instead to walk it yourself.':'Mark a walking destination or skip '+Math.ceil(d/90)+' minutes of travel. You can return to Four Corners at any time.',[[room?'Mark building entrance':'Mark on compass',()=>{if(room)return markCountyRoom(i);if(g.free)delete g.free.bearing;clearCountyBearing();clearSupplyBearing();g.pin=i;play()}],['Travel now',()=>{
 if(isCountySandbox())rememberPatrol()
 resetMotion()
 if(g.free){g.free.hold=null;advanceField(Math.ceil(d/90),1,false,true)}
 else{g.t+=Math.ceil(d/90)*6;g.thirst=Math.min(100,g.thirst+d*.008)}
 g.p=p;cx=x;cz=z;stream();g.pin=null;if(g.free)delete g.free.bearing;clearCountyBearing();clearLocalWalk();g.grace=7;g.foes=null;g.noise=0
 if(g.dog)g.dog=[x+1,z];yaw=gaitAngle=facing=Math.PI;play();if(room)markCountyRoom(i);else notice(n+' · Find the amber crate')
 }],['Cancel',county]])
}
let boom=4.1,breath=0
try{boom=Math.max(2.8,Math.min(7,Number(localStorage.getItem('absent-boom'))||4.1))}catch{}
function zoom(d){
 if(!third){
  changeIsoScale(isoScale-d*.25);saveIsoScale();notice('Zoom · '+Math.round(isoScale*100)+'%');return
 }
 boom=Math.max(2.8,Math.min(7,Math.round((boom+d)*10)/10));try{localStorage.setItem('absent-boom',boom)}catch{};notice('Camera · '+boom.toFixed(1)+' m')}
function resetMotion(){
 releaseBodyDrag(false);scouting=null
 g.stone=null;g.stoneReady=0;g.noise=0;g.lure=null;g.evade=g.swing=g.cool=g.brace=g.plant=g.buffer=g.guardUntil=0
 g.contact=null;g.wound=g.flash=g.blend=g.jog=g.speed=0
 g.palms=g.impact=g.counter=false
 g.queue=g.lock=g.focusId=null
}
function prepare(){
 if(g.free){migrateGarageShutter();g.free.kit??=makeKit();ensureCraftMaterials();ensureCountyFieldGear();g.free.fatigue??=0;recalcKit();wounds();settleFir()}
 if(g.free&&!g.free.rounds){
  // Preserve the person beside the player when upgrading an older save.
  const i=here().site
  g.free.rounds=visitorRounds()
  if(i>=0&&!onRounds(i)){
   const j=g.free.rounds.findIndex((_,k)=>onRounds(k))
   const a=g.free.rounds
   ;[a[i],a[j]]=[a[j],a[i]]
  }
 }
 g.deals??={};g.stam??=100;g.thirst??=0;g.hunger??=0;g.food??=1;g.water??=1;g.found??={};g.swing??=0;g.evade??=0;g.cool??=0;g.tired??=0
 if(g.free)g.stam=Math.min(g.stam,needLimits().cap)
 if(!g.foes){if(isCountySandbox())persistentSpawn();else spawn()}
}
// Blocked or out-of-bounds sites must not funnel multiple spawns into one body.
// Keep new patrols outside the shelter work lanes even at empty stops.
// Walking patrols can still enter and force a retreat after arrival.


// County sandbox owns a separate bounded patrol ledger. The legacy survival
// and story modes retain their original spawn behavior and save keys.
const corpseClues=[
 'A bus transfer, folded around a faded address.',
 'A torn grocery list. The last item is marked twice.',
 'A handwritten shift change. Nobody signed the relief line.',
 'A small photo with the names washed away.'
]
function safeCorpseRecord(c){
 if(!c||typeof c.id!=='string'||!/^body-[0-9]+$/.test(c.id)||!Number.isFinite(c.at)||c.at<0||!c.stock||typeof c.stock!=='object')return null
 const stock=Object.fromEntries(Object.keys(goods).map(k=>[k,Math.max(0,Math.min(1,Math.floor(Number(c.stock[k])||0)))]))
 // A defeated infected has at most one find. Old or malformed records cannot
 // multiply supplies, including across a patrol refill.
 let found=false;for(const k of Object.keys(stock))if(stock[k]){if(found)stock[k]=0;else found=true}
 return {id:c.id,at:c.at,searched:!!c.searched,clue:Number.isInteger(c.clue)&&c.clue>=0&&c.clue<corpseClues.length?c.clue:null,stock}
}
function seedCorpse(f){
 if(!isCountySandbox()||g.free.cellarSession||f.hp||f.corpse)return
 const b=g.free,serial=Math.max(0,Math.floor(Number(b.corpseSerial)||0))+1
 b.corpseSerial=serial
 let seed=2166136261;for(const c of String(b.worldSeed||'county'))seed=Math.imul(seed^c.charCodeAt(0),16777619)
 const choices=[null,null,null,null,null,'food','water','scrap','kits','parts']
 const key=choices[Math.floor(hash(seed,serial*17+f.id)*choices.length)]
 const clue=hash(seed^0x79a3,serial*31+f.id)<.28?Math.floor(hash(seed^0x35d1,serial*37+f.id)*corpseClues.length):null
 f.corpse={id:'body-'+serial,at:b.minutes,searched:false,stock:key?{[key]:1}:{},clue}
}
function bodyFocus(p=g?.p,searchOnly=false){
 if(!isCountySandbox()||g.free.cellarSession||!p)return null
 const candidates=(g.foes||[]).filter(f=>!f.hp&&f.corpse&&safeCorpseRecord(f.corpse)&&!(f.fall>0)&&!(f.recoil>0)&&(!searchOnly||!f.corpse.searched||lootSnapshot(f.corpse.stock).total>0)&&dist(p,f.p)<1.55&&sight(p,f.p))
 return candidates.sort((a,b)=>dist(p,a.p)-dist(p,b.p)||a.id-b.id)[0]||null
}
function corpseFocus(p=g?.p){return bodyFocus(p,true)}
function beginBodyDrag(f){
 const c=f?.corpse
 if(!corpseHere(f,c)||!shelterQuiet()||g.stam<15)return notice('Too exposed or exhausted to move the body')
 play();g.run=false;g.quiet=false;bodyDrag={owner:g,f,c,sector:patrolKey(),start:f.p.slice(),distance:0};notice('Dragging body · Move slowly');hud()
}
function releaseBodyDrag(tell=true){
 const drag=bodyDrag;if(!drag)return false
 bodyDrag=null
 if(drag.owner===g&&isCountySandbox()&&g.foes?.includes(drag.f)){
  if(drag.distance>.35){fieldLog('Moved a fallen infected '+Math.round(drag.distance)+' m.');if(dist(drag.start,[-8,-8])<redPineGroundRadius&&dist(drag.f.p,[-8,-8])>=redPineGroundRadius)fieldLog('Red Pine · Cleared one recorded body from the grounds.');rememberPatrol()}
  save()
 }
 if(tell)notice('Released body')
 return true
}
function stepBodyDrag(old,p){
 const d=bodyDrag;if(!d)return
 if(d.owner!==g||!isCountySandbox()||!g.foes?.includes(d.f)||d.f.hp||d.f.corpse!==d.c||patrolKey()!==d.sector||!shelterQuiet()){releaseBodyDrag(true);return}
 const dx=p[0]-old[0],dz=p[1]-old[1],moved=Math.hypot(dx,dz)
 if(moved<1e-6)return
 const next=[d.f.p[0]+dx,d.f.p[1]+dz]
 if(!clear(...next)||!sight(d.f.p,next)||g.foes.some(f=>f.hp&&dist(f.p,next)<.65)){releaseBodyDrag(true);return}
 d.f.p=next;d.f.angle=Math.atan2(dx,dz);d.f.bodyAngle=d.f.angle;d.distance+=moved;addFieldGrime(g.free,moved*1.6)
}

function corpseHere(f,c){
 return !!(isCountySandbox()&&!g.free.cellarSession&&f&&!f.hp&&c&&safeCorpseRecord(c)&&f.corpse===c&&g.foes?.includes(f)&&!(f.fall>0)&&!(f.recoil>0)&&dist(g.p,f.p)<1.55&&sight(g.p,f.p))
}
function startCorpseSearch(f){
 if(!f||!corpseHere(f,f.corpse)||!shelterQuiet())return notice('Too exposed to search the body')
 if(f.corpse.searched)return corpseLootMenu(f)
 startSearch(200+f.id)
 if(scouting)scouting.body=f
}
function corpseLootMenu(f){
 const c=f?.corpse
 if(!corpseHere(f,c)||!shelterQuiet())return play()
 const valid=safeCorpseRecord(c);c.stock=valid.stock;c.clue=valid.clue
 if(!c.searched){c.searched=true;addFieldGrime(g.free,12);awardSearchPractice('corpse:'+c.id);if(c.clue!=null)fieldLog('Found a personal trace · '+corpseClues[c.clue]);rememberPatrol();save()}
 const owner=g,stock=c.stock,rows=[['Leave',play],['Drag body',g.stam>=15?()=>{if(g===owner)beginBodyDrag(f)}:null]]
 for(const [key,label] of Object.entries(goods))if(stock[key]>0)rows.push(['Take '+label.toLowerCase(),()=>{
  if(g!==owner||!corpseHere(f,c)||!shelterQuiet()||f.corpse.stock!==stock||!stock[key])return play()
  stock[key]=0;g[key]=(g[key]||0)+1;rememberPatrol();save();corpseLootMenu(f)
 }])
 const found=lootSnapshot(stock).total
 show('loot','<small>Blackwater · Personal effects</small><h2>Search the body</h2><p>'+(found?'One salvageable supply remains.':'Nothing usable remains.')+'</p>'+(c.clue==null?'':'<p>'+corpseClues[c.clue]+'</p>')+'<p>Most bodies carry nothing useful. The patrol and its belongings are finite; searching again does not replenish them.</p>',rows)
}

const patrolLimit=64,patrolInterval=2880









function sprint(){
 if(bodyDrag)return notice('Release the body first')
 g.run=!g.run;g.quiet=false
 if(g.run&&g.stam<8){g.run=false;notice('Catch your breath')}
}
function pulse(){g.lure=g.p.slice();g.noise=3.6}
function angleGap(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}
// Sample direction at pointer-down, even between two simulation frames.
function aimInput(){
 const {dx,dz}=readDirection()
 return Math.hypot(dx,dz)>.08?Math.atan2(-dx,-dz):null
}
function bufferAction(action,aim){
 g.queue=action;g.queuedAim=aim;g.buffer=Math.max(.32,g.cool+.065)
}
// A precise sidestep opens only the attacker that missed. Keep cover, reach
// and explicit stick direction authoritative even in the middle of a group.
function counterTarget(aim){
 let best=null,range=2.34
 for(const f of g.foes){
  if(!f.hp||!(f.exposed>g.t))continue
  const d=dist(f.p,g.p)
  if(d>range||!reachClear(f))continue
  const angle=Math.atan2(g.p[0]-f.p[0],g.p[1]-f.p[1])
  if(aim!=null&&Math.abs(angleGap(angle,aim))>1.35)continue
  best=f;range=d
 }
 return best
}
function targetForStrike(aim=null){
 let choice=null,best=Infinity
 for(let f of g.foes){
  let d=dist(f.p,g.p)
  if(!f.hp||d>2.05+(patterns[readyWeapon()?.type]?.[4]||0)||!reachClear(f))continue
  let a=Math.atan2(g.p[0]-f.p[0],g.p[1]-f.p[1]),gap=Math.abs(angleGap(a,aim??facing))
  const behind=gap>(aim==null?2.15:1.65)
  if(behind&&d>1.18&&!(f.alert&&d<1.92))continue
  let score=(behind?5:0)+d+gap*(aim==null?.54:1.18)-(f.wind?.65:0)
  if(score<best){best=score;choice=f}
 }
 return choice
}
// A queued strike may recover one step before the rush enters counter range.
// Only wait for the closing attacker if the player has no other valid target.
function closingCounter(){
 return g.foes.some(f=>{
  if(!f.hp||!(f.exposed>g.t&&f.charge>0))return false
  const x=f.p[0]-g.p[0],z=f.p[1]-g.p[1]
  const travel=4.6*Math.min(.06,f.charge)
  return Math.hypot(x-Math.sin(f.angle)*travel,z-Math.cos(f.angle)*travel)<=2.34&&reachClear(f)
 })
}
function fight(aim=aimInput()){
 releaseBodyDrag(false); if(g.cool>.001)return bufferAction('strike',aim)
 const cost=strikeCost()
 if(g.stam<cost)return staminaDenied('strike')
 const opening=counterTarget(aim)
 let f=opening||targetForStrike(aim)
 g.counter=!!opening
 if(aim!=null)facing=aim
 g.chain=(g.chain||0)+1;g.swing=opening?.395:.34;g.cool=g.swing+.015;g.stam-=cost;g.run=false;g.quiet=false
 g.impact=true;g.lock=f?.id;g.queue=null;g.plant=0
 if(f)facing=Math.atan2(g.p[0]-f.p[0],g.p[1]-f.p[1])
 g.attackDir=facing;g.advance=f?Math.min(opening?1.04:.72,Math.max(0,dist(g.p,f.p)-1.04)):0
 pulse();g.noise=.82;note(125,.09,.026)
}
function connect(){
 g.impact=false
 let f=g.foes.find(a=>a.id===g.lock&&a.hp)||targetForStrike(g.attackDir)
 const tool=readyWeapon()
 if(!f||dist(f.p,g.p)>1.4+(patterns[tool?.type]?.[4]||0)||!reachClear(f))return
 if(Math.abs(angleGap(Math.atan2(g.p[0]-f.p[0],g.p[1]-f.p[1]),g.attackDir))>1.2)return
 let dx=f.p[0]-g.p[0],dz=f.p[1]-g.p[1],d=Math.hypot(dx,dz)||1
 const counter=g.counter&&f.id===g.lock
 if(counter){g.counters=(g.counters||0)+1;note(90,.17,.08)}
 g.focusId=f.id;g.guardUntil=g.t+.92
 f.checking=false;f.search=null;f.exposed=f.slip=0
 f.hp=counter||tool?.type==='axe'?0:f.hp-1;f.wait=.54;f.force=counter?32:tool?.type==='hammer'?29:18;f.wind=0;f.charge=0;f.push=[dx/d,dz/d];f.recoil=.22
 f.alert=6;f.seen=g.p.slice();g.contact=f.p.slice();g.flash=.15;g.hits=(g.hits||0)+1
 if(!f.hp){f.fall=.51;seedCorpse(f)}
 if(tool){wearDown(tool);note(tool.type==='axe'?44:164,.09,.04)}
 note(62,.14,.09);fx('impact',f)
}
function shove(aim=aimInput()){
 releaseBodyDrag(false); if(g.cool>.001)return bufferAction('shove',aim)
 if(g.stam<24)return staminaDenied('shove')
 if(aim!=null)facing=aim
 g.queue=null;g.stam-=24;g.cool=.57;g.brace=.38;g.run=g.quiet=false
 g.palms=true;g.attackDir=facing;pulse();g.noise=.88
}
function repel(){
 g.palms=false
 for(let f of g.foes){
  const d=dist(f.p,g.p)
  if(!f.hp||d>1.68||!reachClear(f))continue
  const a=Math.atan2(g.p[0]-f.p[0],g.p[1]-f.p[1])
  if(Math.abs(angleGap(a,g.attackDir))>1.19)continue
  f.checking=false;f.search=null;f.exposed=f.slip=0;f.push=[-Math.sin(a),-Math.cos(a)];f.force=55;f.recoil=.22;f.wind=f.charge=f.react=0
  f.wait=.87;f.alert=5;f.seen=g.p.slice()
  fx('impact',f);uiClip('impact-soft','mp3')
 }
}
function canSlip(f){
 return f.hp>0&&((f.wind>0&&f.wind<=.22)||f.charge>.075)&&dist(g.p,f.p)<1.8&&reachClear(f)
}
function dodge(queued=false){
 releaseBodyDrag(false); const {dx,dz}=readDirection()
 let a=queued?g.dodgeDir:Math.hypot(dx,dz)>.001?Math.atan2(-dx,-dz):facing+Math.PI
 if(g.evade||g.swing>.245||g.brace>.23){g.dodgeDir=a;return bufferAction('dodge',a)}
 if(g.stam<18)return staminaDenied('dodge')
 const planted=!running()&&!g.quiet
 g.queue=null;g.swing=g.brace=0;g.impact=g.palms=false;g.stam-=18;g.cool=.31;g.evade=.27;g.run=false

 if(g.blindside){
  g.tries=(g.tries||0)+1
  if(g.tries===1)g.onCue=g.foes.every(canSlip)
 }
 g.dash=[-Math.sin(a),-Math.cos(a)]
 // Keep the leading leg consistent as the body twists to face the attacker.
 const sideAtStart=Math.sin(gaitAngle-a)
 g.dashLead=Math.abs(sideAtStart)>.4?Math.sign(sideAtStart):Math.cos(gaitAngle-a)>=0?1:-1
 g.dashLength=2.02
 let closest=1.8
 for(const f of g.foes){
  if(canSlip(f)&&Math.abs(Math.sin(a-f.angle))>.78){
   f.slip=g.t+.37
   f.from=g.p.slice()
   // Count the sideways step already taken between moving the stick and
   // tapping Dodge. Keep a sprint escape full length and never add reach.
   const dx=g.p[0]-f.p[0],dz=g.p[1]-f.p[1],d=Math.hypot(dx,dz)
   if(planted&&d<closest){
    const across=dx*Math.cos(f.angle)-dz*Math.sin(f.angle)
    const side=g.dash[0]*Math.cos(f.angle)-g.dash[1]*Math.sin(f.angle)
    g.dashLength=2.02-Math.min(.5,Math.max(0,across*side))
    g.focusId=f.id;g.guardUntil=g.t+.36;closest=d
   }
  }
 }
}
function running(){return !bodyDrag&&!g.quiet&&(g.run||keys.shift)&&g.stam>1&&!g.tired}
function pace(){return (bodyDrag?1.25:g.quiet?1.9:running()?6.6:3.45)*(hurtPart('leg')?.8:1)*(g.free&&heavy()?.84:1)*needLimits().pace*footingPaceFactor()}
// Find a detour to the last observation rather than reading a hidden player's position.

function boxedDetour(a,b){
 if(dist(a,b)>10)return null
 const radius=24,size=radius*2+1,origin=[a[0]-radius*.5,a[1]-radius*.5]
 const end=[Math.round((b[0]-origin[0])*2),Math.round((b[1]-origin[1])*2)]
 if(end.some(v=>v<0||v>=size))return null
 const grid=Array.from({length:size},(_,z)=>Array.from({length:size},(_,x)=>clear(origin[0]+x*.5,origin[1]+z*.5)?0:1))
 grid[radius][radius]=0
 if(grid[end[1]][end[0]])return null
 const path=ABSENTLib.gridPath(grid,[radius,radius],end)
 if(!path||path.length<2)return null
 let next=null
 for(const {x,y} of path.slice(1)){
  const candidate=[origin[0]+x*.5,origin[1]+y*.5]
  if(!sight(a,candidate))break
  next=candidate
 }
 return next
}
// Slide, pursuit and charge all use the distance actually covered. The
// planted foot travels 64 cm relative to the hips during ground contact.

// Movement heard through a solid wall is muffled. Only actual obstructed
// footsteps are affected; direct vision and discrete sound sources keep
// their prior rules. A listener gets a coarse observation, not GPS tracking.


// Fictional infected can notice a weak fresh-blood scent only in the
// downwind outdoor open-air cone. Active bleeding, no walls and the
// actual wind are required; wrapping, indoors, upwind and legacy do not.


function live(dt){
 flyStone()
 // Integrate a distance curve, including fractional start and end frames.
 // Queued dodges begin after the current simulated interval.
 const before=g.evade
 if(before>0&&g.dash){
  const curve=u=>u*(1.55-.55*u)
  const travel=(g.dashLength??2.02)*(curve(1-Math.max(0,before-dt)/.27)-curve(1-before/.27))
  movePlayer(g.dash[0]*travel,g.dash[1]*travel)
 }
 const advanceTime=Math.min(dt,Math.max(0,g.swing-.245))
 for(let k of ['cool','swing','brace','evade','tired','flash','wound','buffer'])g[k]=Math.max(0,(g[k]||0)-dt)
 if(g.impact){
  const foe=g.foes.find(f=>f.id===g.lock&&f.hp)
  if(foe&&g.advance){
   const s=Math.min(advanceTime*g.advance/(g.counter?.15:.095),Math.max(0,dist(g.p,foe.p)-1.04))
   const x=g.p[0],z=g.p[1]
   movePlayer(-Math.sin(g.attackDir)*s,-Math.cos(g.attackDir)*s)
   g.plant=(g.plant||0)+Math.hypot(g.p[0]-x,g.p[1]-z)
  }
  if(g.swing<=.245)connect()
 }
 if(g.palms&&g.brace<=.27)repel()
 if(g.queue&&g.buffer<=0)g.queue=null
 if(g.queue){
  if(g.queue==='dodge'){
   if(!g.evade&&g.swing<=.245&&g.brace<=.23){g.queue=null;dodge(true)}
  }else if(!g.cool){
   if(g.queue==='strike'&&g.queuedAim==null&&g.buffer>.035&&closingCounter()&&!counterTarget(null)&&!targetForStrike()){
    g.buffer=Math.min(g.buffer,.085)
   }else{
    const action=g.queue==='shove'?shove:fight
    g.queue=null;action(g.queuedAim??null)
   }
  }
 }
 if(g.free){kitTick(dt);advanceField(dt,walking&&bodyDrag?1.35:walking&&running()?1.6:1);lookout(dt);watchVisitor(dt);countyContactStep(dt);wildlifeStep(dt);annexStep()}
 else{g.thirst=Math.min(100,g.thirst+dt*.16);g.hunger=Math.min(100,g.hunger+dt*.095)}
 if(walking&&bodyDrag){g.stam=Math.max(0,g.stam-8*dt);if(g.stam<=5)releaseBodyDrag(true)}
 else if(walking&&running()){g.stam=Math.max(0,g.stam-sprintDrainRate()*dt);if(g.stam<=2){g.tired=2;g.run=false;notice('Out of breath')}}
 else if(!g.cool)g.stam=Math.min(needLimits().cap,g.stam+dt*staminaRecoveryRate())
 if(g.stam<25&&clock>breath){note(89,.25,.024);breath=clock+.73}
 if(!g.drill&&isCountySandbox()){if(!g.free.cellarSession&&g.free.patrolKey!==patrolKey()&&!underPressure()){rememberPatrol();persistentSpawn()}}else if(!g.drill&&g.foes[0]?.home&&dist(g.p,g.foes[0].home)>54)spawn()
 for(let f of g.foes){
  infected(f,dt)
  if(mode!=='play')return
  if(!f.moving)f.paceBlend*=Math.exp(-dt*12)
  const mix=1-Math.exp(-dt*16)
  f.blend=(f.blend||0)+((f.moving?1:0)-(f.blend||0))*mix
  const reach=f.recoil?.1:f.checking?.38:f.alert?.65:.28
  f.reach=(f.reach??.28)+(reach-(f.reach??.28))*mix
  f.bodyAngle??=f.angle
  f.bodyAngle+=angleGap(f.angle,f.bodyAngle)*(1-Math.exp(-dt*(f.wind?22:14)))
 }
 if(g.blindside){
  if(!g.cleared&&g.foes.every(f=>f.missed))g.cleared=g.t
  if(g.hp<3||g.hits||g.brace||g.swing||g.tries>1)return score(false)
  if(g.cleared&&g.t-g.cleared>.53)return score(true)
  if(!g.cleared&&(g.t>4||g.foes.some(f=>f.wait&&!f.missed)))return score(false)
  return
 }
 if(g.infiltrate){
  if(g.spotted||g.hits)score(false)
  else if(nearby()===1&&g.p[1]<=-5.76)score(true)
  return
 }
 if(g.escape){
  if(nearby()===0&&g.p[1]<=-5.76)score(true)
  return
 }
 if(g.drill&&g.foes.every(f=>!f.hp)&&g.foes.every(f=>!f.fall))score(true)
}
function training(n){
 g={drill:n,p:[0,0],name:'Practice',job:0,coat:0,hp:3,kits:0,parts:0,stage:0,quiet:false,events:[],noise:0,grace:0,t:0}
 if(n===6){
  g.blindside=true
  yaw=facing=gaitAngle=0;pitch=.23;spawn()
  // Offset the approaches so the rear attacker passes to one side.
  // The slower wind-up starts first. Their late dodge windows coincide.
  g.foes=[g.foes[0],g.foes[2]]
  g.foes.forEach((f,i)=>{
   const r=i?4.78:-5.1
   const approach=(third?0:Math.PI/4)+.3
   f.p=[r*Math.sin(approach),r*Math.cos(approach)];f.home=f.p.slice()
   f.angle=approach+(i?0:Math.PI);f.seen=g.p.slice();f.alert=6
  })
  return play()
 }
 if(n===5){
  g.infiltrate=true;g.ready=true;g.quiet=true;g.low=1;g.p=[0,1.25]
  yaw=facing=gaitAngle=0;pitch=.19;spawn()
  g.foes=g.foes.slice(0,2)
  g.foes.forEach((f,i)=>{
   f.p=i?[7.85,-3.8]:[4.2,-3.4];f.home=f.p.slice()
   f.angle=Math.atan2(f.p[0]-g.p[0],f.p[1]-g.p[1])
  })
  return play()
 }
 if(n===4){
  // A movement drill. Wake the nearer pair first. The rest hunt from their own senses.
  g.escape=true;g.ready=true;g.night=true;g.since=0;g.p=[18,0];g.grace=1
  yaw=facing=gaitAngle=Math.PI/2;pitch=.18;spawn()
  g.foes.forEach((f,i)=>{
   f.p=[[12.8,0],[20.7,1.5],[3,-1.7],[-7,-3.5]][i]
   f.home=f.p.slice();f.angle=i===1?Math.PI/2:-Math.PI/2
   if(i<2){f.seen=g.p.slice();f.alert=6}
  })
  return play()
 }
 yaw=facing=gaitAngle=0;pitch=.21;spawn()
 g.foes=g.foes.slice(0,n)
 g.foes.forEach((f,i)=>{f.p=[[0,-5],[-2.5,-9],[2,-7]][i];f.home=f.p.slice();f.angle=Math.PI;f.seen=[0,0];f.alert=6})
 play()
}
function drillOptions(){
 return [['One infected',()=>training(1)],['Three infected',()=>training(3)],['Breakaway · Run to the diner',()=>training(4)],['Hush · Slip into the clinic',()=>training(5)],['Blindside · Dodge both rushes',()=>training(6)],['Title',menu]]
}
function score(win){
 const title=g.blindside?(win?'Both missed':'Caught between them'):g.infiltrate?(win?'Inside unseen':'Spotted'):!win?'Overrun':g.escape?'Inside the diner':'Street clear'
 let summary=g.t.toFixed(1)+' seconds · '+(g.hits||0)+(g.hits===1?' strike landed · ':' strikes landed · ')+g.hp+(g.hp===1?' heart left':' hearts left')
 if(g.infiltrate)summary+='<br>'+(win?'Stones thrown · '+(g.tosses||0):'Toss a stone down the road. Wait for the guards to turn, then sneak right.')
 if(g.blindside)summary=win?'Two rushes · One dodge · No injuries':g.tries>1?'Use just one dodge.':g.hits||g.brace||g.swing?'No strikes or shoves. Slip between them.':!g.onCue?'Let them get close. Step sideways as the first one lunges.':'Move across the rush with the stick as you tap Dodge.'
 if(g.counters)summary+='<br>Clean counters · '+g.counters
 if(win&&g.escape){
  const killed=g.foes.filter(f=>!f.hp).length
  summary+='<br>'+(killed?killed+' infected down.':'You got through without killing anyone.')+(g.hp===3?' No injuries.':'')
 }
 show('result','<small>Practice · No campaign changes</small><h2>'+title+'</h2><p>'+summary+'</p>',[['Retry',()=>training(g.drill)],...drillOptions()])
}
function practice(){
 show('practice','<small>Independent of your save</small><h2>Street drills</h2><p>Watch the shoulders dip. Dodge sideways as they commit, release the stick and tap Strike as they stumble. You can also strike twice, shove or backstep.</p><p><b>Breakaway</b> · Four infected. Reach the diner after dark. You can win without a kill.</p><p><b>Hush</b> · Throw a stone down the road. When the infected turn, sneak right to the clinic.</p><p><b>Blindside</b> · One ahead and one behind. Slip both with a single sidestep.</p>',drillOptions())
}
// June's local home presence is decorative, but follows the same
// clear walkable strip as the survivor instead of crossing the booth.
function juneAtHome(){
 if(!isCountySandbox()||g.free.trip||g.free.cellarSession||dist(g.p,[-8,-8])>=13)return null
 const a=[-10.04,-9.03],b=[-9.54,-8.54],length=dist(a,b),toward=Math.atan2(a[0]-b[0],a[1]-b[1]),back=toward+Math.PI
 const q=((g.t%13)+13)%13,turn=(from,to,u)=>from+angleGap(to,from)*ease(u)
 let p=a,angle=0,walk=0,stride=0,animation=null
 if(q<3.65){animation='counter-check'}
 else if(q<4.5){angle=turn(0,toward,(q-3.65)/.85)}
 else if(q<5.9){const u=(q-4.5)/1.4,w=ease(u);p=[a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w];angle=toward;walk=clamp01(4*u*(1-u));stride=w*length*2*Math.PI/.72}
 else if(q<6.6){p=b;angle=turn(toward,-Math.PI/2,(q-5.9)/.7)}
 else if(q<9.9){p=b;angle=-Math.PI/2}
 else if(q<10.8){p=b;angle=turn(-Math.PI/2,back,(q-9.9)/.9)}
 else if(q<12.2){const u=(q-10.8)/1.4,w=ease(u);p=[b[0]+(a[0]-b[0])*w,b[1]+(a[1]-b[1])*w];angle=back;walk=clamp01(4*u*(1-u));stride=(1+w)*length*2*Math.PI/.72}
 else angle=turn(back,0,(q-12.2)/.8)
 if(!clear(...p))return clear(...a)?{p:a,angle:0,walk:0,stride:0,animation:null}:null
 return {p,angle,walk,stride,animation}
}
function actors(){
 if(g.stone&&!g.stone.landed&&g.t>=g.stone.start){
  const s=g.stone,u=clamp01((g.t-s.start)/s.flight)
  const x=s.from[0]+(s.p[0]-s.from[0])*u,z=s.from[1]+(s.p[1]-s.from[1])*u
  const height=.18+1.02*(1-u)+4.9*s.flight**2*u*(1-u)
  oval(x,z,height,.07,.055,.052,0xdfdac0,5)
 }
 if(g.infiltrate){
  box(8,-4.54,2.12,1.88,.1,.065,0x93ffcb)
  for(const x of [7.11,8.89])box(x,-4.54,.17,.08,.08,2,0x93ffcb)
 }
 if(g.escape&&dist(g.p,[-8,-4.6])<32){
  for(let x of [-8.89,-7.11]){
   box(x,-4.6,.18,.08,.08,1.96,0x674d2e)
   box(x,-4.6,1.92,.11,.11,.22,0xffd896)
  }
  box(-8,-4.6,2.12,1.89,.1,.06,0xffd896)
 }
 for(let o of cells.values()){
 let a=o.info,[x,z]=crate(a)
 if(dist(g.p,[x,z])>36||!visible(x,z,2))continue
 box(x,z,.14,1.05,.62,.56,0x513c29);box(x,z,.7,1.1,.69,.08,g.found[a.key]?0x333934:0xd69836)
 for(let u of [-.32,.32])box(x+u,z,.14,.067,.7,.65,0x262c2c)
 if(!g.found[a.key])box(x,z,.8,.16,.16,.18,0xffcc66)
 if(g.free&&a.site<0&&redBag(a)){
  box(x-.29,z,.79,.39,.51,.208,0xa03425)
  box(x-.29,z,.996,.34,.45,.046,0xc25537)
  for(const dz of [-.16,.16])box(x-.29,z+dz,1.04,.366,.052,.016,0x463427)
 }
 if(g.free&&a.site>=0&&dist(g.p,[x,z])<15)cacheDetails(x,z,a)
 }
 for(let f of g.foes){
 if(dist(f.p,g.p)>26)continue
 person(f.p,countyRareTracker(f)?0x85653e:[0x734438,0x444b3d,0x4d5155,0x71604d][f.id],f.moving,true,f.bodyAngle??f.angle,false,f.wait,f)
 }
 let t=g.t*.67,phase=Math.sin(t)
 if(g.free&&dist(g.p,[-8,-8])<24)dinerProps()
 thirdSceneDetails()
 fourthSceneDetails()
 fifthStreetDetails()
 fifthItemDetails()
 const wreckSite=here().site,wreck=wreckPoint(wreckSite);if(isCountySandbox()&&wreck&&g.free.wreckTrunks?.[wreckSite]&&dist(g.p,wreck)<14&&visible(...wreck,1))wreckCargoModels(wreckSite,wreck)
 const sedan=vehiclePosition();if(isCountySandbox()&&g.free.vehicle?.roadReady&&!g.free?.cellarSession&&dist(g.p,sedan)<35)sedanArt(...sedan,0x914d38,vehicleWear(),0)
 if(g.free&&!g.free.cellarSession&&dist(g.p,vehiclePoint)<22&&!g.free.vehicle?.rimFound&&!g.free.vehicle?.roadReady)garageProp('rusted_wheel_rim_01',-2.92,-11.6,.12,.48,.3)
 if(g.free&&!g.free.cellarSession&&g.free.garageShutter?.installed&&dist(g.p,garageShutterPoint)<24)garageFitted('rollershutter_door',...garageShutterPoint,g.free.garageShutter.closed?.18:2.24,1.88,.10,g.free.garageShutter.closed?2.15:.17,0)
 if(g.free&&!g.free.cellarSession&&here().site===5){const a=crate(here());if(dist(g.p,a)<18)garageProp('industrial_storage_cart',a[0]+1.92,a[1]+.65,.14,.94,Math.PI/2)}
 if(g.free&&!g.free.cellarSession&&here().site===8&&!g.free.rubberBootsFound){const a=crate(here());if(dist(g.p,a)<15)comfortProp('rubber_boots',a[0]-.58,a[1]-.15,.12,.36,.7)}
 if(g.free&&!g.free.cellarSession&&here().site===1&&!g.free.gardenKitFound){const a=crate(here());if(dist(g.p,a)<15){gardenProp('garden_gloves_01',a[0]-.35,a[1]+.15,.805,.28,.2);gardenProp('watering_can_metal_01',a[0]+.55,a[1]+.18,.12,.58,.5)}}
 if(g.free&&!g.free.cellarSession&&dist(g.p,serviceCover)<20&&visible(...serviceCover,1))mechanicProp('water_manhole_cover',...serviceCover,.144,.68,.2)
 if(g.free)for(let i=0;i<4;i++){
  const [x,z]=sites[i]
  if(Math.abs(g.p[0]-x)<3.65&&Math.abs(g.p[1]-z)<3.65)counterItems(i,x,z)
 }
 const june=meetJune()
 if(june){
  const t=g.free.trip
  person(june.p,0x99a2ce,t.walk||0,false,t.turn??Math.PI,false,0,null,t.stride??0)
 }
 if(!g.free?.trip&&dist(g.p,[-8,-8])<13){
 const home=juneAtHome();if(home)person(home.p,0x99a2ce,home.walk,false,home.angle,false,0,null,home.stride,home.animation)
 else if(!isCountySandbox())person([-9.68,-8+phase*1.5],0x99a2ce,Math.abs(phase)<.92,false,Math.abs(phase)>.92?-1.57:Math.cos(t)>0?Math.PI:0)
 if(g.open)person([-6.34,-8-phase*1.36],0x679479,true,false,Math.cos(t)>0?0:Math.PI)
 }
 if(g.free?.medCot&&dist(g.p,[8,-8])<20){box(10.04,-7.05,.23,.48,1.35,.28,0x777b75,MAT.wornConcrete);box(10.04,-7.05,.52,.45,1.30,.12,0xb0a996,MAT.boards)}
 if(g.free?.relayRadio?.fitted&&dist(g.p,[8,8])<20){box(8.52,6,1.24,.42,.33,.29,0x555b55,MAT.wornConcrete);box(8.52,5.82,1.38,.31,.018,.085,0x343b37);box(8.66,5.81,1.4,.045,.018,.04,0x99b09a);box(8.66,6.06,1.52,.035,.035,.52,0x59635c)}
 if(g.free?.garageCot&&dist(g.p,[-8,8])<20){box(-5.94,7.05,.23,.48,1.35,.28,0x686e69,MAT.wornConcrete);box(-5.94,7.05,.52,.45,1.30,.12,0x8d9b81,MAT.boards)}
 const mechanic=noelAtHome();if(mechanic)person(mechanic.p,0x8b6755,mechanic.walk,false,mechanic.angle,false,0,null,mechanic.stride)
 const pantry=inezAtHome();if(pantry)person(pantry.p,0x6c7c93,pantry.walk,false,pantry.angle,false,0,null,pantry.stride)
 const medic=rheaAtHome();if(medic)person(medic.p,0x67898c,medic.walk,false,medic.angle,false,0,null,medic.stride)
 const dee=deeAtHome()
 if(dee)person(dee.p,0x667b89,dee.walk,false,dee.angle,false,0,null,dee.stride,dee.animation)
 const len=lenAtHome()
 if(len)person(len.p,0x8a7557,len.walk,false,len.angle,false,0,null,len.stride,len.animation)
 const contact=countyContactActor()
 if(contact){const face=contact.alarmed?(contact.rec?.side>0?Math.PI:0):Math.atan2(contact.p[0]-g.p[0],contact.p[1]-g.p[1]);person(contact.p,contact.def.color,contact.walk,false,face,false,0,null,g.t*(contact.injured?.26:.4),contact.injured?'injured-contact':null)}
 let local=here()
 if(local.site>=0){
 let p=traveler(local)
 if(p&&dist(p,g.p)<21){
  const watch=g.free?.watch
  if(watch?.site===local.site){
   person(p,0x8a7557,watch.walk,false,watch.angle,false,0,null,watch.stride)
   return
  }
  const phase=local.site===0?t*.55:t
  // Slow to a stop and turn through the shoulders instead of snapping 180°.
  const velocity=Math.cos(phase)
  const turn=ease(.5+velocity*2)
  const facing=(local.site%2?-1:1)*Math.PI*turn
  person(p,0x8a7557,ease(Math.abs(velocity)*1.45),false,facing)
 }
 }
}
// Open survival uses its own clock. Sleeping must never fast-forward an attack.
const goods={food:'Tinned meal',water:'Clean water',kits:'Dressing',parts:'Fuse',scrap:'Scrap metal'}
const cupboards=[
 ['Pantry','The freezer is warm. The tins at the back are dry.',{food:3,water:2}],
 ['Trauma cabinet','A smear of iodine leads to the bottom drawer.',{kits:3,water:1}],
 ['Parts bench','Someone was halfway through stripping a radiator.',{scrap:3,parts:2}],
 ['Breaker box','The backup circuit still hums.',{parts:1,scrap:1}],
 ['Lunch bag','Two sets of cutlery. One sandwich wrapper.',{food:2}],
 ['Driver’s bag','A thermos rolls under the pedals.',{water:2,kits:1}],
 ['Tool chest','The padlock has been cut clean through.',{scrap:2,parts:1}],
 ['Parcel','The ink has run. Only the return address survived.',{kits:1,food:1}]
]
let moonDate=0,moonValue=null
function moonField(day){if(day!==moonDate||!moonValue){moonDate=day;moonValue=ABSENTLib.moonAt(day)}return moonValue}
function fieldDusk(minutes){
 const h=minutes%1440
 return 1-ease((h-315)/90)+ease((h-1065)/90)
}
function dayNumber(){return 1+Math.floor(g.free.minutes/1440)}
// HSLuv palettes were generated offline; align season to the fixed
// fictional date used by the existing SunCalc lunar clock (Oct 14 2026).
let seasonDay=0,seasonValue=null
function seasonForDay(day){
 if(seasonDay!==day||!seasonValue){
  seasonDay=day
  const month=new Date(Date.UTC(2026,9,14+Math.max(0,day-1))).getUTCMonth()
  const key=month===11||month<2?'winter':month<5?'spring':month<8?'summer':'autumn'
  seasonValue=ABSENTRenderPolish.palette[key]
 }
 return seasonValue
}
// One lasting wound per lost health point. Old saves have no injury history.
const woundTypes={
 leg:['Lower leg','Shorter strides while moving.'],
 arm:['Forearm','Searching containers takes longer.'],
 ribs:['Ribs','Stamina returns more slowly.'],
 old:['Old wound','No additional penalty.']
}
function hurtPart(key){return g.free?.injuries?.includes(key)&&!(g.free.kit?.ease>g.free.minutes)}
// Each find has one owner. Slots point at a carried item, never a copy.
// The five shared resources keep their old counters for June and legacy saves.
const patterns={
 cloth:['Clean cloth','Materials',1,0,0,'A salvaged fabric roll for workbench recipes.'],
 toolPliers:['Workshop pliers','Materials',1,6,0,'Use at a workbench for a faster cloth patch. Each use wears the tool.'],
 toolSaw:['Hacksaw','Materials',2,4,0,'Use one scrap to repair a damaged metal frame pack at a workbench.'],
 workHammer:['Work hammer','Materials',2,6,0,'Use to repair Red Pine perimeter faster. Not a combat weapon.'],
 tirePump:['Tire pump','Materials',1,3,0,'Optional vehicle maintenance tool for the stranded sedan.'],
 safetyCanister:['Workshop safety canister','Materials',2,0,0,'An emergency prop for fitting the optional workshop safety station.'],
 storageCrate:['Plastic storage crate','Materials',2,0,0,'A reusable freestanding crate. Place it as a persistent 12-load storage point.'],
 storageBox:['Cardboard storage box','Materials',1,0,0,'A portable carton. Place it as a persistent 6-load storage point.'],
 flashlight:['Field flashlight','Materials',1,0,0,'A finite charge light. It helps illuminate the field, but a lit survivor is more visible at night.'],
 lampBattery:['Spare lamp battery','Materials',1,0,0,'One finite replacement battery for a discharged field flashlight.'],
 gloves:['Garden gloves','Materials',1,6,0,'Durable gardening gloves. Each assisted harvest uses one wear unit and takes fewer minutes.'],
 wateringCan:['Watering can','Materials',2,0,0,'Reusable container for up to two captured irrigation portions. Not drinking water.'],
 produce:['Fresh garden greens','Food',1,0,720,'Carried produce spoils on the original crop deadline or after twelve hours, whichever comes first.'],
 fuel:['Sealed fuel can','Materials',2,0,0,'A sealed fictional fuel supply for the optional Red Pine workshop generator. One can powers one run.'],
 raw:['Untreated water','Water',1,0,0,'Do not drink. Bring this bottle to the installed rain filter at Red Pine.'],
 satchel:['Canvas pack','Back',0,40,9,'Soft canvas. Straps wear when sprinting overloaded.'],
 daypack:['Trail pack','Back',0,60,13,'Waxed canvas. Carries four more than the canvas pack.'],
 frame:['Frame pack','Back',1,80,18,'A steel frame for long supply runs.'],
 blade:['Kitchen knife','Weapon',1,9,.17,'Light and quick. Costs 7 stamina per swing.'],
 hammer:['Claw hammer','Weapon',2,18,.27,'Knocks a walker back. Costs 13 stamina.'],
 bar:['Crowbar','Weapon',2,24,.48,'Long reach. Pries a lock without scrap. Costs 15 stamina.'],
 axe:['Wood axe','Weapon',3,10,.55,'Drops a walker in one clean hit. Costs 24 stamina.'],
 club:['Chair leg','Weapon',1,5,.36,'Makeshift club. Costs 10 stamina.'],
 coat:['Oilskin coat','Torso',1,3,0,'Keeps out rain and absorbs one hit per intact layer.'],
 hat:['Wool cap','Head',1,0,0,'Reduces cold exposure in the simulated outdoor weather.'],
 rubberBoots:['Rubber work boots','Feet',1,2,0,'A finite waterproof footwear variant. Intact boots ease fatigue during rain and reduce the soft-ground movement penalty.'],
 boots:['Work boots','Feet',1,2,0,'Protects your legs while sneaking.'],
 pear:['Ripe pear','Food',1,0,480,'Restores 24 hunger and 24 thirst.'],
 apple:['Fresh apple','Food',1,0,480,'One finite fruit portion. Restores 20 hunger and 16 thirst; two small fruits make a resident meal.'],
 banana:['Fresh banana','Food',1,0,480,'One finite fruit portion. Restores 26 hunger and 8 thirst; two small fruits make a resident meal.'],
 berries:['Foraged berry portion','Food',1,0,240,'Fictional local fruit. Restores 16 hunger and 14 thirst. Two small portions make a shared meal.'],
 roll:['Bread roll','Food',1,0,960,'Restores 42 hunger.'],
 fishRaw:['Fresh fish','Food',1,0,240,'Cook before eating at Red Pine. Spoils after four hours.'],
 stew:['Hot pot meal','Food',1,0,480,'A cooked meal from the optional powered kitchen. Restores 42 hunger. Share it at breakfast or eat it fresh.'],
 fishCooked:['Cooked fish','Food',1,0,480,'One cooked meal. Restores 42 hunger. Can be shared at breakfast.'],
 wash:['Disinfectant','Care',1,3,0,'Clean a recent wound before fever starts.'],
 tabs:['Painkillers','Care',1,3,0,'Suppress wound penalties for 90 minutes.'],
 meds:['Antibiotics','Care',1,2,0,'Treat fever from a neglected wound.'],
}
const slots11=['Back','Main','Off hand','Head','Torso','Feet','Belt']
function makeKit(){
 const kit={items:{},slots:{Back:'satchel'},piles:{},serial:0,weight:0}
 // Resolve expiry against world time even if the player never opens a fridge.
 const source={pack:'satchel',t0:'roll',t1:'wash tabs meds',t2:'hammer',t3:'boots',t4:'pear',t5:'daypack',t6:'axe',t7:'coat',f00:'pear',f01:'blade',f02:'hat',f03:'tabs',f04:'club',f10:'roll',f11:'blade wash',f12:'daypack',f14:'bar'}
 for(const [place,types] of Object.entries(source))for(const type of types.split(' ')){
  const def=patterns[type],id=kit.items[type]?place+type:type
  kit.items[id]={type,place,left:def[3],until:def[1]==='Food'?g.free.minutes+def[4]:0}
 }
 // A second expedition is worth the walk. Find the metal frame in the orchard cache.
 kit.items.frame={type:'frame',place:'c1',left:80}
 // This optional finite find belongs to a fresh county run, never an
 // automatic weapon or a retroactive refill of older searched pantries.
 if(isCountySandbox()&&g.free.starterFinds===1)kit.items.dinerChairLeg={type:'club',place:'t0',left:patterns.club[3],until:0}
 return kit
}
// Add new finite finds once, even to a previously searched container.
function ensureCraftMaterials(){
 const k=g.free.kit
 if(k.craftV>=1)return
 k.craftV=1
 const places=['t0','f04','f12','f12','c5']
 places.forEach((place,i)=>{k.items['cloth-find-'+i]={type:'cloth',place,left:0}})
}
function worn(slot){
 const kit=g?.free?.kit
 return kit?.items[kit.slots[slot]]
}
const toolCost={blade:7,club:10,hammer:13,bar:15,axe:24}
function strikeCost(){return (toolCost[readyWeapon()?.type]||11)+(g.free&&heavy()?4:0)}
function readyWeapon(){
 const item=worn('Main')
 return item?.left?item:null
}
function kitCapacity(){
 const bag=worn('Back')
 return bag?.left?patterns[bag.type][4]:5
}
function recalcKit(){
 const kit=g.free.kit
 kit.weight=Object.values(kit.items).reduce((n,o)=>n+(o.place==='pack'?patterns[o.type][2]:0),0)
}
function unclip(id){
 const s=g.free.kit.slots
 for(const slot of slots11)if(s[slot]===id)delete s[slot]
}
function fitItem(id,slot){
 const {items,slots}=g.free.kit,o=items[id]
 if(!o||o.place!=='pack'||g.impact)return
 const group=patterns[o.type][1]
 if(!(group===slot||group==='Weapon'&&['Main','Off hand'].includes(slot)||['Care','Food'].includes(group)&&slot==='Belt'))return
 const previous=slots.Main,swap=slot==='Main'&&slots['Off hand']===id
 unclip(id)
 if(swap&&previous)slots['Off hand']=previous
 slots[slot]=id
 save()
}
function wearDown(o){
 if(!o?.left)return
 if(!--o.left)fieldLog(patterns[o.type][0]+' broke. Repair it in Inventory.')
}
function kitHit(){
 const item=g.quiet&&worn('Feet')?.left?worn('Feet'):worn('Torso')
 if(!item?.left)return false
 wearDown(item);g.grace=1.4;g.wound=.3;g.run=false;g.stam=Math.max(0,g.stam-16)
 fieldLog(patterns[item.type][0]+' took the hit.');save()
 return true
}
let vehicleTransit=false


// Integrate using fixed quarter-hour weather samples. Walking, long travel
// and sleep use the same boundaries; the result is independent of frame rate.


// Fictional comfort calculation, distinct from medical body temperature.
// Bounded fictional outdoor wind cooling uses the same deterministic
// weather-slot sample as exposure. Oilskin reduces the extra cooling.


// Bounded fictional exposure strain, not a medical hypothermia model.
 // Within each existing weather slot, find the precise clothing-wetness
 // crossing of the existing comfort threshold and apply rates in order.





function fever(){return g?.free?.kit?.risk!=null&&g.free.minutes>=g.free.kit.risk}
function kitStatus(){
 const k=g.free.kit
 return [kitWeather(),strainHint(),bloodHint(),coldStrainHint(),clothingWetness()>=20?'Clothing wetness '+Math.round(clothingWetness())+'%':'',fever()?'Fever · slow recovery':k.risk!=null?'Clean wound · '+Math.ceil(k.risk-g.free.minutes)+' min':'',k.ease>g.free.minutes?'Pain relief · '+Math.ceil(k.ease-g.free.minutes)+' min':''].filter(Boolean).join(' · ')
}
function kitTime(dt){
 const k=g.free.kit
 if(!k)return
 if(k.risk!=null&&k.risk>g.free.minutes-dt&&k.risk<=g.free.minutes)fieldLog('Fever set in. Look for antibiotics at the clinic.')
}
function kitTick(dt){
 const k=g.free.kit
 if(walking&&running()&&heavy()&&worn('Back')?.left){
  k.strain=(k.strain||0)+dt
  if(k.strain>=5){k.strain-=5;wearDown(worn('Back'))}
 }
}
const warmMealDuration=45,warmMealRelief=8
function warmFoodLeft(o,b=g.free){
 return isCountySandbox()&&o&&['stew','fishCooked'].includes(o.type)&&Number.isFinite(o.warmUntil)&&o.until>b.minutes?(o.warmUntil-b.minutes>1e-8?Math.min(warmMealDuration,o.warmUntil-b.minutes):0):0
}
function warmMealEffect(o,b=g.free){
 if(!warmFoodLeft(o,b))return
 const before=strainLevel(b.coldStrain);b.coldStrain=Math.max(0,before-warmMealRelief)
 if(before>b.coldStrain)fieldLog('A freshly cooked warm meal eased fictional cold strain by '+Math.round(before-b.coldStrain)+' points.')
}
function kitUse(id){
 const k=g.free.kit,o=k.items[id]
 if(!o||o.place!=='pack')return false
 const a=o.type
 if(o.until){
  if(o.type==='fishRaw')return false
  if(o.until<=g.free.minutes||!(g.hunger>=1||['pear','apple','banana','berries','produce'].includes(a)&&g.thirst>=1))return false
  if(a==='produce'){
   const crop=Object.hasOwn(seeds,o.crop)?o.crop:'lettuce';trackIntake(crop);g.hunger=Math.max(0,g.hunger-seeds[crop].meal);g.thirst=Math.max(0,g.thirst-12)
  }else{trackIntake(a);const fruit={pear:[24,24],apple:[20,16],banana:[26,8],berries:[16,14]}[a];g.hunger=Math.max(0,g.hunger-(fruit?fruit[0]:42));if(fruit)g.thirst=Math.max(0,g.thirst-fruit[1])}
 }else if(a==='wash'&&k.risk!=null&&!fever())delete k.risk
 else if(a==='meds'&&fever())delete k.risk
 else if(a==='tabs'&&g.hp<3&&!(k.ease>g.free.minutes))k.ease=g.free.minutes+90
 else return false
 if(o.until)warmMealEffect(o)
 if(o.until||!--o.left){unclip(id);delete k.items[id]}
 fieldLog('Used '+patterns[a][0].toLowerCase()+'.');recalcKit();save()
 return true
}
function kitHint(o){
 if(o.type==='flashlight')return Math.ceil(flashlightCharge(o))+'/'+flashlightCapacity+' min charge';if(o.type==='lampBattery')return 'One replacement charge'
 if(isCountySandbox()&&['storageCrate','storageBox'].includes(o.type)&&storageLabelText(o))return 'Marked: '+storageLabelText(o)
 const p=patterns[o.type]
 if(o.type==='raw')return 'Untreated'
 if(o.type==='cloth')return 'Workbench material'
 if(o.type==='fuel')return 'One generator run'
 if(o.type==='wateringCan')return (o.water||0)+'/2 irrigation portions'
 if(o.until){
  const t=Math.ceil(o.until-g.free.minutes)
  const freshness=t<=0?'Spoiled':t>=60?Math.floor(t/60)+'h '+t%60+'m left':t+'m left'
  const warmth=warmFoodLeft(o);return freshness+(warmth>1e-8?' · Warm '+Math.ceil(warmth-1e-8)+'m':'')
 }
 return p[3]?o.left?o.left+'/'+p[3]+(p[1]==='Care'?' uses':''):'Broken':''
}
function kitIds(place){
 const list=g.free.kit.items
 return Object.keys(list).filter(id=>list[id].place===place)
}
function kitLoad(place){return kitIds(place).reduce((n,id)=>n+patterns[g.free.kit.items[id].type][2],0)}
// Transient packed KDBush point index. Original pile positions, layer,
 // sight and nearest strict-boundary checks remain authoritative and saved.
let spatialPileOwner=null,spatialPileCache=null,spatialPileNearest=null,spatialPileDirty=true
function ensurePileIndex(piles){
 if(spatialPileOwner!==piles||spatialPileDirty){
  spatialPileOwner=piles;spatialPileCache=ABSENTPileSpatial.buildPileIndex(piles);spatialPileNearest=null;spatialPileDirty=false
 }
}
function pileIdsNear(x,z,range){
 const piles=g.free.kit.piles
 if(typeof ABSENTPileSpatial==='undefined')return Object.keys(piles)
 ensurePileIndex(piles)
 return ABSENTPileSpatial.nearbyPileIds(spatialPileCache,x,z,range)
}
function pileNear(){
 const piles=g.free.kit.piles
 let best,range=1.55
 // Dense county inventories can grow across days. The actual nearest-neighbor
 // queue tests visibility only until the nearest usable object is found,
 // while retaining native strict range and original tie order. Small saves
 // and the renderer retain the existing KDBush path.
 if(isCountySandbox()&&typeof ABSENTPileSpatial!=='undefined'&&typeof ABSENTNearestPile!=='undefined'){
  ensurePileIndex(piles)
  if(spatialPileCache.ids.length>=64){
   if(!spatialPileNearest)spatialPileNearest=ABSENTNearestPile.buildIndex(ABSENTLib.makeBlockIndex([]),piles)
   return ABSENTNearestPile.nearestVisible(spatialPileNearest,...g.p,range,id=>!!piles[id]&&!!piles[id].cellar===!!g.free.cellarSession&&sight(g.p,piles[id].p))
  }
 }
 for(const id of pileIdsNear(...g.p,range)){
  if(!!piles[id].cellar!==!!g.free.cellarSession)continue
  const p=piles[id].p
  if(Math.abs(p[0]-g.p[0])>=range||Math.abs(p[1]-g.p[1])>=range)continue
  const d=dist(g.p,p)
  if(d<range&&sight(g.p,p)){best=id;range=d}
 }
 return best
}
const bundleDrops=new Map()
function groundPile(){
 const k=g.free.kit,near=pileNear()
 if(near)return near
 const id='p'+ ++k.serial
 k.piles[id]={p:g.p.slice(),stock:{},...(g.free.cellarSession?{cellar:true}:{})}
 spatialPileDirty=true
 bundleDrops.set(id,{owner:g,start:g.t,samples:ABSENTLib.bundleDrop()})
 return id
}
function cleanPile(place){
 const k=g.free.kit
 if(k.piles[place]&&!k.piles[place].kind&&!packed(k.piles[place].stock)&&!kitIds(place).length){delete k.piles[place];bundleDrops.delete(place);spatialPileDirty=true}
}
function storageCap(kind){return kind==='storageCrate'?12:kind==='storageBox'?6:Infinity}
function storageLoad(id){
 const p=g.free.kit.piles[id]
 if(!p)return 0
 return Object.keys(goods).reduce((sum,key)=>sum+(p.stock[key]||0)*(key==='scrap'?2:1),kitLoad(id))
}
function canStore(id,weight){const p=g.free.kit.piles[id];return !p?.kind||storageLoad(id)+weight<=storageCap(p.kind)}
function storageLabelText(o){return typeof o?.label==='string'?safe(o.label).replace(/\s+/g,' ').trim().slice(0,28):''}
function storageLabelKind(o){return Object.hasOwn(storageTagColors,o?.labelKind)?o.labelKind:''}
function storageLabelAccess(id,p=g.free.kit.piles[id]){return !!(isCountySandbox()&&p?.kind&&g.free.kit.piles[id]===p&&pileNear()===id&&shelterQuiet())}
function applyStorageLabel(id,label,kind,p=g.free.kit.piles[id]){
 if(!storageLabelAccess(id,p))return false
 const value=storageLabelText({label})
 if(value)p.label=value;else delete p.label
 if(Object.hasOwn(storageTagColors,kind))p.labelKind=kind;else delete p.labelKind
 save();return true
}
function storageLabelMenu(id){
 const p=g.free.kit.piles[id],owner=g
 if(!storageLabelAccess(id,p))return groundView()
 const current=storageLabelKind(p),back=()=>groundView(),set=(kind)=>{if(g!==owner||!storageLabelAccess(id,p))return back();const value=$('storageLabel')?.value||'';if(applyStorageLabel(id,value,kind,p))storageLabelMenu(id);else back()}
 show('gear','<small>Personal storage · Location label</small><h2>Mark container</h2><p>Give this actual placed container a short name. The optional colored label helps distinguish it in the world and ledger; no contents or capacity change.</p><label>Container name<input id="storageLabel" maxlength="28" aria-label="Container name" value="'+storageLabelText(p)+'" placeholder="e.g. Medical supplies"></label>',[
  ['Save label',()=>{if(g===owner&&applyStorageLabel(id,$('storageLabel')?.value||'',current,p))back()}],
  ...Object.entries(storageTagColors).map(([kind,color])=>['<span class="storage-tag-dot" style="background:#'+color.toString(16).padStart(6,'0')+'"></span>'+kind[0].toUpperCase()+kind.slice(1)+(current===kind?' · Selected':''),()=>set(kind)]),
  ['Remove label',()=>{if(g===owner&&applyStorageLabel(id,'','',p))back()}],['Cancel',back]])
}
function putContainer(id){
 const k=g.free.kit,item=k.items[id],near=pileNear(),p=k.piles[near]
 if(!item||item.place!=='pack'||!['storageCrate','storageBox'].includes(item.type)||!shelterQuiet()||p?.kind||storageLoad(near)>storageCap(item.type))return groundView()
 const target=groundPile(),pile=k.piles[target];pile.kind=item.type;pile.containerId=id;if(isCountySandbox()){if(storageLabelText(item))pile.label=storageLabelText(item);if(storageLabelKind(item))pile.labelKind=storageLabelKind(item)}delete k.items[id];bundleDrops.delete(target);recalcKit();fieldLog('Placed a '+patterns[item.type][0].toLowerCase()+'.');save();groundView()
}
function takeContainer(id){
 const k=g.free.kit,p=k.piles[id]
 if(!p?.kind||pileNear()!==id||storageLoad(id)||!shelterQuiet()||!p.containerId||k.items[p.containerId])return groundView()
 k.items[p.containerId]={type:p.kind,place:'pack',left:0,...(isCountySandbox()&&storageLabelText(p)?{label:storageLabelText(p)}:{}),...(isCountySandbox()&&storageLabelKind(p)?{labelKind:storageLabelKind(p)}:{})};delete k.piles[id];spatialPileDirty=true;bundleDrops.delete(id);recalcKit();save();groundView()
}
function kitMove(id,place){
 const k=g.free.kit,item=k.items[id],old=item.place
 if(old!==place&&k.piles[place]&&!canStore(place,patterns[item.type][2]))return false
 if(old==='pack'&&g.impact&&k.slots.Main===id)return false
 if(place!=='pack'&&g.free.flashlightOn===id)delete g.free.flashlightOn;if(isCountySandbox()&&place===coldShelf)delete item.warmUntil;unclip(id);item.place=place;cleanPile(old);recalcKit();save()
 return true
}
const groundLayout={shell:'ground-shell',tabs:true,groups:[
 {title:'Pick up',kind:'ground-take',match:s=>/^(Pick up |Take batch |Take )/.test(s)},
 {title:'Drop',kind:'ground-drop',match:s=>/^(Drop |Store batch )/.test(s)},
 {title:'Storage',kind:'ground-storage',match:s=>/^(Place |Pack up |Mark container)/.test(s)},
 {dock:true,match:()=>true}
]}
function groundBatchInfo(id,key,put){
 const p=g.free.kit.piles[id],unit=key==='scrap'?2:1
 const count=Math.max(0,Math.floor(Number(put?g[key]:p?.stock?.[key])||0))
 const stored=p?storageLoad(id):0,cap=p?.kind?storageCap(p.kind):Infinity
 const max=put&&p?.kind?Math.min(count,Math.max(0,Math.floor((cap-stored)/unit))):count
 return {count,max,unit,stored,cap,pack:loadUnits(),target:Math.max(0,Math.floor(Number(put?p?.stock?.[key]:g[key])||0))}
}
function groundBatchQuote(id,key,put){
 if(!isCountySandbox()||!Object.hasOwn(goods,key))return groundView()
 const owner=g,b=g.free,k=b.kit,p=k.piles[id],origin=g.p.slice(),q=groundBatchInfo(id,key,put)
 const valid=()=>g===owner&&g.free===b&&b.kit===k&&pileNear()===id&&k.piles[id]===p&&dist(g.p,origin)<.01&&shelterQuiet()
 if(!valid()||q.max<2)return groundView()
 const label=put?'Store':'Take',amounts=[...new Set([2,3,5,q.max])].filter(n=>n>=2&&n<=q.max)
 const rows=amounts.map(n=>[label+' '+n+' · Pack load '+(q.pack+(put?-1:1)*n*q.unit)+' / '+kitCapacity()+(Number.isFinite(q.cap)?' · Storage '+(q.stored+(put?1:-1)*n*q.unit)+' / '+q.cap:''),()=>{
  if(!valid())return groundView()
  const live=groundBatchInfo(id,key,put)
  if(Object.keys(q).some(field=>q[field]!==live[field])||n>live.max)return groundView()
  const actualId=put?(id||groundPile()):id,stock=k.piles[actualId]?.stock
  if(!stock)return groundView()
  const from=put?g:stock,to=put?stock:g
  if(from[key]<n)return groundView()
  from[key]-=n;to[key]=(to[key]||0)+n
  if(!put)cleanPile(actualId)
  save();groundView()
 }])
 show('gear','<small>Ground transfer · '+safe(goods[key])+'</small><h2>'+label+' several?</h2><p>'+q.count+' available · '+q.max+' transferable · '+q.unit+' load each.<br>Moving several items uses only the real existing counters. Container capacity and pack weight are recalculated before any transfer.</p>',[['Back to ground',groundView],...rows,['Resume',play]])
}
function groundView(){
 const id=pileNear(),p=g.free.kit.piles[id],rows=[['Back to pack',fieldPack],['Resume',play]]
 if(isCountySandbox()&&mode!=='gear')panelTabs['ground-shell']=p?0:1
 if(p){
  for(const key of Object.keys(goods))if(p.stock[key]){
   rows.push(['Pick up '+goods[key].toLowerCase()+' · '+p.stock[key],()=>{
    transfer(p.stock,g,key,()=>{cleanPile(id);save();groundView()})
   }])
   if(isCountySandbox()&&p.stock[key]>1)rows.push(['Take batch · '+goods[key],shelterQuiet()?()=>groundBatchQuote(id,key,false):null])
  }
  rows.push(...findRows(id,groundView))
 }
 for(const key of Object.keys(goods))if(g[key]){
  rows.push(['Drop '+goods[key].toLowerCase()+' · '+g[key],canStore(id,key==='scrap'?2:1)?()=>{
   const target=groundPile();if(!canStore(target,key==='scrap'?2:1))return groundView();transfer(g,g.free.kit.piles[target].stock,key,groundView)
  }:null])
  if(isCountySandbox()&&groundBatchInfo(id,key,true).max>1)rows.push(['Store batch · '+goods[key],shelterQuiet()?()=>groundBatchQuote(id,key,true):null])
 }
 rows.push(['Drop equipment',()=>gearMenu()])
 for(const kid of kitIds('pack'))if(['storageCrate','storageBox'].includes(g.free.kit.items[kid].type)){
  const o=g.free.kit.items[kid];rows.push(['Place '+patterns[o.type][0].toLowerCase(),!p?.kind&&shelterQuiet()&&storageLoad(id)<=storageCap(o.type)?()=>putContainer(kid):null])
 }
 if(p?.kind&&isCountySandbox())rows.push(['Mark container',storageLabelAccess(id,p)?()=>storageLabelMenu(id):null])
 if(p?.kind)rows.push(['Pack up empty '+patterns[p.kind][0].toLowerCase(),storageLoad(id)===0&&shelterQuiet()?()=>takeContainer(id):null])
 show('gear','<small>'+loadText()+'</small><h2>'+(p?.kind?(isCountySandbox()&&storageLabelText(p)?storageLabelText(p)+' · ':'')+patterns[p.kind][0]:'On the ground')+'</h2><p>'+(p?.kind?'Stored '+storageLoad(id)+'/'+storageCap(p.kind)+' load. Empty containers remain placed.':p?isCountySandbox()?'Within reach · '+lootSnapshot(p.stock).total+' loose supplies.':'Within reach. Pick up one item at a time.':'Leave a bundle at your feet. Come back to the same spot to collect it.')+'</p>',rows,'',isCountySandbox()?groundLayout:null)
}
function findRows(place,back){
 const k=g.free.kit
 return kitIds(place).map(id=>{
  const o=k.items[id],p=patterns[o.type]
  return ['Take '+p[0].toLowerCase()+'<small>'+p[2]+' load · '+kitHint(o)+'</small>'+itemIcon(o.type),()=>{
   if(o.place===place)kitMove(id,'pack')
   back()
  }]
 })
}
function groundModels(){
 const k=g.free?.kit
 if(!k)return
 for(const id of pileIdsNear(...g.p,20)){
  if(!!k.piles[id].cellar!==!!g.free.cellarSession)continue
  const [x,z]=k.piles[id].p
  if(Math.abs(x-g.p[0])>20||Math.abs(z-g.p[1])>20||!visible(x,z,1))continue
  const drop=bundleDrops.get(id),frame=drop?Math.floor((g.t-drop.start)*60):Infinity
  let height=0
  if(drop&&drop.owner===g&&frame>=0&&frame<drop.samples.length)height=drop.samples[frame]
  else if(drop)bundleDrops.delete(id)
  if(k.piles[id].kind){storageProp(k.piles[id].kind,x,z,.13,.62,isCountySandbox()?storageLabelKind(k.piles[id]):null);continue}
  if(kitIds(id).some(kid=>k.items[kid].type==='fuel')){mechanicProp('metal_jerrycan',x,z,.205+height,.37,0);continue}
  if(kitIds(id).some(kid=>k.items[kid].type==='wateringCan')){gardenProp('watering_can_metal_01',x,z,.205+height,.47,0);continue}
  if(kitIds(id).some(kid=>k.items[kid].type==='rubberBoots')){comfortProp('rubber_boots',x,z,.205+height,.34,0);continue}
  box(x,z,.205+height,.46,.33,.2,0x955931)
  for(let side of [-1,1])box(x+side*.137,z,.206+height,.046,.35,.216,0xc49b62)
  box(x,z,.405+height,.19,.055,.055,0x453d34)
 }
}
const kitIcons={
 Back:'M8 7V4h8v3M5 18H3v-7h2m14 7h2v-7h-2M5 21V9l3-3h8l3 3v12ZM8 13h8v6H8ZM7 9h10',
 blade:'M4 20l6-6m-3-1 4 4m-2-6L20 3q1 8-8 11z',
 bar:'M5 21l-1-3 1-2L17 4q4-2 4 3l-2 2',
 axe:'M4 21 18 3M12 6l7 6 3-6-5-3zM4 18l2 2',
 hammer:'M4 20 16 7m-6-1 4-4 8 8-4 4-3-5Z',
 club:'M4 19 15 4l4-1-1 5L6 21z',
 Torso:'M8 3l4 4 4-4 6 5-3 4-2-1v10H7V11l-2 1-3-5zM12 7v14',
 Head:'M4 15q0-11 8-11t8 11M3 15h18v5H3ZM9 8v5m6-5v5',
 Feet:'M5 4h8v8l7 4v4H4v-4l1-4zM9 7h4m-4 3h4M5 17h14',
 Care:'M3 7h18v14H3ZM8 7V4h8v3M12 10v8m-4-4h8',
 Water:'M9 3h6v4l3 4v9H6v-9l3-4ZM9 7h6m-9 8h12',
 Materials:'M5 4h14v16H5ZM8 4v16m4-16v16m4-16v16',
 flashlight:'M7 3h10l-3 6v12h-4V9zM8 7h8M10 15h4',
 lampBattery:'M9 3h6v3h2v15H7V6h2zM10 11h4m-2-2v4',
 pear:'M12 6q0-4 5-4M8 11q0-8 8-4l1 4q9 10-5 10T8 11Z',
 berries:'M12 7q-1-4 5-5M12 7Q5 2 4 9q0 5 5 5q-4 4 1 7q5 1 6-4q6 0 5-5q-1-5-5-4q-1-4-4-1Z',
 roll:'M3 13Q13-4 21 9q3 9-13 11Q0 20 3 13M7 9l4 4m1-8 4 4',
 Food:'M5 12Q10 4 17 12Q10 20 5 12L2 6v12zM14 11h.5'
}
function itemIcon(type){
 const key=kitIcons[type]?type:patterns[type][1],line=kitIcons[key],markup=ABSENTUI.icons[key]||'<path d="'+line+'"/>'
 return '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">'+markup+'</svg>'
}
function loadText(){return 'Load '+loadUnits()+' / '+kitCapacity()+(heavy()?' · Heavy':'')}
function kitLabel(slot){
 const o=worn(slot)
 return o?patterns[o.type][0]+(o.left===0&&patterns[o.type][3]?' · Broken':''):'—'
}
function kitSummary(){
 return '<div class="kitSlots">'+slots11.map(slot=>'<div><small>'+slot+'</small>'+kitLabel(slot)+'</div>').join('')+'</div>'
}
let gearQuery=''
function orderedPack(){
 const k=g.free.kit,ids=kitIds('pack'),kept=(Array.isArray(k.order)?k.order:[]).filter((id,i,a)=>ids.includes(id)&&a.indexOf(id)===i)
 return [...kept,...ids.filter(id=>!kept.includes(id))]
}
function savePackOrder(ids){
 const k=g.free.kit,actual=kitIds('pack'),valid=ids.filter((id,i)=>actual.includes(id)&&ids.indexOf(id)===i)
 if(valid.length!==actual.length)return false
 k.order=valid;save();return true
}
let sorterLoad=null
function loadSorter(){
 if(typeof Sortable!=='undefined')return Promise.resolve(Sortable)
 if(typeof document.createElement!=='function')return Promise.resolve(null)
 if(!sorterLoad)sorterLoad=new Promise(resolve=>{
  const script=document.createElement('script');script.src='vendor/sortable-1.15.7.min.js'
  script.onload=()=>resolve(typeof Sortable==='undefined'?null:Sortable)
  script.onerror=()=>{script.remove();sorterLoad=null;resolve(null)}
  document.head.appendChild(script)
 })
 return sorterLoad
}
function organizePack(){
 const owner=g,ids=orderedPack(),k=g.free.kit
 const list='<div id="packSort" class="packSort">'+ids.map((id,index)=>{
  const o=k.items[id],name=patterns[o.type][0]
  return '<div class="packSortRow" data-id="'+safe(id)+'"><button type="button" class="sortGrip" aria-label="Drag to reorder '+safe(name)+'">☰</button><span>'+safe(name)+'</span><button type="button" data-move="-1" aria-label="Move '+safe(name)+' up" '+(index===0?'disabled':'')+'>↑</button><button type="button" data-move="1" aria-label="Move '+safe(name)+' down" '+(index===ids.length-1?'disabled':'')+'>↓</button></div>'
 }).join('')+'</div>'
 show('gear','<small>Equipment order</small><h2>Organise pack</h2><p>Drag the handle or use the arrows. This changes display order only; equipment, weight and supplies stay where they are.</p>',[['Back to inventory',()=>gearMenu()]],list)
 const listEl=$('packSort')
 if(!listEl?.querySelectorAll)return
 const readOrder=()=>[...listEl.querySelectorAll('.packSortRow')].map(row=>row.dataset.id)
 const move=(id,dir)=>{if(g!==owner||g.free.kit!==k)return;const a=readOrder(),i=a.indexOf(id),j=i+dir;if(i<0||j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];savePackOrder(a);organizePack()}
 for(const button of listEl.querySelectorAll('[data-move]'))button.onclick=()=>move(button.closest('.packSortRow').dataset.id,+button.dataset.move)
 loadSorter().then(S=>{
  if(!S||g!==owner||g.free.kit!==k||$('packSort')!==listEl||!listEl.isConnected)return
  packSorter=S.create(listEl,{handle:'.sortGrip',draggable:'.packSortRow',animation:130,forceFallback:true,fallbackTolerance:3,delayOnTouchOnly:true,delay:60,touchStartThreshold:4,onEnd:()=>{if(g===owner&&g.free.kit===k){savePackOrder(readOrder());setTimeout(()=>{if(g===owner&&listEl.isConnected)organizePack()},0)}}})
 })
}
const stackGroups={food:'Food',water:'Water',kits:'Care',parts:'Materials',scrap:'Materials'}
const itemArt={food:'russian_food_cans_01',water:'metal_jerrycan_green',scrap:'can_rusted',storageCrate:'plastic_crate_02',cloth:'cloth',hammer:'hammer',toolPliers:'toolPliers',toolSaw:'toolSaw',workHammer:'workHammer',tirePump:'tirePump',safetyCanister:'safetyCanister',storageBox:'storageBox',gloves:'gloves',wateringCan:'wateringCan',produce:'produce',fuel:'fuel',kits:'kits',raw:'raw',rubberBoots:'rubberBoots',stew:'stew',pear:'pear',apple:'apple',banana:'banana',roll:'roll'}
function itemThumbnail(key){return itemArt[key]?'<img class="item-thumb" alt="" src="vendor/item-art/'+itemArt[key]+'.png">':''}
function stackMenu(key,group){
 if(!Object.hasOwn(goods,key))return gearMenu(group)
 const label=goods[key],unit=key==='scrap'?2:1,rows=[...(group==='Pack'?[]:[['Back to inventory',()=>gearMenu(group)]]),['Back to pack',fieldPack],['Resume',play]]
 if(key==='food'||key==='water'){
  const food=key==='food',need=food?'hunger':'thirst'
  rows.push([food?'Eat one meal':'Drink one bottle',g[key]>0&&g[need]>=1?()=>{
   if(g[key]>0&&g[need]>=1){g[key]--;trackIntake(food?'tin':'water');g[need]=Math.max(0,g[need]-65);save()}stackMenu(key,group)
  }:null])
 }
 if(key==='kits')rows.push(['First aid',firstAid])
 const loc=pileNear()
 rows.push(['Drop one',g[key]>0&&canStore(loc,unit)?()=>{
  if(!g[key]||!canStore(pileNear(),unit))return stackMenu(key,group)
  const id=groundPile();if(!canStore(id,unit))return stackMenu(key,group)
  transfer(g,g.free.kit.piles[id].stock,key,()=>stackMenu(key,group))
 }:null],['Ground · Pick up / drop',groundView])
 show('gear','<small>Carried resource · '+stackGroups[key]+'</small><h2>'+label+'</h2><div class="resource-stack">'+itemThumbnail(key)+'<strong>'+g[key]+'</strong><span>Carried · '+(g[key]*unit)+' load</span></div><p>Each unit is the same saved resource used by the existing survival actions. Drop or use individual units.</p>',rows)
}
let gearScrollOwner=null,gearLastGroup='All';const gearScrollPositions=new Map()
function gearSession(){if(g!==gearScrollOwner){gearScrollOwner=g;gearLastGroup='All';gearScrollPositions.clear()}}
function saveGearScroll(group){if(ui.firstElementChild)gearScrollPositions.set(group,ui.firstElementChild.scrollTop||0)}
function openGear(){gearSession();gearMenu(gearLastGroup)}
function gearMenu(group='All'){
 if(group==='Pack')return fieldPack()
 if(group==='Review')return packReviewMenu()
 if(group==='Directory')return itemDirectory()
 gearSession();gearLastGroup=group
 const owner=g,k=g.free.kit,all=orderedPack(),pinned=Object.values(k.slots)
 const groups=['All','Worn','Tools','Clothes','Care','Food','Water','Materials']
 const matches=(o,g)=>g==='Tools'?['Weapon','Back'].includes(o):g==='Clothes'?['Torso','Head','Feet'].includes(o):g===o
 const searching=group==='Search',stocks=Object.keys(stackGroups).filter(key=>g[key]>0).map(key=>'stack:'+key)
 const stockMatch=id=>group==='All'||stackGroups[id.slice(6)]===group
 const items=()=>searching?ABSENTLib.searchItems([...all.map(id=>{const p=patterns[k.items[id].type];return {id,name:p[0],kind:p[1],detail:p[5]}}),...stocks.map(id=>{const key=id.slice(6);return {id,name:goods[key],kind:stackGroups[key],detail:'Carried resource'}})],gearQuery):group==='Worn'?pinned:group==='All'?[...stocks,...all]:[...stocks.filter(stockMatch),...all.filter(id=>matches(patterns[k.items[id].type][1],group))]
 const itemRows=list=>list.map(id=>{
  if(id.startsWith('stack:')){const key=id.slice(6),icon=itemThumbnail(key)||(ABSENTUI.filled[key]?'<svg viewBox="0 0 512 512" aria-hidden="true" fill="currentColor">'+ABSENTUI.filled[key]+'</svg>':'');return [goods[key]+'<small>'+g[key]+' carried · '+g[key]*(key==='scrap'?2:1)+' load</small>'+icon,()=>{saveGearScroll(group);stackMenu(key,group)}]}
  const o=k.items[id],slot=slots11.find(a=>k.slots[a]===id)
  return [patterns[o.type][0]+'<small>'+(slot||'In pack')+' · '+kitHint(o)+'</small>'+(itemThumbnail(o.type)||itemIcon(o.type)),()=>{saveGearScroll(group);itemMenu(id,group)}]
 })
 const hint=list=>list.length?(searching?list.length+' equipment or resource result'+(list.length===1?'':'s')+'. Tap to use, equip or drop.':'Tap an item to use, equip or drop it.'):searching?'No matching equipment.':'No items in this category yet.'
 const rows=[['Back to pack',()=>{saveGearScroll(group);fieldPack()}],['Resume',()=>{saveGearScroll(group);play()}],['Organise pack',()=>{saveGearScroll(group);organizePack()}],['Search equipment',()=>{saveGearScroll(group);if(searching)gearQuery=$('gearSearch').value.trim().slice(0,80);else gearQuery='';gearMenu('Search')}],['Quick item directory',()=>{saveGearScroll(group);dirQuery='';itemDirectory()}]]
 for(const name of groups)rows.push([name+' · '+(name==='Worn'?pinned.length:name==='All'?all.length+stocks.length:all.filter(id=>matches(patterns[k.items[id].type][1],name)).length+stocks.filter(id=>stackGroups[id.slice(6)]===name).length),name===group?null:()=>{saveGearScroll(group);gearMenu(name)}])
 const list=items(),result=itemRows(list)
 show('gear','<small>'+loadText()+'</small><h2>'+group+'</h2>'+(searching?'<label>Find equipment<input id="gearSearch" type="search" maxlength="80" value="'+safe(gearQuery)+'" placeholder="Name, type or use"></label>':group==='Worn'?kitSummary():'')+'<p id="gearResultHint" aria-live="polite">'+hint(list)+'</p>',[...rows,...result],'',gearLayout(groups.length,searching))
 if(ui.firstElementChild)ui.firstElementChild.scrollTop=gearScrollPositions.get(group)||0
 if(searching){
  const input=$('gearSearch')
  const refresh=()=>{if(g!==owner||mode!=='gear'||$('gearSearch')!==input||!ui.querySelector)return;const holder=ui.querySelector('.gear-items .choice-grid');if(!holder)return;gearQuery=input.value.trim().slice(0,80);const matches=items(),next=itemRows(matches);actions=[...rows,...next].map(b=>b[1]);holder.innerHTML=next.map((b,i)=>choiceButton(b,rows.length+i)).join('');$('gearResultHint').textContent=hint(matches)}
  input.oninput=refresh
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();refresh()}}
 }
}
function itemMenu(id,group){
 const k=g.free.kit,o=k.items[id]
 if(!o||o.place!=='pack')return gearMenu(group)
 const p=patterns[o.type],slot=slots11.find(a=>k.slots[a]===id)
 const rows=[[group==='Pack'?'Back to pack':'Back',()=>gearMenu(group)],['Resume',play]]
 if(isCountySandbox()&&o.type==='fishRaw'&&!expired(o))rows.push(['Prepare this fish',()=>fishPackDetail(id,o,()=>itemMenu(id,group))])
 if(isCountySandbox()&&o.type==='flashlight'){rows.push([g.free.flashlightOn===id?'Switch lamp off':'Switch lamp on',flashlightCharge(o)>0||g.free.flashlightOn===id?()=>{toggleFlashlight(id);itemMenu(id,group)}:null],['Fit spare lamp battery · 5 min',flashlightCharge(o)===0&&lampBatteryIds().length?()=>{replaceFlashBattery(id);itemMenu(id,group)}:null])}
 const fit=(title,a)=>rows.push([title,o.left||!p[3]?()=>{fitItem(id,a);gearMenu(group)}:null])
 if(slot)rows.push(['Unequip',!g.impact?()=>{unclip(id);save();itemMenu(id,group)}:null])
 if(p[1]==='Weapon'){
  if(slot!=='Main')fit(slot==='Off hand'?'Swap to main':'Equip main','Main')
  if(!slot)fit('Keep in off hand','Off hand')
 }else if(['Care','Food'].includes(p[1])){
  const use=useReason(o)
  rows.push([use||'Use now',use?null:()=>{kitUse(id);gearMenu(group)}])
  if(!slot&&!expired(o))fit('Clip to belt','Belt')
  if(expired(o))rows.push(['Discard spoiled food',()=>{unclip(id);delete k.items[id];recalcKit();save();gearMenu(group)}])
 }else if(!['Water','Materials'].includes(p[1])&&!slot)fit('Wear',''+p[1])
 if(o.left<p[3]&&p[1]!=='Care')rows.push(['Repair · 1 scrap',g.scrap&&!g.impact?()=>{
  if(g.scrap>0&&o.left<p[3]){g.scrap--;o.left=Math.min(p[3],o.left+Math.ceil(p[3]/2));fieldLog('Repaired '+p[0].toLowerCase()+'.');save()}
  itemMenu(id,group)
 }:null])
 rows.push(['Drop here',!g.impact?()=>{kitMove(id,groundPile());groundView()}:null])
 show('gear','<small>'+p[1]+' · '+p[2]+' load</small><h2>'+(itemThumbnail(o.type)||itemIcon(o.type))+' '+p[0]+'</h2><p>'+kitHint(o)+(slot?' · '+slot:'')+'</p><p>'+p[5]+'</p>'+(p[1]==='Back'?'<p>Capacity '+p[4]+'. Without a working pack you can comfortably carry five.</p>':''),rows)
}
function expired(o){return o.until&&o.until<=g.free.minutes}
function useReason(o){
 const k=g.free.kit
 if(o.until)return expired(o)?'Spoiled':o.type==='fishRaw'?(isCountySandbox()?'Cooking required':'Cook at Red Pine first'):g.hunger>=1||['pear','apple','banana','berries','produce'].includes(o.type)&&g.thirst>=1?'':'Already full'
 if(o.type==='tabs')return g.hp===3?'No injuries':k.ease>g.free.minutes?'Already active':''
 if(o.type==='meds')return fever()?'':'No fever'
 return k.risk==null?'No exposed wound':fever()?'Fever has set in':''
}
function quickRows(){
 const k=g.free.kit,rows=[],spare=worn('Off hand'),belt=worn('Belt')
 if(spare)rows.push(['Swap · '+kitLabel('Off hand'),spare.left&&!g.impact?()=>{fitItem(k.slots['Off hand'],'Main');play()}:null])
 if(belt)rows.push(['Belt · '+kitLabel('Belt'),useReason(belt)?null:()=>{kitUse(k.slots.Belt);play()}])
 return rows
}
function kitCare(){
 const k=g.free.kit
 return kitIds('pack').filter(id=>patterns[k.items[id].type][1]==='Care').map(id=>['Use '+patterns[k.items[id].type][0].toLowerCase(),useReason(k.items[id])?null:()=>{kitUse(id);firstAid()}])
}
function rigTool(bones,x,z,angle,floor){
 const item=readyWeapon()
 if(!item)return
 const a=item.type,hand=atBone(bones[12],0,0,-.32)
 const hit=ease(Math.min((.34-g.swing)/.095,g.swing/.245))
 const len={bar:.76,blade:.34,axe:.78,hammer:.46,club:.59}[a]
 const pt=(t,side=0)=>{
  const u=hand[0]+side+.145*t*(1-hit),d=hand[1]-t*(.48+.51*hit)
  return [x+u*Math.cos(angle)+d*Math.sin(angle),z-u*Math.sin(angle)+d*Math.cos(angle),floor+hand[2]+t*(.87-.93*hit)]
 }
 const steel=0x92958e
 beam(pt(-.105),pt(len),a==='club'?.05:.029,a==='bar'?0x993c27:0x825638)
 if(a==='blade')beam(pt(.075),pt(len),.046,steel)
 if(a==='bar')beam(pt(len),pt(len-.09,.13),.034,steel)
 if(a==='axe'||a==='hammer'){
  beam(pt(len,-.09),pt(len,.20),.069,steel)
  if(a==='axe')beam(pt(len-.165,.205),pt(len+.09,.205),.058,0x555955)
 }
}

function wounds(){
 const list=g.free.injuries??=[]
 list.length=Math.min(list.length,3-g.hp)
 while(list.length<3-g.hp)list.push('old')
 if(isCountySandbox()&&Array.isArray(g.free.bleedOpen))g.free.bleedOpen=list.map((_,i)=>g.free.bleedOpen[i]===true)
 if(isCountySandbox()&&Array.isArray(g.free.bleedWrapUntil))g.free.bleedWrapUntil=list.map((_,i)=>Number.isFinite(g.free.bleedWrapUntil[i])&&g.free.bleedOpen?.[i]===true?g.free.bleedWrapUntil[i]:0)
 return list
}
function recordWound(attacker){
 // Crouching exposes the legs. A hit from behind catches the ribs.
 const rear=attacker&&(attacker.p[0]-g.p[0])*Math.sin(facing)+(attacker.p[1]-g.p[1])*Math.cos(facing)>0
 const part=g.quiet?'leg':rear?'ribs':'arm'
 const injured=wounds()
 injured[injured.length-1]=part
 if(attacker&&isCountySandbox()){const open=injured.map((_,i)=>g.free.bleedOpen?.[i]===true);open[injured.length-1]=true;g.free.bleedOpen=open;if(Array.isArray(g.free.bleedWrapUntil))g.free.bleedWrapUntil[injured.length-1]=0}
 if(attacker)g.free.kit.risk??=g.free.minutes+240
 fieldLog(woundTypes[part][0]+' injured.')
}
function dress(index){
 const list=wounds()
 if(g.kits<1||!list[index]||g.hp>=3)return
 const [part]=list.splice(index,1)
 if(isCountySandbox()&&Array.isArray(g.free.bleedOpen))g.free.bleedOpen.splice(index,1)
 if(isCountySandbox()&&Array.isArray(g.free.bleedWrapUntil))g.free.bleedWrapUntil.splice(index,1)
 g.kits--;g.hp++
 if(g.hp===3&&!fever())delete g.free.kit.risk
 fieldLog('Used a dressing on '+woundTypes[part][0].toLowerCase()+'.')
 save();firstAid()
}
function fieldWrapReady(index,b=g.free){
 return isCountySandbox()&&g.free===b&&index>=0&&index<3-g.hp&&b.bleedOpen?.[index]===true&&!wrapLeft(b,index)&&clothIds().length>0&&shelterQuiet()
}
function fieldWrap(index,b,part){
 const id=clothIds()[0]
 if(!fieldWrapReady(index,b)||!id||wounds()[index]!==part)return firstAid()
 delete b.kit.items[id];recalcKit();advanceField(5)
 ;(b.bleedWrapUntil??=Array.from({length:3-g.hp},()=>0))[index]=b.minutes+fieldWrapDuration
 fieldLog('Temporary cloth wrap on '+woundTypes[part][0].toLowerCase()+'; the actual wound remains.');save();firstAid()
}
const fieldRenewWindow=25
function fieldRewrapReady(index,b=g.free){
 const left=wrapLeft(b,index)
 return isCountySandbox()&&g.free===b&&index>=0&&index<3-g.hp&&b.bleedOpen?.[index]===true&&left>0&&left<=fieldRenewWindow&&clothIds().length>0&&shelterQuiet()
}
function fieldRewrapQuote(index,b,part){
 if(!fieldRewrapReady(index,b)||wounds()[index]!==part)return firstAid()
 const owner=g,clock=b.minutes,until=b.bleedWrapUntil[index],id=clothIds()[0],cloth=b.kit.items[id]
 const ready=()=>g===owner&&g.free===b&&b.minutes===clock&&b.bleedWrapUntil?.[index]===until&&wounds()[index]===part&&b.kit.items[id]===cloth&&clothIds().includes(id)&&fieldRewrapReady(index,b)
 show('care','<small>Condition · '+woundTypes[part][0]+'</small><h2>Renew temporary wrap</h2><p>Current wrap · '+Math.ceil(wrapLeft(b,index))+' min left<br>Projected fictional blood-loss strain during work · '+Math.round(bloodForecast(b,5,1,false))+'%</p><p>Use one actual cloth and five game minutes. The old wrap can expire during the work. Renewed control is temporary and does not heal the wound or clear infection risk. Fictional game mechanic, not medical advice.</p>',[['Back to first aid',firstAid],['Renew wrap · 1 cloth · 5 min',()=>{
  if(!ready())return firstAid()
  delete b.kit.items[id];recalcKit();advanceField(5);b.bleedWrapUntil[index]=b.minutes+fieldWrapDuration
  fieldLog('Renewed temporary cloth wrap on '+woundTypes[part][0].toLowerCase()+'.');save();firstAid()
 }]])
}
function fieldPriorityWound(b=g.free){
 if(!isCountySandbox())return null
 const list=wounds(),rows=list.map((part,index)=>({part,index,open:b.bleedOpen?.[index]===true,left:wrapLeft(b,index)}))
 return rows.filter(r=>r.open).sort((a,c)=>a.left-c.left||a.index-c.index)[0]||rows[0]||null
}
function fieldTriageForecast(resting=false){
 if(!isCountySandbox())return firstAid()
 const b=g.free,rows=[15,30,60].map(minutes=>{
  const at=b.minutes+minutes,active=openBleeding(b,at),loss=Math.round(bloodForecast(b,minutes,1,resting))
  return '<div><small>'+minutes+' min</small><strong>'+loss+'% strain</strong><small>'+active+' active wounds</small></div>'
 })
 const wraps=wounds().map((part,index)=>({part,left:wrapLeft(b,index)})).filter(q=>q.left>0).sort((a,c)=>a.left-c.left)
 show('care','<small>Condition · Game-clock projection</small><h2>Bleeding forecast</h2><p>Current blood-loss strain '+Math.round(strainLevel(b.bloodLoss))+'% · '+(resting?'Resting':'Ordinary activity')+'</p><div class="base-summary">'+rows.join('')+'</div><p>'+(wraps.length?'Next wrap expires · '+woundTypes[wraps[0].part][0]+' in '+Math.ceil(wraps[0].left)+' min':'No temporary wraps fitted')+'</p><p>Forecast assumes current wounds and no new treatment or injury. Spends no time and changes no supplies. These are fictional game statistics, not medical guidance.</p>',[['Back to first aid',firstAid],[resting?'Forecast ordinary activity':'Forecast resting',()=>fieldTriageForecast(!resting)],['Resume',play]])
}
function firstAid(){
 const list=wounds(),b=g.free
 const ink=part=>list.includes(part)?'#ed906a':'#749b91'
 const body='<svg viewBox="0 0 104 204" role="img" aria-label="Injuries highlighted on body">'+
 '<circle cx="52" cy="20" r="15" fill="#749b91"/>'+
 '<path fill="'+ink('ribs')+'" d="M30 42L46 36H58L74 42L68 88L72 108H32L36 88Z"/>'+
 '<path fill="'+ink('arm')+'" d="M27 44L16 50L5 113L16 116L28 78ZM77 44L88 50L99 113L88 116L76 78Z"/>'+
 '<path fill="'+ink('leg')+'" d="M33 112H50L46 195H27L32 184ZM54 112H71L72 184L77 195H58Z"/></svg>'
 const priority=fieldPriorityWound(b),notes=list.map((k,i)=>'<p><strong>'+woundTypes[k][0]+'</strong><br>'+woundTypes[k][1]+(isCountySandbox()&&g.free.bleedOpen?.[i]===true?(wrapLeft(g.free,i)?'<br>Temporary wrap · '+Math.ceil(wrapLeft(g.free,i))+' min left · wound still present':'<br>Actively bleeding · use a dressing or temporary wrap'):'')+'</p>').join('')
 show('care','<small>First aid · '+g.kits+' dressings</small><h2>Condition</h2>'+(kitStatus()?'<p>'+kitStatus()+'</p>':'')+'<div class="injuries">'+body+'<div>'+(notes||'<p>No open wounds.</p>')+
 (list.length&&!g.kits?'<p>Check the clinic or a supply crate.</p>':'')+(isCountySandbox()&&g.free.bleedOpen?.some(Boolean)?'<p>Temporary wrap: one actual cloth, five minutes, controls bleeding for ninety game minutes without healing or removing infection risk. Fictional game abstraction, not first-aid advice.</p>':'')+'</div></div>',[
 ['Back to pack',pack],['Resume',play],...(isCountySandbox()&&list.length?[['Bleeding forecast',()=>fieldTriageForecast(false)],...(priority?[['Dress priority wound · '+woundTypes[priority.part][0],g.kits?()=>{const fresh=fieldPriorityWound(b);if(g.free!==b||!fresh||fresh.index!==priority.index||fresh.part!==priority.part||g.kits<1)return firstAid();dress(fresh.index)}:null]]:[])]:[]),...list.map((k,i)=>['Dress '+woundTypes[k][0].toLowerCase(),g.kits?()=>dress(i):null]),...(isCountySandbox()?list.flatMap((k,i)=>g.free.bleedOpen?.[i]===true?(!wrapLeft(g.free,i)?[['Temporary wrap · '+woundTypes[k][0]+' · 1 cloth · 5 min',fieldWrapReady(i)?()=>fieldWrap(i,b,k):null]]:wrapLeft(g.free,i)<=fieldRenewWindow?[['Renew wrap · '+woundTypes[k][0]+' · 1 cloth · 5 min',fieldRewrapReady(i,b)?()=>fieldRewrapQuote(i,b,k):null]]:[]):[]):[]),...kitCare()])
}
function loadUnits(){return g.food+g.water+g.kits+g.parts+2*g.scrap+(g.free?.kit?.weight||0)}
function meter(name,level,label,low){
 return '<span class="'+(low?'low':'')+'">'+name+'<b>'+label+'</b><i><em style="width:'+Math.round(level)+'%"></em></i></span>'
}
function fieldSummary(pockets=true){
 const meters=meter('Health',g.hp*100/3,g.hp+'/3',g.hp<3)+meter('Hunger',g.hunger,Math.floor(g.hunger)+'%',g.hunger>70)+meter('Thirst',g.thirst,Math.floor(g.thirst)+'%',g.thirst>70)+meter('Fatigue',g.free.fatigue||0,Math.floor(g.free.fatigue||0)+'%',g.free.fatigue>=70)+meter('Wetness',clothingWetness(),Math.round(clothingWetness())+'%',clothingWetness()>=60)
 const items=Object.entries(goods).map(([k,name])=>'<div><b>'+(ABSENTUI.filled[k]?'<svg viewBox="0 0 512 512" aria-hidden="true" fill="currentColor">'+ABSENTUI.filled[k]+'</svg>':'')+g[k]+'</b>'+name+'</div>').join('')
 return '<div class="statuses">'+meters+'</div><small>Load '+loadUnits()+' / '+kitCapacity()+(heavy()?' · Heavy':'')+'</small>'+(pockets?'<div class="pockets">'+items+'</div>':'')
}
function heavy(){return loadUnits()>kitCapacity()}
function inventory(bag){
 return Object.entries(goods).filter(([k])=>bag[k]).map(([k,n])=>n+' × '+bag[k]).join(' · ')||'Empty'
}
function fieldLog(line){
 g.events.push('Day '+dayNumber()+' · '+time()+' — '+line)
 if(g.events.length>100)g.events.shift()
}


// A search is transient like stick input. Saving, pausing or getting hit
// must never transfer a search to another location or survivor.
let scouting=null,bodyDrag=null
function searchProgressValue(){
 if(!isCountySandbox()||!scouting||mode!=='play')return null
 return Math.min(100,Math.max(0,Math.floor(100*(g.t-scouting.start)/scouting.seconds)))
}
function stopFieldSearch(reason){
 if(!scouting)return false
 scouting=null;if(isCountySandbox()&&reason)notice(reason);return true
}
function startSearch(i){
 if(scouting)return
 if(g.cool||g.evade||g.stone&&!g.stone.landed){if(isCountySandbox())notice('Finish your current action before searching');return}
 if(i<200&&(i<0?g.found[here().key]&&!redBag(here()):g.free.stock[i]&&!Object.values(g.free.stock[i]).some(Boolean)))
  return i<0?searchBox():rummage(i)
 const quiet=g.quiet
 scouting={i,origin:g.p.slice(),start:g.t,seconds:(i>=200?(quiet?2.1:1.2):quiet?1.45:.72)*(hurtPart('arm')?1.5:1)*(isCountySandbox()?skillFactor('scavenging'):1),quiet}
 g.run=false
}
function sameFirSearch(i){const a=firFocus();return a&&!a.slot&&8+a.h.id*5+a.i===i}
function checkSearch(){
 if(!scouting)return
 const {i,origin,start,seconds,quiet}=scouting
 // Only describe the actual action that interrupted the search. No
 // contact marker, hidden enemy prediction or extra chance of finding loot.
 if(g.cool||g.evade||g.stone&&!g.stone.landed)return stopFieldSearch('Search stopped · Action interrupted')
 if(walking||dist(g.p,origin)>.08)return stopFieldSearch('Search stopped · Stand still')
 if(g.quiet!==quiet)return stopFieldSearch('Search stopped · Stance changed')
 if(i>=200&&!shelterQuiet())return stopFieldSearch('Search stopped · Area no longer safe')
 if(i>=200?!corpseHere(scouting.body,scouting.body?.corpse):i>=100?!sameCountySearch(i):i>=8?!sameFirSearch(i):i<0?!atBox():nearby()!==i)return stopFieldSearch('Search stopped · Move back into reach')
 const elapsed=g.t-start
 if(!scouting.heard&&elapsed>=seconds*.24){
  scouting.heard=true
  fx('rustle')
  // Latch noise is a single observation. A wall muffles the sound and
  // leaving silently makes them investigate the container, not the player.
  for(const f of g.foes){
   if(!f.hp||f.wait||f.wind||f.charge)continue
   const range=(quiet?2.6:11)*(sight(f.p,origin)?1:.52)
   if(dist(f.p,origin)<range)f.sound=origin.slice()
  }
 }
 if(elapsed>=seconds){
  const body=scouting.body;scouting=null
  if(i>=200)return corpseLootMenu(body)
  awardSearchPractice(searchPracticeKey(i))
  if(i>=100){panelTabs['county-cache-shell']=0;countyRoomSearch(countyRoomFocus())}
  else if(i>=8)firSearch(firFocus())
  else if(i<0)searchBox()
  else rummage(i)
 }
}
// Fir Street. Both frontages point at the centre road. Keep the physical
// openings, furniture and searches in the same local coordinate system.
const firHomes=[
 {id:0,name:'14 Fir St',z:-8,dir:1,paint:0x65847e,trim:0xd4c7a2,
  story:'The table is set for two. Every photo in the hall faces the wall.'},
 {id:1,name:'17 Fir St',z:8,dir:-1,paint:0x9b5942,trim:0xdbc9ab,
  story:'An overnight bag sits by the bed. The luggage tag reads 14 Fir Street.'}
]
const firFurniture=[
 [-2.92,-2.81,1.44,.84,'Fridge'],[-1.25,-2.81,1.52,.84,'Cupboard'],
 [2.53,-2.74,1.97,.88,'Dresser'],[3.12,.15,1.27,2.26,'Bedside'],
 [-2.78,.04,1.5,.94,'Table']
]
const firLoot=[
 [{water:2},{food:2},{kits:1},{parts:1},{food:1}],
 [{food:1},{scrap:2},{parts:1},{kits:2},{water:1}]
]
// These are two footprints for each heavy piece, indexed by the same
// container ID as the saved contents. Floor plan, collision and drawing agree.
const firSpots=firFurniture.map(row=>row)
firSpots[2]=[.78,-2.08,.88,1.97,'Dresser']
firSpots[4]=[-1.1,1.67,1.5,.94,'Table']
function firPiece(s,i){return s?.moved?.[i]?firSpots[i]:firFurniture[i]}
function claimed(h){return g.free.safehouse===h.id}
function firRisk(h){
 const s=firState(h)
 if(firInside(g.p)!==h)return 'Step inside'
 if(s.door||s.window)return 'Close or board the '+(s.door?'door':'window')
 if(!shelterQuiet()||g.foes.some(f=>f.hp&&(firInside(f.p)===h||(f.alert||f.sound)&&dist(f.p,[-22,h.z])<9)))return 'Clear the area first'
 return ''
}
function firPlan(h,preview){
 const s=firState(h),X=x=>100+x*22,Y=z=>85+h.dir*z*22
 let plan='<svg viewBox="0 0 200 172" style="display:block;width:100%;height:min(36vh,195px)" aria-label="Floor plan. Your position is a pale dot."><rect x="12" y="8" width="176" height="154" fill="#182725" stroke="#a1b4a8" stroke-width="3"/>'
 for(const a of [-1,1])plan+='<path d="M100 '+Y(a*3.5)+'V'+Y(a)+'" stroke="#a1b4a8" stroke-width="3"/>'
 for(const [x,key] of [[-2,'window'],[2,'door']]){
  const color=s[key]?'#182725':s[key+'Board']?'#db9958':'#76acb4'
  plan+='<path d="M'+X(x-1)+' '+Y(3.5)+'h44" stroke="'+color+'" stroke-width="5"/>'
 }
 for(let i=0;i<5;i++){
  const next=i===preview
  const [x,z,w,d]=next?(s.moved?.[i]?firFurniture:firSpots)[i]:firPiece(s,i)
  plan+='<rect rx="2" x="'+X(x-w/2)+'" y="'+Y(z-h.dir*d/2)+'" width="'+22*w+'" height="'+22*d+'" fill="'+(next?'#efb370':i===3?'#749492':'#856b51')+'"/>'
 }
 return plan+'<circle cx="'+X(g.p[0]+22)+'" cy="'+Y((g.p[1]-h.z)*h.dir)+'" r="4" fill="#fff8d9" stroke="#122"/> </svg>'
}
const cellarOrigin=[-2432,2432],cellarShelfPlace='fir-cellar-fruit',cellarShelfCapacity=6
function cellarFruitVisuals(b=g.free){
 if(!isCountySandbox()||!b.cellarShelf||!b.cellarSession||b.cellarSession.annex)return []
 const [x,z]=cellarShelfPoint()
 return Object.entries(b.kit.items).filter(([_,o])=>o.place===cellarShelfPlace&&cellarFruit(o)).sort(([a],[c])=>a.localeCompare(c)).slice(0,6).map(([id,o],i)=>({id,type:o.type,spoiled:o.until<=b.minutes,x:x+.05,z:z+(i%3-1)*.29,y:[.32,.79][Math.floor(i/3)]}))
}
function cellarFruitModels(){
 for(const row of cellarFruitVisuals()){
  const {x,z,y,spoiled,type}=row,ink=spoiled?0x746044:type==='pear'?0xa2ad65:0x98513c
  if(type==='pear'){oval(x,z,y+.085,.087,.087,.09,ink,7);oval(x,z,y+.157,.055,.055,.059,ink,7)}
  else oval(x,z,y+.08,.087,.088,.083,ink,7)
  box(x,z,y+(type==='pear'?.206:.16),.021,.021,.039,0x5a4832)
 }
}

function cellarShelfPoint(){return [cellarOrigin[0]-2.91,cellarOrigin[1]+.65]}
function cellarShelfAccess(){return !!(isCountySandbox()&&g.free.cellarSession?.house===1&&!g.free.cellarSession.annex&&dist(g.p,cellarShelfPoint())<1.75&&shelterQuiet())}
function cellarFruit(o){return !!(o&&['apple','pear'].includes(o.type)&&Number.isFinite(o.until)&&o.until>0)}
function cellarShelfStep(b,start,end){
 if(!isCountySandbox()||!b.cellarShelf||!b.kit?.items)return
 for(const o of Object.values(b.kit.items))if(o.place===cellarShelfPlace&&cellarFruit(o)&&o.until>start){
  // Fictional passive cooling: freshness runs at 75% speed only until spoilage.
  o.until+=Math.min(end-start,(o.until-start)/.75)*.25
 }
}
function cellarShelfFitReady(b){
 return g.free===b&&cellarShelfAccess()&&claimed(firHomes[1])&&!b.cellarShelf&&g.scrap>=2&&Math.abs(g.p[0]-cellarShelfPoint()[0])>.65
}
function cellarShelfMenu(){
 if(!isCountySandbox()||!g.free.cellarSession||g.free.cellarSession.annex)return fieldPack()
 const b=g.free,k=b.kit,at=()=>g.free===b&&cellarShelfAccess(),rows=[['Back to cellar',cellarMenu],['Resume',play]],place=cellarShelfPlace,used=kitLoad(place)
 if(!b.cellarShelf)rows.push(['Fit fruit shelf · 2 scrap · 20 min',cellarShelfFitReady(b)?()=>{
  if(!cellarShelfFitReady(b))return cellarShelfMenu()
  g.scrap-=2;advanceField(20);b.cellarShelf=true;discardCellarTile();stream();fieldLog('17 Fir St · Fitted the private cellar fruit shelf.');save();cellarShelfMenu()
 }:null])
 else{
  for(const id of kitIds(place).sort((a,c)=>k.items[a].until-k.items[c].until||a.localeCompare(c))){
   const o=k.items[id],p=patterns[o.type];rows.push([(expired(o)?'Discard spoiled ':'Take ')+p[0].toLowerCase()+' · '+kitHint(o),at()?()=>{
    if(at()&&b.cellarShelf&&k.items[id]===o&&o.place===place){
     if(expired(o)){delete k.items[id];recalcKit();save()}else kitMove(id,'pack')
    }
    cellarShelfMenu()
   }:null])
  }
  for(const id of kitIds('pack')){
   const o=k.items[id],p=patterns[o.type];if(!cellarFruit(o)||expired(o)||Object.values(k.slots).includes(id))continue
   rows.push(['Store '+p[0].toLowerCase()+' · '+kitHint(o),at()&&used+p[2]<=cellarShelfCapacity?()=>{
    if(at()&&b.cellarShelf&&k.items[id]===o&&o.place==='pack'&&cellarFruit(o)&&!expired(o)&&!Object.values(k.slots).includes(id)&&kitLoad(place)+p[2]<=cellarShelfCapacity)kitMove(id,place)
    cellarShelfMenu()
   }:null])
  }
 }
 const note=b.cellarShelf?'Private shelf · fruit freshness runs at 75% speed.':'Claim 17 Fir Street and approach the west wall, leaving space for the shelf.'
 show('locker','<small>17 Fir Street · Underground</small><h2>Cellar fruit shelf</h2><div class="resource-stack"><strong>'+used+' / '+cellarShelfCapacity+'</strong><span>'+note+'</span></div><details class="base-context"><summary>Fruit storage</summary><p>Only the actual apples and pears in your pack can be stored. They spoil more slowly in this fictional game cellar, not indefinitely. It does not refrigerate other foods, use generator power or share the food at breakfast. Spoiled fruit never recovers. The shelf stays at this address when you move.</p></details>',rows,'',{shell:'cellar-fruit-shell',tabs:true,groups:[{title:'Take',kind:'cold-take',match:s=>/^(Take |Discard spoiled)/.test(s)},{title:'Store',kind:'cold-store',match:s=>/^(Store |Fit fruit shelf)/.test(s)},{dock:true,match:()=>true}]})
}

function discardCellarTile(){
 const key='-38,38',tile=cells.get(key)
 if(tile){gl.deleteBuffer(tile.model.b);cells.delete(key)}
}
function cellarCell(i,j){
 cursor=0
 const [x,z]=cellarOrigin,blocks=[]
 box(x,z,-.18,8,8,.16,0x302d29)
 for(let a=-3;a<=3;a+=2)for(let b=-3;b<=3;b+=2)importedProp((a+b)%4?'basementCrackedFloor':'basementFloor',x+a,z+b,-.12,2,0)
 for(let a=-3;a<=3;a+=2){
  importedProp('basementWall',x+a,z-3.77,.02,2.4,0,MAT.brokenBrick)
  importedProp('basementWall',x+a,z+3.77,.02,2.4,Math.PI,MAT.moss)
  importedProp('basementWall',x-3.77,z+a,.02,2.4,Math.PI/2,MAT.moss)
  importedProp('basementWall',x+3.77,z+a,.02,2.4,-Math.PI/2,MAT.moss)
 }
 importedProp('ruinRubble',x+2.75,z-2.75,.04,.95,.6)
 box(x-1.8,z-1.8,.03,.92,.68,.76,0x74543c)
 blocks.push([x-1.8,z-1.8,.66,.54])
 if(isCountySandbox()&&g.free.cellarShelf){
  const [a,c]=cellarShelfPoint()
  for(const u of [-.21,.21])for(const v of [-.56,.56])box(a+u,c+v,.01,.07,.07,1.34,0x7b664b)
  for(const y of [.25,.72,1.18])box(a,c,y,.57,1.24,.065,0x8d7856)
  blocks.push([a,c,.51,.87])
 }
 for(const a of [-.34,.34])box(x+a,z+3.3,.15,.08,.12,2.0,0x6b5b47)
 for(let h=.36;h<2.1;h+=.25)box(x,z+3.3,h,.74,.12,.07,0x88745c)
 return {blocks,model:mesh(),info:{site:-1,kind:0,x,z,key:i+','+j}}
}
function enterCellar(h){
 if(h.id!==1||firInside(g.p)!==h||!shelterQuiet()||g.free.cellarSession)return houseMenu(h)
 const b=g.free
 // Preserve actual surface patrol positions and exact return point.
 b.cellarSession={return:g.p.slice(),foes:copy(g.foes),house:h.id}
 advanceField(3);resetMotion();g.p=[cellarOrigin[0],cellarOrigin[1]+2.3];g.foes=[];cx=g.p[0];cz=g.p[1];discardCellarTile();stream();fieldLog('You descended into the Fir Street cellar.');play()
}
function leaveCellar(){
 const b=g.free,session=b.cellarSession
 if(!session||dist(g.p,[cellarOrigin[0],cellarOrigin[1]+2.3])>2)return cellarMenu()
 advanceField(3);resetMotion();g.p=session.return;g.foes=session.foes;delete b.cellarSession;discardCellarTile();cx=g.p[0];cz=g.p[1];stream();fieldLog('You climbed back into Fir Street.');play()
}
function cellarMenu(){
 const b=g.free;if(!b.cellarSession)return fieldPack()
 if(b.cellarSession.annex)return annexMenu()
 const [x,z]=cellarOrigin,near=dist(g.p,[x-1.8,z-1.8])<2.0,ladder=dist(g.p,[x,z+2.3])<2
 show('pack','<small>17 Fir Street · Underground</small><h2>Cellar</h2><p>A narrow sealed room beneath the house. Search the crate in the back-left corner, inspect the maintenance passage at the east wall, or return to the ladder at the south wall. Surface patrols will be there when you climb back.</p>',[
 ['Resume',play],['Search cellar crate',near&&!b.cellarFound?()=>{if(!b.cellarSession||b.cellarFound||dist(g.p,[x-1.8,z-1.8])>=2)return cellarMenu();advanceField(12);b.cellarFound=true;g.food++;g.scrap+=2;fieldLog('Found one tin and two scrap in the cellar crate.');save();cellarMenu()}:null],...(isCountySandbox()?[['Fruit shelf · '+(b.cellarShelf?kitLoad(cellarShelfPlace)+'/6':'Not fitted'),cellarShelfAccess()?()=>{panelTabs['cellar-fruit-shell']=b.cellarShelf?0:1;cellarShelfMenu()}:null]]:[]),['Enter maintenance annex',dist(g.p,[x+2.5,z-.3])<2?enterAnnex:null],['Climb upstairs',ladder?leaveCellar:null],['Open pack',fieldPack]])
}
// Separate authored Maintenance Annex behind the original cellar.
// Runtime consumes the Tiled/WFC/ROT/Poisson/Delaunay data, not editor libraries.
const annexOrigin=[-2368,2432]
let annexLastIndex=-1
function annexCell(i,j){
 cursor=0
 const d=ABSENTAnnex,u=ABSENTAnnexUtil,[ox,oz]=annexOrigin,blocks=[]
 box(ox,oz,-.19,26,22,.15,0x302c28)
 for(let y=0;y<d.height;y++)for(let x=0;x<d.width;x++){
  if(d.layout[y][x]==='#')continue
  const [wx,wz]=u.world(annexOrigin,x+.5,y+.5),state=+d.floors[y][x]
  importedProp(state===1||state===3?'basementCrackedFloor':'basementFloor',wx,wz,-.15,2,0)
  if(state===2)box(wx,wz,.012,1.65,1.6,0,0x49605c)
  if(state===3){box(wx-.68,wz-.7,.012,.35,.24,.055,0x6c5c50)}
  for(const [dx,dz,angle] of [[0,-1,0],[1,0,Math.PI/2],[0,1,Math.PI],[-1,0,-Math.PI/2]]){
   if(d.layout[y+dz]?.[x+dx]!=='#')continue
   importedProp('basementWall',wx+dx*1.18,wz+dz*1.18,0,2.4,angle)
  }
 }
 for(const data of [ABSENTAnnexGeometry.route,ABSENTAnnexGeometry.deck]){
  const pts=data.v.map(([x,z,h])=>[...u.world(annexOrigin,x,z),h+.016])
  for(const [a,b,c,col] of data.f)tri(pts[a],pts[b],pts[c],col,1,data===ABSENTAnnexGeometry.deck?MAT.grate:0)
 }
 const pipe=u.world(annexOrigin,11.72,2.5);garageProp('modular_industrial_pipes_01',...pipe,.03,1.65,0)
 for(const c of d.scatter){
  const [x,z]=u.world(annexOrigin,c.x,c.y)
  box(x,z,.02,.64,.52,.32,0x6c5139);box(x,z,.34,.71,.56,.045,0x856a4c)
 }
 return {blocks,model:mesh(),info:{site:-1,kind:0,x:ox,z:oz,key:i+','+j}}
}
function discardAnnexTile(){const key='-37,38',tile=cells.get(key);if(tile){gl.deleteBuffer(tile.model.b);cells.delete(key)}}
function annexStep(){
 const b=g?.free
 if(!b?.cellarSession?.annex)return
 const at=ABSENTAnnexUtil.index(annexOrigin,...g.p)
 if(at===annexLastIndex)return
 annexLastIndex=at
 const previous=b.annexSeen||[],seen=new Set(previous.filter(i=>ABSENTAnnexUtil.floor(i)))
 for(const i of ABSENTAnnexUtil.visibleCells(at))if(ABSENTAnnexUtil.floor(i))seen.add(i)
 if(previous.length!==seen.size||previous.some(i=>!seen.has(i))){b.annexSeen=[...seen].sort((a,b)=>a-b);save()}
}
function enterAnnex(){
 const b=g.free,session=b.cellarSession
 if(!session||session.annex||dist(g.p,[cellarOrigin[0]+2.5,cellarOrigin[1]-.3])>=2)return cellarMenu()
 session.annex={return:g.p.slice()}
 advanceField(3);resetMotion();g.p=ABSENTAnnexUtil.world(annexOrigin,ABSENTAnnex.entry.x,ABSENTAnnex.entry.y)
 cx=g.p[0];cz=g.p[1];discardAnnexTile();annexLastIndex=-1;stream();annexStep();fieldLog('Entered the maintenance annex below Fir Street.');play()
}
function leaveAnnex(){
 const b=g.free,session=b.cellarSession,r=session?.annex
 const entry=ABSENTAnnexUtil.world(annexOrigin,ABSENTAnnex.entry.x,ABSENTAnnex.entry.y)
 if(!r||dist(g.p,entry)>=2)return annexMenu()
 advanceField(3);resetMotion();g.p=r.return;delete session.annex;delete b.annexGuide
 discardAnnexTile();annexLastIndex=-1;cx=g.p[0];cz=g.p[1];stream();fieldLog('Returned to the original cellar.');play()
}
function annexCacheCell(c){return ABSENTAnnexUtil.index(annexOrigin,...ABSENTAnnexUtil.world(annexOrigin,c.x,c.y))}
function annexMap(b,at){
 const d=ABSENTAnnex,u=ABSENTAnnexUtil,seen=new Set(b.annexSeen||[]),zoneColors=['#576b60','#476c75','#837052','#786861','#666c69']
 let svg='<svg viewBox="0 0 '+d.width+' '+d.height+'" aria-label="Explored annex map" style="display:block;width:100%;height:min(32vh,220px);background:#172427">'
 for(const i of seen){if(d.layout[Math.floor(i/d.width)]?.[i%d.width]==='#')continue;const zone=u.district(i);svg+='<rect x="'+(i%d.width)+'" y="'+Math.floor(i/d.width)+'" width="1" height="1" fill="'+(zoneColors[zone?.id]||'#475951')+'" stroke="#102022" stroke-width=".035"/>'}
 if(typeof ABSENTAnnexLabels!=='undefined')for(const label of ABSENTAnnexLabels)if(seen.has(label.cell))svg+='<text x="'+label.x+'" y="'+label.y+'" text-anchor="middle" font-size=".25" fill="#fff2d8" paint-order="stroke" stroke="#172427" stroke-width=".06">'+safe(label.name)+'</text>'
 const target=d.scatter.find(c=>c.id===b.annexGuide)
 const routes=typeof ABSENTAnnexGuideRoutes!=='undefined'?ABSENTAnnexGuideRoutes.routes:ABSENTAnnexNav.routes
 const path=target&&!b.annexFound?.[target.id]&&routes[at]?.[ABSENTAnnexNav.cacheIds.indexOf(target.id)]
 if(path){
  const p=[at%d.width+.5,Math.floor(at/d.width)+.5,...path]
  let line='M'+p[0]+' '+p[1],known=true
  for(let k=2;k<p.length&&known;k+=2){
   const a=p[k-2],z=p[k-1],dx=p[k]-a,dz=p[k+1]-z,steps=Math.ceil(Math.hypot(dx,dz)*5)
   for(let n=1;n<=Math.max(steps,1);n++){
    const x=a+dx*n/Math.max(steps,1),y=z+dz*n/Math.max(steps,1)
    if(!seen.has(Math.floor(y)*d.width+Math.floor(x))){known=false;break}
    line+='L'+x.toFixed(3)+' '+y.toFixed(3)
   }
  }
  svg+='<path d="'+line+'" stroke="#ffce91" stroke-width=".13" fill="none" stroke-linecap="round"/>'
 }
 for(const c of d.scatter)if(seen.has(annexCacheCell(c)))svg+='<rect x="'+(c.x-.13)+'" y="'+(c.y-.13)+'" width=".26" height=".26" fill="'+(b.annexFound?.[c.id]?'#82776b':'#eac174')+'"/>'
 const [x,y]=u.local(annexOrigin,...g.p);svg+='<circle cx="'+x+'" cy="'+y+'" r=".19" fill="#aceaff" stroke="#102022" stroke-width=".06"/>'
 return svg+'</svg>'
}
function annexMenu(){
 const b=g.free,session=b.cellarSession
 if(!session?.annex)return cellarMenu()
 annexStep()
 const d=ABSENTAnnex,u=ABSENTAnnexUtil,at=u.index(annexOrigin,...g.p),seen=new Set(b.annexSeen||[]),zone=u.district(at),entry=u.world(annexOrigin,d.entry.x,d.entry.y)
 const rows=[['Resume',play]]
 for(const {cache:c} of u.nearbyCaches(annexOrigin,...g.p)){
  rows.push([b.annexFound?.[c.id]?'Cache searched':'Search '+c.kind+' cache',b.annexFound?.[c.id]?null:()=>{
   if(!b.cellarSession?.annex||b.annexFound?.[c.id]||!u.nearbyCaches(annexOrigin,...g.p).some(v=>v.cache.id===c.id))return annexMenu()
   advanceField(12);(b.annexFound??={})[c.id]=true
   if(c.kind==='salvage')g.scrap+=2
   if(c.kind==='utility')g.parts++
   if(c.kind==='cloth'){b.kit.items['annexCloth'+ ++b.kit.serial]={type:'cloth',place:'pack',left:0};recalcKit()}
   if(c.kind==='tools'){b.kit.items['annexHammer'+ ++b.kit.serial]={type:'hammer',place:'pack',left:patterns.hammer[3]};recalcKit()}
   if(b.annexGuide===c.id)delete b.annexGuide
   fieldLog('Searched the '+c.kind+' cache in the annex.');save();annexMenu()
  }])
 }
 for(const c of d.scatter)if(seen.has(annexCacheCell(c))&&!b.annexFound?.[c.id]){
  rows.push(['Guide to '+c.kind,b.annexGuide===c.id?null:()=>{b.annexGuide=c.id;save();annexMenu()}])
 }
 if(b.annexGuide)rows.push(['Clear guide',()=>{delete b.annexGuide;save();annexMenu()}])
 rows.push(['Return to cellar',dist(g.p,entry)<2?leaveAnnex:null],['Open pack',fieldPack])
 show('pack','<small>Fir Street · Service Annex</small><h2>'+safe(zone?.name||'Maintenance Annex')+'</h2>'+annexMap(b,at)+'<p>Explored '+seen.size+' / 75 tiles · '+Object.keys(b.annexFound||{}).length+' / 4 caches. Amber marks known supply caches; the guide only draws explored portions. Return to the western corridor entrance.</p>',rows)
}
const houseWaterCap=4,houseFilterCap=4
function houseWaterCount(s){return Math.max(0,Math.min(houseWaterCap,Math.floor(Number(s?.water?.count)||0)))}
function houseFilterLeft(s){return s?.water?.filter?Math.max(0,houseFilterCap-Math.max(0,Math.floor(Number(s.water.used)||0))):0}
function houseWaterChanged(h,s){s.revision=(s.revision||0)+1;h.key=null}
const houseWaterLayout={shell:'house-water-shell',tabs:true,groups:[
 {title:'Collect',kind:'house-water-collect',match:s=>/^(Draw untreated|Treat stored|Treat carried)/.test(s)},
 {title:'Projects',kind:'house-water-projects',match:s=>/^(Fit rain collector|Fit local game filter|Service local filter)/.test(s)},
 {dock:true,match:()=>true}
]}
function houseWaterMenu(h){
 if(!isCountySandbox()||firInside(g.p)!==h)return play()
 const owner=g,s=firState(h),w=s.water,at=()=>g===owner&&firInside(g.p)===h&&shelterQuiet(),build=()=>at()&&claimed(h)&&!firRisk(h)
 const rows=[['Back to house',()=>houseMenu(h)],['Resume',play]]
 const back=()=>houseWaterMenu(h),available=()=>at()&&s.water===w&&houseWaterCount(s)>0
 if(!w)rows.push(['Fit rain collector · 2 scrap + 1 cloth · 25 min',build()&&g.scrap>=2&&clothIds().length?()=>{
  if(!build()||s.water||g.scrap<2||!clothIds().length)return back()
  g.scrap-=2;delete g.free.kit.items[clothIds()[0]];recalcKit();advanceField(25);s.water={count:0,filter:false,used:0};houseWaterChanged(h,s);fieldLog(h.name+' · Fitted a covered rain collector.');save();panelTabs['house-water-shell']=0;back()
 }:null])
 else{
  rows.push(['Draw untreated portion · 5 min',available()?()=>{
   if(!available())return back()
   const k=g.free.kit;w.count=houseWaterCount(s)-1;k.items['house-raw'+ ++k.serial]={type:'raw',place:'pack',left:0};recalcKit();houseWaterChanged(h,s);advanceField(5);fieldLog(h.name+' · Drew one untreated portion.');save();back()
  }:null])
  rows.push(['Treat stored portion · 15 min',available()&&houseFilterLeft(s)>0?()=>{
   if(!available()||!houseFilterLeft(s))return back()
   w.count=houseWaterCount(s)-1;w.used=(w.used||0)+1;g.water++;houseWaterChanged(h,s);advanceField(15);fieldLog(h.name+' · Treated one game water portion.');save();back()
  }:null])
  if(w.filter)rows.push(['Treat carried portion · 15 min',at()&&s.water===w&&houseFilterLeft(s)>0&&rawBottles().length?()=>{
   const id=rawBottles()[0]
   if(!at()||s.water!==w||!houseFilterLeft(s)||!id)return back()
   delete g.free.kit.items[id];recalcKit();w.used=(w.used||0)+1;g.water++;houseWaterChanged(h,s);advanceField(15);fieldLog(h.name+' · Treated one carried game water portion.');save();back()
  }:null])
  if(!w.filter)rows.push(['Fit local game filter · 1 scrap + 1 cloth · 25 min',build()&&g.scrap>0&&clothIds().length?()=>{
   if(!build()||s.water!==w||w.filter||!g.scrap||!clothIds().length)return back()
   g.scrap--;delete g.free.kit.items[clothIds()[0]];recalcKit();advanceField(25);w.filter=true;w.used=0;houseWaterChanged(h,s);fieldLog(h.name+' · Fitted the local game filter.');save();back()
  }:null])
  else rows.push(['Service local filter · 1 cloth · 20 min',at()&&houseFilterLeft(s)<houseFilterCap&&clothIds().length?()=>{
   if(!at()||s.water!==w||houseFilterLeft(s)>=houseFilterCap||!clothIds().length)return back()
   delete g.free.kit.items[clothIds()[0]];recalcKit();advanceField(20);w.used=0;houseWaterChanged(h,s);fieldLog(h.name+' · Serviced the local game filter.');save();back()
  }:null])
 }
 const cards='<div class="base-summary"><div><small>Untreated</small><strong>'+houseWaterCount(s)+'/4</strong></div><div><small>Filter</small><strong>'+(w?.filter?houseFilterLeft(s)+'/4':'—')+'</strong></div><div><small>Pack untreated</small><strong>'+rawBottles().length+'</strong></div><div><small>Pack clean</small><strong>'+g.water+'</strong></div></div>'
 if(!w)panelTabs['house-water-shell']=1
 show('pack','<small>'+h.name+' · Local provisions</small><h2>Rain collector</h2>'+cards+'<details class="base-context"><summary>'+(w?'Next rain · '+(houseWaterCount(s)<houseWaterCap?'1 untreated portion':'Collector full'):'Collector not fitted')+'</summary><p>Fit the collector at your claimed, quiet, closed shelter. It captures one untreated game portion at the existing 18:00 rain, up to four. Each house remains independent if you move camp. Draw an untreated portion or fit an optional local game filter using finite materials. The local filter can treat stored or carried portions, each using one charge. A service restores four fictional filter uses. No real-world water treatment instructions.</p></details>',rows,'',houseWaterLayout)
}
function houseTableNear(h){
 if(!isCountySandbox()||firInside(g.p)!==h)return false
 const [x,z]=firPiece(firState(h),4)
 return dist(g.p,[x-22,h.z+z*h.dir])<2.05
}
function houseBenchAccess(h){return isCountySandbox()&&!!firState(h)?.worktable&&houseTableNear(h)&&shelterQuiet()}
function houseWorkbenchMenu(h){
 if(!isCountySandbox()||firInside(g.p)!==h)return play()
 const owner=g,s=firState(h),at=()=>g===owner&&firInside(g.p)===h&&houseTableNear(h)&&shelterQuiet()
 if(s.worktable)return workbench(0,null,h)
 const canFit=()=>at()&&claimed(h)&&!firRisk(h)&&g.scrap>=2&&clothIds().length>0
 show('gear','<small>'+h.name+' · Work surface</small><h2>Fit work table</h2><p>Prepare the existing movable table as a local handwork station. It supports the same carried-material dressing, canvas pack and patch recipes as Red Pine, with no free output. Fit it while the shelter is claimed, quiet and closed.</p><p>'+(houseTableNear(h)?'At the table':'Approach the actual table')+' · Pack '+g.scrap+' scrap · '+clothIds().length+' cloth</p>',[
  ['Back to house',()=>houseMenu(h)],['Fit work table · 2 scrap + 1 cloth · 25 min',canFit()?()=>{
   if(!canFit()||s.worktable)return houseWorkbenchMenu(h)
   g.scrap-=2;delete g.free.kit.items[clothIds()[0]];recalcKit();advanceField(25);s.worktable=true;houseWaterChanged(h,s);fieldLog(h.name+' · Prepared the local handwork table.');save();workbench(0,null,h)
  }:null],['Resume',play]])
}
const houseStoveDuration=90
function homeHeatInfo(h,b=g?.free){
 if(!isCountySandbox()||!h||!b)return [0,0,0,0]
 const stove=b.fir?.[h.id]?.stove,left=Number(stove?.until)-b.minutes
 return [-22-.72,h.z-2.83*h.dir,h.z,Number.isFinite(left)?Math.max(0,Math.min(1,left/10)):0]
}
function homeHeatModels(){
 if(!isCountySandbox()||g.free.cellarSession)return
 const r=countyRoomAt(here().site)
 if(r&&countyLampOn(g.free.countyLamps?.[r.site])){const [x,z]=countyLampPoint(r);if(dist(g.p,[x,z])<15&&visible(x,z,1.6))box(x+.141,z,1.50,.018,.155,.15,0xf1d894)}
 if(r&&countyStoveLeft(r)>1e-7){
  const [x,z]=countyStovePoint(r)
  if(dist(g.p,[x,z])<15&&visible(x,z,1.5)){cylinder(x,z,1.111,.15,.014,0xd78b45,10,.115);cylinder(x,z,1.126,.08,.008,0xf3b96e,8)}
 }
 for(const h of firHomes){
  const [x,z,_,level]=homeHeatInfo(h)
  if(level<=0||dist(g.p,[x,z])>15||!visible(x,z,1.5))continue
  cylinder(x,z,1.265,.093,.014,level>.45?0xd78b45:0x906044,12,.084)
  cylinder(x,z,1.279,.058,.008,level>.45?0xf3b96e:0xb17e51,10)
 }
}
function houseCookNear(h){
 if(!isCountySandbox()||firInside(g.p)!==h)return false
 const [x,z]=firPiece(firState(h),1)
 return dist(g.p,[x-22,h.z+z*h.dir])<1.92
}
function houseCookAccess(h){return houseCookNear(h)&&shelterQuiet()}
function houseStoveLeft(h,b=g.free){
 const stove=firState(h)?.stove
 return stove?Math.max(0,Math.ceil((Number(stove.until)||0)-b.minutes-1e-7)):0
}
function houseStovePowered(h,minutes=1){return !!firState(h)?.stove&&(Number(firState(h).stove.until)||0)-g.free.minutes+1e-7>=minutes}
// A fictional warm drying session uses the existing finite power interval
// and ordinary game time integrator. No second source of heat or free time.
const heatedDryMinutes=20,heatedDryRate=1.2
function heatDryReady(powered){
 return isCountySandbox()&&weatherSheltered()&&clothingWetness()>0&&powered(heatedDryMinutes)
}
function heatDryQuote(powered,back,name){
 const owner=g,b=g.free,ready=()=>g===owner&&g.free===b&&heatDryReady(powered)
 if(!ready())return back()
 const before=clothingWetness(),after=wetnessAfter(before,b.minutes,b.minutes+heatedDryMinutes,true,!!worn('Torso')?.left,heatedDryRate)
 show('gear','<small>'+name+' · Warmth</small><h2>Dry clothing</h2><div class="resource-stack"><strong>'+Math.round(before)+'% → '+Math.round(after)+'%</strong><span>Projected clothing wetness</span></div><p>'+timePreview(heatedDryMinutes,false,false,1,false,1,heatedDryRate)+'</p><p>Uses 20 minutes of existing heat and normal game time. No extra fuel is created and no drying occurs when the station is off or you are outside. This is a fictional warm-air abstraction; not real stove safety advice.</p>',[
  ['Back',back],['Dry clothing · 20 min',()=>{if(!ready())return back();const start=clothingWetness();advanceField(heatedDryMinutes,1,false,false,1,heatedDryRate);fieldLog(name+' · Clothing wetness '+Math.round(start)+'% to '+Math.round(clothingWetness())+'%.');save();back()}]])
}
const fruitPreserveMinutes=20
const preservableFruit=['pear','apple','banana','berries']
function fruitPreserveIds(b=g.free){
 if(!b.kit)return []
 return kitIds('pack').filter(id=>{const o=b.kit.items[id];return preservableFruit.includes(o.type)&&o.until>b.minutes+fruitPreserveMinutes}).sort((a,c)=>b.kit.items[a].until-b.kit.items[c].until||a.localeCompare(c)).slice(0,2)
}
function fruitPreserveReady(powered,b=g.free){return isCountySandbox()&&powered(fruitPreserveMinutes)&&g.scrap>0&&g.water>0&&fruitPreserveIds(b).length===2}
function preservePackedFruit(powered,back,name){
 const owner=g,b=g.free,k=b.kit,ids=fruitPreserveIds(b),items=ids.map(id=>k.items[id])
 const ready=()=>g===owner&&g.free===b&&fruitPreserveReady(powered,b)&&ids.length===2&&ids.every((id,i)=>k.items[id]===items[i]&&items[i].place==='pack'&&items[i].until>b.minutes+fruitPreserveMinutes)
 if(!ready())return back()
 show('gear','<small>'+name+' · Pantry</small><h2>Seal fruit ration</h2><p>Use the two oldest eligible carried fruits:</p><p>'+items.map(o=>safe(patterns[o.type][0])+' · '+Math.ceil(o.until-b.minutes)+' min fresh').join('<br>')+'</p><p>Cost: one carried scrap, one clean water, and 20 minutes of active heat. Output: one ordinary sealed game meal in your pack.</p><p>'+timePreview(fruitPreserveMinutes)+'</p><p>This is a fictional game preservation recipe, not a real-world canning or food safety process.</p>',[
  ['Back',back],['Seal fruit ration · 20 min',()=>{
   if(!ready())return back()
   for(const id of ids)delete k.items[id]
   g.scrap--;g.water--;recalcKit();advanceField(fruitPreserveMinutes);g.food++;trainFieldSkill('cooking');fieldLog(name+' · Sealed one game fruit ration using two actual fruits.');save();back()
  }]])
}
const houseCookLayout={shell:'house-cook-shell',tabs:true,groups:[
 {title:'Meals',kind:'house-cook-meals',match:s=>/^(Prepare fish|Cook hot pot|Seal fruit ration)/.test(s)},
 {title:'Stove',kind:'house-cook-stove',match:s=>/^(Fit portable stove|Start stove|Stop stove)/.test(s)},
 {title:'Warmth',kind:'house-cook-warmth',match:s=>s.startsWith('Dry clothing')},
 {dock:true,match:()=>true}
]}
function houseStoveMenu(h){
 if(!isCountySandbox()||firInside(g.p)!==h)return play()
 const b=g.free,s=firState(h),stove=s.stove,at=()=>g.free===b&&houseCookAccess(h),back=()=>houseStoveMenu(h),build=()=>at()&&claimed(h)&&!firRisk(h)
 const rows=[['Back to house',()=>houseMenu(h)],['Resume',play]]
 if(!stove){
  rows.push(['Fit portable stove · 2 scrap + 1 fuse · 25 min',build()&&g.scrap>=2&&g.parts>0?()=>{
   if(!build()||s.stove||g.scrap<2||g.parts<1)return back()
   g.scrap-=2;g.parts--;advanceField(25);s.stove={until:0};houseWaterChanged(h,s);fieldLog(h.name+' · Fitted the optional game cooking station.');save();panelTabs['house-cook-shell']=1;back()
  }:null])
  panelTabs['house-cook-shell']=1
 }else{
  const ready=()=>at()&&s.stove===stove
  if(houseStoveLeft(h))rows.push(['Stop stove · discard remaining run',ready()?()=>{
   if(!ready()||!houseStoveLeft(h))return back();stove.until=b.minutes;houseWaterChanged(h,s);fieldLog(h.name+' · Stopped the stove.');save();back()
  }:null])
  else rows.push(['Start stove · 1 sealed can · 90 min',ready()&&fuelIds().length?()=>{
   const id=fuelIds()[0];if(!ready()||houseStoveLeft(h)||!id)return back()
   delete b.kit.items[id];recalcKit();advanceField(5);stove.until=b.minutes+houseStoveDuration;houseWaterChanged(h,s);firNoise(h,'floor',8,[g.p[0],g.p[1]]);fieldLog(h.name+' · Started the finite game cooking station.');save();back()
  }:null])
  const heat=minutes=>ready()&&houseStovePowered(h,minutes)
  rows.push(['Dry clothing · '+Math.round(clothingWetness())+'% wet · 20 min',heatDryReady(heat)?()=>heatDryQuote(heat,back,h.name):null])
  rows.push(['Seal fruit ration · 2 fruit + 1 scrap + 1 water · 20 min',fruitPreserveReady(heat)?()=>preservePackedFruit(heat,back,h.name):null])
  rows.push(['Prepare fish',ready()&&houseStovePowered(h,skillMinutes('cooking',20))?()=>cookFish(h):null])
  rows.push(['Cook hot pot · 1 tin + 1 fresh crop + 1 water · 15 min',ready()&&houseStovePowered(h,15)&&g.food&&g.water&&cookedTin().length?()=>prepareHotPotAt(()=>ready()&&houseStovePowered(h,15),back,h.name):null])
 }
 show('gear','<small>'+h.name+' · Cookery and warmth</small><h2>Shelter cooking station</h2><div class="base-summary"><div><small>Heat</small><strong>'+(stove?houseStoveLeft(h)+'m':'—')+'</strong></div><div><small>Fuel</small><strong>'+fuelIds().length+'</strong></div><div><small>Water</small><strong>'+g.water+'</strong></div></div><details class="base-context"><summary>'+(houseCookNear(h)?'At the kitchen counter':'Approach the actual kitchen counter')+'</summary><p>Build only in a claimed secure house. The optional local station uses a real sealed game fuel can per ninety-minute run. With doors and windows closed, actual remaining stove heat also speeds fictional cold-strain recovery while inside this house; normal recovery resumes at expiry. The original fish and hot-meal recipes keep their actual material costs, spoilage limits and time. Freshly cooked portions stay warm for forty-five game minutes. Cooking cannot finish beyond the remaining heat. The station belongs to this address. These are fictional game abstractions, not real cooking procedures.</p></details>',rows,'',houseCookLayout)
}
function houseBedNear(h){
 if(!isCountySandbox()||firInside(g.p)!==h)return false
 const [x,z]=firPiece(firState(h),3)
 return dist(g.p,[x-22,h.z+z*h.dir])<1.92
}
function houseRestRate(h){
 return h&&isCountySandbox()&&claimed(h)&&firState(h)?.bedding&&houseBedNear(h)&&!firRisk(h)?1.3:1
}
function houseBeddingMenu(h){
 if(!isCountySandbox()||firInside(g.p)!==h)return play()
 const s=firState(h),b=g.free,at=()=>g.free===b&&houseBedNear(h)&&claimed(h)&&!firRisk(h)
 show('gear','<small>'+h.name+' · Bedding</small><h2>Prepared bed</h2><p>'+(s.bedding?'Dry bedding is fitted. Rest near this bed to recover fatigue 30% faster.':'Fit dry bedding to the actual existing bed or sleeper sofa. It improves fatigue recovery while using the same game time, hunger and thirst.')+'</p><p>'+(houseBedNear(h)?'At the bed':'Approach the actual bed')+' · Cloth '+clothIds().length+' · Scrap '+g.scrap+'</p><p>Belongs to this address. It never creates food, water or instant healing; sleep still requires a claimed, secure shelter and enough provisions.</p>',[
  ['Back to house',()=>houseMenu(h)],
  ['Fit dry bedding · 2 cloth + 1 scrap · 20 min',!s.bedding&&at()&&clothIds().length>=2&&g.scrap>=1?()=>{
   if(!at()||s.bedding||clothIds().length<2||g.scrap<1)return houseBeddingMenu(h)
   for(const id of clothIds().slice(0,2))delete b.kit.items[id]
   g.scrap--;recalcKit();advanceField(20);s.bedding=true;houseWaterChanged(h,s);fieldLog(h.name+' · Prepared dry bedding at the existing bed.');save();houseBeddingMenu(h)
  }:null],['Set bedside alarm',at()&&s.bedding?()=>alarm(h):null],['Resume',play]])
}
let houseMenuOwner=null
const houseLayout={shell:'house-shell',tabs:true,groups:[
 {title:'Shelter',kind:'house-shelter-tab',match:(s,i)=>i===1||s.startsWith('Bedside clock')},
 {title:'Projects',kind:'house-projects-tab',match:s=>/^(Rain collector|Work table|Cooking station|Prepared bed)/.test(s)},
 {title:'Plan',kind:'house-plan-tab',match:s=>s.startsWith('Inspect cellar hatch')},
 {dock:true,match:()=>true}
]}
function houseMenu(h){
 if(firInside(g.p)!==h)return play()
 const s=firState(h),home=claimed(h),old=firHomes[g.free.safehouse],risk=firRisk(h)
 const state=slot=>s[slot]?'open':(s[slot+'Board']?(s[slot+'Brace']?'reinforced':'boarded'):'shut')+' · '+barrierRemaining(s,slot)+'/'+barrierLimit(s,slot)+' hits'
 const buttons=[['Resume',play]]
 if(home){
  buttons.push([risk||'Set alarm',risk?null:()=>alarm(h)])
 }else buttons.push([risk||'Claim safehouse',risk?null:()=>{
  show('pack','<small>'+h.name+'</small><h2>Make camp?</h2><p>'+(old?'This replaces '+old.name+' as your sleeping spot. Everything stored there stays there. ':'')+'June and the shared locker stay at Red Pine. You can rest here while both entrances are secure and the street is quiet.</p>',[
   ['Back',()=>houseMenu(h)],['Move in here',()=>{
    if(!firRisk(h)){if(isCountySandbox()){if(old)firState(old).known=true;s.known=true}g.free.safehouse=h.id;fieldLog('You made a bed at '+h.name+'.');save()}
    houseMenu(h)
   }]])
 }])
 if(isCountySandbox()&&(home||s.bedding))buttons.push(['Prepared bed · '+(s.bedding?'Ready':'Not fitted'),()=>houseBeddingMenu(h)])
 if(isCountySandbox()&&(home||s.worktable))buttons.push(['Work table · '+(s.worktable?'Ready':'Not fitted'),()=>houseWorkbenchMenu(h)])
 if(isCountySandbox()&&(home||s.stove))buttons.push(['Cooking station · '+(s.stove?houseStoveLeft(h)+' min':'Not fitted'),()=>houseStoveMenu(h)])
 if(isCountySandbox()&&(home||s.water))buttons.push(['Rain collector · '+(s.water?houseWaterCount(s)+'/4 untreated':'Not fitted'),()=>houseWaterMenu(h)])
 if(h.id===1)buttons.push(['Inspect cellar hatch',!underPressure()&&shelterQuiet()?()=>enterCellar(h):null])
 buttons.push(['Open pack',()=>{panelTabs['pack-shell']=0;resetPackFilter();fieldPack()}],['Journal',fieldNotes]);if(home)buttons.push(['Bedside clock · '+time(),risk?null:()=>alarm(h)])
 if(isCountySandbox()){
  if(houseMenuOwner!==h||mode==='play')panelTabs['house-shell']=0;houseMenuOwner=h
  const doorLabel=slot=>s[slot]?'Open':barrierRemaining(s,slot)+'/'+barrierLimit(s,slot)
  const cards='<div class="base-summary"><div><small>Door</small><strong>'+doorLabel('door')+'</strong></div><div><small>Window</small><strong>'+doorLabel('window')+'</strong></div><div><small>Rain</small><strong>'+(s.water?houseWaterCount(s)+'/4':'—')+'</strong></div><div><small>Work table</small><strong>'+(s.worktable?'Ready':'—')+'</strong></div></div>'
  const layout={...houseLayout,groups:houseLayout.groups.map(group=>group.kind==='house-plan-tab'?{...group,intro:firPlan(h)+'<p>Search furniture to store real supplies. The table and dresser can move; moving them makes noise.</p>'}:group)}
  show('pack','<small>'+(home?'Claimed safehouse':'Fir Street')+' · '+time()+'</small><h2>'+h.name+'</h2>'+cards+'<details class="base-context"><summary>'+(risk?safe(risk):home?'Shelter secure':'Available to claim')+'</summary><p>Door '+state('door')+' · Window '+state('window')+'</p><p>'+(home?'Your current sleeping spot.':'Stored supplies and built projects stay at this address if you move.')+' The shared Red Pine locker remains separate.</p>'+(s.bedding?'<p>Prepared bed · '+(houseRestRate(h)>1?'Ready for improved rest':'Approach the actual bed to improve rest')+'</p>':'')+'</details>',buttons,'',layout)
 }else show('pack','<small>'+(home?'Safehouse':'Fir Street')+' · '+time()+'</small><h2>'+h.name+'</h2>'+firPlan(h)+'<p>Door '+state('door')+' · Window '+state('window')+'</p><p>Search furniture to store supplies. You can shift the table and dresser. Moving them makes noise.</p>',buttons)
}
// Read-only known address register. Do not initialise stock or reveal
// projects at a house the player has not actually visited or used.
function knownShelterRows(b=g.free){
 if(!isCountySandbox()||!b?.fir)return []
 const rows=[]
 for(const h of firHomes){
  const s=b.fir[h.id],home=b.safehouse===h.id
  if(!s||!(home||s.known||s.visited||s.bedding||s.worktable||s.stove||s.water||h.id===1&&b.cellarShelf))continue
  const stock=Object.values(s.stock||{}).map(x=>lootSnapshot(x).weight).reduce((n,c)=>n+c,0)
  const places=new Set(Object.keys(s.stock||{}).filter(i=>firFurniture[Number(i)]).map(i=>'f'+h.id+i))
  const gear=Object.values(b.kit.items).filter(o=>places.has(o.place)).reduce((n,o)=>n+(patterns[o.type]?.[2]||0),0)
  const fruit=h.id===1&&b.cellarShelf?Object.values(b.kit.items).filter(o=>o.place===cellarShelfPlace).length:0
  const door=s.doorBroken?'Broken':s.door?'Open':barrierRemaining(s,'door')+'/'+barrierLimit(s,'door')
  const window=s.shattered?'Broken':s.window?'Open':barrierRemaining(s,'window')+'/'+barrierLimit(s,'window')
  rows.push({id:h.id,name:h.name,home,door,window,load:stock+gear,fruit,bedding:!!s.bedding,work:!!s.worktable,water:s.water?houseWaterCount(s):null,stove:s.stove?houseStoveLeft(h,b):null,cellar:h.id===1&&!!b.cellarShelf,p:[-20,h.z+4.5*h.dir]})
 }
 return rows.sort((a,c)=>Number(c.home)-Number(a.home)||a.id-c.id)
}
function markShelter(id,back){
 const row=knownShelterRows().find(r=>r.id===id)
 if(!row||g.free.cellarSession)return shelterRegisterMenu(back)
 g.pin=null;delete g.free.bearing;clearCountyBearing();g.free.supplyBearing={id:'shelter:'+id,kind:'shelter',p:row.p.slice()};save();play()
 if(dist(g.p,row.p)<40)path=countyLocalPath(row.p)
 notice(path.length?'Shelter approach marked · Follow dotted walk':'Shelter approach marked · Compass')
}
function shelterRegisterDetail(id,back){
 const r=knownShelterRows().find(row=>row.id===id)
 if(!r)return shelterRegisterMenu(back)
 const cards='<div class="base-summary"><div><small>Door</small><strong>'+r.door+'</strong></div><div><small>Window</small><strong>'+r.window+'</strong></div><div><small>Furniture load</small><strong>'+r.load+'</strong></div><div><small>Collector</small><strong>'+(r.water==null?'—':r.water+'/4')+'</strong></div></div>'
 show('pack','<small>Known shelter · '+(r.home?'Current claim':'Previously used')+'</small><h2>'+r.name+'</h2>'+cards+'<p>Bed · '+(r.bedding?'Fitted':'Not fitted')+'<br>Work table · '+(r.work?'Fitted':'Not fitted')+'<br>Cooking station · '+(r.stove==null?'Not fitted':r.stove+' min heat')+(r.cellar?'<br>Private cellar shelf · '+r.fruit+'/6 portions':'')+'</p><p>Saved recorded state only. This is not a live safety guarantee. All actual transfers, fitting and shelter changes still require physical access.</p>',[['Back to shelter register',()=>shelterRegisterMenu(back)],['Mark shelter approach',g.free.cellarSession?null:()=>markShelter(id,back)]])
}
function knownRegionalShelters(b=g.free){
 if(!isCountySandbox()||!b)return []
 const rows=[]
 for(const raw of Object.keys(countyRooms)){
  const site=Number(raw),r=countyRoomAt(site)
  if(!r?.roofed||!countyRoomKnown(site))continue
  const d=countyDoorState(r),w=b.countyWater?.[site],cot=!!b.countyCots?.[site],stocks=b.countyInteriors?.[site]||{}
  const searched=r.fixtures.map((_,i)=>i).filter(i=>Object.hasOwn(stocks,i)),load=searched.reduce((n,i)=>n+lootSnapshot(stocks[i]).weight,0)
  const stove=b.countyStoves?.[site],lamp=b.countyLamps?.[site],rest=b.countySleepLog?.[site]
  const sleep=Number.isFinite(rest?.start)&&Number.isFinite(rest?.end)&&rest.end>=rest.start?{start:rest.start,end:rest.end}:null
  rows.push({site,name:r.name,roof:r.patched?'Patched':'Intact',brace:countyDoorBrace(r,b),stove:stove?Math.ceil(countyStoveLeft(r,b)):null,lamp:lamp?Math.ceil(countyLampLeft(lamp,b)):null,lampOn:countyLampOn(lamp,b),sleep,door:d.broken?'Broken':d.closed?'Shut · '+(3-d.wear)+'/3':'Open',hatch:countyHatchPoint(r)?countyHatchState(r).open?'Open/Broken':'Shut':null,cot,reserve:w?countyWaterCount(w):null,filter:w?.filter?countyFilterLeft(w):null,load,searched:searched.length,fixtures:r.fixtures.length,p:countyRoomEntrance(site).slice(0,2)})
 }
 return rows.sort((a,c)=>Number(!!c.cot||c.reserve!=null||c.stove!=null||c.lamp!=null)-Number(!!a.cot||a.reserve!=null||a.stove!=null||a.lamp!=null)||dist(g.p,a.p)-dist(g.p,c.p)||a.site-c.site)
}
function regionalShelterDetail(site,back){
 const row=knownRegionalShelters().find(r=>r.site===site)
 if(!row)return shelterRegisterMenu(back)
 const cards='<div class="base-summary"><div><small>Roof</small><strong>'+row.roof+'</strong></div><div><small>Door</small><strong>'+row.door+'</strong></div><div><small>Known load</small><strong>'+row.load+'</strong></div><div><small>Rain collector</small><strong>'+(row.reserve==null?'—':row.reserve+'/3')+'</strong></div><div><small>Filter</small><strong>'+(row.filter==null?'—':row.filter+'/3')+'</strong></div><div><small>Stove heat</small><strong>'+(row.stove==null?'—':row.stove+' min')+'</strong></div><div><small>Lamp charge</small><strong>'+(row.lamp==null?'—':row.lamp+' min · '+(row.lampOn?'On':'Off'))+'</strong></div></div>'
 const recent=row.sleep?'Last road sleep · Day '+(1+Math.floor(row.sleep.end/1440))+' '+clockLabel(row.sleep.end%1440)+' · '+Math.round(row.sleep.end-row.sleep.start)+' min':'No recorded long sleep'
 show('pack','<small>County · Known regional refuge</small><h2>'+safe(row.name)+'</h2>'+cards+'<p>Road cot · '+(row.cot?'Fitted':'Not fitted')+(row.hatch?'<br>Side hatch · '+row.hatch:'')+(row.brace?'<br>Door reinforcement · '+row.brace+'/2':'')+'<br>Fixtures '+row.searched+'/'+row.fixtures+' searched<br>'+recent+'</p><p>Actual recorded refuge and project state only, not a live safety guarantee. A regional refuge is not a private claim. Supplies, rest, fitting and operation still require actual physical access.</p>',[['Back to shelter register',()=>shelterRegisterMenu(back)],['Mark regional entrance',g.free.cellarSession?null:()=>{if(!knownRegionalShelters().some(r=>r.site===site))return shelterRegisterMenu(back);markCountyRoom(site);save()}]])
}
const regionalFilterOptions=[['all','All explored'],['cot','Fitted cot'],['water','Rain collector'],['stove','Fitted stove'],['lamp','Fitted lamp'],['heat','Active stove heat'],['charge','Charged lamp']]
let refugeFilterOwner=null,refugeFilter='all'
function regionalFilterSession(){if(refugeFilterOwner!==g){refugeFilterOwner=g;refugeFilter='all'}}
function regionalRefugeMatches(r,filter){
 return filter==='cot'?r.cot:filter==='water'?r.reserve!=null:filter==='stove'?r.stove!=null:filter==='lamp'?r.lamp!=null:filter==='heat'?r.stove>0:filter==='charge'?r.lamp>0:true
}
function matchingRegionalRefuges(filter=refugeFilter){return knownRegionalShelters().filter(r=>regionalRefugeMatches(r,filter))}
function nearestRegionalRefuge(filter=refugeFilter){return matchingRegionalRefuges(filter).slice().sort((a,b)=>dist(g.p,a.p)-dist(g.p,b.p)||a.site-b.site)[0]||null}
function shelterRegisterMenu(back=map){
 if(!isCountySandbox())return back()
 regionalFilterSession()
 const owner=g,rows=knownShelterRows(),all=knownRegionalShelters(),regional=matchingRegionalRefuges(),nearest=nearestRegionalRefuge(),filter=refugeFilter
 const controls='<label>Find refuge facility<select id="refugeFilter" aria-label="Find refuge facility">'+regionalFilterOptions.map(([key,label])=>'<option value="'+key+'"'+(key===filter?' selected':'')+'>'+label+'</option>').join('')+'</select></label><p>'+regional.length+' of '+all.length+' explored roofed refuges'+(regional.length?'':' · No matching recorded site')+'</p>'
 const label=r=>['Refuge · '+r.name+'<small>'+[r.roof==='Patched'?'Patched roof':null,r.cot?'Cot':null,r.reserve==null?'No collector':r.reserve+'/3 untreated',r.stove==null?null:r.stove+'m heat',r.lamp==null?null:r.lamp+'m lamp',(dist(g.p,r.p)/1000).toFixed(2)+' km'].filter(Boolean).join(' · ')+'</small>',()=>regionalShelterDetail(r.site,back)]
 const mark=nearest?['Mark nearest matching refuge · '+safe(nearest.name),g.free.cellarSession?null:()=>{
  if(g!==owner||g.free.cellarSession)return shelterRegisterMenu(back)
  const live=nearestRegionalRefuge(filter)
  if(!live||live.site!==nearest.site)return shelterRegisterMenu(back)
  markCountyRoom(live.site);save()
 }]:null
 show('pack','<small>County · Known addresses</small><h2>Shelter register</h2><p>Red Pine remains the shared community base. Only actually known private houses and explored roofed regional refuges are shown.</p>',[['Back',back],...rows.map(r=>[r.name+(r.home?' · Current shelter':' · Known shelter')+'<small>'+r.load+' stored load · '+Math.round(dist(g.p,r.p))+' m</small>',()=>shelterRegisterDetail(r.id,back)]),...(mark?[mark]:[]),...regional.map(label)],'',{shell:'refuge-register-shell',tabs:true,groups:[{title:'Private',kind:'house-shelter-tab',match:s=>!s.startsWith('Refuge ·')&&!s.startsWith('Mark nearest')&&s!=='Back',intro:rows.length?'':'<p>No recorded Fir Street shelters yet. Search furniture or claim a house.</p>'},{title:'Regional',kind:'house-projects-tab',match:s=>s.startsWith('Refuge ·')||s.startsWith('Mark nearest'),intro:controls},{dock:true,match:()=>true}]})
 const input=$('refugeFilter');if(input)input.onchange=()=>{if(g!==owner||$('refugeFilter')!==input)return;refugeFilter=regionalFilterOptions.some(([key])=>key===input.value)?input.value:'all';panelTabs['refuge-register-shell']=1;shelterRegisterMenu(back)}
}
function firTransfer(h,i,from,to,k,back){
 if(i===2||i===4){
  const s=firState(h)
  s.revision=(s.revision||0)+1
  h.key=null
 }
 transfer(from,to,k,back)
}
const firStorageLimits=[8,10,12,4,6]
function firStorageLoad(h,i,stock){return lootSnapshot(stock).weight+kitLoad('f'+h.id+i)}
function firGoalAccess(h,i,stock,b){
 return isCountySandbox()&&g.free===b&&firState(h)?.stock?.[i]===stock&&sameFirSearch(8+h.id*5+i)&&shelterQuiet()
}
function goalTransferQuote(stock,used,limit,direction,b=g.free){
 const store=direction==='store',load=loadUnits(),capacity=kitCapacity(),facts=packGoalFacts(b),rows=[]
 let remaining=Math.max(0,store?limit-used:capacity-load)
 for(const key of (store?['scrap','parts','kits','food','water']:restockPriority)){
  const q=facts.find(r=>r.key===key),n=lootSnapshot(stock).counts[key],unit=key==='scrap'?2:1
  const available=q.target?(store?Math.max(0,q.carried-q.target):Math.min(q.missing,n)):0
  const move=Math.min(available,Math.floor(remaining/unit));remaining-=move*unit
  rows.push({...q,n,unit,move})
 }
 const weight=rows.reduce((n,r)=>n+r.move*r.unit,0)
 return {direction,used,limit,load,capacity,afterStorage:used+(store?weight:-weight),afterPack:load+(store?-weight:weight),total:rows.reduce((n,r)=>n+r.move,0),rows}
}
function firGoalQuote(h,i,stock,direction,b=g.free){return goalTransferQuote(stock,firStorageLoad(h,i,stock),firStorageLimits[i],direction,b)}
function firGoalCommit(h,i,stock,b,quote){
 if(!firGoalAccess(h,i,stock,b)||!quote.total||JSON.stringify(firGoalQuote(h,i,stock,quote.direction,b))!==JSON.stringify(quote))return firGoalMenu(h,i,stock,quote.direction)
 const store=quote.direction==='store'
 for(const row of quote.rows)if(row.move){const n=store?row.move:-row.move;stock[row.key]=(stock[row.key]||0)+n;g[row.key]-=n}
 if(i===2||i===4){const s=firState(h);s.revision=(s.revision||0)+1;h.key=null}
 fieldLog(h.name+' · '+(store?'Stored ':'Took ')+quote.total+' actual goal-managed supplies '+(store?'in':'from')+' the '+firFurniture[i][4].toLowerCase()+'.');save();firGoalMenu(h,i,stock,quote.direction)
}
function firGoalMenu(h,i,stock,direction='store'){
 if(!isCountySandbox()||!firState(h)||firState(h).stock?.[i]!==stock)return play()
 const b=g.free,q=firGoalQuote(h,i,stock,direction,b),store=direction==='store',rows=q.rows.filter(r=>r.target),verb=store?'Store':'Take'
 const cards='<div class="base-summary"><div><small>Pack load</small><strong>'+q.load+' → '+q.afterPack+'/'+q.capacity+'</strong></div><div><small>Furniture load</small><strong>'+q.used+' → '+q.afterStorage+'/'+q.limit+'</strong></div><div><small>Units moved</small><strong>'+q.total+'</strong></div></div>'
 const plan=rows.map(r=>'<p><strong>'+safe(goods[r.key])+' · '+r.carried+' → '+(r.carried+(store?-r.move:r.move))+' / '+r.target+'</strong><br>'+verb+' '+r.move+' · Furniture '+r.n+' → '+(r.n+(store?r.move:-r.move))+'</p>').join('')
 show('locker','<small>'+h.name+' · '+firFurniture[i][4]+'</small><h2>'+(store?'Store surplus':'Refill pack')+'</h2>'+cards+(plan||'<p>Set pack goals first; off means leave that resource alone.</p>')+'<details class="base-context"><summary>Only actual recorded resources in this furniture</summary><p>'+(store?'Store only carried units above enabled goals, heavy scrap first, stopping at the actual furniture capacity.':'Refill only enabled pack goals up to ordinary carry capacity, water first.')+' Unconfigured resources and individual gear stay untouched. The quote must be reviewed again if stock, load, or goals change.</p></details>',[['Back to furniture',()=>firStorage(h,i,stock)],[store?'Switch to refill':'Switch to store surplus',()=>firGoalMenu(h,i,stock,store?'take':'store')],['Set pack goals',()=>packGoalsMenu(()=>firGoalMenu(h,i,stock,direction))],[verb+' '+q.total+' planned supplies',q.total&&firGoalAccess(h,i,stock,b)?()=>firGoalCommit(h,i,stock,b,q):null]])
}
function firStorage(h,i,stock){
 const back=()=>firSearch({h,i})
 const place='f'+h.id+i
 const used=firStorageLoad(h,i,stock)
 const limit=firStorageLimits[i]
 const buttons=[['Back to '+firFurniture[i][4].toLowerCase(),back],...(isCountySandbox()?[['Pack goal transfers',()=>firGoalMenu(h,i,stock)]]:[])]
 for(const [k,name] of Object.entries(goods)){
  if(!g[k])continue
  const cost=k==='scrap'?2:1
  buttons.push(['Store '+name.toLowerCase()+' · '+g[k],used+cost<=limit?()=>firTransfer(h,i,g,stock,k,()=>firStorage(h,i,stock)):null])
 }
 for(const id of kitIds('pack')){
  const o=g.free.kit.items[id],p=patterns[o.type]
  buttons.push(['Stash '+p[0].toLowerCase(),used+p[2]<=limit&&!g.impact?()=>{kitMove(id,place);firStorage(h,i,stock)}:null])
 }
 buttons.push(['Leave',play])
 show('locker','<small>'+h.name+' · '+used+' / '+limit+' stored</small><h2>'+firFurniture[i][4]+'</h2><p>'+inventory(stock)+'</p><p>Pack · '+inventory(g)+'</p><p>Scrap needs two spaces. Everything else needs one.</p>',buttons)
}
function movePiece(h,i){
 const s=firState(h),reset=s.moved?.[i]
 const [x,z,w,d,name]=(reset?firFurniture:firSpots)[i]
 function blockedBy(){
  if(Object.values(g.free.kit.piles).some(({p})=>Math.abs(p[0]+22-x)<w/2+.3&&Math.abs((p[1]-h.z)*h.dir-z)<d/2+.3))return 'Move the bundle first'
  for(const f of [g,...g.foes])if(f.hp&&Math.abs(f.p[0]+22-x)<w/2+.3&&Math.abs((f.p[1]-h.z)*h.dir-z)<d/2+.3)return f===g?'Step off the marked spot':'Spot occupied'
  return underPressure()?'Too dangerous to move':''
 }
 const issue=blockedBy()
 show('pack','<small>'+h.name+' · '+name+'</small><h2>'+(reset?'Put it back?':'Shift to the partition?')+'</h2>'+firPlan(h,i)+'<p>Amber marks the new position. Your supplies move with it. The scrape carries outside.</p>',[
 ['Cancel',play],[issue||'Slide '+name.toLowerCase(),issue?null:()=>{
  if(blockedBy()||firInside(g.p)!==h)return play()
  ;(s.moved??={})[i]=!reset
  fieldLog(h.name+' · You shifted the '+name.toLowerCase()+'.')
  play();firNoise(h,'floor',13,[x-22,h.z+h.dir*z]);uiClip('impact-wood','mp3');save()
 }]])
}
function firState(h){return g.free?.fir?.[h.id]}
function firInside(p){
 if(!g?.free||Math.abs(p[0]+22)>=4)return
 return firHomes.find(h=>Math.abs(p[1]-h.z)<3.5)
}
function firSolid(x,z){
 if(!g?.free||x< -26.34||x> -17.66||Math.abs(Math.abs(z)-8)>3.84)return false
 const h=firHomes[z>0?1:0],a=x+22,b=(z-h.z)*h.dir
 if(Math.abs(a)>3.66||b< -3.16)return true
 if(b>3.16){
  const s=firState(h)
  if(Math.abs(a-2)<.77)return !s?.door
  if(Math.abs(a+2)<.77)return !s?.window
  return true
 }
 if(Math.abs(a)<.32&&Math.abs(b)>.82)return true
 const s=firState(h)
 for(let i=0;i<firFurniture.length;i++){
  const [u,w,dx,dz]=firPiece(s,i)
  if(Math.abs(a-u)<dx/2+.22&&Math.abs(b-w)<dz/2+.22)return true
 }
 return false
}
// Only lift bodies that a new wall or furnishing covers on upgrade.
function settleFir(){
 if(!g.free||g.free.fir)return
 g.free.fir=[{locked:true},{}]
 for(const actor of [g,...(g.foes||[])]){
  const p=actor.p
  if(!p||!firSolid(...p))continue
  let nearest=Infinity,spot
  for(let j=-8;j<=8;j++)for(let k=-8;k<=8;k++){
   const a=[p[0]+j*.25,p[1]+k*.25],d=j*j+k*k
   if(d<nearest&&clear(...a)){spot=a;nearest=d}
  }
  if(spot){actor.p=spot;if(actor!==g)actor.home=spot.slice()}
 }
}
function firFocus(){
 if(!g.free)return
 const [x,z]=g.p
 if(x< -26.4||x> -17.6||Math.abs(Math.abs(z)-8)>5.15)return
 const h=firHomes[z>0?1:0],a=x+22,b=(z-h.z)*h.dir
 if(b>1.9&&Math.abs(Math.abs(a)-2)<1.12)return {h,slot:a>0?'door':'window',label:a>0?'Door':'Window'}
 if(!firInside(g.p))return
 let best=1.92,target
 firFurniture.forEach((_,i)=>{
  const [u,w,dx,dz,label]=firPiece(firState(h),i)
  if(a*u<=0)return
  const d=Math.hypot(a-u,b-w)
  if(d<best){target={h,i,label};best=d}
 })
 return target
}
function firNoise(h,slot,radius,origin){
 const p=origin||[slot==='door'?-20:-24,h.z+3.5*h.dir]
 fx(radius>=15?'stone':'rustle')
 for(const f of g.foes)if(f.hp&&dist(f.p,p)<radius){
  f.sound=p.slice();if(!origin)f.sound[1]+=Math.sign(f.p[1]-p[1])*.62
  f.way=null
 }
}
function firOccupied(h,slot){
 const x=slot==='door'?-20:-24,z=h.z+3.5*h.dir
 return [g,...g.foes].some(o=>o.hp&&Math.abs(o.p[0]-x)<1.18&&Math.abs(o.p[1]-z)<.48)
}
function barrierLimit(s,slot){return s[slot+'Board']?(s[slot+'Brace']?9:6):slot==='door'?3:2}
function barrierRemaining(s,slot){return s[slot]?0:Math.max(0,barrierLimit(s,slot)-(s[slot+'Wear']||0))}
function firEntry({h,slot,label}){
 const s=firState(h),inside=firInside(g.p)===h,door=slot==='door',board=slot+'Board',wear=slot+'Wear',brace=slot+'Brace'
 const blocked=firOccupied(h,slot),locked=door&&s.locked&&!inside
 const options=[['Step away',play]]
 const add=(title,ok,act,radius)=>options.push([title,ok?()=>{
  const wasOpen=s[slot];if(act()===false)return firEntry({h,slot,label});if(door&&wasOpen!==s[slot]&&/^(Open door|Close door|Unlock from inside)/.test(title))uiClip('door-creak','mp3');if(radius)firNoise(h,slot,radius)
  fieldLog(h.name+' · '+title);play()
 }:null])
 const workSafe=()=>firInside(g.p)===h&&firFocus()?.slot===slot&&!firOccupied(h,slot)&&shelterQuiet()
 const work=(title,materials,minutes,needed,fn)=>{
  const reason=!inside?'Work from inside':!workSafe()?'Clear the opening and area first':g.scrap<materials?'Need '+materials+' scrap':''
  if(needed())add(title+(reason?' · '+reason:''),!reason,()=>{
   if(!needed()||!workSafe()||g.scrap<materials)return false
   g.scrap-=materials;advanceField(minutes);fn()
  },12)
 }
 let state=s[slot]?'Open':locked?'Locked':'Closed'
 if(s[board]){
  state=s[brace]?'Reinforced':'Barricaded'
  add('Pull down boards',true,()=>{s[board]=false;s[brace]=false;s[slot]=true;s[wear]=0},9)
  if(inside){
   work('Repair boards · 1 scrap · 15 min',1,15,()=>s[board]&&s[wear]>0,()=>{s[wear]=0})
   work('Reinforce boards · 1 scrap · 20 min',1,20,()=>s[board]&&!s[brace],()=>{s[brace]=true})
  }
 }else{
  if(s[slot]){
   if(door?!s.doorBroken:!s.shattered)add(blocked?'Step clear to close':'Close '+slot,!blocked,()=>{s[slot]=false},4)
   else state=door?'Frame splintered':'Glass broken'
  }else if(door){
   const bar=locked&&readyWeapon()?.type==='bar'
   add(locked?bar?'Pry with crowbar':'Pry lock · 1 scrap':inside&&s.locked?'Unlock from inside':'Open door',!locked||bar||g.scrap>0,()=>{
    if(bar)wearDown(readyWeapon());else if(locked)g.scrap--
    s.locked=false;s.door=true
   },locked?10:3)
  }else{
   if(inside)add('Lift sash',true,()=>{s.window=true},3)
   add('Break glass · Loud',true,()=>{s.window=true;s.shattered=true},24)
  }
  if(inside){
   work(door?'Restore door · 2 scrap · 30 min':'Restore window · 2 scrap · 30 min',2,30,()=>door?s.doorBroken:s.shattered,()=>{
    if(door){s.doorBroken=false;s.locked=false}else s.shattered=false
    s[slot]=false;s[wear]=0;s[brace]=false
   })
   work('Repair '+slot+' · 1 scrap · 15 min',1,15,()=>!s[slot]&&s[wear]>0&&!(door?s.doorBroken:s.shattered),()=>{s[wear]=0})
   add(blocked?'Step clear to board up':'Board up · 1 scrap',!blocked&&g.scrap>0,()=>{
    g.scrap--;s[slot]=false;s[board]=true;s[brace]=false;s[wear]=0
   },12)
  }
 }
 const hint=locked?'A kitchen window faces the road.':s[board]?'Boards buy time. Removing them opens the gap and costs the wood.':s[slot]?'Walk through the opening.':inside?'Open Pack → House to settle in.':'Noise carries down the street.'
 show('entry','<small>'+h.name+' · '+state+'</small><h2>'+label+'</h2><p>'+hint+'</p><p>'+(s[slot]?'Gap open':barrierRemaining(s,slot)+'/'+barrierLimit(s,slot)+' hits remaining')+'</p><p>Scrap in pack · '+g.scrap+'</p>',options)
}
const lootLayout={shell:'loot-quick-shell',groups:[
 {title:'',kind:'quick-block',match:s=>s.startsWith('Take all supplies')||s==='Leave'||s==='Back to diner'},
 {title:'Individual supplies',kind:'near-block',match:s=>s.startsWith('Take ')},
 {title:'Other actions',kind:'secondary',match:()=>true}
]}
function lootSnapshot(stock){
 const counts=Object.fromEntries(Object.keys(goods).map(k=>[k,Math.max(0,Math.floor(Number(stock?.[k])||0))]))
 const total=Object.values(counts).reduce((a,b)=>a+b,0),weight=Object.entries(counts).reduce((a,[key,n])=>a+n*(key==='scrap'?2:1),0)
 return {counts,total,weight}
}
function quickLoot(stock,title,at,back,changed=()=>{}){
 const owner=g,f=lootSnapshot(stock),ready=()=>g===owner&&at()&&shelterQuiet()
 if(!f.total||!ready())return back()
 const after=loadUnits()+f.weight
 show('loot','<small>Scavenged supplies · '+safe(title)+'</small><h2>Take all supplies?</h2><p>'+inventory(f.counts)+'</p><div class="resource-stack"><strong>'+after+'</strong><span>Projected pack load / '+kitCapacity()+(after>kitCapacity()?' · Heavy pack':'')+'</span></div><p>This moves only the available ordinary supply counters. Special equipment stays in the container for separate inspection. The search has already been completed.</p>',[['Back to container',back],['Take all '+f.total+' supplies',()=>{
  if(!ready()||Object.keys(goods).some(k=>(stock[k]||0)!==f.counts[k]))return back()
  for(const [k,n] of Object.entries(f.counts))if(n){stock[k]-=n;g[k]=(g[k]||0)+n}
  changed();fieldLog('Recovered '+f.total+' loose supplies from '+safe(title)+'.');save();back()
 }]])
}
function firSearch({h,i}){
 const s=firState(h),stock=(s.stock??={})[i]??={...firLoot[h.id][i]}
 const actions=Object.keys(stock).filter(k=>stock[k]).map(k=>['Take '+goods[k].toLowerCase()+' · '+stock[k],()=>firTransfer(h,i,stock,g,k,()=>firSearch({h,i}))])
 if(!s.visited){s.visited=true;fieldLog(h.name+' · '+h.story)}
 save()
 show('loot','<small>'+h.name+' · Load '+loadUnits()+'/'+kitCapacity()+'</small><h2>'+firFurniture[i][4]+'</h2><p>'+(actions.length||kitIds('f'+h.id+i).length?h.story:'Picked clean.')+'</p>',[...actions,['Leave',play],
 ...findRows('f'+h.id+i,()=>firSearch({h,i})),
 ['Store supplies',()=>firStorage(h,i,stock)],
 ...(isCountySandbox()&&i===4&&(claimed(h)||s.worktable)?[['Work table · '+(s.worktable?'Ready':'Not fitted'),()=>houseWorkbenchMenu(h)]]:[]),
 ...(isCountySandbox()&&i===3&&(claimed(h)||s.bedding)?[['Prepared bed · '+(s.bedding?'Ready':'Not fitted'),()=>houseBeddingMenu(h)]]:[]),
 ...(isCountySandbox()&&i===1&&(claimed(h)||s.stove)?[['Cooking station · '+(s.stove?houseStoveLeft(h)+' min':'Not fitted'),()=>houseStoveMenu(h)]]:[]),
 ...([2,4].includes(i)?[['Move '+firFurniture[i][4].toLowerCase(),()=>movePiece(h,i)]]:[]),
 [claimed(h)?'Safehouse':'House',()=>houseMenu(h)],...(lootSnapshot(stock).total?[['Take all supplies',sameFirSearch(8+h.id*5+i)&&shelterQuiet()?()=>quickLoot(stock,firFurniture[i][4],()=>sameFirSearch(8+h.id*5+i)&&firState(h)?.stock?.[i]===stock,()=>firSearch({h,i}),()=>{if(i===2||i===4){s.revision=(s.revision||0)+1;h.key=null}}):null]]:[])],'',lootLayout)
}
// An infected with a recent observation can batter a barrier in reach.
// No target information is supplied by the house itself.
function firBreach(f,dt){
 if(!g.free||!f.alert||!f.seen||Math.abs(f.p[0]+22)>3.3||Math.abs(Math.abs(f.p[1])-4.5)>1.25)return false
 const h=firHomes[f.p[1]>0?1:0],s=firState(h),slot=f.p[0]>-22?'door':'window'
 const x=slot==='door'?-20:-24,z=h.z+3.5*h.dir
 if(!s||s[slot]||Math.abs(x-f.p[0])>.97||((f.seen[1]-z)*(f.p[1]-z)>0&&dist(f.seen,[x,z])>1.1))return false
 const wear=slot+'Wear',board=slot+'Board'
 f.angle=Math.atan2(f.p[0]-x,f.p[1]-z)
 f.pound=(f.pound||0)+dt
 f.uncoil=Math.max(0,1-Math.abs(.7-f.pound)*4)
 if(f.pound>=.85){
  f.pound=0;fx('impact',f);s[wear]=(s[wear]||0)+1
  if(s[wear]>=barrierLimit(s,slot)){
   s[board]=false;s[slot+'Brace']=false;s[slot]=true;s[wear]=0
   if(slot==='window')s.shattered=true
   else{s.locked=false;s.doorBroken=true}
   f.way=null;f.seen=[x,z+Math.sign(z-f.p[1])*1.1];f.checking=false
   fieldLog(h.name+' · The '+slot+' gave way.');save()
  }
 }
 return true
}
// Rebuild only when a surface changes. Sliding the camera does not create
// a new mesh unless it crosses a cutaway boundary.
// Table and dresser contents move with them. Build only on changes to
// the underlying inventory, using the existing house mesh.
function firSurface(h,s,i){
 const [a,b]=firPiece(s,i),bag=s.stock?.[i]||firLoot[h.id][i]
 const top=i===4?.98:1.1
 let n=0
 for(const key of Object.keys(goods))for(let j=0;j<bag[key];j++,n++){
  const along=i===4?(n%3-1)*.4:(n%6-2.5)*.29
  const across=i===4?(n<3?-.28:.27):(n<6?-.17:.17)
  const turn=i===2&&s.moved?.[2]
  const x=a-22+(turn?across:along),z=h.z+(b+(turn?along:across))*h.dir
  if(key==='food'){
   cylinder(x,z,top,.097,.21,0xa34a34,7)
   cylinder(x,z,top+.07,.098,.072,0xddc69e,7)
   cylinder(x,z,top+.21,.095,.012,0xb1aaa0,7)
  }else if(key==='water'){
   houseItem('water',x,z,top,.154,.154,.351)
  }else if(key==='kits'){
   houseItem('aid',x,z,top,.21,.26,.12)
  }else if(key==='parts'){
   box(x,z,top,.105,.2,.09,0xc7a675)
   for(let side of [-1,1])box(x,z+side*.08,top,.111,.045,.096,0x86928e)
  }else for(let t=0;t<3;t++)box(x,z,top+t*.05,.246,.2,.049,t===1?0x5c554a:0x918572)
 }
}
function firModel(h,s,cut){
 cursor=0
 const B=(x,z,y,w,d,l,k,material=0)=>box(x-22,h.z+z*h.dir,y,w,d,l,k,material)
 const wall=h.paint,trim=h.trim,wood=0x77503a,dark=0x29292a,wallMaterial=h.id===1?3:MAT.plaster
 B(0,0,.01,8.18,7.18,.14,0x524d43,h.id===1?MAT.mossBrick:0)
 for(let j=0;j<14;j++)for(const a of [-1,1])B(a*2,j*.49-3.18,.15,3.97,.481,.019,a<0?(j%2?0x978f77:0x8d886c):(j%2?0x825c42:0x906b4a),a>0?MAT.wornWood:MAT.oldFloor)
 B(2,3.96,.095,2.7,1.32,.09,wood)
 for(let j=0;j<6;j++)B(2,3.43+j*.21,.19,2.72,.199,.036,0xae8660)
 B(2,3.8,.23,1.28,.59,.016,0x483731)
 for(let a of [-1,1]){
  B(4*a,0,.16,.18,7.13,cut?.43:2.7,wall,a===1?MAT.weatherSiding:wallMaterial)
  B(0,2.33*a,.16,.13,2.38,cut?.69:2.7,0xb3926b,MAT.wallpaper)
  B(0,1.17*a,.16,.18,.15,cut?.81:2.7,wood)
 }
 B(0,-3.5,.16,8,.17,cut?.65:2.7,wall,h.id===1?MAT.weatheredTimber:MAT.peelingWall)
 for(const [x,w] of [[-3.51,1.03],[0,2],[3.51,1.03]])B(x,3.5,.16,w,.16,cut?.46:2.7,wall,wallMaterial)
 for(const slot of ['door','window']){
  const x=slot==='door'?2:-2
  if(!cut)B(x,3.5,2.4,2,.18,.46,wall,wallMaterial)
  for(const a of [-1,1])B(x+a,3.51,.16,.12,.24,cut?.65:2.3,trim)
  if(!cut)B(x,3.52,2.38,2.14,.25,.14,trim)
  if(!s[slot]){
   if(slot==='window'){
    B(x,3.5,.16,1.9,.15,.75,wall,wallMaterial)
    B(x,3.5,.91,2.12,.26,.09,trim)
    if(!cut){
     B(x,3.5,1,1.93,.065,1.37,0x324654)
     B(x,3.56,1,.06,.055,1.37,trim);B(x,3.56,1.65,2,.055,.05,trim)
     for(let j=0;j<5;j++)B(x-.8+j*.39,3.57,2.12,.26,.04,.19,0xae835e)
    }
   }else{
    B(x,3.5,.17,1.91,.12,cut?.84:2.22,0x503326)
    for(let a of [-1,1])B(x+a*.43,3.58,.32,.73,.05,cut?.51:1.82,0x875036)
    B(x+.68,3.65,.89,.12,.15,.12,0xddaf57)
   }
  }else if(slot==='window'&&s.shattered){
   for(let i=0;i<9;i++)B(x-.84+i*.21,3.32+.44*Math.sin(i*8),.18,.11,.09,.023,0xafe0db)
  }else if(slot==='door'&&!s.doorBroken)B(2.98,2.56,.18,.1,1.8,cut?.55:2.12,wood)
  if(s[slot+'Board']){
   for(let k=0;k<3;k++)B(x,3.7,.42+k*(cut?.28:.67),2.22,.14,.2,0xbb8150,k===1?MAT.plywood:MAT.boards)
   if(s[slot+'Brace'])for(const a of [-1,1])B(x+a*.66,3.83,.28,.14,.13,cut?.97:2.06,0x806040)
  }
 }
 // Enamel fridge, handles, cabinets and sink.
 houseItem('fridge',-24.92,h.z-2.81*h.dir,.17,1.44,.84,cut?1.19:2,h.dir===1?0:Math.PI)
 const kitchenCabinet=(h.id===1&&fifthFitted('interiors','painted_wooden_cabinet',-23.25,h.z-2.81*h.dir,.17,1.52,.84,.86,h.dir===1?0:Math.PI))||thirdFitted('interior','vintage_cabinet_01',-23.25,h.z-2.81*h.dir,.17,1.52,.84,.86,h.dir===1?0:Math.PI)
 if(!kitchenCabinet)B(-1.25,-2.81,.17,1.52,.84,.86,wood)
 B(-1.25,-2.81,1.03,1.62,.92,.07,0xd6c7a1,MAT.peelingWood)
 B(-1.4,-2.81,1.1,.79,.53,.025,0x4e6566)
 if(isCountySandbox()&&s.stove){
  B(-.72,-2.83,1.11,.44,.42,.12,0x555b56,MAT.paintedRust)
  cylinder(-22-.72,h.z-2.83*h.dir,1.23,.135,.035,0x262c2b,12)
  B(-.72,-2.59,1.15,.10,.05,.055,0x262b29)
 }

 if(!kitchenCabinet)for(let a of [-1,1]){
  B(-1.25+a*.4,-2.36,.29,.72,.05,.64,0x986948)
  B(-1.25+a*.13,-2.3,.61,.055,.07,.09,trim)

 }
 const [tx,tz]=firPiece(s,4)
 if(!thirdFitted('interior',h.id?'metal_office_desk':'dining_table',tx-22,h.z+tz*h.dir,.17,1.5,.94,.81,h.dir===1?0:Math.PI)){
  for(let a of [-1,1])for(let k of [-1,1])B(tx+a*.58,tz+k*.36,.17,.09,.09,.72,wood)
  B(tx,tz,.89,1.5,.94,.09,0xae885a)
 }
 B(tx-.19,tz,.98,.34,.29,.042,0xe1d4b1)
 firSurface(h,s,4);firSurface(h,s,2)
 if(isCountySandbox()&&s.worktable){
  B(tx-.46,tz+.22,.984,.35,.23,.045,0x684e37,MAT.weatheredTimber)
  B(tx-.46,tz+.22,1.028,.29,.18,.035,0x9d9884)
  beam([tx-.63-22,h.z+(tz+.28)*h.dir,1.08],[tx-.28-22,h.z+(tz+.28)*h.dir,1.08],.033,0x414945)
 }

 B(tx+.37,tz+.15,.98,.19,.2,.19,0xa95232)
 if(!fifthFitted('interiors',h.id?'painted_wooden_chair_02':'painted_wooden_chair_01',tx+.06-22,h.z+(tz+(s.moved?.[4] ? .34 : 1.04))*h.dir,.17,.58,.54,.87,h.dir===1?0:Math.PI))houseItem('stool',tx+.06-22,h.z+(tz+(s.moved?.[4] ? .34 : 1.04))*h.dir,.17,.72,.58,.38)
 const [dx,dz,dw,dd]=firPiece(s,2)
 const dresser=thirdFitted('interior',h.id?'drawer_cabinet':'wooden_bookshelf_worn',dx-22,h.z+dz*h.dir,.17,dw,dd,.93,h.dir===1?0:Math.PI)
 if(!dresser){B(dx,dz,.17,dw,dd,.93,wood)
 for(let i=0;i<3;i++){
  const front=(d,y,w,l,c)=>s.moved?.[2]?B(dx+d,dz,y,.09,w,l,c):B(dx,dz+d,y,w,.09,l,c)
  front(.48,.23+.28*i,1.87,.233,0x946445)
  front(.55,.32+.28*i,.19,.08,trim)
 }}
 // Existing table and cupboard surface objects remain physical scenery.
 thirdFitted('interior','book_encyclopedia_set_01',tx-.42-22,h.z+(tz+.1)*h.dir,.98,.26,.18,.17,h.dir===1?0:Math.PI)
 if(isCountySandbox()&&s.water){
  const x=-3.86,z=-1.56,y=.19
  B(x,z,y,.36,.59,.80,0x546967,MAT.paintedRust);B(x,z,y+.80,.41,.63,.06,0x2f4038)
  B(x+.20,z,y+.14,.035,.10,.55,0x233332)
  const fill=houseWaterCount(s)/houseWaterCap;if(fill>0)B(x+.22,z,y+.14,.025,.075,.55*fill,0x6ea9ad)
  if(s.water.filter)B(x+.05,z+.20,y+.83,.26,.19,.20,0x7e7361,MAT.paintedRust)
 }
 if(claimed(h)){
  B(3.12,1.01,.94,1.35,.44,.12,0xc29a61)
  B(3.12,1.01,1.06,1.3,.16,.016,0x65452e)
  for(let a of [-1,1])B(3.12+a*.42,1.01,1.06,.055,.44,.022,0x65452e)
  comfortProp('alarm_clock_01',3.12-22,h.z+1.01*h.dir,1.08,.16,h.dir===1?0:Math.PI)
 }
 // 17 Fir uses a sleeper sofa in the exact existing bed footprint.
 if(!(h.id===1&&thirdFitted('interior','sofa_02',3.12-22,h.z+.15*h.dir,.16,2.26,1.27,.84,Math.PI/2))){
  if(ensureComfort())comfortBed(3.12-22,h.z+.15*h.dir,.16,h.dir);else B(3.12,.15,.16,1.27,2.26,.46,wood)
  B(3.12,.15,.62,1.3,2.3,.21,0xd7c8a4)
  B(3.12,.53,.83,1.32,1.56,.11,h.id?0x597285:0x963d32)
  B(3.12,-.65,.83,.94,.47,.15,0xe7dabb)
 }
 if(isCountySandbox()&&s.bedding){B(3.12,.22,.95,1.22,1.48,.065,0x768776,MAT.carpet);for(const zz of [-.38,.14,.66])B(3.12,zz,1.015,1.18,.036,.018,0xa3ad90);B(3.12,-.64,1.0,.91,.40,.085,0xb5b4a0,MAT.carpet)}
 B(1.54,-.19,.176,1.27,3,.01,h.id?0x953f2e:0x496462,MAT.carpet)
 for(let j of [-1,1])B(1.54,-.19+j*1.32,.19,1.15,.065,.009,trim)
 if(!cut){
  for(let j=0;j<13;j++){
   const y=.23+j*.197
   for(const [x,w] of [[-3.5,.99],[0,1.96],[3.5,.99]])B(x,3.592,y,w,.038,.023,0x443d35)
  }
  for(let a of [-1,1]){
   B(a*4,3.55,.16,.18,.21,2.7,trim)
   B(a*4,0,2.78,.22,7.39,.15,trim)
   for(let j=0;j<10;j++)B(0,a*(3.88-j*.4),2.9+j*.142,8.79,.46,.18,j%2?0x413e3e:0x504b46,MAT.roof)
  }
  B(0,0,4.32,8.9,.35,.15,dark)
  B(-2.6,-1.8,2.9,.73,.83,1.47,0x803c32)
  B(-2.6,-1.8,4.36,.83,.92,.16,0x483735)
  B(0,3.68,1.96,.31,.21,.46,0xd5af69)
  B(0,3.68,2.4,.4,.35,.085,dark)
 }
 return mesh()
}
function drawFir(){
 if(!g?.free||Math.abs(g.p[0]+22)>38)return
 for(const h of firHomes){
  const s=firState(h)
  if(!s||!visible(-22,h.z,7))continue
  const near=(x,z)=>Math.abs(x+22)<4.6&&Math.abs(z-h.z)<4.15
  let cut=near(...g.p)
  for(let d=.5;!cut&&d<(offset?offset*ca:6);d+=.5)cut=near(cx+si*d,cz+co*d)
  const key=[cut,s.door,s.window,s.doorBroken,s.shattered,s.doorBoard,s.windowBoard,s.doorBrace,s.windowBrace,s.moved?.[2],s.moved?.[4],claimed(h),s.revision,ensureComfort(),!!ensureThird('interior')].join('/')
  if(h.key!==key||h.source!==s){
   h.source=s
   if(h.model)gl.deleteBuffer(h.model.b)
   h.model=firModel(h,s,cut);h.key=key
  }
  draw(h.model)
 }
}

function fieldVerb(){
 if(g.free?.cellarSession)return g.free.cellarSession.annex?'Annex':'Cellar'
 if(bodyDrag)return 'Release body'
 if(scouting)return 'Stop'
 const spot=firFocus();if(spot?.slot)return spot.label
 if(redPineDoorNear())return 'Diner door'
 const contact=countyContactNear();if(contact)return 'Talk to '+contact.def.name
 const door=countyDoorFocus();if(door)return 'Door'
 if(countyHatchFocus())return 'Side hatch'
 if(countyNoticeFocus())return 'Read notice'
 if(corpseFocus())return 'Search body'
 if(bodyFocus())return 'Body'
 if(spot)return spot.label
 const h=firInside(g.p);if(h)return claimed(h)?'Safehouse':'House'
 const room=countyRoomFocus();if(room)return 'Search '+room.r.fixtures[room.n][0].toLowerCase()
 if(countyRoomInterior())return 'Shelter'
 if(g.free.garageShutter?.installed&&garageShutterNear())return 'Shutter'
 if(vehicleNear())return 'Vehicle'
 if(countyDebrisNear())return 'Glass debris'
 if(wreckNear())return 'Abandoned car'
 if(serviceCoverNear())return 'Cover'
 if(forageNear())return 'Forage'
 if(atBox())return 'Crate'
 if(juneClose()||canTalk())return 'Talk'
 if(countyDogFieldReady())return 'Penny'
 const i=nearby()
 return i===0?'Diner':i>0?'Search':pileNear()?'Bundle':dist(g.p,[0,0])>38?'County':'Pack'
}
function fieldAction(){
 if(g.free?.cellarSession)return cellarMenu()
 if(bodyDrag){releaseBodyDrag(true);return}
 if(scouting){stopFieldSearch('Search cancelled');return}
 const spot=firFocus()
 if(spot?.slot)return firEntry(spot)
 if(redPineDoorNear())return redPineDoorMenu()
 const contact=countyContactNear();if(contact)return countyContactTalk()
 const door=countyDoorFocus();if(door)return countyDoorMenu(door)
 const hatch=countyHatchFocus();if(hatch)return countyHatchMenu(hatch)
 const noticeRoom=countyNoticeFocus();if(noticeRoom)return countyNoticeMenu(noticeRoom)
 const body=corpseFocus();if(body)return startCorpseSearch(body)
 const depleted=bodyFocus();if(depleted)return corpseLootMenu(depleted)
 if(spot)return startSearch(8+spot.h.id*5+spot.i)
 const h=firInside(g.p);if(h)return houseMenu(h)
 const room=countyRoomFocus();if(room)return startSearch(room.id)
 const shelter=countyRoomInterior();if(shelter)return countyRoomMenu(shelter)
 if(g.free.garageShutter?.installed&&garageShutterNear())return garageShutterMenu()
 if(vehicleNear())return vehicleMenu()
 const debris=countyDebrisNear();if(debris)return countyDebrisMenu(debris)
 if(wreckNear())return wreckMenu()
 if(serviceCoverNear())return serviceCoverMenu()
 if(forageNear())return forageMenu()
 if(atBox())return startSearch(-1)
 if(juneClose())return talkJune()
 if(canTalk())return trade()
 if(countyDogFieldReady())return countyPennyMenu()
 const i=nearby()
 if(i===0)return diner()
 if(i>0)return startSearch(i)
 if(pileNear())return groundView()
 if(dist(g.p,[0,0])>38)return county()
 fieldPack()
}
function trackIntake(type){
 if(!g?.free)return
 const b=g.free,day=dayNumber()
 if(b.nutrition?.day!==day)b.nutrition={day,kcal:0,protein:0,water:0,untracked:0}
 const n=b.nutrition,p=ABSENTFoodData.foods[type]
 if(!p){n.untracked++;return}
 const ratio=p.portionGrams/100
 n.kcal+=p.per100g.kcal*ratio;n.protein+=p.per100g.proteinG*ratio;n.water+=p.per100g.waterG*ratio
}
// One scroll surface with a fixed action dock, using the real survival ledger.
const fieldReportLayout={shell:'field-report-shell',groups:[{kind:'field-report-actions',match:()=>true}]}
function fieldReportMetric(label,value,unit='',warn=false){
 return '<div class="field-report-metric'+(warn?' caution':'')+'"><span>'+safe(label)+'</span><strong>'+safe(String(value))+(unit?'<small>'+safe(unit)+'</small>':'')+'</strong></div>'
}
function fieldReportHead(kicker,title,sub=''){
 return '<header class="field-report-head"><small>'+safe(kicker)+'</small><h2>'+safe(title)+'</h2>'+(sub?'<p>'+safe(sub)+'</p>':'')+'</header>'
}
function nutritionMenu(){
 const b=g.free,n=b.nutrition?.day===dayNumber()?b.nutrition:{kcal:0,protein:0,water:0,untracked:0}
 const weather=climateProfile(b.minutes),wet=Math.round(clothingWetness()),comfort=exposedComfort(b.minutes,clothingWetness(),worn('Head')?.type==='hat',!!worn('Torso')?.left),county=isCountySandbox(),sheltered=weatherSheltered(),cold=Math.round(strainLevel(b.coldStrain))
 const weatherStatus=sheltered?'Sheltered':comfort.cold?'Cold exposure':'Comfortable for now'
 const metrics=fieldReportMetric('Energy',Math.round(n.kcal),'kcal')+fieldReportMetric('Protein',Math.round(n.protein*10)/10,'g')+fieldReportMetric('Food / drink water',Math.round(n.water),'g')
 const environmental=fieldReportMetric('Seasonal estimate',Math.round(weather.temperature),'°C',!sheltered&&comfort.cold)+fieldReportMetric('Clothing wetness',wet,'%',wet>=50)
 const coldRow=county?'<div class="field-report-row'+(cold>=50?' caution':'')+'"><strong>Cold strain '+cold+'%</strong><span>'+(cold>=50?'Find warmth and dry clothes':cold?'Dry off and warm up':'No current cold strain')+'</span></div>':''
 const heat=county&&shelterHeatMinutes(b)>0?'<p class="field-report-hint">Warm sealed shelter '+Math.ceil(shelterHeatMinutes(b))+' min left.</p>':''
 const windCooling=county&&comfort.wind>.05?'<p class="field-report-hint">Exposed wind cooling · '+comfort.wind.toFixed(1)+'° fictional comfort'+(worn('Torso')?.left?' · Oilskin reduces it':'')+'</p>':''
 const soundHint=county?fieldSurfaceSoundHint():''
 const ground=county?'<section class="field-report-card"><h3>Outside conditions</h3><div class="field-report-row"><strong>'+safe(countyWindText(b))+'</strong></div>'+windCooling+'<div class="field-report-row"><strong>'+safe(roadMoistureLabel(b.minutes))+'</strong><span>'+Math.round(groundMoisture(b.minutes)*100)+'% surface moisture</span></div>'+(soundHint?'<p class="field-report-hint">'+safe(soundHint)+'</p>':'')+(openBleeding(b)?'<p class="field-report-hint caution">Active bleeding may be noticed by nearby downwind infected in open air.</p>':'')+(rainMaskAt(b.minutes)>.3?'<p class="field-report-hint">Heavy rain can mask some outdoor movement sounds. Nearby infected and direct sightings remain dangerous.</p>':'')+'<details><summary>Ground and footwear</summary><p>Roads can stay damp after rain; exposed soft ground is slower when wet. Roads, paths and covered floors keep normal pace. Intact rubber work boots reduce the soft-ground penalty.</p></details></section>':''
 const body='<div class="field-report-body"><section class="field-report-card"><h3>Current exposure</h3><div class="field-report-grid">'+environmental+'</div><div class="field-report-row'+(!sheltered&&comfort.cold?' caution':'')+'"><strong>'+weatherStatus+'</strong><span>Month '+weather.month+' · '+(weather.wet?'Wet pattern':'Drier pattern')+'</span></div>'+coldRow+heat+'<details><summary>Clothing and shelter</summary><p>Oilskin reduces wetting; shelter dries clothing.'+(county?' Shelter, dry clothes and warmth help recover from fictional cold strain.':'')+'</p></details></section><section class="field-report-card"><h3>Recorded provisions today</h3><div class="field-report-grid three">'+metrics+'</div>'+(n.untracked?'<p class="field-report-hint">'+n.untracked+' untracked servings</p>':'')+'<details><summary>About these figures</summary><p>Modelled fixed generic food portions from public USDA data. Hunger and thirst bars remain the gameplay authority. This is not personal nutrition advice.</p></details></section>'+ground+'</div>'
 show('pack',fieldReportHead('Blackwater · Day '+dayNumber(),'Field nutrition and weather',clockLabel(b.minutes)+' · '+weatherStatus)+body,[['Back to pack',fieldPack],...(county?[['Weather window · Next 3 hours',weatherOutlookMenu]]:[]),['Resume',play]],'',fieldReportLayout)
}
// Practice is earned only by successfully completing existing finite tasks.
// Old saves begin untrained; no retroactive reward or extra stock.
const fieldSkillNames={workbench:'Handwork',fishing:'Fishing',cooking:'Cookery'}
const countySkillNames={...fieldSkillNames,scavenging:'Scavenging',gardening:'Gardening'}
const countyCareers={none:['Untrained survivor',''],trade:['Tradesperson','workbench'],store:['Store worker','scavenging'],garden:['Gardener','gardening'],cook:['Cook','cooking'],angler:['Angler','fishing']}
function availableSkills(){return isCountySandbox()?countySkillNames:fieldSkillNames}
function career(){return countyCareers[g?.free?.career]||countyCareers.none}
function skillExperience(key){return skillCount(key)+(isCountySandbox()&&career()[1]===key?5:0)}
function skillFactor(key){const n=skillExperience(key);return n>=12?.8:n>=5?.9:1}
function searchPracticeKey(i){return i<0?'box:'+here().key:'container:'+i}
function awardSearchPractice(key){if(!isCountySandbox())return;const b=g.free,old=Array.isArray(b.searchedPractice)?b.searchedPractice:[];if(old.includes(key)||old.length>=128)return;b.searchedPractice=[...old,key];trainFieldSkill('scavenging')}
function harvestMinutes(){return isCountySandbox()?skillMinutes('gardening',gardenGloves()?5:10):gardenGloves()?5:10}
function skillCount(key,b=g?.free){const n=b?.skills?.[key];return Number.isInteger(n)?Math.max(0,Math.min(20,n)):0}
function skillRank(key){const n=skillExperience(key);return n>=12?'Competent':n>=5?'Practised':'Learning'}
function skillMinutes(key,base){const n=skillExperience(key);return Math.max(1,base-(n>=12?Math.floor(base*.2):n>=5?Math.floor(base*.1):0))}
function trainFieldSkill(key){if(!g?.free||!Object.prototype.hasOwnProperty.call(availableSkills(),key))return;const b=g.free,next=Math.min(20,skillCount(key,b)+1);b.skills={...Object.fromEntries(Object.keys(availableSkills()).map(k=>[k,skillCount(k,b)])),[key]:next}}
function fieldSkillsMenu(){
 const lines=Object.entries(availableSkills()).map(([key,name])=>'<p><strong>'+name+' · '+skillRank(key)+'</strong><br>'+skillCount(key)+' recorded tasks · '+(isCountySandbox()&&career()[1]===key?'Background familiarity · ':'')+(skillExperience(key)>=12?'20% time saving':skillExperience(key)>=5?'10% time saving':'No time saving yet')+'</p>').join('')
 show('pack','<small>Survivor · Practice</small><h2>Learn by doing</h2><p>'+(isCountySandbox()?'Background: '+career()[0]+'. Successful searches of distinct containers and actual garden harvests now build experience as well. ':'')+'Record successful workbench projects, fish catches and fish preparation. Five tasks improve familiarity; twelve improve technique. Whole-minute time savings are rounded down. Costs, outputs, stock, injuries and safety checks remain unchanged.</p>'+lines,[['Back to pack',fieldPack]])
}
let packFilterOwner=null,packFilterQuery='',packFilterKind='All'
function resetPackFilter(){packFilterOwner=g;packFilterQuery='';packFilterKind='All'}
const packKinds=['All','Food','Water','Care','Tools','Clothes','Materials','Packs']
function packKind(type){const kind=patterns[type][1];return kind==='Weapon'?'Tools':kind==='Back'?'Packs':['Head','Torso','Feet'].includes(kind)?'Clothes':kind}
function packStackArt(key){
 return itemThumbnail(key)||(ABSENTUI.filled[key]?'<svg viewBox="0 0 512 512" aria-hidden="true" fill="currentColor">'+ABSENTUI.filled[key]+'</svg>':key==='parts'?'<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="11" y="12" width="22" height="20" rx="3" fill="#c69d59"/><rect x="17" y="4" width="4" height="10" fill="#cbd2ca"/><rect x="25" y="4" width="4" height="10" fill="#cbd2ca"/><path d="M16 22h12M19 17l7 10" stroke="#5d4730" stroke-width="2"/></svg>':'<span class="empty-slot" aria-hidden="true">•</span>')
}
// Actual ownership and the existing load formula; no automatic discard.
function packWeightRows(b=g.free){
 const k=b.kit,rows=[]
 for(const key of Object.keys(goods)){const amount=g[key]||0;if(amount>0)rows.push({id:'stack:'+key,key,name:goods[key],weight:amount*(key==='scrap'?2:1),amount,slot:null,goal:packGoalValue(key,b)})}
 for(const id of orderedPack()){
  const o=k.items[id],p=patterns[o.type]
  if(o.place==='pack'&&p[2]>0)rows.push({id,name:p[0],weight:p[2],slot:slots11.find(a=>k.slots[a]===id)||null,amount:1,goal:0,type:o.type})
 }
 return rows.sort((a,c)=>c.weight-a.weight||a.name.localeCompare(c.name)||a.id.localeCompare(c.id))
}
function packMaintenanceRows(b=g.free){
 const k=b.kit
 return orderedPack().map(id=>{const o=k.items[id],p=patterns[o.type];if(!p[3]||p[1]==='Care'||o.left>=p[3])return null
  const slot=slots11.find(a=>k.slots[a]===id)||null,ratio=Math.max(0,o.left)/p[3]
  return {id,name:p[0],left:o.left,max:p[3],slot,ratio,critical:!!slot&&ratio<=.25}
 }).filter(Boolean).sort((a,c)=>Number(c.critical)-Number(a.critical)||Number(!!c.slot)-Number(!!a.slot)||a.ratio-c.ratio||a.name.localeCompare(c.name))
}
function packCapacityOptions(b=g.free){
 const k=b.kit,load=loadUnits()
 return orderedPack().filter(id=>patterns[k.items[id].type][1]==='Back').map(id=>{
  const o=k.items[id],p=patterns[o.type],capacity=o.left>0?p[4]:5
  return {id,name:p[0],capacity,excess:Math.max(0,load-capacity),current:k.slots.Back===id,usable:o.left>0,left:o.left,max:p[3]}
 }).sort((a,c)=>Number(c.current)-Number(a.current)||c.capacity-a.capacity||c.left-a.left)
}
function packReviewCapacityQuote(row){
 const b=g.free,k=b.kit,o=k.items[row.id],owner=g,again=packReviewMenu
 if(!o||!slotEligible(o,'Back'))return again()
 const capacity=packCapacityOptions(b).find(q=>q.id===row.id),quotedLoad=loadUnits(),quotedOld=kitCapacity()
 if(!capacity||capacity.current)return again()
 show('gear','<small>Pack · Actual carrying capacity</small><h2>Equip '+safe(capacity.name)+'?</h2><p>Load stays '+loadUnits()+'. Capacity '+kitCapacity()+' → '+capacity.capacity+' · '+(capacity.excess?'Heavy by '+capacity.excess:'Within capacity')+'.</p><p>The current pack stays in your inventory. A worn-out bag falls back to five capacity. This action does not discard or create supplies.</p>',[['Back to pack review',again],['Equip this backpack',()=>{
  if(g!==owner||g.free!==b||k.items[row.id]!==o||!slotEligible(o,'Back'))return again()
  if(loadUnits()!==quotedLoad||kitCapacity()!==quotedOld||JSON.stringify(packCapacityOptions(b).find(q=>q.id===row.id))!==JSON.stringify(capacity))return packReviewCapacityQuote(row)
  fitItem(row.id,'Back');again()
 }]])
}
function packReviewMenu(){
 if(!isCountySandbox())return fieldPack()
 const b=g.free,load=loadUnits(),capacity=kitCapacity(),weight=packWeightRows(b),maintenance=packMaintenanceRows(b),bags=packCapacityOptions(b),owner=g
 const rows=[['Back to pack',fieldPack],['Resume',play]],valid=()=>g===owner&&g.free===b
 for(const q of weight)rows.push(['Load · '+safe(q.name)+'<small>'+q.weight+' load'+(q.amount>1?' · '+q.amount+' units':'')+(q.slot?' · Equipped '+safe(q.slot):q.goal?' · Goal '+q.goal:'')+'</small>',()=>{if(!valid())return fieldPack();if(q.key)return stackMenu(q.key,'Review');return itemMenu(q.id,'Review')}])
 for(const q of maintenance)rows.push(['Condition · '+safe(q.name)+'<small>'+q.left+'/'+q.max+(q.slot?' · '+safe(q.slot):' · In pack')+(q.critical?' · Critical wear':'')+'</small>',()=>valid()?itemMenu(q.id,'Review'):fieldPack()])
 for(const q of bags)rows.push(['Backpack · '+safe(q.name)+'<small>'+q.capacity+' capacity · '+(q.excess?'Heavy by '+q.excess:'Within capacity')+(q.current?' · Worn':'')+(q.usable?'':' · Broken')+'</small>',valid()&&q.usable&&!q.current?()=>packReviewCapacityQuote(q):null])
 const cards='<div class="base-summary"><div><small>Load</small><strong>'+load+'</strong></div><div><small>Capacity</small><strong>'+capacity+'</strong></div><div><small>Over capacity</small><strong>'+Math.max(0,load-capacity)+'</strong></div></div>'
 show('pack','<small>Survivor · Actual carried gear</small><h2>Pack review</h2>'+cards,rows,'',{shell:'pack-review-shell',tabs:true,groups:[
  {title:'Weight',kind:'cold-take',match:s=>s.startsWith('Load ·'),intro:'<p>Heaviest actual carried items and stacks first. Equipped pieces and selected resource goals are marked; nothing is dropped automatically.</p>'},
  {title:'Condition',kind:'cold-store',match:s=>s.startsWith('Condition ·'),intro:maintenance.length?'<p>Damaged gear, most critical equipped items first. Select an item to use its existing repair actions.</p>':'<p>No damaged durable equipment carried.</p>'},
  {title:'Backpacks',kind:'cold-settings',match:s=>s.startsWith('Backpack ·'),intro:bags.length?'<p>Compare actual carrying capacity at the current load. Broken bags fall back to five capacity; old bags remain carried when you equip another.</p>':'<p>No backpack carried. Base capacity is five.</p>'},{dock:true,match:()=>true}]})
}
function packItemRows(){
 const k=g.free.kit
 const card=(id,kind,name,detail,art)=>'<span class="pack-item" data-pack-key="'+safe(id)+'" data-kind="'+safe(kind)+'" data-name="'+safe(name)+'" data-detail="'+safe(detail)+'">'+art+'<strong>'+safe(name)+'</strong><small>'+safe(detail)+'</small></span>'
 const stacks=Object.keys(stackGroups).filter(key=>g[key]>0).map(key=>[card('stack:'+key,stackGroups[key],goods[key],g[key]+' carried',packStackArt(key)),()=>stackMenu(key,'Pack')])
 const gear=orderedPack().map(id=>{const o=k.items[id],p=patterns[o.type],slot=slots11.find(a=>k.slots[a]===id);return [card(id,packKind(o.type),p[0],(slot||'In pack')+' · '+kitHint(o),itemThumbnail(o.type)||itemIcon(o.type)),()=>itemMenu(id,'Pack')]})
 return [...stacks,...gear]
}
function packFilterMarkup(){
 return '<div class="pack-filter"><label>Find item<input id="packFind" aria-label="Find item" type="search" maxlength="80" placeholder="Search carried items" value="'+safe(packFilterQuery)+'"></label><label>Category<select id="packKind" aria-label="Category">'+packKinds.map(kind=>'<option'+(kind===packFilterKind?' selected':'')+'>'+kind+'</option>').join('')+'</select></label><div class="pack-filter-status"><p class="pack-result" id="packResult" aria-live="polite"></p><button type="button" id="packClear" hidden>Clear filters</button></div></div>'
}
function attachPackFilter(){
 const search=$('packFind'),kind=$('packKind'),result=$('packResult'),clear=$('packClear')
 if(!search||!kind||!result||!ui.querySelectorAll)return
 const cards=[...ui.querySelectorAll('.pack-item')],owner=g
 const update=()=>{
  if(g!==owner||$('packFind')!==search)return
  packFilterQuery=search.value.trim().slice(0,80);packFilterKind=packKinds.includes(kind.value)?kind.value:'All'
  const pool=cards.filter(card=>packFilterKind==='All'||card.dataset.kind===packFilterKind)
  const matches=packFilterQuery?new Set(ABSENTLib.searchItems(pool.map(card=>({id:card.dataset.packKey,name:card.dataset.name,kind:card.dataset.kind,detail:card.dataset.detail})),packFilterQuery)):new Set(pool.map(card=>card.dataset.packKey))
  for(const card of cards)card.closest('button').hidden=!matches.has(card.dataset.packKey)
  result.textContent=matches.size+' of '+cards.length+' carried item'+(cards.length===1?'':'s')+(matches.size?'':'. No matching items.');if(clear)clear.hidden=!packFilterQuery&&packFilterKind==='All'
 }
 const changed=()=>{update();const body=ui.querySelector?.('.pack-shell .tab-body');if(body)body.scrollTop=0;packScrollByTab.set(0,0)}
 search.oninput=changed;search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();changed()}}
 kind.onchange=changed;if(clear)clear.onclick=()=>{if(g!==owner||$('packFind')!==search)return;search.value='';kind.value='All';changed()}
 update()
}
function slotEligible(o,slot){
 if(!o||o.place!=='pack'||g.impact)return false
 const p=patterns[o.type],group=p[1]
 return (!p[3]||o.left>0)&&!expired(o)&&(group===slot||group==='Weapon'&&['Main','Off hand'].includes(slot)||['Care','Food'].includes(group)&&slot==='Belt')
}
function slotPicker(slot,returnTo=null,backLabel='Back to equipment',guard=null){
 const back=returnTo||(()=>{panelTabs['pack-shell']=1;fieldPack()})
 if(!slots11.includes(slot)||guard&&!guard())return back()
 const k=g.free.kit,ids=orderedPack().filter(id=>slotEligible(k.items[id],slot))
 const rows=[[backLabel,back],['Resume',play],...ids.map(id=>{const o=k.items[id],p=patterns[o.type];return ['Equip '+p[0],()=>{if(guard&&!guard())return back();if(k.items[id]!==o||!slotEligible(k.items[id],slot))return slotPicker(slot,returnTo,backLabel,guard);fitItem(id,slot);back()}]})]
 show('gear','<small>Equipment · '+safe(slot)+'</small><h2>Choose equipment</h2><p>'+(ids.length?'Choose an item already in your pack. The item remains your property.':'No usable carried item fits this slot yet.')+'</p>',rows)
}
function packSlotRows(){
 const k=g.free.kit
 return slots11.map(slot=>{const id=k.slots[slot],o=k.items[id];return ['<span class="pack-slot">'+(o?itemThumbnail(o.type)||itemIcon(o.type):'<span class="empty-slot" aria-hidden="true">+</span>')+'<small>'+slot+'</small><strong>'+(o?kitLabel(slot):'Choose item')+'</strong></span>',o?()=>itemMenu(id,'Pack'):()=>slotPicker(slot)]})
}
function foodClockRows(b=g.free){
 if(!isCountySandbox()||!b?.kit)return []
 return Object.entries(b.kit.items).filter(([_,o])=>o?.place==='pack'&&patterns[o.type]?.[1]==='Food'&&Number.isFinite(o.until)&&o.until>0)
 .map(([id,o])=>({id,o,name:patterns[o.type][0],left:o.until-b.minutes,raw:o.type==='fishRaw',belt:b.kit.slots.Belt===id})).sort((a,c)=>a.left-c.left||a.id.localeCompare(c.id))
}
function foodClockReady(row,b){
 return g.free===b&&b.kit.items[row.id]===row.o&&row.o.place==='pack'&&!expired(row.o)&&!row.raw&&!useReason(row.o)
}
function foodClockEat(row,b){
 if(foodClockReady(row,b))kitUse(row.id)
 foodClockMenu()
}
function foodClockDiscard(b,records){
 if(g.free!==b||!records.length||records.some(row=>b.kit.items[row.id]!==row.o||row.o.place!=='pack'||!expired(row.o)))return foodClockMenu()
 for(const row of records){unclip(row.id);delete b.kit.items[row.id]}
 recalcKit();fieldLog('Discarded '+records.length+' spoiled carried food portion'+(records.length===1?'':'s')+'.');save();foodClockMenu()
}
function foodClockDiscardQuote(b,records){
 if(g.free!==b)return foodClockMenu()
 show('gear','<small>Pack · Spoiled food</small><h2>Discard '+records.length+' spoiled portion'+(records.length===1?'':'s')+'?</h2><p>'+records.map(row=>safe(row.name)).join(' · ')+'</p><p>Only these exact expired carried records will be removed. Fresh or stored food stays in place. This does not provide any resources.</p>',[['Back to food clock',foodClockMenu],['Discard '+records.length+' spoiled portions',()=>foodClockDiscard(b,records)]])
}
// The pack discovers only the actual station at the survivor's present
// location, never searches for hidden sites or transfers food remotely.
function localFishStation(){
 if(!isCountySandbox()||g.free.cellarSession)return null
 const b=g.free,h=firInside(g.p),r=countyRoomInterior(),minutes=skillMinutes('cooking',20)
 if(r){
  const powered=m=>countyStovePowered(r,m,b)
  const reason=!r.roofed?'Roof is not sheltered':!countyStoveNear(r)?'Approach the right-wall stove':!countyStoveSecure(r,b)?'Secure the door and hatch':!shelterQuiet()?'Clear nearby danger':!b.countyStoves?.[r.site]?'Fit the road stove first':!powered(minutes)?'Not enough active stove heat':''
  return {key:'road:'+r.site,name:r.name,room:r,house:null,powered,reason}
 }
 if(h){
  const powered=m=>g.free===b&&houseCookAccess(h)&&houseStovePowered(h,m)
  const reason=!houseCookNear(h)?'Approach the cooking counter':!shelterQuiet()?'Clear nearby danger':!firState(h)?.stove?'Fit the portable stove first':!powered(minutes)?'Not enough active stove heat':''
  return {key:'home:'+h.name,name:h.name,room:null,house:h,powered,reason}
 }
 if(nearby()===0){const powered=()=>g.free===b&&nearby()===0&&shelterQuiet();return {key:'diner',name:'Red Pine',room:null,house:null,powered,reason:powered()?'':'Clear nearby danger'}}
 return null
}
function fishPackDetail(id,o,back,backLabel='Back to item'){
 const owner=g,b=g.free,k=b.kit,station=localFishStation(),minutes=skillMinutes('cooking',20)
 const current=()=>g===owner&&g.free===b&&k.items[id]===o&&o.place==='pack'&&o.type==='fishRaw'&&!expired(o)
 if(!current())return back()
 const readiness=()=>{
  const now=localFishStation()
  if(!current()||!station||!now||now.key!==station.key)return 'No local cooking station'
  return now.reason||(!now.powered(minutes)?'Not enough active stove heat':g.water<1?'Need one clean water':o.until<=b.minutes+minutes?'Fish will spoil before cooking finishes':!canAffordRest(minutes)?'Eat or drink first':'')
 }
 const reason=readiness(),open=()=>{const now=localFishStation();return !!(current()&&station&&now?.key===station.key&&!now.reason&&now.powered(skillMinutes('cooking',20)))}
 show('gear','<small>Pack · Cooking required</small><h2>'+safe(patterns[o.type][0])+'</h2><p>'+kitHint(o)+' · Not ready to eat.</p><p>Local station · '+(station?safe(station.name):'None')+'<br>'+'Clean water '+g.water+' · Cooking '+minutes+' min</p>'+(reason?'<p>'+safe(reason)+'</p>':'<p>One carried bottle · '+timePreview(minutes)+'</p>'),[
  [backLabel,back],['Cook this fish · '+minutes+' min',reason?null:()=>{if(readiness()||skillMinutes('cooking',20)!==minutes)return fishPackDetail(id,o,back,backLabel);fishCookingStep(b,id,o,minutes);fieldLog('Cooked the fish at '+station.name+'.');save();back()}],
  ['Open local cooking station',open()?()=>{if(!open())return fishPackDetail(id,o,back,backLabel);cookFish(station.house,station.room,back)}:null],['Resume',play]])
}
function foodClockRawInfo(b,row){
 if(g.free!==b||b.kit.items[row.id]!==row.o||row.o.place!=='pack'||expired(row.o))return foodClockMenu()
 fishPackDetail(row.id,row.o,foodClockMenu,'Back to food clock')
}
function foodClockMenu(){
 if(!isCountySandbox())return fieldPack()
 const b=g.free,records=foodClockRows(b),spoiled=records.filter(row=>row.left<=0),raw=records.filter(row=>row.left>0&&row.raw),fresh=records.filter(row=>row.left>0&&!row.raw),next=fresh.find(row=>!row.belt&&foodClockReady(row,b)),rows=[['Back to pack',fieldPack],['Resume',play]]
 const desc=row=>row.name.toLowerCase()+' · '+kitHint(row.o)+(row.belt?' · Belt':'')
 if(next)rows.push(['Eat next · '+desc(next),()=>{if(foodClockRows(b).find(row=>row.left>0&&!row.raw&&!row.belt&&foodClockReady(row,b))?.id===next.id)foodClockEat(next,b);else foodClockMenu()}])
 for(const row of fresh)rows.push(['Eat '+desc(row),foodClockReady(row,b)?()=>foodClockEat(row,b):null])
 for(const row of raw)rows.push(['Needs cooking · '+desc(row),()=>foodClockRawInfo(b,row)])
 for(const row of spoiled)rows.push(['Discard spoiled '+desc(row),()=>foodClockDiscardQuote(b,[row])])
 if(spoiled.length>1)rows.push(['Discard all '+spoiled.length+' spoiled portions',()=>foodClockDiscardQuote(b,spoiled)])
 const cards='<div class="base-summary"><div><small>Ready to eat</small><strong>'+fresh.length+'</strong></div><div><small>Needs cooking</small><strong>'+raw.length+'</strong></div><div><small>Spoiled</small><strong>'+spoiled.length+'</strong></div><div><small>Sealed meals</small><strong>'+g.food+'</strong></div></div>'
 show('gear','<small>Pack · Perishable food</small><h2>Food clock</h2>'+cards+'<details class="base-context"><summary>Use the shortest freshness first</summary><p>Only actual carried food with a freshness deadline is listed, earliest expiry first. Eat next skips the emergency belt item, raw fish, spoiled food and items you cannot use. Select the individual item if you want to eat it instead. Stored food and sealed meals remain separate.</p></details>',rows,'',{shell:'food-clock-shell',tabs:true,groups:[{title:'Eat',kind:'cold-take',match:s=>s.startsWith('Eat '),intro:fresh.length?'':'<p>No fresh ready-to-eat food carried.</p>'},{title:'Cook',kind:'cold-store',match:s=>s.startsWith('Needs cooking'),intro:raw.length?'':'<p>No fresh raw food carried.</p>'},{title:'Spoiled',kind:'cold-settings',match:s=>s.startsWith('Discard '),intro:spoiled.length?'':'<p>No spoiled food carried.</p>'},{dock:true,match:()=>true}]})
}
// Consume one actual owned provision without unexpectedly leaving the
// county inventory. Keep legacy behavior, exact nutrition and need values.
let packUseFeedback=null
function packConsume(owner,key){
 if(g!==owner||!g.free||!['food','water'].includes(key))return
 const need=key==='food'?'hunger':'thirst'
 if(g[key]<1||g[need]<1)return fieldPack()
 const before=g[need]
 g[key]--;trackIntake(key==='food'?'tin':'water');g[need]=Math.max(0,before-65)
 if(!isCountySandbox())return play()
 packUseFeedback={owner,text:(key==='food'?'Ate one meal':'Drank one bottle')+' · '+(need==='hunger'?'Hunger ':'Thirst ')+Math.floor(g[need])+'% · '+g[key]+' left'}
 save();fieldPack()
}
// One direct field-tab action to the same declared home approach used
// by the existing first-day plan. Never starts walking or claims shelter.
// A remote survivor can open the existing Four Corners route quote
// directly from Field. This is not a local walking mark or automatic trip.
function fieldCountyReturnTarget(){
 if(!isCountySandbox()||g.free.cellarSession||dist(g.p,[0,0])<=38)return null
 const h=firHomes.find(claimed),p=districts[0].slice(0,2)
 return {name:h?h.name:'Red Pine Diner',district:districts[0][2],direct:dist(g.p,p)}
}
function fieldCountyReturnRows(owner=g){
 const target=fieldCountyReturnTarget()
 return target?[['Plan county return · '+(target.direct/1000).toFixed(2)+' km',()=>{
  if(g!==owner||!fieldCountyReturnTarget())return fieldPack()
  travel(0)
 }]]:[]
}
function fieldResupplyRows(owner=g){
 const b=g.free
 if(!restockAccess(b)||!packGoalFacts(b).some(q=>q.target&&q.missing))return []
 return [['Resupply from locker',()=>{if(g!==owner||!restockAccess(b))return fieldPack();restockMenu(fieldPack,'Back to pack')}]]
}
function fieldHomeRouteRows(owner=g){
 const target=fieldReturnTarget()
 if(!target)return []
 if(target.marked)return [['Clear home route',()=>{
  if(g===owner&&g.free.localWalk===target.id){clearLocalWalk();save()}fieldPack()
 }]]
 return [['Mark home route · '+target.direct+' m',()=>{
  if(g!==owner)return fieldPack()
  const now=fieldReturnTarget();if(!now||now.id!==target.id)return fieldPack()
  selectLocalWalk(now.id,...now.p,now.label)
 }]]
}
function fieldPack(){
 packScrollSession();if(packFilterOwner!==g)resetPackFilter()
 const b=g.free,owner=g,h=firInside(g.p),loc=pileNear(),state=kitStatus()
 const condition='<div class="field-condition"><h3>Survivor status</h3>'+(isCountySandbox()?'<p>'+staminaReviewText()+'</p><p>'+tensionHint()+'<br><small>Quiet shelter and rest help recovery. Fictional field condition.</small></p><p>Field grime '+Math.round(fieldGrime())+'%'+(fieldGrime()>=25?' · Visible clothing dirt':'')+'</p>':'')+'<p>Main · '+kitLabel('Main')+'<br>Off hand · '+kitLabel('Off hand')+(state?'<br>'+state:'')+(g.free.fatigue>=70?'<br>Fatigued · slower stamina recovery':'')+(conditionName()?'<br>'+conditionName()+' · Slower movement · Maximum stamina '+needLimits().cap+' / 100. '+(isCountySandbox()&&(openBleeding()||strainLevel(b.bloodLoss)>=20)?'Treat bleeding and allow recovery time; address other needs as well.':/cold/i.test(conditionName())?'Rest in shelter and warm up to recover.':'Eat and drink to recover.'):'')+'</p><p>'+(heavy()?'Heavy load slows you and costs stamina. ':'')+runStatus(b)+(footingText()?'<br>'+footingText():'')+(rawBottles().length?'<br>Untreated water · '+rawBottles().length:'')+(b.rations?.enabled?'<br>'+rationStatus(b):'')+(b.len||b.lenLeft?'<br>'+residentStatus(b):'')+(b.bed?.crop?'<br>'+bedState():'')+'</p></div>'
 const groups=packLayout.groups.flatMap(group=>{
  if(group.kind==='more-tab'&&isCountySandbox())return [{title:'Field',kind:'field-tab',match:s=>/^(Penny ·|Journal$|First day plan$|Supply ledger$|Pack goals ·|Mark home route ·|Clear home route$|Plan county return ·|Resupply from locker$|Garden outlook$)/.test(s),note:'Routes, journal, supplies and companion.'},group]
  return [group]
 })
 const homeRoute=fieldReturnTarget(),countyReturn=fieldCountyReturnTarget(),fieldIntro=homeRoute?'<p class="base-context"><strong>'+safe(homeRoute.name)+'</strong> · '+homeRoute.direct+' m direct'+(homeRoute.marked?' · Marked':'')+'<br><small>Remembered return guide, not a safety guarantee.</small></p>':countyReturn?'<p class="base-context"><strong>'+safe(countyReturn.name)+'</strong> · '+safe(countyReturn.district)+' '+(countyReturn.direct/1000).toFixed(2)+' km direct<br><small>Open the county return quote to check time, needs and companion before departure.</small></p>':''
 const layout={...packLayout,groups:groups.map(group=>group.kind==='items-tab'?{...group,intro:(isCountySandbox()&&packUseFeedback?.owner===g?'<p class="base-context" role="status">'+packUseFeedback.text+'</p>':'')+packFilterMarkup()}:group.kind==='condition-tab'?{...group,intro:condition}:group.kind==='field-tab'?{...group,intro:fieldIntro}:group)}
 show('pack','<div class="pack-heading"><small>Day '+dayNumber()+' · '+time()+' / '+g.name+'</small><h2>Survivor pack</h2><span>'+kitLabel('Back')+'</span></div>'+fieldSummary(false),[
 ['Resume',play],...(b.cellarSession?[['Cellar ladder',cellarMenu]]:[]),['Detailed inventory',openGear],...(isCountySandbox()&&foodClockRows(b).length?[['Food clock · '+foodClockRows(b).length+' portions',()=>{panelTabs['food-clock-shell']=0;foodClockMenu()}]]:[]),[loc?'Ground · Pick up':'Ground · Drop',groundView],...(isCountySandbox()&&flashlightPackId()?[['Flashlight · '+(activeFlashlight()?'On':'Off')+' · '+Math.ceil(flashlightCharge(b.kit.items[flashlightPackId()]))+' min',()=>{toggleFlashlight(flashlightPackId());fieldPack()}]]:[]),...quickRows(),...(h?[[claimed(h)?'Safehouse':'House',()=>houseMenu(h)]]:[]),['Eat',g.food&&g.hunger>=1?()=>packConsume(owner,'food'):null],
 ['Drink',g.water&&g.thirst>=1?()=>packConsume(owner,'water'):null],
 ['First aid'+(g.hp<3?' · '+(3-g.hp):''),firstAid],...(isCountySandbox()?[['Pack review',packReviewMenu],['Personal care',fieldCareMenu]]:[]),
 ['Call out',()=>{play();call()}],...(isCountySandbox()&&b.penny?.joined?[['Penny · '+countyDogStatus(),countyPennyMenu]]:[]),['Journal',fieldNotes],...(isCountySandbox()?[...fieldHomeRouteRows(owner),...fieldCountyReturnRows(owner),...fieldResupplyRows(owner)]:[]),...(isCountySandbox()&&dayNumber()<=2?[['First day plan',()=>firstDayPlan(fieldPack,'Back to pack')]]:[]),...(isCountySandbox()?[['Supply ledger',()=>openSupplyLedger(fieldPack)],['Pack goals · '+packGoalStatus(),()=>packGoalsMenu(fieldPack)],...(b.bed?[['Garden outlook',()=>gardenOutlookMenu(fieldPack,'Back to pack')]]:[])]:[]),
 ['Field nutrition and weather',nutritionMenu],['Field skills',fieldSkillsMenu],['Controls & settings',settings],...(updateReady?[['Save & update game',saveAndRefresh]]:[]),['Save and exit',()=>{save();menu()}],...packItemRows(),...packSlotRows()],'',layout)
 attachPackFilter();restorePackScroll()
}
function transfer(from,to,key,back){
 if(from[key]>0){from[key]--;to[key]=(to[key]||0)+1;save()}
 back()
}
function rummage(i){
 const [name,line,initial]=cupboards[i],box=g.free.stock[i]??={...initial}
 const take=Object.keys(box).filter(k=>box[k]).map(k=>['Take '+goods[k].toLowerCase()+' · '+box[k],()=>transfer(box,g,k,()=>rummage(i))])
 show('loot','<small>'+points[i][2]+'</small><h2>'+name+'</h2><p>'+(take.length||kitIds('t'+i).length?line:'Picked clean.')+'</p><p>Pack · '+inventory(g)+'</p>',[...take,[i?'Leave':'Back to diner',i?play:diner],...findRows('t'+i,()=>rummage(i)),...fuelSearchRows(i),...flashlightFindRows(i),...storageFindRows(i),...garageFindRows(i),...(i===0||i===2?[['Workbench',()=>workbench(i)]]:[]),...(i===1&&isCountySandbox()?[['Medical support',medicalSupport]]:[]),...(i===2&&isCountySandbox()?[['Mechanic support',mechanicSupport]]:[]),...(i===3&&isCountySandbox()?[['County relay',countyRelayMenu]]:[]),...(lootSnapshot(box).total?[['Take all supplies',nearby()===i&&shelterQuiet()?()=>quickLoot(box,name,()=>nearby()===i&&g.free.stock[i]===box,()=>rummage(i)):null]]:[])],'',lootLayout)
}
// Each recipe uses actual carried inputs. The clock advances once per
// craft and output has one owner. Existing item repairs remain available.
// Fuel stays in the authoritative item ledger; old searches never get reset.
const workshopRules=ABSENTWorkshopRules,serviceCover=workshopRules.cover.location
function serviceCoverNear(){return !g.free.cellarSession&&dist(g.p,serviceCover)<workshopRules.cover.reach}
function serviceCoverMenu(){
 const b=g.free,ready=serviceCoverNear()&&shelterQuiet()&&!b.serviceCoverFound
 show('loot','<small>Blackwater · Road services</small><h2>Service cover</h2><p>'+(b.serviceCoverFound?'The small maintenance recess has been searched.':'A loose surface access cover. Check the dry recess for salvage. No new travel route.')+'</p>',[['Resume',play],['Inspect service recess · '+workshopRules.cover.searchMinutes+' min',ready?()=>{if(!serviceCoverNear()||!shelterQuiet()||b.serviceCoverFound)return serviceCoverMenu();advanceField(workshopRules.cover.searchMinutes);b.serviceCoverFound=true;g.scrap+=workshopRules.cover.scrap;g.parts+=workshopRules.cover.parts;fieldLog('Recovered one scrap and one fuse from the service recess.');save();serviceCoverMenu()}:null]])
}
const vehiclePoint=[-1.55,-12]
function vehicleSite(b=g?.free){const i=Number(b?.vehicle?.site);return isCountySandbox()&&b?.vehicle?.roadReady&&Number.isInteger(i)&&i>=0&&i<districts.length?i:0}
function vehicleParking(i){return i===0?[-1.55,-12]:[districts[i][0]+1.4,districts[i][1]-6]}
function vehiclePosition(){return vehicleParking(vehicleSite())}
function vehicleNear(){return !g.free.cellarSession&&dist(g.p,vehiclePosition())<2.65}
function vehicleFuel(m=g.free.vehicle){return Math.max(0,Math.min(6000,Math.floor(Number(m?.fuel)||0)))}
function vehicleWear(m=g.free.vehicle){return Math.max(0,Math.min(100,Math.floor(Number(m?.condition)||0)))}
function vehicleQuote(i){
 if(!isCountySandbox()||!Number.isInteger(i)||i<0||i>=districts.length||i===vehicleSite())return null
 const m=g.free.vehicle,a=vehiclePosition(),b=vehicleParking(i),distance=Math.ceil(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]))
 const load=sedanCargoWeight(),fuel=Math.ceil(distance*(1+Math.max(0,Math.min(sedanCargoCap,load))*.008)),wear=Math.max(4,Math.ceil(distance/1000)*8+Math.floor(load/8)),minutes=Math.ceil(distance/420)+4
 return {i,from:vehicleSite(),distance,fuel,wear,minutes,load,dogStatus:countyDogJourneyStatus(),ready:!!m?.roadReady&&vehicleNear()&&shelterQuiet()&&vehicleFuel(m)>=fuel&&vehicleWear(m)>=wear}
}
// The trunk has one persistent owner and one independent finite capacity.
// Ordinary resources and individually tracked equipment share the load budget.
const sedanCargoPlace='county-sedan-trunk',sedanCargoCap=24
const sedanCargoLayout={shell:'county-cache-shell',tabs:true,groups:[
 {title:'Take',kind:'county-cache-take',match:s=>s.startsWith('Take ')},
 {title:'Store',kind:'county-cache-store',match:s=>s.startsWith('Store ')},
 {dock:true,match:()=>true}
]}
function sedanCargoAccess(){return isCountySandbox()&&!!g.free.vehicle?.roadReady&&vehicleNear()&&shelterQuiet()}
function sedanCargoStock(){return g.free.vehicle.cargo??={}}
function sedanCargoWeight(stock=g.free.vehicle?.cargo||{}){return lootSnapshot(stock).weight+kitLoad(sedanCargoPlace)}
function sedanCargoLimit(key,stock){
 if(!Object.hasOwn(goods,key))return 0
 return Math.max(0,Math.min(Math.floor(Number(g[key])||0),Math.floor((sedanCargoCap-sedanCargoWeight(stock))/(key==='scrap'?2:1))))
}
function sedanCargoQuote(key,put){
 if(!sedanCargoAccess()||!Object.hasOwn(goods,key))return vehicleMenu()
 const owner=g,m=g.free.vehicle,stock=sedanCargoStock(),source=put?g:stock,target=put?stock:g,quantity=Math.floor(Number(source[key])||0),weight=sedanCargoWeight(stock)
 const limit=put?sedanCargoLimit(key,stock):quantity,unit=key==='scrap'?2:1,action=put?'Store':'Take',amounts=[...new Set([1,3,5,limit])].filter(n=>n>0&&n<=limit)
 show('loot','<small>Sedan trunk · '+districts[vehicleSite()][2]+'</small><h2>'+action+' '+goods[key].toLowerCase()+'</h2><p>Carried '+(g[key]||0)+' · trunk '+(stock[key]||0)+'</p><div class="resource-stack"><strong>'+weight+' / '+sedanCargoCap+'</strong><span>Trunk load · '+limit+' available</span></div>',[
  ['Back to trunk',sedanCargoMenu],...amounts.map(n=>[action+' '+n+' '+goods[key].toLowerCase()+' · '+(weight+(put?1:-1)*unit*n)+'/'+sedanCargoCap+' load',()=>{
   if(g!==owner||!sedanCargoAccess()||g.free.vehicle!==m||m.cargo!==stock||sedanCargoWeight(stock)!==weight||Math.floor(Number(source[key])||0)!==quantity||n>source[key]||put&&sedanCargoLimit(key,stock)<n)return sedanCargoMenu()
   source[key]-=n;target[key]=(target[key]||0)+n;fieldLog((put?'Stored':'Took')+' '+n+' '+goods[key].toLowerCase()+' '+(put?'in':'from')+' the sedan trunk.');save();sedanCargoMenu()
  }])])
}
function sedanCargoMenu(){
 if(!sedanCargoAccess())return vehicleMenu()
 const owner=g,m=g.free.vehicle,stock=sedanCargoStock(),k=g.free.kit,weight=sedanCargoWeight(stock),rows=[['Back to sedan',vehicleMenu],['Resume',play]]
 for(const [key,name] of Object.entries(goods)){
  if(stock[key]>0)rows.push(['Take '+name.toLowerCase()+' · '+stock[key],()=>sedanCargoQuote(key,false)])
  if(g[key]>0)rows.push(['Store '+name.toLowerCase()+' · '+g[key],sedanCargoLimit(key,stock)>0?()=>sedanCargoQuote(key,true):null])
 }
 const valid=()=>g===owner&&sedanCargoAccess()&&g.free.vehicle===m&&m.cargo===stock
 for(const id of kitIds(sedanCargoPlace)){const o=k.items[id],p=patterns[o.type];rows.push(['Take '+p[0].toLowerCase()+itemIcon(o.type)+'<small>'+p[2]+' load · '+kitHint(o)+'</small>',()=>{if(valid()&&k.items[id]===o&&o.place===sedanCargoPlace)kitMove(id,'pack');sedanCargoMenu()}])}
 for(const id of kitIds('pack')){const o=k.items[id],p=patterns[o.type];if(Object.values(k.slots).includes(id))continue
  rows.push(['Store '+p[0].toLowerCase()+itemIcon(o.type)+'<small>'+p[2]+' load · '+kitHint(o)+'</small>',weight+p[2]<=sedanCargoCap?()=>{if(valid()&&k.items[id]===o&&o.place==='pack'&&!Object.values(k.slots).includes(id)&&sedanCargoWeight(stock)+p[2]<=sedanCargoCap)kitMove(id,sedanCargoPlace);sedanCargoMenu()}:null])
 }
 show('loot','<small>County sedan · '+districts[vehicleSite()][2]+'</small><h2>Trunk cargo</h2><div class="resource-stack"><strong>'+weight+' / '+sedanCargoCap+'</strong><span>Load units · carried gear stays separate</span></div><p>Stored cargo moves only with the sedan. Equipped items must be removed first; food can still expire.</p>',rows,'',sedanCargoLayout)
}
// Recorded distance starts with the first actual drive after this update;
// do not infer earlier mileage from old condition or fuel.
function vehicleRecordedDistance(m=g.free.vehicle){
 return Number.isSafeInteger(m?.recordedDistance)&&m.recordedDistance>=0?m.recordedDistance:0
}
function vehicleTripRows(m=g.free.vehicle){
 const rows=Array.isArray(m?.tripLog)?m.tripLog:[]
 return rows.filter(q=>q&&Number.isInteger(q.from)&&Number.isInteger(q.to)&&districts[q.from]&&districts[q.to]&&['at','distance','fuel','wear','load','minutes'].every(k=>Number.isFinite(q[k])&&q[k]>=0)).slice(-16)
}
function vehicleReturnQuote(q,m=g.free.vehicle){
 return q?{fuel:q.fuel*2,wear:q.wear*2,possible:vehicleFuel(m)>=q.fuel*2&&vehicleWear(m)>=q.wear*2}:null
}
function recordVehicleTrip(m,q,at){
 m.recordedDistance=Math.min(Number.MAX_SAFE_INTEGER,vehicleRecordedDistance(m)+q.distance)
 m.tripLog=[...vehicleTripRows(m),{from:q.from,to:q.i,at,distance:q.distance,fuel:q.fuel,wear:q.wear,load:q.load,minutes:q.minutes}].slice(-16)
}
function vehicleLogMenu(){
 const m=g.free.vehicle
 if(!isCountySandbox()||!m?.roadReady)return vehicleMenu()
 const rows=vehicleTripRows(m),distance=vehicleRecordedDistance(m),fuel=rows.reduce((n,q)=>n+q.fuel,0),wear=rows.reduce((n,q)=>n+q.wear,0),minutes=rows.reduce((n,q)=>n+q.minutes,0)
 const list=rows.slice().reverse().map(q=>'<p><strong>'+safe(districts[q.from][2])+' → '+safe(districts[q.to][2])+'</strong><br>Day '+(1+Math.floor(q.at/1440))+' '+clockLabel(q.at)+' · '+(q.distance/1000).toFixed(2)+' km · '+q.minutes+' min · '+q.fuel+' range used · '+q.wear+' condition wear · Cargo '+q.load+'</p>').join('')
 show('gear','<small>County road · Actual recorded trips</small><h2>Road notebook</h2><div class="base-summary"><div><small>Recorded distance</small><strong>'+(distance/1000).toFixed(2)+' km</strong></div><div><small>Trips in log</small><strong>'+rows.length+'/16</strong></div></div><p>Recent actual trips: '+fuel+' range used · '+wear+' condition wear · '+minutes+' minutes. Recorded since this feature was added; no invented past mileage.</p>'+(list||'<p>No recorded drives yet.</p>'),[['Back to sedan',vehicleMenu]])
}
function vehicleRoadMenu(){
 const m=g.free.vehicle,rows=[['Back',vehicleMenu]]
 if(!isCountySandbox()||!m?.roadReady||!vehicleNear())return vehicleMenu()
 for(let i=0;i<districts.length;i++){
  const q=vehicleQuote(i);if(!q)continue
  rows.push([districts[i][2]+' · '+(q.distance/1000).toFixed(2)+' km · '+q.minutes+' min'+(!q.ready?' · unavailable':!vehicleReturnQuote(q).possible?' · return needs refuel/service':''),()=>vehicleRoadConfirm(i)])
 }
 show('gear','<small>County road · Parked at '+districts[vehicleSite()][2]+'</small><h2>Road travel</h2><p>Fuel range '+(vehicleFuel(m)/1000).toFixed(2)+' km · Condition '+vehicleWear(m)+'%. Select a destination to preview fuel and wear. The sedan stays parked if you walk away.</p>',rows)
}
function vehicleRoadConfirm(i){
 const q=vehicleQuote(i);if(!q||!vehicleNear())return vehicleMenu()
 const m=g.free.vehicle,round=vehicleReturnQuote(q,m)
 show('gear','<small>County road · Travel simulation</small><h2>'+districts[i][2]+'</h2><p>'+q.distance+' m by road · '+q.minutes+' min · Cargo '+q.load+'/'+sedanCargoCap+'<br>Nominal fuel range '+vehicleFuel(m)+' → '+Math.max(0,vehicleFuel(m)-q.fuel)+' m<br>Condition '+vehicleWear(m)+' → '+Math.max(0,vehicleWear(m)-q.wear)+'%</p><p>'+timePreview(q.minutes,false,false,.65,true)+'</p><p><strong>Same-route return estimate</strong> · '+round.fuel+' range and '+round.wear+' condition total, with current cargo unchanged. '+(round.possible?'Current resources cover an out-and-back drive.':'A return would need more fuel or service.')+'</p><p>Cargo adds fuel use and engine wear. Engine noise can draw nearby infected when you arrive. '+(q.ready?'':'Too little fuel, condition, or safety to depart.')+'</p>'+(q.dogStatus!=='none'?'<p><strong>'+countyDogJourneyLine(q.dogStatus)+'</strong></p>':''),[['Back',vehicleRoadMenu],['Drive to '+districts[i][2]+(countyDogJourneySeparated(q.dogStatus)?' without Penny':''),q.ready?()=>vehicleDrive(q):null]])
}
function vehicleDrive(quoted){
 const q=vehicleQuote(quoted.i),m=g.free.vehicle,dogComes=countyDogTravelReady()
 if(!q?.ready||quoted.from!==q.from||quoted.distance!==q.distance||quoted.wear!==q.wear||quoted.fuel!==q.fuel||quoted.load!==q.load||quoted.dogStatus!==q.dogStatus)return vehicleRoadMenu()
 rememberPatrol();resetMotion();g.free.hold=null
 m.fuel=vehicleFuel(m)-q.fuel;m.condition=vehicleWear(m)-q.wear
 vehicleTransit=true;try{advanceField(q.minutes,.65,false,false)}finally{vehicleTransit=false}
 m.site=q.i
 const a=vehiclePosition(),p=[a[0]-1.65,a[1]]
 g.p=p;cx=p[0];cz=p[1];stream();if(!clear(...p))g.p=freeSpot(a[0]-2,a[1],[])
 g.pin=null;delete g.free.bearing;clearCountyBearing();clearLocalWalk();g.grace=2;g.foes=null;g.noise=5;g.lure=g.p.slice()
 countyDogArrive(g.p[0],g.p[1],dogComes)
 yaw=gaitAngle=facing=Math.PI
 recordVehicleTrip(m,q,g.free.minutes)
 fieldLog('Drove to '+districts[q.i][2]+'; the sedan is parked there.');play();notice('Parked · '+districts[q.i][2])
}
function vehicleMenu(){
 const b=g.free,m=b.vehicle||{},safe=vehicleNear()&&shelterQuiet(),pump=toolInPack('tirePump'),rows=[['Resume',play]]
 if(!m.checked)rows.push(['Inspect stranded vehicle · 10 min',safe?()=>{
  if(!vehicleNear()||!shelterQuiet()||b.vehicle?.checked)return vehicleMenu()
  advanceField(10);(b.vehicle??={}).checked=true;fieldLog('Checked a stranded vehicle. The tire requires maintenance.');save();vehicleMenu()
 }:null])
 else{
  rows.push(['Salvage loose wheel rim · 12 min',safe&&!m.rimFound&&!m.roadReady?()=>{
   if(!vehicleNear()||!shelterQuiet()||!b.vehicle?.checked||b.vehicle.rimFound||b.vehicle.roadReady)return vehicleMenu()
   advanceField(12);b.vehicle.rimFound=true;g.scrap+=2;fieldLog('Salvaged two scrap from the loose vehicle rim.');save();vehicleMenu()
  }:null])
  rows.push(['Mark tire serviced · 12 min',safe&&pump&&!m.tireReady?()=>{
   const tool=toolInPack('tirePump');if(!vehicleNear()||!shelterQuiet()||!tool||!b.vehicle?.checked||b.vehicle.tireReady)return vehicleMenu()
   tool.left--;advanceField(12);b.vehicle.tireReady=true;fieldLog(isCountySandbox()?'Serviced the sedan tire.':'Marked the stranded sedan tire ready for future vehicle work.');save();vehicleMenu()
  }:null])
 }
 if(isCountySandbox()&&m.checked&&m.tireReady&&!m.roadReady)rows.push(['Restore engine · 2 scrap + 1 fuse · 35 min',safe&&g.scrap>=2&&g.parts>0?()=>{
  if(!vehicleNear()||!shelterQuiet()||!m.checked||!m.tireReady||m.roadReady||g.scrap<2||g.parts<1)return vehicleMenu()
  g.scrap-=2;g.parts--;advanceField(35);m.roadReady=true;m.fuel=0;m.condition=100;m.site=0;fieldLog('Restored the sedan engine. It needs fuel.');save();vehicleMenu()
 }:null])
 if(isCountySandbox()&&m.roadReady){
  rows.push(['Refuel · 1 sealed can · 8 min',safe&&vehicleFuel(m)<=3000&&fuelIds().length?()=>{
   const id=fuelIds()[0];if(!vehicleNear()||!shelterQuiet()||!id||vehicleFuel(m)>3000)return vehicleMenu()
   delete b.kit.items[id];recalcKit();m.fuel=vehicleFuel(m)+3000;advanceField(8);fieldLog('Filled the sedan from one sealed can.');save();vehicleMenu()
  }:null],['Service engine · 1 scrap · 20 min',safe&&g.scrap>0&&vehicleWear(m)<100?()=>{
   if(!vehicleNear()||!shelterQuiet()||g.scrap<1||vehicleWear(m)>=100)return vehicleMenu()
   g.scrap--;advanceField(20);m.condition=Math.min(100,vehicleWear(m)+25);fieldLog('Serviced the sedan engine.');save();vehicleMenu()
  }:null],['Trunk cargo · '+sedanCargoWeight()+'/'+sedanCargoCap,safe?sedanCargoMenu:null],['Choose road destination',safe?vehicleRoadMenu:null],['Road notebook · '+(vehicleRecordedDistance(m)/1000).toFixed(2)+' km',vehicleLogMenu])
 }
 const status=isCountySandbox()?(m.roadReady?'Roadworthy · Fuel range '+(vehicleFuel(m)/1000).toFixed(2)+' km · Condition '+vehicleWear(m)+'% · Parked at '+districts[vehicleSite()][2]:'Inspect, service the tire and restore the engine with real materials. Fuel is separate.'): 'This is the maintenance foundation. Vehicles are not drivable yet; existing travel is unchanged.'
 show('gear','<small>Blackwater · Sedan</small><h2>Vehicle inspection</h2><p>'+(m.checked?'Checked · tire '+(m.tireReady?'serviced':'needs work'):'Not checked')+' · Rim '+(m.rimFound?'salvaged':m.roadReady?'left behind':'present')+'</p><p>'+status+'</p>',rows)
}
function garageShutterNear(){return !g.free.cellarSession&&dist(g.p,garageShutterPoint)<1.85}
function shutterPathOccupied(){return [g,...(g.foes||[])].some(f=>f.hp&&Math.abs(f.p[0]-garageShutterPoint[0])<1.47&&Math.abs(f.p[1]-garageShutterPoint[1])<.48)}
// Older saves fitted the garage shutter at the east-side relay doorway.
// Retain its ownership and position state at the intended garage entrance,
// except open safely if moving it would overlap a real standing body.
function migrateGarageShutter(){
 const s=g.free.garageShutter
 if(!s?.installed||s.placement==='garage-v2')return
 s.placement='garage-v2'
 if(s.closed&&shutterPathOccupied()){s.closed=false;fieldLog('The garage shutter was left open because the corrected threshold was occupied.')}
}
// A roller shutter is a local sound event, not the player's GPS position.
// The actual geometry can muffle it; the source stays at the threshold.
function garageShutterNoise(closed){
 if(!isCountySandbox())return
 fx('shutter')
 const p=garageShutterPoint,radius=closed?10:8
 for(const f of g.foes||[]){
  if(!f.hp)continue
  const heard=[p[0],p[1]+(Math.sign(f.p[1]-p[1])||1)*.62]
  if(dist(f.p,p)<radius*(sight(heard,f.p)?1:.52)){f.sound=heard;f.way=null}
 }
}
function shutterOperationAccess(b,s,closing){
 if(g.free!==b||b.garageShutter!==s||!s.installed||!garageShutterNear()||closing&&shutterPathOccupied())return false
 // A fitted barrier is a field interaction, not construction work. Nearby
 // danger cannot trap a survivor by disabling an otherwise reachable latch.
 // Actual combat animation, movement through the threshold and installation
 // still have their own safety checks.
 return isCountySandbox()?!g.cool&&!g.evade&&!g.impact&&!g.palms&&!bodyDrag:shelterQuiet()
}
function garageShutterMenu(){
 const b=g.free,s=b.garageShutter||{},near=nearby()===2||garageShutterNear(),safe=near&&shelterQuiet(),rows=[['Resume',play]]
 if(!s.installed)rows.push(['Fit garage shutter · 2 scrap + 1 fuse · 20 min',safe&&g.scrap>=2&&g.parts?()=>{
  if(!(nearby()===2||garageShutterNear())||!shelterQuiet()||g.scrap<2||g.parts<1||b.garageShutter?.installed)return garageShutterMenu()
  g.scrap-=2;g.parts--;advanceField(20);b.garageShutter={installed:true,closed:false,placement:'garage-v2'};fieldLog('Fitted a garage shutter. It is open.');save();garageShutterMenu()
 }:null])
 else{
  const closing=!s.closed,occupied=closing&&shutterPathOccupied(),modern=isCountySandbox()
  const label=modern&&!garageShutterNear()?'Approach shutter':occupied?'Step clear of threshold':modern&&(g.cool||g.evade||g.impact||g.palms||bodyDrag)?'Finish your current action':closing?'Lower shutter':'Raise shutter'
  rows.push([label,shutterOperationAccess(b,s,closing)?()=>{
   if(s.closed===closing||!shutterOperationAccess(b,s,closing))return garageShutterMenu()
   s.closed=closing;advanceField(1);garageShutterNoise(s.closed);fieldLog(s.closed?'Lowered the garage shutter.':'Raised the garage shutter.');save();garageShutterMenu()
  }:null])
 }
 if(nearby()===2)rows.push(['Back to parts bench',()=>rummage(2)])
 show('gear','<small>Four Corners · Garage barrier</small><h2>Roller shutter</h2><p>'+(s.installed?s.closed?'Closed · blocks passage and sight':'Open':'Not installed')+'</p><p>A lowered shutter closes the existing garage doorway. Raise it from either side; never close it on an occupied threshold.'+(isCountySandbox()?' The metal makes a nearby sound; walls muffle it. You may operate a fitted shutter during nearby danger if the threshold and your hands are clear.':'')+'</p>',rows)
}
// Named district cars already exist at these exact scenery coordinates.
// Their optional trunk is a separate finite saved owner, never a new car.
const wreckDefs={1:{stock:{food:1}},2:{stock:{parts:1}},3:{stock:{scrap:1}},4:{stock:{kits:1}},5:{stock:{scrap:1},fuel:true},6:{stock:{water:1}},7:{stock:{food:1,water:1}},8:{stock:{},fuel:true}}
const wreckCap=8
// Original visible roadside glass patches affect existing movement hearing,
// not hidden damage or collision. Cleaned patches stay cleared in this save.
function countyDebrisPoint(site){
 if(![3,5,8].includes(site))return null
 const p=wreckPoint(site);if(!p)return null
 const [x]=districts[site],side=Math.sign(p[0]-x)
 return [p[0]+side*1.38,p[1]-2.73]
}
function countyDebrisAt(p=g?.p){
 if(!isCountySandbox()||!p||g.free.cellarSession)return null
 const site=here(p).site,at=countyDebrisPoint(site)
 if(!at||g.free.countyDebrisCleared?.[site]===true)return null
 return ((p[0]-at[0])/.77)**2+((p[1]-at[1])/.98)**2<=1?{site,at}:null
}
function countyDebrisNear(){
 if(!isCountySandbox()||g.free.cellarSession)return null
 const site=here().site,at=countyDebrisPoint(site)
 return at&&!g.free.countyDebrisCleared?.[site]&&dist(g.p,at)<1.28?{site,at}:null
}
function countyHazardStatus(site,b=g?.free){
 if(!isCountySandbox()||![3,5,8].includes(site))return ''
 return b?.countyDebrisCleared?.[site]===true?'cleared':b?.countyDebrisSeen?.[site]===true?'glass':''
}
function countyHazardSummary(site,b=g?.free){const status=countyHazardStatus(site,b);return status==='glass'?' · Known glass near wreck':status==='cleared'?' · Glass cleared':''}
function observeCountyDebris(){
 if(!isCountySandbox()||mode!=='play'||g.free.cellarSession)return
 const site=here().site,patch=countyDebrisPoint(site),b=g.free
 if(!patch||countyHazardStatus(site,b)||dist(g.p,patch)>5||!sight(g.p,patch))return
 ;(b.countyDebrisSeen??={})[site]=true;fieldLog(districts[site][2]+' · Observed roadside glass near wreck.');save()
}
function countyHazardRows(b=g.free){return [3,5,8].filter(site=>countyHazardStatus(site,b)).map(site=>({site,status:countyHazardStatus(site,b),at:countyDebrisPoint(site)}))}
function countyHazardJournal(){
 const rows=countyHazardRows()
 show('journal','<small>Blackwater · Observed local conditions</small><h2>Road hazards</h2><p>'+(rows.length?rows.map(r=>'<strong>'+safe(districts[r.site][2])+'</strong><br>'+(r.status==='cleared'?'Glass patch cleared':'Glass near wreck · louder steps')+(here().site===r.site?' · '+Math.round(dist(g.p,r.at))+' m from recorded point':'')).join('</p><p>'):'No road glass observed yet.')+'</p><p>Only witnessed or personally cleared patches are listed. This is not live enemy tracking. Local dotted guides avoid known uncleared glass where possible; you may still walk manually.</p>',[['Back to field notes',fieldNotes],['County routes',county],['Resume',play]])
}
function countyDebrisMesh(site){
 const p=countyDebrisPoint(site);if(!p||g.free.countyDebrisCleared?.[site]===true)return
 for(let n=0;n<26;n++){
  const a=hash(site*311,n)*Math.PI*2,r=Math.sqrt(hash(n+56,site*19))*.89,x=p[0]+Math.cos(a)*.68*r,z=p[1]+Math.sin(a)*.87*r,spin=hash(n,site+11)*Math.PI*2,s=.045+hash(n+1,site)*.055
  const centre=districts[site][0],edge=centre/64%4===0?3:1.45,across=Math.abs(x-centre),y=across<=edge?(edge===3?.129:.084):across<=edge+1.16?.031:.005
  const at=(b,d)=>[x+Math.cos(spin)*b-Math.sin(spin)*d,z+Math.sin(spin)*b+Math.cos(spin)*d,y]
  tri(at(-s,-s*.34),at(s*.80,-s*.28),at(-s*.10,s),n%3===0?0x9da8a4:n%3===1?0x697b77:0x7e908d,.85+n%4*.05)
 }
}
function countyDebrisMenu(entry){
 const b=g.free,site=entry.site,near=()=>g.free===b&&countyDebrisNear()?.site===site&&shelterQuiet(),gloveId=kitIds('pack').find(id=>b.kit.items[id].type==='gloves'&&b.kit.items[id].left>0),glove=b.kit.items[gloveId]
 if(countyDebrisNear()?.site===site&&!countyHazardStatus(site,b)){(b.countyDebrisSeen??={})[site]=true;fieldLog(districts[site][2]+' · Observed roadside glass near wreck.');save()}
 const ready=()=>near()&&gloveId&&b.kit.items[gloveId]===glove&&glove.place==='pack'&&glove.left>0&&canAffordRest(10)
 show('house','<small>'+districts[site][2]+' · Roadside glass</small><h2>Glass debris</h2><p>Visible debris makes footsteps carry farther through the existing sound system. You can move around it or clear this patch. No hidden injury or free salvage.</p><p>Clearing requires actual work gloves, one use and ten game minutes in a quiet area. Fictional game abstraction, not a real clean-up instruction.</p>',[['Step away',play],['Clear debris · 1 glove use · 10 min',ready()?()=>{
  if(!ready())return play()
  wearDown(glove);advanceField(10);(b.countyDebrisCleared??={})[site]=true;refreshCountyRoom(site);fieldLog(districts[site][2]+' · Cleared the visible glass patch.');save();play()
 }:null]])
}
function wreckPoint(site){
 if(!wreckDefs[site]||!districts[site])return null
 const [x,z]=districts[site],o=cellInfo(x/64,z/64)
 return [x+Math.sign(o.x-x)*1.7,z+9]
}
function wreckNear(){
 if(!isCountySandbox()||g.free.cellarSession)return false
 const p=wreckPoint(here().site)
 return !!p&&dist(g.p,p)<2.65
}
function wreckLoad(record){return lootSnapshot(record?.stock||{}).weight+(record?.fuel?patterns.fuel[2]:0)}
function wreckCargoItems(record){
 const stock=lootSnapshot(record?.stock||{}).counts
 const list=Object.keys(goods).flatMap(key=>Array(Math.max(0,Math.min(4,stock[key]||0))).fill(key))
 return list.slice(0,record?.fuel?3:4)
}
function wreckCargoModels(site,p){
 const record=g.free.wreckTrunks?.[site];if(!record)return
 for(const [n,key] of wreckCargoItems(record).entries()){
  const x=p[0]-.41+(n%2)*.33,z=p[1]-1.48-Math.floor(n/2)*.24,y=.97
  if(key==='food')cylinder(x,z,y,.075,.12,0x9b5344,8)
  else if(key==='water')houseItem('water',x,z,y,.10,.10,.22)
  else if(key==='kits')houseItem('aid',x,z,y,.16,.13,.08)
  else box(x,z,y,.17,.12,.085,key==='parts'?0xb3a074:0x62695a)
 }
 if(record.fuel)mechanicProp('metal_jerrycan',p[0]+.41,p[1]-1.65,.97,.27,0)
}
const wreckLayout={shell:'county-cache-shell',tabs:true,groups:[
 {title:'Take',kind:'county-cache-take',match:s=>s.startsWith('Take ')||s.startsWith('Inspect ')},
 {title:'Store',kind:'county-cache-store',match:s=>s.startsWith('Store ')},
 {dock:true,match:()=>true}
]}
function wreckMenu(){
 if(!wreckNear())return play()
 const b=g.free,owner=g,site=here().site,def=wreckDefs[site],record=b.wreckTrunks?.[site],at=()=>g===owner&&g.free===b&&wreckNear()&&here().site===site&&shelterQuiet(),rows=[['Resume',play]]
 if(!record)rows.push(['Inspect abandoned trunk · 12 min',at()?()=>{
  if(!at()||b.wreckTrunks?.[site])return wreckMenu()
  advanceField(12);(b.wreckTrunks??={})[site]={stock:{...def.stock},fuel:!!def.fuel};refreshCountyRoom(site);fieldLog(districts[site][2]+' · Inspected the actual abandoned trunk.');save();wreckMenu()
 }:null])
 else{
  const valid=()=>at()&&b.wreckTrunks?.[site]===record
  for(const [key,name] of Object.entries(goods)){
   if(record.stock[key]>0)rows.push(['Take '+name.toLowerCase()+' · '+record.stock[key],valid()?()=>{if(!valid()||!record.stock[key])return wreckMenu();transfer(record.stock,g,key,wreckMenu)}:null])
   const weight=key==='scrap'?2:1
   if(g[key]>0)rows.push(['Store '+name.toLowerCase()+' · '+g[key],valid()&&wreckLoad(record)+weight<=wreckCap?()=>{if(!valid()||!g[key]||wreckLoad(record)+weight>wreckCap)return wreckMenu();transfer(g,record.stock,key,wreckMenu)}:null])
  }
  if(record.fuel)rows.push(['Take sealed fuel can',valid()?()=>{
   if(!valid()||!record.fuel)return wreckMenu()
   record.fuel=false;b.kit.items['wreck-fuel-'+site]={type:'fuel',place:'pack',left:0};recalcKit();fieldLog(districts[site][2]+' · Recovered a finite sealed fuel can from the trunk.');save();wreckMenu()
  }:null])
 }
 show('loot','<small>'+districts[site][2]+' · Abandoned sedan</small><h2>Abandoned trunk</h2><p>'+(record?'Stored · '+inventory(record.stock)+(record.fuel?' · 1 sealed fuel can':''):'Unsearched. The vehicle is not roadworthy and the contents are not yet known.')+'</p>'+(record?'<div class="resource-stack"><strong>'+wreckLoad(record)+' / '+wreckCap+'</strong><span>Actual trunk load</span></div>':'')+'<p>Existing parked scenery only. Once inspected, store or take actual ordinary supplies here. Every trunk is finite and stays at this physical location; no fuel is extracted from the vehicle.</p>',rows,'',wreckLayout)
}
const flashlightCapacity=120
function flashlightCharge(o){const n=Number(o?.charge);return Number.isFinite(n)&&n>1e-7?Math.min(flashlightCapacity,n):0}
function flashlightPackId(){if(!isCountySandbox())return null;const b=g.free,on=b.flashlightOn,ids=kitIds('pack').filter(id=>b.kit.items[id].type==='flashlight');return ids.includes(on)?on:ids[0]||null}
function lampBatteryIds(){return isCountySandbox()?kitIds('pack').filter(id=>g.free.kit.items[id].type==='lampBattery'):[]}
function activeFlashlight(b=g?.free){
 if(!isCountySandbox()||!b)return null
 const o=b.kit?.items[b.flashlightOn]
 return o?.type==='flashlight'&&o.place==='pack'&&flashlightCharge(o)>0?o:null
}
function toggleFlashlight(id){
 if(!isCountySandbox())return false
 const b=g.free,o=b.kit.items[id]
 if(!o||o.type!=='flashlight'||o.place!=='pack')return false
 if(b.flashlightOn===id){delete b.flashlightOn;fieldLog('Switched off the field flashlight.');save();return true}
 if(!flashlightCharge(o))return false
 b.flashlightOn=id;fieldLog('Switched on the finite field flashlight.');save();return true
}
function quickLampToggle(){const id=flashlightPackId();if(id&&toggleFlashlight(id)&&mode==='play')hud()}
function replaceFlashBattery(id){
 if(!isCountySandbox())return false
 const b=g.free,o=b.kit.items[id],battery=lampBatteryIds()[0]
 if(!o||o.type!=='flashlight'||o.place!=='pack'||flashlightCharge(o)>0||!battery)return false
 delete b.kit.items[battery];recalcKit();advanceField(5);o.charge=flashlightCapacity;delete b.flashlightOn;fieldLog('Fitted one finite replacement lamp battery.');save();return true
}
function flashlightStep(b,minutes){
 if(!isCountySandbox()||!b.flashlightOn||minutes<=0)return
 const o=activeFlashlight(b)
 if(!o){delete b.flashlightOn;return}
 o.charge=Math.max(0,flashlightCharge(o)-minutes)
 if(o.charge<=1e-7){o.charge=0;delete b.flashlightOn;fieldLog('The field flashlight battery ran out.')}
}
// Same weather and dusk as the actual county sky. Only outdoor visual
// detection changes; hearing, collision, calls and immediate contact remain.


let flashlightBeamCache=null
function flashlightRayRange(angle,origin=g.p){
 const dx=-Math.sin(angle),dz=-Math.cos(angle)
 for(let d=.5;d<=8;d+=.5)if(!clear(origin[0]+dx*d,origin[1]+dz*d))return Math.max(.5,d-.25)
 return 8
}
function flashlightVisual(night){
 if(!activeFlashlight())return {x:0,z:0,ranges:[0,0,0],strength:0}
 const angle=third?yaw:facing,old=flashlightBeamCache
 if(!old||old.owner!==g||clock-old.at>.14||dist(old.p,g.p)>.3||Math.abs(Math.sin((old.angle-angle)/2))>.06){
  flashlightBeamCache={owner:g,at:clock,p:g.p.slice(),angle,ranges:[-.6,0,.6].map(q=>flashlightRayRange(angle+q)).reverse()}
 }
 return {x:-Math.sin(angle),z:-Math.cos(angle),ranges:flashlightBeamCache.ranges,strength:.25+.75*night}
}
function flashlightFindRows(i){
 if(!isCountySandbox())return []
 const b=g.free,at=()=>nearby()===i&&shelterQuiet(),rows=[]
 if(i===3&&!b.flashlightFound)rows.push(['Take field flashlight · 8 min',at()?()=>{
  if(!at()||b.flashlightFound)return rummage(i)
  advanceField(8);b.flashlightFound=true;b.kit.items.relayFlashlight={type:'flashlight',place:'pack',left:0,charge:flashlightCapacity};recalcKit();fieldLog('Recovered a charged field flashlight from the relay.');save();rummage(i)
 }:null])
 if([1,2].includes(i)&&!b.lampBatteryFound?.[i])rows.push(['Search spare lamp battery · 8 min',at()?()=>{
  if(!at()||b.lampBatteryFound?.[i])return rummage(i)
  advanceField(8);(b.lampBatteryFound??={})[i]=true;b.kit.items['lamp-battery-'+i]={type:'lampBattery',place:'pack',left:0};recalcKit();fieldLog('Recovered one spare lamp battery.');save();rummage(i)
 }:null])
 return rows
}
const lampChargeMinutes=45
function lampChargerAccess(b=g.free){return isCountySandbox()&&g.free===b&&mechAccess()&&!!b.mech?.installed}
function lampRechargeReady(id,b=g.free){
 const o=b.kit?.items[id]
 return lampChargerAccess(b)&&!!b.mech?.lampCharger&&o?.type==='flashlight'&&o.place==='pack'&&flashlightCharge(o)===0&&powerAvailable(lampChargeMinutes)
}
function lampRechargeQuote(id){
 const b=g.free,owner=g,o=b.kit.items[id]
 if(!lampRechargeReady(id,b))return lampChargerMenu()
 const ready=()=>g===owner&&g.free===b&&b.kit.items[id]===o&&lampRechargeReady(id,b)
 show('gear','<small>Red Pine · Lamp charging bench</small><h2>Charge field flashlight</h2><div class="resource-stack"><strong>0 → '+flashlightCapacity+' min</strong><span>Actual carried light charge</span></div><p>Workshop power '+powerLeft(b)+' → '+(powerLeft(b)-lampChargeMinutes)+' min.</p><p>'+timePreview(lampChargeMinutes)+'</p><p>This fictional recharge uses the real elapsed interval of the existing generator. The flashlight stays off, no spare battery or fuel is created, and no real electrical procedure is described.</p>',[
  ['Back',lampChargerMenu],['Charge field flashlight · 45 min',()=>{
   if(!ready())return lampChargerMenu()
   advanceField(lampChargeMinutes);o.charge=flashlightCapacity;delete b.flashlightOn;fieldLog('Used actual workshop power to recharge the discharged flashlight.');save();lampChargerMenu()
  }]])
}
function lampChargerMenu(){
 if(!isCountySandbox())return mechMenu()
 const b=g.free,m=b.mech||{},access=()=>lampChargerAccess(b),rows=[['Back to workshop',mechMenu]]
 if(!m.lampCharger)rows.push(['Fit lamp charging bench · 2 scrap + 1 fuse · 25 min',access()&&g.scrap>=2&&g.parts>=1?()=>{
  if(!access()||b.mech.lampCharger||g.scrap<2||g.parts<1)return lampChargerMenu()
  g.scrap-=2;g.parts--;advanceField(25);b.mech.lampCharger=true;fieldLog('Fitted the fictional lamp charging bench at Red Pine.');save();lampChargerMenu()
 }:null])
 else for(const id of kitIds('pack').filter(id=>b.kit.items[id].type==='flashlight')){
  const o=b.kit.items[id]
  rows.push(['Charge field flashlight · '+Math.ceil(flashlightCharge(o))+' / '+flashlightCapacity+' min',lampRechargeReady(id,b)?()=>lampRechargeQuote(id):null])
 }
 show('gear','<small>Red Pine · Workshop charging</small><h2>Lamp charging bench</h2><div class="base-summary"><div><small>Bench</small><strong>'+(m.lampCharger?'Fitted':'Not fitted')+'</strong></div><div><small>Power</small><strong>'+powerLeft(b)+' min</strong></div></div><p>Fit the bench in the actual powered workshop. A discharged, carried field flashlight can be restored using 45 minutes of an existing generator run. Spare batteries remain useful away from home. No stock is created and existing cooking, repair and cold storage use the same time.</p>',rows)
}
function toolInPack(type){return kitIds('pack').map(id=>g.free.kit.items[id]).find(o=>o.type===type&&o.left>0)}
function garageFindRows(i){
 const b=g.free,rows=[],safe=nearby()===i&&shelterQuiet()
 if(i===2){
  if(!b.garageToolsFound)rows.push(['Search small tool drawer · 12 min',safe?()=>{
   if(nearby()!==2||!shelterQuiet()||b.garageToolsFound)return rummage(2)
   advanceField(12);b.garageToolsFound=true
   for(const [id,type] of [['garagePliers','toolPliers'],['garageSaw','toolSaw'],['garagePump','tirePump']])b.kit.items[id]={type,place:'pack',left:patterns[type][3]}
   recalcKit();fieldLog('Recovered pliers, a hacksaw and a tire pump.');save();rummage(2)
  }:null])
  rows.push(['Garage shutter · '+(b.garageShutter?.installed?b.garageShutter.closed?'Closed':'Open':'Not fitted'),garageShutterMenu])
 }
 if(i===1&&!b.safetyCanisterFound)rows.push(['Take workshop safety canister · 8 min',safe?()=>{
  if(nearby()!==1||!shelterQuiet()||b.safetyCanisterFound)return rummage(1)
  advanceField(8);b.safetyCanisterFound=true;b.kit.items.clinicCanister={type:'safetyCanister',place:'pack',left:0};recalcKit();save();rummage(1)
 }:null])
 return rows
}
function storageFindRows(i){
 const types={2:'storageCrate',7:'storageBox'},type=types[i],b=g.free
 if(!type||b.storageFinds?.[i])return []
 return [['Take '+patterns[type][0].toLowerCase()+' · 8 min',nearby()===i&&shelterQuiet()?()=>{
  if(nearby()!==i||!shelterQuiet()||b.storageFinds?.[i])return rummage(i)
  advanceField(8);(b.storageFinds??={})[i]=true;b.kit.items['storage-find-'+i]={type,place:'pack',left:0};recalcKit();save();rummage(i)
 }:null]]
}
function fuelSearchRows(i){
 if(!workshopRules.fuel.sites.includes(i))return []
 const b=g.free
 if(b.mech?.fuelFound?.[i])return []
 const can=nearby()===i&&shelterQuiet()
 return [['Take sealed fuel can · '+workshopRules.fuel.searchMinutes+' min',can?()=>{
  if(nearby()!==i||!shelterQuiet()||b.mech?.fuelFound?.[i])return rummage(i)
  const m=b.mech??={},found=m.fuelFound??={}
  advanceField(workshopRules.fuel.searchMinutes);found[i]=true;b.kit.items['fuel-cache-'+i]={type:'fuel',place:'pack',left:0};recalcKit();fieldLog('Found a sealed fuel can.');save();rummage(i)
 }:null]]
}
function fuelIds(){return kitIds('pack').filter(id=>g.free.kit.items[id].type==='fuel')}
function powerLeft(b=g.free){return b.mech?.installed?Math.max(0,Math.ceil((b.mech.until||0)-b.minutes-1e-7)):0}
function mechAccess(){return nearby()===0&&shelterQuiet()}
function powerAvailable(minutes){const b=g.free;return !!b.mech?.installed&&(b.mech.until||0)-b.minutes+1e-7>=minutes}
function mechMenu(){
 const b=g.free,m=b.mech||{},left=powerLeft(b),fuel=fuelIds(),safeHere=mechAccess(),rules=workshopRules,gen=rules.generator,rows=[['Back to diner',diner]]
 const own=()=>b.mech??={}
 if(!m.installed)rows.push(['Fit portable generator · '+gen.installScrap+' scrap + '+gen.installParts+' fuse · '+gen.installMinutes+' min',safeHere&&g.scrap>=gen.installScrap&&g.parts>=gen.installParts?()=>{
  if(!mechAccess()||b.mech?.installed||g.scrap<gen.installScrap||g.parts<gen.installParts)return mechMenu()
  g.scrap-=gen.installScrap;g.parts-=gen.installParts;advanceField(gen.installMinutes);own().installed=true;own().until=0;fieldLog('Fitted a salvaged portable generator for the workshop.');save();mechMenu()
 }:null])
 else if(left)rows.push(['Stop generator · discard remaining run',safeHere?()=>{if(!mechAccess()||!powerLeft())return mechMenu();own().until=b.minutes;fieldLog('Stopped the workshop generator.');save();mechMenu()}:null])
 else rows.push(['Start generator · 1 sealed fuel can · '+gen.runMinutes+' min',safeHere&&fuel.length?()=>{
  const id=fuelIds()[0];if(!mechAccess()||!b.mech?.installed||powerLeft()||!id)return mechMenu()
  delete b.kit.items[id];recalcKit();advanceField(gen.startupMinutes);own().until=b.minutes+gen.runMinutes;pulse();g.noise=own().quietReady?2:gen.startupNoise;delete own().quietReady;fieldLog('The portable generator started loudly. Workshop power lasts '+gen.runMinutes+' minutes.');save();mechMenu()
 }:null])
 if(m.installed){
  if(isCountySandbox())rows.push(['County radio',countyRadioMenu],['Lamp charging bench',lampChargerMenu])
  if(isCountySandbox())rows.push(['Cold cabinet · '+(b.coldReserve?kitLoad(coldShelf)+'/8':'Not fitted'),coldStorageMenu])
  const canister=kitIds('pack').find(id=>b.kit.items[id].type==='safetyCanister')
  if(!m.safetyCanister)rows.push(['Fit workshop safety canister',safeHere&&canister?()=>{
   const id=kitIds('pack').find(id=>b.kit.items[id].type==='safetyCanister');if(!mechAccess()||!b.mech?.installed||own().safetyCanister||!id)return mechMenu()
   delete b.kit.items[id];own().safetyCanister=true;recalcKit();fieldLog('Installed the emergency canister at the workshop.');save();mechMenu()
  }:null])
  else rows.push(['Quiet workshop service · 1 scrap · 10 min',safeHere&&!left&&!m.quietReady&&g.scrap?()=>{
   if(!mechAccess()||!own().safetyCanister||powerLeft()||own().quietReady||g.scrap<1)return mechMenu()
   g.scrap--;advanceField(10);own().quietReady=true;fieldLog('Serviced the workshop. The next startup will be quieter.');save();mechMenu()
  }:null])
  for(const id of kitIds('pack')){
   const o=b.kit.items[id],p=patterns[o.type]
   if(p[1]!=='Weapon'||o.left>=p[3])continue
   rows.push(['Workshop repair '+p[0].toLowerCase()+' · '+rules.repair.scrap+' scrap · '+rules.repair.minutes+' min',safeHere&&powerAvailable(rules.repair.minutes)&&g.scrap>=rules.repair.scrap?()=>{
    const item=b.kit.items[id];if(!mechAccess()||!powerAvailable(rules.repair.minutes)||g.scrap<rules.repair.scrap||!item||item.place!=='pack'||item.left>=p[3])return mechMenu()
    g.scrap-=rules.repair.scrap;advanceField(rules.repair.minutes);item.left=p[3];fieldLog('Used the powered workshop vice to repair '+p[0].toLowerCase()+'.');save();mechMenu()
   }:null])
  }
  rows.push(['Listen to radio · '+rules.radio.minutes+' min',safeHere&&powerAvailable(rules.radio.minutes)&&m.radioDay!==dayNumber()?()=>{
   if(!mechAccess()||!powerAvailable(rules.radio.minutes)||own().radioDay===dayNumber())return mechMenu()
   advanceField(rules.radio.minutes);own().radioDay=dayNumber();const entry=ABSENTBulletin[(dayNumber()*7+(b.rounds?.[0]||0))%ABSENTBulletin.length]
   fieldLog('Workshop radio · '+entry.alias+' · '+entry.text);save()
   show('rounds','<small>Red Pine · Workshop radio</small><h2>Signal received</h2><p>'+safe(entry.alias)+'<br>'+safe(entry.text)+'</p><p>Unverified. A recording is not proof of a safe route.</p>',[['Back to workshop',mechMenu]])
  }:null])
 }
 show('gear','<small>Red Pine · Workshop power</small><h2>Portable generator</h2><p>'+(m.installed?left?'Power: '+left+' min remaining':'Power off':'Not fitted')+' · Sealed fuel cans in pack: '+fuel.length+'</p><p>Finite fuel. Starting makes noise. Existing porch, rain filter and manual repair remain independent.</p>',rows)
}
// The receiver stores only timestamped calls to contacts already met. It
// never treats silence as proof of death, reveals unknown people or routes.
const countyRadioDuration=10
function countyRadioLogs(b=g.free){
 const rows=Array.isArray(b.relayRadio?.log)?b.relayRadio.log:[]
 return rows.filter(q=>q&&countyContactDefs[q.site]&&Number.isFinite(q.at)&&q.at>=0&&['Contact answered','No answer','Rendezvous extended'].includes(q.status)).slice(-16)
}
function countyRadioLast(site,b=g.free){return countyRadioLogs(b).filter(q=>q.site===site).at(-1)}
function countyRadioSummary(site){
 if(!isCountySandbox())return ''
 const q=countyRadioLast(site)
 return q?' · Radio D'+(1+Math.floor(q.at/1440))+' '+clockLabel(q.at)+': '+q.status:''
}
function countyRadioContact(site,b=g.free){
 const rec=b.countyContacts?.[site]
 if(!countyContactDefs[site]||!rec||!(rec.trust>0))return null
 return rec
}
function countyRadioAlive(site,rec,b=g.free){
 const dates=countyContactWindow(site),day=1+Math.floor(b.minutes/1440)
 return !!(dates&&!rec.departed&&!rec.recruited&&!(rec.scaredUntil>b.minutes)&&day>=dates.first&&day<=Math.max(dates.last,rec.waitUntil||0))
}
function countyRadioAccess(b=g.free){return isCountySandbox()&&g.free===b&&mechAccess()&&!!b.relayRadio?.fitted&&powerAvailable(countyRadioDuration)}
function countyRadioAllowed(site,extend=false,b=g.free){
 const rec=countyRadioContact(site,b)
 if(!rec||!countyRadioAccess(b)||rec.recruited||rec.departed)return false
 const today=dayNumber(),last=countyRadioLast(site,b)
 if(extend)return rec.invited&&Number.isFinite(rec.waitUntil)&&rec.waitUntil>=today&&!rec.radioExtended&&last?.status==='Contact answered'&&1+Math.floor(last.at/1440)===today
 return !last||1+Math.floor(last.at/1440)!==today
}
function countyRadioCall(site,extend=false){
 const b=g.free,rec=countyRadioContact(site,b)
 if(!countyRadioAllowed(site,extend,b))return countyRadioMenu()
 advanceField(countyRadioDuration)
 const heard=countyRadioAlive(site,rec,b),extended=heard&&extend&&rec.invited&&!rec.radioExtended&&rec.waitUntil>=dayNumber()
 if(extended){rec.waitUntil++;rec.radioExtended=true}
 const status=extended?'Rendezvous extended':heard?'Contact answered':'No answer',until=heard?Math.max(countyContactWindow(site).last,rec.waitUntil||0):null
 b.relayRadio.log=[...countyRadioLogs(b),{site,at:b.minutes,status,until}].slice(-16)
 fieldLog('County radio · '+countyContactDefs[site].name+' · '+status+(extended?' until day '+until:'')+'.');save();countyRadioMenu()
}
function countyRelayMenu(){
 if(!isCountySandbox())return rummage(3)
 const b=g.free,ready=()=>g.free===b&&nearby()===3&&shelterQuiet()
 show('rounds','<small>Four Corners · Relay</small><h2>County relay</h2><p>'+(b.relayRadio?.fitted?'Relay fitted. Use the powered Red Pine workshop radio to call contacts you have actually met.':'The abandoned relay can support a short contact channel for the workshop. Fit the interface at this breaker box.')+'</p><p>This optional fictional communication system creates no supplies and does not mark unknown shelters.</p>',[
  ['Back',()=>rummage(3)],['Fit contact relay · 2 scrap + 1 fuse · 30 min',ready()&&!b.relayRadio?.fitted&&g.scrap>=2&&g.parts>=1?()=>{
   if(!ready()||b.relayRadio?.fitted||g.scrap<2||g.parts<1)return countyRelayMenu()
   g.scrap-=2;g.parts--;advanceField(30);b.relayRadio={fitted:true,log:[]};fieldLog('Fitted the county contact interface at the relay.');save();countyRelayMenu()
  }:null]])
}
const countyRadioLayout={shell:'county-radio-shell',tabs:true,groups:[
 {title:'Contacts',kind:'medical-role',match:s=>s!=='Call records'&&/^(Call |Request one more day)/.test(s)},
 {title:'Records',kind:'medical-records',match:s=>s==='Call records'},
 {dock:true,match:()=>true}
]}
function countyRadioRecords(){
 const rows=countyRadioLogs().slice().reverse().map(q=>'<p><strong>'+safe(countyContactDefs[q.site].name)+'</strong> · Day '+(1+Math.floor(q.at/1440))+' '+clockLabel(q.at)+'<br>'+safe(q.status)+(q.until?' · Stated availability through day '+q.until:'')+'</p>').join('')
 show('rounds','<small>County radio · Actual calls</small><h2>Call records</h2><p>Only calls made through this channel are recorded. A past answer is not proof of current safety.</p>'+(rows||'<p>No calls yet.</p>'),[['Back',countyRadioMenu]])
}
function countyRadioMenu(){
 if(!isCountySandbox())return diner()
 const b=g.free,rows=[['Back to diner',diner],['Workshop power',mechMenu]],people=[]
 for(const site of Object.keys(countyContactDefs).map(Number)){
  const rec=countyRadioContact(site,b);if(!rec)continue
  const def=countyContactDefs[site],last=countyRadioLast(site,b),status=rec.recruited?'Joined or left community':rec.departed?'Departed':last?last.status+' · Day '+(1+Math.floor(last.at/1440)):'Not called'
  people.push('<p><strong>'+safe(def.name)+'</strong> · '+safe(status)+(last?.until?' · Stated through day '+last.until:'')+'</p>')
  if(!rec.recruited&&!rec.departed){
   rows.push(['Call '+def.name+' · 10 min',countyRadioAllowed(site)?()=>countyRadioCall(site):null])
   if(rec.invited&&!rec.radioExtended)rows.push(['Request one more day · '+def.name+' · 10 min',countyRadioAllowed(site,true)?()=>countyRadioCall(site,true):null])
  }
 }
 rows.push(['Call records',countyRadioRecords])
 show('rounds','<small>Red Pine · Contact channel</small><h2>County radio</h2><div class="base-summary"><div><small>Relay</small><strong>'+(b.relayRadio?.fitted?'Fitted':'Not fitted')+'</strong></div><div><small>Power</small><strong>'+powerLeft(b)+' min</strong></div></div><p>'+(b.relayRadio?.fitted?'Each call uses 10 actual game minutes of the current generator run.':'Fit a contact interface at the actual relay breaker box first.')+'</p>'+(people.join('')||'<p>No known contacts. Meet and earn trust in the county first.</p>')+'<details class="base-context"><summary>What this channel can do</summary><p>Call known people once per day. Only someone within their current visit window and not hiding or departed can answer. An existing recruitment rendezvous can be extended once, by one day, after an actual same-day answer. A silent or stale call is not evidence of safety, stock or death. No remote trades or invitations.</p></details>',rows,'',countyRadioLayout)
}
function clothIds(){return kitIds('pack').filter(id=>g.free.kit.items[id].type==='cloth')}
const benchRecipes=[
 {name:'Field dressing',cloth:1,water:1,minutes:20,out:'kits'},
 {name:'Canvas pack',cloth:2,scrap:1,minutes:35,out:'satchel'}
]
// Preview the same whole-minute skill savings earned by consecutive tasks.
function benchBatchMinutes(base,count){
 const experience=skillExperience('workbench'),rank=skillCount('workbench'),bonus=experience-rank
 let total=0
 for(let i=0;i<count;i++){const n=Math.min(20,rank+i)+bonus;total+=Math.max(1,base-(n>=12?Math.floor(base*.2):n>=5?Math.floor(base*.1):0))}
 return total
}
function benchAccess(i){return (i===0||i===2)&&nearby()===i&&shelterQuiet()}
function workbench(i,countyFocus=null,houseFocus=null){
 const b=g.free,k=b.kit,owner=g,kind=houseFocus?'Shelter worktable':countyBenchKind(countyFocus),aid=kind==='Aid station'
 const back=houseFocus?()=>houseMenu(houseFocus):countyFocus?()=>countyRoomSearch(countyRoomFocus()):i===0?diner:()=>rummage(2)
 const at=()=>g===owner&&(houseFocus?houseBenchAccess(houseFocus):countyFocus?!!kind&&sameCountySearch(countyFocus.id)&&shelterQuiet():benchAccess(i))
 const again=()=>workbench(i,countyFocus,houseFocus),rows=[['Back',back]]

 const available=r=>Math.min(5,Math.floor(clothIds().length/r.cloth),r.water?Math.floor(g.water/r.water):5,r.scrap?Math.floor(g.scrap/r.scrap):5)
 const enough=r=>available(r)>=1
 const spend=(n)=>{for(const id of clothIds().slice(0,n))delete k.items[id];recalcKit()}
 const make=(r,count=1)=>{
  let done=0
  if(!Number.isInteger(count)||count<1||count>5||!at()||available(r)<count)return again()
  for(let n=0;n<count&&at()&&enough(r);n++){
   spend(r.cloth);g.water-=r.water||0;g.scrap-=r.scrap||0
   advanceField(skillMinutes('workbench',r.minutes))
   if(r.out==='kits')g.kits++
   else k.items['crafted'+ ++k.serial]={type:r.out,place:'pack',left:patterns[r.out][3]}
   recalcKit();trainFieldSkill('workbench');done++
   fieldLog('Workbench · Crafted '+r.name.toLowerCase()+'.')
  }
  if(done){if(done<count)fieldLog('Workbench · Stopped after '+done+' of '+count+' dressings.');uiClip('craft-select');save()}
  again()
 }
 const dressingBatch=r=>{
  if(!at())return again()
  const count=available(r),options=[['Back to workbench',again]]
  for(let n=2;n<=Math.max(2,count);n++)options.push(['Make '+n+' dressings · '+n*r.cloth+' cloth + '+n*r.water+' water · '+benchBatchMinutes(r.minutes,n)+' min',count>=n?()=>make(r,n):null])
  show('gear','<small>Workbench · Finite carried stock</small><h2>Batch field dressings</h2><p>Cloth '+clothIds().length+' · Water '+g.water+' · Dressings '+g.kits+'</p><p>Make up to five at a time. Time and practice apply to each dressing; work stops if the bench becomes unsafe. No materials are spent until you choose a quantity.</p>',options)
 }
 for(const r of aid?benchRecipes.filter(r=>r.out==='kits'):benchRecipes){
  const minutes=skillMinutes('workbench',r.minutes),label='Craft '+r.name.toLowerCase()+' · '+r.cloth+' cloth'+(r.water?' + 1 water':'')+(r.scrap?' + 1 scrap':'')+' · '+minutes+' min'
  rows.push([label,at()&&enough(r)?()=>make(r):null])
  if(r.out==='kits')rows.push(['Craft batch · field dressings · '+available(r)+' possible',at()&&available(r)>=2?()=>dressingBatch(r):null])
 }
 for(const id of aid?[]:kitIds('pack')){
  const o=k.items[id],p=patterns[o.type]
  if(!['satchel','daypack','frame','coat'].includes(o.type)||o.left>=p[3])continue
  const increment=Math.ceil(p[3]/2),remaining=()=>Math.ceil(Math.max(0,p[3]-o.left)/increment)
  const patch=count=>{
   if(!at()||clothIds().length<count||k.items[id]!==o||o.place!=='pack'||remaining()<count)return again()
   let done=0
   for(let n=0;n<count&&at()&&clothIds().length&&k.items[id]===o&&o.place==='pack'&&o.left<p[3];n++){
    spend(1);advanceField(skillMinutes('workbench',10));o.left=Math.min(p[3],o.left+increment);trainFieldSkill('workbench');fieldLog('Workbench · Patched '+p[0].toLowerCase()+'.');done++
   }
   if(done)save();again()
  }
  rows.push(['Patch '+p[0].toLowerCase()+' · 1 cloth · '+skillMinutes('workbench',10)+' min',at()&&clothIds().length?()=>patch(1):null])
  if(remaining()===2)rows.push(['Patch fully · '+p[0].toLowerCase()+' · 2 cloth · '+benchBatchMinutes(10,2)+' min',at()&&clothIds().length>=2?()=>patch(2):null])

 }
 for(const id of aid?[]:kitIds('pack')){
  const o=k.items[id],p=patterns[o.type],pliers=toolInPack('toolPliers'),saw=toolInPack('toolSaw')
  if(o.left>=p[3])continue
  if(pliers&&['satchel','daypack','frame','coat'].includes(o.type))rows.push(['Clamp patch '+p[0].toLowerCase()+' · 1 cloth · 5 min',at()&&clothIds().length?()=>{
   const t=toolInPack('toolPliers');if(!at()||!t||!clothIds().length||k.items[id]?.place!=='pack'||o.left>=p[3])return again()
   spend(1);t.left--;advanceField(5);o.left=Math.min(p[3],o.left+Math.ceil(p[3]/2));save();again()
  }:null])
  if(saw&&o.type==='frame')rows.push(['Saw-cut frame brace · 1 scrap · 15 min',at()&&g.scrap?()=>{
   const t=toolInPack('toolSaw');if(!at()||!t||!g.scrap||k.items[id]?.place!=='pack'||o.left>=p[3])return again()
   g.scrap--;t.left--;advanceField(15);o.left=Math.min(p[3],o.left+Math.ceil(p[3]/2));save();again()
  }:null])
 }
 show('gear','<small>'+(houseFocus?houseFocus.name:countyFocus?countyFocus.r.name:points[i][2])+' · '+loadText()+'</small><h2>'+(kind||'Workbench')+'</h2><p>Cloth '+clothIds().length+' · Scrap '+g.scrap+' · Water '+g.water+'</p><p>'+(at()?'Craft from carried resources. '+(aid?'This medical station only makes dressings.':'Patch damaged packs and coats here.')+' The world clock advances while you work.':'Reach the bench and clear nearby danger first.')+'</p>',rows,'',benchLayout)
}
// The hidden compartment belongs to the player. Only an explicit gift
// travels outside it. Resolve the reply on inspection, never on the map.
const replies=[
 ['scrap','Found these hinges under the diner steps. Keep the screws.'],
 ['water','I ate between rows. Filled this before they turned off the pump.'],
 ['parts','The spare transmitter won’t need this anymore.'],
 ['scrap','We split your tin three ways. Cut these off the mill gate for you.'],
 ['kits','You saved me a walk into town. This one’s still sealed.'],
 ['water','Nobody came for the freight. I rinsed the dust off the cap.'],
 ['parts','This came out of the night clock. It was running backwards.'],
 ['kits','I heard the ring pull snap and cried. It’s been a while.'],
 ['scrap','Penny dug these up. I told her we owed you.']
]
function packed(bag){return Object.keys(goods).some(k=>bag[k]>0)}
function cacheNotes(){
 const rows=[]
 const k=g.free.kit
 for(const [id,pile] of Object.entries(k.piles)){
  const names=kitIds(id).map(i=>patterns[k.items[i].type][0])
  if(packed(pile.stock))names.push(inventory(pile.stock))
  const [dx,dz]=pile.p.map((v,i)=>Math.round(v-g.p[i]))
  rows.push((isCountySandbox()&&storageLabelText(pile)?storageLabelText(pile):'Bundle')+' · '+(dx?Math.abs(dx)+(dx<0?' m west ':' m east '):'')+(dz?Math.abs(dz)+(dz<0?' m north':' m south'):'')+(!dx&&!dz?'Here':'')+' · '+names.join(', '))
 }
 for(const h of firHomes){
  const s=firState(h)
  if(claimed(h))rows.push('Safehouse · '+h.name)
  for(const [i,stock] of Object.entries(s?.stock||{})){
   const names=kitIds('f'+h.id+i).map(id=>patterns[k.items[id].type][0])
   if(packed(stock))names.push(inventory(stock))
   if(names.length)rows.push(h.name+' · '+firFurniture[i][4]+' · '+names.join(', '))
  }
 }
 for(const [i,c] of Object.entries(g.free.caches||{})){
  if(packed(c.bag)||c.left)rows.push(districts[i][2]+' · '+inventory(c.bag)+(c.left?' · Meal left on day '+c.left:''))
 }
 return rows.length?'<small>Last checked</small><p>'+rows.join('<br>')+'</p>':''
}
function trailCache(o){
 const i=o.site,b=g.free,title=districts[i][2],name=visitors[i][0]
 const c=(b.caches??={})[i]??={bag:{}}
 const [item,note]=replies[i]
 const again=()=>trailCache(o)
 // An absent shift always returns tomorrow. Respect an old shift held in
 // sight at midnight. A later visit can find a reply after several days.
 if(c.left&&dayNumber()>=c.due&&!(b.hold?.site===i&&!b.hold.present&&dayNumber()===c.due)){
  delete c.left
  c.answered=true
  c.bag[item]=(c.bag[item]||0)+1
  fieldLog(title+' · '+name+' left '+goods[item].toLowerCase()+'. “'+note+'”')
  save()
 }
 const buttons=[['Close crate',play]]
 let line='Only you use the false bottom.'
 if(c.answered)line='“'+note+'” — '+name+(available(trails[i])?'<br>Red bag directions in your journal.':'')
 else if(c.left){
  line='Your meal is still under the lid.'
  buttons.push(['Reclaim meal',()=>{if(c.left){delete c.left;g.food++;save()}again()}])
 }else if((i===8&&b.len)||(i===7&&b.dee)){
  line=name+' is heading to Red Pine or staying there. Supplies below stay yours.'
 }else if(!visiting(i)){
  line='“Back tomorrow. — '+name+'” You can leave a meal on top. Supplies below stay yours.'
  buttons.push(['Leave meal for '+name,g.food?()=>{
   if(!c.left&&!c.answered&&g.food>0){
    g.food--;c.left=dayNumber();c.due=c.left+(onRounds(i)?0:1);fieldLog(title+' · Left a meal for '+name+'.');save()
   }
   again()
  }:null])
 }
 // Keep both directions in place as counts change under the thumb.
 if(buttons.length===1)buttons.push(['Field notes',()=>show('journal','<small>Field notes</small><h2>Trail supplies</h2>'+(cacheNotes()||'<p>No stashed supplies.</p>'),[['Back',again]])])
 for(const [k,label] of Object.entries(goods)){
  if(!c.bag[k]&&!g[k])continue
  buttons.push(['Take '+label.toLowerCase()+' · '+(c.bag[k]||0),c.bag[k]?()=>transfer(c.bag,g,k,again):null],
   ['Stash '+label.toLowerCase()+' · '+(g[k]||0),g[k]?()=>transfer(g,c.bag,k,again):null])
 }
 buttons.push(...findRows('c'+i,again))
 if(i===8)buttons.push(['Spring bottles · '+springLeft()+' available',()=>springMenu(o)])
 if(i===8)buttons.push(['Fishing pool · '+fishingLeft()+' fish',()=>fishingMenu(o)])
 if(i===1)buttons.push(['Orchard harvest · '+orchardLeft()+' ripe',()=>orchardMenu(o)])
 if(i===1)buttons.push(['Wildlife tracks',()=>wildlifeMenu(o)])
 if(i===7&&isCountySandbox())buttons.push(['Wild berry patch · '+forageLeft()+' ripe',forageMenu])
 if(i===5)buttons.push(['Abandoned freight cart',()=>freightCartMenu(o)],['Inspect discarded freight · '+(b.roadSalvage?'Searched':'15 min'),()=>roadSalvageMenu(o)])
 const scroll=mode==='trail'?ui.firstElementChild?.scrollTop:0
 show('trail','<small>'+title+' · Pack '+loadUnits()+'/'+kitCapacity()+''+(heavy()?' · Heavy':'')+'</small><h2>False bottom</h2><p>'+line+'</p><p>Stored · '+inventory(c.bag)+'</p>',buttons)
 if(scroll)ui.firstElementChild.scrollTop=scroll
}
// Limited daily ripe fruit adds a repeatable food source without
// refreshing the original finite crate or altering its visitor.
function freightCartMenu(o){
 const b=g.free,safe=here().site===5&&dist(g.p,crate(here()))<2.35&&shelterQuiet()
 show('loot','<small>Ash Freight · Work supplies</small><h2>Abandoned freight cart</h2><p>'+(b.freightCartFound?'Picked clean.':'A parked industrial cart has a small fixed supply of repair materials.')+'</p>',[['Back to crate',()=>trailCache(o)],['Search freight cart · 12 min',safe&&!b.freightCartFound?()=>{
  if(here().site!==5||dist(g.p,crate(here()))>=2.35||!shelterQuiet()||b.freightCartFound)return freightCartMenu(o)
  advanceField(12);b.freightCartFound=true;g.scrap+=2;b.kit.items.freightHammer={type:'workHammer',place:'pack',left:6};recalcKit();save();freightCartMenu(o)
 }:null]])
}
function roadSalvageMenu(o){
 const b=g.free,at=()=>here().site===5&&dist(g.p,crate(here()))<2.35&&shelterQuiet(),ready=!b.roadSalvage&&at()&&typeof ABSENTSalvage==='object'
 show('loot','<small>Freight yard · Discarded freight</small><h2>One discarded freight bundle</h2><p>A small heap of discarded packaging. Search once for a possible useful scrap or part. It takes fifteen minutes, even if empty. No repeat or replenishment.'+(b.roadSalvage?' Already searched.':'')+'</p>',[['Back to crate',()=>trailCache(o)],[b.roadSalvage?'Searched':!at()?'Approach safely':'Search discarded freight · 15 min',ready?()=>{if(b.roadSalvage||!at())return roadSalvageMenu(o);const result=ABSENTSalvage.roll(String(b.worldSeed||'blackwater')+'-freight-bundle-v1');b.roadSalvage={result,day:dayNumber()};advanceField(15);if(result==='scrap'||result==='parts')g[result]++;fieldLog('Discarded freight · '+(result==='empty'?'Nothing useful.':'Found one '+goods[result].toLowerCase()+'.'));save();roadSalvageMenu(o)}:null]])
}
// Fictional seasonal foraging; no real plant-identification instructions.
function foragePoint(){const [x,z]=districts[7],o=cellInfo(x/64,z/64);return [o.x+4,o.z-3]}
function forageSeason(at=g.free.minutes){
 const day=1+Math.floor(at/1440),month=new Date(Date.UTC(2026,9,14+Math.max(0,day-1))).getUTCMonth()
 if(month===11||month<2)return {name:'Winter',cap:0}
 if(month<5)return {name:'Spring',cap:1}
 if(month<8)return {name:'Summer',cap:3}
 return {name:'Autumn',cap:2}
}
function forageLeft(b=g.free){
 const day=1+Math.floor(b.minutes/1440),s=b.forage,used=s?.day===day?Math.max(0,Math.floor(Number(s.taken)||0)):0
 return Math.max(0,forageSeason(b.minutes).cap-used)
}
function forageNear(){
 return isCountySandbox()&&!g.free.cellarSession&&here().site===7&&dist(g.p,foragePoint())<1.9
}
function forageModels(){
 if(!isCountySandbox()||here().site!==7||g.free.cellarSession)return
 const [x,z]=foragePoint()
 if(dist(g.p,[x,z])>14||!visible(x,z,2))return
 const left=forageLeft(),winter=forageSeason().cap===0
 for(let i=0;i<3;i++){
  const a=x+(i-1)*.56,b=z+(i%2)*.36
  for(let j=0;j<3;j++){const angle=j*2.094;cone(a+Math.cos(angle)*.18,b+Math.sin(angle)*.18,.08,.26,.39,winter?0x6a735e:0x4f704c,7)}
  if(i<left)for(let j=0;j<4;j++){const angle=j*1.571+.3;cylinder(a+Math.cos(angle)*.18,b+Math.sin(angle)*.18,.28+(j%2)*.045,.052,.09,0xa95759,6,.045)}
 }
}
function forageMenu(){
 if(!isCountySandbox()||here().site!==7)return play()
 const b=g.free,owner=g,season=forageSeason(),left=forageLeft(),at=()=>g===owner&&g.free===b&&forageNear()&&shelterQuiet(),q=foragePoint()
 const rows=[['Resume',play]]
 if(!forageNear())rows.push(['Mark walking route · '+Math.round(dist(g.p,q))+' m',shelterQuiet()&&dist(g.p,q)<15?()=>{
  if(g!==owner||!shelterQuiet()||here().site!==7)return play();const route=countyLocalPath(q);play();path=route;notice(route.length?'Follow the dotted walk to the low shrubs.':'Walk toward the low shrubs near the crate.')
 }:null])
 rows.push([!forageNear()?'Approach the actual patch':!at()?'Too dangerous to forage':left?'Gather one berry portion · 12 min':season.cap?'Picked today':'No ripe berries this season',at()&&left?()=>{
  if(!at()||!forageLeft())return forageMenu()
  const day=dayNumber();if(b.forage?.day!==day)b.forage={day,taken:0}
  b.forage.taken++;advanceField(12);const k=b.kit;k.items['berries'+ ++k.serial]={type:'berries',place:'pack',left:0,until:b.minutes+patterns.berries[4]}
  recalcKit();fieldLog('Gathered one fictional berry portion at Red Hollow.');save();forageMenu()
 }:null])
 if(atBox())rows.push(['Back to crate',()=>trailCache(here())])
 show('loot','<small>Red Hollow · Field harvest</small><h2>Wild berry patch</h2><div class="base-summary"><div><small>Season</small><strong>'+season.name+'</strong></div><div><small>Ripe today</small><strong>'+left+'/'+season.cap+'</strong></div></div><p>The three low shrubs near the crate are a fictional local food source. They produce no ripe portions in winter, one in spring, three in summer and two in autumn. Gathered fruit spoils after four game hours. The crate stock and other harvests are independent.</p><p>Eat one portion, share two for a community meal or chill them using the existing cabinet. This fictional resource is not a real-world plant guide.</p>',rows)
}
function orchardLeft(){
 const h=g.free.harvest
 return Math.max(0,3-(h?.day===dayNumber()?h.taken:0))
}
function orchardMenu(o){
 const atOrchard=()=>here().site===1&&dist(g.p,crate(here()))<2.35
 const n=orchardLeft(),safe=atOrchard()&&shelterQuiet()
 show('loot','<small>Orchard · '+loadText()+'</small><h2>Orchard harvest</h2><p>Three ripe pears can be gathered from the nearby trees each game day. Picking one takes ten minutes. Each fruit stays fresh for eight hours; eat it on the road or carry it home. The original crate does not refill.</p><p>'+n+' ripe today</p>',[
  ['Back to crate',()=>trailCache(o)],
  [!atOrchard()?'Approach the crate':!safe?'Too dangerous to pick':n?'Pick one pear · 10 min':'Picked today',safe&&n?()=>{
   if(!atOrchard()||!shelterQuiet()||!orchardLeft())return orchardMenu(o)
   const b=g.free,k=b.kit
   if(b.harvest?.day!==dayNumber())b.harvest={day:dayNumber(),taken:0}
   b.harvest.taken++
   advanceField(10)
   k.items['pear'+ ++k.serial]={type:'pear',place:'pack',left:0,until:b.minutes+patterns.pear[4]}
   recalcKit();fieldLog('Picked a ripe pear at the Orchard.');save();orchardMenu(o)
  }:null],...(!g.free.mixedFruitFound?[['Inspect mixed fruit hamper · 10 min',safe?()=>{const b=g.free;if(b.mixedFruitFound||!atOrchard()||!shelterQuiet())return orchardMenu(o);b.mixedFruitFound=true;advanceField(10);const k=b.kit;for(const type of ['apple','banana'])k.items['mixed'+ ++k.serial]={type,place:'pack',left:0,until:b.minutes+patterns[type][4]};recalcKit();fieldLog('Recovered one apple and one banana from an abandoned hamper.');save();orchardMenu(o)}:null]]:[]),['Leave',play],...(!g.free.gardenKitFound?[['Inspect garden gear · 15 min',safe?()=>{
   const b=g.free;if(!atOrchard()||!shelterQuiet()||b.gardenKitFound)return orchardMenu(o)
   advanceField(15);b.gardenKitFound=true;b.kit.items.gardenGloves={type:'gloves',place:'pack',left:6};b.kit.items.gardenCan={type:'wateringCan',place:'pack',left:0,water:0};recalcKit();fieldLog('Recovered a watering can and gardening gloves.');save();orchardMenu(o)
  }:null]]:[])])
}
// Three sealed but untreated bottles at the spring per game day.
function springLeft(){
 const s=g.free.spring
 return Math.max(0,3-(s?.day===dayNumber()?s.taken:0))
}
function rawBottles(){
 return kitIds('pack').filter(id=>g.free.kit.items[id].type==='raw')
}
function springMenu(o){
 const atSpring=()=>here().site===8&&dist(g.p,crate(here()))<2.35
 const available=springLeft(),safe=atSpring()&&shelterQuiet()
 show('loot','<small>Coldwater · '+loadText()+'</small><h2>Spring bottles</h2><p>The water is untested. Up to three filled bottles are left here each day. They count as load, not drinking water. Bring them to the installed filter at Red Pine.</p><p>'+available+' available</p>',[
 ['Back to crate',()=>trailCache(o)],
 [!atSpring()?'Approach the crate':!safe?'Too dangerous to collect':available?'Collect untreated water':'Collected today',safe&&available?()=>{
  if(!atSpring()||!shelterQuiet()||!springLeft())return springMenu(o)
  const b=g.free,k=b.kit
  if(b.spring?.day!==dayNumber())b.spring={day:dayNumber(),taken:0}
  b.spring.taken++
  k.items['raw'+ ++k.serial]={type:'raw',place:'pack',left:0}
  recalcKit();fieldLog('Collected untreated water at Coldwater.');save();springMenu(o)
 }:null],['Leave',play],...(!g.free.rubberBootsFound?[['Take rubber boots · 8 min',safe?()=>{
  if(!atSpring()||!shelterQuiet()||g.free.rubberBootsFound)return springMenu(o)
  const b=g.free;advanceField(8);b.rubberBootsFound=true;b.kit.items.springRubberBoots={type:'rubberBoots',place:'pack',left:2};recalcKit();fieldLog('Found a finite pair of rubber work boots at Coldwater.');save();springMenu(o)
 }:null]]:[])])
}
// A renewable fishing source independent of finite crates and spring bottles.
// Tackle is an abstract game item; this does not give real-world technique.
function fishingLeft(){
 const f=g.free.fishing
 return Math.max(0,2-(f?.day===dayNumber()?f.taken:0))
}
function fishingMenu(o){
 const b=g.free,k=b.kit,at=()=>here().site===8&&dist(g.p,crate(here()))<2.35&&shelterQuiet()
 const rows=[['Back to crate',()=>trailCache(o)]]
 if(!b.fishing?.gear)rows.push(['Prepare fishing tackle · 1 scrap · 15 min',at()&&g.scrap?()=>{
  if(!at()||!g.scrap||b.fishing?.gear)return fishingMenu(o)
  g.scrap--;advanceField(15);b.fishing={gear:true};fieldLog('Prepared reusable fishing tackle at Coldwater.');save();fishingMenu(o)
 }:null])
 else rows.push(['Fish · '+skillMinutes('fishing',25)+' min',at()&&fishingLeft()?()=>{
  if(!at()||!fishingLeft())return fishingMenu(o)
  const f=b.fishing;if(f.day!==dayNumber()){f.day=dayNumber();f.taken=0}f.taken++
  advanceField(skillMinutes('fishing',25));k.items['fish'+ ++k.serial]={type:'fishRaw',place:'pack',left:0,until:b.minutes+patterns.fishRaw[4]}
  recalcKit();trainFieldSkill('fishing');fieldLog('Caught a fresh fish at Coldwater.');save();fishingMenu(o)
 }:null])
 show('loot','<small>Coldwater · Fishing</small><h2>Spring pool</h2><p>'+fishingLeft()+' catch opportunities today. One tackle preparation is reusable. Fish spoil after four hours; cook them at Red Pine before eating.</p>',[...rows,['Leave',play]])
}
function wildlifeMenu(o){
 const b=g.free,at=()=>here().site===1&&dist(g.p,crate(here()))<2.35&&shelterQuiet()
 const present=b.deerFled!==dayNumber(),seen=b.deerSeen===dayNumber()
 show('loot','<small>Orchard · Wildlife</small><h2>Tracks in the grass</h2><p>'+(present?'A deer passes through the orchard during the day. Stay quiet or it will flee.':'Fresh tracks lead away from the orchard; the deer has gone for today.')+'</p>',[
 ['Back to crate',()=>trailCache(o)],
 ['Observe wildlife · 10 min',at()&&g.quiet&&present&&!seen?()=>{if(!at()||!g.quiet||b.deerFled===dayNumber()||b.deerSeen===dayNumber())return wildlifeMenu(o);b.deerSeen=dayNumber();advanceField(10);fieldLog('You observed a deer at the orchard. Noise scares it away; it returns on another day.');save();wildlifeMenu(o)}:null],['Leave',play]])
}
// Stable earliest-expiry order, with actual skill steps and finite heat.
function fishCookingIds(b=g.free){
 return kitIds('pack').filter(id=>b.kit.items[id].type==='fishRaw').sort((a,c)=>(Number(b.kit.items[a].until)||0)-(Number(b.kit.items[c].until)||0)||a.localeCompare(c))
}
function fishCookingPlan(powered,b=g.free){
 const plan=[];let total=0,xp=skillExperience('cooking')
 for(const id of fishCookingIds(b)){
  if(plan.length>=3||plan.length>=g.water)break
  const o=b.kit.items[id],minutes=xp>=12?16:xp>=5?18:20
  if(!(o.until>b.minutes+total+minutes))continue
  if(!powered(total+minutes)||!canAffordRest(total+minutes))break
  total+=minutes;plan.push({id,o,minutes,end:b.minutes+total});xp++
 }
 return {plan,total}
}
function fishCookingStep(b,id,o,minutes){
 g.water--;advanceField(minutes);o.type='fishCooked';o.until=b.minutes+patterns.fishCooked[4];if(isCountySandbox())o.warmUntil=b.minutes+warmMealDuration;trainFieldSkill('cooking')
}
function cookFish(houseFocus=null,countyFocus=null,returnTo=null){
 const b=g.free,k=b.kit,owner=g,powered=minutes=>g===owner&&(countyFocus?countyStovePowered(countyFocus,minutes,b):houseFocus?houseCookAccess(houseFocus)&&houseStovePowered(houseFocus,minutes):nearby()===0&&shelterQuiet())
 const at=()=>powered(skillMinutes('cooking',20))
 const name=countyFocus?.name||houseFocus?.name||'Red Pine',back=returnTo||(countyFocus?()=>countyStoveMenu(countyFocus):houseFocus?()=>houseStoveMenu(houseFocus):kitchen),again=()=>cookFish(houseFocus,countyFocus,returnTo),rows=[[returnTo?'Back to pack detail':'Back to kitchen',back]]
 const apply=(id,o,minutes)=>fishCookingStep(b,id,o,minutes)
 if(isCountySandbox()){
  const quote=fishCookingPlan(powered,b),valid=()=>{
   if(g!==owner||g.free!==b)return false
   const now=fishCookingPlan(powered,b);return now.total===quote.total&&now.plan.length===quote.plan.length&&now.plan.every((r,i)=>r.id===quote.plan[i].id&&r.o===quote.plan[i].o&&r.end===quote.plan[i].end)
  }
  if(quote.plan.length>=2)rows.push(['Prepare '+quote.plan.length+' fish together · '+quote.total+' min',()=>{
   if(!valid())return again()
   show('kitchen','<small>'+name+' · Cookery plan</small><h2>Cook in expiry order</h2><p>'+quote.plan.map((r,i)=>(i+1)+'. Fish · '+Math.ceil(r.o.until-b.minutes)+' min fresh · ready '+clockLabel(r.end%1440)+' ('+r.minutes+' min)').join('<br>')+'</p><p>'+quote.plan.length+' clean water · '+quote.total+' min of actual work'+(countyFocus||houseFocus?' and existing stove heat':'')+'.</p><p>'+timePreview(quote.total)+'</p><p>Each fish has its own eight-hour freshness and limited warmth from the actual finishing time. No progress or ingredient changes until confirmed.</p>',[['Back to fish',again],['Cook batch · '+quote.total+' min',()=>{
    if(!valid())return again();let done=0
    for(const r of quote.plan){if(!powered(r.minutes)||!canAffordRest(r.minutes)||g.water<1||k.items[r.id]!==r.o||r.o.type!=='fishRaw'||r.o.place!=='pack'||r.o.until<=b.minutes+r.minutes||skillMinutes('cooking',20)!==r.minutes)break;apply(r.id,r.o,r.minutes);done++}
    if(done){fieldLog(name+' · Prepared '+done+' actual fish in expiry order.');save()}again()
   }]])
  }])
 }
 for(const id of isCountySandbox()?fishCookingIds(b):kitIds('pack').filter(id=>k.items[id].type==='fishRaw')){
  const o=k.items[id],minutes=skillMinutes('cooking',20),ok=at()&&g.water>0&&o.until>b.minutes+minutes
  rows.push(['Cook fish · 1 water · '+minutes+' min'+(o.until<=b.minutes+minutes?' · Not fresh enough':isCountySandbox()?' · '+Math.ceil(o.until-b.minutes)+' min fresh':''),ok?()=>{
   if(!at()||k.items[id]!==o||o.place!=='pack'||g.water<1||o.until<=b.minutes+skillMinutes('cooking',20))return again()
   apply(id,o,skillMinutes('cooking',20));fieldLog('Cooked the fish at '+name+'.');save();again()
  }:null])
 }
 show('kitchen','<small>'+name+' · Cookery</small><h2>Prepare fish</h2><p>Use one clean bottle for preparation and '+skillMinutes('cooking',20)+' minutes. A cooked fish is one meal, keeps for eight hours and can be shared with a resident. Never use spoiled raw fish.</p><p>Clean water '+g.water+'</p>',rows)
}
const filterCapacity=12
function rainCatchRate(b){return b.rainCatchment?3:2}
function filterLeft(b){return Math.max(0,filterCapacity-(b.filterUsed||0))}
function filterStatus(b){return b.filter?(filterLeft(b)?filterLeft(b)+' / '+filterCapacity+' bottles before cleaning':'Clogged · Clean filter'):'Unbuilt'}
const rainReserveCap=6
function rainReserveCount(b=g?.free){return Math.max(0,Math.min(rainReserveCap,Math.floor(Number(b?.rainReserve?.count)||0)))}
function rainReserveQuote(b=g?.free){
 const clean=b.filter?Math.min(rainCatchRate(b),filterLeft(b)):0
 const raw=b.filter&&b.rainReserve?Math.max(0,Math.min(rainCatchRate(b)-clean,rainReserveCap-rainReserveCount(b))):0
 return {clean,raw,lost:b.filter?rainCatchRate(b)-clean-raw:rainCatchRate(b)}
}
function treatReservePortion(b){
 if(!isCountySandbox()||!b.filter||!b.rainReserve||rainReserveCount(b)<1||!filterLeft(b))return false
 b.rainReserve.count=rainReserveCount(b)-1;b.filterUsed=(b.filterUsed||0)+1;b.store.water++;return true
}
const waterLayout={shell:'water-shell',tabs:true,groups:[
 {title:'Filter',kind:'water-filter',match:s=>/^(Treat one bottle|Treat carried batch|Return to Red Pine|Fit rain filter first|Too dangerous to work|Filter clogged|No untreated bottles|Clean filter|Shared locker)/.test(s)},
 {title:'Reserve',kind:'water-reserve',match:s=>s.startsWith('Treat stored')},
 {title:'Upgrades',kind:'water-upgrades',match:s=>/^(Expand rain catchment|Fit covered reserve)/.test(s)},
 {dock:true,match:()=>true}
]}
function waterStation(){
 const b=g.free,n=rawBottles().length,atDiner=()=>g.free===b&&nearby()===0
 const canClean=()=>atDiner()&&b.filter&&shelterQuiet()&&filterLeft(b)<filterCapacity
 const canExpand=()=>atDiner()&&b.filter&&!b.rainCatchment&&shelterQuiet()&&g.scrap>=3&&g.parts>=1
 const reason=!atDiner()?'Return to Red Pine':!b.filter?'Fit rain filter first':!shelterQuiet()?'Too dangerous to work':!filterLeft(b)?'Filter clogged — clean first':!n?'No untreated bottles':''
 const legacyIntro='<small>Red Pine · Water supply</small><h2>Water station</h2><p>The installed filter can treat one carried bottle in fifteen game minutes. Take the clean bottle with you or store it in the shared locker. Rain collection at 18:00 uses the same filter capacity. Clean it for 30 game minutes without spending materials. Rain during cleaning uses the old capacity. The expanded catchment increases the 18:00 collection from two to three bottles; the filter still has only twelve uses between cleans.</p><p>'+filterStatus(b)+'<br>Catchment · '+rainCatchRate(b)+' bottles maximum per rain'+(b.rainCatchment?' · Expanded':' · Original')+'<br>At current capacity, next rain can collect '+(b.filter?Math.min(rainCatchRate(b),filterLeft(b)):0)+' clean bottles (before any intervening treatment or cleaning).</p><p>Untreated in pack · '+n+'<br>Clean water · '+g.water+'</p>'
 const rows=[
 ['Back to diner',diner],
 [reason||'Treat one bottle · 15 min',reason?null:()=>{
  if(!atDiner()||!b.filter||!shelterQuiet()||!filterLeft(b))return waterStation()
  const id=rawBottles()[0]
  if(!id)return waterStation()
  delete b.kit.items[id];recalcKit();g.water++;b.filterUsed=(b.filterUsed||0)+1;advanceField(15)
  fieldLog('Treated one bottle at Red Pine.');save();waterStation()
 }],['Clean filter · 30 min',canClean()?()=>{
   if(!canClean())return waterStation()
   advanceField(30);b.filterUsed=0
   fieldLog('You cleaned the rain filter.');save();waterStation()
  }:null],['Shared locker',locker],...(!b.rainCatchment?[['Expand rain catchment · 3 scrap + 1 fuse · 45 min',canExpand()?()=>{
   if(!canExpand())return waterStation()
   show('rounds','<small>Red Pine · Water station</small><h2>Expand the catchment?</h2><p>Use three pack scrap and one fuse, and work for 45 minutes. Rain that falls during construction still uses the old catchment. The finished collector raises each future rain to three possible clean bottles but retains the existing filter wear.</p>',[['Back to water station',waterStation],['Fit expanded catchment',()=>{if(!canExpand())return waterStation();g.scrap-=3;g.parts--;advanceField(45);b.rainCatchment=true;fieldLog('You fitted extra gutters and a second rain collector at Red Pine.');save();waterStation()}]])
  }:null]]:[])]
 if(!isCountySandbox())return show('rounds',legacyIntro,rows)
 const carriedCount=()=>Math.min(5,rawBottles().length,filterLeft(b)),ready=()=>atDiner()&&shelterQuiet()&&b.filter
 const carriedBatch=()=>{
  if(!ready())return waterStation()
  const count=carriedCount(),choices=[['Back to water station',waterStation]]
  for(let n=2;n<=Math.max(2,count);n++)choices.push(['Treat '+n+' carried portions · '+(n*15)+' min → pack',count>=n?()=>{
   if(!ready()||carriedCount()<n)return waterStation()
   let done=0
   for(let j=0;j<n&&ready()&&carriedCount()>0;j++){
    const id=rawBottles()[0];if(!id)break
    delete b.kit.items[id];recalcKit();b.filterUsed=(b.filterUsed||0)+1;g.water++;done++;advanceField(15)
   }
   if(done){fieldLog('Treated '+done+' of '+n+' carried game water portions at Red Pine.');save()}waterStation()
  }:null])
  show('rounds','<small>Red Pine · Finite game filter</small><h2>Treat carried portions</h2><p>Untreated in pack '+rawBottles().length+' · Filter uses '+filterLeft(b)+' · Clean in pack '+g.water+'</p><p>Each selected portion takes 15 game minutes and one filter use. The 18:00 rain also uses the filter; the batch stops if it becomes clogged or unsafe. No materials are spent until you select a quantity.</p>',choices)
 }
 rows.push(['Treat carried batch · '+carriedCount()+' possible',ready()&&carriedCount()>=2?carriedBatch:null])
 if(!b.rainReserve)rows.push(['Fit covered reserve · 3 scrap · 30 min',atDiner()&&b.filter&&shelterQuiet()&&g.scrap>=3?()=>{
  if(!atDiner()||!b.filter||b.rainReserve||!shelterQuiet()||g.scrap<3)return waterStation()
  g.scrap-=3;advanceField(30);b.rainReserve={count:0};fieldLog('Fitted a covered untreated rain reserve.');save();panelTabs['water-shell']=1;waterStation()
 }:null])
 else for(const count of [1,2,3])rows.push(['Treat stored '+count+' · '+(count*15)+' min → locker',atDiner()&&shelterQuiet()&&b.filter&&rainReserveCount(b)>=count&&filterLeft(b)>=count?()=>{
  if(!atDiner()||!shelterQuiet()||!b.filter||rainReserveCount(b)<count||filterLeft(b)<count)return waterStation()
  let done=0;for(let i=0;i<count;i++){if(!treatReservePortion(b))break;done++;advanceField(15)}
  fieldLog('Treated '+done+' stored rain portion'+(done===1?'':'s')+' into the shared locker.');save();waterStation()
 }:null])
 const q=rainReserveQuote(b)
 const cards='<div class="base-summary"><div><small>Locker</small><strong>'+b.store.water+'</strong></div><div><small>Filter</small><strong>'+(b.filter?filterLeft(b)+'/12':'—')+'</strong></div><div><small>Reserve</small><strong>'+(b.rainReserve?rainReserveCount(b)+'/6':'—')+'</strong></div><div><small>Pack clean</small><strong>'+g.water+'</strong></div></div>'
 show('rounds','<small>Red Pine · Water supply</small><h2>Water station</h2>'+cards+'<details class="base-context"><summary>Next rain · '+q.clean+' clean · '+q.raw+' stored untreated</summary><p>At 18:00 the existing catchment produces at most '+rainCatchRate(b)+' portions. '+q.lost+' would be lost at current capacity. A fitted reserve holds overflow only; no extra water is created. Untreated portions cannot be drunk until processed. Cleaning takes 30 minutes; construction and cleaning do not retroactively change an earlier rain.</p><p>Untreated in pack · '+n+'</p></details>',rows,'',waterLayout)
}
// Keep individual expiry and ownership in the existing inventory. The
// shared food shelf is not interchangeable with the non-perishable tins.
const freshShelf='shared-food'
const smallMealFoods=['pear','apple','banana','berries','produce'],wholeMealFoods=['roll','fishCooked','stew']
const shareableFood=type=>smallMealFoods.includes(type)||wholeMealFoods.includes(type)
const coldShelf='county-cold-shelf',coldCapacity=8
function coldFood(o){return !!o&&Number.isFinite(o.until)&&o.until>0&&(shareableFood(o.type)||o.type==='fishRaw')}
function coldPowerMinutes(b,start,end){return b.mech?.installed?Math.max(0,Math.min(end,Number(b.mech.until)||0)-start):0}
function coldUntil(o,b,start,end){
 if(!o||!Number.isFinite(o.until)||o.until<=start||o.place!==coldShelf||!b.coldReserve)return o?.until||0
 const minutes=Math.min(coldPowerMinutes(b,start,end),(o.until-start)*4)
 return o.until+minutes*.75
}
function coldStorageStep(b,start,end){
 if(!isCountySandbox()||!b.coldReserve||!b.kit?.items)return
 for(const o of Object.values(b.kit.items))if(o.place===coldShelf&&coldFood(o))o.until=coldUntil(o,b,start,end)
}
function coldAccess(){return isCountySandbox()&&nearby()===0&&shelterQuiet()&&!g.free.cellarSession}
const coldLayout={shell:'cold-shell',tabs:true,groups:[
 {title:'Take',kind:'cold-take',match:s=>/^(Take |Discard spoiled)/.test(s)},
 {title:'Store',kind:'cold-store',match:s=>s.startsWith('Store ')},
 {title:'Settings',kind:'cold-settings',match:s=>/^(Fit cold cabinet|Share chilled food|Keep chilled food private|Workshop power)/.test(s)},
 {dock:true,match:()=>true}
]}
function coldStorageMenu(){
 if(!isCountySandbox())return locker()
 const b=g.free,k=b.kit,at=()=>g.free===b&&coldAccess(),cold=b.coldReserve,weight=kitLoad(coldShelf),rows=[['Back to locker',locker],['Resume',play]]
 if(!cold)rows.push(['Fit cold cabinet · 3 scrap + 1 fuse · 35 min',at()&&b.mech?.installed&&g.scrap>=3&&g.parts>0?()=>{
  if(!at()||b.coldReserve||!b.mech?.installed||g.scrap<3||g.parts<1)return coldStorageMenu()
  g.scrap-=3;g.parts--;advanceField(35);b.coldReserve={shared:false};fieldLog('Fitted a cold cabinet to the existing generator circuit.');save();panelTabs['cold-shell']=1;coldStorageMenu()
 }:null])
 else{
  const kOwner=b.coldReserve
  for(const id of kitIds(coldShelf)){
   const o=k.items[id];rows.push([(expired(o)?'Discard spoiled ':'Take ')+patterns[o.type][0].toLowerCase()+' · '+kitHint(o),at()?()=>{
    if(at()&&b.coldReserve===kOwner&&k.items[id]===o&&o.place===coldShelf){if(expired(o)){delete k.items[id];recalcKit();save()}else kitMove(id,'pack')}
    coldStorageMenu()
   }:null])
  }
  for(const id of kitIds('pack')){const o=k.items[id],p=patterns[o.type];if(!coldFood(o)||expired(o)||Object.values(k.slots).includes(id))continue
   rows.push(['Store '+p[0].toLowerCase()+' · '+kitHint(o),at()&&weight+p[2]<=coldCapacity?()=>{
    if(at()&&b.coldReserve===kOwner&&k.items[id]===o&&o.place==='pack'&&!expired(o)&&!Object.values(k.slots).includes(id)&&kitLoad(coldShelf)+p[2]<=coldCapacity)kitMove(id,coldShelf)
    coldStorageMenu()
   }:null])
  }
  rows.push([cold.shared?'Keep chilled food private':'Share chilled food at breakfast',at()?()=>{
   if(at()&&b.coldReserve===kOwner){cold.shared=!cold.shared;fieldLog(cold.shared?'Agreed to share edible chilled food at breakfast.':'Reserved chilled food for the player.');save()}
   coldStorageMenu()
  }:null])
 }
 rows.push(['Workshop power · '+(powerLeft(b)?powerLeft(b)+' min':'Off'),mechMenu])
 const status=cold?(powerLeft(b)?'Powered · '+powerLeft(b)+' min left':'Unpowered · normal spoilage'):'Not fitted'
 const shared=cold?.shared?'Shared edible food eligible for the table':'Private · breakfast leaves it alone'
 const intro='<small>Red Pine · Food storage</small><h2>Cold cabinet</h2><div class="resource-stack"><strong>'+weight+' / '+coldCapacity+'</strong><span>'+status+'<br>'+shared+'</span></div><details class="base-context"><summary>How cold storage works</summary><p>Fitting needs an installed generator and real materials. While that finite generator runs, stored perishable food loses fictional freshness at one-quarter speed. Without power it expires normally, and already spoiled food never revives. Sharing is optional and only edible meal items count; raw fish stays private. Equipped belt items must be removed before storing. Food can be taken, used or discarded as before.</p></details>'
 const layout=!cold&&panelTabs['cold-shell']==null?{...coldLayout}:coldLayout
 if(!cold)panelTabs['cold-shell']=2
 show('locker',intro,rows,'',layout)
}
function sharedFresh(at=g.free.minutes){
 const b=g.free,k=b.kit,ids=kitIds(freshShelf)
 if(isCountySandbox()&&b.coldReserve?.shared)ids.push(...kitIds(coldShelf).filter(id=>shareableFood(k.items[id].type)))
 const expiry=id=>k.items[id].place===coldShelf?coldUntil(k.items[id],b,b.minutes,Math.max(b.minutes,at)):k.items[id].until
 return ids.filter(id=>expiry(id)>at).sort((a,c)=>expiry(a)-expiry(c))
}
function freshMeals(at=g.free.minutes){
 const ids=sharedFresh(at),k=g.free.kit
 return ids.filter(id=>wholeMealFoods.includes(k.items[id].type)).length+Math.floor(ids.filter(id=>smallMealFoods.includes(k.items[id].type)).length/2)
}
function freshMealDescription(at=g.free.minutes){
 const ids=sharedFresh(at),k=g.free.kit,n=ids.filter(id=>wholeMealFoods.includes(k.items[id].type)).length,small=ids.filter(id=>smallMealFoods.includes(k.items[id].type)).length
 const r=typeof ABSENTShiftTools==='object'?ABSENTShiftTools.rationSummary(n,small):{whole:freshMeals(at),half:small%2===1}
 return r.whole+' meals'+(r.half?(ids.some(id=>k.items[id].type==='produce')?' + half fruit/greens portion':' + half fruit portion'):'')
}
function nextBreakfast(){
 const b=g.free
 return (Math.floor((b.minutes-480)/1440)+1)*1440+480
}
function tablePriority(b){return b.tablePriority==='circle'&&isCountySandbox()?'circle':['len','dee','alternate'].includes(b.tablePriority)?b.tablePriority:'len'}
function deeFirstAt(b,day){const p=tablePriority(b);return p==='dee'||p==='alternate'&&day%2===0}
const tableNames={len:'Len',dee:'Dee',rhea:'Rhea',noel:'Noel',inez:'Inez'}
function residentMealOrder(b,at){
 const day=1+Math.floor(at/1440),base=deeFirstAt(b,day)?['dee','len','rhea','noel','inez']:['len','dee','rhea','noel','inez']
 const ready=base.filter(key=>b[key]&&(!b[key].arrives||b[key].arrives<=at))
 if(tablePriority(b)!=='circle'||ready.length<2)return ready
 const offset=(day-1)%ready.length
 return [...ready.slice(offset),...ready.slice(0,offset)]
}
function tableOrder(b,at){
 const rows=[]
 if(b.rations?.enabled)rows.push({name:'June',missed:b.rations.missed||0})
 for(const key of residentMealOrder(b,at))rows.push({name:tableNames[key],missed:b[key].missed||0})
 return rows
}
// Conditional inventory snapshot; don't claim tomorrow's weather, runs or
// garden yields have already happened. Expiry is evaluated at the actual cut.
function gardenMealCount(b,at=b.minutes){return b.gardenTable&&b.bed?.portions>=2&&b.bed.due>at?Math.floor(b.bed.portions/2):0}
function tableForecast(b,at=nextBreakfast()){
 const order=tableOrder(b,at),shelf=freshMeals(at),garden=gardenMealCount(b,at),fresh=shelf+garden,tins=Math.max(0,b.store.food||0),water=Math.max(0,b.store.water||0),need=order.length
 const rows=order.map((row,i)=>({...row,food:i<fresh+tins,water:i<water}))
 return {at,need,fresh,shelf,garden,tins,water,shortFood:Math.max(0,need-fresh-tins),shortWater:Math.max(0,need-water),rows}
}
// A voluntary transfer fills only the next actual forecast shortage.
// Existing pack goals and clipped belt food are left untouched by default.
function breakfastBasketQuote(b=g.free){
 const f=tableForecast(b),k=b.kit,at=f.at,shared=sharedFresh(at),half=shared.filter(id=>smallMealFoods.includes(k.items[id].type)).length%2
 let need=f.shortFood,odd=half,items=[]
 const pinned=new Set(Object.values(k.slots)),eligible=kitIds('pack').filter(id=>{const o=k.items[id];return !pinned.has(id)&&shareableFood(o.type)&&o.until>at}).sort((a,c)=>k.items[a].until-k.items[c].until||a.localeCompare(c))
 const whole=eligible.filter(id=>wholeMealFoods.includes(k.items[id].type)),small=eligible.filter(id=>smallMealFoods.includes(k.items[id].type))
 while(need>0){
  const takeSmall=odd?1:2,group=small.length>=takeSmall?small.slice(0,takeSmall):[]
  if(!whole.length&&!group.length)break
  const ids=whole.length&&(!group.length||k.items[whole[0]].until<=k.items[group[0]].until)?[whole.shift()]:small.splice(0,takeSmall)
  if(smallMealFoods.includes(k.items[ids[0]].type))odd=0
  items.push(...ids.map(id=>({id,type:k.items[id].type,until:k.items[id].until})));need--
 }
 const minimumFood=packGoalValue('food',b),minimumWater=packGoalValue('water',b)
 const tins=Math.min(need,Math.max(0,g.food-minimumFood)),water=Math.min(f.shortWater,Math.max(0,g.water-minimumWater))
 return {at,beforeFood:f.shortFood,beforeWater:f.shortWater,minimumFood,minimumWater,packFood:g.food,packWater:g.water,items,tins,water,afterFood:need-tins,afterWater:f.shortWater-water,storeFood:b.store.food||0,storeWater:b.store.water||0}
}
function breakfastBasketMenu(){
 if(!isCountySandbox())return tableForecastMenu()
 const owner=g,b=g.free,q=breakfastBasketQuote(b),k=b.kit,refs=q.items.map(r=>k.items[r.id]),local=()=>g===owner&&g.free===b&&nearby()===0&&shelterQuiet()
 const total=q.items.length+q.tins+q.water
 const valid=()=>local()&&JSON.stringify(breakfastBasketQuote(b))===JSON.stringify(q)&&refs.every((o,i)=>k.items[q.items[i].id]===o)
 const cards='<div class="base-summary"><div><small>Meal shortage</small><strong>'+q.beforeFood+' → '+q.afterFood+'</strong></div><div><small>Bottle shortage</small><strong>'+q.beforeWater+' → '+q.afterWater+'</strong></div><div><small>Pack goals</small><strong>'+q.minimumFood+' meal · '+q.minimumWater+' water</strong></div></div>'
 show('locker','<small>Red Pine · Shared breakfast</small><h2>Prepare breakfast basket</h2>'+cards+'<p>Transfer '+q.tins+' sealed meal'+(q.tins===1?'':'s')+' and '+q.water+' clean bottle'+(q.water===1?'':'s')+' into the actual shared locker.</p>'+(q.items.length?'<p>Fresh shelf: '+q.items.map(r=>safe(patterns[r.type][0])+' ('+Math.ceil(r.until-q.at)+' min fresh after breakfast)').join(' · ')+'</p>':'<p>No eligible fresh portions required or available.</p>')+'<p>Carried tins '+q.packFood+' → '+(q.packFood-q.tins)+' · bottles '+q.packWater+' → '+(q.packWater-q.water)+'. Only food that remains fresh at the next 08:00, and no equipped belt food. Existing carried minimum goals protect sealed meals and bottles. No food is eaten until the real breakfast; future arrivals or stock changes may change the forecast.</p>',[
  ['Back to forecast',tableForecastMenu],['Set pack minimums',()=>packGoalsMenu(breakfastBasketMenu)],['Share planned breakfast supplies',local()&&total?()=>{
   if(!valid())return breakfastBasketMenu()
   for(const row of q.items)k.items[row.id].place=freshShelf
   g.food-=q.tins;g.water-=q.water;b.store.food=(b.store.food||0)+q.tins;b.store.water=(b.store.water||0)+q.water;recalcKit();fieldLog('Shared '+total+' actual portions for the next breakfast, retaining the quoted pack minimums.');save();breakfastBasketMenu()
  }:null]])
}
function tableForecastMenu(){
 const b=g.free,f=tableForecast(b),at=()=>g.free===b&&nearby()===0&&shelterQuiet()
 const rows=[['Back to community',communityMenu],['Shared locker',locker],...(isCountySandbox()?[['Prepare breakfast basket',breakfastBasketMenu]]:[]),['Garden breakfast · '+(b.gardenTable?'On':'Off'),b.bed&&at()?gardenTableMenu:null]]
 if(b.len&&b.dee)for(const [id,label] of [['len','Len then Dee'],['dee','Dee then Len'],['alternate','Alternate residents each day']]){
  const chosen=tablePriority(b)===id
  rows.push([label+(chosen?' · Selected':''),!chosen&&at()?()=>{if(!at()||!b.len||!b.dee)return tableForecastMenu();b.tablePriority=id;fieldLog('Shared table priority · '+label+'.');save();tableForecastMenu()}:null])
 }
 if(isCountySandbox()&&(['len','dee','rhea','noel','inez'].filter(k=>b[k]).length>=2||tablePriority(b)==='circle')){const selected=tablePriority(b)==='circle';rows.push([selected?'Rotate all residents · Selected':'Rotate all residents',!selected&&at()?()=>{if(!at())return tableForecastMenu();b.tablePriority='circle';fieldLog('Shared table priority · Rotate every eligible resident daily.');save();tableForecastMenu()}:null]);if(selected&&!(b.len&&b.dee))rows.push(['Use fixed resident order',at()?()=>{if(!at())return tableForecastMenu();b.tablePriority='len';save();tableForecastMenu()}:null])}
 const results=f.rows.map(q=>'<p><strong>'+q.name+'</strong> · '+(q.food?'Meal':'No meal')+' / '+(q.water?'Bottle':'No bottle')+(q.name!=='June'&&q.missed>=3&&(!q.food||!q.water)?' · May leave if shortage occurs':'')+'</p>').join('')
 show('rounds','<small>Red Pine · Day '+(1+Math.floor(f.at/1440))+' at '+clockLabel(f.at)+'</small><h2>Breakfast forecast</h2><p>'+f.need+' expected breakfast'+(f.need===1?'':'s')+' · '+f.fresh+' fresh meal'+(f.fresh===1?'':'s')+' still edible at 08:00'+(b.gardenTable?' ('+f.shelf+' shelf, '+f.garden+' ripe tray)':'')+' · '+f.tins+' tins · '+f.water+' bottles now in the locker.</p><p>'+(f.shortFood||f.shortWater?'Projected shortage · '+f.shortFood+' meal'+(f.shortFood===1?'':'s')+' / '+f.shortWater+' bottle'+(f.shortWater===1?'':'s'):'Current stock covers the expected table.')+'</p>'+(results||'<p>No automatic breakfasts scheduled.</p>')+'<p>Snapshot only: future rain, supply returns, preserving, new donations and withdrawals can change this. Pack supplies are excluded. June’s enabled breakfast always comes first. Fixed order follows the existing Len/Dee priority, then Rhea, Noel and Inez. Alternate switches Len and Dee. Rotate all shifts the actual eligible roster by one position per game day, so no specialist is always last. Arrivals and departures can change the rotation. Everyone eats before optional work.</p>',rows)
}
function breakfastFood(){
 const b=g.free,k=b.kit,ids=sharedFresh(),roll=ids.find(id=>wholeMealFoods.includes(k.items[id].type)),pears=ids.filter(id=>smallMealFoods.includes(k.items[id].type)).slice(0,2)
 const meal=roll&&(pears.length<2||k.items[roll].until<=k.items[pears[0]].until)?[roll]:pears.length===2?pears:[]
 if(meal.length){
  for(const id of meal)delete k.items[id]
  return 'fresh food'
 }
 if(gardenMealCount(b)>0){const r=b.bed,crop=r.crop;r.portions-=2;if(!r.portions)clearBed();return 'two fresh portions of '+seeds[crop].name.toLowerCase()}
 if(b.store.food>0){b.store.food--;return 'a tin'}
 return ''
}
function gardenTableMenu(back=tableForecastMenu,backLabel='Back to breakfast forecast'){
 const b=g.free,at=()=>g.free===b&&nearby()===0&&shelterQuiet()&&!!b.bed
 show('rounds','<small>Red Pine · Garden</small><h2>Garden breakfast</h2><p>Allow residents to eat two already-ripe portions from the garden at 08:00 if the fresh shelf cannot provide a full meal, before any tin is opened. They still need one clean bottle. The tray’s real remaining portions and original deadline are used; no harvest or food appears from an unripe or spoiled crop. No scrap is spent.</p><p>Enabled garden breakfast serves everyone before June’s optional tin preservation; any later work may use only what’s left. You can switch back to manual harvesting at any time.</p><p>Currently '+(b.gardenTable?'enabled':'disabled')+' · '+bedState()+'</p>',[[backLabel,back],[b.gardenTable?'Disable garden breakfast':'Enable garden breakfast',at()?()=>{if(!at())return gardenTableMenu(back,backLabel);b.gardenTable=!b.gardenTable;fieldLog(b.gardenTable?'Agreed to share ripe garden portions at breakfast.':'Returned to manual garden sharing.');save();gardenTableMenu(back,backLabel)}:null]])
}
function freshShelfMenu(){
 const b=g.free,k=b.kit,safe=()=>nearby()===0&&shelterQuiet(),rows=[['Back to locker',locker],...(isCountySandbox()?[['Cold cabinet',coldStorageMenu]]:[])]
 const still=(id,place)=>safe()&&k.items[id]?.place===place
 for(const id of kitIds(freshShelf)){
  const o=k.items[id]
  rows.push([(expired(o)?'Discard spoiled ':'Take ')+patterns[o.type][0].toLowerCase()+' · '+kitHint(o),safe()?()=>{
   if(still(id,freshShelf)){
    if(expired(o)){delete k.items[id];save()}else kitMove(id,'pack')
   }
   freshShelfMenu()
  }:null])
 }
 for(const id of kitIds('pack').filter(id=>shareableFood(k.items[id].type)&&!expired(k.items[id]))){
  const o=k.items[id]
  rows.push(['Share '+patterns[o.type][0].toLowerCase()+' · '+kitHint(o),safe()?()=>{
   if(still(id,'pack')&&!expired(o))kitMove(id,freshShelf)
   freshShelfMenu()
  }:null])
 }
 show('locker','<small>Red Pine · Shared food</small><h2>Fresh shelf</h2><p>Share two fresh small portions (fruit or garden greens), one bread roll, a cooked fish or a hot pot meal for a resident breakfast. They use fresh food before tins, oldest available meal first. Shelf food keeps its original expiry. Optional shared chilled food uses its real powered expiry. One lone fruit or greens portion is not a meal. Water is still needed.</p><p>Fresh meals now · '+freshMeals()+'<br>Still fresh at next 08:00 · '+freshMeals(nextBreakfast())+'</p>',rows)
}
function lockerStacks(){
 const b=g.free,at=()=>g.free===b&&nearby()===0&&shelterQuiet(),rows=[['Back to shared locker',locker]]
 for(const [key,label] of Object.entries(goods)){
  if(g[key]>0)rows.push(['Store '+label.toLowerCase()+' · '+g[key]+' in pack',at()?()=>lockerQuantity(key,'store'):null])
  if(b.store[key]>0)rows.push(['Take '+label.toLowerCase()+' · '+b.store[key]+' in locker',at()?()=>lockerQuantity(key,'take'):null])
 }
 show('locker','<small>Red Pine · Shared provisions</small><h2>Move a stack</h2><p>Select a direction and quantity. The original one-unit buttons remain available in the locker. No time passes until you resume the game, and no materials are created.</p><p>Pack · '+inventory(g)+'<br>Locker · '+inventory(b.store)+'</p>',rows)
}
function lockerQuantity(key,direction,amount=1){
 const b=g.free,store=direction==='store'
 if(!Object.hasOwn(goods,key)||(!store&&direction!=='take'))return lockerStacks()
 const from=store?g:b.store,to=store?b.store:g,available=Math.max(0,from[key]||0)
 const n=Math.min(available,Math.max(1,Math.floor(Number.isFinite(amount)?amount:1))),label=goods[key].toLowerCase()
 const at=()=>g.free===b&&nearby()===0&&shelterQuiet(),change=q=>lockerQuantity(key,direction,q)
 const verb=store?'Store':'Take',unit=key==='scrap'?2:1,after=loadUnits()+(store?-1:1)*n*unit
 show('locker','<small>Red Pine · '+(store?'Pack to locker':'Locker to pack')+'</small><h2>'+verb+' '+label+'</h2><div class="resource-stack"><strong>'+n+'</strong><span>of '+available+' available</span></div><p>Pack load after transfer · '+Math.max(0,after)+' / '+kitCapacity()+(after>kitCapacity()?' · Heavy pack':'')+'</p><p>Selection alone changes nothing. The move button transfers exactly the displayed amount.</p>',[
 ['Back to stack list',lockerStacks],['One less',n>1?()=>change(n-1):null],['One more',n<available?()=>change(n+1):null],['Five more',n<available?()=>change(n+5):null],['Select all '+available,available>0&&n!==available?()=>change(available):null],
 [verb+' '+n+' '+label,at()&&n>0?()=>{if(!at()||from[key]<n)return lockerQuantity(key,direction,n);from[key]-=n;to[key]=(to[key]||0)+n;fieldLog((store?'Stored':'Took')+' '+n+' '+label+' '+(store?'in':'from')+' the shared locker.');save();lockerStacks()}:null]])
}
const restockPriority=['water','food','kits','parts','scrap']
function restockAccess(b){return isCountySandbox()&&g.free===b&&nearby()===0&&shelterQuiet()}
function restockReserves(b=g.free){
 const forecast=tableForecast(b),reserves={water:forecast.need+optionalWorkReserve(b,'water'),food:Math.max(0,forecast.need-forecast.fresh),scrap:optionalWorkReserve(b,'scrap'),kits:0,parts:0}
 return {forecast,reserves}
}
function restockQuote(b=g.free){
 const {forecast,reserves}=restockReserves(b)
 const facts=packGoalFacts(b),load=loadUnits(),capacity=kitCapacity(),rows=[];let remaining=Math.max(0,capacity-load)
 for(const key of restockPriority){
  const q=facts.find(r=>r.key===key),stock=Math.max(0,Math.floor(Number(b.store?.[key])||0)),reserve=reserves[key],unit=key==='scrap'?2:1
  const take=Math.min(q.missing,Math.max(0,stock-reserve),Math.floor(remaining/unit));remaining-=take*unit
  rows.push({...q,stock,reserve,unit,take})
 }
 return {load,capacity,after:load+rows.reduce((n,r)=>n+r.take*r.unit,0),total:rows.reduce((n,r)=>n+r.take,0),at:forecast.at,rows}
}
function restockCommit(b,quote,back=locker,backLabel='Back to shared locker'){
 if(!restockAccess(b)||!quote.total||JSON.stringify(restockQuote(b))!==JSON.stringify(quote))return restockMenu(back,backLabel)
 for(const row of quote.rows)if(row.take){b.store[row.key]-=row.take;g[row.key]+=row.take}
 fieldLog('Resupplied '+quote.total+' actual units from the shared locker, preserving the quoted table and work reserves.');save();restockMenu(back,backLabel)
}
function restockMenu(back=locker,backLabel='Back to shared locker'){
 if(!isCountySandbox())return back()
 const b=g.free,q=restockQuote(b),rows=q.rows.filter(r=>r.target),active=q.rows.some(r=>r.target)
 const cards='<div class="base-summary"><div><small>Pack now</small><strong>'+q.load+'/'+q.capacity+'</strong></div><div><small>After restock</small><strong>'+q.after+'/'+q.capacity+'</strong></div><div><small>Units moved</small><strong>'+q.total+'</strong></div></div>'
 const plan=rows.map(r=>'<p><strong>'+safe(goods[r.key])+' · '+r.carried+' → '+(r.carried+r.take)+' / '+r.target+'</strong><br>Take '+r.take+' · Locker '+r.stock+' → '+(r.stock-r.take)+(r.reserve?' · Protected '+r.reserve:'')+'</p>').join('')
 show('locker','<small>Red Pine · Pack goals</small><h2>Resupply pack</h2>'+cards+(plan||'<p>No pack goals are set. Choose carried minimums first.</p>')+'<details class="base-context"><summary>'+(restockAccess(b)?'At the shared locker':'Return to the actual shared locker')+'</summary><p>One optional batch fills missing actual pack goals up to normal capacity, in order water, meals, dressings, fuses, scrap. It protects predicted next breakfast tins and bottles, plus the current optional water and scrap work reserves. It uses existing food forecasts only, not future rain or arrivals beyond the recorded roster. Already carried extras are never removed. If stock, goals, weight or reserve changes, the quote must be reviewed again.</p></details>',[[backLabel,back],['Set pack goals',()=>packGoalsMenu(()=>restockMenu(back,backLabel))],['Take '+q.total+' planned supplies',active&&q.total&&restockAccess(b)?()=>restockCommit(b,q,back,backLabel):null]])
}
function locker(){
 const s=g.free.store,buttons=[]
 for(const [k,n] of Object.entries(goods)){
  if(!s[k]&&!g[k])continue
  buttons.push(['Take '+n.toLowerCase()+' · '+(s[k]||0),s[k]?()=>transfer(s,g,k,locker):null])
  buttons.push(['Store '+n.toLowerCase()+' · '+(g[k]||0),g[k]?()=>transfer(g,s,k,locker):null])
 }
 const counts=bag=>Object.entries(goods).map(([key,name])=>'<span><small>'+safe(name)+'</small><b>'+Number(bag[key]||0)+'</b></span>').join('')
 const scroll=mode==='locker'?ui.querySelector?.('.tab-body')?.scrollTop:0
 show('locker','<small>Red Pine Diner</small><h2>Shared locker</h2><div class="locker-overview"><div><h3>Shared locker</h3>'+counts(s)+'</div><div><h3>Your pack</h3>'+counts(g)+'</div></div>',[['Back to diner',diner],...(isCountySandbox()?[['Resupply pack',restockMenu]]:[]),...buttons,['Fresh shelf · '+freshMealDescription(),freshShelfMenu],...(isCountySandbox()?[['Cold cabinet · '+(g.free.coldReserve?kitLoad(coldShelf)+'/8':'Not fitted'),coldStorageMenu]]:[]),['Move a stack',lockerStacks]],'',storageLayout)
 if(scroll){const body=ui.querySelector?.('.tab-body');if(body)body.scrollTop=scroll}
}
// The same saved trip drives the home roster, the county actor and delivery.
// Use the item to recognise runs already in progress in older saves.
const runs={food:1,kits:4,water:8}
function routeName(trip){return districts[trip.kind==='county-cache'?trip.site:runs[trip.item]]?.[2]||'County route'}
function runStatus(b){
 const trip=b.trip
 if(!trip)return 'June is at the diner.'
 return 'June · '+routeName(trip)+' · '+(trip.kind==='county-cache'?(trip.picked?'Returning with '+trip.n+' '+goods[trip.item].toLowerCase()+' · ':trip.source==='wreck'?'Trunk collection · ':'Cache collection · '):'')+Math.ceil(trip.back-b.minutes)+' min until home.'
}
// A cache collection moves existing player-owned county stock, never the
// generated ordinary-run bonus. Pickup and arrival are separate saved events.
function countyCourierReady(){const b=g.free;return isCountySandbox()&&nearby()===0&&shelterQuiet()&&b.helped&&!b.trip&&b.lastRun!==dayNumber()}
function countyCourierStock(site,fixture){return g.free?.countyInteriors?.[site]?.[fixture]}
function countyCourierLimit(site,fixture,item){
 if(!Object.hasOwn(goods,item))return 0
 return Math.max(0,Math.min(item==='scrap'?2:5,Math.floor(Number(countyCourierStock(site,fixture)?.[item])||0)))
}
function countyCourierMenu(){
 if(!isCountySandbox())return diner()
 const b=g.free,rows=[['Back to diner',diner],['Collection notebook',collectionNotebook]]
 if(b.helped&&!b.trip)for(const [site,r] of Object.entries(countyRooms))for(const [n,entry] of r.fixtures.entries()){
  const stock=countyCourierStock(site,n);if(stock&&lootSnapshot(stock).total)rows.push([r.name+' · '+entry[0],()=>countyCourierItems(Number(site),n)])
 }
 if(b.helped&&!b.trip)for(const [raw,record] of Object.entries(b.wreckTrunks||{})){
  const site=Number(raw),p=wreckPoint(site)
  if(p&&record?.stock&&lootSnapshot(record.stock).total)rows.push([districts[site][2]+' · Abandoned trunk',()=>wreckCourierItems(site)])
 }
 const text=!b.helped?'First build trust by sharing a normal supply-run meal or bottle.':b.trip?runStatus(b):b.lastRun===dayNumber()?'June has already gone out today.':'Choose a known cache with supplies.'
 show('rounds','<small>Red Pine · Community logistics</small><h2>Cache collection</h2><p>'+text+'</p><p>June can make one daily trip to carry existing supplies from a searched fixture or inspected abandoned trunk to the shared locker. One spare meal or bottle pays for the journey; the last one stays at home. The collection occurs at the site midway through the trip, not instantly. Nothing is created, and player withdrawals before pickup reduce what can be collected.</p>',rows)
}
function countyCourierItems(site,fixture){
 const r=countyRooms[site],stock=countyCourierStock(site,fixture)
 if(!r||!stock)return countyCourierMenu()
 const rows=[['Back',countyCourierMenu]]
 for(const [item,name] of Object.entries(goods))if(stock[item]>0)rows.push(['Request '+name.toLowerCase()+' · '+countyCourierLimit(site,fixture,item),()=>countyCourierQuote(site,fixture,item)])
 show('rounds','<small>'+r.name+'</small><h2>'+r.fixtures[fixture][0]+'</h2><p>Known supplies · '+inventory(stock)+'</p><p>June can carry up to five load units per journey (two scrap maximum). Only ordinary cache stock can be collected.</p>',rows)
}
function countyCourierQuote(site,fixture,item){
 const b=g.free,stock=countyCourierStock(site,fixture),r=countyRooms[site],amount=countyCourierLimit(site,fixture,item)
 if(!r||!stock||!amount)return countyCourierMenu()
 const road=Math.ceil(Math.hypot(...districts[site].slice(0,2))/90),duration=road*2+20
 const ready=()=>countyCourierReady()&&g.free===b&&countyCourierStock(site,fixture)===stock&&countyCourierLimit(site,fixture,item)>=amount
 const rows=[['Back',()=>countyCourierItems(site,fixture)]]
 for(const cost of ['food','water'])rows.push(['Send June · spare '+(cost==='food'?'meal':'bottle'),ready()&&b.store[cost]>1?()=>{
  if(!ready()||b.store[cost]<=1)return countyCourierQuote(site,fixture,item)
  b.store[cost]--;b.lastRun=dayNumber()
  b.trip={kind:'county-cache',site,fixture,item,cost,sent:b.minutes,requested:amount,n:0,picked:false,pickup:b.minutes+road+10,back:b.minutes+duration,duration,place:r.name}
  fieldLog('June took one spare '+goods[cost].toLowerCase()+' for '+r.name+'.');save();diner()
 }:null])
 show('rounds','<small>'+r.name+' · '+r.fixtures[fixture][0]+'</small><h2>Send a collection run?</h2><p>Request up to '+amount+' × '+goods[item].toLowerCase()+' · pickup in '+(road+10)+' min · home around '+Math.ceil(duration)+' min later. The locker must have a spare ration; another trip cannot run today.</p><p>'+(!countyCourierReady()?'June is unavailable or the diner is unsafe.':'Actual pickup may be smaller if you remove supplies beforehand. No extra porch-light or breakfast items are created.')+'</p>',rows)
}
function wreckCourierLimit(site,item,b=g.free){
 if(!wreckPoint(site)||!Object.hasOwn(goods,item))return 0
 return Math.max(0,Math.min(item==='scrap'?2:5,Math.floor(Number(b.wreckTrunks?.[site]?.stock?.[item])||0)))
}
function wreckCourierItems(site){
 const b=g.free,p=wreckPoint(site),stock=b.wreckTrunks?.[site]?.stock
 if(!isCountySandbox()||!p||!stock)return countyCourierMenu()
 const rows=[['Back to collection',countyCourierMenu]]
 for(const [item,name] of Object.entries(goods))if(wreckCourierLimit(site,item,b))rows.push(['Request '+name.toLowerCase()+' · '+wreckCourierLimit(site,item,b),()=>wreckCourierQuote(site,item)])
 show('rounds','<small>'+districts[site][2]+' · Inspected trunk</small><h2>Abandoned trunk collection</h2><p>Actual recorded stock · '+inventory(stock)+'</p><p>June can transport up to five load units in one daily run, two scrap at most. The sealed fuel can and individual gear are not ordinary supplies and cannot be collected this way.</p>',rows)
}
function wreckCourierQuote(site,item){
 const b=g.free,p=wreckPoint(site),record=b.wreckTrunks?.[site],stock=record?.stock,amount=wreckCourierLimit(site,item,b)
 if(!p||!stock||!amount)return wreckCourierItems(site)
 const road=Math.ceil(Math.hypot(...p)/90),duration=road*2+20,name=districts[site][2]+' abandoned trunk'
 const ready=()=>countyCourierReady()&&g.free===b&&b.wreckTrunks?.[site]===record&&record.stock===stock&&wreckCourierLimit(site,item,b)===amount
 const rows=[['Back to trunk',()=>wreckCourierItems(site)]]
 for(const cost of ['food','water'])rows.push(['Send June · spare '+(cost==='food'?'meal':'bottle'),ready()&&b.store[cost]>1?()=>{
  if(!ready()||b.store[cost]<=1)return wreckCourierQuote(site,item)
  b.store[cost]--;b.lastRun=dayNumber();b.trip={kind:'county-cache',source:'wreck',site,item,cost,sent:b.minutes,requested:amount,n:0,picked:false,pickup:b.minutes+road+10,back:b.minutes+duration,duration,place:name}
  fieldLog('June took one spare '+goods[cost].toLowerCase()+' for '+name+'.');save();diner()
 }:null])
 show('rounds','<small>'+safe(name)+'</small><h2>Send a trunk collection?</h2><p>Request up to '+amount+' × '+goods[item].toLowerCase()+' · pickup in '+(road+10)+' min · returns around '+duration+' min. The source is the actual inspected trunk, not an unsearched car.</p><p>Actual pickup may be smaller or empty if stock changes or the visible route is unsafe. No extra items are generated; the last meal or bottle stays home.</p>',rows)
}
// Single ordinary-run projection used by the actual departure and its
// optional player-facing confirmation. Morning routines keep the same rules.
// Ordinary abstract medical scavenging has its own finite recorded pool.
// It is separate from actually searched county caches and trunk collection.
const countyMedicalRouteCapacity=12
function countyMedicalRouteLeft(b=g.free){
 const raw=b?.juneMedicalReserve
 return raw==null?countyMedicalRouteCapacity:Math.max(0,Math.min(countyMedicalRouteCapacity,Math.floor(Number(raw)||0)))
}
// Sealed ordinary-route meals are finite, unlike the renewable spring
// route. Crops and actually searched cache stock remain independent.
const countyFoodRouteCapacity=36
function countyFoodRouteLeft(b=g.free){
 const raw=b?.juneFoodReserve
 return raw==null?countyFoodRouteCapacity:Math.max(0,Math.min(countyFoodRouteCapacity,Math.floor(Number(raw)||0)))
}
function ordinaryOutingPlan(item,fromLocker=false,target=null,b=g.free,exhaustedFallback=false){
 const s=b.store,source=fromLocker?s:g
 if(b.trip||b.lastRun===dayNumber()||!(source[item]>(fromLocker?1:0)))return null
 const both=item==='food'&&b.filter||b.helped
 const requested=(!fromLocker||exhaustedFallback)&&isCountySandbox()&&Object.hasOwn(runs,target)?target:null
 const need=requested||(g.hp<3&&!s.kits?'kits':fromLocker&&Object.hasOwn(runs,target)?target:item==='water'||(!fromLocker&&(b.filter||s.water>s.food))?'food':'water')
 const place={kits:'the field hospital',food:'the orchard',water:'the spring'}[need]
 const medicalRoute=isCountySandbox()&&need==='kits',foodRoute=isCountySandbox()&&need==='food',normal=(both?3:2)+(wellFed(b)?1:0)
 const available=medicalRoute?countyMedicalRouteLeft(b):foodRoute?countyFoodRouteLeft(b):Infinity
 return {item:need,n:Math.min(normal,available),back:b.minutes+90,place,...(medicalRoute?{medicalRoute:true}:foodRoute?{foodRoute:true}:{})}
}
function startOuting(item,fromLocker=false,target=null,exhaustedFallback=false){
 const b=g.free,source=fromLocker?b.store:g,plan=ordinaryOutingPlan(item,fromLocker,target,b,exhaustedFallback)
 if(!plan||(plan.medicalRoute||plan.foodRoute)&&!plan.n)return false
 if(plan.medicalRoute)b.juneMedicalReserve=countyMedicalRouteLeft(b)
 if(plan.foodRoute)b.juneFoodReserve=countyFoodRouteLeft(b)
 source[item]--;b.lastRun=dayNumber();b.trip=plan
 if(!fromLocker){g.trust++;b.helped=true}
 fieldLog((fromLocker?'June took a spare '+goods[item].toLowerCase()+' from the locker. ':'You shared '+goods[item].toLowerCase()+'. ')+'June set out for '+routeName(b.trip)+'.')
 return true
}
function juneRun(item,target=null){
 startOuting(item,false,target)
 save();diner()
}
function juneRunQuote(item,target=null){
 if(!isCountySandbox()||!['food','water'].includes(item))return juneRun(item)
 const owner=g,b=g.free,plan=ordinaryOutingPlan(item,false,target,b),started=b.minutes
 const reason=()=>g!==owner||g.free!==b||b.minutes!==started?'Time changed · Try again':nearby()!==0?'Return to Red Pine':!shelterQuiet()?'Clear nearby danger':!plan||JSON.stringify(ordinaryOutingPlan(item,false,target,b))!==JSON.stringify(plan)?'Supply plan changed':plan.medicalRoute&&!plan.n?'Medical route exhausted · choose another objective':plan.foodRoute&&!plan.n?'Food route exhausted · choose another objective':''
 const blocked=reason()
 if(!plan)return diner()
 const label=item==='food'?'one carried meal':'one clean bottle',expected=plan.n,arrivalDay=1+Math.floor(plan.back/1440),arrival=(arrivalDay!==dayNumber()?'D'+arrivalDay+' ':'')+clockLabel(plan.back)
 show('rounds','<small>Red Pine · '+(target?'Chosen objective':'Suggested objective')+'</small><h2>Send June on a supply run?</h2><div class="base-summary trip-preview"><div><small>Destination</small><strong>'+safe(routeName(plan))+'</strong></div><div><small>Expected item</small><strong>'+expected+' × '+goods[plan.item].toLowerCase()+'</strong></div><div><small>Expected home</small><strong>'+arrival+'</strong></div></div><p>Spend '+label+' from your pack now; the world clock advances only through play or a time-consuming action. Normal trip lasts 90 game minutes. The actual delivery is recorded only when she returns; the porch and future conditions can alter it.</p>'+(plan.medicalRoute?'<p class="base-context">Ordinary medical route reserve · '+countyMedicalRouteLeft(b)+' dressings remaining. Actual searched caches have their own stock.</p>':plan.foodRoute?'<p class="base-context">Ordinary food route reserve · '+countyFoodRouteLeft(b)+' sealed meals remaining. Actual crops and searched caches have their own stock; the spring route remains renewable.</p>':''),[[blocked||'Give '+label+' · Send June',blocked?null:()=>{
  if(reason())return juneRunQuote(item,target)
  juneRun(item,target)
 }],['Choose supply objective',()=>juneRunObjectiveMenu(item,target)],['Back to diner',diner]])
}
function juneRunObjectiveMenu(item,target=null){
 if(!isCountySandbox()||!ordinaryOutingPlan(item,false,null))return diner()
 const owner=g,b=g.free,rows=[['Back to run quote',()=>juneRunQuote(item,target)]]
 for(const key of ['food','water','kits']){
  const plan=ordinaryOutingPlan(item,false,key,b)
  if(!plan)continue
  const name={food:'Find meals',water:'Find clean water',kits:'Find dressings'}[key]
  rows.push([name+' · '+routeName(plan)+((plan.medicalRoute||plan.foodRoute)&&!plan.n?' · Exhausted':'')+(target===key?' · Selected':''),target===key?null:()=>{if(g===owner&&g.free===b)juneRunQuote(item,key);else diner()}])
 }
 if(target)rows.push(['Use suggested objective',()=>juneRunQuote(item)])
 show('rounds','<small>Red Pine · Ordinary supply run</small><h2>Choose a supply objective</h2><p>The same one carried ration pays for any ordinary route. Choose what your community actually needs, or let the original rule suggest an objective. No supplies move until you confirm.</p>',rows)
}
// An opt-in ration policy costs actual locker stock, never your own pack.
function wellFed(b){
 const r=b.rations
 return !!(r?.enabled&&r.day===dayNumber()&&r.food&&r.water)
}
function shareBreakfast(){
 const b=g.free,r=b.rations,s=b.store
 if(!r?.enabled||r.day===dayNumber())return
 r.day=dayNumber()
 const meal=breakfastFood()
 r.food=!!meal;r.water=s.water>0
 if(r.food)refuseAfterMeal(b)
 if(r.water)s.water--
 r.missed=r.food&&r.water?0:(r.missed||0)+1
 fieldLog(r.food&&r.water?'June ate '+meal+' and drank clean water from the locker.':'Red Pine breakfast was short of '+(!r.food&&!r.water?'food and water':!r.food?'food':'water')+'.')
}
function rationStatus(b){
 const r=b.rations
 if(!r?.enabled)return 'Manual sharing'
 if(r.day!==dayNumber())return 'Breakfast at 08:00'
 return r.food&&r.water?'June fed and hydrated':'Short of '+(!r.food&&!r.water?'food and water':!r.food?'food':'water')
}
function rationPlan(){
 const b=g.free,r=b.rations
 const line=r?.day?'Last breakfast · Day '+r.day+' · '+(r.food?'Meal':'No meal')+' / '+(r.water?'Water':'No water')+(r.missed?' · '+r.missed+' incomplete in a row':''):'No breakfast recorded.'
 show('rounds','<small>Red Pine · Community</small><h2>Shared table</h2><p>'+rationStatus(b)+'</p><p>Reserve one meal (fresh shelf first, then a tin) and one bottle for June at 08:00, even while you are away. She eats what is available, including the last ration. Your pack stays yours.</p><p>A complete breakfast lets June bring one extra supply on trips she starts that day. Her existing morning-run permission is separate.</p><p>'+line+'</p><p>Locker · '+inventory(b.store)+'</p>',[
 ['Back to diner',diner],
 [r?.enabled?'Stop shared breakfast':'Start shared breakfast',()=>{
  const plan=b.rations??={}
  plan.enabled=!plan.enabled
  fieldLog(plan.enabled?'You agreed to reserve breakfast for June at 08:00.':'You returned to manual meal sharing.')
  save();rationPlan()
 }],['Shared locker',locker],['Breakfast forecast',tableForecastMenu]])
}
const supplyOrders={balanced:['Balanced',0],food:['Food reserve',4],water:['Water reserve',4],kits:['Medical reserve',2]}
function supplyOrder(b){return Object.hasOwn(supplyOrders,b.order)?supplyOrders[b.order]:supplyOrders.balanced}
function supplyBoard(back=roundPlan,backLabel='Back to morning runs'){
 const b=g.free,s=b.store,order=supplyOrder(b)
 const rows=[[backLabel,back]]
 if(isCountySandbox())rows.push(['Find known dressings',()=>{panelTabs['supply-ledger-shell']=1;supplyLedgerMenu('kits',()=>supplyBoard(back,backLabel))}],['Find known meals',()=>{panelTabs['supply-ledger-shell']=1;supplyLedgerMenu('food',()=>supplyBoard(back,backLabel))}],['Garden outlook',()=>gardenOutlookMenu(()=>supplyBoard(back,backLabel),'Back to supply board')])
 for(const [id,[name,goal]] of Object.entries(supplyOrders))rows.push([name+(goal?' · '+goal+' target':'')+(order===supplyOrders[id]?' · Selected':''),order===supplyOrders[id]?null:()=>{
  b.order=id;fieldLog('June’s morning priority: '+name+'.');save();supplyBoard(back,backLabel)
 }])
 show('rounds','<small>Red Pine · Morning assignment</small><h2>Supply board</h2><p>'+order[0]+' · '+(b.roundsOn?'Active at 08:00':'Paused — give June the key')+'</p><p>Set a target for the shared locker. If it is met, June checks other shortages as usual. Urgent dressings still come first when you are hurt. She takes one spare ration for the road, leaves the last one untouched and makes at most one trip per day. Changing the order never redirects an existing trip.</p>'+(isCountySandbox()?'<p class="base-context">Ordinary medical route reserve · '+countyMedicalRouteLeft(b)+' / '+countyMedicalRouteCapacity+' dressings'+(!countyMedicalRouteLeft(b)?' · Exhausted; no ration is spent on this route.':'')+'<br>Ordinary food route reserve · '+countyFoodRouteLeft(b)+' / '+countyFoodRouteCapacity+' meals'+(!countyFoodRouteLeft(b)?' · Exhausted; no ration is spent on this route.':'')+'<br><small>If a morning route is exhausted, June checks other genuine shortages before keeping the spare ration. Known searched cache supplies and crops remain separate. The spring route is renewable.</small></p>':'')+'<p>Meals '+s.food+' · Water '+s.water+' · Dressings '+s.kits+'</p>',rows)
}
function morningRound(){
 const b=g.free,s=b.store
 if(!b.roundsOn||!b.helped||b.trip||b.lastRun===dayNumber())return
 // Only trade a surplus for a shortage. Leave the last ration untouched.
 const order=supplyOrder(b),target=order[1]&&s[b.order]<order[1]?b.order:null
 if(!target&&s.food>=2&&s.water>=2&&!(g.hp<3&&!s.kits))return
 if(Math.max(s.food,s.water)>=2){
  const item=s.food>s.water?'food':'water',plan=ordinaryOutingPlan(item,true,target,b)
  if((plan?.medicalRoute||plan?.foodRoute)&&!plan.n){
   // An exhausted dangerous route is never paid for. When another genuine
   // shortage exists, choose that available objective before keeping the ration.
   const alternatives=[target,...(s.water<2?['water']:[]),...(s.food<2?['food']:[])]
     .filter((key,i,list)=>key&&key!==plan.item&&list.indexOf(key)===i)
   for(const key of alternatives){
    const alternate=ordinaryOutingPlan(item,true,key,b,true)
    if(alternate?.n>0&&startOuting(item,true,key,true)){
     fieldLog('June’s ordinary '+(plan.medicalRoute?'medical':'food')+' route is exhausted; she chose '+routeName(alternate)+' for another shortage.');return
    }
   }
   fieldLog('June’s ordinary '+(plan.medicalRoute?'medical':'food')+' route is exhausted; she kept the spare ration.');return
  }
  startOuting(item,true,target)
 }
}
function roundPlan(){
 const b=g.free
 show('rounds','<small>Red Pine · Locker key</small><h2>Morning runs</h2><p>“At eight I’ll check what we’re low on. If we’ve got spare tins or water, I can take one for the road. I’ll leave the last one.”</p><p>June goes once a day, only for a shortage. She checks for dressings first if you’re hurt. Your pack stays yours. A run takes 90 minutes.</p><p>Priority · '+supplyOrder(b)[0]+'</p><p>Locker · '+inventory(b.store)+'</p>',[
  [b.roundsOn?'Take back the key':'Leave June the key',()=>{
   b.roundsOn=!b.roundsOn
   if(!b.roundsOn&&b.bed)b.bed.tend=false
   fieldLog(b.roundsOn?'June has the locker key for 08:00 runs.':'You took back the locker key. Current trips will finish.')
   save();diner()
  }],['Back to diner',diner],['Supply board · '+supplyOrder(b)[0],supplyBoard]])
}
// Meet June to the left of the crate. Road legs use county travel times.
// Keep her separate from the rotating local trader and their saved deal.
function meetJune(){
 const b=g.free,t=b?.trip
 if(!t)return null
 const i=t.kind==='county-cache'?t.site:runs[t.item],d=districts[i]
 if(!d||Math.abs(g.p[0]-d[0])>32||Math.abs(g.p[1]-d[1])>32)return null
 const target=t.source==='wreck'?wreckPoint(i):null,road=Math.ceil(Math.hypot(...(target||d.slice(0,2)))/90)
 const elapsed=b.minutes-t.back+(t.duration||90)-road,left=t.back-b.minutes-road
 if(elapsed<0||left<=0)return null
 const [x,z]=target||crate(here(d))
 const phase=elapsed*.53
 const u=clamp01(Math.min(elapsed,left)/6),alert=t.retreat||0
 const lane=-1.42+1.85*Math.sin(phase)
 const depth=-6.9+(lane+6.9)*ease(u)
 const p=[x-1.84,z+depth-(depth+5.8)*alert]
 return {p,left,elapsed,alert}
}
function lookout(dt){
 const t=g.free?.trip
 if(!t)return
 const june=meetJune()
 if(!june){if(t.retreat)delete t.retreat;if(t.lastZ!=null)delete t.lastZ;return}
 const danger=g.foes.some(f=>f.hp&&dist(june.p,f.p)<5.6&&sight(june.p,f.p))
 if(danger)t.calm=g.free.minutes+4
 const movingOut=t.calm>g.free.minutes
 const old=t.lastZ??june.p[1]
 t.retreat=clamp01(june.alert+(movingOut?.37:-.18)*dt)
 const next=meetJune().p
 const dz=Math.max(-dt*3,Math.min(dt*3,next[1]-old))
 t.lastZ=next[1]
 const speed=Math.abs(dz)/dt
 const target=speed>.08?(dz>0?Math.PI:0):Math.atan2(next[0]-g.p[0],next[1]-g.p[1])
 t.turn=(t.turn??target)+angleGap(target,t.turn??target)*(1-Math.exp(-dt*10))
 t.stride=(t.stride||0)+Math.abs(dz)*Math.PI/.64
 t.walk=(t.walk||0)+(Math.min(1,speed)-(t.walk||0))*(1-Math.exp(-dt*12))
}
function juneClose(){
 const j=meetJune()
 if(!j||j.alert>.06||g.free.trip.calm>g.free.minutes||dist(g.p,j.p)>1.87||!sight(g.p,j.p))return null
 if(g.foes.some(f=>f.hp&&dist(f.p,g.p)<4.5&&sight(f.p,g.p)))return null
 return j.p
}
function collectionHandoffReady(t,b=g.free){
 return isCountySandbox()&&g.free===b&&b.trip===t&&t.kind==='county-cache'&&t.picked===true&&!t.taken&&Number.isInteger(t.n)&&t.n>1&&Object.hasOwn(goods,t.item)&&!!juneClose()&&shelterQuiet()
}
function collectionHandoff(t,b){
 if(collectionHandoffReady(t,b)){
  t.n--;t.taken=true;t.handed=1;g[t.item]++;fieldLog('June handed you one actual '+goods[t.item].toLowerCase()+' from the recorded collection. The rest is for Red Pine.');save()
 }
 play()
}
function collectionRecords(b=g.free){
 if(!Array.isArray(b?.collectionNotes))return []
 return b.collectionNotes.filter(r=>r&&['fixture','wreck'].includes(r.source)&&districts[r.site]&&Object.hasOwn(goods,r.item)&&Number.isFinite(r.returned)&&['requested','delivered','handed'].every(k=>Number.isInteger(r[k])&&r[k]>=0)&&r.delivered+r.handed<=r.requested).slice(-12)
}
function recordCollection(b,t,delivered){
 if(!districts[t.site]||!Object.hasOwn(goods,t.item)||!Number.isInteger(t.requested)||!Number.isInteger(delivered)||delivered<0)return
 const handed=t.handed===1?1:0
 if(delivered+handed>t.requested)return
 const row={source:t.source==='wreck'?'wreck':'fixture',site:t.site,item:t.item,requested:t.requested,delivered,handed,returned:t.back}
 if(Number.isFinite(t.sent))row.sent=t.sent
 if(['food','water'].includes(t.cost))row.cost=t.cost
 b.collectionNotes=[...collectionRecords(b),row].slice(-12)
}
function collectionNotebook(){
 if(!isCountySandbox())return countyCourierMenu()
 const b=g.free,t=b.trip?.kind==='county-cache'?b.trip:null,notes=collectionRecords(b).slice().reverse()
 const active=t?'<p><strong>Current '+(t.source==='wreck'?'trunk':'fixture')+' run · '+routeName(t)+'</strong><br>'+t.requested+' requested · '+(t.picked?(t.n+(t.handed||0))+' collected · '+t.n+' carried by June · '+(t.handed||0)+' handed to player':'Pickup pending')+'<br>Return '+clockLabel(t.back)+'</p>':'<p>No active collection.</p>'
 const history=notes.map(r=>'<p><strong>Day '+(1+Math.floor(r.returned/1440))+' · '+safe(districts[r.site][2])+' · '+(r.source==='wreck'?'Trunk':'Fixture')+'</strong><br>'+r.requested+' requested '+goods[r.item].toLowerCase()+' · '+(r.delivered+r.handed)+' collected · '+r.handed+' handed to you · '+r.delivered+' delivered'+(r.cost?'<br>Spent one spare '+goods[r.cost].toLowerCase():'')+'</p>').join('')
 show('rounds','<small>Red Pine · Actual collection trips</small><h2>Collection notebook</h2>'+active+(history||'<p>No completed collection records.</p>')+'<p>Up to twelve actual completed collections, with the player handoff separately counted. No earlier unrecorded trips or private stock are reconstructed.</p>',[['Back to collection',countyCourierMenu],['Resume',play]])
}
function talkJune(){
 const t=g.free.trip
 if(!t||!juneClose())return play()
 if(t.kind==='county-cache'){
  const b=g.free,source=t.source==='wreck'?'trunk':'cache',name=goods[t.item].toLowerCase()
  return talk(routeName(t),'June',t.picked?'“I collected '+(t.n+(t.handed||0))+' from the '+source+'. '+(t.handed?'You have one; ':'')+'I’ll put '+t.n+' in the locker when I get home.”':'“I’m heading to the recorded '+source+'. I’ll only take what is actually there.”',[...(t.picked&&t.n>1&&!t.taken?[['Take one '+name+' · Rest goes home',collectionHandoffReady(t,b)?()=>collectionHandoff(t,b):null]]:[]),['Leave',play]])
 }

 const name=goods[t.item].toLowerCase()
 talk(routeName(t),'June',t.taken?'“That one’s yours. I’ll leave the rest at Red Pine.”':'“Here. You can carry one '+name+' now, or I’ll take the lot home. I’ll be back in '+Math.ceil(t.back-g.free.minutes)+' minutes.”',[
  ...(!t.taken?[['Take one '+name,()=>{
   if(!t.taken&&t.n>1&&g.free.trip===t){
    t.taken=true;t.n--;g[t.item]++
    fieldLog('June handed you a '+name+' at '+routeName(t)+'. One less for the locker.')
    save()
   }
   play()
  }]]:[]),['Leave',play]])
}

// June can carry one more item if she can see the porch on her return.
// Evaluate at the actual arrival, even if the player sleeps through dawn.
function porchOn(b,minutes=b.minutes){
 const h=minutes%1440
 return !!b.porch&&(h>=1110||h<360)
}
function porchSwitch(){
 const b=g.free
 if(b.porch==null){
  if(g.parts<1||g.scrap<1)return diner()
  g.parts--;g.scrap--;b.porch=true
  fieldLog('Rewired the porch. June can find the steps after dark. So can the dead.')
 }else{
  b.porch=!b.porch
  fieldLog(b.porch?'Set the porch light to come on at dusk.':'Cut the porch light.')
 }
 save();diner()
}
function porchMenu(b){
 const setting=b.porch==null?'Wire porch · 1 scrap + 1 fuse':b.porch?'Turn porch off':'Light porch at dusk'
 show('porch','<small>Red Pine · Maintenance</small><h2>Porch light</h2><p>“Light the steps and I can carry one more thing back after dark. Just watch the road.”</p><p>The infected can spot the lamp. The timer runs from 18:30 to 06:00.</p><p>Carrying '+g.scrap+' scrap and '+g.parts+' fuse'+(g.parts===1?'':'s')+'.</p>',[
  [setting,b.porch!=null||g.parts&&g.scrap?porchSwitch:null],['Back to diner',diner]])
}
const porchStep=[-8,-4.14]
function investigatePorch(f){
 // Only an idle, outward-facing observer with a clear view can be drawn in.
 // Remember a single investigation across midnight, switches and reloads.
 if(!g.free?.porch||!g.night||f.alert||f.sound||f.wind||f.charge||g.noise>0)return
 const evening=Math.floor((g.free.minutes-360)/1440)
 if(f.porchVisit===evening||f.p[1]<-4.3)return
 const dx=porchStep[0]-f.p[0],dz=porchStep[1]-f.p[1],d2=dx*dx+dz*dz
 if(d2<4||d2>225||-(dx*Math.sin(f.angle)+dz*Math.cos(f.angle))<.32*Math.sqrt(d2))return
 if(!sight(f.p,porchStep))return
 f.porchVisit=evening
 return porchStep.slice()
}

// A wet tray grows for one interval. A dry one waits. A ripe one
// keeps the same expiry even when the player eats a single portion.
const seeds={
 cress:{name:'Cress',interval:480,stages:2,yield:2,meal:40},
 pea:{name:'Pea shoots',interval:720,stages:3,yield:4,meal:55},
 lettuce:{name:'Lettuce',interval:600,stages:3,yield:4,meal:45}
}
function bedState(){
 const b=g.free,r=b.bed
 if(!r?.crop)return r?'Ready to plant':'Unbuilt'
 const c=seeds[r.crop],left=Math.ceil(r.due-b.minutes)
 const duration=Math.floor(left/60)+'h '+left%60+'m'
 return c.name+' · '+(r.portions?r.portions+' fresh · spoils in '+duration:
  r.due?'Growing '+(r.stage+1)+'/'+c.stages+' · '+duration:'Dry · water '+(r.stage+1)+'/'+c.stages)
}
// Read-only garden ETA from the same stage intervals and daily watering
// event as the actual clock. Automatic tending/harvest may change the result.
function gardenOutlook(b=g.free){
 const r=b.bed,c=seeds[r?.crop],now=b.minutes
 if(!r)return {state:'unbuilt'}
 if(!c)return {state:'empty'}
 if(r.portions>0&&r.due>now)return {state:'ripe',crop:c.name,portions:r.portions,expires:r.due}
 const stage=r.stage,wet=Number.isFinite(r.due)&&r.due>now
 if(!Number.isInteger(stage)||stage<0||stage>=c.stages||!Number.isFinite(b.nextRain))return {state:'unknown'}
 const remaining=c.stages-stage,firstRain=b.nextRain>now?b.nextRain:b.nextRain+(Math.floor((now-b.nextRain)/1440)+1)*1440
 const rainAt=t=>firstRain+Math.max(0,Math.ceil((t-firstRain)/1440))*1440
 let earliest=wet?r.due:now+c.interval,rainOnly=wet?r.due:rainAt(now)+c.interval
 for(let i=1;i<remaining;i++){
  earliest+=c.interval
  rainOnly=rainAt(rainOnly)+c.interval
 }
 return {state:wet?'wet':'dry',crop:c.name,remaining,portions:c.yield,next:wet?r.due:firstRain,earliest,rainOnly}
}
function gardenOutlookMenu(back=fieldPack,backLabel='Back to pack'){
 if(!isCountySandbox())return back()
 const owner=g,b=g.free,q=gardenOutlook(b),when=n=>'D'+(1+Math.floor(n/1440))+' · '+clockLabel(n%1440)
 const summary=q.state==='unbuilt'?'Build the growing tray at Red Pine with one scrap.':q.state==='empty'?'The tray is ready to plant. Choose a crop at the diner.':q.state==='ripe'?'<div class="base-summary"><div><small>Ready now</small><strong>'+q.portions+' portions</strong></div><div><small>Original expiry</small><strong>'+when(q.expires)+'</strong></div></div><p>Eat, share or preserve before the original deadline. Two portions can serve one shared breakfast when enabled.</p>':q.state==='wet'||q.state==='dry'?'<div class="base-summary"><div><small>'+(q.state==='wet'?'Next stage':'Next rain')+'</small><strong>'+when(q.next)+'</strong></div><div><small>Stages left</small><strong>'+q.remaining+'</strong></div><div><small>Earliest harvest</small><strong>'+when(q.earliest)+'</strong></div><div><small>Rain only</small><strong>'+when(q.rainOnly)+'</strong></div></div><p>'+q.portions+' portions when ripe. '+(q.state==='wet'?'The soil is damp; wait for the next stage.':'Water the dry tray or leave it for the daily rain.')+'</p><p>Earliest assumes watering as soon as each stage dries. Rain only uses the scheduled daily rain; neither forecast creates food. Future tending, harvest or crop changes can alter the result.</p>':'The current garden record has no reliable harvest estimate.'
 const safeNow=()=>g===owner&&g.free===b&&gardenAccess()
 show('rounds','<small>Red Pine · Renewable food</small><h2>Garden outlook</h2><p><strong>'+bedState()+'</strong></p>'+summary+(safeNow()?'<p>At Red Pine · Garden work is available.</p>':'<p>Return to Red Pine and clear nearby danger before working the tray.</p>'),[[backLabel,back],['Open kitchen garden',safeNow()?()=>{if(safeNow())kitchen();else gardenOutlookMenu(back,backLabel)}:null]])
}
function wetBed(rain=false,label=null){
 const b=g.free,r=b.bed
 if(!r?.crop||r.due||(!rain&&g.water<1))return
 if(!rain)g.water--
 r.due=b.minutes+seeds[r.crop].interval
 fieldLog((label|| (rain?'Rain watered the ':'You watered the '))+seeds[r.crop].name.toLowerCase()+'.')
}
function clearBed(){
 const b=g.free
 b.bed={tend:b.bed.tend}
}
function growBed(){
 const r=g.free.bed,c=seeds[r.crop]
 if(r.portions){
  fieldLog(c.name+' spoiled at Red Pine. The tray is ready to replant.')
  clearBed()
 }else if(++r.stage===c.stages){
  r.portions=c.yield;r.due+=1440
  fieldLog(c.name+' ready at Red Pine. Eat or preserve within a day.')
 }else{
  r.due=null
  fieldLog(c.name+' needs water again.')
 }
}
function preserveCrop(auto=false){
 const b=g.free,r=b.bed,source=auto?b.store:g
 if(!(r?.portions>=2&&source.scrap>(auto?optionalWorkReserve(b,'scrap'):0)))return
 source.scrap--;r.portions-=2;b.store.food++
 fieldLog((auto?'June used spare locker scrap':'You used scrap from your pack')+' to seal two portions of '+seeds[r.crop].name.toLowerCase()+'. One tin went into the locker.')
 if(!r.portions)clearBed()
}
function gardenAccess(){return nearby()===0&&shelterQuiet()}
function gardenCan(){return kitIds('pack').map(id=>g.free.kit.items[id]).find(o=>o.type==='wateringCan')}
function gardenGloves(){return kitIds('pack').map(id=>g.free.kit.items[id]).find(o=>o.type==='gloves'&&o.left>0)}
function gardenWaterMenu(){
 const b=g.free,w=b.gardenWater||{},can=gardenCan(),r=b.bed,ready=gardenAccess()&&!!r,rows=[['Back to kitchen',kitchen]]
 const own=()=>b.gardenWater??={}
 if(!w.bucket)rows.push(['Fit irrigation catch bucket · 1 scrap',ready&&g.scrap?()=>{
  if(!gardenAccess()||!b.bed||g.scrap<1||b.gardenWater?.bucket)return gardenWaterMenu()
  g.scrap--;advanceField(10);own().bucket=true;own().caught=0;fieldLog('Fitted an irrigation-only catch bucket.');save();gardenWaterMenu()
 }:null])
 if(!w.hose)rows.push(['Fit garden hose · 1 scrap · requires rain filter',ready&&b.filter&&g.scrap?()=>{
  if(!gardenAccess()||!b.bed||!b.filter||g.scrap<1||b.gardenWater?.hose)return gardenWaterMenu()
  g.scrap--;advanceField(10);own().hose=true;fieldLog('Fitted an optional garden hose to the shared water station.');save();gardenWaterMenu()
 }:null])
 if(w.bucket&&can)rows.push(['Fill watering can from catch',ready&&(w.caught||0)>0&&(can.water||0)<2?()=>{
  const c=gardenCan();if(!gardenAccess()||!c||!b.gardenWater?.bucket)return gardenWaterMenu()
  const n=Math.min(2-(c.water||0),b.gardenWater.caught||0);if(n<=0)return gardenWaterMenu()
  b.gardenWater.caught-=n;c.water=(c.water||0)+n;advanceField(5);save();gardenWaterMenu()
 }:null])
 if(can)rows.push(['Water tray from can · 1 irrigation portion',ready&&r.crop&&!r.due&&(can.water||0)>0?()=>{
  const c=gardenCan(),bed=b.bed;if(!gardenAccess()||!c||!c.water||!bed?.crop||bed.due)return gardenWaterMenu()
  c.water--;wetBed(true,'You watered with the can: ');save();gardenWaterMenu()
 }:null])
 if(w.hose)rows.push(['Water through hose · 1 spare locker water',ready&&r.crop&&!r.due&&b.store.water>1?()=>{
  const bed=b.bed;if(!gardenAccess()||!bed?.crop||bed.due||!b.gardenWater?.hose||b.store.water<=1)return gardenWaterMenu()
  b.store.water--;wetBed(true,'The garden hose watered the ');save();gardenWaterMenu()
 }:null])
 show('gear','<small>Red Pine · Irrigation</small><h2>Garden water</h2><p>Rain catch: '+(w.bucket?(w.caught||0)+'/2':'Not fitted')+' · Can: '+(can?(can.water||0)+'/2':'Find one at the Orchard')+' · Hose: '+(w.hose?'Fitted':'Not fitted')+'</p><p>Captured rain in this bucket is irrigation only. Len uses one captured portion first when assigned to water a dry tray. A hose uses spare shared locker water and always keeps the last bottle. The original tray and bottle watering remain available.</p>',rows)
}
function harvestCarry(place='pack'){
 const b=g.free,r=b.bed;if(!gardenAccess()||!r?.portions)return kitchen()
 const gloves=gardenGloves(),crop=r.crop,until=Math.min(r.due,b.minutes+720),mins=harvestMinutes()
 if(place===freshShelf&&until<=b.minutes+mins)return kitchen()
 if(gloves)gloves.left--
 r.portions--;b.kit.items['produce'+ ++b.kit.serial]={type:'produce',crop,place:place===freshShelf?freshShelf:'pack',left:0,until}
 if(!r.portions)clearBed()
 recalcKit();advanceField(mins);if(isCountySandbox())trainFieldSkill('gardening');fieldLog((place===freshShelf?'Shared one portion of ':'Packed one portion of ')+seeds[crop].name.toLowerCase()+(gloves?' with gardening gloves.':'.'));save();kitchen()
}
function kitchen(){
 const b=g.free,r=b.bed
 const buttons=[['Back to diner',diner]]
 const add=(label,allowed,act)=>buttons.push([label,allowed?()=>{act();save();kitchen()}:null])
 let tip=''
 if(!r){
  tip='Bend a broken shelf into a growing tray. June saved seeds in the pantry. Water by hand or wait for the 18:00 rain.'
  add('Build tray · 1 scrap',g.scrap>=1,()=>{if(!b.bed&&g.scrap>=1){g.scrap--;b.bed={};fieldLog('You fitted a growing tray outside the diner.')}})
 }else if(!r.crop){
  tip='Each watering starts one stage. Dry seeds wait for rain or a bottle. Eat within 24 hours of ripening or seal two portions into a tin.'
  for(const [k,c] of Object.entries(seeds))add('Plant '+c.name.toLowerCase()+' · '+c.stages+' × '+c.interval/60+'h · '+c.yield+' portions',true,()=>{
   if(r===b.bed&&!r.crop){r.crop=k;r.stage=0;fieldLog('You planted '+c.name.toLowerCase()+' at Red Pine.')}
  })
 }else if(r.portions){
  const c=seeds[r.crop]
  tip='Eat here, harvest directly to the fresh shelf, or put a sealed tin in the shared locker. Two fresh small portions make one breakfast without using scrap. Greens keep their original expiry, capped at twelve hours when harvested.'
  add('Eat fresh · −'+c.meal+' hunger / −12 thirst',g.hunger>=1||g.thirst>=1,()=>{
   if(r!==b.bed||!r.portions)return
   trackIntake(r.crop);g.hunger=Math.max(0,g.hunger-c.meal);g.thirst=Math.max(0,g.thirst-12)
   if(!--r.portions)clearBed()
  })
  add('Seal 1 tin · 2 portions + 1 scrap',r.portions>=2&&g.scrap>=1,()=>preserveCrop())
  buttons.push(['Harvest to pack · '+harvestMinutes()+' min',gardenAccess()?()=>harvestCarry():null],['Harvest to fresh shelf · '+harvestMinutes()+' min',gardenAccess()&&r.due>b.minutes+harvestMinutes()?()=>harvestCarry(freshShelf):null])
 }else{
  tip=r.due?'Soil is damp. Check the timer in your pack.':'The 18:00 rain waters a dry tray, even without a filter.'
  if(!r.due)add('Water tray · 1 bottle',g.water>=1,()=>wetBed())
 }
 buttons.push(['Garden water · '+(b.gardenWater?.caught||0)+' caught',gardenWaterMenu]);if(r)buttons.push(['Garden breakfast · '+(b.gardenTable?'On':'Off'),()=>gardenTableMenu(kitchen,'Back to kitchen')])
 if(r&&b.helped){
  tip+='<br><br>With the locker key and permission, June can seal one tin at 08:00 before leaving. She keeps the last scrap.'
  add(r.tend?'Stop June sealing tins':b.roundsOn?'Let June seal tins':'Give June the key under Morning runs',r.tend||b.roundsOn,()=>{
   r.tend=!r.tend;fieldLog(r.tend?'June may preserve greens at 08:00.':'You took over preserving greens.')
  })
 }
 if(kitIds('pack').some(id=>b.kit.items[id].type==='fishRaw'))buttons.push(['Prepare fish',cookFish])
 show('kitchen','<small>Red Pine · '+time()+'</small><h2>Kitchen garden</h2><p><strong>'+bedState()+'</strong></p><p>'+tip+'</p><p>Pack · '+g.water+' water · '+g.scrap+' scrap<br>Locker · Meals '+b.store.food+' · '+b.store.scrap+' scrap<br>Hunger '+Math.floor(g.hunger)+'% · Thirst '+Math.floor(g.thirst)+'%</p>',buttons)
}
function shelterQuiet(){
 return !underPressure()&&!g.foes.some(f=>f.hp&&dist(f.p,g.p)<6)
}
function canAffordRest(delta){
 return delta>=1&&delta<=480&&g.hunger+delta*hungerRate<=100&&g.thirst+delta*thirstRate<=100
}
function restPrepRows(valid,back,allowLocker=false){
 if(!isCountySandbox())return []
 const owner=g,b=g.free
 const row=(key,need,label)=>[label+' · '+g[key]+' carried · '+Math.floor(g[need])+'% '+need,valid()&&g[key]>0&&g[need]>=1?()=>{
  if(g!==owner||!isCountySandbox()||!valid()||g[key]<1||g[need]<1)return back()
  g[key]--;trackIntake(key==='food'?'tin':'water');g[need]=Math.max(0,g[need]-65);save();back()
 }:null]
 const rows=[row('food','hunger','Eat before sleep'),row('water','thirst','Drink before sleep')]
 // Only when the pack lacks the provision, at the actual safe Red Pine
 // locker. Protect the same breakfast/work stock as planned restocking.
 if(allowLocker&&restockAccess(b))for(const [key,need,label] of [['food','hunger','Eat spare locker meal'],['water','thirst','Drink spare locker water']]){
  if(g[key]>0||g[need]<1||!(b.store[key]>0))continue
  const reserve=restockReserves(b).reserves[key],spare=Math.max(0,b.store[key]-reserve)
  rows.push([spare?label+' · '+spare+' spare':(key==='food'?'Locker meals':'Locker water')+' reserved · '+Math.min(b.store[key],reserve)+' protected',spare&&valid()?()=>{
   if(g!==owner||g.free!==b||!valid()||!restockAccess(b)||g[key]>0||g[need]<1||b.store[key]<=restockReserves(b).reserves[key])return back()
   b.store[key]--;trackIntake(key==='food'?'tin':'water');g[need]=Math.max(0,g[need]-65);fieldLog((key==='food'?'Ate one spare meal':'Drank one spare bottle')+' from the shared locker before resting.');save();back()
  }:null])
 }
 return rows
}
function restPrepAllowed(reason){return !reason||reason==='Eat or drink first'}
function homeRestKey(h){return h?'house-'+h.id:'diner'}
function homeRestReason(h,delta){
 // The county sleep screen must never allow remote or cellar rest.
 if(isCountySandbox()&&(g.free.cellarSession||(h?firInside(g.p)!==h:nearby()!==0)))return 'Return to the sleeping shelter'
 if(h&&(!claimed(h)||firRisk(h)))return 'Too dangerous to sleep'
 if(!h&&!shelterQuiet())return 'Too dangerous to sleep'
 return canAffordRest(delta)?'':'Eat or drink first'
}
function validHomeRestRecord(record){
 return !!(record&&Number.isFinite(record.start)&&Number.isFinite(record.end)&&record.end>=record.start&&record.before&&record.after)
}
function homeRestSummary(h,record,backOverride=null){
 const back=backOverride||(()=>alarm(h)),place=h?h.name:'Red Pine'
 if(!validHomeRestRecord(record))return back()
 const row=(key,label,suffix='%')=>'<div><small>'+label+'</small><strong>'+Math.round(Number(record.before[key])||0)+suffix+' → '+Math.round(Number(record.after[key])||0)+suffix+'</strong></div>'
 show('alarm','<small>'+place+' · Last sleep</small><h2>How you woke</h2><p>Day '+(1+Math.floor(record.end/1440))+' · '+clockLabel(record.end%1440)+' · '+Math.round(record.end-record.start)+' min slept</p><div class="base-summary sleep-summary">'+row('fatigue','Fatigue')+row('stamina','Stamina','')+row('cold','Cold strain')+row('wet','Wetness')+row('hunger','Hunger')+row('thirst','Thirst')+(record.before.tension>0||record.after.tension>0?row('tension','Field tension'):'')+'</div><p>Actual outcomes at waking, not your current condition. The world clock and local patrols advanced.</p>',[[backOverride?'Back to diner':'Back to alarms',back],['Resume',play]])
}
function homeRestVitals(){return {...countySleepVitals(),stamina:g.stam}}
function takeRest(delta,h){
 const blocked=homeRestReason(h,delta)
 if(blocked==='Return to the sleeping shelter')return play()
 if(blocked)return h?houseMenu(h):diner()
 resetMotion()
 const rate=houseRestRate(h),b=g.free,record=isCountySandbox()?{start:b.minutes,before:homeRestVitals()}:null
 advanceField(delta,1,true,false,rate)
 g.stam=needLimits().cap;g.tired=0;g.grace=5
 patrolRefresh()
 if(record){record.end=b.minutes;record.after=homeRestVitals();(b.homeSleepLog??={})[homeRestKey(h)]=record}
 fieldLog(h?'You woke at '+h.name+'.':'You woke to fresh tracks outside.')
 save();if(h)houseMenu(h);else diner()
}
function alarm(h){
 const back=h?()=>houseMenu(h):diner,backLabel=h?'Back to safehouse':'Back to diner',name=h?h.name:'Red Pine'
 const b=g.free,now=b.minutes,r=b.bed,rate=houseRestRate(h)
 const slots=[]
 function add(title,at){
  const delta=at-now
  if(delta<1||delta>480)return
  const old=slots.find(o=>Math.abs(o.delta-delta)<.00001)
  if(old)old.title+=' / '+title
  else slots.push({title,delta})
 }
 const next=t=>Math.floor((now-t)/1440+1)*1440+t
 add('Daybreak',next(360))
 add('Evening rain',b.nextRain)
 if(b.roundsOn||b.rations?.enabled||b.len||b.dee||b.rhea||b.noel||b.inez)add('Morning check',next(480))
 if(b.len?.arrives)add('Len arrives',b.len.arrives)
 if(b.dee?.arrives)add('Dee arrives',b.dee.arrives)
 if(b.rhea?.arrives)add('Rhea arrives',b.rhea.arrives)
 if(b.noel?.arrives)add('Noel arrives',b.noel.arrives)
 if(b.inez?.arrives)add('Inez arrives',b.inez.arrives)
 if(b.security)add('Perimeter night check',next(1320))
 if(b.trip)add('June home',b.trip.back)
 if(r?.due&&!r.portions)add(r.stage+1===seeds[r.crop].stages?'Greens ready':'Check soil',r.due)
 if(r?.portions)add('Before spoilage',r.due-30)
 if(rate>1)add('Prepared-bed power nap',now+30)
 add('Short nap',now+60);add('Four hours',now+240);add('Eight hours',now+480)
 slots.sort((a,b)=>a.delta-b.delta)
 show('alarm','<small>'+name+' · '+time()+'</small><h2>Set an alarm</h2><p>Rest up to eight hours. Patrols change while you sleep. Check the cost before you settle in.</p>'+(rate>1?'<p>Prepared bed · 30% faster fatigue recovery; food and water costs unchanged.</p>':''),[
  [backLabel,back],...slots.map(({title,delta})=>[title+' · '+clockLabel(now+delta)+(isCountySandbox()?' · '+Math.ceil(delta)+' min'+(homeRestReason(h,delta)?' · '+homeRestReason(h,delta):'') : ''),()=>{
   const reason=homeRestReason(h,delta),owner=g
   show('alarm','<small>'+name+' · '+Math.ceil(delta)+' min</small><h2>'+title+'</h2><p>'+timePreview(delta,true,false,1,false,houseRestRate(h))+'</p>',[
    ['Change time',()=>alarm(h)],[reason||'Sleep until '+clockLabel(now+delta),reason?null:()=>{
     if(isCountySandbox()&&(g!==owner||g.free!==b||b.minutes!==now||houseRestRate(h)!==rate))return alarm(h)
     takeRest(delta,h)
    }],[backLabel,back],...restPrepRows(()=>g===owner&&g.free===b&&b.minutes===now&&restPrepAllowed(homeRestReason(h,delta)),()=>alarm(h),!h)])
  }]),...(isCountySandbox()&&b.homeSleepLog?.[homeRestKey(h)]?[['Last sleep summary',()=>homeRestSummary(h,b.homeSleepLog[homeRestKey(h)])]]:[]),...restPrepRows(()=>g.free===b&&b.minutes===now&&restPrepAllowed(homeRestReason(h,1)),()=>alarm(h),!h)])
}
// A small opt-in base project; no changes to existing saves until built.
// One daily condition loss from ordinary pressure, worse in heavy rain. A fed
// guard counters one level of pressure and can repair using spare locker scrap.
const redPineGroundRadius=12
function redPinePatrolBodies(b=g?.free){
 const key=patrolKey([-8,-8])
 const list=b===g.free&&b.patrolKey===key&&Array.isArray(g.foes)&&!b.cellarSession?g.foes:b.patrols?.[key]?.foes
 return Array.isArray(list)?list:[]
}
function redPineGroundBodies(b=g?.free){
 if(!isCountySandbox()||!b)return []
 const key=patrolKey([-8,-8])
 // Use the actual active patrol only when it is the Red Pine sector.
 // While away, the same physical body positions are in its saved ledger.
 const list=redPinePatrolBodies(b)
 return (Array.isArray(list)?list:[]).filter(f=>f&&!f.hp&&safeCorpseRecord(f.corpse)&&patrolPoint(f.p)&&dist(f.p,[-8,-8])<redPineGroundRadius).map(f=>({id:f.corpse.id,p:f.p.slice(),d:dist(f.p,[-8,-8])})).sort((a,c)=>a.d-c.d||a.id.localeCompare(c.id))
}
function groundDutySegment(a,z,b){
 const n=Math.max(1,Math.ceil(dist(a,z)/.25)),foes=redPinePatrolBodies(b).filter(f=>f.hp>0&&patrolPoint(f.p))
 for(let i=0;i<=n;i++){
  const p=[a[0]+(z[0]-a[0])*i/n,a[1]+(z[1]-a[1])*i/n]
  if(!clear(...p)||foes.some(f=>dist(f.p,p)<3.3))return false
 }
 return true
}
const groundsRouteNodes=[[-8,-6.1],[-8,-4.15],[-12.1,-4.0],[-3.9,-4.0],[-12.2,-12],[-3.8,-12],[-12.5,-16],[-3.5,-16],[-8,1],[-16,-8],[0,-8]]
function groundDutyPath(a,z,b){
 const nodes=[a,z,...groundsRouteNodes],cost=nodes.map(()=>Infinity),last=nodes.map(()=>-1),pending=new Set(nodes.map((_,i)=>i))
 cost[0]=0
 while(pending.size){
  const i=[...pending].reduce((x,y)=>cost[x]<=cost[y]?x:y);pending.delete(i)
  if(!Number.isFinite(cost[i]))break
  if(i===1){const route=[];for(let j=i;j>=0;j=last[j])route.unshift(nodes[j].slice());return {route,length:cost[i]}}
  for(const j of pending){const step=dist(nodes[i],nodes[j]);if(cost[i]+step<cost[j]&&groundDutySegment(nodes[i],nodes[j],b)){cost[j]=cost[i]+step;last[j]=i}}
 }
 return null
}
function groundDutyPlan(b=g?.free,worker='Len'){
 if(!isCountySandbox()||!b?.security||b.groundsTask||b.cellarSession)return null
 const home=worker==='Dee'?[-8.55,-8.2]:[-7.24,-8.2]
 for(const body of redPineGroundBodies(b)){
  if(bodyDrag?.c?.id===body.id||redPineDoorState(b)?.closed&&(Math.abs(body.p[0]+8)>2.4||Math.abs(body.p[1]+8)>3.1))continue
  const approach=groundDutyPath(home,body.p,b);if(!approach)continue
  const angle=Math.atan2(body.p[1]+8,body.p[0]+8)
  const candidates=[0,1,-1,2,-2,3,-3,4,-4].map(i=>[-8+14.3*Math.cos(angle+i*Math.PI/8),-8+14.3*Math.sin(angle+i*Math.PI/8)])
  for(const drop of candidates){
   const haul=groundDutyPath(body.p,drop,b);if(!haul||haul.length>32)continue
   return {kind:'grounds',label:'Clear one recorded body · '+(Math.ceil(approach.length)+2+Math.max(1,Math.ceil(haul.length*2)))+' min',bodyId:body.id,source:body.p.slice(),approach:approach.route,approachLength:approach.length,route:haul.route,haulLength:haul.length}
  }
 }
 return null
}
function routeProgress(route,distance){
 let remain=Math.max(0,distance)
 for(let i=1;i<route.length;i++){
  const a=route[i-1],z=route[i],length=dist(a,z)
  if(remain<=length){const t=length?remain/length:1;return {p:[a[0]+(z[0]-a[0])*t,a[1]+(z[1]-a[1])*t],angle:Math.atan2(a[0]-z[0],a[1]-z[1]),segment:i}}
  remain-=length
 }
 return {p:route.at(-1).slice(),angle:0,segment:route.length-1}
}
function beginGroundDuty(b,worker){
 const plan=groundDutyPlan(b,worker);if(!plan)return false
 const start=b.minutes,haulAt=start+Math.ceil(plan.approachLength)+2
 b.groundsTask={...plan,worker,start,haulAt,finish:haulAt+Math.max(1,Math.ceil(plan.haulLength*2)),last:plan.source.slice(),progress:0,approachProgress:0}
 b.groundsReport=worker+' started grounds duty.';fieldLog(b.groundsReport);return true
}
function endGroundDuty(b,ok,reason){
 const task=b.groundsTask;if(!task)return
 const worker=task.worker,resident=worker==='Dee'?b.dee:b.len
 b.groundsReport=worker+(ok?' cleared one recorded body from the grounds.':' stopped grounds duty · '+reason+'.')
 if(resident&&resident.day===dayNumber()){
  resident.done=ok?'Cleared one body':'Grounds duty interrupted'
  if(resident.rotaPendingDay===resident.day)specialistRotaFinish(resident,ok)
 }
 delete b.groundsTask;fieldLog(b.groundsReport)
 if(b.patrolKey===patrolKey([-8,-8])&&!b.cellarSession)rememberPatrol()
 save()
}
function groundDutyStep(b,end){
 const t=b.groundsTask;if(!t||!isCountySandbox())return
 const resident=t.worker==='Dee'?b.dee:b.len
 if(!resident||resident.arrives||!resident.maintenance||resident.auto)return endGroundDuty(b,false,'worker unavailable')
 const body=redPinePatrolBodies(b).find(f=>!f.hp&&f.corpse?.id===t.bodyId)
 if(!body||!patrolPoint(body.p)||!patrolPoint(t.last)||dist(body.p,t.last)>.15||bodyDrag?.c?.id===t.bodyId)return endGroundDuty(b,false,'body no longer available')
 if(!Array.isArray(t.route)||!Array.isArray(t.approach)||t.route.length<2||t.approach.length<2||t.route.length>16||t.approach.length>16||!t.route.every(patrolPoint)||!t.approach.every(patrolPoint)||![t.start,t.haulAt,t.finish,t.haulLength,t.approachLength,t.progress,t.approachProgress].every(Number.isFinite)||t.finish<=t.haulAt)return endGroundDuty(b,false,'invalid route')
 const approachDistance=Math.max(t.approachProgress,Math.min(t.approachLength,(end-t.start)*t.approachLength/Math.max(1,t.haulAt-t.start)))
 for(let d=t.approachProgress;d<approachDistance-1e-7;){
  const nd=Math.min(approachDistance,d+.2),a=routeProgress(t.approach,d).p,z=routeProgress(t.approach,nd).p
  if(!groundDutySegment(a,z,b))return endGroundDuty(b,false,'route to body obstructed')
  t.approachProgress=nd;d=nd
 }
 if(end<=t.haulAt)return
 const nextDistance=Math.max(t.progress,Math.min(t.haulLength,(end-t.haulAt)*t.haulLength/(t.finish-t.haulAt)))
 // Advance every traversed short interval, so a large sleep/time skip
 // follows precisely the same checked polyline as live play.
 for(let d=t.progress;d<nextDistance-1e-7;){
  const nd=Math.min(nextDistance,d+.2),next=routeProgress(t.route,nd)
  if(!groundDutySegment(body.p,next.p,b))return endGroundDuty(b,false,'route obstructed')
  body.p=next.p;body.angle=next.angle;body.bodyAngle=next.angle;t.last=next.p.slice();t.progress=nd;d=nd
 }
 // During travel advanceField may run before the new district spawns.
 // Mirror only this exact body position into the current patrol record so
 // an in-progress grounds job remains coherent when crossing districts.
 if(b.patrolKey===patrolKey([-8,-8])&&!b.cellarSession&&g.foes?.includes(body)){
  const stored=b.patrols?.[b.patrolKey]?.foes?.find(f=>!f.hp&&f.corpse?.id===t.bodyId)
  if(stored){stored.p=body.p.slice();stored.angle=body.angle}else rememberPatrol()
 }
 if(end>=t.finish-1e-7)endGroundDuty(b,dist(body.p,[-8,-8])>=redPineGroundRadius,'route incomplete')
}
function groundDutyActor(b,name){
 const t=b.groundsTask
 if(!t||t.worker!==name||!Array.isArray(t.route)||!Array.isArray(t.approach)||t.route.length<2||t.approach.length<2||!t.route.every(patrolPoint)||!t.approach.every(patrolPoint)||![t.progress,t.approachProgress,t.haulAt,t.start].every(Number.isFinite))return null
 const p=b.minutes<t.haulAt?routeProgress(t.approach,t.approachProgress):routeProgress(t.route,t.progress)
 if(!clear(...p.p))return null
 return {p:p.p,angle:p.angle,walk:.65,stride:(b.minutes-t.start)*.6,animation:b.minutes>=t.haulAt?'maintenance':null,onDuty:true}
}
function redPineGrounds(){
 if(!isCountySandbox())return securityMenu()
 const bodies=redPineGroundBodies(),direction=p=>{
  const a=p[0]+8,z=p[1]+8
  if(Math.hypot(a,z)<1)return 'Beside the diner'
  if(Math.abs(a)>Math.abs(z)*1.6)return a>0?'East':'West'
  if(Math.abs(z)>Math.abs(a)*1.6)return z>0?'South':'North'
  return (z>0?'South':'North')+'-'+(a>0?'east':'west')
 }
 const lines=bodies.map(f=>'<p>'+direction(f.p)+' · '+Math.round(f.d)+' m from diner</p>').join('')
 const task=g.free.groundsTask,report=task?task.worker+' clearing one body · '+Math.max(0,Math.ceil(task.finish-g.free.minutes))+' min remaining':g.free.groundsReport||'No grounds duty recorded.'
 show('rounds','<small>Red Pine · Grounds</small><h2>Clear the grounds</h2><div class="resource-stack"><strong>'+bodies.length+'</strong><span>Recorded fallen infected within '+redPineGroundRadius+' m</span></div><p>'+(bodies.length?'The recorded bodies add one point of simulated night pressure until moved beyond the grounds.':'No recorded bodies are within the grounds; no extra pressure from them.')+'</p><p>'+safe(report)+'</p>'+(lines||'')+'<p>Approach a body and use its context action to drag it clear. This list is only from the active or saved patrol, not a live map of threats.</p>',[['Back to perimeter',securityMenu],['Resume',play]])
}
const defenseLayout={shell:'security-shell',tabs:true,groups:[
 {title:'Watch',kind:'defense-watch',match:s=>/^(Build watch|Repair perimeter|Inspect perimeter|Next perimeter check|Discuss watch duty|Work hammer)/.test(s)},
 {title:'Projects',kind:'defense-projects',match:s=>/^(Fit reinforced fence|Repair fence|Fit diner door|Diner door)/.test(s)},
 {title:'Grounds',kind:'defense-grounds',match:s=>s.startsWith('Grounds ·')},
 {dock:true,match:()=>true}
]}
function securityStatus(b){return b.security?'Condition '+b.security.condition+'/3':'Unbuilt'}
function guardReady(b){return !!((b.len?.guard||b.len?.auto)&&!b.len.arrives&&b.security?.guardDay===Math.floor(b.minutes/1440)+1)}
function securityNightProjection(b,at=b.minutes){
 const sec=b.security,day=Math.floor(at/1440)+1
 if(!sec)return null
 const rain=rainfall(at)>.70?1:0,guard=(b.len?.guard||b.len?.auto)&&!b.len?.arrives&&sec.guardDay===day?1:0,tidy=tidyBonus(b,day)
 const bodyCount=redPineGroundBodies(b).length,bodyPressure=bodyCount>0?1:0
 const pressure=Math.max(0,1+rain+bodyPressure-guard-tidy),absorbed=pressure>0&&sec.fence?.condition>0?1:0,loss=pressure-absorbed
 const condition=Math.max(0,sec.condition-loss),plan={day,at,rain,guard,tidy,pressure,absorbed,loss,condition,fence:sec.fence?Math.max(0,sec.fence.condition-absorbed):null}
 // Abstract offscreen pressure can reach an existing shut entrance only
 // after the outer watch condition is exhausted. Physical active attacks
 // remain the sole source of impacts while the player is at Red Pine.
 if(isCountySandbox()){plan.bodyCount=bodyCount;plan.bodyPressure=bodyPressure}
 const door=redPineDoorState(b)
 if(door){plan.doorWear=door.wear;plan.doorExposed=!!door.closed&&loss>0&&condition===0;plan.doorAwayWear=Math.min(redPineDoorMax,door.wear+Number(plan.doorExposed))}
 return plan
}
function securityNight(away=dist(g.p,[-8,-8])>38){
 const b=g.free,sec=b.security,day=dayNumber()
 if(!sec||sec.lastNight===day)return
 const plan=securityNightProjection(b);sec.lastNight=day
 if(plan.absorbed){sec.fence.condition=plan.fence;fieldLog('The reinforced fence absorbed one level of night pressure.')}
 sec.condition=plan.condition
 sec.report=plan.loss?'Night pressure wore the perimeter down to '+sec.condition+'/3.':'The watch held. No perimeter wear tonight.'
 if(plan.bodyPressure)sec.report+=' Recorded bodies near the diner added one level of pressure.'
 if(away&&plan.doorExposed){
  redPineDoorWrite(plan.doorAwayWear<redPineDoorMax,plan.doorAwayWear)
  const doorReport=plan.doorAwayWear>=redPineDoorMax?'Away check · The diner entrance failed after the outer perimeter gave way.':'Away check · The exposed diner door lost one impact of condition.'
  sec.report+=' '+doorReport;fieldLog(doorReport)
 }
 fieldLog(sec.report)
}
function securityForecast(){
 const b=g.free;if(!b.security)return securityMenu()
 const next=(Math.floor((b.minutes-1320)/1440)+1)*1440+1320,p=securityNightProjection(b,next),sec=b.security
 show('rounds','<small>Red Pine · Planning</small><h2>Next perimeter check</h2><p>Day '+p.day+' · '+clockLabel(next)+' · '+Math.ceil(next-b.minutes)+' min away</p><p>Base pressure · 1<br>Heavy rain · +'+p.rain+'<br>Completed watch · −'+p.guard+'<br>Cleared refuse · −'+p.tidy+(p.bodyCount==null?'':'<br>Grounds · '+p.bodyCount+' recorded bodies · +'+p.bodyPressure)+'</p><p>Projected pressure · '+p.pressure+'<br>Fence absorbs · '+p.absorbed+'<br>Perimeter wear · '+p.loss+'<br>Perimeter condition · '+sec.condition+'/3 → '+p.condition+'/3'+(p.fence==null?'':'<br>Fence condition · '+sec.fence.condition+'/2 → '+p.fence+'/2')+(p.doorWear==null?'':'<br>Diner door · '+(redPineDoorMax-p.doorWear)+'/4 → '+(redPineDoorMax-p.doorAwayWear)+'/4 if away at check'+(p.doorExposed?' · Outer perimeter exhausted':' · No extra away damage'))+'</p><p>Conditional on current installed projects and completed tasks. Tomorrow’s breakfast, assignments and maintenance are not assumed complete. The forecast spends nothing and does not advance the clock.</p>',[['Back',securityMenu]])
}
const redPineDoorPoint=[-8,-5.07],redPineDoorMax=4
function redPineDoorState(b=g?.free){
 const d=b?.security?.door;if(!d||!isCountySandbox())return null
 const wear=Math.max(0,Math.min(redPineDoorMax,Math.floor(Number(d.wear)||0)))
 return {wear,closed:!!d.closed&&wear<redPineDoorMax,broken:wear>=redPineDoorMax}
}
function redPineDoorNear(p=g?.p){
 if(!p||!redPineDoorState()||g.free.cellarSession)return false
 return Math.abs(p[0]+8)<1.45&&Math.abs(p[1]+5.07)<1.58
}
function redPineDoorOccupied(close=true){
 const [x,z]=redPineDoorPoint
 // Check the entire threshold as well as the inward swing arc before
 // moving the door. Living bodies cannot be enclosed in the jamb.
 return [g,...(g.foes||[])].some(o=>o?.hp&&(Math.abs(o.p[0]-x)<1.14&&Math.abs(o.p[1]-z)<.54||!close&&Math.abs(o.p[0]-(x-.75))<.50&&Math.abs(o.p[1]-(z-.73))<1.0))
}
function redPineDoorNoise(radius){
 fx('rustle')
 const p=redPineDoorPoint
 for(const f of g.foes||[])if(f.hp&&dist(f.p,p)<radius){
  f.sound=[p[0],p[1]+Math.sign(f.p[1]-p[1])*.62];f.way=null
 }
}
function redPineDoorWrite(closed,wear){
 const d=g.free.security.door
 d.wear=Math.max(0,Math.min(redPineDoorMax,wear));d.closed=!!closed&&d.wear<redPineDoorMax
}
function redPineDoorMenu(){
 if(!redPineDoorNear())return play()
 const owner=g,d=g.free.security.door,state=redPineDoorState(),inside=g.p[1]<redPineDoorPoint[1]-.52
 const current=()=>g===owner&&g.free.security?.door===d&&redPineDoorNear()
 const workSafe=()=>current()&&g.p[1]<redPineDoorPoint[1]-.52&&shelterQuiet()&&!redPineDoorOccupied()&&!redPineDoorOccupied(false)
 const rows=[['Step away',play]]
 if(!state.broken){
  const close=!state.closed,occupied=redPineDoorOccupied(close)
  rows.push([occupied?(close?'Step clear to close':'Step clear to open'):close?'Close diner door':'Open diner door',!occupied?()=>{
   const next=redPineDoorState()
   if(!current()||next.broken||next.closed===close||redPineDoorOccupied(close))return redPineDoorMenu()
   redPineDoorWrite(close,next.wear);uiClip('door-creak','mp3');redPineDoorNoise(close?4:3);fieldLog('Red Pine · '+(close?'Closed':'Opened')+' the diner door.');save();play()
  }:null])
 }
 if(inside&&state.wear>0){
  const cost=state.broken?2:1,mins=state.broken?30:15,restore=state.broken
  rows.push([(restore?'Restore diner door':'Repair diner door')+' · '+cost+' scrap · '+mins+' min',workSafe()&&g.scrap>=cost?()=>{
   const next=redPineDoorState()
   if(!workSafe()||!next.wear||next.broken!==restore||g.scrap<cost)return redPineDoorMenu()
   g.scrap-=cost;advanceField(mins);redPineDoorWrite(restore?false:next.closed,0);redPineDoorNoise(12);fieldLog('Red Pine · '+(restore?'Restored':'Repaired')+' the diner door.');save();play()
  }:null])
 }
 if(inside&&nearby()===0)rows.push(['Diner',diner])
 const status=state.broken?'Broken · entrance open':(state.closed?'Shut':'Open')+' · '+(redPineDoorMax-state.wear)+'/'+redPineDoorMax+' impacts remaining'
 show('house','<small>Red Pine · Entrance</small><h2>Diner door</h2><p>'+status+'</p><p>Opening or closing makes a little noise. A closed door breaks line of sight and blocks bodies, but infected who observed a survivor can damage it. Work from inside when the threshold is clear and the area quiet.</p>',rows)
}
function redPineDoorBreach(f,dt){
 const d=redPineDoorState(),[x,z]=redPineDoorPoint
 if(!d?.closed||g.free.cellarSession||!f.hp||!f.alert||!f.seen||Math.abs(f.p[0]-x)>1.04||Math.abs(f.p[1]-z)>1.33||((f.seen[1]-z)*(f.p[1]-z)>0&&dist(f.seen,[x,z])>1.1)){
  delete f.dinerPound;return false
 }
 f.angle=Math.atan2(f.p[0]-x,f.p[1]-z);f.dinerPound=(f.dinerPound||0)+dt;f.uncoil=Math.max(0,1-Math.abs(.7-f.dinerPound)*4)
 if(f.dinerPound>=.85){
  f.dinerPound=0;fx('impact',f);const wear=d.wear+1;redPineDoorWrite(wear<redPineDoorMax,wear)
  if(wear>=redPineDoorMax){f.way=null;f.seen=[x,z+Math.sign(z-f.p[1])*1.1];f.checking=false;fieldLog('Red Pine · The diner door gave way.')}
  save()
 }
 return true
}
function securityAccess(){return nearby()===0&&shelterQuiet()}
function securityMenu(){
 const b=g.free,sec=b.security,rows=[['Back to diner',diner]]
 const access=securityAccess()
 if(!sec)rows.push(['Build watch post · 2 scrap · 30 min',access&&g.scrap>=2?()=>{
  if(!securityAccess()||g.scrap<2||b.security)return securityMenu()
  g.scrap-=2;advanceField(30);b.security={condition:3};fieldLog('You established a watch post at Red Pine.');save();if(isCountySandbox())panelTabs['security-shell']=1;securityMenu()
 }:null])
 else{
  rows.push(['Repair perimeter · 1 scrap · 15 min',access&&sec.condition<3&&g.scrap?()=>{
   if(!securityAccess()||sec.condition>=3||!g.scrap)return securityMenu()
   g.scrap--;advanceField(15);sec.condition=Math.min(3,sec.condition+1);fieldLog('You repaired one level of perimeter condition.');save();securityMenu()
  }:null],['Inspect perimeter',access?securityInspect:null],['Next perimeter check',securityForecast])
  if(b.len&&!b.len.arrives)rows.push(['Discuss watch duty',access?dutyConversation:null])
  if(!sec.fence)rows.push(['Fit reinforced fence panel · 2 scrap · 30 min',access&&g.scrap>=2?()=>{
   if(!securityAccess()||sec.fence||g.scrap<2)return securityMenu()
   g.scrap-=2;advanceField(30);sec.fence={condition:2};save();securityMenu()
  }:null])
  else rows.push(['Repair fence · 1 scrap · 15 min · '+sec.fence.condition+'/2',access&&g.scrap&&sec.fence.condition<2?()=>{
   if(!securityAccess()||g.scrap<1||sec.fence.condition>=2)return securityMenu()
   g.scrap--;advanceField(15);sec.fence.condition=Math.min(2,sec.fence.condition+1);save();securityMenu()
  }:null])
  if(isCountySandbox()&&!sec.door)rows.push(['Fit diner door · 2 scrap + 1 fuse · 35 min',access&&g.scrap>=2&&g.parts>0?()=>{
   if(!securityAccess()||sec.door||g.scrap<2||g.parts<1)return securityMenu()
   g.scrap-=2;g.parts--;advanceField(35);sec.door={closed:false,wear:0};fieldLog('Fitted the diner entrance door. It is open.');save();securityMenu()
  }:null])
  else if(isCountySandbox()&&sec.door){const door=redPineDoorState();rows.push(['Diner door · '+(door.broken?'broken':door.closed?'shut':'open')+' · '+(redPineDoorMax-door.wear)+'/'+redPineDoorMax,redPineDoorNear()?redPineDoorMenu:null])}
  if(toolInPack('workHammer'))rows.push(['Work hammer perimeter repair · 1 scrap · 5 min',access&&sec.condition<3&&g.scrap?()=>{
   const tool=toolInPack('workHammer');if(!securityAccess()||!tool||g.scrap<1||sec.condition>=3)return securityMenu()
   g.scrap--;tool.left--;advanceField(5);sec.condition=Math.min(3,sec.condition+1);save();securityMenu()
  }:null])
 }
 const guide='A maintained watch post keeps newly arriving patrols farther from the diner. The post itself does not block entry; a fitted door does. At 22:00 weather and pressure wear it down; a fed resident assigned to the watch counters one level of wear and repairs with spare shared scrap at breakfast.'
 if(isCountySandbox()){
  const bodies=redPineGroundBodies(),door=redPineDoorState(b)
  rows.push(['Grounds · '+bodies.length+' recorded '+(bodies.length===1?'body':'bodies'),redPineGrounds])
  const cards='<div class="base-summary"><div><small>Watch</small><strong>'+(sec?sec.condition+'/3':'—')+'</strong></div><div><small>Fence</small><strong>'+(sec?.fence?sec.fence.condition+'/2':'—')+'</strong></div><div><small>Door</small><strong>'+(door?(redPineDoorMax-door.wear)+'/4':'—')+'</strong></div><div><small>Grounds</small><strong>'+bodies.length+'</strong></div></div>'
  show('rounds','<small>Red Pine · Safety</small><h2>Perimeter watch</h2>'+cards+'<details class="base-context"><summary>Safety status · '+(sec?'Watch established':'Unbuilt')+'</summary><p>'+(sec?.report?sec.report+'<br>':'')+guide+' Recorded fallen infected within '+redPineGroundRadius+' m add one point of night pressure until moved away.</p><p>Pack '+g.scrap+' scrap · Locker '+b.store.scrap+' scrap</p></details>',rows,'',defenseLayout)
 }else show('rounds','<small>Red Pine · Safety</small><h2>Perimeter watch</h2><p>'+securityStatus(b)+(sec?.report?'<br>'+sec.report:'')+'</p><p>'+guide+'</p><p>Pack '+g.scrap+' scrap · Locker '+b.store.scrap+' scrap</p>',rows)
}
function securityInspect(){
 if(!securityAccess()||!g.free.security)return securityMenu()
 const owner=g,sec=g.free.security,token=()=>securityMenu()
 const facts={condition:sec.condition,nearThreat:g.foes.some(f=>f.hp&&dist(f.p,[-8,-8])<14),guardReady:guardReady(g.free),spareScrap:g.free.store.scrap||0}
 show('rounds','<small>Red Pine</small><h2>Checking perimeter</h2><p>Looking for damage, supplies and a resident on duty.</p>',[['Back',token]])
 ABSENTLib.inspectPerimeter(facts).then(lines=>{
  if(g!==owner||g.free.security!==sec||mode!=='rounds'||actions[0]!==token)return
  const report=lines.length?lines:['Perimeter in working order; keep checking for threats.']
  sec.inspected=dayNumber()
  // Report records observations, not invented attacks or new loot.
  fieldLog('Watch inspection · '+report.join(' '));save()
  show('rounds','<small>Red Pine · Inspection</small><h2>Watch report</h2><p>'+report.join('<br>')+'</p>',[['Back',securityMenu]])
 }).catch(()=>{if(g===owner&&mode==='rounds'&&actions[0]===token)show('rounds','<h2>Inspection unavailable</h2><p>Perimeter condition remains unchanged.</p>',[['Back',securityMenu]])})
}
const escapedLine=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
function dutyConversation(){
 const b=g.free,l=b.len
 if(!l||l.arrives||!securityAccess())return communityMenu()
 const script=ABSENTLib.dutyStory(ABSENTDuty),line=script.ContinueMaximally()
 show('rounds','<small>Red Pine · Len</small><h2>Share the work</h2><p>'+escapedLine(line)+'</p>',[
 ...script.currentChoices.map((c,i)=>[c.text,(i!==1||b.security)?()=>{
  if(g.free!==b||b.len!==l||l.arrives||!securityAccess()||(i===1&&!b.security))return communityMenu()
  script.ChooseChoiceIndex(i)
  l.work=i===0;l.guard=i===1;delete l.maintenance;delete l.auto
  fieldLog('Len assignment · '+(l.guard?'Perimeter watch':l.work?'Garden':'Rest')+'.');save()
  show('rounds','<small>Red Pine · Len</small><h2>Assignment agreed</h2><p>'+escapedLine(script.ContinueMaximally())+'</p>',[['Back to community',communityMenu]])
 }:null]),['Back',communityMenu]])
}
// Optional sanitation and powered kitchen projects share existing resources.
function hygieneStatus(b=g.free){return b.hygiene?.bin?'Refuse '+(b.hygiene.refuse||0)+'/3':'Unbuilt'}
function refuseAfterMeal(b){if(b.hygiene?.bin)b.hygiene.refuse=Math.min(3,(b.hygiene.refuse||0)+1)}
function tidyBonus(b,day){return b.hygiene?.bin&&!b.hygiene.refuse&&b.hygiene.cleanedDay===day?1:0}
function hygieneMenu(){
 const b=g.free,h=b.hygiene||{},gloves=gardenGloves(),safe=mechAccess(),rows=[['Back to diner',diner]]
 if(!h.bin)rows.push(['Fit refuse station · 1 scrap · 10 min',safe&&g.scrap?()=>{
  if(!mechAccess()||g.scrap<1||b.hygiene?.bin)return hygieneMenu()
  g.scrap--;advanceField(10);b.hygiene={bin:true,refuse:0};fieldLog('Set up a covered refuse station for shared meals.');save();hygieneMenu()
 }:null])
 else rows.push(['Clear refuse · '+(gloves?5:15)+' min',safe&&h.refuse?()=>{
  if(!mechAccess()||!b.hygiene?.refuse)return hygieneMenu()
  const work=gardenGloves();if(work)work.left--;advanceField(work?5:15)
  b.hygiene.refuse=0;b.hygiene.cleanedDay=dayNumber();fieldLog('Cleared the shared refuse station.');save();hygieneMenu()
 }:null])
 show('gear','<small>Red Pine · Community upkeep</small><h2>Refuse station</h2><p>'+hygieneStatus(b)+'</p><p>Shared meals leave refuse in an installed station. Clear it to ease one point of perimeter wear that night, when a watch post exists. Without the project, all earlier rules stay unchanged.</p>',rows)
}
function cookedTin(){return kitIds('pack').filter(id=>{const o=g.free.kit.items[id];return o.type==='produce'&&o.until>g.free.minutes+15})}
function prepareHotPotAt(at,back,where){
 const b=g.free,id=cookedTin()[0]
 if(!at()||!g.food||!g.water||!id)return back()
 delete b.kit.items[id];g.food--;g.water--;recalcKit();advanceField(15)
 for(let i=0;i<2;i++)b.kit.items['stew'+ ++b.kit.serial]={type:'stew',place:'pack',left:0,until:b.minutes+480,...(isCountySandbox()?{warmUntil:b.minutes+warmMealDuration}:{})}
 recalcKit();fieldLog(where==='Red Pine'?'Cooked two hot pot meals from carried ingredients.':'Cooked two hot pot meals from carried ingredients at '+where+'.');save();back()
}
function poweredKitchen(){
 const b=g.free,safe=mechAccess()&&!!b.mech?.installed,left=powerLeft(b),rows=[['Back to diner',diner]]
 if(!b.cookPower)rows.push(['Fit electric kitchen station · 1 scrap + 1 fuse · 20 min',safe&&g.scrap&&g.parts?()=>{
  if(!mechAccess()||!b.mech?.installed||b.cookPower||g.scrap<1||g.parts<1)return poweredKitchen()
  g.scrap--;g.parts--;advanceField(20);b.cookPower=true;fieldLog('Fitted the optional powered kitchen station.');save();poweredKitchen()
 }:null])
 else{
  rows.push(['Heat sealed water portion · 10 min',safe&&powerAvailable(10)&&rawBottles().length?()=>{
   const id=rawBottles()[0];if(!mechAccess()||!b.cookPower||!powerAvailable(10)||!id)return poweredKitchen()
   delete b.kit.items[id];recalcKit();advanceField(10);g.water++;fieldLog('The powered kettle prepared one game water portion.');save();poweredKitchen()
  }:null])
  if(isCountySandbox()){const heat=minutes=>mechAccess()&&b.cookPower&&powerAvailable(minutes);rows.push(['Dry clothing · '+Math.round(clothingWetness())+'% wet · 20 min',heatDryReady(heat)?()=>heatDryQuote(heat,poweredKitchen,'Red Pine'):null],['Seal fruit ration · 2 fruit + 1 scrap + 1 water · 20 min',fruitPreserveReady(heat)?()=>preservePackedFruit(heat,poweredKitchen,'Red Pine'):null])}
  rows.push(['Cook hot pot · 1 tin + 1 fresh crop + 1 water · 15 min',safe&&powerAvailable(15)&&g.food&&g.water&&cookedTin().length?()=>{
   prepareHotPotAt(()=>mechAccess()&&b.cookPower&&powerAvailable(15),poweredKitchen,'Red Pine')
  }:null])
 }
 show('gear','<small>Red Pine · Optional powered cooking</small><h2>Electric kitchen station</h2><p>Power: '+left+' min · '+(b.cookPower?'Fitted':'Not fitted')+'</p><p>Uses the existing finite generator run. The manual fish kitchen and rain filter remain available as before. Fictional game recipes, not real-world food or water guidance.</p>',rows)
}
function bulletinMenu(){
 const b=g.free,entry=ABSENTBulletin[(dayNumber()*7+(b.rounds?.[0]||0))%ABSENTBulletin.length],moon=moonField(dayNumber())
 show('rounds','<small>Red Pine · Day '+dayNumber()+'</small><h2>Community noticeboard</h2><p>Unverified message · '+safe(entry.alias)+'<br>'+safe(entry.text)+'</p><p>Moon illumination tonight · '+Math.round(moon.fraction*100)+'%. Old voices may be recordings, not proof of a safe route.</p>',[['Back to diner',diner]])
}
function objectiveFacts(){
 const b=g.free
 return {safehouse:b.safehouse!=null,watch:!!b.security,fuel:Object.values(b.mech?.fuelFound||{}).some(Boolean),workshop:!!b.mech?.installed,
  garden:!!b.bed?.crop,irrigation:!!(b.gardenWater?.bucket||b.gardenWater?.hose),storage:Object.values(b.kit.piles).some(p=>!!p.kind),annex:Object.values(b.annexFound||{}).some(Boolean),
  fence:!!b.security?.fence,shutter:!!b.garageShutter?.installed,vehicle:!!b.vehicle?.tireReady,resident:!!b.len&&!b.len.arrives,hygiene:!!b.hygiene?.cleanedDay,kitchen:!!b.cookPower}
}
function objectiveDone(){
 const valid=new Set(ABSENTFieldObjectives.map(t=>t.id)),raw=g.free.completedObjectives
 return Array.isArray(raw)?[...new Set(raw.filter(id=>valid.has(id)))]:[]
}
function objectiveStatus(){return objectiveDone().length+'/'+ABSENTFieldObjectives.length}
function objectiveBoard(){
 const b=g.free,facts=objectiveFacts(),done=objectiveDone(),progress=ABSENTObjectiveEngine.progress(ABSENTFieldObjectives,facts,done)
 let list='<div class="ob-panel">'
 const rows=[['Back to diner',diner]]
 for(const task of ABSENTFieldObjectives){
  const state=ABSENTObjectiveEngine.state(task,facts,done)
  list+='<article data-state="'+state+'"><h3>'+safe(task.title)+'</h3><p>'+safe(task.description)+'</p><small>'+state+'</small></article>'
  if(state==='ready')rows.push(['Record · '+task.title,()=>{
   const before=objectiveDone(),next=ABSENTObjectiveEngine.complete(task,objectiveFacts(),before);if(next.length===before.length)return objectiveBoard()
   b.completedObjectives=next;fieldLog('Field objective recorded · '+task.title+'.');save();objectiveBoard()
  }])
 }
 list+='</div>'
 show('journal','<small>Red Pine · Optional direction</small><h2>Community objectives</h2><p>Record real milestones you have accomplished. Nothing grants free supplies or controls the story.</p><div class="ob-summary"><span><b>'+progress.completed+'</b>Recorded</span><span><b>'+progress.ready+'</b>Ready</span><span><b>'+progress.open+'</b>Open</span></div>',rows,list)
}
// An optional social moment with the actual resident. Time, hunger and
// thirst still advance. This is a fictional comfort mechanic, not treatment.
const junePauseMinutes=15,junePauseRecovery=6,junePauseCooldown=180
function junePauseReason(b=g.free){
 if(!isCountySandbox()||g.free!==b)return 'Unavailable'
 if(b.trip)return 'June is away'
 const j=juneAtHome()
 if(nearby()!==0||!j||dist(g.p,j.p)>3.2||!sight(g.p,j.p))return 'Meet June at Red Pine'
 if(!shelterQuiet())return 'Clear nearby danger'
 if(fieldTension(b)<1)return 'No tension to ease'
 if(Number.isFinite(b.junePause?.next)&&b.minutes<b.junePause.next)return 'June has other work'
 const dawn=(Math.floor((b.minutes-480)/1440)+1)*1440+480
 if(b.roundsOn&&b.helped&&b.minutes+junePauseMinutes>=dawn)return 'June has the morning check'
 if(!canAffordRest(junePauseMinutes))return 'Eat or drink first'
 return ''
}
function junePauseQuote(){
 const owner=g,b=g.free,start=b.minutes,before=fieldTension(b),reason=()=>g!==owner||g.free!==b||b.minutes!==start?'Time changed · Try again':junePauseReason(b)
 const unavailable=reason(),after=Math.max(0,tensionAfter(before,junePauseMinutes,false,true,false)-junePauseRecovery)
 show('rounds','<small>Red Pine · June</small><h2>A quiet table</h2><p>“Sit a minute. We can watch the street from here.”</p><p>Field tension '+Math.round(before)+'% → '+Math.round(after)+'% if uninterrupted. Spend fifteen actual game minutes in company; no supplies or wound treatment are granted.</p><p>'+timePreview(junePauseMinutes,false,false,1,false,1,.45,junePauseRecovery)+'</p>',[
  ['Back to diner',diner],[unavailable||'Sit together · 15 min',unavailable?null:()=>{
   if(reason())return junePauseQuote()
   advanceField(junePauseMinutes)
   // Recheck actual availability at the end; a scheduled patrol must not be
   // counted as a social moment if June left in the meantime.
   if(b.trip){fieldLog('June had to leave for a supply run.');save();return diner()}
   b.tension=strainLevel(fieldTension(b)-junePauseRecovery)
   b.junePause={at:b.minutes,before,after:b.tension,next:b.minutes+junePauseCooldown}
   fieldLog('Spent a quiet moment with June at Red Pine.');save()
   show('rounds','<small>Red Pine · June</small><h2>A moment of quiet</h2><p>“We’re still here.” June returns to her work.</p><p>Field tension '+Math.round(before)+'% → '+Math.round(b.tension)+'% · '+junePauseMinutes+' min passed.</p>',[['Back to diner',diner],['Resume',play]])
  }]])
}
function dinerStatusHeadline(b,ready){
 if(!isCountySandbox())return b.trip?'Supply run underway':ready?'June available':'June resting'
 if(b.trip&&Number.isFinite(b.trip.back)){
  const t=b.trip.back,day=1+Math.floor(t/1440)
  return 'June away · home '+(day!==dayNumber()?'D'+day+' ':'')+clockLabel(t)+' · '+Math.max(0,Math.ceil(t-b.minutes))+' min'
 }
 const r=b.juneLastReturn,valid=r&&Number.isFinite(r.at)&&Math.floor(r.at/1440)===Math.floor(b.minutes/1440)&&Object.hasOwn(goods,r.item)&&Number.isInteger(r.n)&&r.n>=0
 if(!valid)return ready?'June available':'June home · run complete'
 const labels={food:['meal','meals'],water:['bottle','bottles'],kits:['dressing','dressings'],scrap:['scrap','scrap'],parts:['fuse','fuses']}
 return (ready?'June available':'June home')+' · '+(r.n?'+'+r.n+' '+labels[r.item][r.n===1?0:1]:'empty run')
}
function dinerRestReadout(b=g.free){
 if(!isCountySandbox()||g.free!==b)return ''
 const vals=[['Fatigue',b.fatigue],['Hunger',g.hunger],['Thirst',g.thirst],['Field tension',fieldTension(b)]]
 const cards='<div class="base-summary">'+vals.map(([label,n])=>'<div><small>'+label+'</small><strong>'+Math.round(strainLevel(n))+'%</strong></div>').join('')+'</div>'
 const record=b.homeSleepLog?.diner,current=validHomeRestRecord(record)
 return '<p class="tab-note">Current personal condition</p>'+cards+'<p class="base-context">'+(current?'Last sleep · '+Math.round(record.end-record.start)+' min · Day '+(1+Math.floor(record.end/1440))+' at '+clockLabel(record.end):'No sleep recorded here yet.')+'<br><small>Actual current needs and stored wake outcomes are separate.</small></p>'
}
function diner(){
 if(mode==='play')panelTabs['base-shell']=0
 const b=g.free,s=b.store
 const line=b.trip?runStatus(b):b.note||'“I can make a supply run if you spare a meal or a bottle. I’ll bring back what we need.”'
 const ready=!b.trip&&b.lastRun!==dayNumber()
 const safeRest=shelterQuiet()
 const canRest=safeRest&&canAffordRest(480)
 const layout=isCountySandbox()?{...baseLayout,groups:baseLayout.groups.map(q=>q.kind==='rest-tab'?{...q,intro:dinerRestReadout(b)}:q)}:baseLayout
 const people=1+Number(!!b.len&&!b.len.arrives)+Number(!!b.dee&&!b.dee.arrives)+Number(!!b.rhea&&!b.rhea.arrives),perimeter=b.security?.condition
 const cards='<div class="base-summary"><div><small>Residents</small><strong>'+people+'</strong></div><div><small>Meals</small><strong>'+s.food+'</strong></div><div><small>Water</small><strong>'+s.water+'</strong></div><div><small>Perimeter</small><strong>'+(Number.isFinite(perimeter)?perimeter+'/3':'—')+'</strong></div></div>'
 show('diner','<small>Day '+dayNumber()+' · '+time()+' / Red Pine</small><h2>The diner</h2>'+cards+'<details class="base-context'+(isCountySandbox()?' county-base-status':'')+'"><summary>Diner status · '+dinerStatusHeadline(b,ready)+'</summary><p>'+line+'</p><p>Locker · '+inventory(s)+(b.filter?'<br>Rain filter · '+filterStatus(b)+' · Rain at 18:00.':'')+'</p></details>',[
 ['Step away',play],['Search pantry',()=>rummage(0)],['Shared locker',locker],
 ...(ready?[['Give June a meal',g.food?()=>isCountySandbox()?juneRunQuote('food'):juneRun('food'):null],['Give June water',g.water?()=>isCountySandbox()?juneRunQuote('water'):juneRun('water'):null]]:[]),
 ...(isCountySandbox()&&fieldTension(b)>=1?[['Sit with June · '+(junePauseReason(b)||'15 min'),junePauseReason(b)?null:junePauseQuote]]:[]),
 ...(!b.filter?[['Fit rain filter · 2 scrap + 1 fuse',g.scrap>=2&&g.parts?()=>{
  g.scrap-=2;g.parts--;b.filter=true;b.filterUsed=0;fieldLog('You wired a pump to the rain barrel.');save();diner()
 }:null]]:[]),
 [canRest?'Sleep 8 h · +37 hunger / +50 thirst':safeRest?'Eat and drink before sleeping':'Too dangerous to sleep',canRest?()=>takeRest(480):null],['Open pack',fieldPack],
 ['Porch light · '+(b.porch==null?'Unwired':b.porch?porchOn(b)?'On':'Auto':'Off'),()=>porchMenu(b)],
 ...(b.helped?[['Morning runs · '+(b.roundsOn?'08:00':'Off'),roundPlan],...(isCountySandbox()?[['Supply board',()=>supplyBoard(diner,'Back to diner')]]:[])]:[]),...(isCountySandbox()?[['Cache collection',countyCourierMenu],['Medical support',medicalSupport],['Mechanic support',mechanicSupport],['Pantry support',pantrySupport],['County radio',countyRadioMenu]]:[]),['Kitchen garden · '+bedState(),kitchen],['Set alarm',alarm],...(isCountySandbox()&&validHomeRestRecord(b.homeSleepLog?.diner)?[['Last sleep summary',()=>homeRestSummary(null,b.homeSleepLog.diner,diner)]]:[]),['Shared table · '+rationStatus(b),rationPlan],['Water station · '+(b.filter&&!filterLeft(b)?'Clogged':rawBottles().length+' untreated'),waterStation],['Community · '+(1+Number(!!b.len&&!b.len.arrives)+Number(!!b.dee&&!b.dee.arrives)+Number(!!b.rhea&&!b.rhea.arrives)+Number(!!b.noel&&!b.noel.arrives)+Number(!!b.inez&&!b.inez.arrives))+' resident'+((b.len&&!b.len.arrives)||(b.dee&&!b.dee.arrives)||(b.rhea&&!b.rhea.arrives)||(b.noel&&!b.noel.arrives)||(b.inez&&!b.inez.arrives)?'s':'')+(b.len?.arrives?' · Len en route':'')+(b.dee?.arrives?' · Dee en route':'')+(b.noel?.arrives?' · Noel en route':'')+(b.inez?.arrives?' · Inez en route':''),communityMenu],['Workbench',()=>workbench(0)],['Workshop power · '+(powerLeft(b)?powerLeft(b)+' min':b.mech?.installed?'Off':'Not fitted'),mechMenu],['Perimeter · '+securityStatus(b),securityMenu],['Community noticeboard',bulletinMenu],['Refuse station · '+hygieneStatus(b),hygieneMenu],['Powered kitchen · '+(b.cookPower?'Fitted':'Not fitted'),poweredKitchen],['Community objectives · '+objectiveStatus(),objectiveBoard]],'',layout)
}
// Low-cost geometry on the existing lid. No additional draw calls or icons.
function cacheDetails(x,z,a){
 const empty=g.found[a.key]
 const cache=g.free.caches?.[a.site]
 if(cache&&(packed(cache.bag)||cache.left)){
  // Strip of blue cloth tied to the right latch.
  box(x+.32,z+.26,.797,.104,.206,.015,0x6999ad)
  box(x+.32,z+.36,.551,.104,.018,.256,0x577e91)
 }
 for(let k=-1;k<=1;k++)box(x,z+.18*k,.781,1.03,.014,.005,0x392d24)
 for(let u of [-.32,.32])box(x+u,z,.782,.06,.69,.011,0x323032)
 if(!visiting(a.site)){
  box(x+.21,z+.055,.798,.32,.235,.008,0xcebea0)
  for(let k=0;k<3;k++)box(x+.227,z+.017+k*.036,.807,.144-k*.019,.009,.004,0x645848)
  oval(x+.25,z-.022,.839,.064,.054,.038,0x514941,5)
 }else{
  cylinder(x-.22,z+.13,.795,.063,.113,0x6a8380,8)
  cylinder(x-.22,z+.13,.908,.052,.003,0x332521,8)
 }
 if(empty)box(x,z+.33,.56,.14,.06,.11,0x665f52)
}
// Draw the actual remaining supplies on the work surface. Inventory is the
// only source of truth. Looking never initialises a container or claims it.
function counterItems(i,x,z){
 const stock=g.free.stock[i]||cupboards[i][2]
 const a=x-.78,b=z-1.97
 // The existing fresh pantry bread is a visible, counted-down physical find.
 if(i===0&&kitIds('t0').some(id=>g.free.kit.items[id]?.type==='roll'&&!expired(g.free.kit.items[id])))foodShipItem('bread',x+.30,z-2.22,1.222,.21,.29,.15,.3)
 // Actual finite chair leg visible on the pantry worktop, only while owned
 // by this container; no decorative replacement when it is taken.
 if(i===0&&g.free.kit.items.dinerChairLeg?.place==='t0'){
  beam([x+.58,z-2.18,1.265],[x+1.10,z-1.99,1.26],.037,0x6f513a)
  box(x+.59,z-2.18,1.228,.095,.082,.075,0x82664e,MAT.wornWood)
 }
 box(a,b,1.222,1.61,.62,.022,0x413f36)
 box(a,b-.26,1.244,1.6,.055,.127,0x625444)
 if(g.free.stock[i]){
  box(a+.34,b+.14,1.247,.39,.22,.006,0xc4bba2)
  for(let j=0;j<2;j++)box(a+.33,b+.085+j*.043,1.255,.24-j*.024,.013,.004,0x56534c)
 }
 for(let j=0;j<stock.food;j++){
  const px=a-.57+j*.2
  if(j===1&&ensureFifthItems()&&fifthFitted('items','russian_food_cans_01',px,b,1.245,.18,.15,.20,0))continue
  if(j!==0||!fourthFitted('supplies','long_life_food',px,b,1.245,.165,.165,.23,0)){
   cylinder(px,b,1.245,.083,.22,0x9f4834,7)
   cylinder(px,b,1.327,.084,.064,0xd8c595,7)
   cylinder(px,b,1.464,.082,.014,0x999c93,7)
  }
 }
 for(let j=0;j<stock.water;j++){
  const px=a+.55-j*.21
  if(i===2&&j===0&&ensureFifthItems()&&fifthFitted('items','metal_jerrycan_green',px,b-.09,1.245,.16,.10,.27,0))continue
  if(i===0&&j===0){if(!thirdFitted('interior','plastic_bottle_gallon',px,b-.09,1.245,.138,.138,.345,0))houseItem('water',px,b-.09,1.245,.138,.138,.345)}else if(i!==1||j!==0||!fourthFitted('supplies','modified_thermos',px,b-.09,1.245,.138,.138,.345,0))houseItem('water',px,b-.09,1.245,.138,.138,.345)
 }
 for(let j=0;j<stock.kits;j++){
  const px=a-.48+j*.265
  if(i!==1||!thirdFitted('interior',j%2?'medical_tape':'medical_box',px,b,1.244,.22,.30,.121,.2))houseItem('aid',px,b,1.244,.22,.32,.121)
 }
 if(i===1&&!g.free.safetyCanisterFound)garageProp('korean_fire_extinguisher_01',x+2.18,z-1.48,.22,.62,0)
 if(i===2){
  if(!g.free.garageToolsFound){garageProp('pliers',x-.28,z-1.90,1.25,.22,0);garageProp('rusted_hacksaw',x+.05,z-1.83,1.25,.35,.3);garageProp('tire_pump',x+2.12,z-.48,.18,.62,.2)}
  mechanicProp('metal_toolbox',x+.55,z-1.98,1.245,.36,.2)
  if(!g.free.mech?.fuelFound?.[2])mechanicProp('metal_jerrycan',x+.95,z-1.98,1.245,.345,0)
  if(!g.free.storageFinds?.[2])storageProp('storageCrate',x+2.13,z-.7,.19,.53)
 }
 if(stock.scrap){if(i!==2||!ensureFifthItems()||!fifthFitted('items','can_rusted',a-.38,b,1.245,.14,.14,.17,.3))importedProp('scrapCog',a-.38,b,1.245,.16,.32)}
 for(let j=1;j<stock.scrap;j++)box(a-.38,b,1.245+.064*j,.57,.23,.058,j%2?0x746252:0x635042)
 if(kitIds('t'+i).some(id=>g.free.kit.items[id]?.type==='cloth'))importedProp('clothFold',a+.15,b,1.245,.22,0,MAT.denim)
 if(kitIds('t'+i).some(id=>g.free.kit.items[id]?.type==='hammer'))importedProp('benchHammer',a+.15,b+.15,1.245,.30,.6)
 for(let j=0;j<stock.parts;j++){
  const px=a+.36+j*.165
  box(px,b-.085,1.245,.09,.204,.08,0xc58234)
  for(let side of [-1,1])box(px+side*.029,b+.044,1.255,.022,.069,.032,0x928e79)
 }
}
function dinerProps(){
 const b=g.free
 if(b.pantryCot){for(const x of [-10.84,-10.62])for(const z of [-7.47,-6.49])box(x,z,.67,.04,.04,.77,0x5c6360);for(const y of [.71,1.38])for(const x of [-10.84,-10.62])box(x,-6.98,y,.04,1.02,.04,0x7b8076);box(-10.73,-6.98,.75,.12,.88,.57,0x6f8391,MAT.wornConcrete)}
 // Folded cot in the existing booth's blocked outer strip: no new path blocker.
 if(b.deeCot){
  for(const x of [-5.40,-5.17])for(const z of [-7.45,-6.48])box(x,z,.67,.04,.04,.77,0x5c6360)
  for(const y of [.71,1.38])for(const x of [-5.40,-5.17])box(x,-6.965,y,.04,1.02,.04,0x7b8076)
  box(-5.29,-6.965,.75,.12,.88,.57,0x777b5d,MAT.wornConcrete)
 }
 if(b.hygiene?.bin){
  comfortProp('metal_trash_can',-5.03,-7.05,.12,.72,Math.PI/2)
  for(let j=0;j<Math.min(3,b.hygiene.refuse||0);j++)comfortProp('trashbag',-4.98,-6.45+j*.27,.12,.27,.4+j)
 }
 if(isCountySandbox()&&b.coldReserve){houseItem('fridge',-10.56,-10.13,.20,.64,.66,1.62,0);box(-10.25,-10.13,1.63,.04,.07,.045,powerLeft(b)?0x82c69d:0x4a4b44)}
 if(b.cookPower){
  comfortProp('electric_stove',-5.91,-9.24,.20,.90,Math.PI/2)
  comfortProp('pot_enamel_01',-5.91,-9.24,1.10,.38,.4)
  comfortProp('vintage_electric_kettle',-6.35,-9.94,1.25,.28,.5)
 }
 if(b.mech?.safetyCanister)garageProp('korean_fire_extinguisher_01',-10.25,-4.65,.14,.58,0)
 if(b.security?.fence)garageFitted('modular_chainlink_fence',-9.7,-4.53,.14,1.08,.08,1.15,0)
 const door=redPineDoorState()
 if(door){
  const x=-8,z=-5.07
  for(const side of [-1,1])box(x+side*.96,z,.22,.12,.18,2.03,0x473c31,MAT.weatheredTimber)
  if(door.broken){for(let side of [-1,1])box(x+side*.83,z,.23,.23,.10,.58,0x67503b,MAT.weatheredTimber)}
  else{
   const a=door.closed?x:x-.91,c=door.closed?z:z-.91
   const W=door.closed?1.84:.10,L=door.closed?.10:1.84
   box(a,c,.24,W,L,1.95,0x655441,MAT.weatheredTimber)
   for(let i=0;i<3;i++)box(a,c,.47+i*.63,W+.035,L+.035,.09,0x343b36,MAT.rustShutter)
   box(door.closed?a+.68:a+.07,door.closed?c-.07:c-.68,1.14,.14,.12,.12,0x9a9d87)
   for(let i=0;i<door.wear;i++)box(door.closed?a-.48+i*.33:a+.061,door.closed?c+.062:c-.48+i*.33,.61+i*.18,door.closed?.09:.015,door.closed?.015:.09,.38,0x392f29)
  }
 }
 if(toolInPack('workHammer')&&dist(g.p,[-8,-8])<4)garageProp('cross_pein_hammer',-6.50,-9.91,1.25,.31,.3)
 if(b.mech?.installed){
  // Fixed decorative footprints against the existing west counter/wall.
  mechanicProp('portable_generator',-10.35,-4.02,.12,.78,Math.PI/2)
  if(isCountySandbox()&&b.mech.lampCharger){box(-8.12,-9.93,1.25,.29,.22,.095,0x555e58,MAT.paintedRust);box(-8.04,-9.81,1.29,.037,.018,.027,powerLeft(b)?0x85c1a1:0x4d574c)}
  mechanicProp('bench_vice_01',-7.55,-9.94,1.25,.34,Math.PI/2,powerLeft(b)?ABSENTLightSamples.workshop:null)
  mechanicProp('vintage_radio_transceiver',-7.03,-9.94,1.25,.45,Math.PI/2,powerLeft(b)?ABSENTLightSamples.workshop:null)
 }
 // Display up to three actual shared bread portions on the existing booth
 // table; extra meals stay in the shelf ledger, not duplicated in the world.
 const rolls=kitIds('shared-food').filter(id=>b.kit.items[id]?.type==='roll'&&!expired(b.kit.items[id]))
 const greens=kitIds(freshShelf).filter(id=>b.kit.items[id]?.type==='produce'&&!expired(b.kit.items[id]))
 for(let n=0;n<Math.min(3,greens.length);n++)importedProp('lettuce4',-6.48,-7.45+n*.34,1.04,.24,.35*n)
 for(let n=0;n<Math.min(3,rolls.length);n++)foodShipItem('bread',-9.78,-7.38+n*.34,1.04,.18,.25,.13,.22*n)
 if(b.security){
  for(const side of [-.48,.48])box(-9.7+side,-4.68,.19,.09,.09,1.05,0x625240)
  for(let i=0;i<b.security.condition;i++)box(-9.7,-4.68,.35+i*.20,1.08,.12,.135,0x705744)
 }

 if(b.porch!=null){
  const lit=porchOn(b)
  for(const x of [-8.98,-7.02]){
   box(x,-4.77,1.91,.17,.15,.51,0x3f3930)
   box(x,-4.56,2.35,.31,.55,.065,0x302d27)
   box(x,-4.48,2.01,.21,.18,.34,lit?0xffd989:0x786f58)
   box(x,-4.48,1.96,.26,.23,.055,0x373431)
   for(const side of [-.079,.079])box(x+side,-4.38,2,.023,.023,.36,0x413d33)
  }
 }
 // Garden equipment occupies the same exterior wall strip, no new blockers.
 if(b.gardenWater?.bucket){
  gardenProp('wooden_bucket_01',-5.15,-4.25,.12,.57,.15)
  if(b.gardenWater.caught)cylinder(-5.15,-4.25,.12+.13*(b.gardenWater.caught||0),.12,.012,0x617d75,8)
 }
 if(b.gardenWater?.hose)gardenProp('garden_hose_wall_mounted_01',-4.86,-6.65,.50,.54,Math.PI/2)
 // Reuse the solid strip under the east diner window.
 if(b.bed){
  const r=b.bed,x=-5.91,z=-4.75
  box(x,z,.15,1.27,.42,.54,0x564539)
  if(typeof ABSENTGardenTray==='object'){const pts=ABSENTGardenTray.v.map(([u,v,h])=>[x+u,z+v,.69+h]);for(const [i,j,k,c] of ABSENTGardenTray.f)tri(pts[i],pts[j],pts[k],c,.9)}else box(x,z,.69,1.38,.52,.22,0x78847d)
  box(x,z,.91,1.3,.46,.02,fieldDusk(b.minutes)<.55?lightColor(r.due?0x34281e:0x775338,ABSENTLightSamples.greenhouse,.18):r.due?0x34281e:0x775338,MAT.soil)
  if(r.crop==='lettuce'){for(let j=0;j<3;j++)importedProp('lettuce'+Math.min(4,r.stage+1),x-.42+j*.42,z,.93,.39,j*.75,0,fieldDusk(b.minutes)<.55?ABSENTLightSamples.greenhouse:null)}
  else if(r.stage)for(let j=0;j<7;j++){
   const px=x-.51+j*.17,h=.07+.07*r.stage+(j%3)*.021
   box(px,z,.93,.035,.032,h,0x9ba45b)
   for(const side of [-1,1])box(px+.047*side,z+side*.054,.88+h+.037*side,.107,.132,.065,r.portions?0x8fa947:0x507340)
  }
 }
 // A salvaged rain barrel and its copper line at the diner wall.
 if(b.filter){
  if(b.rainCatchment){
   // A second salvaged barrel in the existing exterior wall strip.
   box(-10.58,-5.24,.12,.61,.48,.86,0x566a66,MAT.wornConcrete)
   box(-10.58,-5.24,.98,.65,.52,.07,0x33433d)
   beam([-10.62,-5.19,1.05],[-10.15,-4.87,1.14],.07,0x86563d)
   beam([-10.65,-5.3,2.1],[-10.15,-4.87,2.83],.08,0x797c70)
  }
  if(isCountySandbox()&&b.rainReserve){
   const x=-10.66,z=-6.39,y=.18,h=.96
   cylinder(x,z,y,.32,h,0x4c6461,12,.30);cylinder(x,z,y+h,.34,.07,0x303d39,12)
   for(const at of [.20,.66])cylinder(x,z,y+at,.335,.055,0x2b3734,12)
   box(x+.31,z,y+.20,.045,.10,.57,0x172726)
   const fill=rainReserveCount(b)/rainReserveCap
   if(fill>0)box(x+.34,z,y+.20,.025,.068,.57*fill,0x5b979f)
   beam([x,z,y+h],[x+.04,z+.19,1.62],.045,0x8b684f)
  }
  box(-10.15,-4.59,0,.72,.66,.94,0x375a5c)
  box(-10.15,-4.59,.94,.78,.7,.08,0x1c2a2a)
  box(-10.15,-4.87,1,.09,.09,1.88,0x86563d)
  box(-10.15,-4.2,.24,.1,.2,.1,0x946438)
 }
}

function supplies(){
 show('supplies','<small>Provisions</small><h2>Time to breathe</h2><p>Hunger '+Math.floor(g.hunger)+'% · Thirst '+Math.floor(g.thirst)+'%<br>Above 75% you recover stamina more slowly. Check amber crates for supplies.</p>',[['Drink · '+g.water,g.water?()=>{g.water--;g.thirst=Math.max(0,g.thirst-65);play()}:null],['Eat · '+g.food,g.food?()=>{g.food--;g.hunger=Math.max(0,g.hunger-65);play()}:null],['Call out',()=>{play();call()}],['Back',pack]])
}

const visitors=[
 ['Cal','My sister took the mill road with no water. Can you spare a bottle?'],
 ['Mae','We have apples. We need clean dressings before the truck comes back.'],
 ['Otis','They buried the dispatch log here. The mill crew will trade for it.'],
 ['Ruth','Cal always said he’d find a way to get through. Did he send you?'],
 ['Sol','I’m running a night clinic. Two bottles for a dressing.'],
 ['Kit','Leave a meal on the platform and I’ll give you the spare fuse.'],
 ['Amos','I hauled those cards here. Give me the ledger and I can tell you who signed.'],
 ['Dee','My radio went quiet yesterday. If you can spare water, I can spare a meal.'],
 ['Len','One meal. That’s all I need to walk home.']
]
// Each saved permutation gives five of nine stops a visitor today. Adding
// four puts all four absent visitors on tomorrow's shift, including Ruth.
function visitorRounds(worldSeed=g?.free?.worldSeed||Math.random().toString(36)){
 return ABSENTLib.visitorOrder(worldSeed,visitors.length)
}
function onRounds(i,day=dayNumber()){
 return (g.free.rounds[i]+4*(day-1))%9<5
}
function visiting(i){
 if(i<0||g.drill)return false
 if(!g.free)return true
 if(i===8&&(g.free.len||g.free.lenLeft?.arrives>g.free.minutes))return false
 if(i===7&&(g.free.dee||g.free.deeLeft?.arrives>g.free.minutes))return false
 const hold=g.free.hold
 return hold?.site===i?hold.present:onRounds(i)
}
// Keep strangers on their own clear side of the supply point. The job
// clock pauses for a safe conversation, not the whole settlement clock.
function watchVisitor(dt){
 const b=g.free,o=here(),i=o.site
 if(i<0||!visiting(i)){
  if(b.watch)delete b.watch
  return
 }
 const town=i===0,x=town?-4.35:o.x+2,z=town?0:o.z-1
 const radius=town?3:1.5
 if(Math.abs(g.p[0]-x)>24||Math.abs(g.p[1]-z)>24)return
 let w=b.watch
 if(!w||w.site!==i){
  const p=traveler(o)
  w=b.watch={site:i,offset:p[1]-z,angle:Math.PI,stride:0,walk:0,shift:0,until:0,calm:0}
 }
 const pos=[x,z+w.offset]
 let threat=null,range=5.6
 for(const f of g.foes){
  if(!f.hp)continue
  const d=dist(f.p,pos)
  if(d<range&&sight(pos,f.p)){threat=f.p;range=d}
 }
 if(threat){
  if(w.calm<=b.minutes||Math.abs(threat[1]-pos[1])>.55)w.safe=threat[1]>pos[1]?-radius:radius
  w.calm=b.minutes+3.5
 }
 const alarm=w.calm>b.minutes
 const greet=!alarm&&dist(g.p,pos)<2.24&&sight(pos,g.p)
 if(!alarm&&!greet&&w.until<=b.minutes){
  const h=hash((i+1)*97+dayNumber(),++w.shift)
  w.goal=(w.offset>0?-1:1)*radius*(.45+.55*h)
  w.until=b.minutes+6+h*5
 }
 const target=alarm?w.safe:greet?w.offset:w.goal??w.offset
 const speed=alarm?2.55:.94
 const dz=Math.max(-speed*dt,Math.min(speed*dt,target-w.offset))
 if(clear(x,pos[1]+dz))w.offset+=dz
 const moving=Math.abs(dz)>.00001
 const focus=threat||(greet?g.p:null)
 const face=moving?(dz>0?Math.PI:0):focus?Math.atan2(x-focus[0],pos[1]-focus[1]):town?-Math.PI/2:Math.PI/2
 w.angle+=angleGap(face,w.angle)*(1-Math.exp(-dt*(alarm?16:8)))
 w.walk+=((moving?1:0)-w.walk)*(1-Math.exp(-dt*12))
 w.stride+=Math.abs(dz)*Math.PI/.64
}
function onGuard(i){
 const b=g.free
 return b?.watch?.site===i&&b.watch.calm>b.minutes
}
function traveler(o=here()){
 if(!visiting(o.site))return null
 const w=g.free?.watch
 if(w?.site===o.site)return o.site===0?[-4.35,w.offset]:[o.x+2,o.z-1+w.offset]
 let t=g.t*.67
 return o.site===0?[-4.35,Math.sin(t*.55)*3]:[o.x+2,o.z-1+Math.sin(t)*1.5]
}
function canTalk(){
 let p=traveler()
 return !!p&&!onGuard(here().site)&&dist(g.p,p)<2.05&&sight(g.p,p)&&nearby()<0
}
function trade(){
 if(!visiting(here().site)||onGuard(here().site))return
 let i=here().site,[name,line]=visitors[i],a=g.deals
 let [cost,n,label,item,amount]=[
 ['water',1,'Send water to South Mill','trust',1],
 ['kits',1,'Trade for three meals','food',3],
 ['food',1,'Leave a meal for the log','ledger',1],
 [a[0]?null:'water',1,a[0]?'Deliver Cal’s water':'Share water','kits',a[0]?3:1],
 ['kits',1,'Trade for water','water',2],
 ['food',1,'Trade for a fuse','parts',1],
 ['ledger',1,'Show the dispatch log','trust',1],
 ['water',1,'Trade for a meal','food',1],
 ['food',1,'Help Len home','kits',1]][i]
 let offer=!cost||g[cost]>=n
 let detail=i===6?'The signature is June’s. The date is next Thursday.':i===3&&a[0]?'Ruth recognises the dent in Cal’s flask. She empties her first-aid bag into your pack.':label+'.'
 talk(districts[i][2],name,a[i]?detail+(available(trails[i])?'<br>Red bag directions in your journal.':''):line+(offer?'':' You need '+({ledger:'the Signal Hill log',water:'water',kits:'a dressing',food:'food'})[cost]+'.'),[
 ...(!a[i]&&offer?[[label,()=>{if(cost)g[cost]-=n;g[item]=(g[item]||0)+amount;a[i]=true;g.events.push(name+' · '+detail);save();trade()}]]:[]),...(i===8&&a[i]&&g.free&&!g.free.len&&canTalk()&&shelterQuiet()?[canInviteLen(g.free)?['Offer Len a bed',inviteLen]:['Len needs time before returning',null]]:[]),...(i===7&&a[i]&&g.free&&!g.free.dee&&canTalk()&&shelterQuiet()?[canInviteDee(g.free)?['Offer Dee a cot',inviteDee]:[g.free.deeCot?'Dee needs time before returning':'Fit a spare cot at Red Pine',null]]:[]),['Leave',play]])
}
// Len is one persistent recruit, not a duplicate of a rotating visitor.
// Travel, ledger and work all use the same survival clock.
// Rhea's medical work shares actual community food, water and donated cloth.
// Her old county contact and present resident are mutually exclusive.
const medicalClothPlace='medical-reserve'
// Optional resident-specific priorities. Defaults are the original roles.
const specialistOrders={
 rhea:{name:'Rhea',at:[0,1],choices:[[1,'1 dressing'],[3,'3 dressings'],[5,'5 dressings'],[8,'8 dressings']],default:3},
 noel:{name:'Noel',at:[0,2],choices:[[25,'Repair at 25% or lower'],[50,'Repair at 50% or lower'],[75,'Repair at 75% or lower']],default:75},
 inez:{name:'Inez',at:[0],choices:[['earliest','Earliest expiry'],['whole','Complete meals first'],['small','Fruit and greens first']],default:'earliest'}
}
function specialistOrder(key,b=g.free){
 const d=specialistOrders[key],o=b?.[key]?.priority
 return d?.choices.some(q=>q[0]===o)?o:d?.default
}
function specialistOrderLabel(key,b=g.free){const d=specialistOrders[key];return d?.choices.find(q=>q[0]===specialistOrder(key,b))?.[1]||'Original priority'}
function specialistOrderAccess(key,b,r){return isCountySandbox()&&g.free===b&&b[key]===r&&r&&!r.arrives&&specialistOrders[key]?.at.includes(nearby())&&shelterQuiet()}
function specialistOrderMenu(key,back){
 if(!isCountySandbox()||!specialistOrders[key])return back()
 const b=g.free,r=b[key],d=specialistOrders[key],current=specialistOrder(key,b)
 const desc=key==='rhea'?'She prepares one existing dressing only while the actual shared locker is below this target. Original cloth and water reserve costs stay unchanged.':key==='noel'?'He performs the same repair only when the real parked sedan is at or below this condition threshold. Actual scrap, safety and one-shift limits remain unchanged.':'She chooses the preferred eligible shared food category first, then the earliest actual expiry, falling back to any eligible food if none match. Power, capacity and private food are unchanged.'
 show('rounds','<small>Community · '+d.name+'</small><h2>Work priority</h2><p>'+desc+'</p><p>Current · '+specialistOrderLabel(key,b)+'</p>',[['Back',back],...d.choices.map(([id,label])=>[label+(id===current?' · Selected':''),id!==current&&specialistOrderAccess(key,b,r)?()=>{if(!specialistOrderAccess(key,b,r))return specialistOrderMenu(key,back);r.priority=id;fieldLog(d.name+' · Work priority: '+label+'.');save();specialistOrderMenu(key,back)}:null])])
}
function rheaStatus(b=g.free){
 if(!b.rhea){const r=b.countyContacts?.[2]
  return r?.recruited?'Rhea · Left the community':r?.invited?'Rhea · '+(r.waitUntil>=dayNumber()&&!r.departed?'Waiting at Signal Hill through day '+r.waitUntil:'Invitation expired'):b.medCot?'Medical berth fitted · Find Rhea at Signal Hill':'No medical berth fitted'
 }
 const r=b.rhea
 if(r.arrives)return 'Rhea · '+Math.ceil(r.arrives-b.minutes)+' min to clinic'
 return 'Rhea · At clinic · '+(r.work?'Medical support':'Resting')+(r.missed?' · '+r.missed+' incomplete breakfasts':'')+(r.done?' · '+r.done:'')
}
function medicalClothIds(){return kitIds(medicalClothPlace).filter(id=>g.free.kit.items[id].type==='cloth')}
function rheaNote(b,r,outcome){
 const rows=(Array.isArray(b.rheaNotes)?b.rheaNotes:[]).filter(q=>q&&q.day!==r.day)
 b.rheaNotes=[...rows,{day:r.day,food:!!r.food,water:!!r.water,outcome}].slice(-14)
}
function rheaLeave(b,shortage=false){
 const r=b.rhea;if(!r)return
 if(shortage)rheaNote(b,r,'Left after four incomplete breakfasts')
 delete b.rhea
 const rec=b.countyContacts?.[2];if(rec){rec.recruited=true;rec.departed=true}
 fieldLog(shortage?'Rhea left the clinic after four incomplete breakfasts.':'Rhea left the community at your request.')
}
function rheaBreakfast(){
 const b=g.free,r=b.rhea;if(!isCountySandbox()||!r||r.arrives||r.day===dayNumber())return false
 r.day=dayNumber();const meal=breakfastFood();r.food=!!meal;r.water=b.store.water>0;delete r.done;if(r.water)b.store.water--
 r.missed=ABSENTLib.residentBreakfast(r.missed,r.food&&r.water)
 if(!r.food||!r.water){
  fieldLog('Rhea missed part of breakfast.')
  if(r.missed===3)fieldLog('Rhea warned she will leave after another incomplete breakfast.')
  if(r.missed>=4)rheaLeave(b,true)
 }else fieldLog('Rhea ate '+meal+' and drank clean water from the locker.')
 return r.water
}
// One actual medical eligibility check, also reused by the read-only board.
function rheaPlan(b=g.free,water=b.store.water){
 const target=specialistOrder('rhea',b)
 if(b.store.kits>=target)return {label:'Dressing target already met · '+target}
 const cloth=medicalClothIds()[0];if(!cloth)return {label:'No donated cloth'}
 if(water<=optionalWorkReserve(b,'water'))return {label:'Protected water reserve'}
 return {cloth,label:'Prepare one dressing'}
}
function rheaWork(){
 const b=g.free,r=b.rhea;if(!isCountySandbox()||!r||r.arrives||r.day!==dayNumber()||r.done)return
 if(!r.food||!r.water)r.done='Rested after incomplete breakfast'
 else if(!r.work)r.done='Rested'
 else if(specialistRotaDue(r))r.done='Scheduled rest'
 else {const plan=rheaPlan(b)
  if(plan.cloth){delete b.kit.items[plan.cloth];b.store.water--;b.store.kits++;r.done='Prepared one dressing';recalcKit()}
  else r.done=plan.label
 }
 specialistRotaFinish(r,r.done==='Prepared one dressing');fieldLog('Rhea · '+r.done+'.');rheaNote(b,r,r.done)
}
function medicalNotesMenu(){
 const rows=(g.free.rheaNotes||[]).slice().reverse().map(q=>'<p>Day '+q.day+' · '+safe(q.outcome)+' · '+(q.food?'Fed':'No meal')+' / '+(q.water?'Hydrated':'No bottle')+'</p>').join('')
 show('rounds','<small>Clinic · Actual shifts</small><h2>Medical shift records</h2><p>Recorded breakfasts, supplies and work only.</p>'+(rows||'<p>No medical shifts yet.</p>'),[['Back',medicalSupport]])
}
const medicalLayout={shell:'medical-shell',tabs:true,groups:[
 {title:'Resident',kind:'medical-role',match:s=>/^(Fit clinic berth|Let Rhea rest|Assign medical work|Ask Rhea to leave|Care for Rhea|Work priority)/.test(s)},
 {title:'Reserve',kind:'medical-reserve',match:s=>/^(Donate|Withdraw)/.test(s)},
 {title:'Records',kind:'medical-records',match:s=>s==='Medical shift records'},
 {dock:true,match:()=>true}
]}
function medicalSupport(){
 if(!isCountySandbox())return diner()
 const b=g.free,r=b.rhea,clinic=nearby()===1,back=clinic?()=>rummage(1):diner
 const access=()=>g.free===b&&[0,1].includes(nearby())&&shelterQuiet(),atClinic=()=>access()&&nearby()===1
 const rows=[['Back',back]]
 if(!b.medCot)rows.push(['Fit clinic berth · 2 scrap + 1 cloth · 25 min',atClinic()&&g.scrap>=2&&clothIds().length?()=>{
  if(!atClinic()||b.medCot||g.scrap<2||!clothIds().length)return medicalSupport()
  g.scrap-=2;delete b.kit.items[clothIds()[0]];recalcKit();advanceField(25);b.medCot=true;fieldLog('Fitted a medical berth at the old clinic.');save();medicalSupport()
 }:null])
 const cloth=medicalClothIds()
 if(b.medCot){
  rows.push(['Donate one clean cloth',access()&&clothIds().length?()=>{if(!access()||!clothIds().length)return medicalSupport();kitMove(clothIds()[0],medicalClothPlace);fieldLog('Donated a clean cloth to the medical reserve.');save();medicalSupport()}:null])
  rows.push(['Withdraw one cloth',access()&&cloth.length?()=>{const id=medicalClothIds()[0];if(!access()||!id)return medicalSupport();kitMove(id,'pack');fieldLog('Took a cloth from the medical reserve.');save();medicalSupport()}:null])
 }
 if(r&&!r.arrives)rows.push(['Care for Rhea',()=>residentCareMenu('rhea')],['Work priority · '+specialistOrderLabel('rhea',b),()=>specialistOrderMenu('rhea',medicalSupport)])
 if(r&&!r.arrives)rows.push([r.work?'Let Rhea rest':'Assign medical work',access()?()=>{if(!access()||b.rhea!==r)return medicalSupport();r.work=!r.work;save();medicalSupport()}:null])
 if(r)rows.push(['Ask Rhea to leave',access()?()=>{if(!access()||b.rhea!==r)return medicalSupport()
  show('rounds','<small>Community · Rhea</small><h2>Ask Rhea to leave?</h2><p>She will no longer take breakfast or prepare dressings. The berth and donated reserve remain yours.</p>',[['Keep Rhea',medicalSupport],['Let her leave',()=>{if(!access()||b.rhea!==r)return medicalSupport();rheaLeave(b);save();medicalSupport()}]])
 }:null])
 if(b.rheaNotes?.length)rows.push(['Medical shift records',medicalNotesMenu])
 const summary='<div class="base-summary"><div><small>Cloth</small><strong>'+cloth.length+'</strong></div><div><small>Dressings</small><strong>'+b.store.kits+'</strong></div><div><small>Water reserve</small><strong>'+optionalWorkReserve(b,'water')+'</strong></div></div>'
 show('rounds','<small>Red Pine · Medical support</small><h2>Clinic berth</h2><div class="base-context"><p>'+rheaStatus(b)+'</p></div>'+summary+'<p>Current work check · '+safe(rheaPlan(b).label)+'</p><details class="base-context"><summary>How medical support works</summary><p>Fit the berth at the old clinic, then confirm the invitation with Rhea at Signal Hill before her rendezvous expires. She eats one meal and bottle after the existing residents. When fed and assigned, she uses one donated clean cloth and one spare locker water to make a dressing if fewer than the selected actual target are stored. Respects the current water reserve. Four incomplete breakfasts cause departure. No materials are generated.</p></details>',rows,'',medicalLayout)
}
function rheaAtHome(){
 const r=g?.free?.rhea;if(!r||r.arrives||dist(g.p,[8,-8])>24)return null
 const p=[8.72,-7.75+Math.sin(g.t*.45)*.26]
 if(!clear(...p))return null
 return {p,angle:Math.PI/2,walk:.1,stride:g.t*.3}
}
function noelStatus(b=g.free){
 const r=b.noel,c=b.countyContacts?.[8]
 if(!r)return c?.recruited?'Noel · Left the community':c?.invited?'Noel · '+(c.waitUntil>=dayNumber()&&!c.departed?'Waiting at Coldwater through day '+c.waitUntil:'Invitation expired'):b.garageCot?'Garage berth fitted · Find Noel at Coldwater':'No garage berth fitted'
 if(r.arrives)return 'Noel · '+Math.ceil(r.arrives-b.minutes)+' min to garage'
 return 'Noel · At garage · '+(r.work?'Mechanic support':'Resting')+(r.missed?' · '+r.missed+' incomplete breakfasts':'')+(r.done?' · '+r.done:'')
}
function noelNote(b,r,outcome,scrap=0){
 const rows=(Array.isArray(b.noelNotes)?b.noelNotes:[]).filter(q=>q&&q.day!==r.day)
 b.noelNotes=[...rows,{day:r.day,food:!!r.food,water:!!r.water,outcome,scrap}].slice(-14)
}
function noelLeave(b,shortage=false){
 const r=b.noel;if(!r)return
 if(shortage)noelNote(b,r,'Left after four incomplete breakfasts')
 delete b.noel
 const rec=b.countyContacts?.[8];if(rec){rec.recruited=true;rec.departed=true}
 fieldLog(shortage?'Noel left after four incomplete breakfasts.':'Noel left the community at your request.')
}
function noelBreakfast(){
 const b=g.free,r=b.noel;if(!isCountySandbox()||!r||r.arrives||r.day===dayNumber())return false
 r.day=dayNumber();const meal=breakfastFood();r.food=!!meal;r.water=b.store.water>0;delete r.done;if(r.water)b.store.water--
 r.missed=ABSENTLib.residentBreakfast(r.missed,r.food&&r.water)
 if(!r.food||!r.water){
  fieldLog('Noel missed part of breakfast.')
  if(r.missed===3)fieldLog('Noel warned he will leave after another incomplete breakfast.')
  if(r.missed>=4)noelLeave(b,true)
 }else fieldLog('Noel ate '+meal+' and drank clean water from the locker.')
 return r.water
}
function noelPlan(b=g.free){
 const m=b.vehicle
 if(!m?.roadReady||vehicleSite(b)!==0||vehicleTransit)return 'Sedan is not parked at Four Corners'
 const threshold=specialistOrder('noel',b);if(vehicleWear(m)>threshold)return 'Sedan condition above '+threshold+'%'
 if(!spareWorkStock(b,'scrap'))return 'Protected scrap reserve'
 const key=patrolKey(vehiclePoint),foes=b.patrolKey===key&&!b.cellarSession&&Array.isArray(g.foes)?g.foes:b.patrols?.[key]?.foes
 if((foes||[]).some(f=>f.hp>0&&patrolPoint(f.p)&&dist(f.p,vehiclePoint)<5))return 'Infected near the sedan'
 return 'Repair eligible'
}
function noelWork(){
 const b=g.free,r=b.noel;if(!isCountySandbox()||!r||r.arrives||r.day!==dayNumber()||r.done)return
 let scrap=0
 if(!r.food||!r.water)r.done='Rested after incomplete breakfast'
 else if(!r.work)r.done='Rested'
 else if(specialistRotaDue(r))r.done='Scheduled rest'
 else{
  const plan=noelPlan(b)
  if(plan==='Repair eligible'){const before=vehicleWear(b.vehicle);b.store.scrap--;b.vehicle.condition=Math.min(100,before+25);r.done='Repaired sedan · '+before+'% to '+b.vehicle.condition+'%';scrap=1}
  else r.done=plan
 }
 specialistRotaFinish(r,scrap===1);fieldLog('Noel · '+r.done+'.');noelNote(b,r,r.done,scrap)
}
function mechanicNotesMenu(){
 const rows=(g.free.noelNotes||[]).slice().reverse().map(q=>'<p>Day '+q.day+' · '+safe(q.outcome)+' · '+(q.food?'Fed':'No meal')+' / '+(q.water?'Hydrated':'No bottle')+(q.scrap?' · Scrap used '+q.scrap:'')+'</p>').join('')
 show('rounds','<small>Garage · Actual shifts</small><h2>Mechanic shift records</h2><p>Only recorded breakfasts and actual outcomes.</p>'+(rows||'<p>No mechanic shifts yet.</p>'),[['Back',mechanicSupport]])
}
const mechanicLayout={shell:'medical-shell',tabs:true,groups:[
 {title:'Resident',kind:'medical-role',match:s=>/^(Fit garage berth|Let Noel rest|Assign mechanic work|Ask Noel to leave|Care for Noel|Work priority)/.test(s)},
 {title:'Records',kind:'medical-records',match:s=>s==='Mechanic shift records'},
 {dock:true,match:()=>true}
]}
function mechanicSupport(){
 if(!isCountySandbox())return diner()
 const b=g.free,r=b.noel,garage=nearby()===2,back=garage?()=>rummage(2):diner
 const access=()=>g.free===b&&[0,2].includes(nearby())&&shelterQuiet(),atGarage=()=>access()&&nearby()===2
 const rows=[['Back',back]]
 if(!b.garageCot)rows.push(['Fit garage berth · 2 scrap + 1 cloth · 25 min',atGarage()&&g.scrap>=2&&clothIds().length?()=>{
  if(!atGarage()||b.garageCot||g.scrap<2||!clothIds().length)return mechanicSupport()
  g.scrap-=2;delete b.kit.items[clothIds()[0]];recalcKit();advanceField(25);b.garageCot=true;fieldLog('Fitted a garage berth for a mechanic.');save();mechanicSupport()
 }:null])
 if(r&&!r.arrives)rows.push(['Care for Noel',()=>residentCareMenu('noel')],['Work priority · '+specialistOrderLabel('noel',b),()=>specialistOrderMenu('noel',mechanicSupport)])
 if(r&&!r.arrives)rows.push([r.work?'Let Noel rest':'Assign mechanic work',access()?()=>{if(!access()||b.noel!==r)return mechanicSupport();r.work=!r.work;save();mechanicSupport()}:null])
 if(r)rows.push(['Ask Noel to leave',access()?()=>{if(!access()||b.noel!==r)return mechanicSupport()
  show('rounds','<small>Community · Noel</small><h2>Ask Noel to leave?</h2><p>He will stop taking breakfast and repairing the sedan. The berth remains yours.</p>',[['Keep Noel',mechanicSupport],['Let him leave',()=>{if(!access()||b.noel!==r)return mechanicSupport();noelLeave(b);save();mechanicSupport()}]])
 }:null])
 if(b.noelNotes?.length)rows.push(['Mechanic shift records',mechanicNotesMenu])
 const summary='<div class="base-summary"><div><small>Condition</small><strong>'+(b.vehicle?.roadReady?vehicleWear(b.vehicle)+'%':'—')+'</strong></div><div><small>Locker scrap</small><strong>'+b.store.scrap+'</strong></div><div><small>Reserve</small><strong>'+optionalWorkReserve(b,'scrap')+'</strong></div></div>'
 show('rounds','<small>Red Pine · Mechanic support</small><h2>Garage berth</h2><div class="base-context"><p>'+noelStatus(b)+'</p></div>'+summary+'<p>Current work check · '+noelPlan(b)+'</p><details class="base-context"><summary>How mechanic support works</summary><p>Fit the berth at the garage, then confirm Noel’s invitation at Coldwater. Noel eats one meal and bottle after the other residents. When fed and assigned, he can use one spare locker scrap to restore 25 condition points on the ready sedan parked at Four Corners, if condition is at or below the selected maintenance threshold and no nearby infected threaten it. Four incomplete breakfasts cause departure. No fuel or supplies are generated.</p></details>',rows,'',mechanicLayout)
}
function noelAtHome(){
 const r=g?.free?.noel;if(!r||r.arrives||dist(g.p,[-8,8])>24)return null
 const p=[-8.72,8+Math.sin(g.t*.45)*.26]
 if(!clear(...p))return null
 return {p,angle:Math.PI/2,walk:.1,stride:g.t*.3}
}
function inezStatus(b=g.free){
 const r=b.inez,c=b.countyContacts?.[4]
 if(!r)return c?.recruited?'Inez · Left the community':c?.invited?'Inez · '+(c.waitUntil>=dayNumber()&&!c.departed?'Waiting at Mercy Field through day '+c.waitUntil:'Invitation expired'):b.pantryCot?'Pantry berth fitted · Find Inez at Mercy Field':'No pantry berth fitted'
 if(r.arrives)return 'Inez · '+Math.ceil(r.arrives-b.minutes)+' min to diner'
 return 'Inez · At diner · '+(r.work?'Pantry support':'Resting')+(r.missed?' · '+r.missed+' incomplete breakfasts':'')+(r.done?' · '+r.done:'')
}
function inezNote(b,r,outcome){
 const rows=(Array.isArray(b.inezNotes)?b.inezNotes:[]).filter(q=>q&&q.day!==r.day)
 b.inezNotes=[...rows,{day:r.day,food:!!r.food,water:!!r.water,outcome}].slice(-14)
}
function inezLeave(b,shortage=false){
 const r=b.inez;if(!r)return
 if(shortage)inezNote(b,r,'Left after four incomplete breakfasts')
 delete b.inez;const rec=b.countyContacts?.[4];if(rec){rec.recruited=true;rec.departed=true}
 fieldLog(shortage?'Inez left after four incomplete breakfasts.':'Inez left the community at your request.')
}
function inezBreakfast(){
 const b=g.free,r=b.inez;if(!isCountySandbox()||!r||r.arrives||r.day===dayNumber())return false
 r.day=dayNumber();const meal=breakfastFood();r.food=!!meal;r.water=b.store.water>0;delete r.done;if(r.water)b.store.water--
 r.missed=ABSENTLib.residentBreakfast(r.missed,r.food&&r.water)
 if(!r.food||!r.water){
  fieldLog('Inez missed part of breakfast.')
  if(r.missed===3)fieldLog('Inez warned she will leave after another incomplete breakfast.')
  if(r.missed>=4)inezLeave(b,true)
 }else fieldLog('Inez ate '+meal+' and drank clean water from the locker.')
 return r.water
}
function inezPlan(b=g.free){
 if(!b.coldReserve?.shared)return {label:'No shared cold cabinet'}
 if(!powerAvailable(15))return {label:'Less than 15 minutes of generator power'}
 const k=b.kit,space=coldCapacity-kitLoad(coldShelf),priority=specialistOrder('inez',b),rank=id=>priority==='whole'?(wholeMealFoods.includes(k.items[id].type)?0:1):priority==='small'?(smallMealFoods.includes(k.items[id].type)?0:1):0,ids=kitIds(freshShelf).filter(id=>{const o=k.items[id];return coldFood(o)&&!expired(o)&&patterns[o.type][2]<=space}).sort((a,c)=>rank(a)-rank(c)||k.items[a].until-k.items[c].until||a.localeCompare(c))
 const id=ids[0]
 return id?{id,label:'Chill '+patterns[k.items[id].type][0].toLowerCase()}:{label:space<=0?'Cold cabinet full':'No eligible fresh shelf item'}
}
function inezWork(){
 const b=g.free,r=b.inez;if(!isCountySandbox()||!r||r.arrives||r.day!==dayNumber()||r.done)return
 if(!r.food||!r.water)r.done='Rested after incomplete breakfast'
 else if(!r.work)r.done='Rested'
 else if(specialistRotaDue(r))r.done='Scheduled rest'
 else{const plan=inezPlan(b)
  if(plan.id){const name=patterns[b.kit.items[plan.id].type][0];kitMove(plan.id,coldShelf);r.done='Chilled one '+name.toLowerCase()}
  else r.done=plan.label
 }
 specialistRotaFinish(r,r.done.startsWith('Chilled one '));fieldLog('Inez · '+r.done+'.');inezNote(b,r,r.done)
}
function pantryNotesMenu(){
 const rows=(g.free.inezNotes||[]).slice().reverse().map(q=>'<p>Day '+q.day+' · '+safe(q.outcome)+' · '+(q.food?'Fed':'No meal')+' / '+(q.water?'Hydrated':'No bottle')+'</p>').join('')
 show('rounds','<small>Diner · Actual shifts</small><h2>Pantry shift records</h2><p>Only actual recorded breakfasts and food transfers.</p>'+(rows||'<p>No shifts yet.</p>'),[['Back',pantrySupport]])
}
const pantryLayout={shell:'pantry-shell',tabs:true,groups:[
 {title:'Resident',kind:'medical-role',match:s=>/^(Fit pantry berth|Let Inez rest|Assign pantry work|Ask Inez to leave|Care for Inez|Work priority)/.test(s)},
 {title:'Records',kind:'medical-records',match:s=>s==='Pantry shift records'},
 {dock:true,match:()=>true}
]}
function pantrySupport(){
 if(!isCountySandbox())return diner()
 const b=g.free,r=b.inez,access=()=>g.free===b&&nearby()===0&&shelterQuiet()
 const rows=[['Back to diner',diner]]
 if(!b.pantryCot)rows.push(['Fit pantry berth · 2 scrap + 2 cloth · 30 min',access()&&g.scrap>=2&&clothIds().length>=2?()=>{
  if(!access()||b.pantryCot||g.scrap<2||clothIds().length<2)return pantrySupport()
  g.scrap-=2;for(const id of clothIds().slice(0,2))delete b.kit.items[id];recalcKit();advanceField(30);b.pantryCot=true;fieldLog('Fitted a spare pantry berth at Red Pine.');save();pantrySupport()
 }:null])
 if(r&&!r.arrives)rows.push(['Care for Inez',()=>residentCareMenu('inez')],['Work priority · '+specialistOrderLabel('inez',b),()=>specialistOrderMenu('inez',pantrySupport)],[r.work?'Let Inez rest':'Assign pantry work',access()?()=>{if(!access()||b.inez!==r)return pantrySupport();r.work=!r.work;save();pantrySupport()}:null])
 if(r)rows.push(['Ask Inez to leave',access()?()=>{if(!access()||b.inez!==r)return pantrySupport();show('rounds','<small>Community · Inez</small><h2>Ask Inez to leave?</h2><p>She will stop taking breakfast and managing the shared pantry. The berth stays.</p>',[['Keep Inez',pantrySupport],['Let her leave',()=>{if(!access()||b.inez!==r)return pantrySupport();inezLeave(b);save();pantrySupport()}]])}:null])
 if(b.inezNotes?.length)rows.push(['Pantry shift records',pantryNotesMenu])
 show('rounds','<small>Red Pine · Pantry support</small><h2>Pantry berth</h2><p>'+inezStatus(b)+'</p><div class="base-summary"><div><small>Cold shelf</small><strong>'+(b.coldReserve?kitLoad(coldShelf)+'/8':'—')+'</strong></div><div><small>Power</small><strong>'+powerLeft(b)+' min</strong></div></div><p>Current work check · '+safe(inezPlan(b).label)+'</p><details class="base-context"><summary>How pantry support works</summary><p>Fit the berth at the diner, confirm the invitation at Mercy Field. Inez eats after all existing residents. After a complete breakfast, she can transfer one actual eligible fresh shelf item according to the selected food priority to the shared powered cold cabinet if space and at least 15 minutes of power remain. Private cold food is never touched; no food or heat is created. Four incomplete breakfasts cause departure.</p></details>',rows,'',pantryLayout)
}
function inezAtHome(){
 const r=g?.free?.inez;if(!r||r.arrives||dist(g.p,[-8,-8])>24)return null
 const p=[-8.65,-7.55+Math.sin(g.t*.42)*.23]
 if(!clear(...p))return null
 return {p,angle:Math.PI/2,walk:.1,stride:g.t*.3}
}
function canInviteLen(b){return !b.len&&(!b.lenLeft||dayNumber()>=b.lenLeft.day+2)}
function inviteLen(){
 const b=g.free
 if(!b||!canInviteLen(b)||!g.deals[8]||here().site!==8||!canTalk()||!shelterQuiet())return play()
 show('rounds','<small>Coldwater · Len</small><h2>A second bed</h2><p>“If there’s a place to sleep, I can look after the garden.”</p><p>Len will walk to Red Pine in 90 minutes. Every day at 08:00 he takes a fresh meal or tin and one bottle from the shared locker (after June’s breakfast, before her run). If both are available he can tend the tray. Your pack is untouched. Four incomplete breakfasts in a row will make him leave; he warns you after the third. You can ask him to leave from the diner.</p>',[
  ['Invite Len to Red Pine',()=>{
   if(!canInviteLen(b)||!g.deals[8]||here().site!==8||!canTalk()||!shelterQuiet())return play()
   b.len={arrives:b.minutes+90,work:true};delete b.lenLeft;if(b.watch?.site===8)delete b.watch
   fieldLog('Len set out for a bed at Red Pine.');save();play()
  }],['Not now',trade]])
}
// A resident's home presence is derived from the same saved arrival,
// daily work and departure ledger. No extra NPC instance or saved position.
function lenAtHome(){
 const b=g?.free,l=b?.len
 if(!l||l.arrives||dist(g.p,[-8,-8])>24)return null
 const duty=groundDutyActor(b,'Len');if(duty)return duty
 const h=b.minutes%1440
 // Work takes place near the tray for a short period after breakfast.
 // Follow the clear centre doorway, never walk through the wall.
 const watching=guardReady(b),maint=l.maintenance&&!l.auto&&['Cleaned rain filter','Repaired reinforced fence','Cleared refuse station','Repaired diner door','Restored diner door'].includes(l.done),working=l.day===dayNumber()&&l.done&&l.done!=='Scheduled rest'&&(watching||(l.work||l.auto)&&b.bed||maint)&&h>=480&&h<570
 const wave=Math.sin(g.t*.35)
 const home=[-7.24,-8.2+wave*.37],garden=watching?[-9,-3.45]:[-5.9,-3.45]
 let p=home,angle=wave>0?0:Math.PI,walk=.2,stride=g.t*.35
 if(working){
  const doorJob=maint&&l.done.includes('diner door'),shut=redPineDoorState()?.closed
  const u=Math.min(1,(h-480)/12,(570-h)/12)
  const route=doorJob||shut?[home,[-8,-6.07]]:maint?(l.done==='Cleared refuse station'?[home,[-8,-5.3],[-8,-3.45],[-4.25,-3.45],[-4.25,-6.65]]:[home,[-8,-5.3],[-8,-3.45],l.done==='Cleaned rain filter'?[-10.15,-3.45]:[-9.7,-3.45]]):[home,[-8,-5.3],[-8,-3.45],garden]
  const steps=route.length-1,segment=Math.min(steps-1,Math.floor(u*steps)),v=u*steps-segment
  const a=route[segment],z=route[segment+1]
  p=[a[0]+(z[0]-a[0])*v,a[1]+(z[1]-a[1])*v]
  const dir=h<525?1:-1
  angle=u>=1?0:Math.atan2((a[0]-z[0])*dir,(a[1]-z[1])*dir)
  walk=u>=1?0:1;stride=(h-480)*.65
 }
 // Keep the decorative resident on the safe side of the wall even when
 // the player or infected have displaced nearby scenery or changed lanes.
 if(!clear(...p))p=home
 return {p,walk,angle,stride,onDuty:!!working,animation:working&&walk===0&&(!redPineDoorState()?.closed||l.done.includes('diner door'))?(maint?'maintenance':l.done.startsWith('Watered')?'water':null):null}
}
function canInviteDee(b){return !!b.deeCot&&!b.dee&&(!b.deeLeft||dayNumber()>=b.deeLeft.day+2)&&!(b.deeLeft?.arrives>b.minutes)}
function inviteDee(){
 const b=g.free,ready=()=>g.free===b&&canInviteDee(b)&&g.deals[7]&&here().site===7&&canTalk()&&shelterQuiet()
 if(!ready())return play()
 show('rounds','<small>Red Hollow · Dee</small><h2>A place to stay</h2><p>“The radio barely works. I used to maintain the water station. I could keep things running at your place.”</p><p>Dee walks to the fitted cot at Red Pine in 120 minutes. She needs one meal and one bottle at 08:00, according to the shared table order and before optional work. If fed she can perform one maintenance task each morning, or rest. Four incomplete breakfasts in a row will cause her to leave. Your old trade and cache remain.</p>',[['Invite Dee to Red Pine',()=>{if(!ready())return play();b.dee={arrives:b.minutes+120,maintenance:true};delete b.deeLeft;if(b.watch?.site===7)delete b.watch;fieldLog('Dee set out for Red Pine.');save();play()}],['Not now',trade]])
}
function deeAtHome(){
 const b=g?.free,d=b?.dee;if(!d||d.arrives||dist(g.p,[-8,-8])>24)return null
 const duty=groundDutyActor(b,'Dee');if(duty)return duty
 const h=b.minutes%1440,wave=Math.sin(g.t*.32),home=[-8.55,-8.2+wave*.22]
 const working=d.day===dayNumber()&&['Cleaned rain filter','Repaired reinforced fence','Cleared refuse station','Repaired diner door','Restored diner door'].includes(d.done)&&h>=480&&h<570
 let p=home,walk=.12,angle=wave>0?0:Math.PI,stride=g.t*.3
 if(working){
  const target=d.done==='Cleared refuse station'?[-4.25,-6.65]:d.done==='Cleaned rain filter'?[-10.15,-3.45]:[-9.7,-3.45]
  const route=d.done.includes('diner door')||redPineDoorState()?.closed?[home,[-8,-6.07]]:[home,[-8,-5.3],[-8,-3.45],...(d.done==='Cleared refuse station'?[[-4.25,-3.45]]:[]),target]
  const u=Math.min(1,(h-480)/12,(570-h)/12),n=route.length-1,i=Math.min(n-1,Math.floor(u*n)),v=u*n-i,a=route[i],z=route[i+1],dir=h<525?1:-1
  p=[a[0]+(z[0]-a[0])*v,a[1]+(z[1]-a[1])*v];walk=u>=1?0:1;angle=u>=1?Math.PI/2:Math.atan2((a[0]-z[0])*dir,(a[1]-z[1])*dir);stride=(h-480)*.58
 }
 if(!clear(...p))p=home
 return {p,walk,angle,stride,animation:working&&!walk&&(!redPineDoorState()?.closed||d.done.includes('diner door'))?'maintenance':null}
}
function deeStatus(b){
 const d=b.dee
 if(!d)return b.deeLeft?'Dee · Left Red Pine · '+(b.deeLeft.arrives>b.minutes?'On the road to Red Hollow':canInviteDee(b)?'May return after another invitation':'Needs time before returning'):b.deeCot?'Dee · Cot ready. Trade with Dee at Red Hollow, then offer her a place.':'Dee · No spare cot fitted.'
 if(d.arrives)return 'Dee · '+Math.ceil(d.arrives-b.minutes)+' min to Red Pine'
 const warn=d.missed>=3?' · Will leave after another incomplete breakfast':d.missed?' · '+d.missed+' incomplete in a row':''
 return 'Dee · '+(d.day!==dayNumber()?'At Red Pine · Breakfast at 08:00':d.food&&d.water?'Fed and hydrated':!d.food&&!d.water?'Short of food and water':!d.food?'Short of food':'Short of water')+(d.day===dayNumber()&&d.done?' · '+d.done:'')+warn
}
function deeDeparture(b,automatic){
 b.deeLeft={day:dayNumber(),arrives:b.minutes+120};delete b.dee
 if(b.hold?.site===7)b.hold=null
 fieldLog('Dee left Red Pine '+(automatic?'after four incomplete breakfasts. ':'at your request. ')+'She is walking back to Red Hollow.')
}
function deeBreakfast(){
 const b=g.free,d=b.dee,s=b.store
 if(!d||d.arrives||d.day===dayNumber())return false
 const meal=breakfastFood();d.day=dayNumber();d.food=!!meal;d.water=s.water>0;delete d.done;if(d.water)s.water--
 d.missed=ABSENTLib.residentBreakfast(d.missed,d.food&&d.water)
 if(d.food&&d.water)fieldLog('Dee ate '+meal+' and drank clean water from the locker.')
 else{
  fieldLog('Dee missed part of breakfast and rested instead of working.')
  if(d.missed===3)fieldLog('Dee warned that she will leave if another breakfast is incomplete.')
  if(d.missed>=4){recordResidentShift(b,d,s.scrap,s.water+Number(d.water),'Dee');deeDeparture(b,true)}
 }
 return d.water
}
function deeWork(){
 const b=g.free,d=b.dee,s=b.store
 if(!d||d.arrives||d.day!==dayNumber()||d.done)return
 const scrap=s.scrap,water=s.water
 if(d.food&&d.water&&d.maintenance&&specialistRotaDue(d)){d.done='Scheduled rest';fieldLog('Dee · Scheduled rest after two completed shifts.')}
 else if(d.food&&d.water&&d.maintenance){const job=maintenancePlan(b,'Dee').kind
  if(job==='filter'){b.filterUsed=0;d.done='Cleaned rain filter'}
  else if(job==='door'){d.done=repairResidentDoor(b)||'Maintenance checked · no eligible job'}
  else if(job==='reserveWater'){d.done=treatReservePortion(b)?'Treated stored rain water':'Maintenance checked · no eligible job'}
  else if(job==='grounds'){d.done=beginGroundDuty(b,'Dee')?'Started grounds duty':'Maintenance checked · no eligible job'}
  else if(job==='fence'){s.scrap--;b.security.fence.condition++;d.done='Repaired reinforced fence'}
  else if(job==='refuse'){b.hygiene.refuse=0;b.hygiene.cleanedDay=dayNumber();d.done='Cleared refuse station'}
  else d.done='Maintenance checked · no eligible job'
  fieldLog('Dee · '+d.done+'.')
 }else d.done='Rested'
 if(isCountySandbox()&&d.restRota&&d.done==='Started grounds duty')d.rotaPendingDay=d.day
 else specialistRotaFinish(d,['Cleaned rain filter','Repaired diner door','Restored diner door','Treated stored rain water','Repaired reinforced fence','Cleared refuse station'].includes(d.done))
 recordResidentShift(b,d,scrap,water+Number(d.water),'Dee')
}
function deeMenu(){
 const b=g.free,d=b.dee,at=()=>g.free===b&&nearby()===0&&shelterQuiet(),rows=[['Back to community',communityMenu]]
 if(!b.deeCot)rows.push(['Fit a spare cot · 2 pack scrap',at()&&g.scrap>=2?()=>{if(!at()||b.deeCot||g.scrap<2)return deeMenu();g.scrap-=2;b.deeCot=true;fieldLog('You fitted a spare cot at Red Pine.');save();deeMenu()}:null])
 if(d&&!d.arrives)rows.push([d.maintenance?'Let Dee rest':'Assign Dee to maintenance',at()?()=>{if(!at()||b.dee!==d||d.arrives)return deeMenu();d.maintenance=!d.maintenance;fieldLog(d.maintenance?'Dee agreed to one morning maintenance job.':'You gave Dee time off.');save();deeMenu()}:null])
 if(d)rows.push(['Ask Dee to leave',at()?()=>{if(!at()||b.dee!==d)return deeMenu();show('rounds','<small>Red Pine · Dee</small><h2>Say goodbye?</h2><p>Dee will return to Red Hollow. She will no longer take a breakfast. The fitted cot stays.</p>',[['Let Dee stay',deeMenu],['Say goodbye',()=>{if(!at()||b.dee!==d)return deeMenu();deeDeparture(b,false);save();deeMenu()}]])}:null])
 show('rounds','<small>Red Pine · Second resident</small><h2>Spare cot</h2><p>'+deeStatus(b)+'</p><p>Fit the cot with two pack scrap. Dee is a rotating visitor at Red Hollow; complete her original trade before inviting her. She takes one meal and bottle each morning; June’s enabled breakfast is first, and the resident order is configurable once both join. Optional work follows resident breakfasts. A full breakfast lets Dee clean the filter, repair the diner entrance, treat stored rain water, clear one recorded body along a safe path, repair the reinforced fence using surplus scrap, or clear refuse. Four incomplete breakfasts in a row cause her to leave. Rest stops her work, not her meals.</p><p>Locker · '+inventory(b.store)+'</p>',rows)
}
function residentStatus(b){
 const l=b.len
 if(!l)return b.lenLeft?'Len left after repeated shortages. '+(b.lenLeft.arrives>b.minutes?'On the road to Coldwater.':canInviteLen(b)?'You can find him at Coldwater again.':'He needs time before accepting another invitation.'):'Len has not joined.'
 if(l.arrives)return 'Len · '+Math.ceil(l.arrives-b.minutes)+' min to Red Pine'
 const warning=l.missed>=3?' · Will leave after another incomplete breakfast':l.missed?' · '+l.missed+' incomplete in a row':''
 if(l.day!==dayNumber())return 'Len · At Red Pine · Breakfast at 08:00'+warning
 return 'Len · '+(l.food&&l.water?'Fed and hydrated':!l.food&&!l.water?'Short of food and water':!l.food?'Short of food':'Short of water')+(l.done?' · '+l.done:'')+warning
}
function optionalWorkReserve(b,key){const n=b.workReserves?.[key];return Number.isInteger(n)?Math.max(1,Math.min(5,n)):1}
function spareWorkStock(b,key){return (b.store?.[key]||0)>optionalWorkReserve(b,key)}
function irrigationAvailable(b){return !!b.gardenWater?.bucket&&b.gardenWater.caught>0}
function residentWaterAvailable(b){return irrigationAvailable(b)||spareWorkStock(b,'water')}
function workReserveMenu(){
 const b=g.free,at=()=>nearby()===0&&shelterQuiet(),rows=[['Back to community',communityMenu]]
 for(const key of ['water','scrap'])for(const step of [-1,1]){const n=optionalWorkReserve(b,key),next=n+step;rows.push([(step<0?'Lower ':'Raise ')+goods[key].toLowerCase()+' reserve'+(next>=1&&next<=5?' · '+next:''),at()&&next>=1&&next<=5?()=>{if(!at()||g.free!==b)return;const value=Math.max(1,Math.min(5,optionalWorkReserve(b,key)+step));b.workReserves??={};b.workReserves[key]=value;fieldLog('Optional work reserve · '+goods[key].toLowerCase()+' '+value+'.');save();workReserveMenu()}:null])}
 show('rounds','<small>Red Pine · Shared resources</small><h2>Optional work reserves</h2><p>Protect a minimum of one to five locker water bottles and scrap pieces from optional automatic gardening, crop preserving and maintenance repairs. Resident breakfasts, explicit player actions and June’s existing supply trips still follow their own rules.</p><p>Water · '+b.store.water+' stock · reserve '+optionalWorkReserve(b,'water')+'<br>Scrap · '+b.store.scrap+' stock · reserve '+optionalWorkReserve(b,'scrap')+'</p>',rows)
}
function redPineDoorMaintenancePlan(b){
 const door=redPineDoorState(b)
 if(!door||door.wear<2)return null
 const cost=door.broken?2:1
 if((b.store?.scrap||0)-cost<optionalWorkReserve(b,'scrap'))return null
 if(g.free===b&&dist(g.p,redPineDoorPoint)<38&&(redPineDoorOccupied()||redPineDoorOccupied(false)||(g.foes||[]).some(f=>f.hp&&dist(f.p,redPineDoorPoint)<6)))return null
 return {kind:'door',cost,label:(door.broken?'Restore':'Repair')+' diner door · '+cost+' spare scrap'}
}
function repairResidentDoor(b){
 const plan=redPineDoorMaintenancePlan(b),door=redPineDoorState(b)
 if(!plan||!door)return null
 b.store.scrap-=plan.cost;redPineDoorWrite(!door.broken&&door.closed,0)
 return door.broken?'Restored diner door':'Repaired diner door'
}
function maintenancePlan(b,worker='Len'){
 // Retain the established filter priority; urgent entrance repair is the
 // next real job, before the old reinforced fence and sanitation jobs.
 if(b.filter&&filterLeft(b)<=rainCatchRate(b))return {kind:'filter',label:'Clean rain filter'}
 const doorJob=redPineDoorMaintenancePlan(b);if(doorJob)return doorJob
 if(isCountySandbox()&&b.filter&&b.rainReserve&&rainReserveCount(b)>0&&filterLeft(b)>0&&b.store.water<3)return {kind:'reserveWater',label:'Treat one stored rain portion · 1 filter use'}
 const groundsJob=groundDutyPlan(b,worker);if(groundsJob)return groundsJob
 if(typeof ABSENTShiftTools==='object')return ABSENTShiftTools.maintenance({filter:!!b.filter,remaining:filterLeft(b),threshold:rainCatchRate(b),fence:!!b.security?.fence,condition:b.security?.fence?.condition??2,scrap:b.store.scrap,scrapReserve:optionalWorkReserve(b,'scrap'),bin:!!b.hygiene?.bin,refuse:b.hygiene?.refuse||0})
 if(b.filter&&filterLeft(b)<=rainCatchRate(b))return {kind:'filter',label:'Clean rain filter'}
 if(b.security?.fence&&b.security.fence.condition<2&&spareWorkStock(b,'scrap'))return {kind:'fence',label:'Repair reinforced fence · 1 spare scrap'}
 if(b.hygiene?.bin&&b.hygiene.refuse>=2)return {kind:'refuse',label:'Clear refuse station'}
 return {kind:'rest',label:'No eligible upkeep'}
}
function shiftRows(b=g?.free){
 if(typeof ABSENTShiftTools!=='object'||!Array.isArray(b?.shiftNotes))return []
 return b.shiftNotes.filter(ABSENTShiftTools.validRecord).slice(-28)
}
function residentWorkStreak(l){return Number.isInteger(l.workStreak)?Math.max(0,Math.min(2,l.workStreak)):0}
// The existing optional Len rota is now available to county specialists.
// Only a completed real job adds a shift; an idle, short or rest day resets.
function specialistRotaDue(r){return isCountySandbox()&&!!r.restRota&&residentWorkStreak(r)>=2}
function specialistRotaFinish(r,worked){
 if(!isCountySandbox()||!r.restRota)return
 r.workStreak=worked?Math.min(2,residentWorkStreak(r)+1):0
 delete r.rotaPendingDay
}
function residentRestPlanning(){
 const b=g.free
 if(!isCountySandbox())return communityMenu()
 const at=()=>g.free===b&&nearby()===0&&shelterQuiet(),names={len:'Len',dee:'Dee',rhea:'Rhea',noel:'Noel',inez:'Inez'},rows=[['Back to community',communityMenu]],parts=[]
 for(const [key,name] of Object.entries(names)){
  const r=b[key]
  if(!r||r.arrives)continue
  const streak=residentWorkStreak(r),due=r.restRota&&streak>=2
  parts.push('<p><strong>'+name+'</strong> · '+(r.restRota?streak+'/2 completed shifts'+(r.rotaPendingDay===r.day&&r.done==='Started grounds duty'?' · Grounds duty awaiting completion':'')+(due?' · Next full breakfast followed by rest':''):'Rest rota off')+(r.done?' · '+safe(r.done):'')+'</p>')
  rows.push([(r.restRota?'Disable ':'Enable ')+name+' rest rota',at()?()=>{
   if(!at()||b[key]!==r||r.arrives)return residentRestPlanning()
   if(r.restRota){delete r.restRota;delete r.workStreak;delete r.rotaPendingDay}
   else{r.restRota=true;r.workStreak=0;delete r.rotaPendingDay}
   fieldLog(name+' · '+(r.restRota?'Agreed to rest after two completed work shifts.':'Returned to the normal work schedule.'))
   save();residentRestPlanning()
  }:null])
 }
 show('rounds','<small>Red Pine · Resident duties</small><h2>Rest planning</h2><p>Choose independent optional rest schedules. A fed resident rests after two actual completed morning jobs. Meals and water remain owed; an idle or incomplete breakfast resets the streak. Existing assignments and stock priorities are retained.</p>'+(parts.join('')||'<p>No residents are home yet.</p>'),rows)
}

function residentAssignment(l){return l.auto?'Self-directed':l.maintenance?'Maintenance':l.guard?'Perimeter watch':l.work?'Garden':'Rest'}
function recordResidentShift(b,l,scrapBefore,waterBefore,name='Len'){
 if(typeof ABSENTShiftTools!=='object')return
 const rows=shiftRows(b);if(rows.some(r=>r.day===l.day&&r.name===name))return
 const outcome=l.missed>=4?'Left after repeated breakfast shortages':!l.food||!l.water?'Rested after incomplete breakfast':l.done||'Rested'
 const facts={day:l.day,minute:Math.floor(b.minutes),name,assignment:residentAssignment(l),food:!!l.food,water:!!l.water,outcome:safe(outcome).slice(0,120),scrapUsed:Math.max(0,scrapBefore-(b.store.scrap||0)),extraWaterUsed:Math.max(0,waterBefore-(b.store.water||0)-(l.water?1:0))}
 const next=ABSENTShiftTools.createRecord(facts,b.worldSeed||'blackwater')
 if(next.isOk())b.shiftNotes=[...rows,next.value].slice(-28)
}
function shiftNotesMenu(){
 const notes=shiftRows().slice().reverse()
 const lines=notes.map(r=>'<p><strong>Day '+r.day+' · '+safe(r.name)+' · '+safe(r.assignment)+'</strong><br>'+safe(r.outcome)+' · '+(r.food?'Fed':'No meal')+' / '+(r.water?'Hydrated':'No bottle')+(r.scrapUsed?' · Scrap used '+r.scrapUsed:'')+(r.extraWaterUsed?' · Extra water '+r.extraWaterUsed:'')+'</p>').join('')
 show('rounds','<small>Red Pine · Recorded mornings</small><h2>Resident shift notes</h2><p>Only actual completed breakfasts, shortages and work are recorded. Up to 28 morning shifts; no invented earlier history.</p>'+(isCountySandbox()&&g.free.groundsReport?'<p><strong>Latest grounds update</strong><br>'+safe(g.free.groundsReport)+'</p>':'')+(lines||'<p>No resident shift has been recorded yet.</p>'),[['Back to community',communityMenu]])
}
function residentMorning(){
 const b=g.free,l=b.len,s=b.store,r=b.bed,scrapBefore=s.scrap||0
 let ate=false,meal=''
 // Use exactly the same ordered resident roster as the conditional forecast.
 // Every actually eligible breakfast resolves before the first optional job.
 for(const key of residentMealOrder(b,b.minutes)){
  if(key==='len'){
   if(!l||l.arrives||l.day===dayNumber())continue
   l.day=dayNumber();meal=breakfastFood();l.food=!!meal;l.water=s.water>0;delete l.done;if(l.water)s.water--;ate=true
  }else if(key==='dee')deeBreakfast()
  else if(key==='rhea')rheaBreakfast()
  else if(key==='noel')noelBreakfast()
  else if(key==='inez')inezBreakfast()
 }
 if(!ate)return
 // Len's shift record measures only his optional use, not other breakfasts.
 const waterBefore=(s.water||0)+(l.water?1:0)
 try{
 if(!l.food||!l.water){
  l.missed=ABSENTLib.residentBreakfast(l.missed,false)
  fieldLog('Len missed part of breakfast and rested instead of working.')
  if(l.missed===3)fieldLog('Len warned that he will leave if another breakfast is incomplete.')
  if(l.missed>=4){
   b.lenLeft={day:dayNumber(),arrives:b.minutes+90}
   delete b.len
   if(b.hold?.site===8)b.hold=null
   fieldLog('Len left Red Pine after four incomplete breakfasts. He is walking back to Coldwater.')
  }
  return
 }
 l.missed=ABSENTLib.residentBreakfast(l.missed,true)
 fieldLog('Len ate '+meal+' and drank clean water from the locker.')
 if(l.restRota&&residentWorkStreak(l)>=2){l.done='Scheduled rest';fieldLog('Len · Scheduled rest after two completed shifts. No maintenance, watch or garden job today.');return}
 // Self-directed work is opt-in. Plan against today's actual breakfast,
 // tray and locker after food/water deductions, then use the existing ledger.
 // Explicit maintenance shift: exactly one existing upkeep task after breakfast.
 if(l.maintenance&&!l.auto){
  const job=maintenancePlan(b).kind
  if(job==='filter'){b.filterUsed=0;l.done='Cleaned rain filter'}
  else if(job==='door'){l.done=repairResidentDoor(b)||'Maintenance checked · no eligible job'}
  else if(job==='reserveWater'){l.done=treatReservePortion(b)?'Treated stored rain water':'Maintenance checked · no eligible job'}
  else if(job==='grounds'){l.done=beginGroundDuty(b,'Len')?'Started grounds duty':'Maintenance checked · no eligible job'}
  else if(job==='fence'){s.scrap--;b.security.fence.condition++;l.done='Repaired reinforced fence'}
  else if(job==='refuse'){b.hygiene.refuse=0;b.hygiene.cleanedDay=dayNumber();l.done='Cleared refuse station'}
  else l.done='Maintenance checked · no eligible job'
  fieldLog('Len · '+l.done+'.');return
 }
 let job=null
 if(l.auto&&typeof ABSENTCommunity==='object'){
  const facts={fed:true,watchPost:!!b.security,condition:b.security?.condition,
   repairable:!!b.security&&b.security.condition<3&&spareWorkStock(b,'scrap'),
   plantable:!!r&&!r.crop,waterable:!!r?.crop&&!r.due&&residentWaterAvailable(b),
   preservable:!!r?.crop&&r.portions>=2&&spareWorkStock(b,'scrap')}
  try{
   const planned=ABSENTCommunity.planResidentDuty(facts)
   if(planned==='rest'||planned==='watch'&&facts.watchPost||planned==='repair'&&facts.repairable||
    planned==='plant'&&facts.plantable||planned==='water'&&facts.waterable||planned==='preserve'&&facts.preservable)job=planned
  }catch{} // Old manual assignment remains the fallback.
 }
 if(job==='rest')return
 if(job==='repair'||job==='watch'||job===null&&l.guard&&b.security){
  const sec=b.security;sec.guardDay=dayNumber();l.done='Checked perimeter'
  if(sec.condition<3&&spareWorkStock(b,'scrap')){s.scrap--;sec.condition++;l.done='Repaired perimeter'}
  fieldLog('Len · '+l.done+'.');return
 }
 if(!r||job===null&&!l.work)return
 if(job==='plant'||job===null&&!r.crop){
  r.crop='cress';r.stage=0;l.done='Planted cress'
 }else if(job==='water'||job===null&&!r.due&&residentWaterAvailable(b)){
  const fromCatch=irrigationAvailable(b);if(fromCatch)b.gardenWater.caught--;else s.water--;r.due=b.minutes+seeds[r.crop].interval;l.done='Watered '+seeds[r.crop].name.toLowerCase()+(fromCatch?' from rain catch':'')
 }else if(job==='preserve'||job===null&&r.portions>=2&&spareWorkStock(b,'scrap')){
  s.scrap--;r.portions-=2;s.food++;l.done='Sealed one tin'
  if(!r.portions)clearBed()
 }
 if(l.done)fieldLog('Len · '+l.done+'.')
 }finally{if(l.restRota){if(isCountySandbox()&&l.done==='Started grounds duty')l.rotaPendingDay=l.day;else{const worked=l.food&&l.water&&l.done&&l.done!=='Scheduled rest'&&l.done!=='Maintenance checked · no eligible job';l.workStreak=worked?Math.min(2,residentWorkStreak(l)+1):0;delete l.rotaPendingDay}}recordResidentShift(b,l,scrapBefore,waterBefore)}
}
function contactFacts(b){return {deals:g.deals,helped:!!b.helped,trip:!!b.trip,len:b.len?(b.len.arrives?'arriving':'home'):null,lenLeft:!!b.lenLeft,dee:b.dee?(b.dee.arrives?'arriving':'home'):null,deeLeft:!!b.deeLeft}}
function contactLayout(graph){
 const layout=ABSENTMapUI.graphLayout(graph)
 const lines=layout.edges.map(e=>'<polyline points="'+e.points.map(p=>p.x+','+p.y).join(' ')+'" fill="none" stroke="#9aada2" stroke-width="1.4"/>').join('')
 const nodes=layout.nodes.map(n=>'<rect x="'+(n.x-44)+'" y="'+(n.y-16)+'" width="88" height="32" rx="4" fill="'+(n.kind==='resident'?'#375c52':'#3b4648')+'" stroke="#a6c8b6"/><text x="'+n.x+'" y="'+(n.y+4)+'" text-anchor="middle" font-size="12" fill="#f6e6cd">'+safe(n.label)+'</text>').join('')
 return '<svg aria-label="Known contacts graph" viewBox="0 0 '+layout.width+' '+layout.height+'" style="display:block;width:100%;max-height:45vh">'+lines+nodes+'</svg>'
}
function communityNetworkMenu(){
 const b=g.free
 if(typeof ABSENTCommunity!=='object')return show('rounds','<small>Red Pine · Community</small><h2>'+mapText('contacts')+'</h2><p>Contact records are temporarily unavailable.</p>',[['Back',communityMenu]])
 const facts=contactFacts(b),n=ABSENTCommunity.networkSummary(facts)
 const lines=n.contacts.map(c=>safe(c.label)+' · '+safe(c.status)+(c.ties.length?'<br>'+c.ties.map(t=>safe(t.kind)+': '+safe(t.label)).join('<br>'):''))
 show('rounds','<small>Red Pine · Known contacts</small><h2 id="contactMapHeading">'+mapText('contacts')+'</h2><div id="contactMap"></div><p>Home · '+n.residents.map(safe).join(', ')+'</p><p>June · '+safe(n.june)+(n.joined?' · Shared supplies':'')+'</p><p>'+(lines.length?lines.join('<br><br>'):'No other completed deals yet.')+(b.countyContacts?.[2]?.trust?'<br>'+rheaStatus(b):'')+(b.countyContacts?.[8]?.trust?'<br>'+noelStatus(b):'')+(b.countyContacts?.[4]?.trust?'<br>'+inezStatus(b):'')+'</p><p>Only confirmed deals and actual residents are shown. Old contacts are not a guarantee of safety or current availability.</p>',[['Back to community',communityMenu]])
 ensureMapUI('contactMap',()=>{if(g.free===b){$('contactMapHeading').textContent=mapText('contacts');$('contactMap').innerHTML=contactLayout(ABSENTCommunity.communityNetwork(facts))}})
}
function resourceHistoryRows(b){
 return (Array.isArray(b.resourceHistory)?b.resourceHistory:[]).filter(r=>r&&Number.isInteger(r.day)&&r.day>=1&&['food','water','scrap'].every(k=>Number.isFinite(r[k])&&r[k]>=0)).slice(-14)
}
function recordResourceHistory(){
 const b=g.free,day=dayNumber(),last=resourceHistoryRows(b).filter(r=>r.day<day)
 const n=k=>Math.max(0,Number(b.store?.[k])||0)
 b.resourceHistory=[...last,{day,food:n('food'),water:n('water'),scrap:n('scrap')}].slice(-14)
}
let resourceCSVLoad=null
function ensureResourceCSV(){if(typeof ABSENTCommunityCSV==='object')return Promise.resolve(ABSENTCommunityCSV);if(!resourceCSVLoad)resourceCSVLoad=new Promise((ok,no)=>{const script=document.createElement('script');script.src='vendor/community-csv-v1.js';script.onload=()=>ok(ABSENTCommunityCSV);script.onerror=()=>{resourceCSVLoad=null;script.remove();no(Error('Local CSV tool unavailable'))};document.head.appendChild(script)});return resourceCSVLoad}
async function exportResourceHistory(){
 const b=g.free,rows=resourceHistoryRows(b),owner=$('resourceHistoryNote')
 if(!rows.length||!owner)return
 try{const lib=await ensureResourceCSV();if(g.free!==b||$('resourceHistoryNote')!==owner)return;const raw=lib.resourceCSV(rows),url=URL.createObjectURL(new Blob([raw],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='absent-red-pine-stock.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);owner.textContent='Resource history prepared for download. No external upload.'}catch{if($('resourceHistoryNote')===owner)owner.textContent='CSV export unavailable; your recorded stock remains unchanged.'}
}
function resourceHistoryMenu(){
 const b=g.free,rows=resourceHistoryRows(b)
 show('rounds','<small>Red Pine · Locker at 08:00</small><h2 id="resourceHistoryHeading">'+mapText('history')+'</h2><div id="resourceHistoryChart"></div><p id="resourceHistoryNote">'+(rows.length?'Actual locker stock after morning work. Pack contents excluded. Up to 14 recorded mornings.':mapText('noHistory'))+'</p>'+rows.map(r=>'<p>Day '+r.day+' · '+r.food+' food · '+r.water+' water · '+r.scrap+' scrap</p>').join(''),[['Back to community',communityMenu],['Export resource history CSV',rows.length?exportResourceHistory:null]])
 ensureMapUI('resourceHistoryChart',()=>{if(g.free!==b)return;$('resourceHistoryHeading').textContent=mapText('history');const chart=ABSENTMapUI.historyLines(rows);if(!chart){$('resourceHistoryNote').textContent=mapText('noHistory');return}
 const colors={food:'#b7de8e',water:'#8bd8ed',scrap:'#ffce94'},ticks=chart.ticks.map(q=>'<path d="M30 '+q.y+'H280" stroke="#506462"/><text x="25" y="'+(q.y+3)+'" text-anchor="end" font-size="9" fill="#eee">'+q.value+'</text>').join('')
 const series=chart.lines.map(l=>'<polyline points="'+l.points.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+colors[l.key]+'" stroke-width="2"/>'+l.points.map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="2.6" fill="'+colors[l.key]+'"/>').join('')).join('')
 $('resourceHistoryChart').innerHTML='<svg viewBox="0 0 300 160" aria-label="Actual morning locker history" style="display:block;width:100%">'+ticks+series+chart.days.filter((d,i)=>i===0||i===chart.days.length-1).map(d=>'<text x="'+d.x+'" y="150" text-anchor="middle" font-size="9" fill="#eee">D'+d.day+'</text>').join('')+'</svg><p>'+Object.entries(colors).map(([k,c])=>'<span style="color:'+c+'">'+mapText(k)+'</span>').join(' · ')+'</p>'
 })
}
// Late care records an actual donation to the real resident, not a second
// morning work pass. The original morning shift record is kept intact.
const careResidents={len:['Len',0],dee:['Dee',0],rhea:['Rhea',1],noel:['Noel',2],inez:['Inez',0]}
function residentCareActor(key){
 return key==='len'?lenAtHome():key==='dee'?deeAtHome():key==='rhea'?rheaAtHome():key==='noel'?noelAtHome():key==='inez'?inezAtHome():null
}
function residentCareAccess(key,b=g.free){
 const r=b[key],def=careResidents[key],a=def&&residentCareActor(key)
 return !!(isCountySandbox()&&g.free===b&&r&&!r.arrives&&def&&nearby()===def[1]&&a&&dist(g.p,a.p)<3.2&&sight(g.p,a.p)&&shelterQuiet())
}
function residentCareReady(key,kind,b=g.free){
 const r=b[key]
 return ['food','water'].includes(kind)&&residentCareAccess(key,b)&&r.day===dayNumber()&&!r[kind]&&g[kind]>0
}
function residentCareRows(b=g.free,key=null){
 const rows=Array.isArray(b.lateCare)?b.lateCare:[]
 return rows.filter(q=>q&&careResidents[q.key]&&Number.isInteger(q.day)&&q.day>0&&['food','water'].includes(q.kind)&&(!key||q.key===key)).slice(-24)
}
function residentCareSharedReady(key,kind,b=g.free){
 const r=b[key]
 return ['food','water'].includes(kind)&&careResidents[key]?.[1]===0&&nearby()===0&&residentCareAccess(key,b)&&r.day===dayNumber()&&!r[kind]&&spareWorkStock(b,kind)
}
function residentCareGift(key,kind,b=g.free,source='pack',returnTo=null){
 const shared=source==='locker',ready=shared?residentCareSharedReady(key,kind,b):residentCareReady(key,kind,b)
 if(!ready)return residentCareMenu(key,returnTo)
 const r=b[key],day=dayNumber(),name=careResidents[key][0]
 if(shared)b.store[kind]--;else g[kind]--;r[kind]=true
 const complete=!!(r.food&&r.water)
 if(complete)r.missed=0
 b.lateCare=[...residentCareRows(b),{key,day,kind,complete,...(shared?{source:'locker'}:{})}].slice(-24)
 fieldLog('Gave '+name+' a late '+(kind==='food'?'meal':'bottle')+(shared?' from the actual shared diner locker.':' from the pack.')+(complete?' Daily care complete; no second work shift.':''))
 advanceField(5);save();residentCareMenu(key,returnTo)
}
function residentCareMenu(key,returnTo=null){
 const def=careResidents[key];if(!isCountySandbox()||!def)return communityMenu()
 const b=g.free,r=b[key],at=residentCareAccess(key,b),back=returnTo||(key==='rhea'?medicalSupport:key==='noel'?mechanicSupport:key==='inez'?pantrySupport:communityMenu)
 const today=!!(r&&!r.arrives&&r.day===dayNumber()),status=!r?'Not in the community':r.arrives?'Still travelling':!today?'No breakfast recorded today':r.food&&r.water?'Daily food and water complete':'Missing '+(!r.food&&!r.water?'meal and bottle':!r.food?'meal':'bottle')
 const history=residentCareRows(b,key).slice().reverse().map(q=>'<p>Day '+q.day+' · Gave '+(q.kind==='food'?'meal':'bottle')+(q.source==='locker'?' · Shared diner locker':'')+(q.complete?' · Daily care completed':'')+'</p>').join('')
 show('rounds','<small>Red Pine · Resident care</small><h2>Care for '+def[0]+'</h2><div class="base-summary"><div><small>Today</small><strong>'+(today?(r.food?'Meal':'No meal'):'—')+'</strong></div><div><small>Water</small><strong>'+(today?(r.water?'Bottle':'No bottle'):'—')+'</strong></div><div><small>Missed streak</small><strong>'+(r?.missed||0)+'</strong></div></div><p>'+safe(status)+' · '+(at?'Resident within reach':'Meet the actual resident at '+(def[1]===0?'the diner':def[1]===1?'the clinic':'the garage'))+'</p><p>Give only the missing portion from carried supplies. Beside an actual diner resident, you can instead use the shared locker above its protected reserves. Clinic and garage residents require carried supplies. Each handover takes five game minutes. Completing the day resets the consecutive shortage streak, but does not redo the morning shift or generate supplies. The original morning record remains unchanged.</p><details class="base-context"><summary>Actual care receipts</summary>'+(history||'<p>No after-breakfast support yet.</p>')+'</details>',[
  ['Back',back],['Give late meal · 5 min',residentCareReady(key,'food',b)?()=>residentCareGift(key,'food',b,'pack',returnTo):null],['Give late water · 5 min',residentCareReady(key,'water',b)?()=>residentCareGift(key,'water',b,'pack',returnTo):null],...(def[1]===0?[['Give shared late meal · 5 min',residentCareSharedReady(key,'food',b)?()=>residentCareGift(key,'food',b,'locker',returnTo):null],['Give shared late water · 5 min',residentCareSharedReady(key,'water',b)?()=>residentCareGift(key,'water',b,'locker',returnTo):null]]:[])])
}
function communityDashFacts(b=g.free){
 const residents=[b.len,b.dee,b.rhea,b.noel,b.inez].filter(Boolean)
 const home=Number(!b.trip)+residents.filter(r=>!r.arrives).length,road=Number(!!b.trip)+residents.filter(r=>!!r.arrives).length
 const f=tableForecast(b)
 return {home,road,need:f.need,shortFood:f.shortFood,shortWater:f.shortWater}
}
function residentCareBoardRows(b=g.free){
 if(!isCountySandbox()||g.free!==b)return []
 return Object.entries(careResidents).filter(([key])=>!!b[key]).map(([key,def])=>{
  const r=b[key],today=!r.arrives&&r.day===dayNumber(),missing=today?Number(!r.food)+Number(!r.water):0
  return {key,name:def[0],place:def[1]===0?'Diner':def[1]===1?'Clinic':'Garage',missing,meal:today?!!r.food:null,water:today?!!r.water:null,missed:Number(r.missed)||0,arrives:!!r.arrives,local:residentCareAccess(key,b)}
 }).sort((a,c)=>Number(c.missing>0)-Number(a.missing>0)||c.missed-a.missed||c.missing-a.missing||a.key.localeCompare(c.key))
}
function residentCarePriority(b=g.free){return residentCareBoardRows(b).find(r=>r.local&&r.missing>0)||null}
function residentCareBoard(back=communityMenu){
 if(!isCountySandbox())return back()
 const b=g.free,rows=residentCareBoardRows(b),priority=residentCarePriority(b),again=()=>residentCareBoard(back),buttons=[['Back',back]]
 if(priority)buttons.push(['Next local resident · '+priority.name,()=>{
  const current=residentCarePriority(b);if(!current||current.key!==priority.key)return again();residentCareMenu(current.key,again)
 }])
 for(const r of rows){
  const state=r.arrives?'Travelling':r.meal==null?'Breakfast not recorded':!r.missing?'Daily care complete':r.missing===2?'Missing meal and bottle':!r.meal?'Missing meal':'Missing bottle'
  buttons.push(['Care for '+r.name+'<small>'+r.place+' · '+state+(r.missed?' · '+r.missed+' missed days':'')+(r.local?' · Within reach':'')+'</small>',()=>residentCareMenu(r.key,again)])
 }
 show('rounds','<small>Red Pine · Actual daily care</small><h2>Resident care board</h2><div class="base-summary"><div><small>Residents needing care</small><strong>'+rows.filter(r=>r.missing).length+'</strong></div><div><small>Shared meals</small><strong>'+b.store.food+' · keep '+optionalWorkReserve(b,'food')+'</strong></div><div><small>Shared bottles</small><strong>'+b.store.water+' · keep '+optionalWorkReserve(b,'water')+'</strong></div></div><p>Actual recorded breakfast and late care, with urgent shortage streaks first. Choose a resident to see their location and available actions. No remote supplies transfer; meet them in person.</p>',buttons)
}
// Show real present residents, recorded today and a conditional next-table
// snapshot; do not predict unseen future danger, stock, or completed work.
function specialistReadinessRows(b=g.free){
 if(!isCountySandbox())return []
 const f=tableForecast(b),rows=[]
 for(const key of ['rhea','noel','inez']){
  const r=b[key],def=specialistOrders[key];if(!r)continue
  const fed=f.rows.find(q=>q.name===def.name),done=r.day===dayNumber()&&r.done?String(r.done):''
  const current=key==='rhea'?rheaPlan(b).label:key==='noel'?noelPlan(b):inezPlan(b).label
  const next=!fed?'Not expected at the next breakfast':!fed.food||!fed.water?'Projected incomplete breakfast · Work would not start':!r.work?'Assigned rest':specialistRotaDue(r)?'Scheduled rest after two completed shifts':key==='rhea'?rheaPlan(b,Math.max(0,f.water-f.need)).label:'Breakfast currently covered · Recheck resources and danger after breakfast'
  rows.push({key,name:def.name,done,arrives:!!r.arrives,assigned:!!r.work,current,next,meal:fed?.food??null,water:fed?.water??null})
 }
 return rows
}
function specialistReadinessMenu(){
 if(!isCountySandbox())return communityMenu()
 const b=g.free,rows=specialistReadinessRows(b),at=nextBreakfast(),buttons=[['Back to community',communityMenu],['Breakfast forecast',tableForecastMenu],['Optional work reserves',workReserveMenu]]
 const cards=rows.map(r=>'<p><strong>'+safe(r.name)+'</strong> · '+(r.arrives?'Travelling':r.assigned?'Assigned work':'Assigned rest')+'<br>Today: '+safe(r.done||'No recorded work yet')+'<br>Current resource check: '+safe(r.current)+'<br>Next: '+safe(r.next)+(r.meal==null?'':' · '+(r.meal?'Meal':'No meal')+' / '+(r.water?'Bottle':'No bottle'))+'</p>').join('')
 for(const r of rows)buttons.push(['Open '+r.name+' support',r.key==='rhea'?medicalSupport:r.key==='noel'?mechanicSupport:pantrySupport])
 show('rounds','<small>Red Pine · Conditional planning</small><h2>Work readiness</h2><p>Next breakfast · Day '+(1+Math.floor(at/1440))+' '+clockLabel(at%1440)+'.</p>'+(cards||'<p>No specialist residents recruited yet.</p>')+'<p>Current checks use only actual shared resources and saved local conditions. The breakfast projection is a snapshot, not a promise. Medical water after the table is accounted for; the pantry and garage are rechecked after breakfast. Late care cannot redo a work shift.</p>',buttons)
}
function communityMenu(){
 const b=g.free,l=b.len
 const rows=[['Back to diner',diner],[mapText('contacts'),communityNetworkMenu],...(isCountySandbox()?[['Care board',()=>residentCareBoard(communityMenu)],['Work readiness',specialistReadinessMenu]]:[])]
 const atHome=()=>nearby()===0&&shelterQuiet()
 if(l){
  rows.push([l.work?'Let Len rest':'Assign Len to garden',atHome()?()=>{
   if(!atHome()||b.len!==l)return communityMenu()
   l.work=!l.work;l.guard=false;delete l.maintenance;delete l.auto;fieldLog(l.work?'Len agreed to tend the garden.':'You gave Len time off.');save();communityMenu()
  }:null],['Ask Len to leave',atHome()?()=>{
   if(!atHome()||b.len!==l)return communityMenu()
   show('rounds','<small>Red Pine · Community</small><h2>Say goodbye?</h2><p>Len will return to the Coldwater visitor rotation. His original trade and cache remain. No more locker rations will be reserved for him.</p>',[
    ['Let Len stay',communityMenu],['Say goodbye',()=>{
     if(!atHome()||b.len!==l)return communityMenu()
     delete b.len;if(b.hold?.site===8)b.hold=null
     fieldLog('Len left Red Pine for Coldwater.');save();communityMenu()
    }]])
  }:null])
 }
 if(l&&!l.arrives){
  rows.push([l.maintenance&&!l.auto?'End maintenance shift':'Assign Len to maintenance',atHome()?()=>{
   if(!atHome()||b.len!==l||l.arrives)return communityMenu()
   const off=l.maintenance&&!l.auto;delete l.auto;l.work=false;l.guard=false
   if(off)delete l.maintenance;else l.maintenance=true
   fieldLog(off?'Len returned to rest.':'Len agreed to one morning maintenance task after a full breakfast.');save();communityMenu()
  }:null])
  rows.push([l.restRota?'Disable rest rota':'Enable rest rota',atHome()?()=>{
   if(!atHome()||b.len!==l||l.arrives)return communityMenu()
   if(l.restRota){delete l.restRota;delete l.workStreak;delete l.rotaPendingDay;fieldLog('Len returned to working whenever breakfast and his assignment permit.')}
   else{l.restRota=true;l.workStreak=0;delete l.rotaPendingDay;fieldLog('Len agreed to a rest day after every two completed work shifts.')}
   save();communityMenu()
  }:null])
  rows.push(['Discuss assignments',atHome()?dutyConversation:null])
  rows.push([l.auto?'Disable self-directed work':'Enable self-directed work',atHome()?()=>{
   if(!atHome()||b.len!==l||l.arrives)return communityMenu()
   if(l.auto){delete l.auto;fieldLog('Len returned to his manual assignment.')}
   else{l.auto=true;fieldLog('Len can now choose his daily work from the available jobs.')}
   save();communityMenu()
  }:null])
 }
 if(isCountySandbox()){rows.push(['Medical support',medicalSupport],['Mechanic support',mechanicSupport],['Pantry support',pantrySupport],['Rest planning',residentRestPlanning]);for(const key of ['len','dee'])if(b[key]&&!b[key].arrives)rows.push(['Care for '+careResidents[key][0],()=>residentCareMenu(key)])}
 rows.push(['Breakfast forecast',tableForecastMenu],['Spare cot · '+(b.dee?.arrives?'Dee en route':b.dee?'Dee at home':b.deeCot?'Ready':'Not fitted'),deeMenu],[mapText('history'),resourceHistoryMenu],['Resident shift notes',shiftNotesMenu],['Optional work reserves',workReserveMenu])
 const roster='<div class="resident-overview"><p>'+runStatus(b)+'<br>'+rationStatus(b)+'</p><p>'+residentStatus(b)+(l?'<br>Assignment · '+(l.auto?'Self-directed':l.maintenance?'Maintenance':l.guard?'Perimeter watch':l.work?'Garden':'Rest')+(l.restRota?'<br>Rest rota · '+residentWorkStreak(l)+'/2 completed shifts'+(residentWorkStreak(l)>=2?' · Next full breakfast is followed by scheduled rest':''):'')+(l.maintenance&&!l.auto&&!(l.restRota&&residentWorkStreak(l)>=2)?'<br>Next maintenance, if breakfast is complete: '+safe(maintenancePlan(b).label):''):'<br>Help Len at Coldwater, then offer him a spare bed.')+'</p><p>'+deeStatus(b)+'</p>'+(isCountySandbox()?'<p>'+rheaStatus(b)+'</p><p>'+noelStatus(b)+'</p><p>'+inezStatus(b)+'</p>':'')+'<p>Locker · '+inventory(b.store)+'<br>Fresh meals at next 08:00 · '+freshMeals(nextBreakfast())+'</p></div>'
 const guide='<details class="resident-guide"><summary>How community routines work</summary><p>'+('One meal and one bottle at 08:00. A full breakfast lets Len plant cress, water dry soil using one captured irrigation portion (or a spare clean bottle), or seal two ripe portions using spare scrap. One job per day; respects the optional work reserve floors. The optional rest rota schedules one rest day after two completed work shifts; breakfast is still owed and no other job occurs that morning. Incomplete breakfast or an idle day resets the streak. Maintenance is optional: clean a nearly clogged filter, repair a damaged diner entrance, treat stored rain water, carry out a safe grounds task, repair the reinforced fence using spare locker scrap, or clear a sufficiently full refuse station, in that order. It never also grants a watch or garden job. Self-directed work is optional: Len chooses among watch, garden and rest, prioritising a damaged perimeter or ripe food. It spends no extra breakfast; disabling it restores his manual assignment. Four incomplete breakfasts in a row cause him to leave, with a warning after the third.')+'</p></details>'
 if(!isCountySandbox())return show('rounds','<small>Red Pine · Community</small><h2>People at Red Pine</h2>'+roster+guide,rows,'',residentLayout)
 const facts=communityDashFacts(b),summary='<div class="base-summary"><div><small>At home</small><strong>'+facts.home+'</strong></div><div><small>On road</small><strong>'+facts.road+'</strong></div><div><small>Next meals</small><strong>'+facts.need+'</strong></div><div><small>Missing meals / water</small><strong>'+facts.shortFood+'/'+facts.shortWater+'</strong></div></div>'
 const duties='<div class="resident-overview">'+(l?'<p><strong>Len</strong> · '+safe(l.auto?'Self-directed':l.maintenance?'Maintenance':l.guard?'Perimeter watch':l.work?'Garden':'Rest')+(l.maintenance&&!l.auto?'<br>Conditional next task: '+safe(specialistRotaDue(l)?'Scheduled rest after two completed shifts':maintenancePlan(b).label):'')+'</p>':'')+(b.dee?'<p><strong>Dee</strong> · '+(b.dee.maintenance?'Maintenance':'Rest')+'</p>':'')+(b.rhea?'<p><strong>Rhea</strong> · '+(b.rhea.work?'Medical support':'Rest')+'</p>':'')+(b.noel?'<p><strong>Noel</strong> · '+(b.noel.work?'Mechanic support':'Rest')+'<br>Current work check: '+safe(noelPlan(b).label)+'</p>':'')+(b.inez?'<p><strong>Inez</strong> · '+(b.inez.work?'Pantry support':'Rest')+'<br>Current work check: '+safe(inezPlan(b).label)+'</p>':'')+'</div>'
 const records='<p class="tab-note">Actual locker · '+inventory(b.store)+'<br>Next table: '+facts.need+' breakfast'+(facts.need===1?'':'s')+' · '+facts.shortFood+' meal / '+facts.shortWater+' water short at current stock. Future rain and trips can change this.</p>'
 const layout={...residentLayout,groups:residentLayout.groups.map(q=>q.kind==='roster-tab'?{...q,intro:roster}:q.kind==='duties-tab'?{...q,intro:duties+guide}:q.kind==='records-tab'?{...q,intro:records}:q)}
 show('rounds','<small>Red Pine · Community</small><h2>People at Red Pine</h2>'+summary,rows,'',layout)
}
function disperse(x,z){
 let f=g.foes.find(o=>o.hp)
 if(f){
  let p=freeSpot(x,z,g.foes.filter(h=>h!==f&&h.hp).map(h=>h.p))
  f.p=p;f.home=p.slice();f.alert=f.wind=f.charge=f.wait=f.react=f.exposed=f.slip=f.recoil=0
  f.flankSide=f.uncoil=f.follow=f.paceBlend=f.blend=f.motion=0;f.bodyAngle=f.stepAngle=f.angle;f.reach=.28
  f.checking=f.returning=f.visiblePlayer=false;f.sound=f.way=f.seen=f.search=null
 }
 g.grace=6
}

menu();coreBootReady=performance.now()-coreBootStarted;prepareOffline();requestAnimationFrame(frame)
