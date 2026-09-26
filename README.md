# Cipher Protocol: Web GUI Edition 🌐

An immersive, cyberpunk retro-futuristic web adaptation of the 10-sector cryptography adventure **Cipher Protocol**.

This edition takes the core concept of the terminal adventure and elevates it into a rich, responsive, hardware-accelerated **HTML5 / CSS3 / Modern Vanilla JavaScript (ES6+)** graphical workstation with tactile mini-games, procedural audio, and complete creative freedom—with **zero external downloads** and **no Node.js/npm dependencies**.

---

## 🎯 Key Features & Modules

- **Tactical 2D Deck Canvas Engine**: Hardware-accelerated 60 FPS viewport rendering glowing floor conduits, holographic terminal stations with rotating sensor rings, multi-ring vortex transit portals, and a high-tech scout drone probe with directional scanner light sweeps and thruster plasma sparks.
- **10 Tactile Cryptographic Mini-Games**:
  - *Sector 01*: Caesar rotary frequency tuner + Real-time animated audio echo waveform analyzer.
  - *Sector 02*: Firewall directive hangman with 7-cell energy shield + PCB binary relay toggles.
  - *Sector 03*: Ancient orbital glyph substitution matrix + Tactile anagram letter tile unscrambler (`ARCHON`).
  - *Sector 04*: Cyber Wordle protocol matrix (6x6) with tile flip animations + Redacted vowel restoration.
  - *Sector 05*: Concentric ROT13 dual-dial cipher wheel + Power bus throttle wattage gauge.
  - *Sector 06*: Polybius 3x3 coordinate matrix + Logic gate bit inverter switches.
  - *Sector 07*: Transposed phrase block reordering + Caesar frequency spectrum distribution chart.
  - *Sector 08*: Flashing optical Morse beacon + Exponential sequence growth curve.
  - *Sector 09*: High-security station directive hangman + Cascading alternating relays.
  - *Sector 10*: Master Reactor Core console, recovered station intel ledger, security keypad (`4096-ARCHON`), and celebratory victory fireworks.
- **Procedural Cyber Audio Engine**: Zero external audio files (`.mp3`/`.wav`). All sounds (footsteps, relay switches, frequency sweeps, Morse telegraph beeps, fanfares) are synthesized procedurally via the native browser **Web Audio API** (`AudioContext`).
- **Retro-Futuristic CRT Mainframe**: Toggleable scanlines, phosphor bloom glow, and radial vignette curvature with instant accessibility toggles.
- **Integrated Diagnostic Test Suite**: Built-in automated verification suite that runs in-browser, testing cryptographic math, sector layouts, and verifying zero external dependencies.
- **Save Management**: Automatic real-time persistence to browser `localStorage`, 1-click JSON save export/import, and factory reset.
- **Universal Ergonomics**: Full keyboard navigation (`WASD`/Arrows, `E`/Space, `L`, `H`, `M`, `Esc`), mouse click-to-move pathfinding, and on-screen virtual touch controls for tablets and mobile devices.

---

## 📂 Project Architecture

```
cipher-protocol-GUI/
├── index.html           # Main game entry point & UI shell
├── GOAL_PROMPT.md       # Senior Staff Modular Goal Prompt & Specification
├── README.md            # Project documentation & quickstart
├── SPECIFICATION.md     # Cryptographic algorithms & puzzle rules
├── ARCHITECTURE.md      # Technical architecture & rendering pipeline
├── ROADMAP.md           # Implementation roadmap & milestones
├── bundle.py            # Standalone single-file dist packager
├── css/
│   ├── main.css         # Theme tokens, CSS variables, typography
│   ├── workstation.css  # Dual-pane HUD layout, radar, status bar & touch controls
│   ├── modals.css       # Holographic puzzle cards, sliders, keys & dials
│   └── crt.css          # CRT scanlines, bloom glow & radial vignette
└── js/
    ├── maps.js          # Sector layouts, collision maps & cipher math
    ├── audio.js         # Procedural Web Audio synthesizer (zero audio files)
    ├── state.js         # GameState model & localStorage persistence
    ├── engine.js        # 60 FPS Canvas deck engine, probe lerp & particle FX
    ├── puzzles.js       # 10-sector tactile puzzle mini-game handlers
    ├── tests.js         # Automated in-browser verification test suite
    └── main.js          # Main bootstrap, event orchestrator & HUD synchronizer
```

---

## 🚀 How to Play Locally

1. **Direct Browser Play (Recommended)**:
   - Double-click [`index.html`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/index.html) or open it with any browser (Google Chrome, Microsoft Edge, Mozilla Firefox, Apple Safari, Brave).
   - Works immediately via standard `file://` protocol.
2. **Run Diagnostics & Verification Tests**:
   - In the game header, click **`TESTS`** or open the **`MENU [M]`** and select **`SYSTEM DIAGNOSTICS & TESTS`**.
   - Click **`RUN DIAGNOSTICS NOW`** to verify all cryptographic algorithms, map topologies, and zero-download constraints.
3. **Packaging a Standalone Bundle (Optional)**:
   - If you want to create a single-file portable bundle to share with friends, run `python bundle.py` to generate `dist/index.html`.
