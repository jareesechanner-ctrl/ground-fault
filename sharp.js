// SHARP. Two ways to play the same game. Easy shows you everything. Sharp stops the screen remembering for you: where they were, what they are weak to, when they are reloading, what a guard can see.
// Your own people never lose their labels, and nothing about the rules or the odds changes. Only what you have to hold in your head.
const SHARP = { on: false }; try { SHARP.on = localStorage.gfsharp === '1'; } catch { }
const sharpSet = v => { SHARP.on = !!v; try { localStorage.gfsharp = v ? '1' : '0'; } catch { } };
const SHARPT = ['Easy: hints on', 'Sharp: hints off'], SHARPD = ['The screen marks where rivals were last seen, what they are weak to, when they reload and what guards can see.', 'No reminders. Remember where they went, read their bodies, learn their patrols. Same rules, same odds.'];
// a patrol you learned last time may run the other way tonight
const newGameP = newGame; newGame = function (m, load, seed) { const G = newGameP(m, load, seed); if (SHARP.on && G.m.sneak && !G.auto) for (const f of G.foes) if (f.route?.length > 2 && G.rnd() < .5) { f.route = [...f.route].reverse(); f.leg = Math.min(f.leg, f.route.length - 1); } return G; };
