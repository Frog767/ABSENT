from pathlib import Path
from PIL import Image,ImageOps,ImageEnhance
import json,hashlib,statistics,sys
root=Path(sys.argv[1]);out=Path(sys.argv[2]);here=Path(__file__).parent
meta=json.loads((here/'world-texture-sources.json').read_text())
assert len(meta)==20
atlas=Image.new('RGB',(512,512),(128,128,128));report=[]
for i,m in enumerate(meta):
 p=root/(m['slug']+'.jpg');raw=p.read_bytes()
 assert hashlib.md5(raw).hexdigest()==m['file']['md5'] and len(raw)==m['file']['size']
 im=ImageOps.fit(Image.open(p).convert('RGB'),(92,92),method=Image.Resampling.LANCZOS)
 pix=list(im.getdata());lums=[.2126*r+.7152*g+.0722*b for r,g,b in pix];median=statistics.median(lums);qs=statistics.quantiles(lums,n=10);spread=max(30,qs[8]-qs[0]);values=[]
 for (r,g,b),lum in zip(pix,lums):
  normalized=128+(lum-median)*132/spread
  values.append(tuple(round(max(32,min(224,normalized+(c-lum)*.48))) for c in (r,g,b)))
 tile=Image.new('RGB',(96,96));tile.putdata([values[((y-2)%92)*92+((x-2)%92)] for y in range(96) for x in range(96)])
 x,y=i%5*96,i//5*96;atlas.paste(tile,(x,y));report.append({'tag':36+i,'name':m['slug'],'cell':[x,y],'sourceMD5':m['file']['md5'],'pixelHash':hashlib.sha256(bytes(v for p in values for v in p)).hexdigest()})
assert len({r['pixelHash'] for r in report})==20
atlas.save(out,optimize=True);(here/'world-texture-report.json').write_text(json.dumps({'size':[512,512],'tile':96,'interior':92,'sha256':hashlib.sha256(out.read_bytes()).hexdigest(),'textures':report},indent=2)+'\n')
print('20 distinct verified original source materials, 512px RGB atlas',out.stat().st_size,'bytes')
