# ABSENT local developer performance diagnostics

All four tools are installed in a temporary dev directory: no runtime imports, no player data, no extra cache resources, no report uploading, no spend. Reuse the game's existing software Chromium/Playwright test dependency directory. The harnesses run a private loopback server pointed at a repository snapshot and an ephemeral browser/profile.

## Pinned dependencies

    npm install --save-exact --ignore-scripts --no-audit --no-fund stats.js@0.17.0 spectorjs@0.9.33 web-vitals@6.2.3 lighthouse@13.9.1

Use the package-lock from the verified installation for transitive reproducibility (or a temporary npm ci from those two manifest files). Set ABSENT_BROWSER_DEPS to directory containing the pinned @sparticuz/chromium and playwright-core packages used by the repository's test-browser.cjs.

## Stats.js actual FPS panel + Spector actual frame + Web Vitals local-only

    ABSENT_BROWSER_DEPS=/path/to/browser-deps node browser-diagnostics.cjs /path/to/ABSENT output
    # Optional lower-instrumentation Stats + Web Vitals sample, no Spector spy:
    ABSENT_DIAG_NO_SPECTOR=1 ABSENT_DIAG_SAMPLE_MS=5000 ABSENT_BROWSER_DEPS=/path/to/browser-deps node browser-diagnostics.cjs /path/to/ABSENT output-stats

The local server injects official package scripts before the game's WebGL context exists, only in the test browser. Stats.js actual begin/end wraps RAF; output includes a screenshot of the visible FPS panel, observed callbacks per elapsed second and callback durations. Spector spies on the actual game canvas and captures a real frame in quick mode. The generated JSON includes raw commands/analysis, a summary and correct raw GL.TRIANGLES counts (vertices / 3; Spector analyser may label vertices as triangle count). Web Vitals registers each official callback once (CLS/FCP/INP/LCP/TTFB) and stores reported metrics in local memory, no analytics sends. Browser routing blocks any external requests and reports them. The source screenshot/result hashes identify the tested fixture.

Measured fixture (0.34 Blackwater snapshot):
- actual Stats.js panel appeared and sampled RAF. Instrumented software WebGL + concurrent local audit produced ~1.37 callbacks/s in one 2.9s window; callback median 7.1ms. Not an iPhone FPS or uninstrumented benchmark; compare separate lower-instrumentation runs on same backend/settings.
- actual Spector capture detected 103 GL commands, 13 TRIANGLES drawArrays calls, 476,511 submitted vertices = 158,837 triangles. Largest draw 107,209 triangles, 67.5% of vertices. Quick-mode zero frame allocation counters do not mean zero resident GPU memory. Raw JSON retained locally (3 MB); summary sufficient for source tree.
- actual local Web Vitals callbacks all five reported: TTFB 14.1ms, FCP 628ms, LCP 628ms, CLS 0, INP 1352ms. These include instrumentation/software WebGL and actual fixture inputs, not real-user field measurements. No external requests.
- action: central static geometry reduction/culling and startup/interaction performance are higher-impact than draw-call reduction alone (13 draw calls).

## Lighthouse mobile simulation and real offline PWA companion

    ABSENT_BROWSER_DEPS=/path/to/browser-deps node lighthouse-local.mjs /path/to/ABSENT output
    ABSENT_BROWSER_DEPS=/path/to/browser-deps node pwa-local.cjs /path/to/ABSENT output

Lighthouse launches temporary local Chromium at loopback, simulated mobile throttling, performance/accessibility/best-practices/SEO categories. JSON/HTML and concise summary local. Error-reporting disabled, browser external background networking disabled, output verifies network requests remain local/data/blob. No remote dashboard. Lighthouse 13 has no PWA category; separate actual local browser PWA checks verify secure context, manifest, icon responses, active SW, cache sizes and offline save/reload/Continue.

First successful Lighthouse fixture audit (0.34): performance 26/100, accessibility 84/100, best practices 100/100, SEO 90/100; simulated FCP/LCP 9.1s, TBT 3810ms, CLS 0, cold payload 1.438 MiB. Audit flagged 576 KiB unused JavaScript at startup (not universally unused across play): game-libs-v7.js 391,860 B unused at title, inline HTML 198,000 B unused at title. Render-blocking scripts estimated 7.12s (game libs, wildlife, trees among largest). Consider separating title UI from deferred game initialization and cached gameplay chunks, then measure same fixture. Meta viewport flagged disabling zoom (review accessibility alongside intentional game gestures); meta description missing. Local test server has no HTTP cache headers, so cache-policy warning does not describe deployed GitHub Pages; service worker separately verified. Heavy software WebGL, concurrent background workloads, simulated network/CPU and loopback mean scores are diagnostics rather than production mobile benchmark.

Actual companion PWA fixture: manifest 200, standalone scope/start URL, 192/512 icon responses 200, active SW 88 cache entries 2,853,755 bytes. Offline Continue retains name/position/day and WebGL error 0. Physical iPhone install prompts and on-device FPS not assessed.

Exact licences in PERF_DEV_NOTICES.txt. No game files edited, no runtime network or tool bytes added.
