// BANTER. How everyone talks. VOICE = what they shout in a fight. CHAT = what they say when it goes quiet mid-mission. TABLE = supper afterwards, at the back table of Low Tide's.
// Change any line. p = who has to be there. In l, the number is which of those people is speaking.
const VOICE = {
  bell: { contact: ['One. He has not looked up.', 'There. By the light.', 'I see him. Do you?'], down: ['Next.', 'That was not much.', 'He will want to sit down.'], hurt: ['That was my good arm.', 'Rude.'], kick: ['Nobody locks anything.', 'After me.'], block: ['No.', 'You will have to do better than that.'], cover: ['Fine. I will wait.'], rescue: ['Stay there. I am coming to get you.'] },
  jules: { contact: ['There is one. Is he meant to be there?', 'Contact. That is what we say, right? Contact.', 'I can see his shoes.'], down: ['He is down. Is he okay? He is down.', 'Got him. I think I got him.', 'One!'], hurt: ['Ow. Okay. Ow.', 'That is what that feels like.'], kick: ['Hello? Sorry!', 'Coming in!'], block: ['It worked. It actually worked!', 'Did everyone see that?'], cover: ['I am behind something. What now?'], rescue: ['I have you. I have you. I have you.'] },
  marva: { contact: ['There he is.', 'One. In front.', 'Target ahead.'], down: ['Down.', 'That is one. Next.', 'Well done, me.'], hurt: ['That one landed.', 'Mm. No.'], kick: ['Door is open.', 'It was a cheap door.'], block: ['Not through me.', 'Try again.'], cover: ['Dug in. Your call.'], rescue: ['Going to get my people.'] },
  renata: { contact: ['Hello, darling.', 'Found one! He looks nervous!', 'There you are.'], down: ['Next.', 'Somebody clap.', 'Too slow, sweetheart.'], hurt: ['They burned ME? Rude.', 'Oh, now it is personal.'], kick: ['Housekeeping!', 'Do not get up!'], block: ['Missed!', 'Was that the whole thing?'], cover: ['Pinned! Tell me something good.'], rescue: ['Hang on, I am coming! Don\'t you dare!'] },
  kofi: { contact: ['One, front. As usual.', 'I see him. Eleven steps.', 'We used to call that a lazy corner.'], down: ['Down. Moving.', 'Down. Check behind him. There is always a second.', 'Clear, for now.'], hurt: ['I am too old for that one.', 'Yes. That is why we used to go round.'], kick: ['Going in.', 'Sorry about the door.'], block: ['Seen it before.', 'Aldous used to throw that better.'], cover: ['Behind cover. Your word, Commander.'], rescue: ['Moving to them. Nobody gets left on a floor.'] },
  tamsin: { contact: ['Got one, moving.', 'On your left. My left. Left.'], down: ['Delivered.', 'Sign here.'], hurt: ['Took a spill. Still riding.'], kick: ['Express.'], block: ['Too slow.'], cover: ['Parked. Where next?'], rescue: ['Two seconds. One.'] },
  hettie: { contact: ['Somebody up ahead, love.', 'There is one.'], down: ['Rest now.', 'Six feet, more or less.'], hurt: ['Well, that is not nice.'], kick: ['Coming through.'], block: ['No thank you.'], cover: ['Settled in.'], rescue: ['Not today. I am not digging today.'] },
  josiah: { contact: ['Halcyon taught him that stance. It is wrong.', 'Contact.'], down: ['Done.', 'He should have stayed down the first time.'], hurt: ['Noted.'], kick: ['Move.'], block: ['No.'], cover: ['Holding.'], rescue: ['I have them. Nobody follows me.'] },
  errol: { contact: ['Oh, it is my turn? It is my turn!', 'Somebody tell him who I am.', 'Him. That one. Watch this.'], down: ['And stay down! Did you SEE that?', 'Write that one down.', 'Next! Is there a next?'], hurt: ['Ow! That was the good arm! They are both the good arm!', 'He hit ME. In front of people.'], kick: ['Kitchen is open!', 'Ladies and gentlemen!'], block: ['Nice try. No, really, nice.', 'I felt a breeze.'], cover: ['Pinned! Send help or applause!'], rescue: ['Do not move, I am being heroic!'] },
  paz: { contact: ['Finally.', 'He is mine.'], down: ['One round.', 'Put my name on it.'], hurt: ['Good. Again.'], kick: ['Bell.'], block: ['I have seen better on a Tuesday.'], cover: ['Corner. Talk to me.'], rescue: ['Up. The count is not finished.'] },
  basil: { contact: ['Ooh. There is a fella.', 'Hello. Leak at the far end.'], down: ['That is him fixed.', 'Won\'t be needing a second visit.'], hurt: ['Ow. That is coming out of the deposit.'], kick: ['Plumber!'], block: ['Lovely bit of pressure, that.'], cover: ['I will just crouch here, shall I.'], rescue: ['Hold still, I have done worse on a boiler.'] },
  nia: { contact: ['I remember his face.', 'One of theirs.'], down: ['That was for day three.', 'Down.', 'That was for the door.'], hurt: ['I have had worse from friends.'], kick: ['Locked doors. I hate them.'], block: ['Champion, remember?'], cover: ['Waiting. I am good at it.'], rescue: ['Nobody gets left in a room.'] },
  ines: { contact: ['Eyes up, children.', 'There. By the light.'], down: ['Tidy.', 'And that is how it is done.'], hurt: ['Oh, that takes me back.'], kick: ['Good evening.'], block: ['Your elbow gave you away.'], cover: ['Comfortable. You?'], rescue: ['Up you get. Tea later.'] },
  boss: { contact: ['One. Mine.', 'Contact. Hold on me.', 'There.'], down: ['Down.', 'Keep moving.', 'That is one.'], hurt: ['I have had worse from friends.', 'Still here.'], kick: ['Evening.', 'Door.'], block: ['No.', 'I taught that one.'], cover: ['In cover. Think.'], rescue: ['I am coming. Nobody holds. I am coming.'] },
  res: { contact: ['Uh. Commander? Man.', 'I see one! Is that one?'], down: ['Is he, did I, oh.', 'One down, sir!'], hurt: ['I have a family!'], kick: ['City guard! Open up!'], block: ['It worked!'], cover: ['Staying here if that is all right.'], rescue: ['Coming! They covered this in training!'] },
};
const CHAT = [
  { p: ['boss', 'jules'], l: [[1, 'Can I ask a question?'], [0, 'Is it about the job?'], [1, 'No.'], [0, 'Then after.']] },
  { p: ['boss', 'marva'], l: [[1, 'You always check the floor first.'], [0, 'Yes.'], [1, 'So do I.']] },
  { p: ['boss', 'errol'], l: [[1, 'If I do something incredible in here, who is writing it down?'], [0, 'Nobody.'], [1, 'Then I will do it twice.']] },
  { p: ['boss', 'kofi'], l: [[1, 'You used to stand on the left.'], [0, 'I used to have people on the right.'], [1, 'Yes.']] },
  { p: ['jules', 'marva'], l: [[0, 'Are you scared of anything?'], [1, 'Floors.'], [0, 'Floors?'], [1, 'Walk.']] },
  { p: ['errol', 'kofi'], l: [[0, 'You are thinking so loud I can hear it.'], [1, 'Someone here has to.']] },
  { p: ['marva', 'errol'], l: [[1, 'Bet I drop the next one before you do.'], [0, 'You still owe me from the last three.'], [1, 'Double or nothing.']] },
  { p: ['jules', 'kofi'], l: [[0, 'What time is it?'], [1, 'Fourteen minutes past two.'], [0, 'It is always fourteen minutes past two on that watch.'], [1, 'Yes.']] },
  { p: ['marva', 'kofi'], l: [[1, 'Four doors. Two of them bother me.'], [0, 'Which two?'], [1, 'The other two.']] },
  { p: ['jules', 'errol'], l: [[0, 'Does it hurt? Being on fire?'], [1, 'Only when nobody is watching.']] },
  { p: ['errol', 'marva'], l: [[0, 'Say something nice. One thing. I can wait.'], [1, 'Your shoes are tied.'], [0, 'I will take it.']] },
  { p: ['kofi', 'errol'], l: [[0, 'Your sleeve is on fire.'], [1, 'It is meant to be.'], [0, 'It is also on me.']] },
  { p: ['marva', 'josiah'], l: [[0, 'You stand like a wall.'], [1, 'So do you.'], [0, 'Good talk.']] },
  { p: ['boss', 'josiah'], l: [[1, 'I pulled mine back. You held yours.'], [0, 'I know what I did.'], [1, 'I was not saying it to win.']] },
  { p: ['marva', 'hettie'], l: [[1, 'Lovely soil under here. Shame about the concrete.'], [0, 'I can fix the concrete.']] },
  { p: ['kofi', 'basil'], l: [[1, 'Hear that? Bad joint. Third floor.'], [0, 'We are on a raid, Basil.'], [1, 'Still a bad joint.']] },
  { p: ['renata', 'nia'], l: [[0, 'I watched your semi-final nine times.'], [1, 'I lost that one.'], [0, 'I know. That is how I learned to beat you.']] },
  { p: ['jules', 'nia'], l: [[0, 'What was it like? Being champion?'], [1, 'Loud. Then very quiet.']] },
  { p: ['kofi', 'ines'], l: [[1, 'You worry well, Dov. It is a skill.'], [0, 'Nobody has ever said that to me.']] },
  { p: ['tamsin', 'marva'], l: [[0, 'Could have done this whole floor by now.'], [1, 'Alone?'], [0, 'Obviously not. But fast.']] },
  { p: ['errol', 'renata'], l: [[1, 'You fight like you are being filmed.'], [0, 'Am I? Where?']] },
  { p: ['errol', 'paz'], l: [[1, 'You talk too much.'], [0, 'You hit too much. We should tour.']] },
  { p: ['paz', 'marva'], l: [[0, 'Who trained you?'], [1, 'Stairs. Carrying things up them.']] },
  { p: ['hinge', 'marva'], l: [[0, 'You kick a door like it owes you money.'], [1, 'It was in my way.'], [0, 'Ask it nicely next time.'], [1, 'No.']] },
  { p: ['hinge', 'kofi'], l: [[1, 'Nineteen years. You ever lose one?'], [0, 'Once. Second week.'], [1, 'What happened?'], [0, 'Bought the landlord a frame.']] },
  { p: ['tally', 'errol'], l: [[0, 'Three doors, two windows, one fire escape.'], [1, 'And how many of them?'], [0, 'More than zero. Keep your head down.']] },
  { p: ['tally', 'jules'], l: [[1, 'Do you actually count the bullets?'], [0, 'I count the ones left.'], [1, 'Is that different?'], [0, 'Yes. When you run out.']] },
  { p: ['moth', 'basil'], l: [[1, 'What is in that bag?'], [0, 'Things that argue loudly.'], [1, 'Is that safe to carry?'], [0, 'I still have eight fingers.']] },
  { p: ['moth', 'hinge'], l: [[1, 'You are not taking that into a hallway.'], [0, 'It is fine. I taped the pin.'], [1, 'Give me the tape.']] },
];
// said by whoever is closest when a teammate falls
const FALL = { boss: 'Stay with me. That is an order, and I do not give many.', jules: 'They are not getting up. Commander? They are not getting up.', marva: 'On my count, you stay with me. One.', renata: 'No. No! Which one of you did that?', kofi: 'Not again. Pressure on it. Not again.', tamsin: 'Man down, I am on it, I am on it.', hettie: 'You are not ready, love. I would know.', josiah: 'I will stand here. Nothing gets past.', errol: 'No. No, get up. This is not funny. Get UP.', paz: 'Get up. That is not how you go out.', basil: 'Oh, mate.', nia: 'Not in a room like this. Get them up.', ines: 'Child. Child, eyes on me.', res: 'Commander! Commander!' };
const RIVAL_CAST = {
  ember: [{ call: 'Cinder', tag: 'Ashen Ring' }, { call: 'Pyra', tag: 'Kiln Crew' }, { call: 'Scorch', tag: 'Brazier Guild' }],
  rime: [{ call: 'Rime', tag: 'Tide Lock' }, { call: 'Sleet', tag: 'Canal Pact' }, { call: 'Brine', tag: 'Dock Frost' }],
  mason: [{ call: 'Crag', tag: 'Quarry Ward' }, { call: 'Shale', tag: 'Granite Cut' }, { call: 'Grit', tag: 'Slag Front' }],
  gale: [{ call: 'Kestrel', tag: 'West Draft' }, { call: 'Sirocco', tag: 'Upper Vane' }, { call: 'Squall', tag: 'Ridge Wing' }],
};
const RIVAL_BARKS = {
  fire_pull: ['Appreciate the free brazier, amateurs!', 'Why bring matches when the room burns itself?', 'Nice fire. Ours now.', 'Consider that heat borrowed permanently.'],
  water_whip: ['Come closer, let us talk about stance.', 'Water moves faster than your boots!', 'Careful, the floor has opinions tonight.', 'Hooked! Hope you brought dry socks.'],
  ice_wall: ['Doors are closed. Freeze while I think.', 'Need a wall? I brought winter.', 'Try shooting through frozen lake water!', 'Instant skylight, zero ventilation.'],
  earth_rip: ['Lovely crate. Mind if I throw it at your face?', 'Cover is just ammunition waiting to happen.', 'That floor owes me rent anyway.', 'Furniture delivery, express!'],
  rock_wall: ['Nice lane. Be a shame if it became a bunker.', 'Renting concrete by the second!', 'Stand behind that while I reload.', 'Stone says sit down and wait.'],
  wind_deflect: ['Return to sender!', 'Cute shot. Wrong zip code.', 'Thanks, I will borrow that momentum.', 'Air mail: fragile, very fast.'],
  counter: ['Bringing your weak side to a duel? Bold.', 'Element math is not on your side!', 'Somebody skipped the elemental chart.', 'Oh, you really do not like that element, huh?'],
  ffa_third: ['Do not mind me, just collecting loose change!', 'Two birds, one cheap shot!', 'Keep fighting each other, I brought popcorn.', 'Third party? I prefer tactical opportunist.'],
  hurt: ['Ow! Watch the jacket!', 'Okay, rude. Noted.', 'That one had sting, credit where due.', 'Lucky bounce. Do not get comfortable.'],
  taunt: ['Still standing? Somebody fix my aim.', 'You move like wet drywall.', 'Keep hiding, I have all shift.', 'I have seen training dummies flank faster.'],
  retreat: ['Tactical repositioning! Not running!', 'My turn to use cover, thanks.', 'Checking the exits. Strictly professional.'],
};
function rivalBark(G, f, cat, cd = 5.5) {
  if (!G || !f || !alive(f)) return;
  const linePool = RIVAL_BARKS[cat] || RIVAL_BARKS.taunt;
  if (!linePool?.length) return;
  if (f.lastBark && G.time - f.lastBark < cd) return;
  f.lastBark = G.time;
  const s = linePool[(G.rnd() * linePool.length) | 0];
  f.bark = { s, t: G.time, col: f.col || '#ff5a79' };
  if ((G.sayT?.rival ?? -99) <= G.time - 6.5 && (f.seen > .35 || G.pitCmd)) {
    G.sayT.rival = G.time;
  }
}
const TABLE = [
  { id: 'solo1', if: C => C.crew().length < 1, l: [['*', 'Low Tide, the kitchen, half past three. The table seats eight. It is you and the stew.'], ['maren', 'Do not look at the chairs. Eat.'], ['*', 'You eat. She does the accounts across from you and does not say what they say.']] },
  { id: 'solo2', if: C => C.crew().length < 1, l: [['maren', 'What did they pay you?'], ['*', 'You tell her.'], ['maren', 'And your bus, and your bandages, and the rent on that room? Right. So you worked for free and got punched. Raise your price or lower your punches.']] },
  { id: 'solo3', if: C => C.crew().length < 1, l: [['teo', 'I heard you won. Or I heard you lost. I had money on it either way.'], ['maren', 'He did not.'], ['teo', 'I had a LITTLE money on it either way.']] },
  { id: 'pit', if: C => C.board.done?.kind === 'pit', l: [['*', 'Maren puts ice on the table, wrapped in a tea towel, and says nothing about where you have been.'], ['teo', 'They were talking about you at the market this morning.'], ['maren', 'I am sure they were.']] },
  { id: 'empty', if: C => C.dead.length && C.dead[C.dead.length - 1].night === C.night, l: [['*', 'Maren lays the table for the same number as always. Nobody corrects her.'], ['*', 'Halfway through, somebody passes the pepper sauce to the empty chair, and the whole table goes quiet.']] },
  { id: 'firsthire', if: C => C.crew().length === 1, p: ['marva'], l: [['maren', 'You eat fish?'], [0, 'Yes.'], ['maren', 'You talk?'], [0, 'No.'], ['maren', 'Perfect. Sit anywhere.'], ['*', 'She takes the chair that faces the door. Nobody ever sits in it again.']] },
  { id: 'first', p: ['jules', 'marva', 'errol', 'kofi'], l: [['*', 'The first night it is all four of them, and Maren has pushed two tables together without being asked.'], [2, 'I would like to say a few words.'], [1, 'No.'], [2, 'They are about me.'], [0, 'Is this what it was like? The old unit?'], [3, 'Louder. Aldous used to sing.']] },
  { id: 'soup', p: ['errol', 'kofi'], l: [[0, 'You ordered soup again.'], [1, 'Soup has never surprised me.'], [0, 'I put pepper in it.'], [1, 'Of course you did.'], ['*', 'He eats all of it. His eyes water the whole time. He says nothing.']] },
  { id: 'vest', p: ['jules', 'marva'], l: [[0, 'Why do you wear that vest? It is too big.'], [1, 'It was my father\'s.'], [0, 'Did he do this?'], [1, 'He fixed lights.'], ['*', 'She thinks about it through a whole plate of rice.'], [1, 'My sister wanted it. I won it off her at cards.']] },
  { id: 'watch', p: ['kofi', 'jules'], l: [[1, 'I know a man who could fix that watch.'], [0, 'It is not broken. It stopped.'], [1, 'What is the difference?'], [0, 'If I fix it, it is just a watch.'], ['*', 'It says fourteen minutes past two. You know that time. You look at your plate.']] },
  { id: 'ring', if: C => C.ringNight && C.board.done?.kind === 'ring' && C.lastWin, p: ['errol', 'marva'], l: [[0, 'Did you hear them say my name?'], [1, 'I heard you say your name.'], [0, 'And then they said it. That is how it works.'], [1, 'Eat something.']] },
  { id: 'ringl', if: C => C.ringNight && !C.lastWin, p: ['errol', 'jules'], l: [[0, 'Do not say it.'], [1, 'I was not going to say it.'], [0, 'You were going to say it is only a game.'], [1, 'I was going to ask if you wanted my bread.'], ['*', 'He takes the bread.']] },
  { id: 'sick', if: C => C.get('kofi')?.hurt, p: ['kofi', 'errol'], l: [[0, 'I am fine. It is a clean break.'], [1, 'You are reading the file with one arm.'], [0, 'It is a short file.'], ['*', 'Fuse turns the pages for him. He does not mention it, and he mentions everything.']] },
  { id: 'dirty', if: C => C.board.done?.id === 'dirty', p: ['marva', 'jules'], l: [['*', 'The money is in a bag under the table. Everybody\'s feet are pointing away from it.'], [1, 'So whose was it?'], [0, 'I have my own money.'], ['*', 'One by one, everyone pays for their own plate.']] },
  { id: 'cards', p: ['marva', 'kofi', 'errol'], l: [[2, 'She is counting cards.'], [0, 'I am counting everything. The cards are just in it.'], [1, 'I have been losing on purpose. It seemed kinder.'], [0, 'No you have not.'], [1, 'No. I have not.']] },
  { id: 'exposed', if: C => C.flags.exposed && C.alive('marva'), l: [['*', 'Bedrock has moved her chair. It used to face yours.'], ['maren', 'More rice?'], ['marva', 'Thank you.'], ['*', 'It is the only thing she says. She says it to Maren.']] },
  { id: 'told', if: C => C.flags.told && C.alive('marva'), l: [['marva', 'My sister liked fish. No bones, extra lime.'], ['*', 'She pushes the plate to the middle of the table.'], ['marva', 'Go on. It is not a shrine. Eat.']] },
  { id: 'broke', if: C => C.cash < 12, l: [['maren', 'I have looked at the accounts.'], ['teo', 'Is it bad?'], ['maren', 'I have made one pot and found eight bowls.'], ['*', 'It goes round. It always goes round.']] },
  { id: 'nia', p: ['nia', 'jules'], l: [[0, 'Which way does that door open?'], [1, 'Out. It is never locked. I checked, the first night you came.'], ['*', 'Nia moves her chair so her back is to it. It takes her about a minute.']] },
  { id: 'ines', p: ['ines', 'errol'], l: [[0, 'Your left foot drags.'], [1, 'I have been told my feet are poetry.'], [0, 'By whom?'], [1, 'By me.']] },
  { id: 'anvil', p: ['josiah', 'marva'], l: [[1, 'What did Halcyon do when you pulled back?'], [0, 'Said thank you. Took my team away.'], [1, 'Would you do it again?'], [0, 'I do it every night.'], ['*', 'She pushes the good chilli over to his side.']] },
  { id: 'basil', p: ['basil', 'jules'], l: [[1, 'Did you fix the sink just now?'], [0, 'It was dripping. I am only human.']] },
  { id: 'pell', p: ['jules', 'marva'], l: [[0, 'Bedrock, were you and your sister alike?'], [1, 'She was funny.'], [0, 'You are funny.'], [1, 'I am accurate.']] },
  { id: 'dance', p: ['errol', 'kofi'], l: [['*', 'There is a radio in the kitchen, and it is playing something old.'], [0, 'Up.'], [1, 'No.'], [0, 'Up, Dov.'], ['*', 'It turns out he is very, very good. He makes everyone swear not to tell anyone.']] },
  { id: 'toast', p: ['marva', 'errol'], l: [[1, 'Speech! Bedrock! Speech!'], [0, 'Everybody came back.'], ['*', 'Glasses. That is the whole speech.']], if: C => !C.dead.length && !C.roster.some(p => p.hurt) },
  { id: 'hinge_door', p: ['hinge', 'jules'], l: [[1, 'You did not even pull the chair out. You checked the hinges.'], [0, 'Habit.'], [1, 'Is the door going to fall off?'], [0, 'Not while I am sitting here.']] },
  { id: 'tally_bill', p: ['tally'], l: [[0, 'You charged me for three bowls. I ate two and a half.'], ['maren', 'You dropped half of one on my floor.'], [0, 'Fair. Keep the change.'], ['*', 'He counts it twice anyway, then puts it by the salt.']] },
  { id: 'moth_table', p: ['moth', 'errol'], l: [['*', 'Nobody set anything next to her bag.'], [1, 'Not even the pepper?'], [0, 'Especially not the pepper.']] },
  { id: 'old_hands', p: ['hinge', 'tally', 'moth'], l: [['*', 'Three new chairs and nobody asked for a speech.'], [0, 'Good lock on that back door.'], [1, 'Two exits. Fine.'], [2, 'More tea, less talking.']] },
  { id: 'quiet', l: [['*', 'Too tired to talk. Everybody is asleep at the back table, and Maren is turning the chairs up around them one by one.']] },
];
// a quiet moment in a mission: nobody in sight for a while, two people with something to say
function chatter(G, dt, idle, said) { const c = G.chat ??= { quiet: 0, wait: 7 }; if (G.over || G.arena || hostile(G).some(f => f.seen > .3) || G.ops.some(o => o.down && !o.lost)) { c.quiet = 0; return; } c.quiet += dt; if (c.quiet < c.wait || !idle) return; const T = team(G), id = o => o.who || (o.cold ? 'res' : FIRST[o.id]), L = CHAT.map((q, i) => [q, i]).filter(([q, i]) => !said.includes(i) && q.p.every(k => T.some(o => id(o) === k))); c.quiet = 0; c.wait = 20; if (!L.length) return; const [q, i] = L[Math.random() * L.length | 0]; said.push(i); for (const [n, s] of q.l) G.radio.push({ who: T.find(o => id(o) === q.p[n]).id, s, t: G.time }); }
if (typeof window !== 'undefined') Object.assign(window, { VOICE, CHAT, TABLE, FALL, RIVAL_CAST, RIVAL_BARKS, rivalBark, chatter });
