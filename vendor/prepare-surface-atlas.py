"""Prepare four CC0 luminance surfaces for ABSENT's WebGL1 renderer.

Requires Python 3, Pillow, and curl. No runtime dependency. Defaults to 64px
RGBA (four grayscale channels); assets are never downloaded by the game.
Reuses verified source files in the selected cache directory.
"""
import argparse
import hashlib
import io
from pathlib import Path
import subprocess
from zipfile import ZipFile
from PIL import Image, ImageOps, ImageStat

SOURCES = [
    (
        'asphalt',
        'https://ambientcg.com/get?file=Asphalt012_1K-JPG.zip',
        'Asphalt012_1K-JPG.zip',
        'Asphalt012_1K-JPG_Color.jpg',
        'c7a142a1c12f517024d1b4c92472c700af86cfe3bfc12263c4260e414d4c2c59',
    ),
    (
        'concrete',
        'https://cgbookcase.b-cdn.net/textures/thumbnails/ConcreteWall01_1K/ConcreteWall01_1K_BaseColor.png',
        'concrete-base.png',
        None,
        '22159b92b434b7509c6dd48f1113bedf30cc9295c37681cac04504e99ba3bb80',
    ),
    (
        'brick',
        'https://www.texturecan.com/downloads/bricks_0018/bricks_0018_1k_ez99Zt.zip',
        'bricks_0018.zip',
        'bricks_0018_color_1k.jpg',
        'd8085e326b4f181e63969a3eaa9ed5ec7cb31b8834ed4a9e6f629f7a318202b7',
    ),
    (
        'wood',
        'https://drive.usercontent.google.com/download?id=1FWWYqMwAY-p5LkG7YDR72T4pvpfWfjSn&export=download',
        'wood-base.jpg',
        None,
        '4c76b3b99d7a593a0d7a17313be2b2c993b908dc425241906cbcf91d202cc1b7',
    ),
]

def digest(blob):
    return hashlib.sha256(blob).hexdigest()

def source_bytes(cache, info):
    name, url, local, member, expected = info
    file = cache / local
    if not file.exists():
        subprocess.run(['curl', '-fLsS', '--max-time', '120', url, '-o', str(file)], check=True)
    if member:
        with ZipFile(file) as archive:
            blob = archive.read(member)  # no extracting untrusted paths
    else:
        blob = file.read_bytes()
    actual = digest(blob)
    if actual != expected:
        raise ValueError(f'{name} source digest changed: {actual}; inspect before using')
    return blob

def channel(blob, size):
    with Image.open(io.BytesIO(blob)) as img:
        if img.size != (1024, 1024):
            raise ValueError(f'Unexpected source dimensions: {img.size}')
        luminance = img.convert('L').resize((size, size), Image.Resampling.LANCZOS)
    # Preserve the game's authored colors and light model: normalized,
    # centered luminance modulates the existing surface instead of
    # replacing the tint. Percentile clipping avoids a single outlier.
    detail = ImageOps.autocontrast(luminance, cutoff=1)
    mean = ImageStat.Stat(detail).mean[0]
    return detail.point([min(255, max(0, round(x + 128 - mean))) for x in range(256)])

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, default=Path('surface-source'))
    parser.add_argument('--output', type=Path, default=Path('surface-atlas-v1.js'))
    parser.add_argument('--size', type=int, choices=(64, 128), default=64)
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    channels = []
    for info in SOURCES:
        img = channel(source_bytes(args.cache, info), args.size)
        channels.append(img)
        stat = ImageStat.Stat(img)
        print(f'{info[0]} {img.size}, mean {stat.mean[0]:.2f}, deviation {stat.stddev[0]:.2f}, raw SHA256 {digest(img.tobytes())}')
    atlas = Image.merge('RGBA', channels)
    data = atlas.tobytes()
    payload = (
        '// Four CC0 1K-source luminance maps: channels R/G/B/A = asphalt/concrete/brick/wood.\n'
        '// Derived at build time. See SURFACE_ASSET_NOTICES.txt and prepare-surface-atlas.py.\n'
        f'const ABSENTMaterials=Object.freeze({{size:{args.size},rgbaHex:"{data.hex()}"}});\n'
    )
    args.output.write_text(payload, encoding='utf-8')
    print(f'Atlas {len(data)} bytes GPU payload; {args.output.stat().st_size} bytes JS; raw SHA256 {digest(data)}; JS SHA256 {digest(payload.encode())}')

if __name__ == '__main__':
    main()
