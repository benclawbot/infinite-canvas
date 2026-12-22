# Release verification: detail-matched Infinite Canvas (V2)

## Actual browser
The shipped entry was opened in a managed Chrome Sites preview. Starting at **The Gilded Riviera**, a wheel gesture over a particular patch of blue sky first magnified the original sky pigment across the screen; no small paintings appeared across the rest of the canvas. The same point then opened a full blue waterfront, **The Cerulean Passage, Layer 1**. The reverse journey passed the opening and reached **Layer −2**; Home restored the original painting. No application JavaScript errors were observed. The unrelated browser extension reported a metadata warning.

## Image evidence
[Four five-frame sequences, from selected source to whole target](detail-journeys.jpg) · [Blue branch](blue-detail.jpg) · [Amber branch](ochre-detail.jpg) · [390 × 844 canvas fixture](portrait-view.jpg).
The sequence is generated with the production canvas compositor. Each first frame is annotated only for comparison. The other columns are not mockups. The mobile still is from an app-input fixture, not a physical smartphone screenshot.

## Reproducible tests
With the optional `@napi-rs/canvas` adapter installed: `node --test tests/*.test.mjs` → **20 passed, 0 failed, 0 skipped**. This includes the historical arithmetic tests and these V2-specific checks:

- Opposite diagonal silhouettes built out of the **same two pigments** produce materially different outputs, each closer to its own source silhouette than to the opposite one. This guards against a simple global tint.
- Blue sky, ochre hillside, water and foliage are sampled from the real opening. They produce four different addresses and retain the mean source pigment within 24 RGB levels per channel across all four samples. Each uses a different principal foreground from its parent.
- Before the selected patch fills the view, the rendered pixels match the corresponding **crop of the original painting**; the compositor requests no child then. The final handoff matches one whole rendered child image. Reversing an in-progress transition restores the same frame pixels.
- The actual two-pointer pinch, wheel, Drift, menu, share link, Home and hide-control handlers run in a 390 × 844 DOM fixture with a real Canvas2D rasterizer and main-thread fallback. The opening returns with the same pixel samples after a round trip.
- Route tests travel **2,048 levels out and back**, and **2,048 levels in and back**, with a lightweight material provider. They test the absence of a depth cliff and exact route retracing, not the wall-clock performance of rendering four thousand large paintings.
- View serialization round-trips a selected detail, fractional progress, a branch and a negative-level natural return path. Selecting a different nearby point changes the route.
- Additional tests cover deterministic image pixels, 2,000 base material plans and the completeness and provenance of every shipped pigment and preview atlas cell.

**Limits:** A physical iPhone/Android device, hardware-specific frame rate and cross-browser bit-for-bit color equivalence were not tested. The atlas has no designated terminal painting, but a finite collection of original art materials, physical memory and browser limits on the length of shareable links.
