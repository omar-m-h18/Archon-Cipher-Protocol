/**
 * Cipher Protocol - Integrated Automated Verification Test Suite (Module 6)
 * Zero external dependencies. Executes entirely in-browser.
 * Validates cryptography algorithms, sector map integrity, game state persistence,
 * and verifies strict zero-external-download constraints.
 */

class TestSuite {
  constructor() {
    this.results = [];
  }

  assert(desc, condition, details = "") {
    const passed = Boolean(condition);
    this.results.push({
      desc,
      passed,
      details: passed ? "OK" : (details || "Assertion failed")
    });
    return passed;
  }

  async runAllTests() {
    this.results = [];
    console.log("%c[DIAGNOSTICS] Starting Cipher Protocol Automated Verification Suite...", "color:#00f0ff;font-weight:bold;");

    // 1. Cryptographic Algorithms
    this.testCaesarCipher();
    this.testReverseCipher();
    this.testWordleEvaluation();
    this.testROT13Symmetry();

    // 2. Sector Data & Solution Integrity
    this.testSectorDataIntegrity();

    // 3. 2D Map Topologies & Pathing
    this.testSectorMapTopologies();

    // 4. State Persistence & Serialization
    this.testGameStatePersistence();

    // 4b. Procedural Daily & Endless Generator
    this.testProceduralGenerator();

    // 5. Zero External Asset & Zero Download Invariant
    this.testZeroExternalDependencies();

    // 6. Procedural Audio Synthesizer Interfaces
    this.testAudioSynthesizer();

    const passedCount = this.results.filter(r => r.passed).length;
    const failedCount = this.results.length - passedCount;

    console.log(
      `%c[DIAGNOSTICS COMPLETE] ${passedCount}/${this.results.length} PASSED. (${failedCount} failed)`,
      failedCount === 0 ? "color:#00ff66;font-weight:bold;" : "color:#ff3344;font-weight:bold;"
    );

    return {
      passed: passedCount,
      failed: failedCount,
      total: this.results.length,
      results: this.results,
      allPassed: failedCount === 0
    };
  }

  testCaesarCipher() {
    this.assert("Caesar Cipher - Basic Shift 3", caesarCipher("ABC", 3) === "DEF");
    this.assert("Caesar Cipher - Alphabet Wrap (Z+1=A)", caesarCipher("XYZ", 1) === "YZA");
    this.assert("Caesar Cipher - Negative Shift Decryption", caesarCipher("DEF", -3) === "ABC");
    this.assert("Caesar Cipher - Preserves Spaces and Symbols", caesarCipher("HELLO, WORLD!", 5) === "MJQQT, BTWQI!");
    
    // Check Sector 1 Canonical Target
    const s1plain = "STATION RELAY SILENCED. REASON: ARCHON";
    const s1shift = 4;
    const s1enc = caesarCipher(s1plain, s1shift);
    this.assert("Caesar Cipher - Sector 1 Decryption Roundtrip", caesarCipher(s1enc, -s1shift) === s1plain);
  }

  testReverseCipher() {
    this.assert("Reverse Cipher - Inversion", reverseCipher("ARCHON") === "NOHCRA");
    this.assert("Reverse Cipher - Symmetry", reverseCipher(reverseCipher("PROTOCOL")) === "PROTOCOL");
    
    // Sector 1 Terminal B
    const s1bPlain = "AUTOMATED EMERGENCY PROTOCOL ENGAGED";
    this.assert("Reverse Cipher - Sector 1 Terminal B Parity", reverseCipher(reverseCipher(s1bPlain)) === s1bPlain);
  }

  testWordleEvaluation() {
    const res = evaluateWordleGuess("ARCHON", "ACTION");
    this.assert("Wordle - Evaluates Length", res.length === 6);
    this.assert("Wordle - Green Exact Match (A)", res[0].char === 'A' && res[0].status === 'GREEN');
    this.assert("Wordle - Yellow Present Letter (C)", res[1].char === 'C' && res[1].status === 'YELLOW');
    this.assert("Wordle - Gray Absent Letter (T)", res[2].char === 'T' && res[2].status === 'GRAY');
    this.assert("Wordle - Green Exact Match (O)", res[4].char === 'O' && res[4].status === 'GREEN');
  }

  testROT13Symmetry() {
    const plain = "QUANTUM LINK ACTIVE";
    const enc = caesarCipher(plain, 13);
    const roundtrip = caesarCipher(enc, 13);
    this.assert("ROT13 - Symmetric Decryption", roundtrip === plain);
  }

  testSectorDataIntegrity() {
    this.assert("Sector Data - 10 Sectors Registered", Object.keys(SECTOR_DATA).length === 10);
    for (let s = 1; s <= 10; s++) {
      const data = SECTOR_DATA[s];
      this.assert(`Sector ${s} - Valid Title & Badge`, Boolean(data && data.title && data.badge));
    }
    this.assert("Sector 10 - Master Passkey Parity", SECTOR_DATA[10].passkey === "4096-ARCHON");
  }

  testSectorMapTopologies() {
    for (let s = 1; s <= 10; s++) {
      const map = generateSectorMap(s);
      this.assert(`Sector ${s} Blueprint - Registered Deck Name`, Boolean(map.deckName && map.title));
      this.assert(`Sector ${s} Blueprint - Valid Start Coordinates`, typeof map.startPos.x === 'number' && typeof map.startPos.y === 'number');
      this.assert(`Sector ${s} Blueprint - Has Room Compartments`, Array.isArray(map.rooms) && map.rooms.length >= 2);

      // Check terminals
      const nodes = map.rooms.map(r => r.node);
      if (s === 10) {
        const hasC = nodes.includes('C');
        const hasT = nodes.includes('T');
        this.assert(`Sector 10 Blueprint - Contains Master Console [C] & Transit [T]`, hasC && hasT);
      } else {
        const hasA = nodes.includes('A');
        const hasB = nodes.includes('B');
        const hasT = nodes.includes('T');
        this.assert(`Sector ${s} Blueprint - Contains Stations [A], [B], and [T]`, hasA && hasB && hasT);
      }
    }
  }

  testGameStatePersistence() {
    const testState = new GameState();
    testState.wipe();
    this.assert("GameState - Initial Unlocked Sector 1", testState.isSectorUnlocked(1) && testState.unlockedSectors.includes(1));
    this.assert("GameState - Initial Cleared Sectors Empty", testState.clearedSectors.length === 0 && !testState.isSectorCleared(1));

    // Solve node A
    testState.solveNode(1, 'A', "TEST_LOG_1A");
    this.assert("GameState - Solved Node 1A Recorded", testState.isNodeSolved(1, 'A'));
    this.assert("GameState - Sector 1 Not Cleared Yet", !testState.isSectorCleared(1));

    // Solve node B to clear Sector 1
    testState.solveNode(1, 'B', "TEST_LOG_1B");
    this.assert("GameState - Solved Node 1B Recorded", testState.isNodeSolved(1, 'B'));
    this.assert("GameState - Sector 1 Automatically Cleared", testState.isSectorCleared(1));
    this.assert("GameState - Sector 2 Automatically Unlocked", testState.isSectorUnlocked(2));

    // Hint & Rank tracking
    testState.recordHintUsed(1, 'A');
    testState.elapsedSeconds = 95;
    this.assert("GameState - Hint Recorded & Rank Computed", testState.hintsUsed.includes('1A') && testState.getOperatorRank() === 'S');
    this.assert("GameState - Elapsed Time Formatting", testState.formatElapsedTime() === '01:35');

    // JSON export roundtrip (SPECIFICATION.md §3.1 snake_case & camelCase)
    const jsonStr = testState.exportSaveJSON();
    this.assert("GameState - JSON Export Valid String", typeof jsonStr === 'string' && jsonStr.length > 20);

    const restoreState = new GameState();
    const importOk = restoreState.importSaveJSON(jsonStr);
    this.assert("GameState - JSON Import Succeeded", importOk);
    this.assert("GameState - Persisted Solved Node 1A Recovered", restoreState.isNodeSolved(1, 'A'));
    this.assert("GameState - Persisted Solved Node 1B Recovered", restoreState.isNodeSolved(1, 'B'));
    this.assert("GameState - Persisted Cleared Sector 1 Recovered", restoreState.isSectorCleared(1));
    this.assert("GameState - Persisted Unlocked Sector 2 Recovered", restoreState.isSectorUnlocked(2));
    this.assert("GameState - Persisted Hints & Timer Recovered", restoreState.hintsUsed.includes('1A') && restoreState.elapsedSeconds === 95);

    // Clean up
    testState.wipe();
  }

  testZeroExternalDependencies() {
    // Helper to test if a raw attribute points to an external remote server
    const isExternal = (raw) => {
      if (!raw) return false;
      raw = raw.trim();
      if (raw.startsWith('//')) return true;
      if (raw.startsWith('http://') || raw.startsWith('https://')) {
        try {
          const targetUrl = new URL(raw, window.location.href);
          // If on a web host (e.g. GitHub Pages), same-origin paths are local project assets
          if (window.location.protocol.startsWith('http')) {
            return targetUrl.origin !== window.location.origin;
          }
          // If running locally (file://), any http/https link is an external network call
          return true;
        } catch (e) {
          return true;
        }
      }
      return false; // Relative paths like "js/maps.js" or "css/workstation.css" are always local project assets
    };

    // Scan all script tags
    const scripts = Array.from(document.querySelectorAll('script'));
    const externalScripts = scripts.filter(s => isExternal(s.getAttribute('src')));
    this.assert("Zero-Download Constraint - Zero External Remote Scripts", externalScripts.length === 0, `Found: ${externalScripts.map(s => s.getAttribute('src')).join(', ')}`);

    // Scan all stylesheet link tags
    const links = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
    const externalLinks = links.filter(l => isExternal(l.getAttribute('href')));
    this.assert("Zero-Download Constraint - Zero External Remote Stylesheets", externalLinks.length === 0, `Found: ${externalLinks.map(l => l.getAttribute('href')).join(', ')}`);

    // Scan for external font links
    const fontLinks = links.filter(l => {
      const href = (l.getAttribute('href') || '').toLowerCase();
      return href.includes('fonts.googleapis.com') || href.includes('fonts.gstatic.com');
    });
    this.assert("Zero-Download Constraint - Native Monospace Font Stack (No Google Fonts CDN)", fontLinks.length === 0);
  }

  testAudioSynthesizer() {
    const audio = window.cyberAudio;
    this.assert("Web Audio Engine - Synthesizer Initialized", Boolean(audio));
    this.assert("Web Audio Engine - Has Key SFX Methods", typeof audio.playStep === 'function' && typeof audio.playRelayClick === 'function' && typeof audio.playSuccess === 'function');
  }

  testProceduralGenerator() {
    if (typeof generateProceduralSector !== 'function') {
      this.assert("Procedural Generator - Loaded", false, "generateProceduralSector missing");
      return;
    }
    const d1 = generateProceduralSector(20261127, 'daily', 0);
    const d2 = generateProceduralSector(20261127, 'daily', 0);
    this.assert("Procedural Generator - Deterministic Same-Seed Parity", d1.puzzleA.type === d2.puzzleA.type && d1.deckName === d2.deckName);
    this.assert("Procedural Generator - Distinct A & B Types", d1.puzzleA.type !== d1.puzzleB.type);
    this.assert("Procedural Generator - Valid Room Geometry", Array.isArray(d1.rooms) && d1.rooms.length === 3);
  }
}

// Global exposure
window.TestSuite = TestSuite;
window.runSystemDiagnostics = async function() {
  const suite = new TestSuite();
  return await suite.runAllTests();
};
