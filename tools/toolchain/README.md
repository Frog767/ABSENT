# ABSENT local core and release toolchain

Canonically edit src/game-core.js, not the generated vendor/game-core-v1.js. The tiny static HTML shell uses ordered deferred classic scripts; actual runtime logic, original save keys and classic global asset interfaces are preserved. Run npm ci --ignore-scripts --no-audit --no-fund here. Then node build-core.mjs emits the local runtime and development source map and node build-core.mjs --check verifies exact output. Acorn verifies the canonical AST; MagicString creates the external chunk and map; TraceMapping checks seven real lifecycle anchors; es-module-lexer scans actual cached eager/lazy JS for remote imports. No network runtime dependency. The original loading screen is separate from the cached core. This is architecture work, not measured phone FPS.

Original optional objectives.csv is parsed with CSV-parse and TypeBox's compiled schema; node build-objectives.cjs emits the original 14 authored tasks, rejects invalid examples and can --check. The pure runtime objective engine is authored in src/objective-engine.ts. Compile with node_modules/.bin/tsc --strict --target ES2020 --module commonjs --moduleDetection legacy --outDir /a/temp/directory ../../src/objective-engine.ts and copy objective-engine.js to vendor/objective-engine-v1.js, or check with --noEmit. The objective board records only actual completed game predicates, does not give stock or control the story. 
quality-check.cjs runs actual scoped ESLint, HTML-validate and Stylelint on the new tool files, actual generated loading/board markup and runtime board CSS; includes negative fixtures. These checks do not assert all original monolith code meets every lint policy. The emitted pure module has actual c8 coverage with node --test tools/toolchain/objective-engine.test.cjs (run from repo root, with c8 --include vendor/objective-engine-v1.js). coverage-report.json records just this small module, not global game coverage. Licenses are in licenses/, versions pinned in package-lock.json. No runtime developer dependency or telemetry.

The 1.97 build and later preserve canonical source comments and attribution, but omit ordinary comments from the shipped core while retaining line breaks and checking exact raw JavaScript token equivalence. Release byte budgets are unchanged; sourcemap anchors and offline import scan are still verified.

The 2.05 build also compacts indentation and other horizontal whitespace only in gaps outside tokens and comments; every original line break is preserved for JavaScript automatic semicolon insertion. The generated and original parse trees and raw token sequences must agree, and verified source-map anchors use the actual generated coordinates. The release audit's original byte cap remains unchanged.

The 2.10 build emits the original WebGL vertex and fragment templates as a local versioned shader chunk, preserving exact shader tokens/AST and build identity. The service worker rejects mixed HTML, core or shader versions at install. The canonical shader source and generated source map stay separately maintained.

Actor rendering declarations are authored in src/actor-render.js and emitted to vendor/actor-render-v1.js with a source map and the same release ID. This classic script contains only the original function declarations, referencing the later gameplay global lexical state only when invoked. It must precede game-core; build checks declaration tokens/AST and worker/startup verify release coherence. See actor-extraction.json for the 2.16 exact extraction proof.

### 3.00 timed community resources extraction

`verify-community-resource-extraction.mjs <previous-2.99-game-core.js> <previous-2.99-survival-clock.js>` verifies the retained original core, prior survival-clock AST, exact 24 moved declarations and expected version/title changes. The proof records the original canonical SHA-256 values and per-function source hashes. The established main script budget remains 800,000 bytes.

### 3.06 field planning extraction

`verify-field-planning-extraction.mjs <previous-3.05-game-core.js>` verifies the exact 27 moved declarations and retained core, with only the explicit version/title/new build guard changes. The generated field-planning bundle is declaration-only and versioned with the same offline install/startup guard.

### 3.41 shelter runtime extraction

`verify-shelter-extraction.mjs <previous-3.40-game-core.js>` verifies 38 exact original declarations (28,737 authored bytes), the retained core and only the explicit release identifier, menu title and new build guard. Source map and cached startup version checks cover the new declaration-only module.

### 3.47 route runtime extraction

`verify-route-extraction.mjs <previous-3.46-game-core.js>` verifies 29 exact original declarations (17,532 authored bytes), retained core and only explicit release identifier, menu title and new build guard. Source map and cache/startup version checks cover the declaration-only module.
