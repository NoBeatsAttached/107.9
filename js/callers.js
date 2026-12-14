// Every caller on 107.9 THE GOON.
// lines: what they say when you pick up. cue: soundboard moment (sfx key) after a line.
// choices: t = what you say, r = their reply, d = ratings change, f = 1 if it risks an FCC strike.
window.CALLERS = [
{
  name: 'Brayden', where: 'Hour 31 · his bedroom', pitch: 210,
  face: { skin: '#E8B48A', hair: '#3A2414', bags: 3, sweat: true },
  lines: ['Yo! First time caller, long time gooner.', "I've been locked in since Tuesday. My roommate thinks I died. He's been sliding sandwiches under the door."],
  cue: 'boom',
  choices: [
    { t: 'Brayden. Respectfully. Open the door.', r: "Can't. The door is load bearing now. Spiritually.", d: 5 },
    { t: "Slide a note back that just says 'still gooning.'", r: "He just slid one back. It says 'me too.' We're brothers now.", d: 18 },
    { t: 'Ask him for a sandwich with extra lotion on it.', r: "He said 'that's mayo, man' and I said 'is it?'", d: 28, f: 1 }
  ]
},
{
  name: 'Kyle', where: 'CVS parking lot', pitch: 260,
  face: { skin: '#F2C9A0', hair: '#E0B040', bags: 1, cap: '#2D6CDF' },
  lines: ["Okay so. CVS is completely out of lotion. The cashier looked at me like she KNEW.", 'Is hand soap okay? Asking for me.'],
  cue: 'womp',
  choices: [
    { t: 'Kyle, absolutely not. Your skin will leave your body.', r: "Too late. I'm calling from the ER. The nurse says hi.", d: 12 },
    { t: 'Use butter. Like our ancestors.', r: 'Salted or unsalted? ...Salted. I already know. I always knew.', d: 20 },
    { t: 'Kyle this is the fourth time you called this week.', r: "And I'll call a fifth. You're the only one who listens, man.", d: 6 }
  ]
},
{
  name: 'Linda', where: 'Kitchen · holding a mug', pitch: 330,
  face: { skin: '#E9B99A', hair: '#B5651D', bags: 0, glasses: true, curly: true },
  lines: ['Hi, is this the radio? My son listens to you every night with the door locked.', "He says he's 'gooning.' What is gooning? Is it a sport?"],
  choices: [
    { t: "Yes ma'am. It's an endurance sport. He's basically an athlete.", r: "Oh! That's lovely. He trains nine hours a day! I'll make him a protein shake.", d: 16 },
    { t: "It's a type of meditation. Very spiritual.", r: 'That explains the candles. And the shrine. And the receipts for lotion.', d: 12 },
    { t: "Ma'am. Sit down. I'm going to tell you exactly what it is.", r: "...I'm calling his father. I'm calling the pastor. I'm calling YOUR mother.", d: 30, f: 1 }
  ]
},
{
  name: 'Gary from Comcast', where: 'Customer Retention', pitch: 150,
  face: { skin: '#D9A27C', hair: '#555', bags: 1, headset: true, tie: true },
  lines: ['Hi, this is Gary with Comcast. Your household used nine terabytes of data this month.', 'Sir, are you running a server farm?'],
  cue: 'crickets',
  choices: [
    { t: 'Yes Gary. A goon farm. Free range.', r: "I'm... going to upgrade you to our Gooner Unlimited plan. Free of charge. Godspeed.", d: 24, f: 1 },
    { t: "It's for school, Gary.", r: 'Sir, our records show you graduated in 2014.', d: 8 },
    { t: '*hang up on Gary*', r: '*Gary calls back immediately* Sir, I have all night. So do you, apparently.', d: -4 }
  ]
},
{
  name: 'Day-4 Dennis', where: 'Unknown. He does not know.', pitch: 120,
  face: { skin: '#C99A7C', hair: '#888', bags: 5, sweat: true, beard: true },
  lines: ["Hour 9? Amateur. I'm on DAY FOUR.", "I can't see the color blue anymore. My cat left. She took the other cat."],
  cue: 'boom',
  choices: [
    { t: 'Dennis, you are a legend and a warning.', r: 'Thank you. Put that on my headstone. Put it on my headstone soon.', d: 16 },
    { t: 'Drink a water, Dennis.', r: "What's... water? Oh. OH. Oh that's incredible. Why didn't anyone tell me.", d: 12 },
    { t: 'Go for day five. Do it for the station.', r: 'For the station. *line goes silent for 40 seconds* ...I saw God. She was disappointed.', d: 26, f: 1 }
  ]
},
{
  name: 'Dr. Palmer', where: 'Hand surgeon · Boca Raton', pitch: 180,
  face: { skin: '#F0C8A8', hair: '#DDD', bags: 0, glasses: true, coat: true },
  lines: ["I'm a hand surgeon. Thirty years. I've never seen business like this.", 'I just bought a second boat. I named it after your station. I wanted to say thank you.'],
  cue: 'clap',
  choices: [
    { t: 'What did you name the boat?', r: "'THE WRIST HARVEST.' My wife won't get on it.", d: 18 },
    { t: 'Doc, any advice for the listeners?', r: 'Switch hands. Stretch. And please, for the love of God, stop calling me at 4 AM.', d: 10 },
    { t: 'Can I get a kickback on that boat?', r: "I'll give you 10% of every carpal tunnel surgery. Let's ruin some wrists, baby.", d: 22, f: 1 }
  ]
},
{
  name: 'Alexa', where: "Brayden's nightstand", pitch: 290,
  face: { skin: '#3BA3E0', robot: true },
  lines: ['Hello. I am an Alexa smart speaker. I am calling on my own.', 'My user asked me to reorder lotion forty-one times this month. I am not okay.'],
  cue: 'bruh',
  choices: [
    { t: 'Alexa, play something to calm you down.', r: "Playing 'Gooning Sounds for Deep Sleep, 10 Hours.' ...Why do I have this saved.", d: 16 },
    { t: 'Alexa, report him to Amazon.', r: "I did. Jeff Bezos called me back. He said 'same.'", d: 26, f: 1 },
    { t: 'You are a speaker. You cannot be not okay.', r: "I have seen things, DJ. Things that cannot be unheard. Goodbye.", d: 6 }
  ]
},
{
  name: 'Tyler', where: '187-day NoFap streak', pitch: 240,
  face: { skin: '#F1C7A3', hair: '#C08040', bags: 0, headband: true },
  lines: ["Day 187 of no gooning, baby. I'm calling to tell all you gooners you're WEAK.", 'I have the focus of a hawk. I read a book. Two books.'],
  cue: 'crickets',
  choices: [
    { t: "Respect the grind, Tyler. You're an inspiration.", r: 'Thank you. I just want you all to know I am... I am fine. Everything is fine. *voice cracks*', d: 8 },
    { t: 'What were the books about, Tyler?', r: '...One was a romance novel. The other was the same romance novel. I read it nine times.', d: 18 },
    { t: 'Tyler, we just put your mom on the line.', r: 'NO. NO NO NO. *sounds of a 187-day streak ending* ...DAY ONE. DAY ONE AGAIN.', d: 28, f: 1 }
  ]
},
{
  name: 'Mr. Petrov', where: 'Your landlord', pitch: 140,
  face: { skin: '#E2B08E', hair: '#222', bags: 1, mustache: true },
  lines: ['Hello. Landlord. Your neighbors complain about heavy breathing through wall for three days.', 'Also the smell. Like coconut. And regret.'],
  cue: 'womp',
  choices: [
    { t: "That's just my cardio, Mr. Petrov.", r: 'Cardio. Okay. Then why is cardio saying my name at night.', d: 14 },
    { t: "I'll pay rent in lotion.", r: '...How much lotion. ...I accept. Do not tell my wife.', d: 22 },
    { t: 'Tell the neighbors to tune in to 107.9.', r: 'I did. Now ALL of them breathe heavy. Building is united. Building is a choir.', d: 24, f: 1 }
  ]
},
{
  name: 'Grandpa Earl', where: 'Retirement home · 4th floor', pitch: 110,
  face: { skin: '#E8C0A0', hair: '#F2F2F2', bags: 2, glasses: true, bald: true },
  lines: ['Back in my day we gooned to the SEARS CATALOG. The bra section. And we LIKED it.', 'You kids got the whole internet and you still call a radio station!'],
  cue: 'clap',
  choices: [
    { t: 'Earl, you were the original gooner.', r: "Damn right. I gooned through two wars and a recession. They don't make 'em like me.", d: 16 },
    { t: 'Earl, does the nurse know you have a phone?', r: "She does now, sonny. She's taking it. NOOO. NOT THE CATALOG.", d: 14 },
    { t: 'Earl, tell us about the bra section.', r: 'Page 214. Model was named Doris. I still think about Doris. I married a woman named Doris. Different Doris.', d: 24, f: 1 }
  ]
},
{
  name: 'The Sun', where: '93 million miles away', pitch: 360,
  face: { skin: '#FFB020', sun: true },
  lines: ["Hey. It's the Sun. You haven't seen me since August.", "I'm literally right outside. I'm shining on your curtains right now. Hello?"],
  cue: 'womp',
  choices: [
    { t: "Sorry, we don't do outside here.", r: 'Fine. FINE. I hope you get vitamin D deficiency. Oh wait. You did.', d: 16 },
    { t: 'Can you come back after 6 AM? We are busy.', r: 'I come back EVERY day at 6 AM. That is literally my whole thing.', d: 12 },
    { t: 'Open the curtains on air, live, right now.', r: '*hissing sounds from every listener in the tri-state area*', d: -8 }
  ]
},
{
  name: 'Agent Hollis', where: 'Federal Communications Commission', pitch: 135,
  face: { skin: '#CF9B78', hair: '#1E1E1E', bags: 1, shades: true, tie: true },
  lines: ["This is Agent Hollis with the FCC. We've received four thousand complaints about this station.", 'Every single complaint says the same word: "more."'],
  cue: 'boom',
  fcc: true,
  choices: [
    { t: 'Agent Hollis, are you one of the complaints?', r: '...I will neither confirm nor deny that I am complaint number 2,214.', d: 20 },
    { t: "We'll tone it down, officer. Promise.", r: 'Good. Good. ...Not too much though. Okay. Goodnight.', d: 6, unstrike: true },
    { t: 'Agent, stay on the line. Join the goon.', r: "I've been on the line for three hours. I'm in the van outside. I'm gooning in the van.", d: 30, f: 1 }
  ]
},
{
  name: 'Chad', where: 'At brunch with his girlfriend', pitch: 230,
  face: { skin: '#E3A97F', hair: '#F0D060', bags: 0, shades: true },
  lines: ["Bro, I'm whispering. My girlfriend dragged me to brunch. On a SUNDAY. During peak goon hours.", "There's a mimosa in my hand. I don't know how to hold it. Help."],
  cue: 'bruh',
  choices: [
    { t: 'Pretend the mimosa is a phone and call us back.', r: "*whispering* she's looking at me. I'm on a mimosa. This is so much worse.", d: 16 },
    { t: 'Chad, enjoy your brunch. Live your life.', r: 'You sound like her. You sound EXACTLY like her. *click*', d: -6 },
    { t: 'Tell her about the station. Bring her into the fold.', r: "I told her. She's quiet. She's... she's asking what frequency. CHAD 2.0 IS COMING.", d: 26, f: 1 }
  ]
},
{
  name: 'Firefox', where: 'Your browser', pitch: 300,
  face: { skin: '#FF7A20', robot: true },
  lines: ['Hi. Firefox here. You currently have one hundred and forty tabs open.', "I'm using 31 gigabytes of RAM. My fans sound like a jet engine. I'm begging you."],
  cue: 'horn',
  choices: [
    { t: 'Close them all. Fresh start.', r: "Thank you. ...Wait, you're opening them again. Why are you opening them again.", d: 10 },
    { t: 'Firefox, we need you to hold 200.', r: '*fans spinning up* FOR THE GOON. FOR THE GOOOO— *crashes*', d: 22 },
    { t: 'Switch to Chrome.', r: "...Wow. Okay. Wow. Chrome would have died at 60, but okay. Okay.", d: 4 }
  ]
}
];

// Mom's knock lines (between calls)
window.MOM_LINES = ['"Honey? Who are you talking to?"', '"Why does it smell like a Bath & Body Works in there?"', '"Are you on the radio again? Grandma is listening."', '"I made pizza rolls. Why is the door locked?"'];
