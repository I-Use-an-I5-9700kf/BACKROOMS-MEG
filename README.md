# BACKROOMS: M.E.G.

A Backrooms survival RPG that runs in the browser.
You play Jonas, a recruit of the Major Explorer Group (M.E.G.).
The game text is German.

## Play

Live game: https://i-use-an-i5-9700kf.github.io/BACKROOMS-MEG/

Or open `BACKROOMS_MEG.html` in a browser.
No install, no server, no build step.
Keep `js/`, `style.css` and `assets/` next to the HTML file.
It also runs on any static web host, such as GitHub Pages.

## Controls

- WASD or arrow keys: walk (Shift: run; in the golf kart: full speed)
- E: talk, doors, items, storage, computers, sleep, golf kart
- H: shout, or honk in the golf kart
- I: inventory (F equip, Q drop, R sort, X inspect, M move)
- J: missions (Tab: side tasks)
- M: map with your own markers (Level 0, Level 37, Level Fun)
- K: statistics
- V or N: messages (needs the radio)
- 1-3: hotbar slot
- F3: FPS display
- Esc: menu

On phones and tablets, touch buttons appear below the game.
The "Vollbild" button switches to fullscreen.

## Exploring

In the Backrooms you only discover what you see.
You see far ahead and less to the sides.
Walls block your view and cast shadows, so look around corners.
What you look away from fades out slowly.
The setting "Sichtfeld-Nebel" turns this on or off (default on).
A change takes effect after your next finished mission, back in the base.

## Files

- `BACKROOMS_MEG.html`: the game page
- `js/`: game code, loaded in this order (see below)
- `style.css`: stylesheet
- `index.html`: redirect for web hosting
- `assets/`: music and textures
- `.claude/plans/`: development plans
- `LICENSE`: AGPL-3.0 text

### Game code

The first seven files hold the game logic.
The last six draw the game, play its sounds and run the page.

- `game-engine.js`: fixed time steps, random numbers, commands, save and load, new game
- `world.js`: maps and level generation, base layout, darkness, fog, collision, paths, level changes
- `characters.js`: NPCs and their daily routines, Markus, the Bacteria, the Smiler, the pool entity
- `player.js`: Jonas: movement, survival, sleep, doors, traps, furniture use
- `player-items.js`: items, inventory, hotbar, equipment, storage, canteen and meals
- `player-commands.js`: keyboard and mouse input as commands, drag and drop
- `story.js`: missions, ranks, side tasks, messages, dialogs, random events
- `graphics-render.js`: canvas, camera, the frame loop and the main drawing order
- `graphics-figures.js`: people, creatures and item icons
- `graphics-world.js`: floors, walls, doors, furniture and the look of each level
- `graphics-fov.js`: field of view, fog and sound marks
- `audio.js`: music and sounds
- `interface.js`: HUD, windows, map, menus, touch controls

## Saves

The game saves to the browser's local storage.
Saves stay in that browser on that machine.
A new game keeps the last run as a backup.
The main menu can switch back to it.

## Engine

The game logic runs in fixed steps, 60 per second.
Speed is the same on every machine, whatever the frame rate.
Drawing runs apart from it, once per screen frame.
The same save plus the same inputs gives the same game.
That is the base for a later multiplayer mode.

## License

Copyright (C) 2026 the BACKROOMS: M.E.G. contributors.

This game is free software under the GNU Affero General Public License,
version 3 or any later version (AGPL-3.0-or-later).
See `LICENSE` for the full text.
If you host a changed version for others, you must offer them its source.
