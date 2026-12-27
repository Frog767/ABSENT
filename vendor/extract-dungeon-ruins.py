"""Offline conversion of CC0 KayKit Dungeon 1.0 and Quaternius Ultimate Modular Ruins.
python extract-dungeon-ruins.py /path/to/source-dir dungeon-ruins-v1.js
Python + Pillow only. Source-dir contains kaykit/ selected OBJ atlas/license
and ruins-pack.glb, as specified in notices. No runtime loaders.
"""
import sys,json,math,hashlib,struct,io
from pathlib import Path
from PIL import Image
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path('.')
out=sys.argv[2] if len(sys.argv)>2 else 'dungeon-ruins-v1.js'
hashes={
 'kaykit/LICENSE.txt':'c5f17abf619731f57f6bbff450f6484214605c13aa96bb75bbcfc70930941ff7',
 'kaykit/dungeon_texture.png':'f9ae182518f908bd09461a56a430b9ca7369812ac10890224cc6f32e7da3e1ee',
 'kaykit/floor_tile_small.obj':'29980e0b375e57ecee2b81db450e5724ac8c7fdfd6f76f3e19178e350a29f1ce',
 'kaykit/floor_tile_small_broken_A.obj':'18fbc22f7e4919a63940262de9bb5018cb65c5541ee107948b3a06203ee672d0',
 'kaykit/wall_half.obj':'995f2c00f41fa1f1707ad2709c842f13aa555f79974f497c17e1846d0129d38b',
 'ruins-pack.glb':'0f942354dd20b00b91d2ce9d1641da481fab553361139877cd23dcdc62cfaa55'
}
for name,sha in hashes.items():
 if hashlib.sha256((root/name).read_bytes()).hexdigest()!=sha:raise ValueError('source changed: '+name)
if 'Creative Commons Zero, CC0' not in (root/'kaykit/LICENSE.txt').read_text():raise ValueError('missing CC0')
def sub(a,b):return tuple(x-y for x,y in zip(a,b))
def add(a,b):return tuple(x+y for x,y in zip(a,b))
def mul(a,k):return tuple(x*k for x in a)
def cross(a,b):return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def norm(v):
 m=math.sqrt(sum(x*x for x in v));return tuple(x/m for x in v) if m else (0,0,0)
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def quant(a):return [round(x,4) or 0 for x in a]
sun=norm((-.43,.38,.81))
def clamp(v):return max(0,min(255,round(v)))
def srgb(v):return 12.92*v if v<=.0031308 else 1.055*v**(1/2.4)-.055
def avg(vals):return tuple(sum(c[i] for c in vals)/len(vals) for i in range(len(vals[0])))
def uv_colour(img,u,v):
 x=min(img.width-1,max(0,round(u*(img.width-1))))
 y=min(img.height-1,max(0,round((1-v)*(img.height-1))))
 return img.getpixel((x,y))[:3]
def shade(rgb,normal):
 # Mute the original stylized palette for basement masonry; no replacement
 # source textures. The small directional grade helps read physical surfaces.
 grey=.25*rgb[0]+.60*rgb[1]+.15*rgb[2]
 light=.72+.26*max(0,dot(norm(normal),sun))
 rgb=tuple(clamp((c*.48+grey*.52)*light) for c in rgb)
 return (rgb[0]<<16)|(rgb[1]<<8)|rgb[2]
def compact(vertices,faces):
 bounds=[(min(p[i] for p in vertices),max(p[i] for p in vertices)) for i in range(3)]
 span=max(hi-lo for lo,hi in bounds);pivot=tuple((lo+hi)/2 if i<2 else lo for i,(lo,hi) in enumerate(bounds))
 q=[quant((v[i]-pivot[i])/span for i in range(3)) for v in vertices]
 v=[];f=[];used={};seen=set()
 def index(i):
  p=q[i];key=tuple(p)
  if key not in used:used[key]=len(v);v.append(p)
  return used[key]
 for i,j,k,c in faces:
  p=[q[t] for t in (i,j,k)]
  if math.hypot(*cross(sub(p[1],p[0]),sub(p[2],p[0])))<1e-8:continue
  ii=[index(i),index(j),index(k)];key=tuple(sorted(ii))
  if key in seen:continue
  seen.add(key);f.append(ii+[c])
 assert 0<len(f)<=400
 return {'v':v,'f':f}
img=Image.open(root/'kaykit/dungeon_texture.png').convert('RGB')
models={}
for name,file in [('basementFloor','floor_tile_small.obj'),('basementCrackedFloor','floor_tile_small_broken_A.obj'),('basementWall','wall_half.obj')]:
 lines=(root/'kaykit'/file).read_text().splitlines()
 # Existing urban basement scale: thin 2m masonry floor modules; preserve
 # geometry while compressing a tall fantasy wall to a believable basement
 # height (2.4m), 2m width and 0.40m depth before normalization.
 wall=name=='basementWall'
 verts=[(x,z*(.4 if wall else 1),y*(.6 if wall else 1)) for x,y,z in (tuple(map(float,l.split()[1:4])) for l in lines if l.startswith('v '))]
 uvs=[tuple(map(float,l.split()[1:3])) for l in lines if l.startswith('vt ')]
 f=[]
 for l in lines:
  if not l.startswith('f '):continue
  cs=[tuple(int(x) if x else -1 for x in part.split('/')) for part in l.split()[1:]]
  if not all(len(c)>=2 and c[0]>0 and c[1]>0 for c in cs):raise ValueError('Unexpected OBJ index')
  for j in range(1,len(cs)-1):
   corners=[cs[i] for i in (0,j,j+1)]
   ii=[c[0]-1 for c in corners];p=[verts[i] for i in ii]
   uv=[uvs[c[1]-1] for c in corners]
   bary=[(1/3,1/3,1/3),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6)]
   rgb=avg([uv_colour(img,*tuple(sum(uv[j][k]*w[j] for j in range(3)) for k in range(2))) for w in bary])
   n=cross(sub(p[2],p[0]),sub(p[1],p[0])) # axis permutation reverses winding
   f.append(ii+[shade(rgb,n)])
 models[name]=compact(verts,f)
# Actual Quaternius creator-uploaded Poly Pizza Modular Ruins GLB contains
# laid-out assets. Extract ONLY named Bricks mesh and its source solid material
# factors. No leaf texture, unrelated props, animation or demo layout shipped.
b=(root/'ruins-pack.glb').read_bytes();assert b[:4]==b'glTF'
jlen,jtype=struct.unpack_from('<II',b,12);assert jtype==0x4E4F534A
j=json.loads(b[20:20+jlen]);blen,btype=struct.unpack_from('<II',b,20+jlen);assert btype==0x004E4942
binary=b[28+jlen:28+jlen+blen]
ni,node=next((i,n)for i,n in enumerate(j['nodes'])if n.get('name')=='Bricks')
parents=[p for p in j['nodes'] if ni in p.get('children',[])]
assert len(parents)==1 and parents[0].get('name')=='RootNode'
parent=parents[0]
assert parent.get('translation',[0,0,0])==[0,0,0] and parent.get('rotation',[0,0,0,1])==[0,0,0,1] and parent.get('scale',[1,1,1])==[1,1,1]
def read_access(i):
 a=j['accessors'][i];bv=j['bufferViews'][a['bufferView']]
 fmt={5123:'H',5125:'I',5126:'f'}[a['componentType']]
 count={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
 size=struct.calcsize('<'+fmt*count);step=bv.get('byteStride',size)
 assert bv['buffer']==0 and 'sparse' not in a
 offset=bv.get('byteOffset',0)+a.get('byteOffset',0)
 return [struct.unpack_from('<'+fmt*count,binary,offset+n*step)for n in range(a['count'])]
def transform(p):
 q=node.get('rotation',[0,0,0,1]);s=node.get('scale',[1,1,1]);t=node.get('translation',[0,0,0])
 p=tuple(v*k for v,k in zip(p,s));r=q[:3]
 p=add(p,mul(cross(r,add(cross(r,p),mul(p,q[3]))),2))
 x,y,z=add(p,t)
 return (x,z,y)
verts=[];f=[]
for prim in j['meshes'][node['mesh']]['primitives']:
 assert prim.get('mode',4)==4
 p=[transform(x) for x in read_access(prim['attributes']['POSITION'])]
 idx=[x[0] for x in read_access(prim['indices'])]
 base=len(verts);verts+=p
 mat=j['materials'][prim['material']]['pbrMetallicRoughness']
 assert 'baseColorTexture' not in mat
 rgb=[srgb(c)*255 for c in mat['baseColorFactor'][:3]]
 for i,a,c in zip(idx[0::3],idx[1::3],idx[2::3]):
  n=cross(sub(p[c],p[i]),sub(p[a],p[i]))
  f.append([base+i,base+a,base+c,shade(rgb,n)])
models['ruinRubble']=compact(verts,f)
for name,m in models.items():
 print(name,len(m['v']),'vertices',len(m['f']),'triangles',len(set(f[3]for f in m['f'])),'colours','bounds',[(min(v[i] for v in m['v']),max(v[i]for v in m['v']))for i in range(3)])
with open(out,'w') as f:
 f.write('// KayKit Dungeon Remastered and Quaternius Ultimate Modular Ruins CC0. See DUNGEON_RUINS_ASSET_NOTICES.txt.\nconst ABSENTDungeonRuins=Object.freeze('+json.dumps(models,separators=(',',':'))+');\n')
