#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
# Standalone asset-export helper accompanying materialize_normal_port.py.
# This is game-specific light baking, distinct from the adapted Materialize
# shader passes. It consumes only bitmap data and emits bitmap data in JS.
# No generator source or GPL algorithm is included in the output.
import argparse
import hashlib
import re
from pathlib import Path
import numpy as np
from PIL import Image

BASE_HASH="f98980420217ca304ad7eba77e2d933689a514e98e6774bb4c673bb1b38a1073"
NORMAL_HASH="fddea6576eee50688a89854d170fa7af11fac14ab8d81585cbf2a20399d23702"

def sha(b):return hashlib.sha256(b).hexdigest()

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--atlas', type=Path, required=True)
    p.add_argument('--normal', type=Path, required=True)
    p.add_argument('--output', type=Path, default=Path('surface-atlas-v2.js'))
    args=p.parse_args()
    raw=args.atlas.read_bytes()
    if sha(raw)!=BASE_HASH:raise ValueError('Unexpected original atlas; inspect before modifying')
    normal_raw=args.normal.read_bytes()
    if sha(normal_raw)!=NORMAL_HASH:raise ValueError('Unexpected Materialize normal data')
    s=raw.decode()
    match=re.search(r'size:64,rgbaHex:"([0-9a-f]+)"',s)
    if not match:raise ValueError('Expected original atlas structure')
    a=np.frombuffer(bytes.fromhex(match.group(1)),dtype=np.uint8).reshape(64,64,4).copy()
    original=a.copy()
    n=np.asarray(Image.open(args.normal),dtype=np.float32)/255*2-1
    n/=np.linalg.norm(n,axis=-1,keepdims=True)
    assert n.shape==(64,64,3)
    # Directional relief baked in texture space, centered to preserve
    # authored tone; strength amplifies the subtle narrow-range source.
    # All other channels remain byte-exact; no extra runtime samples.
    light=np.array([.53,.48,.70],dtype=np.float32)
    light/=np.linalg.norm(light)
    lambert=np.maximum(np.sum(n*light,axis=-1),0.)
    shade=np.clip(1.+3.4*(lambert-np.mean(lambert)),.77,1.23)
    brick=np.clip(np.rint(a[...,2].astype(np.float32)*shade),0,255).astype(np.uint8)
    a[...,2]=brick
    for k in (0,1,3):assert np.array_equal(a[...,k],original[...,k])
    changed=np.sum(brick!=original[...,2])
    mae=np.mean(np.abs(brick.astype(float)-original[...,2]))
    assert changed>2000 and 1<mae<25
    assert abs(float(np.mean(brick))-float(np.mean(original[...,2])))<4
    result=(
        '// Four CC0 surface maps: R/G/B/A = asphalt/concrete/brick/wood.\n'
        '// Brick includes a baked relief derived offline from the GPL-3 Materialize normal pipeline.\n'
        '// Bitmap data only; see SURFACE_ASSET_NOTICES.txt and standalone authoring source.\n'
        f'const ABSENTMaterials=Object.freeze({{size:64,rgbaHex:"{a.tobytes().hex()}"}});\n'
    ).encode()
    args.output.write_bytes(result)
    print(f'Brick changed pixels {changed}/4096, mean absolute luminance change {mae:.3f}, '
          f'old/new mean {np.mean(original[...,2]):.3f}/{np.mean(brick):.3f}')
    print('Asphalt/concrete/wood channels byte-identical; GPU bytes',a.nbytes)
    print('Atlas raw SHA-256',sha(a.tobytes()),'JS SHA-256',sha(result))

if __name__=='__main__':main()
