// CHIEF. The Chief's own face while he is the one talking.
// Story lines from "you" are two different things: words he says, and the telling. SAID is what he says, with the face that goes with it.
// FELT is telling that is about him, so you see him but nobody is named. Anything in neither list is plain telling with no face.
if (typeof window !== 'undefined') {
  const MOODS = ['warm', 'shock', 'hurt', 'rage'];
  for (const m of MOODS) for (const e of ['', '-water', '-air']) HEAD['boss-' + m + e] = [118, 90, 118];
  for (const e of ['air', 'earth', 'fire', 'water']) HEAD['boss-' + e + '-power'] = [{ air: 105, earth: 105, fire: 105, water: 100 }[e], 74, 128];
  const SAID = {
    calm: ['What about the house?', 'Teo said so.', 'Papers to stop the sale.', 'Paid by who?', 'The man Dad let up.', 'What does he want?', 'There is something I have to sign.', 'I did not come to be watched.', 'Answer how fast?', 'Who do they expect?', 'Who books four seconds?', 'Yes.', 'No.', 'Nobody.', 'That is one way to ask for help. What do you need?', 'Does Maren know you are calling me?', 'She will be counting.', 'Leave the message, then.', 'Eleven years. Why is it still me?', 'Measuring it for what?', 'It is four in the morning.', 'Another what?', 'I told him we could carry three.', 'Far enough.', 'Three people ever saw our price.', 'It crossed my mind.', 'I would rather stand. Got to stay on my toes.'],
    warm: ['I never liked your food much anyway.', 'I could say the same to you.', 'Hello to you too.', 'That is exactly how you are.'],
    shock: ['Rent? On our own house?', 'Are you selling it?', 'Are you selling the house?', 'My name? Are you selling the house?', 'That was Cable Street.', 'Brix. Your knee.', "Your father's. They were your words."],
    rage: ['Nobody sells that house.', 'You are selling the house.'] };
  const FELT = {
    calm: ['You have been hearing it for eleven years.', 'You do not have an answer for her yet.', 'You tell them to hold.', 'You signed them your first night back. You did not read past the first page.', 'You wait. You have learned to wait. He puts the shirt down.', 'You stand there a little longer than you need to.', 'You play it again.', 'You have an answer ready. You have had it since the airport. You keep it to yourself.', 'You plant your feet. You notice you have done it.', 'You saw the hole in the numbers the minute you sat down.', 'You were about to say it will be fine.', 'You look at the clock. She sees you do it.', 'You were already thinking about the next job.', 'You say it out loud. The lanterns do not mind.', 'You do.', 'You go the back road. It is quicker, and you are sure.', 'You listen for the old man. Tonight he has nothing to say.', 'You tell all of them everything you know, even the bad part. It takes four minutes.', 'You lift the carpet in the hallway and look at the floor. Nobody laughs.', 'You watch them to the corner. They do not look back.', 'You wipe it. It does not help.', 'You leave within the month. Two years later your family loses its seat.', 'He says it half a second too fast. You are already looking for your keys.'],
    warm: ['You notice you have not looked for the other way out.'],
    shock: ['The radio jumps to a channel you have not used in eleven years.', 'You know the tin. You sold it.', 'It is page four. You wrote page four.', "Your plan. Your typing. Your father's initials at the bottom of every page.", 'You do not need to read them. They were on your radio.', 'East corner, four. You read that on your own back step.', 'You have said that sentence. About your own.'],
    hurt: ['You hear yourself say it. They come out one at a time, and you count them, and you count them again.', 'The name on the report. You find the step and sit on it.', 'You get as far as the corner and count them again.', 'Your name is under his. You pressed so hard it goes through to the next page.', 'You knew that. You had it all written down, a whole plan, the winter before you left.'],
    rage: ['You are furious. You put a plate in front of him anyway.'] };
  const map = {}; for (const [T, said] of [[FELT, 0], [SAID, 1]]) for (const m in T) for (const t of T[m]) map[t] = [m, said];
  const file = (m, e) => m === 'calm' ? 'boss-' + e : 'boss-' + m + (e === 'water' || e === 'air' ? '-' + e : '');
  // what the scene screen asks for: name on the ribbon, picture, job line
  const at = (C, t) => { const q = map[t], e = C.boss?.el || C.roll?.el; return !q || !e ? ['', null] : [q[1] ? C.boss?.call || 'Chief' : '', file(q[0], e)]; };
  // in a fight: the two moments that are his. The rally, and getting up alone
  const flash = (G, b, id, s, n) => { G.arcW = { s, c: '#fff', n, t: G.time, id: (G.arcW?.id || 0) + 1, face: id }; };
  const r0 = rally; rally = function (G) { const r = r0(G); if (r) { const b = G.ops.find(o => o.boss); flash(G, b, 'boss-' + b.id + '-power', 'Rally', 'Everyone gets their breath back'); } return r; };
  const w0 = windUp; windUp = function (G, dt) { const k = G.revUsed, r = w0(G, dt), b = G.ops[0]; if (r && !k && G.revUsed && b.boss) flash(G, b, file('hurt', b.id), 'Not yet', 'You get up. That only works once'); return r; };
  window.CHIEF = { at, file, map };
}
