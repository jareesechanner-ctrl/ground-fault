// THE OLD MAN. A Fire Chief was raised by his grandfather on The 48 Laws of Power.
// Only the law's title is the book's (Robert Greene, 1998, Law 15). Everything the old man says is ours.
// Art of War line: Lionel Giles translation, 1910, public domain.
if (typeof window !== 'undefined') { const RIV = ['Corwin Hale', 'Dace Morrow', 'Silas Kerr', 'Rennick Shaw'];
  const SIDES = [
    ['In business', 'Finish what you start, inside the law. A supplier dispute gets settled in writing, not left at "we good". A client who leaves unhappy gets one proper conversation that closes it.', 'Made up case: a Kingston caterer wins back an account from a firm that undercut her, then stops calling the client. By Christmas the other firm is back. Winning the job was the middle.'],
    ['In life', 'Half ending a thing keeps it alive. Say the no once, clearly. Close the argument or agree out loud that it is still open. "Totally" means the matter, never the person.', 'Made up case: two cousins stop speaking over land and never settle it. Ten years later their children inherit the quarrel.'],
    ['How to protect yourself', 'Know when somebody means to finish you: they want your clients, your staff and your name, not one job. Keep more than one big client. Keep agreements on paper. Make friends before you need them.', 'If you lose a round, ask what they still fear from you, and do not announce your comeback.'] ];
  const card = C => { if (!C?.boss || C.boss.el !== 'fire') return ''; const riv = RIV[parseInt(C.roll.code, 36) % RIV.length];
    return `<div class="desk plays"><h2>The old man's voice</h2>
<p>Your father had ${riv} on his knees on the gym floor. "When you surround an army, leave an outlet free," he told him, and let him up. ${riv} did not thank him. He straightened his cuffs, looked at your grandfather's empty chair, and smiled.</p>
<p>You asked your father why. "I don't want to rule like my father," he said. "And you don't have to rule like me." Then he walked ${riv} to the door himself.</p>
<p class="s">Your grandfather taught you from The 48 Laws of Power. You still hear him.</p>
<div class="law"><b>Law 15: Crush your enemy totally.</b>"Your father thinks he bought a friend. He bought a man with time. You shamed him in front of his own people, boy. He cannot forgive that, and he does not have to hurry. A fire you half put out is only waiting for wind. If you start it, finish it, or do not start."</div>
${SIDES.map(([n, a, b]) => `<details><summary>${n}</summary><p class="s">${a}</p><p class="s">${b}</p></details>`).join('')}
<details><summary>Your father's side</summary><p class="s">Sun Tzu, chapter VII: "When you surround an army, leave an outlet free." A cornered enemy fights hardest, and everyone watching learns what you do to people who have lost.</p><p class="s">Your father may not have been weak. Your grandfather may not have been right.</p></details></div>`; };
  window.GRANDCARD = card; const pb = window.PLAYBOOK; window.PLAYBOOK = C => card(C) + pb(C); 
  // Teo's call and what is under it. Fire Chief only. The lie comes apart on nights 3, 6 and 9
  const fire = C => C.roll?.el === 'fire', rivOf = C => RIV[parseInt(C.roll.code, 36) % RIV.length];
  STORY.g_call = { id: 'g_call', place: 'A phone call, eleven years late', lines: [
    ['teo', 'Hey there, big bro. I am in a little bit of trouble. I would love if you showed up this time.'],
    ['you', 'That is one way to ask for help. What do you need?'],
    ['teo', 'Your signature. The deed on the house still has your name, as head of the family.'],
    ['you', 'My name? Are you selling the house?'],
    ['teo', 'Would it matter? You have not seen it in eleven years.'],
    ['you', 'Nobody sells that house.'],
    ['you', 'Does Maren know you are calling me?'],
    ['teo', 'She has got enough on her plate.'],
    ['you', 'He says it half a second too fast. You are already looking for your keys.']] };
  STORY.scenes.push(
    { id: 'g_note', n: 3, to: 12, when: fire, place: "Low Tide, Maren's desk", lines: [
      ['maren', 'Selling? Nobody was ever selling this house.'], ['you', 'Teo said so.'],
      ['maren', 'What did he have you sign?'], ['you', 'Papers to stop the sale.'],
      ['you', 'You signed them your first night back. You did not read past the first page.'],
      ['maren', 'Somebody paid our house note on the first of every month for nine years. It was not us. It stopped in August.'], ['you', 'Paid by who?'],
      ['maren', 'It came in cash. I thought it was you.']] },
    { id: 'g_payer', n: 6, to: 12, when: C => fire(C) && C.seen.includes('g_note'), place: 'Low Tide, the roof', lines: [
      ['teo', 'All right. I know who was paying. {riv}.'], ['you', 'The man Dad let up.'],
      ['teo', 'Nine years. Never asked for anything. Never put his name on it.'],
      ['you', 'You hear your grandfather. He bought a man with time. For the first time you wonder what else a man might do with it.']] },
    { id: 'g_son', n: 9, to: 12, when: C => fire(C) && C.seen.includes('g_payer'), place: 'Low Tide, the back stairs', lines: [
      ['teo', '{riv} died in July. The paper went to his son.'],
      ['teo', 'I borrowed from the son. That is the trouble. He was waiting for your name on it. It was never routine.'], ['you', 'What does he want?'],
      ['teo', 'Everything. He says his father was soft.'], ['you', 'You have said that sentence. About your own.']] });
  const sc = Campaign.prototype.scene; Campaign.prototype.scene = function (id) { const s = sc.call(this, id); return s && String(id).startsWith('g_') ? { ...s, lines: s.lines.map(([w, t]) => [w, t.replace('{riv}', rivOf(this))]) } : s; };
  const sh = Campaign.prototype.shift; Campaign.prototype.shift = function () { const id = this.queue[0]; sh.call(this); if (id === 'start1' && fire(this)) this.queue.unshift('g_call'); }; }

// MAREN. A Fire Chief has to win his sister back: will he stay, can he lead, is the story true.
// Law titles are Robert Greene's. Everything anybody says about them is ours.
if (typeof window !== 'undefined') {
  const fire = C => C.roll?.el === 'fire', kin = C => ['earth', 'water', 'air'][Math.floor(parseInt(C.roll.code, 36) / 7) % 3];
  const DOOR = { earth: [['you', 'Maren finishes drying the pot. Then she dries it again. Only after that does she look at you.'], ['maren', 'Shoes off. Then you can tell me who asked you here.']],
    water: [['you', 'Maren looks at you for a long time. She reaches past you, shuts the door, and locks it.'], ['maren', 'Teo. Of course it was Teo.']],
    air: [['you', 'The dish towel hits your chest before you are fully through the door.'], ['maren', 'Eleven years! Not one call, and you walk in without knocking?']] };
  STORY.g_m1 = { id: 'g_m1', place: 'Low Tide, the front door', lines: [['maren', 'How long are you here for?'], ['you', 'The old man, in your head: Law 4. "Always say less than necessary."']],
    pick: [
      { t: '"Until the house is safe."', h: 'Short. He would approve.', fx: { fam: { maren: -5 } }, say: [['maren', 'So there is a date. Good to know.']] },
      { t: '"I do not know yet."', h: 'True, and it costs you.', fx: { fam: { maren: 7 } }, say: [['maren', 'That is the first thing tonight I believe.']] },
      { t: '"I am not leaving again."', h: 'A promise she can hold you to.', fx: { fam: { maren: 2 } }, say: [['maren', 'You said goodnight like you meant it, too.'], ['you', 'She will be counting.']] }] };
  STORY.scenes.push(
    { id: 'g_m2', n: 4, to: 12, when: C => fire(C) && C.seen.includes('g_m1'), place: 'Low Tide, the gym after closing', lines: [['maren', 'You want to run this family. Show me. Who gets paid on Friday, and with what?'], ['you', 'The old man again: Law 9. "Win through your actions, never through argument."']],
      pick: [
        { t: 'Open the books and show her the hole', h: 'Nothing to hide behind.', fx: { fam: { maren: 8 }, read: .25 }, say: [['maren', 'You found it. Sit. We will look at it together.']] },
        { t: '"Watch what I do on Friday."', h: 'His way. Now you have to deliver.', fx: { fam: { maren: 1 } }, say: [['maren', 'I will. I will also be watching the rent.']] },
        { t: '"I have it handled."', h: 'Sounds like a chief.', fx: { fam: { maren: -8 } }, say: [['maren', 'Grandad used to say that.']] }] },
    { id: 'g_m3', n: 7, to: 12, when: C => fire(C) && C.seen.includes('g_m2'), place: 'Low Tide, the roof', lines: [['maren', 'People here say you knew that floor was live. I have had to stand in shops while they said it.'], ['maren', 'Did you?']],
      pick: [
        { t: '"I said hold. I did not know about the floor."', h: 'What happened, then what you knew.', fx: { fam: { maren: 9 }, honor: 2 }, say: [['maren', 'You could have told me that eleven years ago.'], ['you', 'Yes.']] },
        { t: '"Everything I did was for that team."', h: 'Your reason, without the facts.', fx: { fam: { maren: -5 } }, say: [['maren', 'I did not ask why.']] },
        { t: 'Say nothing', h: 'Law 4, to the end.', fx: { fam: { maren: -9 }, calc: 1 }, say: [['maren', 'All right. I will go on not knowing.']] }] });
  const sc = Campaign.prototype.scene; Campaign.prototype.scene = function (id) { const s = sc.call(this, id); return id === 'g_m1' ? { ...s, lines: [...DOOR[kin(this)], ...s.lines] } : s; };
  const sh = Campaign.prototype.shift; Campaign.prototype.shift = function () { const id = this.queue[0]; sh.call(this); if (id === 'g_call' && fire(this)) this.queue.unshift('g_m1'); };
}
