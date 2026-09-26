# AGENTS.MD — CIPHER PROTOCOL OPERATIONAL DIRECTIVES

> **Repository:** Cipher Protocol — Orbital Decryption Suite (Tactical Bridge Edition)  
> **Audience:** AI Coding Agents, Autonomous Pair Programmers & Automated Reviewers  
> **Runtime Environment:** 100% Offline Local Browser (`file://` or local static server)  
> **Last Verified:** 2026-09-26  

---

## 1. Project Mission & Paradigm

Cipher Protocol is an expanded, visual cyber-tactical workstation adapted from a terminal cryptographic game into a modern HTML5/CSS3/Vanilla JS application.

The core gameplay loop combines **Spatial Station Exploration** with **Tactical Decryption**:
1. Operators pilot a cybernetic probe (`@`) across architectural orbital deck blueprints in the **Tactical Viewport** (Canvas, 60 FPS).
2. The **Proximity Radar** detects nearby terminal security nodes in real-time.
3. Upon docking (`E`, `Space`, or click), the **Decryption Cockpit** dynamically reveals the selected cryptographic terminal mini-game.
4. Solving both terminals in a sector unlocks the transit pod, advances the mission, and deciphers classified station logs across 10 orbital sectors.

---

## 2. Absolute Engineering Constraints (Non-Negotiable)

Any agent modifying this codebase must adhere to the following invariants:

1. **ZERO EXTERNAL NETWORK CALLS / NO CDNS:**
   - Never reference remote CDNs (`https://cdnjs...`, `https://cdn.jsdelivr...`, etc.).
   - Never load Google Fonts or remote typography. Use the native monospace font stack:
     ```css
     font-family: 'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, 'Courier New', monospace;
     ```
   - Never load external audio or image files over HTTP/HTTPS.

2. **ZERO PACKAGE DOWNLOADS ON DISK:**
   - Do NOT run `npm install`, `yarn`, `pnpm`, or `npx`.
   - Do NOT run `pip install` or download external Python packages.
   - Do NOT create `node_modules/`, `package.json`, or virtual environments.
   - The project is 100% dependency-free vanilla web technologies.

3. **STANDALONE SINGLE-FILE PORTABILITY (`dist/index.html`):**
   - Whenever changes are made to HTML, CSS, or JS files, you MUST run [`bundle.py`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/bundle.py) to update the self-contained distribution [`dist/index.html`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/dist/index.html).
   - [`dist/index.html`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/dist/index.html) must remain fully playable via direct double-click or `file://` protocol.

4. **ANTI-COLLAPSE CANVAS RESOLUTION INVARIANT:**
   - The HTML5 canvas in [`js/engine.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/engine.js) operates on a locked virtual resolution of **`800 x 420`**.
   - Dynamic canvas resizing MUST be derived from `parent.clientWidth` and the fixed `800 / 420` aspect ratio. Never bind canvas height directly to `parent.clientHeight` to prevent CSS flex/grid dimension collapse.

5. **PROCEDURAL SYNTHESIZED SOUND ONLY:**
   - Never introduce `.mp3`, `.wav`, or `.ogg` media files.
   - All sound effects (relay clicks, proximity chirps, success chords, error buzzes, transit hums) MUST be generated procedurally via the Web Audio API in [`js/audio.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/audio.js).

---

## 3. Architecture & File Topology

```
cipher-protocol-GUI/
├── index.html                   # Modular development entry point
├── bundle.py                    # Zero-dependency Python bundler (UTF-8 safe)
├── AGENTS.md                    # Agentic developer manual & operational constraints
├── KNOWLEDGE_BASE.md            # Comprehensive game manual, sector guides & lore
├── TECHNICAL_REPORT.md          # Senior Staff architecture & verification audit
├── CONCEPT_DIRECT_WORKSTATION.md# Blueprint of previous workstation layout
├── GOAL_PROMPT.md               # 2026 Senior Staff specification prompt
├── README.md                    # User-facing project overview
├── SPECIFICATION.md             # Functional and technical requirements
├── css/
│   ├── workstation.css          # Cyberpunk design system & dual-pane bridge layout
│   ├── crt.css                  # Optional CRT scanline & flicker styling
│   ├── modals.css               # Dialog & modal overlay styles
│   └── main.css                 # Base theme styles
├── js/
│   ├── maps.js                  # Deck blueprints, room geometries, SECTOR_DATA, core ciphers
│   ├── engine.js                # 60 FPS TacticalEngine, sub-pixel physics, canvas projection
│   ├── state.js                 # GameState manager, dual-storage migration, JSON export/import
│   ├── puzzles.js               # PuzzleManager, 20 terminal mini-games, anti-softlock guards
│   ├── audio.js                 # Procedural Web Audio API sound synthesizer
│   ├── tests.js                 # 16 in-app automated diagnostic test suites
│   └── main.js                  # App bootstrap, event wiring, docking lifecycle, keyboard routing
└── dist/
    └── index.html               # 126 KB single-file self-contained distribution
```

---

## 4. Key Subsystems & Coding Protocols

### 4.1 Docking State Machine & Cockpit Gating
- **State Tracker:** `activeDockedNode` in [`js/main.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/main.js) tracks the active terminal link (`null`, `'A'`, `'B'`, or `'C'`).
- **Roaming Standby Mode (`activeDockedNode === null`):**
  - Renders `.standby-roam-card` with flight instructions and status chips.
  - No terminal puzzle cards clutter the cockpit pane.
- **Docked Mode (`activeDockedNode === 'A' | 'B' | 'C'`):**
  - Mounts **only** the docked terminal card.
  - Automatically focuses the primary cipher input for immediate keyboard entry.
  - Displays the `[⏏ UNDOCK / ROAM]` button to release the terminal link.
- **Sector Changes:** Any sector tab switch or transit pod jump must reset `activeDockedNode = null`.

### 4.2 Anti-Softlock & Ergonomic Invariants
- **Hangman Puzzles (S02A & S09A):** Must provide dedicated reset buttons (`#s2a-reset`, `#s9a-reset`) so operators can reset attempts without wiping sector state.
- **Wordle Puzzle (S04A):** Invalid word lengths must trigger a visual feedback warning (`#ff3344` border flash) rather than silently failing.
- **Keyboard Handling:** Every text and password input must bind to the `Enter` key.
- **Global Keys:**
  - `W` / `A` / `S` / `D` or Arrow keys: Steer probe.
  - `E` or `Space`: Dock when within $\le 75\text{px}$ proximity.
  - `Escape`: Close active modals.

### 4.3 State Persistence Contract
- **Primary LocalStorage Key:** `cipher_protocol_save_v2`
- **Legacy Fallback Key:** `cipher_protocol_save`
- **Portability:** Must support atomic JSON string export (`exportSaveJSON`), import (`importSaveJSON`), disk file download (`exportSaveFile`), and disk file upload (`importSaveFile`).

---

## 5. Verification & Test Runbook

Before concluding any work, every agent must execute the following verification steps:

### Step 1: Run Offline Codebase Verification
Execute the Python test runner to verify asset references, cryptographic functions, GameState APIs, and DOM element bindings:
```powershell
python C:\Users\LENOVO\.gemini\antigravity-cli\brain\d2d05580-3b83-47be-b5aa-e8109c42531e\scratch\test_runner.py
```
*Expected Result:* `=== ALL OFFLINE INTEGRITY CHECKS PASSED WITH 100% SUCCESS ===`

### Step 2: Compile Standalone Distribution
Re-generate [`dist/index.html`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/dist/index.html) using the bundler:
```powershell
python bundle.py
```
*Expected Result:* `[OK] Successfully bundled standalone game into ... dist\index.html` (Bundle size ~120–130 KB).

### Step 3: Run In-App Diagnostics
In the browser, click the **DIAGNOSTICS** button in the header bar and click **RUN DIAGNOSTICS**:
*Expected Result:* `✔ ALL VERIFICATION ASSERTIONS PASSED (100% OPERATIONAL) (16/16)`.

---

## 6. Communication & Documentation Standards

- **Concise Responses:** Keep explanations direct, technical, and actionable.
- **Clickable File Links:** Always provide clickable links for file paths and code symbols using GitHub-style markdown with `file:///` URLs and forward slashes:
  - Example: [`js/engine.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/engine.js) or [`GameState`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/state.js).
- **Synchronized Docs:** If game mechanics, sector data, or architectures are altered, update [`KNOWLEDGE_BASE.md`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/KNOWLEDGE_BASE.md) and [`TECHNICAL_REPORT.md`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/TECHNICAL_REPORT.md) accordingly.
