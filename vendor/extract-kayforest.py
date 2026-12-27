"""Bake selected CC0 KayKit Forest Nature 1.0 FREE OBJ assets into ABSENT's flat
indexed mesh format. Build: python extract-kayforest.py forest-free.zip kayforest-v1.js
Requires Pillow for atlas colour sampling only; no runtime dependencies.
"""
import sys,json,math,hashlib,zipfile,io
from PIL import Image
archive=sys.argv[1]
out=sys.argv[2] if len(sys.argv)>2 else 'kayforest-v1.js'
expected='2ee83e63bb7695f2d884ec27ddf6fce020789a452e7d5c5b0bbdfc4f6ea1fc8c'
if hashlib.sha256(open(archive,'rb').read()).hexdigest()!=expected:
 raise ValueError('Different source archive; verify free tier/licence again')
root='KayKit_Forest_Nature_Pack_1.0_FREE/'
prefix=root+'Assets/obj/'
names={
 'bushRound':'Bush_2_A_Color1','bushPatch':'Bush_1_B_Color1',
 'bushThicket':'Bush_4_D_Color1','grassTuft':'Grass_1_A_Singlesided_Color1',
 'grassCluster':'Grass_2_B_Singlesided_Color1','stoneAngular':'Rock_1_A_Color1',
 'stoneRound':'Rock_3_B_Color1'
}
def sub(a,b):return tuple(x-y for x,y in zip(a,b))
def cross(a,b):return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def norm(v):
 m=math.sqrt(sum(x*x for x in v));return tuple(x/m for x in v) if m else (0,0,0)
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def quant(a):return [round(x,4) or 0 for x in a]
def avg(vals):return tuple(sum(c[i] for c in vals)/len(vals) for i in range(len(vals[0])))
sun=norm((-.43,.38,.81))
def clamp(v):return max(0,min(255,round(v)))
def uv_colour(img,u,v):
 # Blender OBJ UV origin bottom-left; PNG origin top-left.
 x=min(img.width-1,max(0,round(u*(img.width-1))))
 y=min(img.height-1,max(0,round((1-v)*(img.height-1))))
 return img.getpixel((x,y))[:3]
def bake_colour(img,uvs,normal,name):
 # Sample interior UV points to preserve gradient atlas and mute saturation.
 bary=[(1/3,1/3,1/3),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6)]
 texels=[uv_colour(img,*tuple(sum(uvs[j][k]*w[j] for j in range(3)) for k in range(2))) for w in bary]
 rgb=avg(texels);grey=.22*rgb[0]+.65*rgb[1]+.13*rgb[2]
 lambert=dot(normal,sun)
 if name.startswith('grass'):lambert=abs(lambert)
 light=.77+.22*max(0,lambert)
 rgb=tuple(clamp((c*.68+grey*.32)*light) for c in rgb)
 return (rgb[0]<<16)|(rgb[1]<<8)|rgb[2]
with zipfile.ZipFile(archive) as z:
 license=z.read(root+'License.txt').decode('utf-8-sig')
 if 'Creative Commons Zero, CC0' not in license or 'Kay Lousberg' not in license:
  raise ValueError('unverified licence')
 img=Image.open(io.BytesIO(z.read(prefix+'forest_texture.png'))).convert('RGB')
 models={}
 for name,src in names.items():
  lines=z.read(prefix+src+'.obj').decode('utf-8').splitlines()
  # Convert source Y-up to ABSENT [x,z,height].
  verts=[(x,z,y) for x,y,z in (tuple(map(float,l.split()[1:4])) for l in lines if l.startswith('v '))]
  uvs=[tuple(map(float,l.split()[1:3])) for l in lines if l.startswith('vt ')]
  bounds=[(min(p[i] for p in verts),max(p[i] for p in verts)) for i in range(3)]
  span=max(hi-lo for lo,hi in bounds)
  pivot=tuple((lo+hi)/2 if i<2 else lo for i,(lo,hi) in enumerate(bounds))
  qverts=[quant((v[i]-pivot[i])/span for i in range(3)) for v in verts]
  f=[];v=[];used={};seen=set()
  def pos(idx):
   p=qverts[idx];k=tuple(p)
   if k not in used:used[k]=len(v);v.append(p)
   return used[k]
  for l in lines:
   if not l.startswith('f '): continue
   corners=[tuple(int(x) if x else -1 for x in part.split('/')) for part in l.split()[1:]]
   if not all(len(c)>=2 and c[0]>0 and c[1]>0 for c in corners):raise ValueError('Unexpected OBJ index')
   for j in range(1,len(corners)-1):
    cs=[corners[i] for i in (0,j,j+1)]
    p=[qverts[c[0]-1] for c in cs]
    n=cross(sub(p[2],p[0]),sub(p[1],p[0])) # axis permutation changes winding
    if sum(t*t for t in n)<1e-16:continue
    indices=[pos(c[0]-1) for c in cs];key=tuple(sorted(indices))
    if key in seen:continue
    seen.add(key)
    color=bake_colour(img,[uvs[c[1]-1] for c in cs],norm(n),name)
    f.append(indices+[color])
  assert 0<len(f)<=300
  models[name]={'v':v,'f':f}
  print(name,src,len(v),'verts',len(f),'triangles','span',round(span,4),'height',max(p[2] for p in v),'colours',len(set(x[-1] for x in f)))
with open(out,'w') as f:
 f.write('// KayKit Forest Nature Pack 1.0 FREE, CC0; see KAYFOREST_ASSET_NOTICES.txt. Original atlas baked offline.\nconst ABSENTForest=Object.freeze('+json.dumps(models,separators=(',',':'))+');\n')
