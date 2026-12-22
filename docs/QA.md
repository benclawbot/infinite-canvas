# V5 regression: repeated-color branches

- The gold/ochre temple screenshot motivated the fix. A reproducible raster test starts with that temple material and follows the warmest sampled patch at every one of 32 successive levels. No subject is repeated within the preceding eight; at least ten distinct motifs occur, even when the pigment family remains warm. The test also compares consecutive source plates.
- A packed 12-level journey reproduces its exact subject and branch history, and reversing/re-entering returns the same scene. The history is bounded and derived from the saved coordinates, not wall-clock time or global session state.
- 16 subjects use distinct foreground source plates. The renderer keeps the pigment perimeter and relaxes the interior color correction, preventing a monochromatic glaze from dominating every child.
- Reproduce the warm route contact sheet: `node tools/diversity.cjs`. All previous geometry, raster, and interaction tests still pass: **24 passed, zero skipped or failed**. The earlier V4 video and measurements below document the original opening path.

# Release verification: physical brushstroke windows (V4 renderer)

## What was actually checked

- In a **real desktop Chrome** Sites preview, the opening blue-and-gold water stroke was visible before selection. Moving nearer enlarged the stroke and surrounding sailboat/shore together; the canal eventually occupied the whole painting and the title became **The Ochre Grand Canal, Layer 1**. Home restored **The Gilded Riviera**, then zoom-out reached **A Northern Passage, Layer −1**. The browser emitted an unrelated extension metadata warning; no application exception was seen.
- The [seven-second film](brushstroke-zoom.mp4) contains **168 individually rendered production-camera frames, 640 × 426 at 24 fps**, including the reverse. It is a deterministic native Canvas2D reproduction, not footage recorded from a phone and not a slideshow of keyframes. The [progression sheet](detail-journeys.jpg) has nine moments from the first branch, plus unscaled, unsharpened crops. The full landing contains Venetian façades and gondolas, not a dissolving parent.
- Wheel, pinch, tap, Drift, menu, share, home and control visibility were exercised with the actual app handlers and a 390 × 844 software canvas. No physical Android or iPhone was tested, and no minimum frame rate is claimed. A low-memory fallback uses a bounded set of render surfaces and texture tiles; rapid gestures no longer cause the test runner to be killed.

## What “maintains fine detail” means

Finer directional pigment marks are generated at stable positions on the painting as magnification increases. They follow local color and flow instead of adding fresh noise on every animation frame. A flat-pigment fixture verified measurable high-frequency structure at **1×, 4×, 16× and 64×**. A paused view reproduced the same pixels; a three-pixel pan moved the same bristles three pixels.

For the filmed canal path, the **median** high-frequency response of 48-pixel patches measured **5.79–10.48** over nine uncompressed frames (mean absolute four-neighbor luminance Laplacian in 8-bit image units). It was 5.79 in the overview, 6.61 halfway and 7.31 at the full canal landing. [Measurements and exact definition](sharpness.json). This is a useful check for disappearing fine texture, not a proof that every patch is equally sharp. Distant scenery and broad oil marks can still be soft, reference fragments have finite resolution, and the worker has a finite memory budget.

## Reproducible regression suite

`node --test --test-concurrency=1 tests/*.test.mjs` with optional `@napi-rs/canvas`: **22 passed · 0 failed · 0 skipped**.

- Rendering a parent with or without its landmark changes only the physical stroke area. The miniature already exists at rest, before zoom input. The zoom rectangle follows its geometric scale at intermediate progress. Entering it reaches the same complete child as an independent render, and reversal restores the exact intermediate and opening pixels.
- Generating a new outer level preserves the known inner seed painting inside its established stroke. The almost-complete join is compared to the real opening artwork; the exact outward/inward round trip restores its pixels.
- Arbitrary sky, hillside, water and foliage coordinates create independent fine strokes rather than snapping to the featured mark. Opposite silhouettes constructed from identical pigments steer different fitted shapes.
- Route arithmetic went **2,048 levels inward and back**, and **2,048 levels outward and back** against a lightweight material provider. This checks addressing, not the speed of painting four thousand frames. Seed/branch/fraction share serialization and invalid-input rejection are covered.
- Every shipped pigment and preview has a checked source record. All nine paint families are reachable; 2,000 material plans load only declared assets.
- Candidate selection uses a small reproducible study; high-resolution fallback and worker work cannot change the selected address. Slight pixel variations between browser rasterizers remain possible.
