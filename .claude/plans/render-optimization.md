# Rendering optimization plan

Goal: hold 60 fps on weak machines (old Macs, phones, software-rendered canvas)
without changing how the game looks or plays.

## Rules for every step

- Drawing never changes game state (CLAUDE.md, section Lockstep).
  Caches live in render-only variables, never on game objects that are saved.
- Build every cache at `RENDER_SCALE` (js/graphics-render.js, top). Then a later scale change
  only needs the caches cleared.
- Measure before and after each step. Test scripts stay out of the repo.
- Keep the look. Compare screenshots in Level 0, Poolrooms, Level Fun and the base.

## How to measure

Time `draw()` in a headless browser and force each frame to finish with
`ctx.getImageData(0,0,1,1)` after it. Without that call only the JS side is
measured (0.2 to 0.6 ms), not the pixel work. Use the same zone, position and
explored area for every run. Software raster exaggerates pixel cost, so check
the real hardware (a current PC, an old Mac, a phone) before the big steps.

## Done (quick wins)

Milliseconds per frame, software raster, forced finish:

| Zone      | Before   | After |
|-----------|----------|-------|
| Level 0   | 17 to 20 | 10.2  |
| Poolrooms | 6.8      | 1.8   |
| Base      | 11.6     | 11.1  |
| Level Fun | 1.1      | 0.9   |

- Tile textures are pre-scaled once per variant (`tileSprite`).
- Flashlight and haze draw into a quarter-size light buffer (`drawLevel0Light`).
- The HD tint is a CSS layer (`#hdTint`). The HUD has no backdrop blur.
- The world is reused for 4 of 5 frames under covering panels (`worldSnap`).
- The map redraws only when its content changes. Menu and intro draw once.
- Drawing no longer writes NPC names.

## Next steps, in order

### 1. Chunked world cache (biggest win)

Replace the per-frame tile loop with cached chunks of 8x8 tiles in world coordinates.

- One canvas per chunk: 8 x 40 x `RENDER_SCALE` px square (640 px at 2x, 1.6 MB).
- A chunk holds everything static under the characters:
  - floor and walls
  - fog-of-war fills
  - tile details (`drawLevel0Detail`)
  - zone overlays (`level0Zones`)
  - pool stairs and edges
  - Outpost Beta walls
  - Fun palette
  - pitfall markers
  - world texts
- A per-frame pass copies up to 12 visible chunks 1:1 to the screen.
- Build chunks on first sight. Keep at most 16 (oldest dropped). Clear all on zone change.
- Invalidate, checked by object identity in `draw()`:
  - the map rows array changes (new sector, pool shift, load, new game)
  - the explored set object changes (load, new game)
  - zone change, texture ready, render scale change
- Fog reveal: repaint only the newly explored tiles inside their chunk, clipped.
  Detect it render-side: compare the explored set size in `draw()` and repaint
  the visible chunks' changed tiles. No change to simulation code.
- Keep paint order: fog colour under the zone tint, details over the floor.
- Keep the Smiler and other entities above the cache. Dark zones stay as they
  are (sprites), so the Smiler stays hidden in them.
- Expected: Level 0 world layer from 4 to 6 paints per pixel down to one copy,
  about 6 to 9 ms of the remaining 10 ms. Poolrooms about half of 1.8 ms.
- Risk: medium (stale chunks after load, chunk-border clipping). Memory: 26 MB at 2x, 6.5 MB at 1x.

### 2. Bake the base

The base (11.1 ms) redraws static things every frame:

- room tints and labels (one full-screen blend)
- static furniture from many rectangles
- door floor tiles
- the parked garage kart

Bake them into the chunk cache from step 1, which replaces the 1x `baseFloorLayer`.

- Stay dynamic: PC screens, TV, console, radio, door leaves, library entrance, oil change.
- `drawBaseProps` needs a target context parameter like `drawBaseTile`.
- Invalidate: never (map and props are constants), only render scale.
- Expected: a large part of the base's 11 ms. Risk low.

### 3. Adaptive render scale

- Match the screen: scale = displayed canvas width x `devicePixelRatio` / 800,
  in steps of 1, 1.5 or 2, so tiles stay whole pixels (40, 60, 80).
- Slow-frame fallback: step down when frames stay over budget for about 2 s,
  step up when clearly fast again. Leave a gap between the two thresholds.
- On change: set canvas size, re-apply the transform, clear all render caches.
- At 1.5x round the camera to device pixels, or tile seams appear.
- Optional setting next to the HD toggle: Auto, High, Normal.
- Expected: Level 0 at 1x was 7.9 ms before the quick wins; it multiplies all other savings.

### 4. Cheaper UI layer

- Cache wrapped text: `wrapText` and `readerPages` re-wrap every frame
  (the reader measures every word every frame).
- Cache `level0ExploredPct()` by explored count. It splits every tile key per frame
  while the stats page or terminal is open.
- Write HUD and profile DOM values only when they change (`syncProfileUI`).
  Animate the HUD bars with `transform: scaleX` instead of a width transition.
- Pre-render item icons per kind and size (hotbar, inventory, storage, world).
- Optional: a second canvas for the UI, redrawn only when its content changes.
  Only worth it after steps 1 to 3.

### 5. Entities (small)

- Cull off-screen NPCs before building the entity list (base has 19 NPCs).
- `nearest()`, `activePickups()` and `BASE_PROPS.filter(x=>x.rest)` allocate every
  frame. Cache or loop without copies.
- Bacteria: cull off-screen, build its gradient once, draw the 16 tendrils as
  4 paths (width and colour depend only on `i%4`).
- Pre-render the golf kart (with and without passenger) and draw it rotated.
- Character sprite sheets: only if a measurement after the steps above still shows sprites.

### 6. Small extras

- `getContext('2d',{alpha:false})` and fill the background instead of `clearRect`.
- Merge the base night tint into the chunk pass or a CSS layer like the HD tint.
- Cull world texts that are far off screen (obsolete after step 1).

## Not recommended

- OffscreenCanvas in a worker: the draw code reads game state directly, and old Safari lacks it.
- `desynchronized: true`: Chromium only, may tear, does not lower cost.
- One canvas for a whole level: Level 0 at 2x is about 85 MB and grows with every sector.
