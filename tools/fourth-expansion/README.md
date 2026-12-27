# Fourth expansion: genuine CC0 scene models and building materials
All 25 original Poly Haven model entries and 10 texture entries are recorded in model-sources.json and texture-sources.json with source URLs, author attribution, official CC0 license, exact file URLs, MD5 and sizes. Download only those original free source assets, retaining original files outside the game repository. No original high-resolution asset or non-Free source is embedded in the game. No new runtime networks.

The same previously pinned glTF Transform/Meshoptimizer/sharp pipeline is used; to regenerate, install tools/third-expansion's exact package lock, copy convert-fourth.mjs into the installed tools/third-expansion folder, and run it with original model directory, output directory, then group supplies/workshop/town. Each file has genuine derived vertices, triangle faces and sampled colors from the MD5-verified original. Bounds, before/after triangle counts and color diversity appear in the reports. Small ornaments have tiny budgets; the complex conditional security floodlight is detailed and only renders near the installed base project.
```
python tools/fourth-expansion/build-atlas.py /path/to/verified-diffuse-jpgs vendor/fourth-surfaces-v1.png
```
Each new material preserves a 44-pixel original spatial signal in a wrap-gutter 48-pixel tile, normalized to preserve the existing surface colors. The original first atlas is unchanged; a second 256×256 local texture uses existing WebGL material tags 26–35. Actual native mesh buffer tags are tested; the shader falls back to original tint before the atlas loads.

## 0.57 settlement proof and native shift notes
Install the pinned developer packages in this folder using npm ci --ignore-scripts --no-audit --no-fund. Run `node settlement-proofs.mjs /path/to/repo` to replay actual production test-harness states, then independently verify:
- Immer immutable maintenance transactions and exact inverse patches; fast-json-patch independent JSON replay and reverse on sixteen actual native maintenance cases.
- javascript-lp-solver one-job priority under finite stock reserve constraints, matched against each of the same sixteen native cases.
- SimJS discrete-event morning scheduler, four actual native clock events, exact breakfast consumption and missed-breakfast parity.
- Graphology metrics and Louvain on a known-contact graph exported by the existing native graph builder. Developer-only exploratory grouping, never presented as discovered factions or extra relationships.
- interval-tree-1d checks 101 actual native morning schedule minutes and clear visible maintenance positions. Native work/guard/garden logic remains authoritative.
- `npx --no-install esbuild community-csv.mjs --bundle --format=iife --global-name=ABSENTCommunityCSV --minify --legal-comments=inline --outfile=../../vendor/community-csv-v1.js` from this folder builds the browser-only local CSV export. The actual existing resource history rows are exported without extra telemetry or hidden details.
Exact package licenses are in licenses/. Graphology core and esbuild are existing reused build dependencies, not additional counted sources.
