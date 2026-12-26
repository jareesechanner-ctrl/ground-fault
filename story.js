// STORY. Every word of the campaign lives here. It follows the "Cable Street" narrative bible: twelve nights, one question.
// {air} {earth} {fire} {water} become the call sign of whoever fields that element tonight.
const STORY = {
  title: 'Ground Fault', nights: 12,
  days: ['Thursday', 'Friday', 'Saturday'], ringNights: [3, 6, 9],
  people: {
    maren: { name: 'Maren', job: 'Your elder sister. Low Tide, the clean side' }, teo: { name: 'Teo', job: 'Your younger brother. Low Tide, the grey side' },
    moss: { name: 'Adaeze Moss', job: 'City councillor' }, reyne: { name: 'Aldous Reyne', job: 'Once your second in command' }, vale: { name: 'Corin Vale', job: 'Runs the league. Owns Halcyon' },
    odile: { name: 'Odile Marsh', job: 'Captain, Halcyon' }, toll: { name: 'Brannock Toll', job: 'Runs the Tollmen' }, ines: { name: 'Ines Calloway', job: 'Captain, Undertow' }, nia: { name: 'Nia Solace', job: 'League champion' } },
  rivals: {
    halcyon: { name: 'Halcyon', kind: 'Legal, expensive, spotless', cap: 'odile', style: 'Bids high and wins on name.', p: 3 },
    tollmen: { name: 'The Tollmen', kind: 'Illegal, cheap, for sale', cap: 'toll', style: 'Bids low. Takes money to stay home.', p: 3 },
    undertow: { name: 'Undertow', kind: 'Legal, honest, nearly broke', cap: 'ines', style: 'Bids fair. Does the work properly.', p: 2 } },
  // the four who matter to the story. they walk in on their own nights
  crew: [
    { id: 'marva', el: 'earth', call: 'Bedrock', name: 'Marva Dunn', skin: '#5b3825', trust: 44, cost: 0, honor: 0, need: 'never', perks: [], bio: 'Refuses to flatter anyone. Lifted the desk on her first day to see if it was real wood.' },
    { id: 'jules', el: 'air', call: 'Pell', name: 'Jules Pell', skin: '#8a5a3c', trust: 48, cost: 0, honor: 0, need: 'never', perks: [], bio: 'Youngest in the room. Asks the question everybody else has agreed not to ask.' },
    { id: 'errol', el: 'fire', call: 'Fuse', name: 'Errol Finch', skin: '#946244', trust: 46, cost: 20, honor: 0, need: 'fuse', perks: [], bio: 'Line cook, ring fighter, and the loudest man in any building. Wants one win that counts.' },
    { id: 'kofi', el: 'water', call: 'Dov', name: 'Dov Stillwell', skin: '#6e452d', trust: 44, cost: 0, honor: 0, need: 'never', perks: [], bio: 'Old unit. Remembers how things were done. Still says Aldous Reyne\'s first name.' } ],
  recruits: [
    { id: 'tamsin', el: 'air', call: 'Kite', name: 'Tamsin Rowe', skin: '#4b2e20', cost: 60, honor: 45, perks: ['quick'], bio: 'Bike courier. Has never once taken the stairs.' },
    { id: 'hettie', el: 'earth', call: 'Loam', name: 'Hettie Marlow', skin: '#d2a07a', cost: 40, honor: 0, perks: [], bio: 'Dug graves for a living. Says the hours were better.' },
    { id: 'josiah', el: 'earth', call: 'Anvil', name: 'Josiah Crewe', skin: '#3f281c', cost: 30, honor: 0, need: 'mirror', perks: ['tough'], bio: 'Halcyon, until last week. Once pulled his own team back against orders. Everybody lived. Nobody thanked him.' },
    { id: 'renata', el: 'fire', call: 'Scorch', name: 'Renata Baptiste', skin: '#b07a52', cost: 70, honor: 48, perks: ['hits'], bio: 'Fought in the league for six years. Left without saying goodbye.' },
    { id: 'paz', el: 'fire', call: 'Dell', name: 'Dell Okoro', skin: '#573524', cost: 45, honor: 0, perks: ['hits'], bio: 'Pit fighter. High risk, no brakes. Half the city would be upset if he got hurt.' },
    { id: 'basil', el: 'water', call: 'Drip', name: 'Basil Tate', skin: '#e3b795', cost: 40, honor: 0, perks: [], bio: 'Plumber. Everybody laughs until the pipes answer him.' },
    { id: 'hinge', el: 'plain', call: 'Hinge', name: 'Odette Hinds', skin: '#6b432c', cost: 35, honor: 0, perks: ['tough'], bio: 'City guard for nineteen years. Cannot shape a thing. Has never lost a door.' },
    { id: 'tally', el: 'plain', call: 'Tally', name: 'Marcus Tull', skin: '#4f3325', cost: 45, honor: 44, perks: ['hits'], bio: 'Counts exits, then rounds, then change. Best shot on Ferry Street, by his own count.' },
    { id: 'moth', el: 'plain', call: 'Moth', name: 'Wren Alcott', skin: '#c99068', cost: 30, honor: 0, perks: ['deep'], bio: 'Used to make fireworks. Still has most of her fingers, and a very full bag.' },
    { id: 'nia', el: 'water', call: 'Solace', name: 'Nia Solace', skin: '#6b432c', cost: 40, honor: 0, need: 'ring', wait: 1, perks: ['hits', 'quick'], bio: 'The champion. She has questions for the woman who locked her up.' },
    { id: 'ines', el: 'fire', call: 'Kiln', name: 'Ines Calloway', skin: '#7d5238', cost: 0, honor: 0, need: 'never', perks: ['tough'], bio: 'Ran Undertow honestly for eleven years, which is why there is no Undertow.' } ],
  // a line is [who, words]. a third part is what you hear if that person is dead or gone. no third part: the line is skipped
  // law: the move that is being played on you. you only learn its name if your Read is good enough. tell: what you notice at Read 2
  start: [
    { place: 'Eleven years ago', lines: [
      ['you', 'You ran the best response unit in the city. Everyone in it knew your voice.'],
      ['you', 'One night at the Cable Street substation, four of them asked if they should pull back. You told them to hold.'],
      ['you', 'The current came up through the floor. Nobody walked out.'],
      ['you', 'The report was two words long. Ground fault. Your second in command, Aldous Reyne, signed it.'],
      ['you', 'There was a second page. You heard it existed. You never asked to see it.']] },
    { place: 'Who you were', boss: 1, lines: [['you', 'You were never only the voice on the radio. When it got bad, you went in.']] },
    { place: 'Low Tide, the kitchen', lines: [
      ['maren', 'You look terrible. Sit. There is stew.'],
      ['maren', 'This is what we have. A gym, a freight licence, and our name. I keep all three clean. Low Tide is a family business, and you are family, so now you are a business.'],
      ['teo', 'What she means is we are broke. I borrowed against the building. It was a good idea at the time and I would like credit for that.'],
      ['moss', 'Commander. The city cannot afford its own guard any more. Low Tide can run it, twelve nights, on trial. Halcyon sent eleven lawyers to win this. You sent a note on a napkin. I picked the napkin.']],
      pick: [
        { t: 'Ask for money up front', h: 'Cash now. She will remember it.', fx: { cash: 30, honor: -4, fam: { teo: 5 } }, say: [['moss', 'Fine. Everyone else asked for double.'], ['teo', 'I like this one. Can we keep this one?']] },
        { t: 'Ask for more guards', h: 'Safer streets from the first night.', fx: { safety: 10 }, say: [['moss', 'I can give you thirty. They have uniforms. That is the best I can say.']] },
        { t: 'Ask for nothing', h: 'Honor. Maren is watching.', fx: { honor: 5, fam: { maren: 6 } }, say: [['moss', 'That worries me more than the others did.'], ['maren', 'Eat your stew.']] }] } ],
  scenes: [
    { id: 'alone', n: 1, place: 'Low Tide, the kitchen', lines: [
      ['maren', 'One person can do small jobs. Small jobs pay for a second person. Two people get bigger jobs. That is the whole business. I could have saved you a book.'],
      ['reyne', 'Commander. Aldous. I approve the city\'s jobs now, so I suppose we are colleagues again. I hear you are working alone. How brave.'],
      ['teo', 'He sounds nice. I would not lend him money.']] },
    { id: 'rivals', n: 2, place: 'Harbour bar, noon', law: ['Make them come to you', 'She offered a job so you would show her what you want. Bait costs nothing if you only look at it.'], tell: 'Odile set the envelope down on your side of the table, then moved her own glass away from it.', lines: [
      ['ines', 'So you are the napkin. Ines Calloway, Undertow. Congratulations. Everybody in this room now wants you to trip.'],
      ['odile', 'We do not want you to trip. We want to hire you. Halcyon has a very nice ladder and an empty rung. Come and talk.'],
      ['toll', 'I am a simple man. I work for money. I also stay home for money. And I have a hole under the fish market where people hit each other for money.']],
      pick: [
        { t: 'Take the interview', h: 'You learn how they talk. They learn how you listen.', fx: { cash: 18, honor: -2, heat: 1, read: .25, pit: 1, flag: 'ladder' }, say: [['odile', 'You asked four questions and answered none. I will put that in the file.'], ['ines', 'Careful. That ladder only looks like it goes up.']] },
        { t: 'Refuse, politely', h: 'Honor. Ines notices.', fx: { honor: 5, pit: 1 }, say: [['odile', 'The offer has no end date. That is not a kindness.'], ['ines', 'Quiet one. I like that. It will not pay your rent.']] },
        { t: 'Ask Toll about the hole', h: 'Money and fame of the wrong kind. Maren will hear.', fx: { honor: -3, fame: 4, cash: 10, heat: 1, pit: 1, fam: { teo: 5, maren: -5 } }, say: [['toll', 'Any working night, after midnight. Bring your own teeth.']] }] },
    { id: 'join', n: 3, to: 9, sat: 1, when: C => !C.lg.in, place: 'Meridian Ring, Vale\'s box', law: ['Let them pick from your cards', 'Three doors, and she built all of them. Whichever you chose, you were in her building.'], tell: 'She pours tea for two before you have said whether you are staying.', lines: [
      ['vale', 'Commander. Sit. It is only tea. Every crew worth hiring fights here on Saturdays. The city watches, then the city calls.'],
      ['vale', 'Come alone if you must. We match by numbers. One against one, two against two. The first night is gentle. I insist on it.'],
      ['maren', 'She runs the league that makes them dangerous, and she owns the company that sells protection from them. I am just saying it out loud once.']],
      pick: [
        { t: 'Join under your own name', h: 'Honor. She will watch you closely.', fx: { honor: 5, fame: 4, league: 1 }, say: [['vale', 'How refreshing. I will have it embroidered.']] },
        { t: 'Let her think you can be bought', h: 'A move of her own kind. Access, cash, and people talk.', fx: { access: 1, honor: -5, cash: 20, calc: 1, league: 1 }, say: [['vale', 'Everyone can. You just said it faster.']] },
        { t: 'Not yet', h: 'The league carries on without you. You can join any Saturday.', fx: {}, say: [['vale', 'The door is always open. The table, less so.']] }] },
    { id: 'sister', n: 4, place: 'Low Tide, the back door', lines: [
      ['marva', 'You are hiring. I am strong and I do not talk.'],
      ['marva', 'My sister was at Cable Street. Third one through the door. I came to see what kind of person gave that order.'],
      ['marva', 'I heard there were two pages. Did you know?']],
      pick: [
        { t: 'Tell her the truth', h: 'You knew. You were told there was a second page and you never asked to see it.', fx: { hire: 'marva', t: { marva: 14 }, honor: 2, flag: 'told' }, say: [['marva', 'You never asked.'], ['you', 'She looks at you for a long time. Then she takes the good chair.'], ['marva', 'All right. What time do we start?']] },
        { t: 'Lie: "There was only one page."', h: 'Easier tonight. It is a small lie. It is about her sister.', fx: { hire: 'marva', t: { marva: 6 }, flag: 'lie' }, say: [['marva', 'One page. Right.'], ['marva', 'What time do we start?']] }] },
    { id: 'mirror', n: 4, late: 1, place: 'The street outside, after', lines: [
      ['josiah', 'You are the one who held. I am the one who did not. I had six people on a floor that was humming, and I said out, and Halcyon said I had cost them a contract.'],
      ['josiah', 'Everybody lived. I have a letter about it. It is not a nice letter.']],
      pick: [
        { t: '"You were right."', h: 'It costs something to say. He may come looking for work.', fx: { flag: 'mirror', honor: 3 }, say: [['josiah', 'I know I was right. I wanted to hear what it sounded like from you.']] },
        { t: '"You were lucky."', h: 'He stays where he is.', fx: { rp: { halcyon: 1 } }, say: [['josiah', 'Both can be true.'], ['you', 'He walks back to a very clean truck.']] }] },
    { id: 'stew', n: 5, place: 'Low Tide, the small table', lines: [
      ['maren', 'This is Pell. He runs parcels for us. He wants to run something heavier. I said ask you, so he is asking you, and he will not stop.'],
      ['jules', 'I read the report. The Cable Street one, it is only two words. I had a question. When they asked if they could come out, how long did you think about it?'],
      ['marva', 'The spoon stops halfway to her mouth.', 'Nobody at the table moves.'],
      ['kofi', 'Aldous always said that was the best question nobody asked him.']],
      pick: [
        { t: 'Honest', h: '"Not long enough."', fx: { hire: 'jules', t: { jules: 8, marva: 6 } }, say: [['jules', 'Okay. Thank you.'], ['jules', 'I thought you would say something longer.']] },
        { t: 'Joke', h: '"Longer than you thought about that question."', fx: { hire: 'jules', t: { jules: 5, marva: -3 } }, say: [['jules', 'That is fair. That is really fair.'], ['marva', 'Eat, Pell.']] },
        { t: 'Shut it down', h: '"We do not do that at this table."', fx: { hire: 'jules', t: { jules: -6 }, flag: 'shut' }, say: [['jules', 'Sorry. Sorry. Is there more bread?'], ['kofi', 'There used to be a rule about bread.']] },
        { t: 'Turn it back', h: '"How long would you have needed?"', fx: { hire: 'jules', t: { jules: 6, marva: 3 }, read: .25 }, say: [['jules', 'I do not know. I would want to know who was asking.'], ['marva', 'Good answer.']] }] },
    { id: 'curfew', n: 5, late: 1, place: 'Council steps, morning', lines: [
      ['moss', 'Forty shopkeepers are in my office. They say your guards scare off customers. They also say they were robbed twice this week.'], ['moss', 'They want both things fixed. I need one of them.']],
      pick: [
        { t: 'Night market: lights, music, late opening', h: 'Economy up a lot. Safety down.', fx: { econ: 14, safety: -9, fame: 2, fam: { teo: 4 } }, say: [['moss', 'You are going to give me a heart attack and a balanced budget.']] },
        { t: 'Close Ferry Street at ten', h: 'Safety up a lot. Economy down.', fx: { safety: 14, econ: -9, fam: { maren: 3 } }, say: [['moss', 'They will hate you. They will also sleep.']] },
        { t: 'Pay for doormen yourself', h: 'Costs 30. Both go up a little.', fx: { cash: -30, safety: 6, econ: 6, honor: 4, fame: 3 }, say: [['moss', 'Nobody has ever answered that question with their own wallet.']] }] },
    { id: 'fuse', n: 6, sat: 1, place: 'Under the stands, one hour to the bell', lines: [
      ['errol', 'You! Low Tide! I am the best thing on tonight\'s card and I am not on tonight\'s card. Fix that.'],
      ['errol', 'I cook, I fight, and I am told I have presence. I left my last crew because I won a bout and they put somebody else on the poster.'],
      ['marva', 'He has been talking since the car park.']],
      pick: [
        { t: 'Give him a place, and his name on the poster', h: 'He joins. He needs a slot to go out.', fx: { hire: 'errol', t: { errol: 10 }, fame: 2 }, say: [['errol', 'Big letters. I want to see it from space.']] },
        { t: 'Give him a place. No poster', h: 'He joins, and he will bring it up.', fx: { hire: 'errol', t: { errol: -4 } }, say: [['errol', 'Fine. FINE. I will earn the poster.'], ['marva', 'He will never stop.']] },
        { t: 'Not yet', h: 'He will be looking for work. You can hire him later.', fx: { flag: 'fuse' }, say: [['errol', 'Your loss! I will be at the bar telling everybody about your loss!']] }] },
    { id: 'bribe', n: 6, late: 1, place: 'Vale\'s box, after the crowd', law: ['Pay off the debt and keep the person', 'She did not offer you money. She offered to be the one you owe.'], tell: 'She says your brother\'s name before you have mentioned him, then straightens the cup so the handle faces you.', lines: [
      ['vale', 'You were very good to watch. I have a gift, and it is a boring one. Your family owes a great deal of money. As of tonight it need not.'],
      ['vale', 'The debt goes. A seat at Halcyon is yours whenever you are tired. I ask for nothing, which I realise sounds like asking.'],
      ['teo', 'I am going to say this quietly. That is the whole building. We could sleep.'],
      ['maren', 'Nobody clears a debt. They buy it.']],
      pick: [
        { t: 'Take it', h: 'The debt is gone. She has something on you. Teo is with you, Maren is not.', fx: { debt: -999, cash: 30, honor: -9, trust: -6, calc: 1, heat: -2, flag: 'bribe', fam: { teo: 14, maren: -14 } }, say: [['vale', 'There. Was that so terrible?'], ['maren', 'I am going to go and lock up.']] },
        { t: 'Refuse', h: 'Honor and trust. The debt grows. Maren is with you, Teo is not.', fx: { debt: 25, honor: 7, trust: 6, fam: { maren: 14, teo: -10 } }, say: [['vale', 'Then I hope it stays a matter of principle. Those are so hard to heat.'], ['teo', 'Great. Lovely. I will tell the building.']] },
        { t: 'Stall: "Let me think about how to thank you."', h: 'Say nothing true. It buys time and costs a little of you.', fx: { calc: 1, heat: 1, read: .25, flag: 'stalled', fam: { maren: 3, teo: 3 } }, say: [['vale', 'Take your time.'], ['you', 'She looks, for the first time, like somebody doing sums.']] }] },
    { id: 'laundromat', n: 7, place: 'A laundromat on Helix Row, 01:00', law: ['One true thing, to hide the rest', 'He admitted to the signature so you would stop asking about the page.'], tell: 'He folds the same white shirt twice. There is a Halcyon badge on it, and it is not his size.', lines: [
      ['reyne', 'You are close to something, and you will find my name on it. So let me save us both the trouble. I signed the report.'],
      ['reyne', 'Stop looking. The guard contract becomes permanent. The city keeps its lights on. Nobody at Cable Street gets less dead because you read a file.']],
      pick: [
        { t: 'Accept', h: 'Cash, a quieter city, and the file closes. You will have to live with who hears about it.', fx: { cash: 60, safety: 6, heat: -2, honor: -8, calc: 1, trust: -4, flag: 'deal' }, say: [['reyne', 'Good. We were always better on the same side.']] },
        { t: 'Refuse', h: 'Honor and trust. He sends word ahead of you.', fx: { honor: 8, trust: 5, rp: { halcyon: 1 } }, say: [['reyne', 'You always did hold too long.']] },
        { t: '"It sounds like somebody you love works there."', h: 'Turn him. It only lands if you have read him right.', fx: { turn: 1 }, say: [] }] },
    { id: 'undertow', n: 7, late: 1, place: 'Undertow boathouse', lines: [
      ['ines', 'We are done. Six weeks without a contract. Halcyon has offered to take my people and my boats.'], ['ines', 'I would rather ask you first. I remember when you were one person and a napkin. It was last week.']],
      pick: [
        { t: 'Hire Ines', h: 'Costs 45. A veteran fire shaper joins. Undertow is gone.', fx: { cash: -45, hire: 'ines', rp: { undertow: -12 }, honor: 4 }, say: [['ines', 'I bring my own kettle. That is not up for debate.']] },
        { t: 'Lend her the money', h: 'Costs 35. Undertow survives and stands with you.', fx: { cash: -35, flag: 'ally', honor: 8, rp: { undertow: 1 } }, say: [['ines', 'I will pay you back. In boats, probably.']] },
        { t: 'Let them fold', h: 'Free. Halcyon gets stronger.', fx: { rp: { undertow: -12, halcyon: 2 } }, say: [['ines', 'Fair. I would have had to think about it too.']] }] },
    { id: 'tea_a', n: 8, when: C => C.alive('marva') && !!C.flags.lie, place: 'A quiet, expensive tea room. You watch through the window', law: ['Find what somebody cannot put down, then hand it to them', 'She never raised her voice. She found the one thing Bedrock could not put down, and passed it across the table.'], tell: 'Vale does not look at Bedrock while she reads. She looks at the window.', lines: [
      ['vale', 'I am sorry about your sister. I mean that. I think you should have this. I think somebody should have given it to you before I did.'],
      ['you', 'A single page, eleven years old. Her sister\'s name. Under it, the reply to the hold order, logged by a man who was not there.'],
      ['marva', 'There was only one page.'],
      ['vale', 'Is that what you were told?'],
      ['you', 'Bedrock folds the page once. She puts it inside her coat. She does not drink the tea.']],
      pick: [
        { t: 'Go in', h: 'Say it in front of Vale.', fx: { expose: 1, t: { marva: -16 }, honor: 3 }, say: [['marva', 'Not here.'], ['vale', 'Oh, please. Do sit.'], ['marva', 'I said not here.']] },
        { t: 'Wait outside for her', h: 'Say it on the pavement.', fx: { expose: 1, t: { marva: -20 } }, say: [['marva', 'You had four nights.'], ['you', 'She walks home on the other side of the street.']] },
        { t: 'Leave before she sees you', h: 'She already has.', fx: { expose: 1, t: { marva: -34 }, trust: -4 }, say: [['you', 'She was looking at the window too.']] }] },
    { id: 'tea_b', n: 8, when: C => C.alive('marva') && !C.flags.lie, place: 'A quiet, expensive tea room. You watch through the window', law: ['Find what somebody cannot put down, then hand it to them', 'It failed because you had already handed it over yourself. That is the only counter there is.'], tell: 'Vale has the folder open before the tea arrives. She is in a hurry, and she never is.', lines: [
      ['vale', 'I am sorry about your sister. I mean that. There is a page I think you should'],
      ['marva', 'I was already told about the second page.'],
      ['you', 'Vale sets the folder down.'],
      ['vale', 'Were you. Then you will want to know who wrote it. Aldous Reyne. He was not even in the building.'],
      ['marva', 'Can I keep this?'],
      ['you', 'She takes it before Vale answers. She brings it straight to you.']],
      pick: [{ t: 'Read it together', h: 'Two people wrote the order at Cable Street. One of them was you.', fx: { truth: 'page', t: { marva: 14 } }, say: [['marva', 'He answered them. In your name. Before you did.'], ['marva', 'You still said hold.'], ['you', 'Yes.'], ['marva', 'Okay.']] }] },
    { id: 'tea_c', n: 8, when: C => !C.alive('marva'), place: 'A quiet, expensive tea room', lines: [['vale', 'I had this page ready for somebody else. You will have to do.'], ['you', 'Two people wrote the order at Cable Street. One of them was you. The other was not in the building.']], pick: [{ t: 'Take the page', h: 'It is still proof.', fx: { truth: 'page' }, say: [['vale', 'I find people hold on to paper better than to each other.']] }] },
    { id: 'loyal8', n: 8, late: 1, when: C => C.debt > 0, place: 'Low Tide, the kitchen, door closed', lines: [
      ['maren', 'I can sell the freight licence. It pays most of what we owe, and we sleep, and we are a gym.'],
      ['teo', 'Or I take bets on your next match, in advance, from everybody. It pays all of it. If you win. You are going to win.']],
      pick: [
        { t: 'Sell the licence', h: 'Debt drops by 60. Slower, and clean. Maren\'s way.', fx: { debt: -60, econ: -4, fam: { maren: 12, teo: -8 } }, say: [['maren', 'Thank you. I will cry about it on Sunday.']] },
        { t: 'Let Teo run the book', h: 'Debt drops by 90. Heat rises. Teo\'s way.', fx: { debt: -90, heat: 2, honor: -4, fam: { teo: 12, maren: -10 } }, say: [['teo', 'You will not regret this. You might regret this.']] },
        { t: 'Neither', h: 'You carry it.', fx: { honor: 2 }, say: [['maren', 'Then eat. Carrying needs eating.']] }] },
    { id: 'dov', n: 9, sat: 1, place: 'Low Tide, the back room', lines: [
      ['kofi', 'I have eaten in your sister\'s kitchen for six years and never said it. I was old unit. I was Aldous\'s man. I still am, a bit.'],
      ['kofi', 'But he has stopped answering me, and I would like to stand somewhere while I am still standing. If you will have it.'],
      ['kofi', 'I should ask. Did he make you an offer?']],
      pick: [
        { t: 'Tell him everything about Reyne', h: 'He joins, and he knows.', fx: { hire: 'kofi', t: { kofi: 12 }, honor: 2, flag: 'dovknows' }, say: [['kofi', 'Hm. Yes. That sounds like him.'], ['kofi', 'He used to be better than that. So did I.']] },
        { t: 'Say it was nothing', h: 'He joins. If there was a deal, he will find out.', fx: { hire: 'kofi', dovcheck: 1 }, say: [['kofi', 'Nothing. All right.']] }] },
    { id: 'poach', n: 10, when: C => !!C.weakest(), place: 'Low Tide, a very nice envelope', lines: [
      ['odile', 'I am writing to {weak}. Better pay, better coffee, a pension. I thought you should hear it from me.'], ['you', '{weak} has been eating at the end of the table lately. Odile did her homework.']],
      pick: [
        { t: 'Match the offer', h: 'Costs 35. They stay, and they know you fought for it.', fx: { cash: -35, weak: 22 }, say: [['odile', 'Expensive. I would have done the same.']] },
        { t: 'Ask them to stay', h: 'Free. It works only if there is something left to ask with.', fx: { beg: 1 }, say: [] },
        { t: 'Let them go', h: 'You lose them. Halcyon gains them.', fx: { gone: 1, rp: { halcyon: 1 } }, say: [['odile', 'Gracious. I will send the old coffee machine over.']] }] },
    { id: 'supper_01', n: 9, late: 1, when: C => C.crew().length >= 2, place: 'Low Tide, the kitchen, after the bout', lines: [
      ['errol', 'Did you see it? Did ANYBODY see it? Somebody say something about my feet. My feet were poetry.', 'There is a chair where the loud one used to sit. Pell tries a joke and it does not land.'],
      ['marva', 'Well done. You\'d say that to a sandwich, and so would I.'],
      ['jules', 'Is there a rule about boots? In the league? Because one of them had metal in his. Nobody said anything. Who do you tell?'],
      ['kofi', 'Aldous would have caught the boots. He caught everything. He used to walk the edge of the ring before we']],
      pick: [
        { t: '"Fuse, you were great. Eat."', h: 'Warm', when: C => C.alive('errol'), fx: { t: { errol: 10 } }, say: [['errol', 'Thank you. That is all I wanted. That is genuinely all I wanted.'], ['you', 'He eats. The table lets its shoulders down.']] },
        { t: '"I was admiring the stew. It\'s the only thing here that listens."', h: 'Dry', fx: { t: { marva: 6 }, trust: 2 }, say: [['you', 'A short laugh. It breaks the chill in the room.'], ['marva', 'It is good stew.']] },
        { t: '"Dov, don\'t."', h: 'Blunt', when: C => C.alive('kofi'), fx: { t: { kofi: -8 }, flag: 'dovshut' }, say: [['you', 'Silence drops back over the table. Dov looks at his hands and goes quiet.']] },
        { t: '"Pell, what did you think of the bout?"', h: 'Evasive', when: C => C.alive('jules'), fx: { t: { jules: 8 } }, say: [['jules', 'Me? I thought, honestly, I thought everyone was scared and nobody was allowed to say.'], ['you', 'Nobody finishes Dov\'s sentence for him.']] }] },
    { id: 'mole', n: 9, late: 1, when: C => C.alive('jules'), place: 'Low Tide, the back room, 04:00', leak: 1, law: ['Sit at the table, listen for the other side', 'The leak was not a spy. It was a kid whose mother owed money.'], lines: [
      ['you', 'Something about tonight has been wrong since supper. Vale knew the order you were fighting in.'],
      ['jules', 'She bought my mother\'s debt. In August. She said I only had to answer questions, and I am good at questions.'],
      ['jules', 'I never told her about the table. I want you to know I never told her about the table.']],
      pick: [
        { t: 'Understand him', h: 'He stays. Vale loses her ears.', fx: { t: { jules: 24 }, trust: 3, honor: 2 }, say: [['jules', 'You are not angry.'], ['you', 'You are furious. You put a plate in front of him anyway.']] },
        { t: 'Turn him: let him keep talking, with your words', h: 'A move of her own kind. Vale hears what you want her to.', fx: { calc: 1, t: { jules: -8 }, flag: 'turnedpell', rp: { halcyon: -2 } }, say: [['jules', 'So I lie to her for you instead.'], ['jules', 'Okay. It is the same job.']] },
        { t: 'Throw him out', h: 'He is gone. She will have him by morning.', fx: { leave: 'jules', trust: -5, rp: { halcyon: 1 } }, say: [['jules', 'Can I say bye to Bedrock?'], ['you', 'He leaves his cup washed and upside down on the rack.']] }] },
    { id: 'tape', n: 10, place: 'Three ways to the same tape', lines: [
      ['you', 'There is a recording. Eleven years old, four voices, and yours. Vale paid for the first test of an amplifier, and somebody switched it on under a floor with your team on it.'],
      ['vale', 'I hear you are looking for a tape. I collect them. I could let you have a copy. It would be so much nicer than you taking one.'],
      ['reyne', 'I kept the original. I do not know why I kept it. Yes I do.']],
      pick: [
        { t: 'Ask Reyne for it', h: 'Only if you turned him.', when: C => !!C.flags.turned, fx: { truth: 'tape', honor: 4 }, say: [['reyne', 'My daughter hears it first. That is my price. Then you.']] },
        { t: 'Buy the copy from Vale', h: 'Costs 45. She will know exactly what you have.', fx: { cash: -45, truth: 'tape', calc: 1, rp: { halcyon: 1 } }, say: [['vale', 'I do hope it sounds the way you remember.']] },
        { t: 'Steal it', h: 'Heat, and it is not clean.', fx: { truth: 'tape', heat: 3, honor: -4, safety: -3 }, say: [['you', 'It takes nine minutes. You do not listen to it in the van. Nobody asks why.']] },
        { t: 'Leave it', h: 'You already know what is on it.', fx: { honor: 1 }, say: [['you', 'You have been hearing it for eleven years.']] }] },
    { id: 'blackout', n: 11, place: 'The Ferry Street substation, 02:14', law: ['Put them back where it hurts and see what they do', 'She did not want the lights off. She wanted to hear what you would say this time.'], tell: 'The threat was phoned in to you by name. Not to the city. To you.', lines: [
      ['moss', 'Somebody is in the substation. If it goes, the hospital goes, the bridge goes, all of it. Your people are already inside. I am sorry. I did not know who else to send.'],
      ['errol', 'Boss, the floor is humming. Is it meant to hum?', 'On the radio, one of the reserves: "Commander, the floor is humming. Is it meant to hum?"'],
      ['marva', 'She does not say anything. She is standing next to you with her hand flat on the wall, feeling it.'],
      ['jules', 'Do we pull back? Commander? Do we pull back?', '"Do we pull back?"']],
      pick: [
        { t: 'Hold', h: 'The city stays lit. Somebody will not walk out.', fx: { hold: 1, safety: 12, econ: 8, fame: 8 }, say: [] },
        { t: 'Pull back', h: 'Everyone lives. The city goes dark, and the city will remember.', fx: { safety: -24, econ: -12, honor: 3, trust: 12, t: { marva: 14 }, flag: 'pulled' }, say: [['you', 'You hear yourself say it. They come out one at a time, and you count them, and you count them again.'], ['you', 'Behind them, the lights go out one street at a time, all the way to the water.'], ['marva', 'So that is what it sounds like.']] }] },
    { id: 'loyal11', n: 11, late: 1, place: 'Low Tide, the kitchen, late', lines: [
      ['maren', 'Tomorrow you walk into her office. Get the names cleared and come home. That is enough. It has to be enough.'], ['teo', 'Or do not come home. Sit down in the chair. Somebody is going to be in it on Sunday, and I would rather know them.']],
      pick: [
        { t: '"I am coming home."', h: 'A quiet trade gets easier to make.', fx: { fam: { maren: 12, teo: -5 } }, say: [['maren', 'I will leave the light on. If there is light.']] },
        { t: '"It is a good chair."', h: 'Her chair comes within reach.', fx: { calc: 1, fam: { teo: 12, maren: -8 } }, say: [['teo', 'Ha. Oh, you mean it.']] },
        { t: '"I do not know yet."', h: 'True.', fx: { trust: 2 }, say: [['maren', 'Good. I would worry if you did.']] }] },
    { id: 'eve', n: 12, place: 'Under the stands, the final', lines: [
      ['you', 'Twenty thousand people upstairs, watching the final. Vale\'s office is one floor above them. Her own people are on the door.'],
      ['errol', 'I want it noted that I could be in that final. I am choosing this. Write that down.'],
      ['kofi', 'It is a good night for it. It was raining at Cable Street, too.'],
      ['marva', 'I will be behind you.', 'Nobody is standing where Bedrock stood.']] } ],
  // the wall: said once for everyone you lose
  wall: { place: 'Low Tide, the kitchen', lines: [['you', '{dead}. {deadName}. Maren lays the table for the same number as always. Nobody corrects her.'], ['moss', 'I am so sorry. I have to ask who is on shift tonight.']],
    pick: [
      { t: 'Stop. Bury them properly', h: 'Costs 25 and safety slips. The crew needs it.', fx: { cash: -25, safety: -5, trust: 8 }, say: [['you', 'Everyone comes. Even Toll. He stands at the back and leaves first.']] },
      { t: 'Keep the shift running', h: 'The city holds. The crew notices.', fx: { safety: 3, trust: -8 }, say: [['you', 'Nobody argues. That is the part you remember.']] }] },
  // ---- night 12, second beat. she only asks if you never lied, or she never found out
  q_ask: { id: 'q_ask', place: 'The doorway of Vale\'s office', lines: [['marva', 'Before you go in.'], ['marva', 'If they asked you again. Same night, same floor. Would you give the order?']], ask: 1 },
  q_knows: { id: 'q_knows', place: 'The doorway of Vale\'s office', lines: [['marva', 'Don\'t answer anything yet.'], ['marva', 'I\'m not asking if you\'d give the order again. I know there were two pages, and I know you knew.']],
    pick: [
      { t: '"I should have told you the night I knew."', h: 'Honest regret', fx: { bed: 1 }, say: [['marva', 'That\'s the truest thing you\'ve said to me. It doesn\'t change what I do next.']] },
      { t: '"You\'d have left."', h: 'Pragmatic defence', fx: { bed: 1 }, say: [['marva', 'Maybe. I\'d have made that choice with my eyes open.']] },
      { t: '(Say nothing.)', h: 'Silence', fx: { bed: 1 }, say: [['marva', 'That\'s an answer too.'], ['you', 'Her eyes drop to the second page in her coat.']] }] },
  q_none: { id: 'q_none', place: 'The doorway of Vale\'s office', lines: [['you', 'Eleven years ago four people asked if they could pull back. Nobody is standing here to ask you now. You find you have been waiting for it anyway.']], ask: 1 },
  WHY: { // why you said hold. rolled at the start, answered at the end
    certainty: { n: 'You were certain', t: 'The mission would work, and pulling back would waste lives.', yes: '"I\'d have to believe I was right, and I did. I still can\'t prove it."', no: '"I was right about the mission and wrong about the cost. They were asking me, and I didn\'t listen."' },
    fear: { n: 'You were afraid', t: 'Of what leaving would cost you.', yes: '"I\'d say yes again if I were still afraid, and that\'s the worst part."', no: '"I held because I couldn\'t face what came next. They paid for my fear."' },
    orders: { n: 'You were told to', t: 'The word came from above, and you passed it down.', yes: '"I\'d follow the order. That\'s what I told myself. I\'m not sure it was true."', no: '"I\'d say no and take the consequences. I let someone else\'s name carry the weight."' },
    bet: { n: 'You took a bet', t: 'The risk was worth the prize. You were not the one standing on the floor.', yes: '"If the odds were the same, I\'d try. That\'s the part I can\'t forgive."', no: '"I gambled with people who had no say. I won\'t do it again."' } },
  bed: { holds: [['marva', 'All right.'], ['you', 'She turns around and puts her back against the door. Nobody is coming in behind you, and nobody is getting out.']], walks: [['marva', 'I am going home now. I wanted to hear it, and I heard it.'], ['you', 'She takes her father\'s vest off, folds it, and hands it to you. You listen to her go down the stairs.']], against: [['marva', 'Then I will tell it myself.'], ['you', 'She steps between you and the desk. The second page is in her hand. She is not talking to you any more. She is talking to the room.']] },
  final: { place: 'Vale\'s office', lines: [
      ['vale', 'Come in. There is tea. You have made a terrible mess of my hallway.'],
      ['vale', 'I fill this building every week. I feed four thousand families. Take me out and it all goes dark. You of all people know what happens after a brave order.']] },
  finals: [
    { id: 'public', t: 'Go public: play the tape to the arena', h: 'Everything comes out, your name first.', need: 6, has: ['tape'] },
    { id: 'arrest', t: 'Arrest her', h: 'It holds only if you can tie her money to the test.', need: 5, any: ['testimony', 'tape'] },
    { id: 'trade', t: 'A quiet trade: the names cleared, she keeps the league', h: 'Maren\'s way. Four families get a real page.', need: 4 },
    { id: 'chair', t: 'Take her chair', h: 'Teo\'s way. You have learned how it is done.', chair: 1 },
    { id: 'leave', t: 'Put the cup down and take your people home', h: 'No proof, no chair. Everyone who is left walks out.' } ],
  endings: {
    public: { name: 'Four Names', text: ['You put the tape on in the middle of the final. It runs four minutes. Twenty thousand people hear somebody ask to come out, and they hear what you said.', 'The league closes. Reyne hands in his badge himself. For a while the docks are very quiet.', 'The report on Cable Street is eleven pages long now. It has four names on the front. Yours is on page two, where you asked them to put it.'] },
    arrest: { name: 'In Cuffs', text: ['You walk her out through the front, past everyone, with the ledger under your arm.', 'It holds. The payment, the test, the page, in that order. The trial takes two years, and she is on the wrong side of it for all of them.', 'The guard contract is yours. Moss sends flowers. The card has two words on it, and they are not the ones on the report.'] },
    walks: { name: 'Not Enough', text: ['You walk her out through the front. She is home by breakfast. You had proof of a test and proof of a payment, and nothing that joined them. She could name every hole.', 'Reyne takes the blame for all of it, quietly, for a price.', 'You go back to the kitchen. There is always another Saturday.'] },
    trade: { name: 'Corrected', text: ['Vale signs in the car. She keeps the league. You keep your sister\'s name out of the papers.', 'The report changes. No press, no speech. A clerk brings the new copy in a plain envelope, and it has four names in it.', C => C.bed === 'holds' ? 'Bedrock reads it, folds it, and asks what time she is on tomorrow.' : 'You read it once and send it to an address you got from Bedrock\'s old file. Nobody writes back.'] },
    chair: { name: 'The Chair', text: ['It is a very good chair. The view covers the whole ring and most of the city.', 'Prices settle. Every crew in Port Meridian fights on Saturdays and answers your phone on Sundays. Maren sends the freight licence back in an envelope with no letter in it.', 'Odile brings your tea the first week. It takes you a month to notice that nobody tells you bad news anymore.'] },
    leave: { name: 'Everyone Who Is Left', text: ['You put the cup down. You did not drink it. You count your people out of the building, and then you count them again.', 'Vale keeps the ring. The report stays two words long.', 'Low Tide opens for breakfast at six, as usual. It is not nothing.'] },
    beaten: { name: 'Hold', text: ['They stop you in the hallway outside her office. Vale steps over the glass on her way out.', 'The report is two words long. Somebody else signs it this time.'] },
    gone: { name: 'Two Words', text: ['You taught other people to walk out. You never did get good at it yourself.', 'Maren keeps your chair where it was. Teo stops borrowing money for almost a year.'] },
    fallen: { name: 'City Falls', text: ['Moss reads the letter out herself. The streets are not safe, and she cannot pretend they are.', 'Halcyon takes the guard contract that night. Their trucks are very clean.'] },
    broke: { name: 'Lights Out', text: ['The shops close one street at a time. A city with no money does not need a guard. It needs a removal van.', 'Halcyon buys the contract, and then the building.'] },
    bust: { name: 'Low Tide Closes', text: ['The bank takes the van first, then the gym, then the table.', 'Maren turns the sign round herself. Teo holds the ladder. Nobody says whose idea it was, at the time.'] } },
  coda: { // ten years on. how you played decides how the city talks
    clean: 'Ten years on, there is a gym on Ferry Street where kids learn to take a hit and to stop. Nobody there has ever heard the word amplifier. There is a photograph of four people by the door, and a rule that you touch the frame on the way in.',
    mixed: 'Ten years on, people argue about you in bars. Some say you saved the city. Some say you learned her tricks to do it. They are both describing the same week, and both of them are right about it.',
    vale: 'Ten years on, a young commander sits down across from you. You pour the tea first. You hear yourself say it is only tea. Somewhere behind you a door closes softly, and you cannot remember when you started having it oiled.' },
  // ---- the work ----
  districts: { docks: ['Docks', 78, 150], helix: ['Helix Row', 268, 52], ring: ['Meridian Ring', 182, 96], ferry: ['Ferry Street', 116, 62], exchange: ['Exchange', 290, 128] },
  cases: [['dock', 'docks'], ['lab', 'helix'], ['ring', 'ring'], ['shop', 'ferry']],
  jobs: [
    { id: 'clerk', t: 1, base: 'clerk', at: 'ferry', client: 'A pharmacy clerk', care: 'name', pay: 40, s: 3, e: 1, name: 'Night Clerk', line: 'Two men sent the clerk home and stayed. The clerk called Low Tide because nobody else answers at one in the morning.', rivals: [] },
    { id: 'repo', t: 1, base: 'repo', at: 'docks', client: 'Meridian Mutual, small loans', care: 'price', pay: 46, s: 1, e: 3, name: 'Repossession', line: 'A truck, some papers, and three people paid to stand next to them.', rivals: ['tollmen'] },
    { id: 'flat', t: 1, base: 'flat', at: 'helix', client: 'A worried sister', care: 'name', pay: 34, s: 4, e: 0, honor: 5, name: 'Fourth Floor', line: 'Her sister saw something. Two men are sitting with her until somebody decides.', rivals: [] },
    { id: 'meter', t: 1, base: 'meter', at: 'exchange', client: 'The light company', care: 'price', pay: 48, s: 1, e: 4, name: 'Meter Room', line: 'A whole tower is paying somebody else\'s light bill. The bypass has guards, which tells you how much it is worth.', rivals: ['tollmen'] },
    { id: 'press', t: 1, base: 'press', at: 'ferry', client: 'A night printer', care: 'name', pay: 44, s: 3, e: 2, name: 'Late Edition', line: 'Three men walked into the print shop before the morning run and locked the back door.', rivals: [] },
    { id: 'wash', t: 1, base: 'wash', at: 'helix', client: 'The laundry owner', care: 'price', pay: 46, s: 2, e: 3, name: 'Last Load', line: 'Someone moved into the boiler room behind the coin laundry and told the owner to wait outside.', rivals: ['tollmen'] },
    { id: 'yard', t: 3, base: 'yard', at: 'docks', client: 'Port Authority', care: 'price', pay: 95, s: 5, e: 7, name: 'Hold the Yard', line: 'Crews are fighting over the container yard. They want it to be yours by morning.', rivals: ['tollmen', 'halcyon'] },
    { id: 'reeds', t: 2, base: 'canal', at: 'docks', client: 'The harbour pilots', care: 'name', pay: 90, s: 5, e: 5, name: 'Salt Canal Crossing', line: 'A ledger in a lockhouse, a marsh full of people who do not want it read, and three deep channels in the way.', rivals: ['undertow'] },
    { id: 'gardens', t: 2, base: 'market', at: 'ferry', client: 'Founders Gardens trust', care: 'name', pay: 88, s: 8, e: 4, name: 'Lantern Walk', line: 'Eight strangers in a public garden after closing, looking for one bag. The trust would like the trees left standing.', rivals: ['halcyon'] },
    { id: 'quarry', t: 2, base: 'convoy', at: 'exchange', client: 'A lawyer who will not say whose', care: 'price', pay: 100, s: 5, e: 4, honor: 3, name: 'Dead Stop', line: 'A witness is shut in a hut in the old quarry. Bring him out breathing.', rivals: ['tollmen'] },
    { id: 'jetty', t: 3, base: 'pier', at: 'docks', client: 'The dockmaster\'s family', care: 'name', pay: 105, s: 7, e: 6, honor: 4, name: 'East Basin', line: 'Vera kept the mooring log. Now somebody is keeping Vera.', rivals: ['undertow', 'tollmen'] },
    { id: 'lights', t: 3, base: 'lights', at: 'ferry', client: 'Ferry Street traders', care: 'name', pay: 80, s: 9, e: 5, name: 'Keep the Lights On', line: 'Someone keeps attacking the substation. If it goes, the whole street goes.', rivals: ['undertow', 'halcyon'] },
    { id: 'bank', t: 2, base: 'bank', at: 'exchange', client: 'Meridian Mutual', care: 'name', pay: 110, s: 3, e: 10, name: 'Payday', line: 'Armed crew inside the bank, the night before wages go out.', rivals: ['halcyon', 'undertow'] },
    { id: 'shake', t: 2, base: 'shop', flip: 1, thin: 1, at: 'ferry', client: 'A pharmacist on Ferry Street', care: 'name', pay: 60, s: 9, e: 4, name: 'Insurance', line: 'He pays the Tollmen every week. Tonight he stopped, and they moved in.', rivals: ['undertow'],
      brief: ['A pharmacist stopped paying protection. The people he was paying are now standing in his shop.', 'They keep a ledger of every business on the street in the back office. Get it and the whole racket ends.'], goal: 'Take the protection ledger from the back office', open: [['fire', 'They sell protection. Tonight they need some.'], ['earth', 'Mind the shelves. That is somebody\'s medicine.']], end: [['air', 'Forty shops in this book. Forty.'], ['earth', 'Thirty-nine. We were in the first one.']], found: 'The pharmacist would not take a thank you. He gave you a paper bag of plasters and told you to keep it in the van.' },
    { id: 'cargo', t: 2, base: 'dock', flip: 1, at: 'docks', client: 'Corrow Shipping', care: 'price', pay: 85, s: 4, e: 7, name: 'Lost Cargo', line: 'Three containers and the paperwork went missing. They know exactly which shed.', rivals: ['tollmen', 'undertow'],
      brief: ['Corrow Shipping lost three containers this month. Tonight they found out where they went.', 'They want the paperwork back, so the insurers pay. Whatever happens to the crew inside is between you and the crew inside.'], goal: 'Recover the shipping papers', open: [['water', 'Same kind of shed as the first one. Mirrored.'], ['fire', 'So we do the same thing, backwards.']], end: [['water', 'Papers are here. So are two crates Corrow did not mention.'], ['fire', 'Amplifiers?'], ['water', 'Whisky.']], found: 'Corrow paid the same night, in full, which tells you what the paperwork was worth.' },
    { id: 'cold', t: 3, base: 'lab', flip: 1, thin: 3, at: 'helix', client: 'Helix Row Holdings', care: 'price', pay: 105, s: 2, e: 9, name: 'Cold Storage', line: 'Their own security locked them out and is selling the research.', rivals: ['halcyon', 'tollmen'],
      brief: ['A biotech firm stopped paying its security. Its security kept the building.', 'The research files are in the vault. The company wants them back before the morning buyer arrives.'], goal: 'Pull the research files from the vault', open: [['earth', 'Plastic floors again. I hate this street.'], ['water', 'It hates us back.']], end: [['water', 'Files are out. Buyer was Halcyon.'], ['air', 'The crew bidding against us for this job?'], ['water', 'That crew, yes.']], found: 'Halcyon bid on protecting the files it was planning to buy. Nobody at the client seemed surprised.' },
    { id: 'dirty', t: 2, base: 'bank', flip: 1, thin: 1, at: 'exchange', client: 'Somebody with no name', care: 'price', pay: 190, s: -7, e: -3, honor: -14, dirty: 1, name: 'No Questions', line: 'Double money. Empty a private vault before the police audit it. Your squad will know what it is.', rivals: ['tollmen'],
      brief: ['There is no client on this one, just an address and a price. A private vault has papers in it that somebody does not want audited.', 'The guards are hired men doing a job, same as you. Your people have noticed.'], goal: 'Take the papers from the vault', open: [['air', 'So who are the bad guys in this one?'], ['water', 'Keep moving.']], end: [['fire', 'Money is in the van. Nobody is talking about it.']], found: 'The money was exactly right. There was no receipt.' },
  ],
  maps: [
    { id: 'clerk', solo: 1, name: 'Night Clerk', place: 'All-night pharmacy, Ferry Street, 01:15', tag: 'Small job', map: ['##############', '#....#,,,,,,,#', '#.E..#,ss,ss,#', '#....D,ss,ss,#', '#..1.#,,,,,,,#', '######,,,,1,,#', '#....#,ss,ss,#', '#.c..D,ss,ss,#', '#....#,,,,,,,#', '#.c..#kkk,,,,#', '#....#,,,,,,,#', '##D####GG#D###', '::::::::::::::', '::::::::::::::', '::::@:@:@:@:::', '::::::::::::::'], tags: [], unknown: [], est: 'two, maybe three', goal: 'Get the till book from the back room',
      brief: ['Two men walked into an all-night pharmacy and told the clerk to go home. The clerk went home and called you.', 'It is a small shop, a small fee, and nobody else picked up the phone.'],
      intel: ['Front window is glass. The side door goes to the stock room.', 'Shelves block sight. Listen at a door before you open it.'],
      bet: { q: 'How do you want to go in alone?', o: ['Side door, stock room first', 'Straight through the front', 'Break the window'], a: 0, why: 'Alone, you only ever want one of them looking at you. The stock room gives you a wall and one doorway to watch.' },
      open: [], end: [], found: 'The clerk paid in small notes and threw in a bag of cough sweets.' },
    { id: 'repo', solo: 1, name: 'Repossession', place: 'Lock-up garage, Port Meridian, 23:20', tag: 'Small job', map: ['##############', '#......#..E..#', '#.c....#.....#', '#......D..1..#', '#...c..#.....#', '#......#.cc..#', '####D######D##', '#............#', '#.cc.....cc..#', '#........c...#', '#..cc.....1..#', '#..c.........#', '#......1.....#', '####==####D###', '::::::::::::::', '::::::::::::::', '::::@:@:@:@:::', '::::::::::::::'], tags: [], unknown: [], est: 'three, tired and bored', goal: 'Take the ownership papers back',
      brief: ['Somebody stopped paying for a truck, then hired three friends to stand near it.', 'The bank wants the papers. The truck can wait. So can the three friends, ideally.'],
      intel: ['Two doors into the big bay. One of them is drywall and will not stop much.', 'Crates in the bay stop bullets. Move from one to the next.'],
      bet: { q: 'What will get you hurt in there?', o: ['Crossing the open bay', 'The office door', 'The truck'], a: 0, why: 'Two of them can see the whole bay. Get behind a crate, make them come to you, and finish one before the other arrives.' },
      open: [], end: [], found: 'The bank wrote your name on a list. It is a short list, and you are at the bottom of it, but it is a list.' },
    { id: 'flat', solo: 1, name: 'Fourth Floor', place: 'Tenement on Cable Street, 02:50', tag: 'Small job', map: ['##############', '#wwww#wwwwwww#', '#wHww#wwttwww#', '#wwwwDwwttw1w#', '#wwww#wwwwwww#', '###D#####D####', '#,,,,,,,,,,,,#', '#,,,,,1,,,,,,#', '####D####D####', '#wwwww#wwwwww#', '#wcwww#wwwkww#', '#wwwww#wwwwww#', '#wwwwwDwwwwww#', '###D######D###', '::::::::::::::', '::::::::::::::', '::::@:@:@:@:::', '::::::::::::::'], tags: [], unknown: [], est: 'two, one of them jumpy', goal: 'Bring the tenant out', who: 'the tenant',
      brief: ['A tenant saw something she should not have. Two men are sitting with her until somebody decides what to do about it.', 'Fire and stray shots will hurt her as fast as they hurt them.'],
      intel: ['One is in the corridor. One is in the front room, next to hers.', 'Kick a door and everyone on the floor knows.'],
      bet: { q: 'What matters most here?', o: ['Quiet doors', 'Speed', 'Fire'], a: 0, why: 'If the one next to her hears you coming, she is in the middle of it. Open doors softly and deal with the corridor first.' },
      open: [], end: [], found: 'She would not say what she saw. She did ask for your card. You do not have a card.' },
    { id: 'meter', solo: 1, name: 'Meter Room', place: 'Basement, Helix Row, 03:05', tag: 'Small job', map: ['##############', '#.....g......#', '#.E..ggg..2..#', '#....ggg.....#', '#.c...g...c..#', '#............#', '###D#####D####', '#......#.....#', '#..c...D..c..#', '#......#.....#', '#..1...#..1..#', '#......#.....#', '###D######D###', '::::::::::::::', '::::::::::::::', '::::@:@:@:@:::', '::::::::::::::'], tags: [], unknown: [], est: 'three, one with shock gear', goal: 'Find out who is stealing the power',
      brief: ['A whole tower block has been paying somebody else\'s light bill for a year. The bypass is in the basement, and so are the people who put it there.', 'Bring back their connection list. The utility will do the rest.'],
      intel: ['The meter room floor is wet, and one of them carries shock gear. Think about that.', 'Two separate ways down.'],
      bet: { q: 'What should you stay out of?', o: ['The wet floor', 'The left room', 'The doorway'], a: 0, why: 'Water carries current. Let him come to dry ground before you fight him.' },
      open: [], end: [], found: 'The list had two hundred flats on it, and one police station.' },
    { id: 'press', solo: 1, name: 'Late Edition', place: 'Night print shop, Ferry Street, 02:10', tag: 'Small job', map: ['##############', '#..E.#...1...#', '#.c..#..ww...#', '#....D..wBw..#', '#....#..ww...#', '##=###.......#', '#..~.#..ss...#', '#....D..1....#', '#..c.#.......#', '#....=...3...#', '#....#..kkk..#', '#....#.......#', '##D###GG##D###', '::::::::::::::', '::::::::::::::', '::::@:@:@:@:::', '::::::::::::::'], tags: [], unknown: [], est: 'three, one behind a shield', goal: 'Bring back the proof sheet ledger',
      brief: ['Three men stopped the morning run and sent the printer out to the kerb. They want the proofs for tomorrow\'s front page.', 'One of them carries a shield behind the front counter. The others are watching the presses and the back office.'],
      intel: ['Front glass looks onto the counter. Side alley door leads straight into the paper store.', 'Two drywall panels connect the stock room to the office and behind the shield. There is a fuel drum by the paper stacks.'],
      bet: { q: 'How do you handle the shield?', o: ['Side door or drywall, take him from the flank', 'Shoot straight through the front door', 'Wait on the street'], a: 0, why: 'His plate stops everything from the front. Slip past the counter or break the drywall and make him turn around.' },
      open: [], end: [], found: 'The printer put the ledger under the till and left you a fresh copy, still warm.' },
    { id: 'wash', solo: 1, name: 'Last Load', place: 'Coin laundry, Helix Row, 01:40', tag: 'Small job', map: ['##############', '#....#...#..E#', '#.~8.#...=...#', '#.gg.#.1.#.1.#', '#.~..D...D...#', '###D###D###D##', '#..g.#...#...#', '#.~..#...#...#', '#..g.#.s.#.c.#', '#..~.#.s.#...#', '#..c.#...#.c.#', '#....#...#...#', '##D###GDG##D##', '::::::::::::::', '::::::::::::::', '::::@:@:@:@:::', '::::::::::::::'], tags: [], unknown: [], est: 'three, one running fire', goal: 'Recover the dropped phone from the back office',
      brief: ['A courier dropped his phone in the laundry office before somebody locked the door behind him. Three men are still inside.', 'The boiler room on the left is full of water and a fire shaper who would rather you stay dry in the middle aisle.'],
      intel: ['Three separate doors off the street. The middle glass aisle is a long firing lane.', 'The left lane runs across wet floor and drains straight under the boiler room. The right office has a drywall wall back to the aisle.'],
      bet: { q: 'Which way avoids the worst fight?', o: ['Flank via the wet lane or right office', 'Walk straight up the middle aisle', 'Kick the front door and rush'], a: 0, why: 'The center aisle gives them one clean line to watch. Take either side door and meet them on ground you picked.' },
      open: [], end: [], found: 'The phone was still ringing. The courier did not answer when you gave it back.' },
    { id: 'pit', pit: 1, name: 'The Pit', place: 'Under the fish market, after hours', tag: 'One on one', map: ['##############', '#cc........cc#', '#c..........c#', '#.....0......#', '#............#', '#...k....k...#', '#............#', '#............#', '#...k....k...#', '#............#', '#....@@@@....#', '#c..........c#', '#cc........cc#', '##############'], tags: [], unknown: [], est: 'one', goal: 'Put the other one down',
      brief: ['No lines, no water, no referee. Two people go in and the crowd decides what to call you afterwards.'],
      intel: ['Losing here means a real injury.', 'Tables break. Use them once.', 'Nobody gets up twice in the pit.'],
      bet: { q: 'How do you beat one person?', o: ['Shield first, then answer', 'Hit first, keep hitting', 'Run them round the tables'], a: 0, why: 'They open with their best hit. Take it on a shield, then punish the gap while they reset.' },
      open: [], end: [], found: '' },
    { id: 'bank', name: 'Payday', place: 'Meridian Mutual, Exchange, 02:40', tag: 'Bank',
      map: ['######################', '#....#,,,,,,,,#......#', '#.E..#,,k,,k,,#..1...#', '#....R,,,,,,,,D......#', '#.2..#,,,1,,,,#...c..#', '#....#,,,,,,,,#......#', '##########DD######D###', '#,,,,,,,,,,,,,,,,,,,,#', '#,,kkkkkk,,kkkkkk,,,,#', '#,,,,,,,,1,,,,,,,,,,,#', '#,,,,,,,,,,,,,,,,,,,,#', '#,,tt,,,,ss,,,,tt,,,,#', '#,,tt,,,,ss,,,,tt,,,,#', '#,,,,,,,,,,,,,,,,,,1,#', '#,3,,,,,,,,,,,,,,,8,,#', '####GG###DD###GG##X###', '::::::::::::::::::::::', '::::::::::::::::::::::', '::VVVV::::::::::::::::', '::VVVV::::::::::::::::', '::::::::::::::::::::::', '::::::::::::::::::::::', ':::::@:@::::::@:@:::::', '::::::::::::::::::::::', '::::::::::::::::::::::'],
      cars: [[4, 19, 1.5708, '#e9eef8']], tags: [], unknown: [[1, 1, 4, 5]], est: '6 to 8 armed', goal: 'Get the payroll book out of the vault',
      brief: ['The crew inside wants the payroll book. With it they can empty four thousand pay packets before breakfast.', 'One big hall with a long counter across it. The vault is barred from the hall side, behind the clerks\' room.'],
      intel: ['The counter is waist high and runs most of the hall. It is their cover too.', 'The vault is barred: Bedrock. The side door is chained: Fuse.', 'One fire shaper near the side door. Water beats fire.', 'Front windows are glass. Two doors in the middle open straight into the hall.'],
      bet: { q: 'Where does this one turn?', o: ['At the long counter', 'In the vault', 'On the street'], a: 0, why: 'Whoever owns the counter sees the whole hall. Go round the end of it with one pair while the other pair keeps heads down.' },
      open: [['air', 'Big room. Lots of glass. Lovely.'], ['earth', 'Counter first. Then the bar on that vault is mine.']], end: [['water', 'Payroll book is safe. Four thousand people get paid tomorrow.'], ['fire', 'Do we?']], found: 'The bank thanked you by letter. The letter mentions Halcyon twice.' },
    { id: 'top', name: 'Top Table', place: 'League offices, above the Meridian Ring, final night', tag: 'The commissioner',
      map: ['######################', '#wwwww#wwwwwwww#wwwww#', '#wcw7w#wwttttww#w6wcw#', '#wwwww#wwttttww#wwwww#', '#wwwwwDwwww4wwwDwwwww#', '#wwwww#wwwwwwww#wwwww#', '#wwcww#wwwEwwww#wwcww#', '####D###GGRGGG###K####', '#,,,,,,,,,,,,,,,,,,,,#', '#,,ss,,,,,,1,,,,,ss,,#', '#,,ss,,kk,,,,kk,,ss,,#', '#,8,,,,,,,,,,,,,,,1,,#', '#,,,,,,kk,,,,kk,,,,,,#', '#,,,,,,,,,,,,,,,,,,,,#', '###D######GG######X###', '#....#..........#....#', '#.c..#...c..c...#..c.#', '#....D....3.....D..1.#', '#.1..#..........#....#', '#....#...c..c...#....#', '#....#..........#....#', '###D####GG##GG####D###', '::::::::::::::::::::::', ':::::@:@::::::@:@:::::', '::::::::::::::::::::::'],
      tags: [], unknown: [[1, 1, 5, 6], [16, 1, 20, 6]], est: '9 or more, one amped', goal: 'Take the amplifier accounts from her table',
      brief: ['Twenty thousand people are watching the final downstairs. Nobody is watching the floor above them.', 'Two lobbies, a trophy hall, then Corin Vale\'s table with the accounts on it. Her own crew holds every room.'],
      intel: ['Every element is on the payroll up here: ice, stone and fire. Send the one that beats it.', 'The middle door is barred: Bedrock. The right-hand door has a keypad: Dov. The left one is only shut.', 'The man guarding the table is amped. Do not go to him alone.', 'The glass in front of the office breaks. So does the glass in the hall.'],
      bet: { q: 'How do you want to reach the table?', o: ['Three rooms at once, on one go-code', 'Straight up the middle', 'One room at a time, slowly'], a: 0, why: 'The office has three ways in and the man at the table can only face one. Everyone arriving together is worth more than anyone arriving first.' },
      open: [['earth', 'Say it once. For luck.'], ['water', 'If it goes bad, we pull back.'], ['earth', 'Good. Go.']], end: [['fire', 'She is still in there. I think she is making tea.'], ['water', 'Commander. She wants to talk to you.']], found: 'The accounts go back eleven years. The first line is a payment for one night at Cable Street. The tea is still warm.' },
  ],
};
if (typeof window !== 'undefined') window.STORY = STORY;
