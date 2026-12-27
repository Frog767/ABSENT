# ABSENT developer performance baseline — local diagnostic fixture

Source index SHA-256: 7066545fe684121ba01e7a176e79c9028445bdc1478b90f8a8c494cc0e3e0e1e (0.34 fixture).
Desktop Linux headless Chromium 158.0.8127.0, SwiftShader software WebGL, portrait 390×844 (browser diagnostics); Lighthouse standard mobile simulation on private loopback. Values are not an iPhone/device benchmark and not deployed Pages network timing.

| Tool | Verified result |
|---|---|
| Stats.js 0.17.0 | Actual FPS panel with begin/end per RAF, 4 callbacks in 2.92 s during one instrumented/concurrent software-GPU sample; callback median 7.1 ms, p95 7.3 ms. Sample and panel update windows differ. |
| Spector.js 0.9.33 | Actual quick capture: 103 GL calls, 13 draws, 476,511 TRIANGLES vertices = 158,837 triangles. Largest draw = 107,209 triangles / 67.5% vertices. |
| Web Vitals 6.2.3 | Local callbacks: TTFB 14.1 ms, FCP 628 ms, LCP 628 ms, CLS 0, INP 1,352 ms. No external requests. Actual touch actions in one transient instrumented browser, not field data. |
| Lighthouse 13.9.1 | Local mobile simulated Performance 26, Accessibility 84, Best Practices 100, SEO 90. FCP/LCP 9.1 s, speed index 17.2 s, TBT 3,810 ms, CLS 0, cold payload 1,438 KiB. All page network requests were loopback. |
| Separate PWA smoke | Manifest and icons status 200, active SW, 88 cache objects / 2,853,755 bytes, actual offline Continue after save retained name, position and day. |

## Highest-value actionable findings

1. Static central draw dominates submitted geometry (107,209/158,837 tris). Consider split/visibility culling, reduced-quality geometry LOD, and static mesh reuse. Draw count already only 13.
2. Initial page loads large gameplay files before title UI. Lighthouse language "unused at startup" refers to title-screen coverage only, not permanently unused. game-libs-v7.js 452 KB, 391,860 B unused on title; inline document 198,000 B unused on title. Render-blocking insight estimates 7,120 ms simulated savings. Separate menu shell from deferred static game/asset initialization and preserve offline readiness behavior. Biggest files: game libraries, wildlife, trees.
3. Lighthouse main-thread time 39.1 s was mostly "Other" (~37.8 s) in this software-rendered simulation, not all JavaScript. Script evaluation ~1.02 s. Avoid treating modelled latency or observed FPS as hardware conclusions. Measure cold load and gameplay separately on same renderer.
4. Accessibility audit specifically flags viewport restrictions disabling zoom (balance with game gestures); SEO missing meta description. Local HTTP server lacks cache headers, so Lighthouse cache-policy warning cannot be attributed to live GitHub Pages. Offline cache behavior was directly tested instead.

Full captures and unabridged Lighthouse report are retained as local developer diagnostics; do not add tools or full raw captures to the shipped service worker cache. Reproduce with README.md. Exact licence texts in PERF_DEV_NOTICES.txt.

## Repeated lower-instrumentation and clean audit runs

- Stats.js + Web Vitals only (no Spector spy), 5.0065s: 21 game callbacks = 4.19/s; callback median 4.1ms and p95 29.8ms. Local Web Vitals: TTFB 20.5ms, FCP/LCP 796ms, CLS 0, INP 3048ms. No external requests; software GPU and long tasks make latency highly variable. This test exited 0.
- Lighthouse repeat (optional full-page screenshot disabled to avoid DevTools capture timeouts): clean exit0, performance 25, accessibility 84, best practices 100, SEO 90; FCP/LCP 9.5s, TBT 4420ms, CLS 0, 1438 KiB cold payload; estimated unused startup JS 576 KiB, render-blocking 7.42s. No network requests outside loopback, no runtime errors/warnings. Repeated direction supports the priorities above. No physical iPhone benchmark.
