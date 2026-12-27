from PIL import Image
from pathlib import Path
import sys,hashlib,json
world=Image.open(sys.argv[1]).convert('RGBA');assert world.size==(512,512)
src=Image.open(sys.argv[2]).convert('RGBA');assert src.getextrema()[3][0]==0
out=Image.new('RGBA',(1024,512),(128,128,128,0));out.paste(world,(0,0));stats=[]
for i in range(2):
 half=src.crop((i*src.width//2,0,(i+1)*src.width//2,src.height));alpha=half.getchannel('A');box=alpha.point(lambda x:255 if x>45 else 0).getbbox();assert box
 trim=half.crop(box);trim.thumbnail((246,500),Image.Resampling.LANCZOS);x=512+i*256+(256-trim.width)//2;y=508-trim.height;out.paste(trim,(x,y));stats.append({'cell':[512+i*256,0,256,512],'sourceCrop':list(box),'renderedSize':list(trim.size),'alphaRange':trim.getextrema()[3]})
out.save(sys.argv[3],optimize=True)
Path(__file__).with_name('foliage-report.json').write_text(json.dumps({'originalGeneratedImageSHA256':hashlib.sha256(Path(sys.argv[2]).read_bytes()).hexdigest(),'size':list(out.size),'sprites':stats,'atlasSHA256':hashlib.sha256(Path(sys.argv[3]).read_bytes()).hexdigest()},indent=2)+'\n')
