# Ground Fault · Duel Lab

Open index.html directly or serve this directory as static files. Three.js r149 and its MIT licence are bundled. No network requests, accounts, builds or campaign saves are needed. The duel and squad experiments live entirely in this directory.

## Direct duel

Your fighter guards automatically when facing a threat with enough stamina. A timed reversal turns away a strike or returns a wave. A hip throw beats an ordinary guard. Use a step to evade or cancel a bend. Stand still between exchanges to regain stamina.

| Action | Player 1 | Local player 2 |
|---|---|---|
| Move | WASD | Arrow keys |
| Step | Space | Shift |
| Strike | U or left click | 4 |
| Bend | I or right click | 5 |
| Hip throw | J | 1 |
| Reverse | K | 2 |
| Feint | E or O | 6 |

Strike selects an elbow, sweep or side kick by distance. Water draws an opponent into throwing range. Fire uses a turning kick and drains stamina with heat on a clean hit. Air spins through a wide arc to push opponents back. Earth stomps, draining guard and knocking exposed fighters down.

Player 2 uses the number row or number pad. Enter starts or pauses. R restarts. Use the touch stick and action pad on phones. Local 2P requires a keyboard. Watch CPU runs both AI controllers. Training adds speed vectors, phase labels, frame counts, foot contact markers and a live FPS meter. The last millisecond figure covers simulation and draw submission, not display latency.

Combat advances at 60 fixed steps per simulated second. The 96 × 96 Eulerian field runs at 30 Hz using semi-Lagrangian advection and eight pressure iterations. It couples velocity and dye back to movement. The effect is an approximate shallow planar current, not a full liquid volume. Rendering uses instanced Three.js meshes, procedural joint targets and a WebGL2 floor shader. A canvas fallback draws the same pose points without WebGL. Frame rate depends on the browser and device. The loop caps backlog after long stalls.

## Squad lab

Open squad.html to run the independent squad AI, compare terrains, change orders, test outnumbered fights and review replays. It shares the new pose solver but retains its own 40 Hz tactical rules, automatic bending and element abilities. The gate limits entry to a single file. Retry keeps the seed. New seed varies the random sequence.

## Verification

Run these from the duel-lab directory with Node, without installing packages.

- node combat.test.cjs tests guard timing, counter windows, deflection, cancels, impulse, floor interaction, planted feet and two CPU matches. It also verifies a Tide Pull into a hip throw.
- node test.cjs --balance runs squad match checks and compares 20 seeds per terrain and team size with Earth on Counter against a Fire-led team.

No changes to the campaign or Dry Dock are required.

## Elemental styles

Each style has its own idle posture, turn/spacing preferences and cast signature. Water gathers a looping wave; Fire uses ranged spears and close crescents; Earth sends a fissure that raises short-lived projectile-blocking pillars; Air grows a curved vortex. Squad Lab runs a lower-resolution shared current field at 20 Hz and stores reduced-rate dye snapshots for replay. Allies can still be hit if they step into a live cast; squad casters check their lane before winding up and again before release.

Run `node elemental.test.cjs` for targeted signature, cover and silhouette checks.

## Crisp contact pass
- Ranged-first positioning, but retained close strikes, kicks, and Water pull. Fluid never damages HP; it remains a visual field with subtle movement influence.
- Fixed-tick active sectors and swept projectile capsules, explicit state labels, directional held guard (G, P2 3), 150 ms parry (K, P2 2 or heavy while guarding), startup counter damage 1.3×. H toggles debug geometry.
- Hit stop targets 60/90/110 ms, quantized by the fixed-tick simulation in headless tests; live render holds use millisecond targets. Impact rings, shadows, directional shake and synthesized contact sounds; mobile guard button.
- The actual mission game was reviewed on main, Dry Dock 9. It has different movement/roles, bend/guard order and a different H binding (Hold); this lab is deliberately not injected into mission maps. Port improvements selectively into mission simulation, not by replacing its engine.
- `node contact.test.cjs`, `node combat.test.cjs`, `node elemental.test.cjs`, `node test.cjs`.
