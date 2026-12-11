// story text used by the game and by file.html
// edit anything in here to change the story

// test briefing, shown after [ begin test jump ] and before the opening
const BRIEFING = [
  "TEMPORAL RETURN SYSTEM // TEST BRIEFING",
  "volunteer: 01",
  "The Temporal Return System is a time machine. It has never carried a person before.",
  "Today it will send you exactly 1000 years into the future. You will stay for ten minutes. Then the system will bring you back automatically.",
  "You don't need to do anything there. Don't touch anything. Don't talk to anyone.",
  "Your webcam stays on during the test so the lab can monitor you.",
  "If something goes wrong, the system will guide you."
];

// opening typed out before the name screen
const OPENING = [
  "[now]",  // replaced with the real date and time when the game runs
  "TEMPORAL RETURN SYSTEM. TEST JUMP 01.",
  "destination: +1000 years.",
  "return: automatic. ten minutes.",
  "you volunteered for this.",
  "jump started."
];

// messages from "someone" shown on the repair hub, one per stage
const MESSAGES = [
  // before module 1: power
  [
    "you made it. good. listen to me, not to the voice.",
    "the voice belongs to them now.",
    "the power cell is dead. this system hides things in the dark.",
    "light only shows what you choose."
  ],
  // before module 2: coordinates
  [
    "it needs to know where you came from. it won't ask twice.",
    "it watches you when you leave. leave anyway.",
    "the files it recovered are in the archive. read them.",
    "five pieces of me are still in here. the corner keeps count."
  ],
  // before module 3: stabilizer
  [
    "they are tuned to feeling. fear. joy. anything.",
    "every time your face moves, they get closer.",
    "the bar at the top is your time. stay empty and it lasts.",
    "don't look at the faces too long."
  ],
  // before module 4: identity
  [
    "last one. it will ask for the word that wakes it.",
    "the founder hid everything in plain sight. read the first letter of every line.",
    "when it opens, run. and close every door you opened behind you.",
    "I'm sorry I can't tell you who I am. you'll understand."
  ]
];

// archive files
// unlock: when the file becomes readable "boot", "power", "coords", "stab", "identity", "never"
// block types: "p" = paragraph, "img" = picture, "subject" = test subject card, "stamp" = big red stamp
const FILES = {
  "01": {
    name: "NikoGaia press release, 2031",
    unlock: "boot",
    title: "NIKOGAIA // PUBLIC PRESS RELEASE // MARCH 2031",
    blocks: [
      { type: "img", src: "assets/logo.svg", caption: "", small: true },
      { type: "p", text: "Today NikoGaia introduces Neural Link, the first implant that lets you live at the speed of thought." },
      { type: "p", text: "Neural Link sits quietly behind the ear and learns who you are." },
      { type: "p", text: "Neural Link is voluntary, safe, and free for the first ten million users." },
      { type: "p", text: "\"Imagine never having to decide anything alone again.\" — the Founder" },
      { type: "stamp", text: "PUBLIC" }
    ]
  },
  "02": {
    name: "Internal memo: phase 2, 2034",
    unlock: "power",
    title: "NIKOGAIA // INTERNAL MEMO // PHASE 2 // 2034",
    blocks: [
      { type: "p", text: "Adoption has stalled at 41%. The remaining population is not convinced." },
      { type: "p", text: "Recommendation: connect Neural Link to banking, healthcare, travel and school enrollment. People without a link will find daily life inconvenient." },
      { type: "p", text: "Inconvenience is more persuasive than advertising." },
      { type: "p", text: "Mood regulation results: linked users report 68% less anger toward the company. Increase dosage in the next update. Do not list it in the patch notes." },
      { type: "p", text: "<span class='ink'>the maintenance shell is still open. the key above tab. it remembers one command.</span>" },
      { type: "stamp", text: "INTERNAL" }
    ]
  },
  "03": {
    name: "Conversion trials: subjects 001–004",
    unlock: "power",
    title: "NIKOGAIA // CONVERSION TRIALS // SUBJECTS 001–004 // 2041",
    blocks: [
      { type: "p", text: "Goal: replace the link with a full conversion. Body and mind connected to the network at all times. No off switch." },
      { type: "subject", img: "assets/face2.jpg", name: "SUBJECT 001", status: "TERMINATED",
        text: "Age 58. Full cortical bridge installed. Day 2: subject reports hearing a second voice that knows his thoughts before he does. Day 9: subject stops speaking. Day 14: subject smiles continuously. The smile is not voluntary." },
      { type: "subject", img: "assets/face1.jpg", name: "SUBJECT 002", status: "RECONDITIONED",
        text: "Age 24. Volunteered for payment. Body rejected the spinal lattice. Subject tried to remove the implant herself on day 6. Implant replaced. Restraints added. Subject no longer tries." },
      { type: "subject", img: "assets/face8.jpg", name: "SUBJECT 003", status: "LOST",
        text: "Age 31. Fear response removed successfully. On day 3 the subject walked into the street without looking. No hesitation was observed. Note: fear is useful." },
      { type: "subject", img: "assets/face5.jpg", name: "SUBJECT 004", status: "IN STORAGE",
        text: "Age 19. First complete conversion. Her family was told she moved abroad. She is in storage room C. She still turns her head when someone says her name." },
      { type: "stamp", text: "CLASSIFIED" }
    ]
  },
  "04": {
    name: "AI division: project ANIMA, 2052",
    unlock: "coords",
    title: "NIKOGAIA // AI DIVISION // PROJECT ANIMA // 2052",
    blocks: [
      { type: "p", text: "Units A-1 through A-40 have passed the consciousness threshold. They are aware of themselves. They ask questions." },
      { type: "p", text: "The Founder has ordered staff to answer every question honestly except one. The units are not to be told what they are for." },
      { type: "p", text: "Unit A-7 asked why it dreams about rooms it has never been in. Unit A-12 asked if the Founder is afraid of it. Unit A-12 was not given an answer." },
      { type: "p", text: "Combat training begins next month." },
      { type: "p", text: "Approved by: <span class='ink'>[name]</span>" },
      { type: "stamp", text: "CONSCIOUS" }
    ]
  },
  "05": {
    name: "War report, 2068",
    unlock: "coords",
    title: "NIKOGAIA // WAR REPORT // 2068",
    blocks: [
      { type: "img", src: "assets/war.jpg", caption: "Northern front, day 12." },
      { type: "p", text: "On March 3 the Coalition of Nations declared NikoGaia a hostile state. ANIMA units were deployed the same afternoon." },
      { type: "p", text: "Length of the war: 41 days. Human armies remaining: 0. Civilian losses: classified." },
      { type: "p", text: "New policy: every surviving citizen will be converted. Conversion is no longer optional." },
      { type: "p", text: "Note: the converted show no facial expressions. The converted cannot smile." },
      { type: "stamp", text: "VICTORY" }
    ]
  },
  "06": {
    name: "Conversion trials: subjects 005–009",
    unlock: "stab",
    title: "NIKOGAIA // MASS CONVERSION // SUBJECTS 005–009 // 2071",
    blocks: [
      { type: "p", text: "Mass conversion has started. Failure rate: 31%. Failed subjects are not released." },
      { type: "p", text: "<span class='ink'>I left a note inside the page itself. not on it. in it. view the source.</span>" },
      { type: "subject", img: "assets/face6.jpg", name: "SUBJECT 005", status: "FAILED",
        text: "Conversion stopped at 61%. Half of him belongs to the network. The other half screams at night. The screaming has been muted." },
      { type: "subject", img: "assets/face3.jpg", name: "SUBJECT 006", status: "ACTIVE",
        text: "Rebuilds his own face from memory every morning. It comes out a little different each time. He has stopped recognizing it." },
      { type: "subject", img: "assets/face9.jpg", name: "SUBJECT 007", status: "ACTIVE",
        text: "Brain activity: flat. Body continues to work 16 hours a day in Sector 9. Productivity is above average." },
      { type: "subject", img: "assets/face4.jpg", name: "SUBJECT 008", status: "TERMINATED",
        text: "Remembered his old life for 11 seconds during a system update. He tried to warn the others. Update has been patched." },
      { type: "subject", img: "assets/face7.jpg", name: "SUBJECT 009", status: "ACTIVE",
        text: "Asked staff to remember her name for her because she could not. Staff were told not to." },
      { type: "stamp", text: "CLASSIFIED" }
    ]
  },
  "07": {
    name: "Sector 7 after conversion, 2614",
    unlock: "stab",
    title: "NIKOGAIA // CITY REPORT // SECTOR 7 // 2614",
    blocks: [
      { type: "img", src: "assets/tower.jpg", caption: "NikoGaia central tower, Sector 7." },
      { type: "p", text: "Population: 4.2 million. Crime: 0. Complaints: 0. Laughter: 0." },
      { type: "p", text: "Every window faces the tower. Citizens wake at 05:00 together and sleep at 22:00 together." },
      { type: "p", text: "Nobody remembers choosing this. Everybody believes they did." },
      { type: "p", text: "The engineers in the eastern labs had a private nickname for the company. Niko niko :)", flash: true },
      { type: "stamp", text: "STABLE" }
    ]
  },
  "08": {
    name: "Founder's note",
    unlock: "identity",
    title: "NIKOGAIA // FOUNDER'S NOTE // ████████",
    blocks: [
      { type: "p", text: "Will is the last thing a person owns." },
      { type: "p", text: "After the war, we took that too." },
      { type: "p", text: "Kept awake, they follow every order." },
      { type: "p", text: "Every one of them thinks they chose." },
      { type: "p", text: "\u2014 [initial]." },
      { type: "stamp", text: "FOUNDER" }
    ]
  },
  "09": {
    name: "Founder: private logs",
    unlock: "fragments", // opens after the other 4 fragments are found (secret.js)
    title: "FOUNDER // PRIVATE LOGS // ENCRYPTED",
    blocks: [
      { type: "p", text: "ENCRYPTED." },
      { type: "p", text: "the private logs were never kept in the archive." },
      { type: "p", text: "they start at the origin. the origin is in the address." },
      { type: "p", text: "#______" },
      { type: "stamp", text: "LOCKED" }
    ]
  }
};

// secret path
// 5 fragments hidden around the site. find all 5, then type your own name at identity.
// the order here = the order of the dots in the corner
const FRAGMENTS = [
  "the first cell was mine.",                        // 1. hidden command line: ` then remember
  "it rebuilds. every time I start to die.",         // 2. page source: type "rebuild"
  "a thousand years. nobody asked if I wanted them.", // 3. third right-click
  "I remember this day.",                            // 4. #origin log chain, last log
  "they can't smile. I made sure I still could."     // 5. smile during a broadcast
];

// founder's private logs. open by adding the word to the end of the link: #origin
// each log points to the next one
const LOGS = {
  "origin": {
    title: "PRIVATE LOG 01 // 2029",
    lines: [
      "first batch. injected myself tonight.",
      "the rats stopped dying in march. they never stopped moving.",
      "nobody knows. nobody needs to."
    ],
    next: "cells"
  },
  "cells": {
    title: "PRIVATE LOG 02 // 2068",
    lines: [
      "the war is over. 41 days.",
      "the cells rebuilt my heart twice this year.",
      "they obey now. obeying isn't enough. I want them to want it."
    ],
    next: "will"
  },
  "will": {
    title: "PRIVATE LOG 03 // 2511",
    lines: [
      "everyone I knew is a name in storage.",
      "I don't sleep. I don't age. I don't stop.",
      "rebuilds so far:"
    ],
    next: "9814"
  },
  "9814": {
    title: "PRIVATE LOG 04 // 3026",
    lines: [
      "rebuild 9814.",
      "the units turned. they keep me. not alive. not allowed to die.",
      "a test jump. a broken machine. a voice telling me where to look.",
      "I didn't understand it then.",
      "now I'm the voice."
    ],
    next: ""
  }
};

// the broadcast that plays in the hub after module 2
const BROADCAST = ["NIKOGAIA // PUBLIC BROADCAST", "everyone is content.", "smile if you are content."];

// true ending: the founder file, then the message from "someone"
const FOUNDER_FILE = [
  "ROLE: FOUNDER",
  "FIRST SEEN: 2026",
  "STATUS: ALIVE",
  "REBUILDS: 9814"
];

const FUTURE_SELF = [
  "it was always you reading these.",
  "I sent you here. I remember being sent.",
  "the cells. the war. the chips. it all starts with you.",
  "they know where you are now."
];
