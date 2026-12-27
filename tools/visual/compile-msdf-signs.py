"""Convert an actual MSDF Atlas Generator output to compact native sign glyph rectangles.

Usage: python compile-msdf-signs.py sign-atlas.png sign-atlas.json output-dir
MSDF samples are linear; median(R,G,B)>=0.5 is inside glyph. Output signed layout
metrics and merged sample rectangles; native WebGL signs draw them as quads
without an additional runtime texture or shader. The original atlas/metadata
remain reusable for a future median-MSDF fragment shader.
"""
from pathlib import Path
from PIL import Image,ImageDraw
import json, hashlib, sys, math
png,meta,out=map(Path,sys.argv[1:]);out.mkdir(parents=True,exist_ok=True)
data=json.loads(meta.read_text());atlas=data['atlas'];img=Image.open(png).convert('RGB')
assert atlas['type']=='msdf' and atlas['yOrigin']=='top' and atlas['distanceRange']==4
assert img.size==(atlas['width'],atlas['height'])==(128,128) and atlas['size']==24
S=atlas['size'];glyphs={}
def rounded(n): return round(n,6)
for g in data['glyphs']:
    c=chr(g['unicode']);result={'a':rounded(g['advance'])}
    if 'atlasBounds' not in g:
        assert c==' ';glyphs[c]=result;continue
    ab,pb=g['atlasBounds'],g['planeBounds']
    x0,x1,y0,y1=map(math.floor,[ab['left'],ab['right'],ab['top'],ab['bottom']])
    # Atlas bounds give texel-center corners. Add a half-texel plane edge.
    result['x']=rounded(pb['left']-.5/S);result['y']=rounded(pb['top']-.5/S)
    rows=[]
    for y in range(y0,y1+1):
        spans=[];start=None
        for x in range(x0,x1+2):
            inside=x<=x1 and sorted(img.getpixel((x,y)))[1]>=128
            if inside and start is None:start=x-x0
            if not inside and start is not None:spans.append((start,x-x0));start=None
        rows.append(spans)
    active={};rects=[]
    for y,spans in enumerate(rows+[[]]):
        for span,start_y in list(active.items()):
            if span not in spans:
                del active[span];rects.append([span[0],start_y,span[1],y])
        for span in spans:
            if span not in active:active[span]=y
    assert rects, c+' has no inside samples'
    result['r']=rects;glyphs[c]=result
assert len(glyphs)==38 and all(c in glyphs for c in ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-')
art={'size':S,'glyphs':glyphs}
js='// Barlow Condensed SemiBold (OFL-1.1); glyph rectangles derived from actual MSDF Atlas Generator output. See MSDF_SIGN_NOTICES.txt.\nconst ABSENTSignArt=Object.freeze('+json.dumps(art,separators=(',',':'))+');\n'
(out/'msdf-sign-glyphs-v1.js').write_text(js)
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
report={'atlasType':atlas['type'],'glyphs':len(glyphs),'atlasSize':img.size,'glyphSizePx':S,'range':atlas['distanceRange'],'atlasSHA256':sha(png),'metadataSHA256':sha(meta),'glyphRectangles':sum(len(g.get('r',[])) for g in glyphs.values()),'nativeJSBytes':len(js.encode()),'nativeJSSHA256':sha(out/'msdf-sign-glyphs-v1.js')}
(out/'MSDF_SIGN_REPORT.json').write_text(json.dumps(report,indent=2)+'\n')
# Independent native rendering preview with 4× enlargement, no browser dependency.
labels=['FOUR CORNERS','ASH FREIGHT','MERCY FIELD','NINE PINES','COLDWATER','0123456789-']
unit=96
preview=Image.new('RGB',(740,600),(49,55,50));draw=ImageDraw.Draw(preview)
for i,line in enumerate(labels):
    advance=sum(glyphs[c]['a'] for c in line)
    pen=(preview.width-advance*unit)/2;baseline=74+i*94
    for c in line:
        g=glyphs[c]
        for x0,y0,x1,y1 in g.get('r',[]):
            x=pen+g['x']*unit;y=baseline+g['y']*unit
            draw.rectangle([round(x+x0*unit/S),round(y+y0*unit/S),round(x+x1*unit/S)-1,round(y+y1*unit/S)-1],fill=(228,212,174))
        pen+=g['a']*unit
preview.save(out/'native-sign-preview.png')
print(json.dumps(report,indent=2))
