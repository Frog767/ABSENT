"""Downsample four Kenney Particle Pack alpha masks into a single POT atlas.
Usage: python prepare.py
Produces white-on-transparent RGBA PNG, raw alpha data JS for WebGL 1 ALPHA upload.
"""
import hashlib,base64,json
from pathlib import Path
from PIL import Image
import numpy as np
N=128; TILE=64; PAD=2
folder=Path('source/addons/kenney_particle_pack')
sources=[('smoke','smoke_04.png'),('dust','dirt_01.png'),('rain','trace_01.png'),('glow','circle_05.png')]
atlas=Image.new('L',(N,N),0)
meta={}
for i,(name,fn) in enumerate(sources):
 src=folder/fn
 im=Image.open(src).convert('RGBA')
 # alpha-only shape allows original shader's tint and light palette.
 alpha=im.getchannel('A').resize((TILE-2*PAD,TILE-2*PAD),Image.Resampling.LANCZOS)
 # Round-edge pixels are kept transparent to avoid bleed across texture tiles.
 x=i%2*TILE;y=i//2*TILE
 atlas.paste(alpha,(x+PAD,y+PAD))
 meta[name]={'x':x,'y':y,'tile':TILE,'uv':[(x+.5)/N,(y+.5)/N,(x+TILE-.5)/N,(y+TILE-.5)/N],'source':fn,'sha256':hashlib.sha256(src.read_bytes()).hexdigest()}
 mask=np.asarray(alpha)
 print(name,fn,'peak',mask.max(),'nonzero',np.count_nonzero(mask),'source_sha256',meta[name]['sha256'])
 assert not mask.max()==0
rgba=Image.new('RGBA',(N,N),(255,255,255,0));rgba.putalpha(atlas)
rgba.save('particle-atlas.png',optimize=True)
payload={'width':N,'height':N,'tileSize':TILE,'alphaB64':base64.b64encode(atlas.tobytes()).decode(),'tiles':{n:t['uv'] for n,t in meta.items()}}
Path('particle-atlas-v1.js').write_text('// Kenney Particle Pack 1.1, CC0. Source and conversion in PARTICLE_ASSET_NOTICES.txt.\nconst ABSENTParticles=Object.freeze('+json.dumps(payload,separators=(',',':'))+');\n')
Path('tiles.json').write_text(json.dumps(meta,indent=2)+'\n')
aa=np.asarray(atlas)
assert aa.shape==(N,N) and len(payload['alphaB64'])==21848
assert not aa[:,[0,1,62,63,64,65,126,127]].any() and not aa[[0,1,62,63,64,65,126,127],:].any()
assert np.array_equal(np.asarray(Image.open('particle-atlas.png'))[:,:,3],aa)
for fn in ('particle-atlas.png','particle-atlas-v1.js'):
 path=Path(fn);print(fn,path.stat().st_size,'bytes',hashlib.sha256(path.read_bytes()).hexdigest())
