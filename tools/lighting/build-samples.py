import json,hashlib,sys,re
from pathlib import Path
import numpy as np
root=Path(sys.argv[1]);here=Path(__file__).parent;meta=json.loads((here/'source.json').read_text())
def rgbe(file):
 f=file.open('rb')
 assert f.readline().strip()==b'#?RADIANCE'
 while (line:=f.readline().strip()):pass
 size=f.readline().decode().strip();m=re.fullmatch(r'-Y (\d+) \+X (\d+)',size);assert m,size
 h,w=map(int,m.groups());a=np.zeros((h,w,4),np.uint8)
 for y in range(h):
  marker=f.read(4);assert marker==bytes((2,2,w>>8,w&255))
  for c in range(4):
   x=0
   while x<w:
    count=f.read(1)[0];assert count>0
    if count>128:
     n=count-128;v=f.read(1)[0];a[y,x:x+n,c]=v
    else:
     n=count;a[y,x:x+n,c]=np.frombuffer(f.read(n),dtype=np.uint8)
    x+=n;assert x<=w
 exp=np.exp2(a[:,:,3].astype(np.float32)-136)
 rgb=a[:,:,:3].astype(np.float32)*exp[:,:,None]
 rgb[a[:,:,3]==0]=0
 return rgb
out={};report={}
for key,m in meta.items():
 p=root/m['file'];raw=p.read_bytes();assert hashlib.md5(raw).hexdigest()==m['md5'] and len(raw)==m['size']
 rgb=rgbe(p);h,w=rgb.shape[:2]
 # Hemisphere or mid-band luminance trimmed to remove tiny direct lamps/sun.
 band=rgb[int(h*(.12 if key in ['dawn','night','storm'] else .28)):int(h*(.48 if key in ['dawn','night','storm'] else .68)),:,:].reshape(-1,3)
 lum=band@np.array([.2126,.7152,.0722]);lo,hi=np.quantile(lum,[.12,.88]);v=band[(lum>=lo)&(lum<=hi)]
 mid=np.median(v,axis=0);assert np.all(np.isfinite(mid)) and max(mid)>0
 # Adapt exposure and map robust source channel ratios into a restrained
 # display palette; no absolute radiance claim across differently exposed HDRIs.
 relative=(mid/max(mid))**.45
 base=np.clip(relative*.72+.10,.15,.83)
 out[key]=[round(float(x),4) for x in base];report[key]={'sourceMD5':m['md5'],'dimensions':[w,h],'medianLinearRGB':[round(float(x),8) for x in mid],'trimmedPixels':int(len(v)),'displayTint':out[key]}
assert len({tuple(v) for v in out.values()})==5
(here/'report.json').write_text(json.dumps(report,indent=2)+'\n')
(here.parents[1]/'vendor/hdri-samples-v1.js').write_text('// Original CC0 HDRI-derived light samples; see HDRI_LIGHT_NOTICES.txt.\nconst ABSENTLightSamples=Object.freeze('+json.dumps(out,separators=(',',':'))+');\n')
print('Actual five HDRI diffuse colour samples:',out)
