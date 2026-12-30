# BACKROOMS: M.E.G.

Browser survival RPG. No build step, no dependencies.
Game text and code comments are German.
`.claude/plans/update-N.md` files list the tasks, priorities and report format of an update.

## Layout

- `BACKROOMS_MEG.html`: markup. It loads the game scripts in order.
- `js/`: the game script, in 13 files (see below).
- `index.html`: redirect to the game, for web hosting. Nothing else goes in it.
- `style.css`: the only stylesheet.
- `assets/`: music (`.mp3`) and textures (`.webp`).
- `LICENSE`: AGPL-3.0-or-later. New files fall under it too.

## Game script files

Load order, as in the HTML. The first seven run in ticks, the last six in frames.
Each file has sections; grep the `/* UPPERCASE TITLE */` headers.

- `game-engine.js`: tick clock, sim random numbers, math, `simStep()`, `advanceSim()`,
  command queue, save and load, `bootGame()`, new game.
- `world.js`: maps and their generation, base layout, furniture, darkness (`darkKindAt()`), fog and field-of-view fog
  (`updateFov()`, `fovVisible`), collision, pathfinding, vent hatches, field team spots,
  level changes, area names.
  Scale: one tile is 1 m (`M_PER_TILE`).
- `characters.js`: NPC data, routines and AI, Markus, Bacteria, Smiler, Poolrooms entity, Partygoer, NPC talk.
- `player.js`: player state, `move()` and speeds, survival, sleep, shout and horn, interactions,
  doors, terminal, pitfalls, furniture use (`PROP_ACTIONS`), room radio, reading.
- `player-items.js`: item definitions, inventory, hotbar, equipment, storage, canteen, meals,
  pickups, item use, radio call.
- `player-commands.js`: command handlers (`runCommand()`), keyboard and mouse, drag and drop,
  world map clicks.
- `story.js`: missions, ranks, side quests, messages, field team reports, dialog logic (`DIALOGS`),
  random events.
- `graphics-render.js`: canvas, textures, `draw()` and `drawWorld()`, speech bubbles, prompts,
  camera, frame loop `loop()` and FPS display. First of the drawing files: the others use its canvas.
- `graphics-figures.js`: people and creature sprites, palette, lying and sleeping figures,
  item icons, field teams.
- `graphics-world.js`: doors, floors, furniture, tile layers, Level 0, Poolrooms and Level Fun
  scenery, neon, darkness, vents, atmosphere.
- `graphics-fov.js`: field-of-view light and shade, sound marks, simple fog.
- `audio.js`: audio context, music, Comfort Chain, sound effects (`playSfx()`), ambient sounds.
  Loads before `interface.js`: the save loads there and sets the sound settings.
- `interface.js`: DOM HUD, canvas windows (inventory, storage, terminal, stats, mission log,
  dialog, report, world map), minimap, overlays, the game start
  (calls `bootGame()`), main menu, settings, DOM listeners that queue commands, touch.
  It requests the first frame.

## Working on the code

- The files are classic scripts. They share one global scope.
  Read large files with offset and limit.
- Ticks and frames stay apart. Sim code goes to the tick files, drawing to the `graphics-*.js` files or `interface.js`.
  Sim code calls `playSfx()` and `startMusicForZone()`; `audio.js` never changes game state.
  Drawing never changes game state. Sim code never draws to the canvas.
  Known debt: sim code still writes HUD text to the DOM (`msg`, `area`, `syncProfileUI()`).
- No ES modules and no wrapper function: `type="module"` fails on `file://`.
- Code that runs at load time may only use functions and variables of its own file or earlier files.
  Function bodies that run later (ticks, events) may use any file.
- A new file goes into the `<script>` list of the HTML, at its place in the load order.
- Script sections start with `/* UPPERCASE TITLE */` comments. Grep them to find your way.
- The game must run from disk (`file://`) and from a static host (GitHub Pages).
  Load assets by relative, case-exact path with `new Image()` or `new Audio()`.
  `fetch()` and XHR fail on `file://`.

## Lockstep

The game runs as a deterministic lockstep, ready for multiplayer.
The simulation advances in fixed 60 Hz ticks (`simStep()`). Drawing (`draw()`) is separate.
The same save plus the same commands gives the same game on every machine.
New code must keep it that way:

- Input reaches the game only as commands.
  DOM handlers call `queueCommand()`. `runCommand()` applies them at the start of a tick.
  Menu buttons too: `start`, `pause`, `reset` (seeds, `events` and `fov` travel in the command), `events`, `fov`,
  `canteen`, `canteenClose`. `start` closes all windows: open windows are not in the save.
- The save holds the whole sim state (`simState`): runtime fields of characters and doors,
  timers, held keys. A new sim variable goes into `simStateForSave()` and `loadSimState()`,
  a new runtime field of a character into `ENTITY_FIELDS`. Static data (names, schedules) stays out.
  Replaying a save with the same commands must give the same state, variable by variable.
- Text input (`prompt`) happens in the DOM handler. The text travels in the command.
- Random numbers in game logic: `simRand()`. `Math.random()` only for sound and visuals.
- Time in game logic: `TICK_MS`, `simTick`, `simNow()`.
  Never `performance.now()` or `Date.now()`.
- Distances: `hyp(x,y)`, never `Math.hypot`.
  No `Math.sin`, `cos`, `atan2`, `exp` or `pow` in game logic. Browsers round them differently.
- Game logic never reads the camera (`camX`, `camY`), the DOM or local settings.
  `eventsEnabled` and `fovFog` are the two settings that change the game. They also travel as commands.
- The simulation pauses while the main menu or the intro is open.

## Keep it lean

- Keep features and code lean. No over-engineering.
- No frameworks, build tools, CI or test suites in this repo.
- Test a new feature once in a browser. Test scripts stay out of the repo.
- Keep `assets/` flat and small enough to manage by hand. No base64 assets in the code.
- Commit text files with LF line endings.

## Encoding

All source files (HTML, CSS, JS, docs) are plain ASCII, which is also valid UTF-8.
German umlauts and other special characters are always encoded. This is a repo rule.
Only the owner's plan files in `.claude/plans/` keep their original text.

- HTML text: named entities (`&auml;`, `&uuml;`, `&szlig;`, `&mdash;`, `&middot;`).
  Characters without a name use numeric references (`&#x1F357;`).
- Script strings (`js/*.js`): `\uXXXX` escapes (UTF-16 code units, emoji as surrogate pairs).
- CSS strings, if any: `\XXXX` escapes.
- Comments, commit messages and docs: write ae, oe, ue, ss.
- Check: `LC_ALL=C grep -n '[^ -~]' <file>` must print nothing.
  Tabs count as hits. Indent with spaces.

## Markup

- HTML, CSS and JS are indented by 2 spaces. HTML and CSS stay valid.
- No `style` attributes in the markup. Styles go to `style.css`.
- Element ids use only letters, digits, `-` and `_`.
  NPC location ids are `loc_` plus the NPC name.
  Each run of other characters becomes one `_` (`loc_Dr_Weber`).
  The script builds the same id, so change both together.

## Level design and atmosphere

The Backrooms should feel spacious, uncanny and recognizable. Empty space is intentional.
Do not fill every room with furniture, props, decorations, loot or points of interest.

- Preserve each level's established identity, layout style, palette and atmosphere.
- Level 0 stays mostly empty: broad carpeted areas, repeating yellow rooms and only occasional objects.
- Poolrooms stay open and aquatic: water, tile, reflections and large quiet spaces take priority over clutter.
- Level Fun may be colorful and unusual, but its decorations should still have breathing room.
- Distorted or uncanny furniture is welcome as a rare visual accent. Do not cluster many warped objects together or make them the dominant look.
- Distribute new props sparingly and vary their placement. Keep corridors, doorways, routes and sightlines clear.
- New rooms and props must fit the level rather than impose one shared visual theme on every level.
- Before adding content, inspect the existing map generation, furniture, textures and Claude's previous additions. Extend what is already there; do not duplicate or casually replace it.
- Prefer a few memorable details over lots of generic clutter. If an addition makes an area feel crowded, reduce it or leave more empty space.
- Keep performance in mind: use deterministic placement and lightweight rendering where appropriate.

When unsure, choose restraint. The goal is not to decorate every empty tile; the goal is to make the emptiness feel deliberate.

## Owner rules

- Read the code and plan before changing it. Work by priority.
- Build on the existing code. No rewrite from scratch.
- Never remove existing features.
- No needless restructuring. No rollback to older versions.
- No placeholders. No features that only look real.
- Every item needs a real function.
- No duplicate NPCs, items or systems.
- Keep the story and missions. Add to them, never overwrite them.
- Keep NPC daily routines and work areas (Miller, Hayes, Dr. Weber).
- Keep the Leon backstory. Never reset the trust system (`leonBond`, `leonMemoryFlags`).
- Music: never more than one instance at a time. Keep the Comfort Chain logic for Level 0.
- No furniture in walls or walkways.
- No spawn points in walls or furniture.
- NPCs never get stuck in walls or furniture.
- Enemies never spawn on the player or an NPC. No endless spawns. No double respawn timers.
- Keep survival balance. No harsh stat decay.
- Music or visual tweaks alone are not an update. Ship real features.
- Do not stop after the first feature.

## Save system

Highest priority. Saves of the current format must always keep loading.
There is no migration code for older formats.

- Storage goes through `safeGetItem`, `safeSetItem`, `safeRemoveItem`.
  They fall back to memory where `localStorage` is blocked.
- Current key: `SAVE_KEY`.
- `save()` writes the save format version `v` (`SAVE_V`) and the map version `mapV` (`MAP_V`).
  `loadSave()` rejects any other version. The raw data goes to a backup key and the game starts fresh.
- A new field goes into `save()` and into `loadSave()`,
  and into the reset function next to its declaration (`resetWorldState()`, `resetPlayerState()`,
  `resetNpcState()`, `resetItemState()`, `resetStoryState()`). A new game must not keep old state.
  In `loadSave()`, check its type and keep a default.
  Follow the existing `typeof s.x==='number'` checks.
- Item and quest state loads in `loadSaveItemsAndQuests()`. Each part runs in `loadPart()`,
  so one bad field cannot break the whole load.
- Changing `SAVE_KEY`, `SAVE_V` or `MAP_V` drops every existing save. Ask the owner first.
- Never overwrite old saves automatically. Keep a backup.
- A load error must never delete or overwrite data.

## Testing

No automated tests. Open the HTML file in a browser and play.
Watch the browser console for errors.

Check: start menu, new game, load an existing save, movement, NPC movement, interactions,
inventory, storage, dropping and picking up items, Markus and Bacteria, respawn, survival,
missions, level change, audio, save and load.

Never invent test results. Say what was not tested.

## Git

- Commit a working state before larger changes.
- Never commit unfinished or broken changes.
- Write clear commit messages.
- Never overwrite a working version without a fallback.
- File names carry no version.
  The game version (0.18.5) is in `<title>`, the header tag and the main menu tag.
  It matches the release tag (`v0.18.5`). The save format has its own version `v` (2.6).
