# ABSENT third-expansion CC0 asset pipeline
The three derived vendor bundles have only native vertices and colored triangles, local and lazily loaded. All source catalog entries, author credits, exact file URLs and MD5s are in source-metadata.json. Use only the listed free CC0 source files; preserve them separately, do not rediscover paid asset variants.

From this directory install pinned packages with npm ci --ignore-scripts --no-audit --no-fund. Download each listed GLTF and the listed geometry/diffuse companion files into a folder named by source slug, with source-metadata.json at its root. Run:
```
node convert-third.mjs /path/to/source /path/to/derived interior
node convert-third.mjs /path/to/source /path/to/derived works
node convert-third.mjs /path/to/source /path/to/derived town
```
Verify source MD5s; actual glTF Transform dedup/weld/prune and Meshoptimizer simplification are applied before compacting vertex coordinates and sampled face colors. No model is represented by an invented mesh. Reports include input/output triangles, position bounds, color diversity and source hashes. The old glTF Transform core is not counted again; the new functions package is exercised by the actual source pipeline. Native runtime draw calls, nearby culling, actual stock and existing collision geometry remain in charge.

## 0.53 native regression and survival tools
- `node native-proofs.mjs /path/to/repo`: actual native threat-state fixture compared with Behavior3JS, 4,448 Rapier interior collision queries for the two Fir houses in original and moved layouts, 731 native calendar date-fns checks, exploratory ML K-means analysis of actual seven-day fixture data, Web Audio Engine offline playback/gain/loop comparison of original Annex WAV.
- `node conversion-queue.mjs /path/to/repo /path/to/source`: p-limit bounds real parallel conversion to two jobs and verifies all three derived outputs against exact published bundle bytes.
- `node tray.mjs /path/to/repo`: JSCAD Boolean hollow planter tray, maintaining the existing garden footprint.
- From this directory, `npx --no-install esbuild salvage.mjs --bundle --format=iife --global-name=ABSENTSalvage --minify --legal-comments=inline --outfile=../../vendor/field-salvage-v1.js`: local Weighted finite salvage outcome adapter. Test with `node test-salvage.cjs` at repo root.
The Web Audio Engine package/README both declare MIT but the distribution omits a separate license file; no dependency code is redistributed for the development-only reports. Exact pinned metadata and integrity are in package-lock.json.
