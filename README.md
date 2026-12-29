# Ground Fault

A pause-and-plan tactical squad game in a neon city. Draw routes for your squad, stack on doors, set go-codes, press play and live with what you missed.

The campaign runs twelve nights. You start alone, build a family firm that runs the city guard, bid against rival firms, climb a league that carries on with or without you, buy gear, market yourself, and find out who else signed the order that killed your old team.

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
| `saga.js`, `arcs.js`, `spar.js` | The family story, a different version for each Chief element, and the fight with Maren |
| `chief.js` | Which of the Chief's lines are spoken, and which face goes with each one |
| `bell.js` | Connie Bell: her scenes, the night she is paid to stop you, hiring her |
| `look.css` | Colours, type and layout for every screen |
| `port.js`, `recon.js` | City map tab, and what the briefing shows you before a job |
| `banter.js` | What people shout, chat about and say at supper |
| `people.js` | Clothes, habits, how portraits are framed |
| `faces/` | Portraits. `name.webp` has a background, `name-cut.webp` is cut out |
| `places.js` | Pixel backdrops and the city skyline |
| `data.js` | Missions, maps, fighters, abilities, enemies |
| `campaign.js` | Money, honor, safety, economy, rivals, injuries, trust, league results |
| `firm.js` | Upgrades and prices, league crews, pit fighters, personality, marketing lessons |
| `gear.js` | Element gear, things to throw, the newer moves, fighters with no element, room size |
| `pit.js`, `pitview.js` | The live pit fight: rules and brain, then the 3D room, keys and screens. `hq.js` opens it for pit jobs |
| `hq.js` | Campaign screens |
| `ui.js` | Home, briefing, mission controls, debrief |
| `sim.js` | Core simulation: sight, movement orders, damage, enemy behaviour |
| `tactics.js`, `motion.js`, `arts.js`, `watch.js`, `locks.js` | Combos, movement, close combat, cover and peeking, locked doors |
| `bout.js` | Close fights in missions, using the pit's rules. Player orders become jobs (hold, out, cover). Which missions use it, and all the numbers, are in `BOUT` at the top |
| `styles.js` | How each element fights on its own, jobs (hold, out, cover), and the Duel Lab's rules. Used by missions and the lab. The lab screen is in `pitview.js` |
| `clans.js` | How each clan fights up close (`CLANF`), team follow-ups and the Relay order (`FOLLOW`), and how the clans are evened out (`FIT`) |
| `engage.js` | What being engaged means in missions (`ENGAGE`): fight, break away, cover, then the order. Rivals who come to you, who gets called in, and what there is to bend nearby |
| `rivals.js` | How rivals think in missions (`RMIND`): their clan's way of fighting, regrouping, getting a hurt friend out, two on one, and named rivals who learn whoever keeps going at them. `RMIND.from` says how sharp a crew must be for each. `RMIND.on = false` turns it all off |
| `forms.js` | How each element bends and moves up close, posed by hand: water from Tai Chi, earth from Hung Gar, fire from Northern Shaolin, air from Baguazhang. `where` decides if it shows only in the Duel Lab or everywhere. M turns it off in the lab. Only looks |
| `elements.js` | What a bend looks like, in the lab, the pit and missions: one solid shape that gathers in the hands, leaves on the push and is gone in about a quarter second, with only a flat mark left on the floor. `ELEM.on = false` brings the old shapes back. Only looks |
| `cinema.js` | The Cinematic mission camera (Z): low and side on, stays with one fight, lifts and widens when you pause to plan |
| `mocap.js` | Moves captured from real fighters (Rokoko's free fight pack, cut down and fitted to our skeleton): quick strikes, heavies, knockouts, and weight shifts over each element's stance. Lab, pit and close fights in missions. TOUCH stops fists and feet on the body they hit and folds the person hit away from the blow. Only looks: none of it changes who gets hit |
| `gunmen.js` | Ordinary gunmen: elemental tools, rolling clear, pinning and flanking, how smart they are |
| `close.js` | Martial artists on both sides: swordsmen, staff, sticks, chain. Also how slowly missions run |
| `stakes.js` | Being pinned, sound rings, weather that comes from the campaign |
| `bend.js` | Drag bending, stream fusions, barriers, dash, field conditions, Endless Gauntlet |
| `breath.js` | Stamina, Winded, cooldowns and the waiting rule for bends, dashes and abilities. All the numbers are in `TIRE` at the top |
| `duel.js` | Breathers, surprise hits, sentries, people diving for cover, snipers. Shots before a rest are in `CLIP` at the top, the sniper's numbers are in `SNIPE` |
| `street.js` | Crew size limits per job, retainers, raids, injuries, and why people leave |
| `turf.js` | When you become a clan, who holds each area of the city, and sending a crew without you. Numbers are in `CLANR` at the top |
| `lead.js` | How a crew sent without you plays the real mission, and the short report afterwards |
| `wild.js`, `wildview.js` | Outdoors: reeds, trees that fall, boulders that roll, ice bridges, braziers, darkness, and props that fit each place. The top of `wild.js` lists the map letters |
| `feel.js` | Hit pauses, shake, slow motion on the last enemy, footsteps, and smooth drawing between steps |
| `clear.js`, `duelview.js` | What the mouse shows, sentry lines, the sniper's aim, and the one label each person gets |
| `clean.js`, `arms.js` | Labels and attack markers in missions, weapons people carry |
| `blast.js` | How fire and wind look, plus flat fallbacks for water and stone |
| `solid.js` | Water, stone and ice as real 3D objects in the room |
| `plays.js` | Lessons from strategy and communication books, in the Firm tab |
| `pitbody.js`, `pitfx.js` | Pit fighter bodies and pit effects |
| `traits.js`, `elite.js` | Element strengths and shields, enemy shapers |
| `zones.js`, `arena.js` | Zone control, Ring League, generator defence |
| `chunky.js` | The low-poly bodies, and the outline colour for each side |
| `masks.js` | Masks, hoods, helmets, hair, and who wears what |
| `cloaks.js`, `cloth.js` | Clan cloaks and marks, and how the cloth moves |
| `view3.js`, `kit.js`, `fighter.js`, `render.js`, `body.js` | 3D view, materials, characters, effects |

Scripts load in the order listed in `index.html`, and that order matters. Later files wrap functions from earlier ones, so do not reorder or merge them. All files share one global scope, so check that a new function or constant name is not already used in another file.

## Built with

Plain JavaScript, Canvas and [three.js](https://threejs.org) 0.149.0.
