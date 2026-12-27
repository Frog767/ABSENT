#!/usr/bin/env python3
from PIL import Image,ImageOps
from pathlib import Path
import json,hashlib,sys,statistics
root=Path(sys.argv[1]);out=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).resolve().parents[2]/'vendor/poly-surfaces-v1.png'
meta=json.loads(Path(__file__).with_name('source.json').read_text())
layout=json.loads(Path(__file__).with_name('layout.json').read_text());assert layout['columns']==4 and layout['fill']==1
atlas=Image.new('L',(256,256),128);report=[]
for i,m in enumerate(meta):
 raw=(root/m['file']).read_bytes()
 assert hashlib.md5(raw).hexdigest()==m['md5'] and len(raw)==m['size'],m['name']
 # Keep the actual spatial signal, but preserve the game's material tint and
 # readable silhouettes: resample source to 44px and normalize its DC level.
 g=ImageOps.grayscale(Image.open(root/m['file'])).resize((44,44),Image.Resampling.LANCZOS)
 values=list(g.getdata());median=statistics.median(values);spread=max(24,statistics.quantiles(values,n=10)[8]-statistics.quantiles(values,n=10)[0])
 normalized=Image.new('L',(44,44));normalized.putdata([round(max(44,min(212,128+(x-median)*100/spread))) for x in values])
 # 2px wrapped border prevents linear-filter contamination from other tiles.
 tile=Image.new('L',(48,48))
 for y in range(48):
  for x in range(48):
   tile.putpixel((x,y),normalized.getpixel(((x-2)%44,(y-2)%44)))
 cell=layout['cells'][i];assert cell['id']==i and cell['w']==48 and cell['h']==48
 left,top=cell['x'],cell['y'];atlas.paste(tile,(left,top))
 report.append({'tag':m['tag'],'name':m['name'],'cell':[left,top],'sourceMD5':m['md5'],'pixelHash':hashlib.sha256(normalized.tobytes()).hexdigest(),'median':median,'contrast':spread})
assert len({r['pixelHash'] for r in report})==20
out.parent.mkdir(parents=True,exist_ok=True);atlas.save(out,optimize=True)
Path(__file__).with_name('report.json').write_text(json.dumps({'atlasSHA256':hashlib.sha256(out.read_bytes()).hexdigest(),'size':[256,256],'tile':48,'interior':44,'textures':report},indent=2)+'\n')
print('Generated',len(report),'distinct source-derived 44px periodic tiles:',out.stat().st_size,'bytes.')
