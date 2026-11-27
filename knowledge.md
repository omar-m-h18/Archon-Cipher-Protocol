# Knowledge Base — Archon Cipher Protocol (Linux Edition)

> Quick-reference engineering & gameplay knowledge base for developers and AI agents. For full sector lore and puzzle walkthroughs, see [KNOWLEDGE_BASE.md](file:///home/omar/programming/Archon-Cipher-Protocol-linux/KNOWLEDGE_BASE.md).

---

## 1. Module Responsibilities

| File | Responsibility | Key Exports / Globals |
| :--- | :--- | :--- |
| [index.html](file:///home/omar/programming/Archon-Cipher-Protocol-linux/index.html) | UI shell, header telemetry, coachbar, Field Guide & Diagnostics modals | DOM IDs (`#station-map-canvas`, `#tutorial-coachbar`, `#btn-crt`) |
| [js/maps.js](file:///home/omar/programming/Archon-Cipher-Protocol-linux/js/maps.js) | 10-sector deck layouts, room coordinates, cipher helpers | `SECTOR_DATA`, `generateSectorMap`, `caesarCipher`, `reverseCipher`, `evaluateWordleGuess` |
| [js/procedural.js](file:///home/omar/programming/Archon-Cipher-Protocol-linux/js/procedural.js) | Seeded PRNG (`mulberry32`), Daily & Endless sector generators | `generateProceduralSector`, `renderProceduralPuzzle`, `getDailySeed` |
| [js/engine.js](file:///home/omar/programming/Archon-Cipher-Protocol-linux/js/engine.js) | 60 FPS canvas viewport (`800x420`), probe lerp, touch/click flight, waypoint beacon | `TacticalEngine`, `window.tacticalEngine` |
| [js/state.js](file:///home/omar/programming/Archon-Cipher-Protocol-linux/js/state.js) | Persistence (`localStorage`), JSON import/export, hint & rank telemetry | `GameState`, `window.gameState` |
| [js/puzzles.js](file:///home/omar/programming/Archon-Cipher-Protocol-linux/js/puzzles.js) | 20 terminal mini-games (Sectors 01–10), hint drawer, Sector 10 debrief | `PuzzleManager`, `window.puzzleManager` |
| [js/audio.js](file:///home/omar/programming/Archon-Cipher-Protocol-linux/js/audio.js) | Procedural Web Audio API synthesizer (zero media files) | `CyberAudioEngine`, `window.cyberAudio` |
| [js/tests.js](file:///home/omar/programming/Archon-Cipher-Protocol-linux/js/tests.js) | In-browser automated verification suite | `TestSuite`, `window.runSystemDiagnostics` |
| [js/main.js](file:///home/omar/programming/Archon-Cipher-Protocol-linux/js/main.js) | Bootstrap, docking state machine, live 3-step tutorial, CRT/sound/timer wiring | `bootstrapGame`, `window.advanceTutorialOnDock`, `window.advanceTutorialOnSolve` |
| [bundle.py](file:///home/omar/programming/Archon-Cipher-Protocol-linux/bundle.py) | Zero-dependency Python packager that inlines CSS & JS into `dist/index.html` | CLI: `python3 bundle.py` |

---

## 2. Critical Invariants & Gotchas

1. **Zero External Network Requests:** No CDNs, no Google Fonts, no external images/audio. Everything runs offline via `file://`.
2. **Canvas Aspect Ratio Lock:** `TacticalEngine` uses a virtual `800 x 420` space and scales strictly from `parent.clientWidth`. Never bind canvas height to `parent.clientHeight` or CSS flex/grid will collapse.
3. **CRT Overlay Wiring:** [css/crt.css](file:///home/omar/programming/Archon-Cipher-Protocol-linux/css/crt.css) uses `.crt-overlay` and `.crt-disabled` on `document.body`. Both `index.html` and `bundle.py` must include `css/crt.css`.
4. **Live Tutorial Progress:** The 3-step `#tutorial-coachbar` does not use mock state—solving Sector 01 `[A]` during Step 2 writes directly to `GameState` and `localStorage`.
5. **Single-File Bundle Sync:** Always run `python3 bundle.py` after editing HTML, CSS, or JS so [dist/index.html](file:///home/omar/programming/Archon-Cipher-Protocol-linux/dist/index.html) stays in sync.
