# Ground Fault Duel Lab

This standalone experiment does not load the campaign, touch saves or modify Dry Dock. Serve the repository with python3 -m http.server 8000 and open /duel-lab/. The repository page loads Three.js r149 from jsDelivr. The private build bundles the same library.

Start a fight, choose a squad order and tap a fighter to inspect them. Try Breakout and tap a clear spot. Tap the speed button to slow the exchange. Replay and the timeline review the current run. Retry keeps the current settings and random seed. New seed changes the random sequence. Changing a setup selector starts a fresh paused match.

The bright arc faces forward, amber indicates peripheral vision and red indicates the blind side. A larger gold arc shows an incoming attack. At 60 seconds the side with higher average health leads.

Run node duel-lab/test.cjs --balance from the repository root for geometry, match and determinism checks plus 20 seeds per terrain and team size. The comparison uses Veteran Earth on Counter against a Fire-led team with no intervention. Gate attackers form a single file at the opening. The results reflect these scripted tactics and the layout, not all possible play styles.

## Directional mode

The browser starts in Directional with Auto enabled. Left, Top or Right switches your lead to manual elemental guard. Matching within 0.38 simulated seconds of contact redirects an incoming shot once. An earlier match guards at a balance cost. Manual guard disables automatic ranged casting for your lead. Other fighters continue on their orders. Tap Auto to hand back control.

Cast attacks the closest visible opponent. Top is straight and the two side lanes curve. Earth Top attempts to place cover when there is room. Switch direction once with at least 0.27 seconds of wind-up left to change form. Slip L and Slip R step relative to the fighter’s facing. Stamina, committed attacks and recovery restrict inputs. Use half speed or pause to see the timings. Changing between Classic and Directional resets the match.

The projectiles use simplified swept movement in small time steps and discrete collision rules. These are not fluid simulations. The automated balance table covers Classic. The second suite exercises directional battles and input mechanics.
