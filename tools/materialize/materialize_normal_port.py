#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
# Adaptation of Bounding Box Software's Materialize:
# https://github.com/BoundingBoxSoftware/Materialize/tree/366579fb3bee53bee95b659f0506a415a3ac5c7c
# Assets/Shaders/Resources/Blit_Shader.shader:
#   fragNormal (pass 3), fragBlur (pass 1), fragCombineNormal (pass 4);
# Assets/Scripts/NormalFromHeightGui.cs:
#   ProcessHeight and ProcessNormal, default frequency weights.
# Original work licensed under the GNU GPL version 3. This CPU adaptation
# is distributed on the same terms; see COPYING and accompanying originals.
# Changes: GPU-to-NumPy translation, use the height-only mode with
# _ShapeRecognition=0 and _Angularity=0, explicit repeat/bilinear sampling,
# float32/float64 arithmetic instead of platform-dependent HLSL half
# precision, Pillow import/export and resolution reduction. This is not
# the full Materialize application and does not claim pixel-identical GPU
# rendering. Its emitted CC0-input bitmap data contains no program code.
"""Offline height-to-normal workflow port of actual Materialize shader passes."""

import argparse
import hashlib
import io
from pathlib import Path
from zipfile import ZipFile
import numpy as np
from PIL import Image

WEIGHTS = np.array([.3, .35, .5, .8, 1., .95, .8], dtype=np.float32)
BRICK_HASH = "2f2c9665e72f191582b6991d0d4c89003b03ea5256238be7b18ca72a3dbad990"

def sha(data):
    return hashlib.sha256(data).hexdigest()

def normalize(v):
    length = np.linalg.norm(v, axis=-1, keepdims=True)
    if np.any(length == 0):
        raise ValueError("Cannot normalize zero vector")
    return v / length

def sample_repeat_axis(a, amount, axis):
    """tex2Dlod(texture,uv+offset) at pixel centers, repeat and linear filter.

    Array rows are bottom-up while processing, so positive axis-0 =
    positive texture V. Pixel centers plus integral offsets are exact.
    """
    i = int(np.floor(amount))
    t = amount - i
    a0 = np.roll(a, -i, axis=axis)
    if t == 0:
        return a0
    return a0 * (1.0 - t) + np.roll(a, -(i + 1), axis=axis) * t

def frag_normal(height, contrast=20.0):
    """CPU translation of upstream fragNormal pass 3, ShapeRecognition=0."""
    # Upstream:
    # mainTexDDX = tex2Dlod(uv+pixelSize.x) - mainTex
    # mainTexDDY = tex2Dlod(uv+pixelSize.y) - mainTex
    # normalTex = normalize(cross(normalize(float3(1,0,ddx*contrast)),
    #                             normalize(float3(0,1,ddy*contrast))))
    ddx = np.roll(height, -1, axis=1) - height
    ddy = np.roll(height, -1, axis=0) - height
    zero, one = np.zeros_like(height), np.ones_like(height)
    tangent = normalize(np.stack((one, zero, ddx * contrast), axis=-1))
    bitangent = normalize(np.stack((zero, one, ddy * contrast), axis=-1))
    normal_tex = normalize(np.cross(tangent, bitangent))
    # ShapeRecognition is exactly 0, so lerp(normalTex, shape, 0) = normalTex.
    return normal_tex * .5 + .5

def frag_blur(texture, samples, spread, axis, contrast=1.0):
    """CPU translation of upstream fragBlur pass 1, Desaturate=0."""
    if samples < 1:
        raise ValueError("Blur sample count must be positive")
    total_samples = samples * 2
    color = np.zeros_like(texture)
    sum_weights = 0.0
    for i in range(-samples, samples + 1):
        weight = np.cos(i / total_samples * 6.28318530718) * .5 + .5
        sample_tex = sample_repeat_axis(texture, i * spread, axis)
        color += sample_tex * weight
        sum_weights += weight
    color *= 1.0 / sum_weights
    return np.clip((color - .5) * contrast + .5, 0, 1)

def frag_combine_normal(blurmaps, final_contrast, weights=WEIGHTS, flip_normal_y=0):
    """CPU translation of upstream fragCombineNormal pass 4, Angularity=0."""
    if len(blurmaps) != 7 or len(weights) != 7:
        raise ValueError("Materialize requires seven frequency maps")
    if sum(weights) <= 0 or final_contrast <= 0:
        raise ValueError("Invalid normal settings")
    main_tex = np.zeros_like(blurmaps[0])
    for tex, weight in zip(blurmaps, weights):
        main_tex += tex * weight
    main_tex *= 1.0 / sum(weights)
    main_tex = normalize(main_tex * 2.0 - 1.0)
    # lerp(mainTex, angularDir, 0) is the height-only non-angular case.
    main_tex[..., :2] *= final_contrast
    main_tex[..., 2] = np.power(np.clip(main_tex[..., 2], 0, 1), final_contrast)
    main_tex = normalize(main_tex) * .5 + .5
    if flip_normal_y == 0:
        main_tex[..., 1] = 1.0 - main_tex[..., 1]
    return main_tex

def materialize_height_to_normal(height, contrast=20., final_contrast=1.6):
    """NormalFromHeightGui.ProcessHeight and ProcessNormal (height-only mode).

    Preliminary lighting slope blur is unused when _ShapeRecognition=0.
    ProcessHeight makes normal pass 3 then two separable blur passes per
    frequency level, with spread increments n*extraSpread 1,2,4,8,16.
    ProcessNormal combines all seven encoded maps with pass 4.
    """
    if height.ndim != 2 or not np.all(np.isfinite(height)):
        raise ValueError("Expected finite 2D height")
    if not np.all((height >= 0) & (height <= 1)):
        raise ValueError("Height values must be normalized")
    blurmaps = [frag_normal(height, contrast)]
    extra_spread = ((height.shape[0] + height.shape[1]) * .5) / 1024.0
    spread = 1.0
    for level in range(6):
        tmp = frag_blur(blurmaps[-1], 4, spread, axis=1)
        blurmaps.append(frag_blur(tmp, 4, spread, axis=0))
        spread += (2 ** level) * extra_spread
    return frag_combine_normal(blurmaps, final_contrast)

def input_height(path, expected_sha=BRICK_HASH):
    if path.suffix == '.zip':
        with ZipFile(path) as archive:
            source = archive.read('bricks_0018_height_1k.png')
    else:
        source = path.read_bytes()
    if sha(source) != expected_sha:
        raise ValueError("Source hash differs; inspect provenance before proceeding")
    with Image.open(io.BytesIO(source)) as image:
        if image.size != (1024, 1024):
            raise ValueError("Expected pinned 1024² source")
        a = np.asarray(image)
        if a.dtype != np.uint16:
            raise ValueError(f"Expected 16-bit PNG, got {a.dtype}")
    # Convert top-down file order to bottom-up UV order.
    return np.flipud(a).astype(np.float32) / 65535.0

def downsample_normals(encoded, size):
    """Output reduction only: average vectors, renormalize (not shader)."""
    vectors = encoded * 2 - 1
    planes = []
    for channel in range(3):
        image = Image.fromarray(vectors[..., channel].astype(np.float32))
        planes.append(np.asarray(image.resize((size, size), Image.Resampling.BOX)))
    small = normalize(np.stack(planes, axis=-1)) * .5 + .5
    return small

def rgb8_topdown(encoded):
    return np.flipud(np.rint(np.clip(encoded, 0, 1) * 255).astype(np.uint8))

def self_test():
    # Independent scalar cross/normal reference of shader pass 3.
    rng = np.random.default_rng(290)
    h = rng.random((17, 19), dtype=np.float32)
    n = frag_normal(h, 20.)
    def unit(v):
        v = np.asarray(v, dtype=np.float64)
        return v / np.sqrt(np.dot(v, v))
    for row in range(h.shape[0]):
        for col in range(h.shape[1]):
            current = float(h[row, col])
            dx = float(h[row, (col + 1) % h.shape[1]]) - current
            dy = float(h[(row + 1) % h.shape[0], col]) - current
            expect = unit(np.cross(unit((1, 0, dx * 20)), unit((0, 1, dy * 20)))) * .5 + .5
            np.testing.assert_allclose(n[row, col], expect, rtol=0, atol=1e-6)
    # Repeat and bilinear sampler validated at negative/positive fractional offsets.
    a = np.arange(5, dtype=np.float32)
    for shift in [-1.75, -.2, 0, 2.25, 7.5]:
        ref = [a[int(np.floor(i+shift)) % 5] * (1 - ((i+shift) % 1))
               + a[(int(np.floor(i+shift))+1) % 5] * ((i+shift) % 1)
               for i in range(5)]
        np.testing.assert_allclose(sample_repeat_axis(a, shift, 0), ref, atol=1e-6)
    # Constant field invariant through all 7 passes and combination.
    flat = materialize_height_to_normal(np.full((32, 32), .5, dtype=np.float32))
    np.testing.assert_allclose(flat, np.broadcast_to([.5, .5, 1.], flat.shape), atol=1e-6)
    # Independent scalar combination of constant map normals verifies
    # the original frequency weights, XY contrast and Z exponent.
    constant_maps = [np.broadcast_to(v, (3, 4, 3)).astype(np.float32)
                     for v in rng.random((7, 3))]
    for m in constant_maps:
        m[..., 2] = .75 # positive normal z; avoid degenerate random blend
    actual = frag_combine_normal(constant_maps, 1.6)[0, 0]
    avg = sum(m[0,0]*w for m,w in zip(constant_maps, WEIGHTS))/sum(WEIGHTS)
    expected = unit(avg*2-1)
    expected[:2] *= 1.6
    expected[2] = max(0, min(1, expected[2])) ** 1.6
    expected = unit(expected)*.5+.5
    expected[1]=1-expected[1]
    np.testing.assert_allclose(actual, expected, atol=1e-6)
    print("PASS 323 scalar normal/cross matches, bilinear wrapping, seven-pass flat field, scalar combine")

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--input', type=Path)
    p.add_argument('--output', type=Path, default=Path("materialize-brick-normal-64.png"))
    p.add_argument('--full', type=Path, help='optional full-size map')
    p.add_argument('--size', type=int, choices=(64,128,256,1024), default=64)
    p.add_argument('--contrast', type=float, default=20.)
    p.add_argument('--final-contrast', type=float, default=1.6)
    p.add_argument('--self-test', action='store_true')
    args=p.parse_args()
    if args.self_test:
        self_test()
    if args.input is None:
        if args.self_test:
            return
        p.error('--input is required')
    encoded = materialize_height_to_normal(input_height(args.input), args.contrast, args.final_contrast)
    if args.full is not None:
        full_bytes=rgb8_topdown(encoded)
        Image.fromarray(full_bytes).save(args.full, optimize=True)
        print(f"Full normal {full_bytes.shape}, RGB SHA-256 {sha(full_bytes.tobytes())}")
    small = rgb8_topdown(downsample_normals(encoded, args.size))
    Image.fromarray(small).save(args.output, optimize=True)
    n = small / 255.0 * 2.0 - 1.0
    lengths = np.linalg.norm(n, axis=-1)
    assert np.max(np.abs(lengths-1)) < .008
    assert np.min(n[...,2]) > 0
    assert np.std(n[...,0]) > .015 and np.std(n[...,1]) > .015
    print(f"Validated {args.size}x{args.size} RGB unit normals; max quantization norm error {np.max(np.abs(lengths-1)):.6f}; "
          f"XY std {np.std(n[...,0]):.6f},{np.std(n[...,1]):.6f}, min Z {np.min(n[...,2]):.6f}")
    print("RGB SHA-256", sha(small.tobytes()), "PNG SHA-256", sha(args.output.read_bytes()))

if __name__ == '__main__':
    main()
