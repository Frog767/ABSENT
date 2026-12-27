# ABSENT third-expansion CC0 asset pipeline
The three derived vendor bundles have only native vertices and colored triangles, local and lazily loaded. All source catalog entries, author credits, exact file URLs and MD5s are in source-metadata.json. Use only the listed free CC0 source files; preserve them separately, do not rediscover paid asset variants.

From this directory install pinned packages with npm ci --ignore-scripts --no-audit --no-fund. Download each listed GLTF and the listed geometry/diffuse companion files into a folder named by source slug, with source-metadata.json at its root. Run:
```
node convert-third.mjs /path/to/source /path/to/derived interior
node convert-third.mjs /path/to/source /path/to/derived works
node convert-third.mjs /path/to/source /path/to/derived town
```
Verify source MD5s; actual glTF Transform dedup/weld/prune and Meshoptimizer simplification are applied before compacting vertex coordinates and sampled face colors. No model is represented by an invented mesh. Reports include input/output triangles, position bounds, color diversity and source hashes. The old glTF Transform core is not counted again; the new functions package is exercised by the actual source pipeline. Native runtime draw calls, nearby culling, actual stock and existing collision geometry remain in charge.
