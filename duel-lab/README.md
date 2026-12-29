# Ground Fault · Duel Lab

Open index.html directly or serve this directory as static files. Three.js r149 and its MIT licence are bundled. No network requests, accounts, builds or campaign saves are needed. The duel and squad experiments live entirely in this directory.

## Direct duel

The first view is Classic. The defender automatically covers the front until stamina runs out. Directional requires matching the attack lane. In both, start a matching heavy in the last nine simulation frames to parry. A distant heavy launches a moving elemental wave. A close heavy kicks. Move forward before attacking to increase reach, momentum and guard pressure. Standing still restores energy. The thin white bar shows stamina.

|Action|Player 1|Local player 2|
|---|---|---|
|Move|WASD|Arrow keys|
|Stance|J K L|1 2 3|
|Light|U or left click|4|
|Heavy / parry|I or right click|5|
|Cancel heavy|E or O|6|
|Dash|Space|Shift|

Player 2 uses the number row or number pad. Enter starts or pauses. R restarts. Use the touch stick and action pad on phones. Local 2P requires a keyboard. Watch CPU runs both AI controllers. Training adds speed vectors, phase labels, frame counts, foot contact markers and a live FPS meter. The last millisecond figure covers simulation and draw submission, not display latency.

Combat advances at 60 fixed steps per simulated second. The 96 × 96 Eulerian field runs at 30 Hz using semi-Lagrangian advection and eight pressure iterations. It couples velocity and dye back to movement. The effect is an approximate shallow planar current, not a full liquid volume. Rendering uses instanced Three.js meshes, procedural joint targets and a WebGL2 floor shader. A canvas fallback draws the same pose points without WebGL. Frame rate depends on the browser and device. The loop caps backlog after long stalls.

## Squad lab

Open squad.html to run the independent squad AI, compare terrains, change orders, test outnumbered fights and review replays. It shares the new pose solver but retains its own 40 Hz tactical rules, directional controls and element abilities. The gate limits entry to a single file. Retry keeps the seed. New seed varies the random sequence.

## Verification

Run these from the duel-lab directory with Node, without installing packages.

- node combat.test.cjs tests guard timing, counter windows, deflection, cancels, impulse, floor interaction, planted feet and two CPU matches. Its benchmark excludes screen rendering.
- node test.cjs --balance runs squad match checks and compares 20 seeds per terrain and team size with Earth on Counter against a Fire-led team.

No changes to the campaign or Dry Dock are required.
