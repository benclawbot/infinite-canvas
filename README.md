[![Infinite Canvas. Into any brushstroke. Beyond every frame.](dist/assets/hero.jpg)](https://infinite-canvas.benclawbot.chatgpt.site)

# Infinite Canvas
**An endless atlas of painted landscapes, reached through the details you choose.** Aim at the blue sky and the camera first magnifies that exact patch of blue. Only once the patch fills the painting does its contour resolve into a new, blue-toned world. Aim at an ochre hillside instead and the result is different. Zoom out to reverse the transition, and keep going beyond your starting painting.

[**Explore the public painting**](https://infinite-canvas.benclawbot.chatgpt.site) · [Source on GitHub](https://github.com/benclawbot/infinite-canvas) · [Artist credits](docs/CREDITS.md)

## Four actual journeys
The small markers in the **first column of this illustration only** show where the camera was aimed. Each row follows one point through the parent → exact magnified patch → emerging contours → complete child painting. These frames come from the same compositor, seed and artwork as the live app.

[![Four brushstrokes lead to four distinct paintings: blue sky, water reflection, amber hillside and green foliage.](docs/detail-journeys.jpg)](docs/detail-journeys.jpg)

| From a blue sky mark | From an ochre hillside |
|:---:|:---:|
| ![A blue-toned mountain waterfront](docs/blue-detail.jpg) | ![An ochre classical ruin in a golden valley](docs/ochre-detail.jpg) |

## Controls
- **Scroll or pinch at a visible detail.** In and out work anywhere in the painting, not just at predetermined hotspots. Double-tap to approach. Drag during the approach to reframe.
- **+ / −** zoom at the centre; arrows reframe while zoomed. **Drift** (D) takes an automatic journey; touching the painting takes over.
- The **studio menu** offers a new random seed, return to the opening, copy a view link, fullscreen and hide controls (H). Local progress is remembered. A shared view takes priority.
- On tall phones, a subtle gallery surround keeps the **entire** horizontal painting visible at handoff, instead of cutting off both sides. Drift is off at launch. No accounts, API keys, external inference or subscriptions.

## How one mark becomes a painting
1. **Read the actual pigment.** A tight sample identifies the chosen color. A separate 13 × 13 field records the surrounding color layout, edge strengths, dominant stroke direction and silhouette. An almost-flat blue mark and a jagged green one do not choose the same family.
2. **Compose to the mark.** The artist generates six seeded landscape candidates, scores their color distribution and contour against the field, and avoids immediately recycling the parent's main foreground fragment. The chosen ridgeline is warped along the measured silhouette; local pigment transfer preserves the patch's broad shapes while retaining fine brushwork, contrast and recognizable subjects.
3. **Move, then reveal.** First the actual source patch fills the view, with no child, neighbor tiles or little pictures inserted into the original. The child then resolves **over that entire crop**, with reveal timing shaped by the original strokes. At the end it is one full painting.
4. **Keep going in either direction.** Locations are continuous to subpixel sampling precision. A signed, unbounded route stores selected coordinates and reversible parent links, not a global floating-point magnification. When there is no previously visited wider painting, the renderer creates one and matches a region of it to the known inner image. There is no programmed final inward or outward level. The physical browser, memory and maximum share-link size are finite.

A low-resolution canonical study keeps selection independent of the current display size and of asynchronous worker completion. The full-resolution painting is refined with an OffscreenCanvas worker where supported; a main-thread path is available otherwise. High-resolution image caches are bounded. Individual browsers' rasterization and display color can vary.

### Where the paint comes from
The space, choice of composition, framing, silhouette fit, lighting, pigment grade, flocks, small marks and directional bristle strokes are procedural. The artist combines **27 independently cropped or masked fragments from 17 public-domain museum paintings**, not a carousel of completed paintings. The motif library is finite; recognizable elements can recur. This is **not a text-to-image model** or an object-recognition system. [Official artwork records and attribution](docs/CREDITS.md).

## Run it
No build step, server dependency or runtime npm dependencies. Serve the site using any static HTTP server:

```sh
python3 -m http.server 8000 --directory dist
# Open http://localhost:8000/
node --test tests/*.test.mjs
```

Optional, for all pixel/input tests and for reproducing the exact frame sequence above:

```sh
npm install --no-save @napi-rs/canvas
node --test tests/*.test.mjs
node tools/sequence.cjs
```

[Verification notes and limits](docs/QA.md).

## Source guide
| File | Responsibility |
|---|---|
| `dist/match.mjs` | Exact-pigment probe, edge and contour descriptor, image fitting, guided reveal |
| `dist/journey.mjs` | Reversible arbitrary-detail paths, outward parents, shareable view state |
| `dist/atelier.mjs` | Candidate selection, matching outward detail, complete-painting compositor |
| `dist/studio.mjs` | Layered base landscapes, color, fine marks and brush renderer |
| `dist/app.mjs` · `dist/worker.mjs` | Desktop/touch gestures, controls, queue, progressive refinement |
| `dist/atlas.mjs` | Seed and arithmetic primitives; also retains the original spatial-atlas experiment |
| `dist/assets/pigments/` | Processed and attributed source fragments |
| `tools/sequence.cjs` | Render the actual four V2 journeys and two final paintings |
| `tools/study.cjs` · `tools/banner.py` | Render unconditioned source studies and typeset the opening banner |
| `research/terrain.mjs` | Earlier terrain/brush prototype, not the live compositor |

Optional source maintenance uses Python 3, Pillow and NumPy. Run `tools/museum.py` and `tools/nga.py`, then `tools/pigments.py` and `tools/credits.py`. The original scans stay in the ignored `source-material/` folder; the app needs only its own static files.

**References, not dependencies:** [OpenSeadragon](https://github.com/openseadragon/openseadragon) for deep-zoom interaction and [Aaron Hertzmann’s painterly renderer](https://github.com/hertzmann/painterJava) for directional painterly marks. The detail analysis, fitted renderer, navigation and interface here are specific to this project.
