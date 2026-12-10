# View modes plan

Status: built and approved by the owner after mockup rounds.

## Idea

The field-of-view fog (0.5.1) looks like a flashlight in the dark.
So the Backrooms get two view modes: one for dark areas, one for lit areas.
The mode follows where Jonas stands, not where he looks.

## Dark areas: flashlight

- The old rendering: soft light, soft shadows, long reach ahead.
- A slimmer cone: full light 40 degrees, half light 60 degrees, fully dark at 90 degrees.
- Everything is darker than in 0.5.1, the cone a little too.
- Lit areas seen before stay only a little brighter than remembered dark areas.

## Lit areas: fog

- Out of view lies a gray fog, not black and not white.
- The fog is uneven and wafts: two noise layers drift against each other and sway.
- It is thinner near Jonas and thicker in the distance.
- Remembered areas show through and keep faint outlines.
  This covers walls, special tiles, pits, items, furniture and the parked kart.
- The central 120 degrees are fully visible. The view fades out up to 200 degrees.
- Reach is 14 tiles, enough for the screen edge. Walls still block the view.

## Which areas are which

- Lit: all of Level 0 outside the dark areas, the Poolrooms and Level Fun.
- Dark zones: they follow the building. From each old zone center the darkness spreads through
  corridors and rooms until it covers about 170 tiles. Their edges are soft.
- Dark rooms: small rooms behind one door, set into solid rock next to a corridor.
  Five in the base map, two per added sector. Their edges are hard.
- A closed door blocks the view. It opens while Jonas stands on it or right next to it.
- Stepping into a dark zone turns everything dark over about half a second.
  At doors and in dark rooms the switch takes about 0.1 s.
- The darkness follows from the map alone, so older saves get it too.
  Old maps without doors get the same rooms on load.

## Game logic

- Explored tiles follow the mode of Jonas' tile, so exploring in the light is faster.
- Saves do not change.

## Cost

- The fog is computed on a 2 x 2 cell grid and smoothed at game resolution.
- Software rendering in Edge: 6.6 ms lit and 7.0 ms dark per frame, against 7.8 and 8.5 ms in 0.5.2.
