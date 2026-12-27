from PIL import Image,ImageDraw
import json,math,sys
from pathlib import Path
models=json.loads(Path(sys.argv[1]).read_text());out=Path(sys.argv[2]);out.mkdir(exist_ok=True)
for name in ['russian_food_cans_01','metal_jerrycan_green','can_rusted','plastic_crate_02']:
 m=models[name];angle=.65;c=math.cos(angle);s=math.sin(angle)
 pts=[(x*c-y*s,(x*s+y*c)*.43-z*.90,x*s+y*c+z*.45) for x,y,z in m['v']]
 lo=[min(p[i] for p in pts) for i in range(2)];hi=[max(p[i] for p in pts) for i in range(2)];scale=220/max(hi[0]-lo[0],hi[1]-lo[1])
 q=[(128+(x-(lo[0]+hi[0])/2)*scale,128+(y-(lo[1]+hi[1])/2)*scale,z) for x,y,z in pts]
 im=Image.new('RGBA',(256,256),(0,0,0,0));d=ImageDraw.Draw(im)
 for a,b,c,k in sorted(m['f'],key=lambda f:sum(q[i][2] for i in f[:3])):
  rgb=((k>>16)&255,(k>>8)&255,k&255);r,g,bv=[round(min(255,v*1.02+9)) for v in rgb];d.polygon([q[i][:2] for i in (a,b,c)],fill=(r,g,bv,255))
 im.resize((128,128),Image.Resampling.LANCZOS).save(out/(name+'.png'),optimize=True)
print('Four original item thumbnails rendered from actual credited source geometry.')
