from pathlib import Path
import json,hashlib,sys
import numpy as np
from PIL import Image
here=Path(__file__).parent;meta=json.loads((here/'wire-alpha-source.json').read_text());raw=Path(sys.argv[1]);data=raw.read_bytes()
assert hashlib.md5(data).hexdigest()==meta['md5'] and len(data)==meta['size']
src=Image.open(raw);assert src.size==(1024,1024)
im=Image.fromarray(np.round(np.asarray(src,dtype=np.float32)/257).astype(np.uint8)).resize((128,128),Image.Resampling.LANCZOS)
out=here.parents[1]/'vendor/fence-wire-mask.png';im.save(out,optimize=True)
print('Verified source wire opacity and produced local mask',hashlib.sha256(out.read_bytes()).hexdigest())
