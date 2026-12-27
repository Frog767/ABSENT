# ABSENT Field Resilience proofs (developer only)
Run the pinned package install in this directory with `npm ci --ignore-scripts --no-audit --no-fund`, then from the repository root:
- `node tools/final-expansion/sound.mjs .`: original periodic noise WAV and actual Meyda analysis.
- `node tools/final-expansion/asset-proof.mjs .`: Jimp visual atlas review, Draco route geometry benchmark and native/Noble-hash integrity proof.
- `node tools/final-expansion/migration-proof.mjs .`: exact patch of original native legacy migration fixture.
- `ABSENT_BROWSER_DEPS=/path/to/browser-deps node test-webgl-lint.cjs`: actual mobile-sized WebGL survival renderer with injected local Lint, strict diagnostics and deliberately invalid enum control. Not shipped in the game service worker.
- `ABSENT_BROWSER_DEPS=/path/to/browser-deps node test-recovery.cjs`: real downloaded and imported portable checkpoint, corruption and final-loss protection.
- The existing Colyseus dev-only loopback fixture uses Msgpackr on a normalized snapshot after actual peer reconnect; install its own pinned packages under tools/sim-coop and run that script. No multiplayer runtime was added.
- `npx --no-install esbuild recovery.mjs --bundle --format=iife --global-name=ABSENTRecovery --minify --legal-comments=inline --outfile=../../vendor/recovery-v1.js` from this directory rebuilds the local recovery module.
Direct package license files are from each installed npm distribution, except Draco3D's upstream 1.5.9 release LICENSE (https://github.com/google/draco/blob/1.5.9/LICENSE); its npm distribution declares Apache-2.0 but omits the file. Transitive pinned package metadata and integrity values are in package-lock.json. Source geometry and CC0 atlas attribution remain in their original notices. No paid services or runtime external requests.
