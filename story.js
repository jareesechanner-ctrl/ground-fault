// STORY. Every word of the campaign lives here. Change anything between the quotes and the game follows.
// {air} {earth} {fire} {water} become the call sign of whoever fields that element tonight.
const STORY = {
  title: 'Ground Fault', nights: 12,
  days: ['Thursday', 'Friday', 'Saturday'], ringNights: [3, 6, 9],
  people: {
    moss: { name: 'Adaeze Moss', job: 'City councillor', skin: '#5a3a28', coat: '#7a3fa0', hair: '#1c1420', cut: 'wrap' },
    reyne: { name: 'Aldous Reyne', job: 'Superintendent, SET', skin: '#c99a78', coat: '#2a3350', hair: '#9aa3b5', cut: 'short' },
    vale: { name: 'Corin Vale', job: 'League commissioner', skin: '#d8ab86', coat: '#e8e2d4', hair: '#5b3a1e', cut: 'slick' },
    odile: { name: 'Odile Marsh', job: 'Captain, Halcyon', skin: '#e0b592', coat: '#c9d6ea', hair: '#d9c27a', cut: 'bun' },
    toll: { name: 'Brannock Toll', job: 'Runs the Tollmen', skin: '#8f6246', coat: '#5a2a1c', hair: '#20140e', cut: 'beard' },
    ines: { name: 'Ines Calloway', job: 'Captain, Low Tide', skin: '#7d5238', coat: '#1f6f6a', hair: '#3a1d14', cut: 'locs' },
    nia: { name: 'Nia Solace', job: 'League champion', skin: '#6b432c', coat: '#e0503a', hair: '#15100e', cut: 'bun' },
  },
  rivals: {
    halcyon: { name: 'Halcyon', kind: 'Legal, expensive, spotless', cap: 'odile', style: 'Bids high and wins on name.', p: 3 },
    tollmen: { name: 'The Tollmen', kind: 'Illegal, cheap, for sale', cap: 'toll', style: 'Bids low. Takes money to stay home.', p: 3 },
    lowtide: { name: 'Low Tide', kind: 'Legal, honest, nearly broke', cap: 'ines', style: 'Bids fair. Does the work properly.', p: 2 },
  },
  crew: [
    { id: 'jules', el: 'air', call: 'Draft', name: 'Jules Quashie', skin: '#8a5a3c', trust: 60, bio: 'First person you hired. Hears trouble before it has decided to be trouble.' },
    { id: 'marva', el: 'earth', call: 'Bedrock', name: 'Marva Dunn', skin: '#5b3825', trust: 60, bio: 'Joined the week you opened. Never told you why.' },
    { id: 'renata', el: 'fire', call: 'Scorch', name: 'Renata Baptiste', skin: '#b07a52', trust: 55, bio: 'Fought in the league for six years. Left without saying goodbye.' },
    { id: 'kofi', el: 'water', call: 'Still', name: 'Kofi Stillwell', skin: '#6e452d', trust: 60, bio: 'Reads every file twice. Worries so the others can sleep.' },
  ],
  recruits: [
    { id: 'dario', el: 'air', call: 'Whistle', name: 'Dario Penn', skin: '#c08a64', cost: 45, honor: 0, hp: .9, perks: [], bio: 'Former lookout for the Tollmen. Cheap, nervous, honest about both.' },
    { id: 'tamsin', el: 'air', call: 'Kite', name: 'Tamsin Rowe', skin: '#4b2e20', cost: 80, honor: 45, perks: ['quick'], bio: 'Bike courier. Has never once taken the stairs.' },
    { id: 'hettie', el: 'earth', call: 'Loam', name: 'Hettie Marlow', skin: '#d2a07a', cost: 50, honor: 0, perks: [], bio: 'Dug graves for a living. Says the hours were better.' },
    { id: 'josiah', el: 'earth', call: 'Anvil', name: 'Josiah Crewe', skin: '#3f281c', cost: 95, honor: 55, perks: ['tough'], bio: 'Quit Halcyon. Will not say over what.' },
    { id: 'errol', el: 'fire', call: 'Pilot', name: 'Errol Finch', skin: '#946244', cost: 45, honor: 0, hp: .95, perks: [], bio: 'Line cook. Burned one kitchen, on purpose, for a good reason.' },
    { id: 'paz', el: 'fire', call: 'Cinder', name: 'Paz Okoro', skin: '#573524', cost: 95, honor: 40, ring: 1, perks: ['hits'], bio: 'League contender. Only talks to people who win on Saturdays.' },
    { id: 'basil', el: 'water', call: 'Drip', name: 'Basil Tate', skin: '#e3b795', cost: 45, honor: 0, perks: [], bio: 'Plumber. Everybody laughs until the pipes answer him.' },
    { id: 'lena', el: 'water', call: 'Brine', name: 'Lena Harrow', skin: '#7a4d33', cost: 85, honor: 50, perks: ['deep'], bio: 'Harbour rescue, nine years. Runs toward it.' },
    { id: 'nia', el: 'water', call: 'Solace', name: 'Nia Solace', skin: '#6b432c', cost: 60, honor: 0, need: 'ring', wait: 3, perks: ['hits', 'quick'], bio: 'The champion. She has questions for the man who locked her up.' },
    { id: 'ines', el: 'fire', call: 'Kiln', name: 'Ines Calloway', skin: '#7d5238', cost: 0, honor: 0, need: 'never', perks: ['tough'], bio: 'Taught Scorch how to fight. Lost her own firm doing honest work.' },
  ],
  start: [
    { place: 'Eleven years ago', art: 'fault', lines: [
      ['you', 'You ran the Special Element Team. The best in the city, and everyone in it knew your voice.'],
      ['you', 'One night at the Cable Street substation, four of them asked if they should pull back. You told them to hold.'],
      ['you', 'The current came up through the floor. Nobody walked out.'],
      ['you', 'The report was two words long. Ground fault. Your second in command, Aldous Reyne, signed it.']] },
    { place: 'Port Meridian, tonight', art: 'door', lines: [
      ['you', 'You left. You opened a private firm for the jobs nobody else wants. You painted the two words on the door.'],
      ['moss', 'So here is the offer, Commander. The city cannot afford its own guard. You run it. Twelve nights, on trial.'],
      ['moss', 'Keep the streets safe and keep the shops open. You will find those two hate each other.'],
      ['moss', 'Halcyon wanted this contract. I picked you. Please never make me explain why.']],
      pick: [
        { t: 'Ask for money up front', h: 'Cash now. She will remember it.', fx: { cash: 50, honor: -4 }, say: [['moss', 'Fine. Everyone else asked for double.']] },
        { t: 'Ask for the Cable Street file', h: 'A copy of the report nobody lets you see.', fx: { truth: 'file', honor: 2 }, say: [['moss', 'That file is sealed.'], ['moss', 'I left it on your chair.']] },
        { t: 'Ask for more guards', h: 'Safer streets from the first night.', fx: { safety: 10 }, say: [['moss', 'I can give you thirty. They have uniforms. That is the best I can say.']] }] },
  ],
  scenes: [
    { id: 'burn', n: 1, place: 'The office, 21:00', lines: [
      ['water', 'The Cable Street file has photographs. The floor is burned in a ring. A cable does not burn a ring.'],
      ['water', 'Something at Dry Dock 9 does. Chi amplifiers. They came in on the same boat for three months.'],
      ['reyne', 'Commander. Reyne. I approve your city jobs now, so I suppose we are friends again. The dock file is on your desk. Do be careful.']], when: C => C.truth.includes('file'), },
    { id: 'burn2', n: 1, place: 'The office, 21:00', lines: [
      ['water', 'Somebody is bringing chi amplifiers through Dry Dock 9. Whoever wears one burns the floor in a ring.'],
      ['earth', 'I have seen that ring before. So have you.'],
      ['reyne', 'Commander. Reyne. I approve your city jobs now, so I suppose we are friends again. The dock file is on your desk. Do be careful.']], when: C => !C.truth.includes('file') },
    { id: 'rivals', n: 2, place: 'Harbour bar, noon', lines: [
      ['ines', 'You got the guard contract. Congratulations. Everybody in this room now wants you to trip.'],
      ['odile', 'We do not want you to trip. We simply have a truck parked where you will land.'],
      ['toll', 'I am a simple man. I work for money. I also stay home for money.'],
      ['ines', 'He means it. You can buy him any night you like. Everyone knows, so think about who is watching.']],
      pick: [
        { t: 'Buy the room a drink', h: 'Costs 15. Good for your name.', fx: { cash: -15, honor: 6 }, say: [['ines', 'Smart. Now half of them owe you a favour and the other half are drunk.']] },
        { t: 'Pay Toll now, for two nights', h: 'Costs 35. The Tollmen stop bidding.', fx: { cash: -35, honor: -3, toll: 2 }, say: [['toll', 'A pleasure. I was going to fish anyway.']] },
        { t: 'Say nothing and leave', h: 'Your squad likes that you do not play.', fx: { trust: 4 }, say: [['air', 'That was the coolest thing I have ever seen someone do in a bar.']] }] },
    { id: 'join', n: 3, place: 'Meridian Ring, commissioner\'s box', lines: [
      ['vale', 'Commander. Every crew worth hiring fights here on Saturdays. The city watches, then the city calls.'],
      ['vale', 'Win and your price goes up. It is the most honest advertising in Port Meridian.'],
      ['water', 'The amplifiers are billed to his medical fund. The only way to see his books is from inside.'],
      ['fire', 'I swore I would never walk back in there. So. When do we start?']],
      pick: [
        { t: 'Join under your own name', h: 'Honor. He will watch you closely.', fx: { honor: 6, t: { renata: 6 } }, say: [['vale', 'How refreshing. I will have it embroidered.']] },
        { t: 'Let him think you can be bought', h: 'He opens a door. People will talk.', fx: { access: 1, honor: -6, cash: 25, t: { renata: -8 } }, say: [['vale', 'Everyone can. You just said it faster.'], ['fire', 'Tell me that was an act.']] }] },
    { id: 'marva', n: 4, place: 'The office, very late', when: C => C.alive('marva'), lines: [
      ['marva', 'My sister was at Cable Street. Third one through the door. I took this job to see what kind of person gave that order.'],
      ['marva', 'I have been here two years. I still cannot tell. So I am asking.']],
      pick: [
        { t: 'Tell her: it was my order', h: 'The truth. It may cost you her.', fx: { t: { marva: 25 }, honor: 2, flag: 'told' }, say: [['marva', 'I know. I heard the tape before I ever met you.'], ['marva', 'I wanted to know if you would say it.']] },
        { t: 'Tell her what the report says', h: 'Easier tonight.', fx: { t: { marva: -25 }, flag: 'lied' }, say: [['marva', 'Two words. Right.'], ['you', 'She turns the light off on her way out.']] }] },
    { id: 'curfew', n: 5, place: 'Council steps, morning', lines: [
      ['moss', 'Forty shopkeepers are in my office. They say your guards scare off customers. They also say they were robbed twice this week.'],
      ['moss', 'They want both things fixed. I need one of them.']],
      pick: [
        { t: 'Night market: lights, music, late opening', h: 'Economy up a lot. Safety down.', fx: { econ: 14, safety: -9 }, say: [['moss', 'You are going to give me a heart attack and a balanced budget.']] },
        { t: 'Close Ferry Street at ten', h: 'Safety up a lot. Economy down.', fx: { safety: 14, econ: -9 }, say: [['moss', 'They will hate you. They will also sleep.']] },
        { t: 'Pay for private doormen yourself', h: 'Costs 45. Both go up a little.', fx: { cash: -45, safety: 6, econ: 6, honor: 4 }, say: [['moss', 'Nobody has ever answered that question with their own wallet.']] }] },
    { id: 'throw', n: 6, place: 'Commissioner\'s box, one hour to the bell', lines: [
      ['vale', 'A small favour. There is a great deal of money on you tonight. I would like it to be wrong.'],
      ['vale', 'Lose. Look tired. I will send a crate of cash, and you will find my door a good deal easier to open.'],
      ['fire', 'He asked me the same thing once. It is why I left.']],
      pick: [
        { t: 'Throw the match', h: 'No fight tonight. Big cash, a way in, and your name suffers.', fx: { cash: 90, honor: -12, access: 2, trust: -8, t: { renata: -12 }, flag: 'threw' }, say: [['vale', 'You see? Easy.'], ['fire', 'I hope what is behind that door is worth it.']] },
        { t: 'Refuse and fight', h: 'Honor and trust. He gets colder.', fx: { honor: 6, trust: 5, t: { renata: 10 } }, say: [['vale', 'Then do try to enjoy it.']] },
        { t: 'Take the money, then fight to win', h: 'Everything now. A powerful enemy later.', fx: { cash: 60, honor: -3, rp: { halcyon: 2 }, flag: 'crossed' }, say: [['fire', 'Oh, I like you.']] }] },
    { id: 'lowtide', n: 7, place: 'Low Tide boathouse', lines: [
      ['ines', 'We are done. Six weeks without a contract. Halcyon has offered to take my people and my boats.'],
      ['ines', 'I would rather ask you first. I taught your fire girl everything she does right.']],
      pick: [
        { t: 'Hire Ines', h: 'Costs 60. A veteran fire shaper joins. Low Tide is gone.', fx: { cash: -60, hire: 'ines', rp: { lowtide: -9 }, honor: 4 }, say: [['ines', 'I bring my own kettle. That is not up for debate.']] },
        { t: 'Lend her the money', h: 'Costs 45. Low Tide survives and stands with you.', fx: { cash: -45, flag: 'ally', honor: 8, rp: { lowtide: 1 } }, say: [['ines', 'I will pay you back. In boats, probably.']] },
        { t: 'Let them fold', h: 'Free. Halcyon gets stronger.', fx: { rp: { lowtide: -9, halcyon: 3 } }, say: [['ines', 'Fair. I would have had to think about it too.']] }] },
    { id: 'poach', n: 8, place: 'The office, a very nice envelope', when: C => !!C.weakest(), lines: [
      ['odile', 'I am writing to {weak}. Better pay, better coffee, a pension. I thought you should hear it from me.'],
      ['you', '{weak} trusts you less than anyone else here does. Odile did her homework.']],
      pick: [
        { t: 'Match the offer', h: 'Costs 50. They stay, and they know you fought for it.', fx: { cash: -50, weak: 22 }, say: [['odile', 'Expensive. I would have done the same.']] },
        { t: 'Ask them to stay', h: 'Free. Works only if they trust you at 40 or more.', fx: { beg: 1 }, say: [] },
        { t: 'Let them go', h: 'You lose them. Halcyon gains them.', fx: { gone: 1, rp: { halcyon: 1 } }, say: [['odile', 'Gracious. I will send the coffee machine\'s old one over.']] }] },
    { id: 'reyne', n: 9, place: 'Your car, before the final', lines: [
      ['reyne', 'You are close to something, and you will find my name on it. So let me save us both the trouble.'],
      ['reyne', 'Stop looking. The guard contract becomes permanent. Your people get pensions. The city keeps its lights on.'],
      ['reyne', 'Nobody at Cable Street gets less dead because you read a file.']],
      pick: [
        { t: 'Take the deal, and keep digging quietly', h: 'Cash and safety. Your squad may not see the difference.', fx: { cash: 70, safety: 6, trust: -6, honor: -4 }, say: [['reyne', 'Good. We were always better on the same side.']] },
        { t: 'Refuse', h: 'Honor and trust. He sends word ahead of you.', fx: { honor: 8, trust: 6, rp: { halcyon: 1 } }, say: [['reyne', 'You always did hold too long.']] }] },
    { id: 'tape', n: 10, place: 'The office, the tape', when: C => C.truth.length >= 3, lines: [
      ['water', 'I put it together. Cable Street was a test. The first amplifier ever switched on, under a floor with your team on it.'],
      ['water', 'Vale paid for it. Reyne wrote two words over it. The league has been selling the finished version ever since.'],
      ['earth', 'They make the shapers dangerous, then sell the city a crew to stop them. Halcyon belongs to Vale. It always has.'],
      ['you', 'You ordered them to hold because the room looked safe. Somebody had made sure it did.']],
      pick: [
        { t: 'Play the tape for the whole squad', h: 'Trust. Everyone knows what this is now.', fx: { trust: 10, truth: 'tape' }, say: [['air', 'So we are going to go and get him. Right? That is what this is.']] },
        { t: 'Send a copy to Moss', h: 'Honor. It puts her at risk and the city behind you.', fx: { honor: 10, truth: 'tape', flag: 'moss' }, say: [['moss', 'I have read it. I have also moved my family out of town.']] }] },
    { id: 'tape2', n: 10, place: 'The office, half a picture', when: C => C.truth.length < 3, lines: [
      ['water', 'I can prove amplifiers. I can prove somebody paid. I cannot prove who, and I cannot prove Cable Street.'],
      ['water', 'We took the jobs that paid. I am not complaining. I am telling you what it cost.']],
      pick: [
        { t: 'Spend what it takes: hire investigators', h: 'Costs 70. Finds one more piece.', fx: { cash: -70, truth: 'tape' }, say: [['water', 'That gets us a name on an invoice. It is a start.']] },
        { t: 'Go with what we have', h: 'Free.', fx: { trust: 3 }, say: [['earth', 'Then we make him say it himself.']] }] },
    { id: 'dark', n: 11, place: 'Council steps, dusk', lines: [
      ['moss', 'Somebody has told the papers that the lights go out tomorrow. The whole city. The banks are asking me if it is true.'],
      ['moss', 'It is him, isn\'t it. He wants everyone frightened by the final bell.']],
      pick: [
        { t: 'Close the port and the bridges', h: 'Safety up a lot. Economy down a lot.', fx: { safety: 16, econ: -14 }, say: [['moss', 'Then nobody comes in. God help us, nobody gets paid either.']] },
        { t: 'Go on the radio and tell people to go to work', h: 'Economy up. Safety down. Honor, if you mean it.', fx: { econ: 14, safety: -10, honor: 5 }, say: [['moss', 'I listened to it twice. You should have run for something.']] },
        { t: 'Ask every crew in the city to stand a post', h: 'Works if your honor is 60 or more.', fx: { muster: 1 }, say: [] }] },
    { id: 'eve', n: 12, place: 'Under the stands, final night', lines: [
      ['you', 'Twenty thousand people upstairs. Vale\'s office is one floor above them. His own crew is on the door.'],
      ['earth', 'If I ask to pull back tonight, what do you say?'],
      ['you', 'You say: then we pull back.'],
      ['fire', 'Good. Now nobody ask.']] },
  ],
  // the wall: said once for everyone you lose
  wall: { place: 'The office, the wall', lines: [['you', '{dead}. {deadName}. You write it under the two words on the door.'], ['you', 'The city wants to know who is on shift tonight.']],
    pick: [
      { t: 'Stop. Bury them properly', h: 'Costs 30 and safety slips. The squad needs it.', fx: { cash: -30, safety: -5, trust: 8 }, say: [['you', 'Everyone comes. Even Toll. He stands at the back and leaves first.']] },
      { t: 'Keep the shift running', h: 'The city holds. The squad notices.', fx: { safety: 3, trust: -8 }, say: [['you', 'Nobody argues. That is the part you remember.']] }] },
  final: { place: 'Vale\'s office, after', lines: [
      ['vale', 'You have made a terrible mess of my carpet.'],
      ['vale', 'Think about it before you do anything noble. I fill this building every week. I feed four thousand families. Take me out and it all goes dark.'],
      ['vale', 'You of all people know what happens when somebody gives a brave order.']] },
  finals: [
    { id: 'expose', t: 'Read it out to the whole arena', h: 'Everything comes out. The city pays for a while.', need: 6 },
    { id: 'trade', t: 'Trade: the names cleared, and he leaves town', h: 'Quiet. Your four get their report back.', need: 4 },
    { id: 'own', t: 'Take his chair', h: 'You run the ring. You run the guard. You decide who is dangerous.', need: 0 },
    { id: 'arrest', t: 'Arrest him with what you have', h: 'Straight. It depends how much you can prove.', need: 0 },
  ],
  endings: {
    expose: { name: 'Four Names', text: ['You take the microphone and read the file from the first page. It takes eleven minutes. Nobody leaves.', 'The league closes for a year. The docks go quiet, then slowly start again. Reyne hands in his badge number himself.', 'The report on Cable Street is eleven pages long now. It has four names on the front. Yours is on page two, where you asked them to put it.'] },
    trade: { name: 'Corrected', text: ['Vale signs in the car. By morning he is a rumour. The league carries on under somebody with better manners.', 'The report changes. No press, no speech. A clerk brings the new copy to your office in a plain envelope.', '{earth} reads it, folds it, and asks what time she is on tomorrow.'] },
    own: { name: 'The Chair', text: ['It is a very good chair. The view covers the whole ring and most of the city.', 'Crime drops. Prices settle. Every crew in Port Meridian fights on Saturdays and answers your phone on Sundays.', 'Odile brings your coffee the first week. It takes you a month to notice that nobody tells you bad news anymore.'] },
    arrest: { name: 'In Cuffs', text: ['You walk him out through the front, past twenty thousand people, with the file under your arm.', 'It holds. The trial takes two years, and he is on the wrong side of it for all of them.', 'The guard contract is yours. Moss sends flowers. The card has two words on it, and they are not the ones on your door.'] },
    walks: { name: 'Not Enough', text: ['You walk him out through the front. He is home by breakfast. The file had holes in it, and he could name every one.', 'Reyne takes the blame for all of it, quietly, for a price.', 'The two words stay on the door. So do you. There is always another Saturday.'] },
    beaten: { name: 'Hold', text: ['The squad goes down in the hallway outside his office. Vale steps over the glass on his way out.', 'The report is two words long. Somebody else signs it this time.'] },
    fallen: { name: 'No Longer Required', text: ['Moss reads the letter out herself. The streets are not safe, and she cannot pretend they are.', 'Halcyon takes the guard contract that night. Their trucks are very clean.'] },
    broke: { name: 'Lights Out', text: ['The shops close one street at a time. A city with no money does not need a guard. It needs a removal van.', 'Halcyon buys the contract, and then the building your office is in.'] },
    bust: { name: 'Overdrawn', text: ['The bank takes the van first, then the radios, then the door with the two words on it.', 'You hear it hangs in Vale\'s office now. He tells people it was a gift.'] },
  },
  // ---- the work ----
  districts: { docks: ['Docks', 78, 150], helix: ['Helix Row', 268, 52], ring: ['Meridian Ring', 182, 96], ferry: ['Ferry Street', 116, 62], exchange: ['Exchange', 290, 128] },
  cases: [['dock', 'docks'], ['lab', 'helix'], ['ring', 'ring'], ['shop', 'ferry']],
  jobs: [
    { id: 'yard', base: 'yard', at: 'docks', client: 'Port Authority', care: 'price', pay: 95, s: 5, e: 7, name: 'Hold the Yard', line: 'Crews are fighting over the container yard. They want it to be yours by morning.', rivals: ['tollmen', 'halcyon'] },
    { id: 'lights', base: 'lights', at: 'ferry', client: 'Ferry Street traders', care: 'name', pay: 80, s: 9, e: 5, name: 'Keep the Lights On', line: 'Someone keeps attacking the substation. If it goes, the whole street goes.', rivals: ['lowtide', 'halcyon'] },
    { id: 'bank', base: 'bank', at: 'exchange', client: 'Meridian Mutual', care: 'name', pay: 110, s: 3, e: 10, name: 'Payday', line: 'Armed crew inside the bank, the night before wages go out.', rivals: ['halcyon', 'lowtide'] },
    { id: 'shake', base: 'shop', flip: 1, thin: 1, at: 'ferry', client: 'A pharmacist on Ferry Street', care: 'name', pay: 60, s: 9, e: 4, name: 'Insurance', line: 'He pays the Tollmen every week. Tonight he stopped, and they moved in.', rivals: ['lowtide'],
      brief: ['A pharmacist stopped paying protection. The people he was paying are now standing in his shop.', 'They keep a ledger of every business on the street in the back office. Get it and the whole racket ends.'], goal: 'Take the protection ledger from the back office', open: [['fire', 'They sell protection. Tonight they need some.'], ['earth', 'Mind the shelves. That is somebody\'s medicine.']], end: [['air', 'Forty shops in this book. Forty.'], ['earth', 'Thirty-nine. We were in the first one.']], found: 'The pharmacist would not take a thank you. He gave you a paper bag of plasters and told you to keep it in the van.' },
    { id: 'cargo', base: 'dock', flip: 1, at: 'docks', client: 'Corrow Shipping', care: 'price', pay: 85, s: 4, e: 7, name: 'Lost Cargo', line: 'Three containers and the paperwork went missing. They know exactly which shed.', rivals: ['tollmen', 'lowtide'],
      brief: ['Corrow Shipping lost three containers this month. Tonight they found out where they went.', 'They want the paperwork back, so the insurers pay. Whatever happens to the crew inside is between you and the crew inside.'], goal: 'Recover the shipping papers', open: [['water', 'Same kind of shed as the first one. Mirrored.'], ['fire', 'So we do the same thing, backwards.']], end: [['water', 'Papers are here. So are two crates Corrow did not mention.'], ['fire', 'Amplifiers?'], ['water', 'Whisky.']], found: 'Corrow paid the same night, in full, which tells you what the paperwork was worth.' },
    { id: 'cold', base: 'lab', flip: 1, thin: 3, at: 'helix', client: 'Helix Row Holdings', care: 'price', pay: 105, s: 2, e: 9, name: 'Cold Storage', line: 'Their own security locked them out and is selling the research.', rivals: ['halcyon', 'tollmen'],
      brief: ['A biotech firm stopped paying its security. Its security kept the building.', 'The research files are in the vault. The company wants them back before the morning buyer arrives.'], goal: 'Pull the research files from the vault', open: [['earth', 'Plastic floors again. I hate this street.'], ['water', 'It hates us back.']], end: [['water', 'Files are out. Buyer was Halcyon.'], ['air', 'The crew bidding against us for this job?'], ['water', 'That crew, yes.']], found: 'Halcyon bid on protecting the files it was planning to buy. Nobody at the client seemed surprised.' },
    { id: 'dirty', base: 'bank', flip: 1, thin: 1, at: 'exchange', client: 'Somebody with no name', care: 'price', pay: 190, s: -7, e: -3, honor: -14, dirty: 1, name: 'No Questions', line: 'Double money. Empty a private vault before the police audit it. Your squad will know what it is.', rivals: ['tollmen'],
      brief: ['There is no client on this one, just an address and a price. A private vault has papers in it that somebody does not want audited.', 'The guards are hired men doing a job, same as you. Your people have noticed.'], goal: 'Take the papers from the vault', open: [['air', 'So who are the bad guys in this one?'], ['water', 'Keep moving.']], end: [['fire', 'Money is in the van. Nobody is talking about it.']], found: 'The money was exactly right. There was no receipt.' },
  ],
  maps: [
    { id: 'bank', name: 'Payday', place: 'Meridian Mutual, Exchange, 02:40', tag: 'Bank',
      map: ['######################', '#....#,,,,,,,,#......#', '#.E..#,,k,,k,,#..1...#', '#....R,,,,,,,,D......#', '#.2..#,,,1,,,,#...c..#', '#....#,,,,,,,,#......#', '##########DD######D###', '#,,,,,,,,,,,,,,,,,,,,#', '#,,kkkkkk,,kkkkkk,,,,#', '#,,,,,,,,1,,,,,,,,,,,#', '#,,,,,,,,,,,,,,,,,,,,#', '#,,tt,,,,ss,,,,tt,,,,#', '#,,tt,,,,ss,,,,tt,,,,#', '#,,,,,,,,,,,,,,,,,,1,#', '#,3,,,,,,,,,,,,,,,8,,#', '####GG###DD###GG##X###', '::::::::::::::::::::::', '::::::::::::::::::::::', '::VVVV::::::::::::::::', '::VVVV::::::::::::::::', '::::::::::::::::::::::', '::::::::::::::::::::::', ':::::@:@::::::@:@:::::', '::::::::::::::::::::::', '::::::::::::::::::::::'],
      cars: [[4, 19, 1.5708, '#e9eef8']], tags: [], unknown: [[1, 1, 4, 5]], est: '6 to 8 armed', goal: 'Get the payroll book out of the vault',
      brief: ['The crew inside wants the payroll book. With it they can empty four thousand pay packets before breakfast.', 'One big hall with a long counter across it. The vault is barred from the hall side, behind the clerks\' room.'],
      intel: ['The counter is waist high and runs most of the hall. It is their cover too.', 'The vault is barred: Bedrock. The side door is chained: Scorch.', 'One fire shaper near the side door. Water beats fire.', 'Front windows are glass. Two doors in the middle open straight into the hall.'],
      bet: { q: 'Where does this one turn?', o: ['At the long counter', 'In the vault', 'On the street'], a: 0, why: 'Whoever owns the counter sees the whole hall. Go round the end of it with one pair while the other pair keeps heads down.' },
      open: [['air', 'Big room. Lots of glass. Lovely.'], ['earth', 'Counter first. Then the bar on that vault is mine.']], end: [['water', 'Payroll book is safe. Four thousand people get paid tomorrow.'], ['fire', 'Do we?']], found: 'The bank thanked you by letter. The letter mentions Halcyon twice.' },
    { id: 'top', name: 'Top Table', place: 'League offices, above the Meridian Ring, final night', tag: 'The commissioner',
      map: ['######################', '#wwwww#wwwwwwww#wwwww#', '#wcw7w#wwttttww#w6wcw#', '#wwwww#wwttttww#wwwww#', '#wwwwwDwwww4wwwDwwwww#', '#wwwww#wwwwwwww#wwwww#', '#wwcww#wwwEwwww#wwcww#', '####D###GGRGGG###K####', '#,,,,,,,,,,,,,,,,,,,,#', '#,,ss,,,,,,1,,,,,ss,,#', '#,,ss,,kk,,,,kk,,ss,,#', '#,8,,,,,,,,,,,,,,,1,,#', '#,,,,,,kk,,,,kk,,,,,,#', '#,,,,,,,,,,,,,,,,,,,,#', '###D######GG######X###', '#....#..........#....#', '#.c..#...c..c...#..c.#', '#....D....3.....D..1.#', '#.1..#..........#....#', '#....#...c..c...#....#', '#....#..........#....#', '###D####GG##GG####D###', '::::::::::::::::::::::', ':::::@:@::::::@:@:::::', '::::::::::::::::::::::'],
      tags: [], unknown: [[1, 1, 5, 6], [16, 1, 20, 6]], est: '9 or more, one amped', goal: 'Take the amplifier accounts from his table',
      brief: ['Twenty thousand people are watching the final downstairs. Nobody is watching the floor above them.', 'Two lobbies, a trophy hall, then Corin Vale\'s table with the accounts on it. His own crew holds every room.'],
      intel: ['Every element is on the payroll up here: ice, stone and fire. Send the one that beats it.', 'The middle door is barred: Bedrock. The right-hand door has a keypad: Still. The left one is only shut.', 'The man at the table is amped. Do not go to him alone.', 'The glass in front of the office breaks. So does the glass in the hall.'],
      bet: { q: 'How do you want to reach the table?', o: ['Three rooms at once, on one go-code', 'Straight up the middle', 'One room at a time, slowly'], a: 0, why: 'The office has three ways in and he can only face one. Everyone arriving together is worth more than anyone arriving first.' },
      open: [['earth', 'Say it once. For luck.'], ['water', 'Then we pull back.'], ['earth', 'Good. Go.']], end: [['fire', 'He is still sitting at the table. He is actually still sitting there.'], ['water', 'Commander. He wants to talk to you.']], found: 'The accounts go back eleven years. The first line is a payment for one night at Cable Street.' },
  ],
  ring: [
    { name: 'Opening Saturday', foe: 'The Harbour Trio', line: 'Dock workers with something to prove. Loud, strong, untidy.', tough: 1, win: 60, honor: 8 },
    { name: 'The Semi-final', foe: 'Low Tide', line: 'Ines Calloway\'s people. They know how your fire fighter moves, because she taught her.', tough: 1.1, win: 85, honor: 9 },
    { name: 'The Final', foe: 'Halcyon, in white', line: 'Every one of them is wearing an amplifier under the jacket. Nobody in the crowd can tell.', tough: 1.22, win: 130, honor: 12 },
  ],
};
if (typeof window !== 'undefined') window.STORY = STORY;
