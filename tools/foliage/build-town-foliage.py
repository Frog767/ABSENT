"""Original deterministic deciduous cutouts. No external art or packages other than Pillow.
The earlier 20 source texture cells and pine image pixels stay byte-for-byte
unchanged outside the previously unused bottom-left atlas strip.
"""
from PIL import Image,ImageDraw
from pathlib import Path
import math, random, hashlib, json, sys
src,dst=map(Path,sys.argv[1:3])
atlas=Image.open(src).convert('RGBA')
assert atlas.size==(1024,512)
original=atlas.copy()
def oak(seed,autumn):
    r=random.Random(seed)
    w=h=640
    im=Image.new('RGBA',(w,h),(0,0,0,0));d=ImageDraw.Draw(im)
    groups=[];twigs=[]
    # Original tapering branch silhouettes with varied front/back depth.
    def branch(x,y,angle,length,width,depth,z):
        n=5;pts=[(x,y)]
        for _ in range(n):
            angle+=r.uniform(-.105,.105)
            x+=math.cos(angle)*length/n;y+=math.sin(angle)*length/n
            pts.append((x,y))
        twigs.append((z,pts,width,depth))
        if depth==0:
            groups.append((z,x,y,r.uniform(27,52),r.uniform(21,38)))
            return
        # A short continuation plus forks each diverging upward.
        for sign in (-1,1):
            a=angle+sign*r.uniform(.34,.84)
            if math.sin(a)>-.12:a=math.atan2(-.35,math.cos(a)) 
            branch(x,y,a,length*r.uniform(.54,.76),width*.53,depth-1,z+r.uniform(-.32,.32))
        if depth>=2:
            branch(x,y,angle+r.uniform(-.19,.19),length*.72,width*.58,depth-1,z+r.uniform(-.22,.22))
    trunk=[(320,604),(316,535),(325,460),(318,390),(325,329)]
    twigs.append((-.3,trunk,38,4))
    for i,(x,y,a,l) in enumerate([(321,460,-2.45,133),(324,428,-.66,145),(322,396,-2.10,154),(320,390,-.90,143),(324,329,-1.51,133),(320,415,-1.28,130)]):
        branch(x,y,a,l,22 if i<3 else 18,3,r.uniform(-.7,.7))
    # Extra crown clumps hug existing tips rather than fill a circular shape.
    loX=min(x-rw-20 for _,x,y,rw,rh in groups);hiX=max(x+rw+20 for _,x,y,rw,rh in groups)
    loY=min(y-rh-20 for _,x,y,rw,rh in groups);hiY=625
    scale=min(594/(hiX-loX),594/(hiY-loY))
    dx=(640-(hiX-loX)*scale)/2-loX*scale;dy=618-hiY*scale
    pts=[(z,x*scale+dx,y*scale+dy,rw*scale,rh*scale) for z,x,y,rw,rh in groups]
    twigs=[(z,[(x*scale+dx,y*scale+dy) for x,y in p],width*scale,depth) for z,p,width,depth in twigs]
    palettes=[[(51,68,39),(66,83,43),(82,98,49),(104,113,59),(120,130,73)],[(78,64,33),(104,76,36),(125,91,42),(149,111,47),(169,128,57)]]
    pal=palettes[autumn]
    def drawbranch(pts,width,depth):
        for k,(a,b) in enumerate(zip(pts,pts[1:])):
            thick=max(1,round(width*(1-.42*k/max(1,len(pts)-1))))
            c=(66+depth*3,52+depth*3,37+depth*2,255)
            d.line([a,b],fill=c,width=thick)
            d.line([(a[0]-thick*.22,a[1]),(b[0]-thick*.22,b[1])],fill=(101,79,53,255),width=max(1,thick//5))
    def leaves(x,y,rw,rh,z):
        # Dozens of small, irregular bunches and leaf-shaped polygons with
        # transparent gaps; never a hard opaque polygon canopy.
        for _ in range(18):
            t=r.random()*math.tau;rad=math.sqrt(r.random())
            cx=x+math.cos(t)*rw*rad;cy=y+math.sin(t)*rh*rad
            rr=r.uniform(5,15)
            for j in range(r.randint(11,22)):
                a=r.random()*math.tau;ds=rr*math.sqrt(r.random())
                lx=cx+math.cos(a)*ds;ly=cy+math.sin(a)*ds
                if not (8<lx<632 and 8<ly<632):continue
                k=max(0,min(4,int(r.random()*4+.6-(ly-y)/rh*.9+z*.65)))
                col=pal[k];c=tuple(max(0,min(255,v+r.randint(-9,9))) for v in col)+(r.randint(230,255),)
                length=r.uniform(2.3,5.8);width=r.uniform(1.0,2.8);ang=r.random()*math.tau
                dx=math.cos(ang)*length;dy=math.sin(ang)*length
                ex=-math.sin(ang)*width;ey=math.cos(ang)*width
                d.polygon([(lx-dx,ly-dy),(lx-ex,ly-ey),(lx+dx,ly+dy),(lx+ex,ly+ey)],fill=c)
    # Layer back foliage, wood, then front foliage with visible branches.
    for z,x,y,rw,rh in sorted(pts):
        if z<0:leaves(x,y,rw,rh,z)
    for z,p,wide,depth in sorted(twigs,key=lambda a:a[0]):drawbranch(p,wide,depth)
    for z,x,y,rw,rh in sorted(pts):
        if z>=0:leaves(x,y,rw,rh,z)
    bbox=im.getchannel('A').getbbox();im=im.crop(bbox)
    # Place in the unused 256x128 tile. The game accounts for this tile's
    # wide dimension, leaving the crown shape and trunk aspect unchanged.
    im.thumbnail((244,122),Image.Resampling.LANCZOS)
    tile=Image.new('RGBA',(256,128),(128,128,128,0))
    tile.paste(im,((256-im.width)//2,124-im.height))
    return tile,im.size
stats=[]
for i,(seed,autumn) in enumerate(((24101,0),(88143,1))):
    tile,size=oak(seed,autumn);atlas.paste(tile,(i*256,384))
    stats.append({'cell':[i*256,384,256,128],'seed':seed,'size':list(size),'sha256':hashlib.sha256(tile.tobytes()).hexdigest(),'alphaRange':list(tile.getchannel('A').getextrema())})
assert atlas.crop((0,0,1024,384)).tobytes()==original.crop((0,0,1024,384)).tobytes()
assert atlas.crop((512,384,1024,512)).tobytes()==original.crop((512,384,1024,512)).tobytes()
atlas.save(dst,optimize=True)
report={'originalCreator':'ABSENT native procedural foliage','oldAtlasSHA256':hashlib.sha256(src.read_bytes()).hexdigest(),'newAtlasSHA256':hashlib.sha256(dst.read_bytes()).hexdigest(),'oldMaterialAndPinePixelsUnchanged':True,'sprites':stats}
Path(__file__).with_name('town-foliage-report.json').write_text(json.dumps(report,indent=2)+'\n')
print(report)
