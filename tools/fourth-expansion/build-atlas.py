from PIL import Image,ImageOps
from pathlib import Path
import json,hashlib,sys,statistics
root=Path(sys.argv[1]);out=Path(sys.argv[2])
meta=json.loads(Path(__file__).with_name('texture-sources.json').read_text())
atlas=Image.new('L',(256,256),128);report=[]
assert len(meta)==10
for i,m in enumerate(meta):
 file=root/(m['slug']+'.jpg');raw=file.read_bytes()
 assert hashlib.md5(raw).hexdigest()==m['file']['md5'] and len(raw)==m['file']['size'],m['slug']
 g=ImageOps.grayscale(Image.open(file)).resize((44,44),Image.Resampling.LANCZOS)
 values=list(g.getdata());median=statistics.median(values);spread=max(24,statistics.quantiles(values,n=10)[8]-statistics.quantiles(values,n=10)[0])
 normalized=Image.new('L',(44,44));normalized.putdata([round(max(44,min(212,128+(x-median)*100/spread))) for x in values])
 tile=Image.new('L',(48,48))
 for y in range(48):
  for x in range(48):tile.putpixel((x,y),normalized.getpixel(((x-2)%44,(y-2)%44)))
 left,top=i%4*48,i//4*48;atlas.paste(tile,(left,top))
 report.append({'tag':26+i,'name':m['slug'],'cell':[left,top],'sourceMD5':m['file']['md5'],'pixelHash':hashlib.sha256(normalized.tobytes()).hexdigest(),'median':median,'contrast':spread})
assert len({r['pixelHash'] for r in report})==10
atlas.save(out,optimize=True)
Path(__file__).with_name('texture-report.json').write_text(json.dumps({'atlasSHA256':hashlib.sha256(out.read_bytes()).hexdigest(),'size':[256,256],'tile':48,'interior':44,'textures':report},indent=2)+'\n')
print('Ten distinct MD5-verified source-derived periodic material tiles:',out.stat().st_size,'bytes')
