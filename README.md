[![Infinite Canvas. Into any brushstroke. Beyond every frame.](dist/assets/hero.jpg)](https://infinite-canvas.benclawbot.chatgpt.site)

# Infinite Canvas

An open-ended oil-painting explorer. Look at the water just beyond the sailboat: **one blue-and-gold brushstroke already contains a tiny Venetian canal**. Zoom toward it. Its broken bristles, the gondolas inside it and the river around it all grow together. Eventually the edge of the stroke is behind you and the entire view is Venice. Zoom back and the same buildings shrink into the same mark.

[**Open the public painting**](https://infinite-canvas.benclawbot.chatgpt.site) · [**Watch the actual seven-second zoom and return**](docs/brushstroke-zoom.mp4) · [GitHub](https://github.com/benclawbot/infinite-canvas) · [Credits](docs/CREDITS.md)

[![One canal brushstroke at nine magnifications, with four native-size detail crops](docs/detail-journeys.jpg)](docs/detail-journeys.jpg)

## Explore

- **Wheel or pinch over a detail.** The large painted stroke offers a legible place to start. Aim elsewhere to develop a much finer, anchored stroke at that exact location. Nothing requires finding a hidden hotspot.
- **Tap a featured stroke** to approach it, or double-tap another point. Drag to reframe while approaching. The **+** control and **Drift** can follow the featured stroke for you. **−** goes back; keep zooming out past the opening to find a wider painting.
- Keyboard: **+ / −**, arrow keys to reframe, **D** to drift, **H** to hide the interface, **Home** to return. The studio menu offers a different seed, permalink, fullscreen, credits and a clean view.
- No accounts, paid API calls, runtime dependencies or inference server. The whole horizontal work stays visible in a portrait phone viewport. Browser memory, resolution and URL lengths are finite even though the generator has no designated first or final level.

## How it works

1. A deterministic material study of each world supplies a **local pigment sample, a 13 × 13 color field, edge direction, and silhouette**. The entered point and seed select a new composition. Other than the deliberately composed opening canal, the generator fits alternate candidates to the local paint. V5 separates subject choice from color matching: sixteen distinct subjects are available and the last eight subjects on that branch are excluded. A matched pigment perimeter integrates the tiny scene, while the interior has room for its own colors.
2. The next world occupies an **irregular, bristled patch in physical scene coordinates**. Its perimeter inherits the surrounding colors without fading the whole view. The scene already exists inside the stroke; the camera uses one continuous geometric transform, rather than swapping slides or animating a center mask.
3. The child contains its own finer stroke. A hierarchy of **world-anchored pigment filaments** supplies progressively finer shades and ridges as areas enlarge. Their positions and directions do not change with the clock. A worker prepares higher-resolution artwork, with a bounded main-thread fallback. Some source motifs can still look soft or painterly; this isn't unlimited photographic resolution.
4. Reversible local coordinates keep the camera near the current world instead of accumulating an enormous global scale. New outer paintings have the known inner artwork painted into their principal stroke, so you can continue past the original seed in either direction.
5. The rendering combines **27 licensed, cropped or masked pigment fragments from 17 public-domain museum paintings**, local remapping, compositional variations, colors, lighting and original mark-making. The material library is finite; a source motif can return after the eight-subject exclusion window, in a newly seeded composition. No generative service or external image requests run during exploration. [Artwork attribution and official records](docs/CREDITS.md).

[Tests and native-size image measurements](docs/QA.md) · [Blue sky branch](docs/blue-detail.jpg) · [Ochre hillside branch](docs/ochre-detail.jpg) · [Portrait canvas fixture](docs/portrait-view.jpg).

## Run or reproduce

Serve the buildless `dist/` directory from a static web server:

```sh
python3 -m http.server 8000 --directory dist
# http://localhost:8000
```

Optional release checks (Node.js, @napi-rs/canvas; movie additionally needs FFmpeg; contact sheet uses Pillow and NumPy):

```sh
npm install --no-save @napi-rs/canvas
node --test --test-concurrency=1 tests/*.test.mjs
IC_PROOF_FRAMES=/tmp/infinite-paint-frames node tools/motion.cjs
python tools/inspect_motion.py /tmp/infinite-paint-frames
node tools/progression.cjs
```

`dist/strokes.mjs` defines stroke geometry; `atelier.mjs` paints registered child worlds; `pigment-detail.mjs` supplies multiscale bristles; `outpaint.mjs` extends a known world into its parent; `match.mjs` reads and fits physical pigment; `journey.mjs` handles reversible deep addresses. `studio.mjs` composes landscapes from local materials. `app.mjs` and `worker.mjs` handle navigation, accessibility, caches and resolution.

**Design and implementation references, not dependencies or borrowed art:** [Cody Tarantino's Infinite Sketchbook](https://www.codytarantino.com/product-page/infinite-sketchbook-ii-early-access) for a drawing within a drawing; [Endless Paper's manual](https://endlesspaper.app/manual.html) for scale-separated drawing; [OpenSeadragon](https://github.com/openseadragon/openseadragon) for deep-zoom navigation; [Aaron Hertzmann's painterly rendering project](https://github.com/hertzmann/painterJava) for directional strokes.
