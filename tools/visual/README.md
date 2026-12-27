# ABSENT developer visual tools (all dev-only, zero paid services)

## Lossless app icon optimization: Oxipng 10.2.1

Use a temporary directory and Node24+:

    npm install --save-exact --ignore-scripts --no-audit --no-fund pixelmatch@8.0.0 pngjs@7.0.0
    curl -fL https://github.com/oxipng/oxipng/releases/download/v10.2.1/oxipng-10.2.1-x86_64-unknown-linux-musl.tar.gz -o oxipng.tar.gz
    echo '1813750ef592c5350ca79c88f98b2c0876d05c826dc7156245256d4255c1ad17  oxipng.tar.gz' | sha256sum -c -
    tar -xzf oxipng.tar.gz
    node optimize-icons.mjs "$PWD/oxipng-10.2.1-x86_64-unknown-linux-musl/oxipng" /path/to/ABSENT output-icons

The optimizer copies before processing, strips only safe metadata, verifies decoded RGBA equality and dimensions, and writes exact SHA/size report. Original app icons total 168,726 bytes; optimized 126,952 (41,774 saved).

## Actual Pixelmatch regression

With the same pinned dev dependencies and existing optional browser test installation (Sparticuz Chromium and Playwright):

    ABSENT_BROWSER_DEPS=/path/to/browser/dependencies node test-visual-regression.cjs /path/to/ABSENT output-visual

The capture script loads real software WebGL and isolated local game state, fixes camera/time and manually renders a controlled frame. It captures baseline, repeated same frame, deliberate third-person camera change. Pixelmatch uses threshold .10, include AA, max differing fraction .001; PNG output and reports are developer artifacts, not game runtime. Verified on 390x844 snapshot: 0/329,160 differing pixels for repeated frame, and 208,490/329,160 (63.34%) for deliberate regression, exit 1 expected. For retained cross-release baseline regression:

    node visual-diff.mjs approved-baseline.png new-capture.png diff.png 0.001

The retained baseline must match the intended build's viewport, render backend and fixture; visually review/update baseline deliberately when art changes. Do not require pixel-exact across GPU/browser hardware.

## Actual MSDF Atlas Generator + native world signs

Reproduce (Linux x64 package, no runtime tool code):

    npm pack msdf-atlas-gen@1.0.0 --ignore-scripts
    echo 'b123d826894d232190463f403c321ed874c4a9061236a3523677ed55c4eefdc2  msdf-atlas-gen-1.0.0.tgz' | sha256sum -c -
    mkdir -p wrapper
    tar -xzf msdf-atlas-gen-1.0.0.tgz -C wrapper
    chmod +x wrapper/package/bin/msdf-atlas-gen-linux
    echo '64094f166862147fe99cbda8c785e10bbff535adf3a35200a6eda4eeb90d  wrapper/package/bin/msdf-atlas-gen-linux' | sha256sum -c -
    curl -fL https://raw.githubusercontent.com/google/fonts/89f5431ff0db41bd2fe3f7ba21a723a01622428b/ofl/barlowcondensed/BarlowCondensed-SemiBold.ttf -o BarlowCondensed-SemiBold.ttf
    echo '7b619d14bc2327509a9ef32b0890f709626f7ecc9ff61191c2a4314c5499d2d9  BarlowCondensed-SemiBold.ttf' | sha256sum -c -
    printf '" ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-"\n' > sign-charset.txt
    wrapper/package/bin/msdf-atlas-gen-linux -font BarlowCondensed-SemiBold.ttf -charset sign-charset.txt -type msdf -size 24 -pxrange 4 -pots -yorigin top -imageout sign-atlas.png -json sign-atlas.json
    python compile-msdf-signs.py sign-atlas.png sign-atlas.json output-sign

Atlas is actual MSDF RGB, 128x128, 38 glyphs, 15,990 bytes + 9,159 metadata. Compiler uses proper median RGB threshold and atlas plane metrics, merges runs to 350 glyph quads, output 6,137 native JS bytes. All outputs reproduced byte-identically. Load only msdf-sign-glyphs-v1.js runtime; add script to SW list and VM tests. Keep original atlas/metadata, report and source/licence for developer use. World signs use the compact glyph layout (no new runtime decoder/texture). In waypointPaint replace the original stencil loop only with:

    const font=ABSENTSignArt,advance=[...label].reduce((n,c)=>n+(font.glyphs[c]?.a||0),0)
    const em=Math.min(.95,(w-.45)/Math.max(advance,1)),u=em/font.size,baseline=3.53
    let pen=-advance*em/2
    for(const ch of label){
     const glyph=font.glyphs[ch]
     if(!glyph)continue
     for(const [a,b,c,d] of glyph.r||[]){
      const left=pen+glyph.x*em,top=baseline-glyph.y*em
      panel(left+a*u,left+c*u,top-d*u,top-b*u,0xe4d4ae,.12)
     }
     pen+=glyph.a*em
    }

Original sign width, fascia, border paint, weathering, posts, collisions unchanged. All existing district letters covered. The original MSDF atlas and layout may alternatively be sampled with a standard median-RGB fragment shader later (linear RGB, field range 4), but the current native renderer consumes generated quad data directly. See MSDF_SIGN_NOTICES.txt and DEVELOPMENT_VISUAL_NOTICES.txt for exact notices.
