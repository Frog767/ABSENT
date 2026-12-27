"""Offline ABSENT terrain converter using official Basis Universal v1.13.

Usage: python prepare-ground-basis.py /path/to/forest_floor_diff_1k.jpg /path/to/basisu /path/to/output
Requires Pillow 13.0.0 and the free Linux x64 basisu from the pinned release.
The browser gets raw GPU ETC1 blocks, no Basis WASM or dependency.
"""
from pathlib import Path
import base64, hashlib, json, math, struct, subprocess, sys, tempfile
from PIL import Image, __version__ as pillow_version

assert len(sys.argv)==4, __doc__
src, tool, out = map(lambda p:Path(p).resolve(), sys.argv[1:])
out.mkdir(parents=True, exist_ok=True)
sha=lambda data:hashlib.sha256(data).hexdigest()
assert sha(src.read_bytes())=='f12e5adea1741f9eb7a528bfc621f8267885b9530b74c3a8afdb823899bdbf0b', 'unexpected Poly Haven source'
assert sha(tool.read_bytes())=='38bb270382d4925317d7fc9b2445a93282e076ac7914ed499e75d6614add80e4', 'unexpected Linux Basis binary'
assert pillow_version=='13.0.0', 'use pinned Pillow 13.0.0'
with tempfile.TemporaryDirectory() as tmp:
    work=Path(tmp)
    def run(*args):
        subprocess.run([str(tool),*args],cwd=work,check=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
    original=Image.open(src).convert('L').resize((128,128),Image.Resampling.LANCZOS).convert('RGB')
    original.save(work/'forest-128.png')
    run('forest-128.png','-linear','-q','255','-comp_level','3','-no_multithreading','-output_file','forest-128.basis')
    run('-validate','-file','forest-128.basis')
    run('-unpack','-etc1_only','-file','forest-128.basis')
    basis=(work/'forest-128.basis').read_bytes()
    ktx=(work/'forest-128_transcoded_ETC1_RGB_0000.ktx').read_bytes()
    assert ktx[:12]==b'\xabKTX 11\xbb\r\n\x1a\n'
    header=struct.unpack('<13I',ktx[12:64])
    assert header==(
        0x04030201,0,0,0,0x8d64,0x1907,128,128,0,0,1,1,0
    ),f'unexpected KTX layout {header}'
    size=struct.unpack('<I',ktx[64:68])[0]
    assert size==8192 and len(ktx)==68+size
    blocks=ktx[68:]
    decoded=Image.open(work/'forest-128_unpacked_rgb_ETC1_RGB_0000.png').convert('RGB')
    assert decoded.size==original.size
    diffs=[a[0]-b[0] for a,b in zip(original.get_flattened_data(),decoded.get_flattened_data())]
    mae=sum(abs(d) for d in diffs)/len(diffs)
    rmse=math.sqrt(sum(d*d for d in diffs)/len(diffs))
    psnr=20*math.log10(255/rmse)
    assert mae<5 and psnr>30, 'compressed texture quality regression'
    data={'width':128,'height':128,'etc1':base64.b64encode(blocks).decode('ascii')}
    js='// Poly Haven Forest Floor CC0; offline Basis Universal ETC1 payload. See BASIS_GROUND_REPORT.json.\nconst ABSENTGroundCompressed=Object.freeze('+json.dumps(data,separators=(',',':'))+');\n'
    (out/'ground-compressed-v1.js').write_text(js)
    stats={'source':'https://polyhaven.com/a/forest_floor','sourceSHA256':sha(src.read_bytes()),'license':'CC0-1.0',
      'tool':'Basis Universal v1.13 (Apache-2.0, official release)','toolSHA256':sha(tool.read_bytes()),
      'pillow':pillow_version,'width':128,'height':128,'basisValidated':True,'basisBytes':len(basis),'basisSHA256':sha(basis),
      'gpuBlockFormat':'ETC1 RGB (ETC2 RGB8 backward compatible)','gpuBytes':len(blocks),'gpuSHA256':sha(blocks),
      'uncompressedLuminanceBytes':128*128,'uncompressedRGBBytes':128*128*3,'MAE':mae,'RMSE':rmse,'PSNRdB':psnr,
      'shippedJSSHA256':sha(js.encode())}
    (out/'BASIS_GROUND_REPORT.json').write_text(json.dumps(stats,indent=2)+'\n')
    print(json.dumps(stats,indent=2))
