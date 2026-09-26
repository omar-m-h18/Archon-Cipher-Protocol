/**
 * Cipher Protocol - Sector Blueprint Schematics & Cryptographic Core (Module 1 & 3)
 * Rich sci-fi deck topologies, room schematics, terminal nodes, and canonical cryptographic logic.
 */

// Cryptographic Algorithms
function caesarCipher(text, shift) {
  const result = [];
  const s = ((shift % 26) + 26) % 26;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (/[a-zA-Z]/.test(c)) {
      const code = text.charCodeAt(i);
      const isUpper = code >= 65 && code <= 90;
      const base = isUpper ? 65 : 97;
      result.push(String.fromCharCode(((code - base + s) % 26) + base));
    } else {
      result.push(c);
    }
  }
  return result.join('');
}

function reverseCipher(text) {
  return text.split('').reverse().join('');
}

function evaluateWordleGuess(target, guess) {
  target = target.toUpperCase();
  guess = guess.toUpperCase();
  const res = new Array(guess.length).fill(null);
  const pool = target.split('');

  // Pass 1: Exact matches
  for (let i = 0; i < Math.min(guess.length, target.length); i++) {
    if (guess[i] === target[i]) {
      res[i] = { char: guess[i], status: 'GREEN' };
      const idx = pool.indexOf(guess[i]);
      if (idx !== -1) pool.splice(idx, 1);
    }
  }

  // Pass 2: Present or Absent
  for (let i = 0; i < guess.length; i++) {
    if (res[i] === null) {
      const idx = pool.indexOf(guess[i]);
      if (idx !== -1) {
        res[i] = { char: guess[i], status: 'YELLOW' };
        pool.splice(idx, 1);
      } else {
        res[i] = { char: guess[i], status: 'GRAY' };
      }
    }
  }
  return res;
}

// 10 Sector Metadata, Lore & Sci-Fi Blueprint Schematics
const SECTOR_DATA = {
  1: {
    title: "SECTOR 01: COMM RELAY",
    deckName: "ANTENNA ARRAY & RF TELEMETRY",
    badge: "★☆☆☆☆",
    lore: "Carrier frequency offline. Calibrate satellite wave receiver and reverse echo telemetry.",
    p1_type: "caesar",
    p1_plain: "STATION RELAY SILENCED. REASON: ARCHON",
    p1_shift: 4,
    p2_type: "reverse",
    p2_plain: "AUTOMATED EMERGENCY PROTOCOL ENGAGED",
    rooms: [
      { id: "A", name: "RECEIVER ALPHA", x: 140, y: 110, w: 180, h: 140, node: "A", label: "SDR TUNER" },
      { id: "B", name: "SIGNAL LAB BETA", x: 480, y: 110, w: 180, h: 140, node: "B", label: "AUDIO ECHO" },
      { id: "T", name: "TRANSIT AIRLOCK", x: 310, y: 280, w: 180, h: 110, node: "T", label: "PORTAL GATE" }
    ],
    conduits: [
      { from: [230, 180], to: [400, 180] },
      { from: [570, 180], to: [400, 180] },
      { from: [400, 180], to: [400, 335] }
    ]
  },
  2: {
    title: "SECTOR 02: SECURITY FIREWALL",
    deckName: "FIREWALL GATEWAY & POWER BUS",
    badge: "★☆☆☆☆",
    lore: "Buffer gate requesting directive validation & 5-bit binary relay sync.",
    p1_type: "hangman",
    p1_target: "PROTOCOL ZERO",
    p2_type: "binary_relays",
    p2_target: [1, 0, 1, 1, 0],
    rooms: [
      { id: "A", name: "ICE GATE ALPHA", x: 130, y: 110, w: 190, h: 140, node: "A", label: "SHIELD BREAKER" },
      { id: "B", name: "POWER SUBSTATION", x: 480, y: 110, w: 190, h: 140, node: "B", label: "PCB RELAYS" },
      { id: "T", name: "TRANSIT AIRLOCK", x: 305, y: 280, w: 190, h: 110, node: "T", label: "PORTAL GATE" }
    ],
    conduits: [
      { from: [225, 180], to: [400, 180] },
      { from: [575, 180], to: [400, 180] },
      { from: [400, 180], to: [400, 335] }
    ]
  },
  3: {
    title: "SECTOR 03: DATA VAULT",
    deckName: "QUANTUM COLD STORAGE ARCHIVE",
    badge: "★★☆☆☆",
    lore: "Memory banks hold fragmented records of the station AI.",
    p1_type: "glyph_match",
    p1_target: "ORBIT",
    p2_type: "anagram",
    p2_target: "ARCHON",
    p2_scrambled: "C - R - O - A - N - H",
    rooms: [
      { id: "A", name: "GLYPH MATRIX", x: 140, y: 110, w: 180, h: 140, node: "A", label: "RUNE SOCKET" },
      { id: "B", name: "ANAGRAM CORE", x: 480, y: 110, w: 180, h: 140, node: "B", label: "NEURAL CHIPS" },
      { id: "T", name: "TRANSIT AIRLOCK", x: 310, y: 280, w: 180, h: 110, node: "T", label: "PORTAL GATE" }
    ],
    conduits: [
      { from: [230, 180], to: [400, 180] },
      { from: [570, 180], to: [400, 180] },
      { from: [400, 180], to: [400, 335] }
    ]
  },
  4: {
    title: "SECTOR 04: AI NUCLEUS",
    deckName: "NEURAL MAINFRAME MATRIX",
    badge: "★★☆☆☆",
    lore: "The dormant mainframe AI requires identity confirmation.",
    p1_type: "wordle",
    p1_target: "ARCHON",
    p2_type: "redaction",
    p2_plain: "COOLING SYSTEMS FUNCTIONAL",
    rooms: [
      { id: "A", name: "WORDLE INJECTOR", x: 140, y: 110, w: 180, h: 140, node: "A", label: "PASSWORD MATRIX" },
      { id: "B", name: "TELEMETRY POOL", x: 480, y: 110, w: 180, h: 140, node: "B", label: "VOWEL SYNTH" },
      { id: "T", name: "TRANSIT AIRLOCK", x: 310, y: 280, w: 180, h: 110, node: "T", label: "PORTAL GATE" }
    ],
    conduits: [
      { from: [230, 180], to: [400, 180] },
      { from: [570, 180], to: [400, 180] },
      { from: [400, 180], to: [400, 335] }
    ]
  },
  5: {
    title: "SECTOR 05: NETWORK CONDUIT",
    deckName: "HIGH-FREQUENCY WAVEGUIDE BUS",
    badge: "★★★☆☆",
    lore: "High-frequency packet relays utilize the classic ROT13 cipher.",
    p1_type: "rot13",
    p1_plain: "QUANTUM LINK ACTIVE",
    p2_type: "power_balance",
    p2_target: 100,
    rooms: [
      { id: "A", name: "ROT13 ROUTER", x: 140, y: 110, w: 180, h: 140, node: "A", label: "DIAL WHEEL" },
      { id: "B", name: "TURBINE BUS", x: 480, y: 110, w: 180, h: 140, node: "B", label: "THROTTLE GAUGE" },
      { id: "T", name: "TRANSIT AIRLOCK", x: 310, y: 280, w: 180, h: 110, node: "T", label: "PORTAL GATE" }
    ],
    conduits: [
      { from: [230, 180], to: [400, 180] },
      { from: [570, 180], to: [400, 180] },
      { from: [400, 180], to: [400, 335] }
    ]
  },
  6: {
    title: "SECTOR 06: QUANTUM LATTICE",
    deckName: "SUB-ATOMIC ENTANGLEMENT GRID",
    badge: "★★★☆☆",
    lore: "A 3x3 coordinate matrix guards the auxiliary sub-circuits.",
    p1_type: "polybius",
    p1_target: "CORE",
    p2_type: "bit_inverter",
    p2_target: [1, 1, 0, 0, 1],
    rooms: [
      { id: "A", name: "POLYBIUS ARRAY", x: 140, y: 110, w: 180, h: 140, node: "A", label: "LASER LATTICE" },
      { id: "B", name: "LOGIC BREADBOARD", x: 480, y: 110, w: 180, h: 140, node: "B", label: "GATE INVERTER" },
      { id: "T", name: "TRANSIT AIRLOCK", x: 310, y: 280, w: 180, h: 110, node: "T", label: "PORTAL GATE" }
    ],
    conduits: [
      { from: [230, 180], to: [400, 180] },
      { from: [570, 180], to: [400, 180] },
      { from: [400, 180], to: [400, 335] }
    ]
  },
  7: {
    title: "SECTOR 07: MEMORY ARCHIVES",
    deckName: "DEEP TAPE RECORDING VAULT",
    badge: "★★★★☆",
    lore: "Historical backup records stored in transposed phrase blocks.",
    p1_type: "word_reverse",
    p1_plain: "THE VOID IS SILENT",
    p2_type: "caesar",
    p2_plain: "OVERRIDE SEQUENCE READY",
    p2_shift: 3,
    rooms: [
      { id: "A", name: "TAPE STORAGE", x: 140, y: 110, w: 180, h: 140, node: "A", label: "PHRASE BLOCKS" },
      { id: "B", name: "SPECTRUM LAB", x: 480, y: 110, w: 180, h: 140, node: "B", label: "FREQUENCY CHART" },
      { id: "T", name: "TRANSIT AIRLOCK", x: 310, y: 280, w: 180, h: 110, node: "T", label: "PORTAL GATE" }
    ],
    conduits: [
      { from: [230, 180], to: [400, 180] },
      { from: [570, 180], to: [400, 180] },
      { from: [400, 180], to: [400, 335] }
    ]
  },
  8: {
    title: "SECTOR 08: SUB-ORBITAL RADAR",
    deckName: "ORBITAL TELEMETRY ARRAY",
    badge: "★★★★☆",
    lore: "Emergency pulse beacon transmitting Morse code sequence.",
    p1_type: "morse",
    p1_target: "SOS",
    p2_type: "sequence",
    p2_target: 32,
    rooms: [
      { id: "A", name: "PULSE BEACON", x: 140, y: 110, w: 180, h: 140, node: "A", label: "MORSE KEYER" },
      { id: "B", name: "HARMONIC TOWER", x: 480, y: 110, w: 180, h: 140, node: "B", label: "GROWTH CURVE" },
      { id: "T", name: "TRANSIT AIRLOCK", x: 310, y: 280, w: 180, h: 110, node: "T", label: "PORTAL GATE" }
    ],
    conduits: [
      { from: [230, 180], to: [400, 180] },
      { from: [570, 180], to: [400, 180] },
      { from: [400, 180], to: [400, 335] }
    ]
  },
  9: {
    title: "SECTOR 09: CONTAINMENT SHIELD",
    deckName: "PLASMA BARRIER PERIMETER",
    badge: "★★★★☆",
    lore: "Final security barriers guarding the central reactor entrance.",
    p1_type: "hangman",
    p1_target: "STATION OVERRIDE",
    p2_type: "binary_relays",
    p2_target: [1, 0, 1, 0, 1],
    rooms: [
      { id: "A", name: "BARRIER LOCK", x: 140, y: 110, w: 180, h: 140, node: "A", label: "KLAXON SHIELD" },
      { id: "B", name: "CASCADE SWITCH", x: 480, y: 110, w: 180, h: 140, node: "B", label: "HIGH VOLTAGE" },
      { id: "T", name: "TRANSIT AIRLOCK", x: 310, y: 280, w: 180, h: 110, node: "T", label: "PORTAL GATE" }
    ],
    conduits: [
      { from: [230, 180], to: [400, 180] },
      { from: [570, 180], to: [400, 180] },
      { from: [400, 180], to: [400, 335] }
    ]
  },
  10: {
    title: "SECTOR 10: CENTRAL REACTOR",
    deckName: "ARCHON FUSION CORE CHAMBER",
    badge: "★★★★★",
    lore: "The heart of Archon station. The final override console awaits.",
    passkey: "4096-ARCHON",
    rooms: [
      { id: "C", name: "REACTOR CORE CONSOLE", x: 260, y: 80, w: 280, h: 180, node: "C", label: "MASTER REACTOR OVERRIDE" },
      { id: "T", name: "TRANSIT AIRLOCK", x: 310, y: 290, w: 180, h: 110, node: "T", label: "PORTAL GATE" }
    ],
    conduits: [
      { from: [400, 260], to: [400, 290] }
    ]
  }
};

// Pre-calculate encrypted variants
SECTOR_DATA[1].p1_enc = caesarCipher(SECTOR_DATA[1].p1_plain, SECTOR_DATA[1].p1_shift);
SECTOR_DATA[1].p2_enc = reverseCipher(SECTOR_DATA[1].p2_plain);
SECTOR_DATA[5].p1_enc = caesarCipher(SECTOR_DATA[5].p1_plain, 13);
SECTOR_DATA[7].p2_enc = caesarCipher(SECTOR_DATA[7].p2_plain, SECTOR_DATA[7].p2_shift);

function generateSectorMap(sectorNum) {
  const data = SECTOR_DATA[sectorNum] || SECTOR_DATA[1];
  return {
    sectorNum,
    title: data.title,
    deckName: data.deckName,
    rooms: data.rooms,
    conduits: data.conduits,
    startPos: { x: 400, y: 220 }
  };
}

// Global exports
window.SECTOR_DATA = SECTOR_DATA;
window.generateSectorMap = generateSectorMap;
window.caesarCipher = caesarCipher;
window.reverseCipher = reverseCipher;
window.evaluateWordleGuess = evaluateWordleGuess;
