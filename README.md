# Ground Fault

A pause-and-plan tactical squad game in a neon city. Draw routes for four elemental fighters, stack on doors, set go-codes, press play and live with what you missed.

The campaign runs twelve nights. You run a private crew and the city guard, bid against rival firms, fight in the Ring League, train and recruit people, and find out who buried your old team.

## Play it

There is no build step.

1. Open a terminal in this folder.
2. Run `python3 -m http.server 8000`.
3. Open `http://localhost:8000` in a browser.

It needs an internet connection the first time, for three.js and the fonts. Progress is saved in the browser.

## Where things live

| File | What to change there |
| --- | --- |
| `story.js` | Story scenes, choices, endings, contracts, recruits, two campaign maps |
| `banter.js` | What people shout, chat about and say at supper |
| `people.js` | Clothes, faces, habits, portraits |
| `places.js` | Pixel backdrops and the city skyline |
| `data.js` | Missions, maps, fighters, abilities, enemies |
| `campaign.js` | Money, honor, safety, economy, rivals, injuries, trust |
| `hq.js` | Campaign screens |
| `ui.js` | Home, briefing, mission controls, debrief |
| `sim.js` | Core simulation: sight, movement orders, damage, enemy behaviour |
| `tactics.js`, `motion.js`, `arts.js`, `watch.js`, `locks.js` | Combos, movement, close combat, cover and peeking, locked doors |
| `traits.js`, `elite.js` | Element strengths and shields, enemy shapers |
| `zones.js`, `arena.js` | Zone control, Ring League, generator defence |
| `view3.js`, `kit.js`, `fighter.js`, `render.js`, `body.js` | 3D view, materials, characters, effects |

Scripts load in the order listed in `index.html`, and that order matters.

## Built with

Plain JavaScript, Canvas and [three.js](https://threejs.org) 0.149.0.
