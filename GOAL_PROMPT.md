# GOAL PROMPT: Cipher Protocol — Spatial Station Exploration Edition
**Role:** Senior Staff Systems & Game Engine Architect (2026)  
**Project:** Cipher Protocol (Web GUI)  
**Execution Mode:** PLAN & ARCHITECTURE SPECIFICATION  
**Target:** Spatial Drone Station Exploration + High-Tech Tactical Decryption HUD

---

## 1. Executive Vision & Problem Statement

In the terminal edition of *Cipher Protocol*, the player navigated an ASCII probe (`@`) across 46x11 ASCII roguelike decks, searching for terminals `[A]` and `[B]` and an exit portal `[T]`. In our previous iteration, we built a rock-solid, zero-navigation dashboard with 10 interactive cryptographic mini-games.

Now, we will synthesize these two pillars into the **definitive 2026 Cyberpunk Mainframe Experience**:
> **The player actively pilots an autonomous reconnaissance drone (`@`) across 10 distinctive orbital station decks—gliding through pressurized corridors, using directional scanner sweeps to discover isolated terminal bays, docking at high-security consoles to crack tactile ciphers, and activating transit airlocks to teleport across the station.**

This combines the spatial tension and exploration of a sci-fi dungeon crawler with the tactile elegance of modern web GUI puzzles.

---

## 2. Immutable Engineering Constraints

1. **Strict Zero External Downloads (Zero Disk Pollution)**:
   - Absolutely **NO** `npm`, `node_modules`, `pip`, CDN scripts, Google Fonts, or remote stylesheets.
   - All graphics are rendered via native HTML5 Canvas 2D and SVG/CSS3.
   - All sounds are synthesized procedurally via native browser **Web Audio API** (`AudioContext`). Zero `.mp3`/`.wav` files on disk.
2. **Localhost & Filesystem Parity (`file://` Protocol)**:
   - Must run flawlessly out-of-the-box by double-clicking `index.html` in Chrome, Firefox, Edge, or Safari without requiring a local web server or build pipeline.
3. **Resilient Canvas Sizing (Anti-Collapse Invariant)**:
   - Viewport canvas must have a deterministic virtual resolution (`800x420` or fixed 16:9 / 16:10 aspect ratio container with `min-height: 280px`). It must never shrink towards 0 on reflows.
4. **Input Transparency & Zero Pointer Interception**:
   - No invisible overlays, CRT filter divs with pointer capture, or unclosed modal backdrops that intercept user clicks.
5. **Full Backward Compatibility & Cryptographic Parity**:
   - Preserves all 10 sector puzzles, canonical plaintexts, cipher shifts, and the Sector 10 master override (`4096-ARCHON`).

---

## 3. Core System Architecture

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ TOP COMMAND BAR: Sector Clearance (0/10) | Sound Toggle | Export | Import | Tests | Reset │
├────────────────────────────────────────────────────────┬───────────────────────────────┤
│                  LEFT EXPLORATION PANE                 │      RIGHT TACTICAL PANE      │
│            (Tactical 2D Deck Canvas Engine)            │   (Diagnostics & Terminal Deck)   │
│                                                        │                               │
│  ┌──────────────────────────────────────────────────┐  │ ┌─ SECTOR STATUS ───────────┐ │
│  │ [Bulkhead Walls #]        [Terminal Bay A]       │  │ │ SEC 01: COMM RELAY  ★☆☆☆☆ │ │
│  │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ ┌───────────────┐     │  │ │ Status: IN PROGRESS        │ │
│  │ ░░░░░░░░░░░░░░░░░░░░░░░░░ │ [ A ] ONLINE  │     │  │ └────────────────────────────┘ │
│  │ ░░░░░░░   @ ────────────► │ SDR TUNER     │     │  │ ┌─ PROXIMITY RADAR ─────────┐ │
│  │ ░░░░░░░ (Drone Probe)    └───────────────┘     │  │ │ TARGET: TERMINAL [A]       │ │
│  │ ░░░░░░░   [Scanner Cone]                        │  │ │ DISTANCE: 3 TILES          │ │
│  │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ ┌───────────────┐     │  │ │ [ DOCK / CONNECT (E) ]     │ │
│  │ [Energy Conduits ~~~]     │ [ B ] LOCKED  │     │  │ └────────────────────────────┘ │
│  │ ░░░░░░░░░░░░░░░░░░░░░░░░░ │ AUDIO ECHO    │     │  │ ┌─ ACTIVE TERMINAL DECK ────┐ │
│  │ ░░░░░░░░░░░░░░░░░░░░░░░░░ └───────────────┘     │  │ │ (Slides open when docked  │ │
│  │                           ┌───────────────┐     │  │ │  with interactive sliders, │ │
│  │                           │ [ T ] AIRLOCK │     │  │ │  inputs, toggles, keys)    │ │
│  │                           └───────────────┘     │  │ └────────────────────────────┘ │
│  └──────────────────────────────────────────────────┘  │ ┌─ RECOVERED LOGS ARCHIVE ──┐ │
│   CONTROLS: WASD / Arrows = Move | E / Space = Dock    │ │ ✔ SEC 01 [A]: Decrypted... │ │
│   Mouse Click = Fly to Destination / Dock Node         │ └────────────────────────────┘ │
└────────────────────────────────────────────────────────┴───────────────────────────────┘
```

---

## 4. Modular Breakdown & Specifications

### 📦 MODULE 1: Tactical 2D Deck Canvas Engine (`js/engine.js`)
- **Rendering Pipeline**:
  - Virtual Coordinate System: 800 × 420 px virtual canvas scaled automatically to fit container while locking aspect ratio.
  - Hull plates with deep carbon cyber grid patterns (`#050a12`, `#0b1624`).
  - Chamfered wall bulkheads with glowing cyan edge striping.
  - Animated fiber-optic data conduits with moving dash pulses (`setLineDash`).
  - Terminal Bays `[A]` and `[B]`: Compartment rooms with ambient ground glow, forcefield hatch striping, and rotating sensor rings.
  - Transit Portal `[T]`: Multi-ring vortex with pulsing purple/cyan particle emissions.
- **Probe Recon Avatar (`@`)**:
  - Vector sci-fi reconnaissance probe with rotating directional thruster nozzles.
  - Smooth 60 FPS lerp movement towards targets.
  - Trailing thruster plasma spark particles.
  - Dynamic forward scanner light cone illuminating terminal targets ahead.

### 📦 MODULE 2: Spatial Navigation & Docking Controller (`js/engine.js`, `js/main.js`)
- **Tri-Modal Navigation**:
  1. **Keyboard**: `W, A, S, D` and Arrow keys step/thrust the drone probe in cardinal directions. `E` or `Space` interacts/docks with the nearest terminal within 120 virtual units (or 2 grid tiles).
  2. **Mouse / Pointer**: Clicking on any walkable deck space dispatches the probe gliding smoothly to that coordinate. Clicking directly on a room bay or terminal moves the probe to the console and automatically initiates docking.
  3. **Touch / Mobile**: Virtual on-screen cyber D-Pad with central `[DOCK]` button for tablets and phones.
- **Proximity Radar HUD**:
  - Continuous radial distance calculation to nodes `[A]`, `[B]`, and `[T]`.
  - When in docking range (≤ 120 units):
    - Radar glows neon-amber or neon-green.
    - Status reads: `READY TO DOCK (PRESS E OR CLICK)`.
    - Clicking the HUD `[CONNECT]` button or pressing `E`/`Space` engages the terminal.

### 📦 MODULE 3: Terminal Docking Bridge & Puzzle Integration (`js/puzzles.js`, `js/main.js`)
- **Docking Transition**:
  - When the probe docks at Terminal `[A]`, the Active Terminal Deck pane highlights Terminal A and mounts its verified tactile puzzle widget (Caesar slider, Hangman keyboard, Wordle grid, ROT13 wheel, etc.).
  - When docked at Terminal `[B]`, mounts Terminal B widget.
  - When undocked (`Esc` key or clicking `[DISENGAGE]`), the probe disengages with a mechanical click, and the camera focuses back on roaming exploration.
- **Immediate In-Card Interaction**:
  - Zero modal traps. Puzzles render inside the right-hand Tactical Deck without obscuring the canvas map. Players can see their probe docked while solving the cipher!

### 📦 MODULE 4: Procedural Audio & Particle Synthesizer (`js/audio.js`)
- **Sound Events**:
  - Drone propulsion hum / micro-steps on movement (`playStep`).
  - Mechanical relay switch clatters on toggles (`playRelayClick`).
  - Caesar dial / frequency sweeps on slider interaction (`playFrequencyDial`).
  - Terminal docking chirp on connection (`playConnect`).
  - Morse telegraph 750 Hz audio pulses (`playMorseBeep`).
  - Success chimes and mission victory fanfares (`playSuccess`, `playVictoryFanfare`).
  - Error thuds on invalid input (`playError`).

### 📦 MODULE 5: 10-Sector World Blueprint Topologies (`js/maps.js`)
- **Canonical Topologies**:
  - All 10 sectors registered with unique deck names, start positions, terminal bay rooms, and fiber conduits:
    - Sector 01: Antenna Array & RF Telemetry (Caesar + Reverse Echo)
    - Sector 02: Firewall Gateway & Power Bus (Hangman + Binary Relays)
    - Sector 03: Quantum Cold Storage Archive (Glyph Match + Anagram)
    - Sector 04: Neural Mainframe Matrix (Cyber Wordle + Redacted Telemetry)
    - Sector 05: High-Frequency Waveguide Bus (ROT13 + Power Wattage Slider)
    - Sector 06: Sub-Atomic Entanglement Grid (Polybius Matrix + Logic Gate Inverters)
    - Sector 07: Deep Tape Recording Vault (Transposed Blocks + Caesar Frequency)
    - Sector 08: Orbital Telemetry Array (Morse Pulse + Exponential Sequencer)
    - Sector 09: Plasma Barrier Perimeter (Master Hangman + Cascade Relays)
    - Sector 10: ARCHON Fusion Core Chamber (Central Reactor Console + `4096-ARCHON`)

### 📦 MODULE 6: Verification & Automated Regression Suite (`js/tests.js`)
- **Self-Testing Suite**:
  - Zero-download validation (0 remote scripts, 0 remote stylesheets, 0 remote fonts).
  - Probe navigation bounds & canvas scaling invariants.
  - Proximity detection thresholds.
  - State persistence and dual-key `localStorage` roundtrips.
  - Cryptographic cipher correctness across all 10 sectors.

### 📦 MODULE 7: Universal Tactical Hint Subsystem & Anti-Cheat Remediation (`js/puzzles.js`, `css/workstation.css`)
- **Anti-Free-Pass Invariant**:
  - Strictly no auto-solve buttons or one-click bypasses in any terminal mini-game.
  - Remediate Sector 05 Terminal A: Remove the `#s5a-rot` ("EXECUTE ROT13") auto-solver that filled in the answer. Require manual decryption and input validation.
- **Universal Non-Spoiler Tactical Hints**:
  - Every terminal across all 10 sectors (S01A to S10C) must provide a collapsible `💡 TACTICAL INTEL HINT` drawer.
  - Hints must provide conceptual guidance (cipher methodology, alphabet displacement, linguistic structure, lore clues) without ever disclosing the raw answer string.

### 📦 MODULE 8: Tactical Onboarding & Interactive Mission Briefing Tutorial (`index.html`, `js/main.js`, `css/workstation.css`)
- **First-Run Auto-Launch**:
  - Automatically activates on game bootstrap for uninitiated operators (`cipher_protocol_tutorial_seen` check).
  - Can be skipped immediately at any step via `[SKIP TUTORIAL]` or the `Escape` key.
- **4-Step High-Impact Guided Briefing**:
  - Step 1: Directive & Station Lore (AI Archon lockdown).
  - Step 2: Spatial Navigation (WASD/Arrows/Click-to-fly).
  - Step 3: Proximity Radar & Terminal Docking (Range thresholds, `E`/`Space`).
  - Step 4: Tactical Decryption & Sector Warp (Ciphers, hints, Transit Pod).
- **On-Demand Replay**:
  - Dedicated `#btn-tutorial` button in the header bar allows players to re-launch the briefing at any time.

---

## 5. Definition of Done & Success Criteria

1. **Smooth 60 FPS Exploration**: The probe `@` flies smoothly across the deck with keyboard, mouse, or touch, leaving thruster particle trails and illuminating bulkheads with its scanner beam.
2. **Tactile Docking**: Moving within range of `[A]` or `[B]` triggers the Proximity Radar; pressing `E` or clicking docks the drone and opens the terminal mini-game seamlessly in the side deck.
3. **Dual Terminal Clearance**: Solving both terminals in a sector illuminates the Transit Pod `[T]`, allowing the probe to fly into the airlock and warp to the next sector.
4. **Universal Hints & Fair Progression**: All 20 terminals feature interactive non-spoiler tactical hints. Zero auto-solve buttons exist; S5A requires genuine decryption.
5. **Interactive Mission Tutorial**: High-impact 4-step onboarding launches on first boot, supports 1-click skipping, and can be reviewed anytime via the header `[TUTORIAL]` button.
6. **Zero Download & Offline Localhost Parity**: Operates 100% offline via `file://index.html` with zero external network requests.
7. **All Tests Pass**: Built-in verification test suite passes with 100% operational status.


