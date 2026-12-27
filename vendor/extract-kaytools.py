"""Generate compact ABSENT v/f props from two official KayKit CC0 1.0 FREE zips.
python extract-kaytools.py resource-bits-free.zip rpg-tools-bits-free.zip kaytools-v1.js
Pillow needed only for offline atlas sampling.
"""
import sys,json,math,hashlib,zipfile,io
from PIL import Image
packs=[
 {'zip':sys.argv[1],'sha':'7056f1310896a4612a67703fd6d5af389fcccdeb46df0a89e2322aa8e3bcfcf7',
 'root':'KayKit_ResourceBits_1.0_FREE/','texture':'resource_bits_texture.png',
 'pick':{'scrapCog':('Parts_Cog',True),'clothFold':('Textiles_A',False)}},
 {'zip':sys.argv[2],'sha':'a17c2a54df93d525e90d960baf3c68638defb4f424e204ceead6ea1f89e9c7dd',
 'root':'KayKit_RPGToolsBits_1.0_FREE/','texture':'tools_bits_texture.png',
 'pick':{'benchHammer':('hammer',True),'benchWrench':('wrench_B',True)}}
]
out=sys.argv[3] if len(sys.argv)>3 else 'kaytools-v1.js'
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
 x=min(img.width-1,max(0,round(u*(img.width-1))))
 y=min(img.height-1,max(0,round((1-v)*(img.height-1))))
 return img.getpixel((x,y))[:3]
def bake_colour(img,uvs,normal):
 bary=[(1/3,1/3,1/3),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6)]
 texels=[uv_colour(img,*tuple(sum(uvs[j][k]*w[j] for j in range(3)) for k in range(2))) for w in bary]
 rgb=avg(texels);grey=.22*rgb[0]+.65*rgb[1]+.13*rgb[2]
 light=.79+.20*max(0,dot(normal,sun))
 rgb=tuple(clamp((c*.80+grey*.20)*light) for c in rgb)
 return (rgb[0]<<16)|(rgb[1]<<8)|rgb[2]
models={}
for pack in packs:
 if hashlib.sha256(open(pack['zip'],'rb').read()).hexdigest()!=pack['sha']:
  raise ValueError('Different source archive; confirm Free tier and CC0 licence again')
 root=pack['root'];prefix=root+'Assets/obj/'
 with zipfile.ZipFile(pack['zip']) as z:
  license=z.read(root+'License.txt').decode('utf-8-sig')
  if 'Creative Commons Zero, CC0' not in license or 'Kay Lousberg' not in license:
   raise ValueError('unverified licence')
  img=Image.open(io.BytesIO(z.read(prefix+pack['texture']))).convert('RGB')
  for name,(src,lay) in pack['pick'].items():
   lines=z.read(prefix+src+'.obj').decode('utf-8').splitlines()
   # Lay axial tools and cog flat on a bench. Keep cloth in source Y-up.
   # Both coordinate transforms invert handedness (source -> game x,z,h).
   verts=[(x,-y,z) if lay else (x,z,y) for x,y,z in (tuple(map(float,l.split()[1:4])) for l in lines if l.startswith('v '))]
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
    if not l.startswith('f '):continue
    corners=[tuple(int(x) if x else -1 for x in part.split('/')) for part in l.split()[1:]]
    if not all(len(c)>=2 and c[0]>0 and c[1]>0 for c in corners):raise ValueError('Unexpected OBJ index')
    for j in range(1,len(corners)-1):
     cs=[corners[i] for i in (0,j,j+1)];p=[qverts[c[0]-1] for c in cs]
     n=cross(sub(p[2],p[0]),sub(p[1],p[0]))
     if sum(t*t for t in n)<1e-16:continue
     ii=[pos(c[0]-1) for c in cs];key=tuple(sorted(ii))
     if key in seen:continue
     seen.add(key);color=bake_colour(img,[uvs[c[1]-1] for c in cs],norm(n))
     f.append(ii+[color])
   assert 0<len(f)<=500
   models[name]={'v':v,'f':f}
   print(name,src,len(v),'verts',len(f),'triangles','height',max(p[2] for p in v),'colours',len(set(x[-1] for x in f)))
with open(out,'w') as f:
 f.write('// KayKit Resource Bits and RPG Tools Bits 1.0 FREE, CC0; see KAYTOOLS_ASSET_NOTICES.txt. Atlas baked offline.\nconst ABSENTKayTools=Object.freeze('+json.dumps(models,separators=(',',':'))+');\n')
