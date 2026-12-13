// Levels, rooms, and dialogue. Scripts may set flags and game.pending.

export const PASSWORDS = {
  2: "PIANO",
  3: "LOBBY",
  4: "LATTE",
  5: "ONOIR",
  6: "PIKES",
  7: "CIGAR",
  8: "NEEDL",
};

export function lookupPassword(word) {
  const u = String(word || "").toUpperCase();
  if (u === "EDDIE") return { level: 2, eddie: true };
  for (const [lvl, pw] of Object.entries(PASSWORDS)) {
    if (pw === u) return { level: Number(lvl), eddie: false };
  }
  return null;
}

const F = (p, t, n) => ({ p, t, n });

export const SCRIPTS = {
  l1intro: () => [
    F("frasier", "THIS IS DREADFUL, I MUST FIND NILES!"),
    F("frasier", "THE DOOR IS BOLTED FROM THE HALL. SOMEONE WANTED A PSYCHIATRIST TO SIT STILL."),
  ],
  l1shelf: () => [
    F("frasier", "FIRST EDITIONS. NONE OF THEM USEFUL IN A KIDNAPPING. TYPICAL."),
  ],
  l1piano: (game) => {
    game.flags.l1_note = true;
    return [
      F("frasier", "A CORK IN THE STRINGS, AND A NOTE. EIGHT CASES, OR THE FANCY ONE GETS IT. THE CORK CREW."),
      F("frasier", "THEY SPLIT AN INFINITIVE AND A BORDEAUX. NILES WILL BE INCANDESCENT."),
    ];
  },
  l1martin: (game) => {
    if (!game.flags.l1_note) {
      return [F("martin", "CHECK THE PIANO, FRAIZ. THE DOG AND I HAVE AN ARRANGEMENT.")];
    }
    game.flags.l1_told = true;
    if (game.flags.l1_key) {
      return [F("martin", "YOU HAVE THE KEY. TRY NOT TO NARRATE THE ELEVATOR.")];
    }
    return [
      F("martin", "SPARE KEY IS UNDER EDDIE. HE THINKS IT IS A CRACKER."),
      F("frasier", "YOU HID A KEY UNDER THE DOG."),
      F("martin", "HE OFFERED. I SAID NO QUESTIONS. TAKE HIM. HE TRACKS CORKS."),
    ];
  },
  l1eddie: (game) => {
    if (!game.flags.l1_told) {
      return [F("eddie", "(TAIL THUMP) HE IS SITTING ON SOMETHING SHINY AND SMUG.")];
    }
    if (game.flags.l1_key) {
      return [F("eddie", "(HUFF) HE HAS ALREADY JOINED THE RESCUE. REGRETTABLY.")];
    }
    game.flags.l1_key = true;
    game.hasEddie = true;
    return [
      F("eddie", "(SNEEZE) A TINY KEY, SLIGHTLY DAMP."),
      F("frasier", "EDDIE, YOU ARE COMING. THIS IS A NEW LOW AND I AM IN A HURRY."),
    ];
  },
  l1door: (game) => {
    if (!game.flags.l1_key) {
      return [F("frasier", "LOCKED FROM THE OUTSIDE. A PSYCHIATRIST, OUTWITTED BY A DEADBOLT.")];
    }
    game.pending = { go: "combat" };
    return [F("frasier", "MARTIN'S KEY TURNS. THE HALL SMELLS OF CHEAP MERLOT AND BAD DECISIONS.")];
  },

  l2intro: (game) => [
    F("frasier", game.hasEddie
      ? "THE LOBBY. EDDIE IS TRACKING A STAIN. AND A MUFFIN."
      : "THE LOBBY. SOMEONE HAS TRACKED MERLOT ACROSS THE MARBLE."),
  ],
  l2dir: () => [
    F("frasier", "DIRECTORY. CRANE, CRANE, AND A CATERER CROSSED OUT IN CORK DUST."),
  ],
  l2plant: () => [
    F("frasier", "A FICUS. INNOCENT, WHICH IS MORE THAN I CAN SAY FOR THE ELEVATOR."),
  ],
  l2elev: (game) => {
    game.flags.l2_sign = true;
    return [
      F("frasier", "OUT OF ORDER. THE HANDWRITING ALSO DRAWS LITTLE CORKS. DREADFUL."),
      F("man", "I DIDN'T WRITE IT.", "DOORMAN"),
    ];
  },
  l2doorman: (game) => {
    if (!game.flags.l2_sign) {
      return [F("man", "ELEVATOR'S 'OUT OF ORDER.' I DIDN'T WRITE IT. READ THE SIGN.", "DOORMAN")];
    }
    game.flags.l2_pass = true;
    return [
      F("man", "LOADING DOCK. CORK HATS AND A VAN. TAKE MY PASS.", "DOORMAN"),
      F("man", "TELL YOUR DAD HIS TAB IS STILL OPEN.", "DOORMAN"),
    ];
  },
  l2load: (game) => {
    if (!game.flags.l2_pass) {
      return [F("frasier", "THE DOCK DOOR WANTS A PASS. THE DOORMAN WANTS TO BE ASKED NICELY.")];
    }
    game.pending = { go: "combat" };
    return [F("frasier", "THE PASS BEEPS. SOMEWHERE, A SOMMELIER CRACKS HIS KNUCKLES.")];
  },

  l3intro: () => [
    F("frasier", "CAFE NERVOSA. IF NILES IS HERE HE HAS ALREADY SENT THE COFFEE BACK."),
  ],
  l3window: () => [
    F("frasier", "SEATTLE, DOING ITS IMPRESSION OF A GRAY SUIT. STILL NO BROTHER."),
  ],
  l3counter: (game) => {
    game.flags.l3_napkin = true;
    return [
      F("man", "THIEF LEFT THIS NAPKIN. IT SAYS KACL, AND A THREAT, IN A LOVELY HAND.", "BARISTA"),
      F("man", "ALSO: TELL THE REDHEAD I AM NOT A DROP BOX.", "BARISTA"),
    ];
  },
  l3roz: (game) => {
    if (!game.flags.l3_napkin) {
      return [F("roz", "GET THE NAPKIN FROM THE BAR. I AM NOT TOUCHING THAT ESPRESSO.")];
    }
    game.flags.l3_ready = true;
    return [
      F("roz", "KACL, TOP OF THE HOUR. THEY THINK YOU'LL APOLOGIZE ON MY AIR."),
      F("frasier", "I DO NOT APOLOGIZE TO KIDNAPPERS. I DIAGNOSE THEM."),
      F("roz", "SAVE IT FOR THE MIC, DOCTOR. I'LL CUE YOU."),
    ];
  },
  l3door: (game) => {
    if (!game.flags.l3_ready) {
      return [F("frasier", "I AM NOT LEAVING WITHOUT ROZ'S BLESSING. THIS IS NEW AND UNWELCOME.")];
    }
    game.pending = { go: "combat" };
    return [F("roz", "THEY'RE ON THE SIDEWALK. TRY NOT TO BLEED ON A RATINGS PERIOD.")];
  },

  l4intro: () => [
    F("roz", "YOU HAVE THIRTY SECONDS AND NO COPY. TRY NOT TO PSYCHOANALYZE THE KIDNAPPERS."),
  ],
  l4poster: () => [
    F("frasier", "A POSTER OF ME. THE AUTOGRAPH IS A CRY FOR HELP."),
  ],
  l4cart: (game) => {
    game.flags.l4_cart = true;
    return [
      F("frasier", "LISTENER LETTER: THE FANCY ONE IS AT PIKE PLACE. BRING BRIE, NOT THE POLICE."),
      F("frasier", "THEY HAVE SPECIFIED A CHEESE. THIS IS PERSONAL."),
    ];
  },
  l4roz: (game) => {
    if (!game.flags.l4_cart) {
      return [F("roz", "YOU HAVE NO COPY. READ THE CART, GENIUS.")];
    }
    game.flags.l4_ready = true;
    return [
      F("roz", "YOU'RE ON. SAY THE LINE LIKE IT ISN'T A RANSOM."),
      F("frasier", "IF YOU ARE HOLDING MY BROTHER, YOUR PALATE IS A CRY FOR HELP."),
      F("roz", "THAT'LL DO. THEY JUST CAME THROUGH THE GLASS."),
    ];
  },
  l4door: (game) => {
    if (!game.flags.l4_ready) {
      return [F("frasier", "I CAN'T LEAVE MID-BREAK. ROZ WOULD USE MY CHAIR.")];
    }
    game.pending = { go: "combat" };
    return [F("frasier", "THE ON AIR SIGN FLICKERS. SO DOES MY PATIENCE.")];
  },

  l5intro: () => [
    F("frasier", "PIKE PLACE. SOMETHING FISHY, AND FOR ONCE I AM BEING LITERAL."),
  ],
  l5fish: () => [
    F("man", "FISH FOR THE DOCTOR! HE DUCKS. THE FISH DOES NOT CARE.", "MONGER"),
    F("frasier", "I WAS NOT WARNED. I WILL BE WRITING ABOUT THIS."),
  ],
  l5cheese: (game) => {
    game.flags.l5_invoice = true;
    return [
      F("frasier", "AN INVOICE UNDER THE BRIE. BILL TO: LE CIGARE VOLANT. PAID IN CORKS."),
    ];
  },
  l5daphne: (game) => {
    if (!game.flags.l5_invoice) {
      return [F("daphne", "THE CHEESE MAN SAW CORK HATS. GO BE POLITE AT HIM, DR. CRANE.")];
    }
    game.flags.l5_ready = true;
    game.witBonus = true;
    return [
      F("daphne", "LE CIGARE VOLANT. I'D HAVE CHOSEN A PLACE WITH A PROPER STEW."),
      F("daphne", "TAKE THE MARKET BAG. FOR CARRYING. IF YOU SWING IT I SAW NOTHING."),
      F("frasier", "DAPHNE, YOU ARE ALARMINGLY GOOD AT THIS."),
    ];
  },
  l5door: (game) => {
    if (!game.flags.l5_ready) {
      return [F("frasier", "I STILL DON'T KNOW WHICH CELLAR. DAPHNE IS SHOPPING WITH INTENT.")];
    }
    game.pending = { go: "combat" };
    return [F("daphne", "THEY'RE IN THE ARCADE. MIND THE FISH. AND YOUR NOSE.")];
  },

  l6intro: () => [
    F("frasier", "LE CIGARE VOLANT. THEY ONCE EJECTED ME FOR SENDING BACK A CORK."),
    F("man", "NILES IS IN ANOTHER CELLAR!", "MAITRE D"),
    F("frasier", "YOU CANNOT MEAN THAT LITERALLY."),
    F("man", "I CAN AND I DO. THE OTHER ONE. BEHIND THE 1982.", "MAITRE D"),
  ],
  l6maitre: () => [
    F("man", "NILES IS IN ANOTHER CELLAR! I HAVE SAID THIS. I WILL KEEP SAYING IT.", "MAITRE D"),
  ],
  l6list: (game) => {
    game.flags.l6_list = true;
    return [
      F("frasier", "THE WINE LIST. THE 1982 IS MARKED 'DOOR.' OF COURSE IT IS."),
    ];
  },
  l6cellar: (game) => {
    if (!game.flags.l6_list) {
      return [F("man", "MEMBERS AND KIDNAPPERS ONLY. READ THE LIST.", "MAITRE D")];
    }
    game.pending = { go: "room", room: "cellar" };
    return [F("frasier", "THE CELLAR STAIRS SMELL LIKE A THESIS ON TANNINS. HE'S BEEN HERE.")];
  },
  l6bad: () => [
    F("frasier", "A SHIRAZ WITH AMBITION. NILES WOULD RIOT. THIS RACK DOES NOT MOVE."),
  ],
  l6bad2: () => [
    F("frasier", "CORKED. AND NOT IN THE FUN, KIDNAPPER-CODED WAY."),
  ],
  l682: (game) => {
    game.pending = { go: "combat" };
    return [
      F("frasier", "THE 1982 SWINGS OPEN. A SOMMELIER BOWS, THEN PRODUCES A CROWBAR."),
    ];
  },
  l6back: (game) => {
    game.pending = { go: "room", room: "dining" };
    return [F("frasier", "BACK TO THE DINING ROOM. I AM NOT DONE BEING JUDGED.")];
  },

  l7intro: () => [
    F("martin", "YOU'RE LATE. I TOOK A CAB. THE DRIVER KNOWS MORE ABOUT THIS THAN YOU DO."),
  ],
  l7view: (game) => {
    game.flags.l7_seen = true;
    return [
      F("frasier", "THE VIEWER. A WAREHOUSE ON THE WATER, FLYING A CORK."),
      F("frasier", "OF COURSE THE HIDEOUT HAS A FLAG. THEY ARE COMMITTED TO THE BIT."),
    ];
  },
  l7martin: (game) => {
    if (!game.flags.l7_seen) {
      return [F("martin", "LOOK IN THE VIEWER. I'M NOT YOUR SCOUT AND I'M NOT CLIMBING THAT THING.")];
    }
    game.flags.l7_ready = true;
    return [
      F("martin", "WHEN THE BIG ONE FLASHES, DON'T STAND THERE CORRECTING HIM. CHANGE LANES."),
      F("martin", "DOWN+X IS YOUR BON MOT. USE IT. AND QUIT CALLING ME FROM EVERY FLOOR."),
      F("frasier", "THANK YOU, DAD. THIS IS THE LEAST HUMILIATING ADVICE TODAY."),
    ];
  },
  l7down: (game) => {
    if (!game.flags.l7_ready) {
      return [F("frasier", "I AM NOT RIDING DOWN UNTIL DAD HAS SAID HIS PIECE. HE HAS A PIECE.")];
    }
    game.pending = { go: "combat" };
    return [F("martin", "ELEVATOR'S YOURS. I'LL KEEP THE VIEW. SOMEBODY SHOULD.")];
  },

  l8intro: () => [
    F("thief", "OH THANK GOD. YOU'RE THE BROTHER. TAKE HIM BACK."),
    F("niles", "FRASIER, NOT NOW. I AM MID-FLIGHT ON THEIR HOSPITALITY MERLOT."),
    F("frasier", "YOU ARE A HOSTAGE."),
    F("niles", "I AM A CORRECTIVE INFLUENCE. THEY CRIED DURING THE SECOND POUR."),
  ],
  l8table: (game) => {
    game.flags.l8_key = true;
    return [
      F("frasier", "THE CELL KEY, FLUNG AT A WALL. THEY REFUSE TO GO BACK IN THERE."),
      F("thief", "HE SCORED OUR RANSOM WINE A SEVENTY-TWO. OUT LOUD."),
    ];
  },
  l8niles: (game) => {
    if (!game.flags.l8_key) {
      return [F("niles", "THE KEY IS ON THE TABLE. THEY THREW IT AND THEN APOLOGIZED TO IT.")];
    }
    game.flags.l8_ready = true;
    return [
      F("niles", "I SUPPOSE I CAN LEAVE. THEY HAVE LEARNED NOTHING ABOUT TANNINS."),
      F("niles", "DO HANDLE THE BROKER ON YOUR WAY OUT. HE STILL THINKS MERLOT IS A PERSONALITY."),
      F("frasier", "ONLY YOU COULD ANNOY A RANSOM INTO SURRENDER. I AM ALMOST PROUD."),
    ];
  },
  l8door: (game) => {
    if (!game.flags.l8_ready) {
      return [F("thief", "PLEASE TALK TO HIM FIRST. HE WON'T STOP, AND THE DOOR IS AFRAID.")];
    }
    game.pending = { go: "combat" };
    return [
      F("thief", "THE BROKER IS IN THE BACK. WIN, LOSE, JUST TAKE YOUR BROTHER."),
      F("niles", "DO TRY NOT TO SCUFF THE BOTTLES. SOME OF THEM ARE INNOCENT."),
    ];
  },

  ending: (game) => {
    const rich = game.bottles >= 16;
    return [
      F("thief", "WE SURRENDER. HE HAS BEEN LECTURING SINCE TUESDAY."),
      F("niles", "I TOLD THEM A RANSOM IN MERLOT WAS GOUGING. THEY BROKE ON THE SECOND FLIGHT."),
      F("thief", rich
        ? "KEEP THE BOTTLES. WE WILL PAY YOU TO REMOVE HIM. IN QUIET."
        : "WE DON'T EVEN WANT THE REST OF THE WINE. PLEASE JUST TAKE HIM."),
      F("frasier", "NILES, YOU HAVE WEAPONIZED A PALATE. I AM IMPRESSED AND DEEPLY TIRED."),
      F("niles", "I WAS NEVER IN PERIL, FRASIER. THEY WERE."),
      F("martin", "CAN WE GO HOME? EDDIE MISSES THE CHAIR AND I MISS NOT BEING IN THIS."),
    ];
  },
};

export const ROOMS = {
  apt: {
    bg: "apartment",
    spawn: 28,
    auto: [{ script: "l1intro", once: "l1_intro" }],
    actors: [
      { kind: "martin", x: 118 },
      { kind: "eddie", x: 132 },
    ],
    hotspots: [
      { id: "shelf", label: "SHELVES", x0: 0, x1: 42, script: "l1shelf" },
      { id: "piano", label: "PIANO", x0: 50, x1: 90, script: "l1piano" },
      { id: "martin", label: "MARTIN", x0: 96, x1: 122, script: "l1martin" },
      { id: "eddie", label: "EDDIE", x0: 124, x1: 144, script: "l1eddie" },
      { id: "door", label: "DOOR", x0: 146, x1: 170, script: "l1door" },
    ],
  },
  lobby: {
    bg: "lobby",
    spawn: 24,
    auto: [{ script: "l2intro", once: "l2_intro" }],
    actors: [{ kind: "npc", x: 128 }],
    hotspots: [
      { id: "dir", label: "DIRECTORY", x0: 0, x1: 40, script: "l2dir" },
      { id: "plant", label: "PLANT", x0: 44, x1: 66, script: "l2plant" },
      { id: "elev", label: "ELEVATOR", x0: 70, x1: 112, script: "l2elev" },
      { id: "doorman", label: "DOORMAN", x0: 116, x1: 142, script: "l2doorman" },
      { id: "dock", label: "DOCK", x0: 146, x1: 170, script: "l2load" },
    ],
  },
  cafe: {
    bg: "cafe",
    spawn: 22,
    auto: [{ script: "l3intro", once: "l3_intro" }],
    actors: [{ kind: "roz", x: 100 }],
    hotspots: [
      { id: "window", label: "WINDOW", x0: 0, x1: 36, script: "l3window" },
      { id: "counter", label: "COUNTER", x0: 40, x1: 78, script: "l3counter" },
      { id: "roz", label: "ROZ", x0: 84, x1: 120, script: "l3roz" },
      { id: "street", label: "DOOR", x0: 146, x1: 170, script: "l3door" },
    ],
  },
  kacl: {
    bg: "kacl",
    spawn: 26,
    auto: [{ script: "l4intro", once: "l4_intro" }],
    actors: [{ kind: "roz", x: 96 }],
    hotspots: [
      { id: "poster", label: "POSTER", x0: 0, x1: 36, script: "l4poster" },
      { id: "cart", label: "CART", x0: 40, x1: 74, script: "l4cart" },
      { id: "roz", label: "ROZ", x0: 80, x1: 118, script: "l4roz" },
      { id: "booth", label: "DOOR", x0: 146, x1: 170, script: "l4door" },
    ],
  },
  pike: {
    bg: "pike",
    spawn: 24,
    auto: [{ script: "l5intro", once: "l5_intro" }],
    actors: [{ kind: "daphne", x: 108 }],
    hotspots: [
      { id: "fish", label: "FISH", x0: 0, x1: 40, script: "l5fish" },
      { id: "cheese", label: "CHEESE", x0: 44, x1: 84, script: "l5cheese" },
      { id: "daphne", label: "DAPHNE", x0: 90, x1: 128, script: "l5daphne" },
      { id: "arcade", label: "EXIT", x0: 146, x1: 170, script: "l5door" },
    ],
  },
  dining: {
    bg: "dining",
    spawn: 36,
    auto: [{ script: "l6intro", once: "l6_intro" }],
    actors: [{ kind: "maitre", x: 36 }],
    hotspots: [
      { id: "maitre", label: "MAITRE D", x0: 16, x1: 58, script: "l6maitre" },
      { id: "list", label: "WINE LIST", x0: 70, x1: 120, script: "l6list" },
      { id: "cellar", label: "CELLAR", x0: 140, x1: 170, script: "l6cellar" },
    ],
  },
  cellar: {
    bg: "cellar",
    spawn: 24,
    actors: [],
    hotspots: [
      { id: "rack1", label: "RACK", x0: 0, x1: 44, script: "l6bad" },
      { id: "rack2", label: "RACK", x0: 48, x1: 92, script: "l6bad2" },
      { id: "rack82", label: "1982", x0: 96, x1: 140, script: "l682" },
      { id: "back", label: "BACK", x0: 144, x1: 170, script: "l6back" },
    ],
  },
  needle: {
    bg: "needle",
    spawn: 30,
    auto: [{ script: "l7intro", once: "l7_intro" }],
    actors: [{ kind: "martin", x: 92 }],
    hotspots: [
      { id: "view", label: "VIEWER", x0: 0, x1: 58, script: "l7view" },
      { id: "martin", label: "MARTIN", x0: 64, x1: 120, script: "l7martin" },
      { id: "elev", label: "ELEVATOR", x0: 140, x1: 170, script: "l7down" },
    ],
  },
  hideout: {
    bg: "hideout",
    spawn: 26,
    auto: [{ script: "l8intro", once: "l8_intro" }],
    actors: [
      { kind: "thief", x: 52 },
      { kind: "niles", x: 86 },
    ],
    hotspots: [
      { id: "table", label: "TABLE", x0: 8, x1: 48, script: "l8table" },
      { id: "niles", label: "NILES", x0: 64, x1: 112, script: "l8niles" },
      { id: "arena", label: "DOOR", x0: 140, x1: 170, script: "l8door" },
    ],
  },
};

const foe = (type, plane, x, hp) => ({ type, plane, x, hp });

export const LEVELS = [
  null,
  {
    name: "FRASIER'S APARTMENT",
    fight: "THE HALLWAY",
    room: "apt",
    combat: {
      bg: "hall",
      boss: false,
      waves: [
        [foe("thug", 1, 116, 2)],
        [foe("thug", 0, 130, 2), foe("thug", 2, 146, 2)],
      ],
    },
  },
  {
    name: "ELLIOTT BAY LOBBY",
    fight: "THE LOADING DOCK",
    room: "lobby",
    combat: {
      bg: "dock",
      boss: false,
      waves: [
        [foe("thug", 1, 120, 3), foe("thug", 0, 140, 3)],
        [foe("som", 1, 132, 4)],
      ],
    },
  },
  {
    name: "CAFE NERVOSA",
    fight: "THE SIDEWALK",
    room: "cafe",
    combat: {
      bg: "street",
      boss: false,
      waves: [
        [foe("thug", 1, 118, 3)],
        [foe("som", 0, 130, 4), foe("thug", 2, 148, 3)],
      ],
    },
  },
  {
    name: "KACL 780 AM",
    fight: "STUDIO BRAWL",
    room: "kacl",
    combat: {
      bg: "studio",
      boss: false,
      waves: [
        [foe("cork", 1, 124, 4)],
        [foe("thug", 0, 120, 3), foe("som", 2, 140, 4)],
        [foe("cork", 1, 150, 4)],
      ],
    },
  },
  {
    name: "PIKE PLACE MARKET",
    fight: "THE ARCADE",
    room: "pike",
    combat: {
      bg: "market",
      boss: false,
      waves: [
        [foe("thug", 1, 110, 3), foe("cork", 2, 140, 4)],
        [foe("som", 0, 128, 4), foe("thug", 1, 150, 3)],
      ],
    },
  },
  {
    name: "LE CIGARE VOLANT",
    fight: "THE PRIVATE CELLAR",
    room: "dining",
    combat: {
      bg: "cellarfight",
      boss: true,
      waves: [
        [foe("thug", 0, 120, 3), foe("thug", 2, 140, 3)],
        [foe("boss_som", 1, 120, 12)],
      ],
    },
  },
  {
    name: "THE SPACE NEEDLE",
    fight: "OBSERVATION DECK",
    room: "needle",
    combat: {
      bg: "deck",
      boss: true,
      wind: true,
      waves: [
        [foe("cork", 1, 130, 4), foe("som", 0, 146, 3)],
        [foe("boss_cork", 1, 118, 14)],
      ],
    },
  },
  {
    name: "THE HIDEOUT",
    fight: "THE RANSOM",
    room: "hideout",
    combat: {
      bg: "lair",
      boss: true,
      waves: [
        [foe("cork", 0, 124, 4), foe("som", 2, 140, 4)],
        [foe("boss_broker", 1, 116, 16)],
      ],
    },
  },
];

export function runScript(id, game) {
  const s = SCRIPTS[id];
  if (!s) throw new Error("missing script " + id);
  return s(game);
}

export function validateContent() {
  for (const [id, room] of Object.entries(ROOMS)) {
    for (const h of room.hotspots) {
      if (!SCRIPTS[h.script]) throw new Error(id + " missing script " + h.script);
      if (h.x0 >= h.x1) throw new Error(id + " bad hotspot " + h.id);
    }
    for (let i = 0; i < room.hotspots.length; i++) {
      for (let j = i + 1; j < room.hotspots.length; j++) {
        const a = room.hotspots[i];
        const b = room.hotspots[j];
        if (a.x0 < b.x1 && b.x0 < a.x1) {
          throw new Error(id + " overlap " + a.id + " " + b.id);
        }
      }
    }
    for (const a of room.auto || []) {
      if (!SCRIPTS[a.script]) throw new Error("auto " + a.script);
    }
  }
  if (!SCRIPTS.ending) throw new Error("ending");
  for (let i = 1; i <= 8; i++) {
    const lv = LEVELS[i];
    if (!lv) throw new Error("level " + i);
    if (!ROOMS[lv.room]) throw new Error("level room " + i);
    if (!lv.combat.waves.length) throw new Error("waves " + i);
  }
}
