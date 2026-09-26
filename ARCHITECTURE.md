# Cipher Protocol (Web GUI) - Technical Architecture

This document describes the software architecture, state machine, rendering pipeline, Web Audio sound engine, and event handling system for the Web GUI version.

---

## 1. Directory & File Organization

The project is structured to allow both clean modular development and single-file bundling:

```
cipher-protocol-GUI/
├── index.html           # Main game entry point & UI shell
├── css/
│   ├── main.css         # Theme variables, typography, reset
│   ├── workstation.css  # Dual-pane HUD, radar, status bar
│   ├── modals.css       # Puzzle dialogs, holographic card containers
│   └── crt.css          # Scanline shader, bloom, vignette overlays
├── js/
│   ├── audio.js         # Procedural Web Audio synthesizer (zero audio files)
│   ├── engine.js        # Game loop, canvas renderer, sprite drawing
│   ├── state.js         # GameProgress model & localStorage persistence
│   ├── maps.js          # 2D sector layouts, collision maps, coordinates
│   ├── puzzles.js       # 10 interactive puzzle mini-game handlers
│   └── main.js          # App bootstrap & input event orchestrator
└── dist/
    └── index.html       # Standalone all-in-one distribution bundle
```

> [!TIP]
> A simple python bundling script (`python bundle.py`) can in-line all CSS and JS into a single standalone `dist/index.html` file that users can email or host on GitHub Pages with zero build dependencies!

---

## 2. Core Game Loop & State Machine

The game is driven by standard browser `requestAnimationFrame` with a decoupled finite state machine:

```
                  ┌─────────────────┐
                  │   START_MENU    │
                  └────────┬────────┘
                           │ [Play / Resume]
                           ▼
                  ┌─────────────────┐
       ┌─────────►│  EXPLORE_ROAM   │◄─────────┐
       │          └────────┬────────┘          │
       │                   │                   │
[Solve / Back]      [Proximity [E]]       [Select Sector]
       │                   │                   │
       │          ┌────────▼────────┐          │
       ├──────────┤  PUZZLE_MODAL   │          │
       │          └─────────────────┘          │
       │                                       │
       │          ┌─────────────────┐          │
       └──────────┤    LEVEL_HUB    ├──────────┘
                  └─────────────────┘
```

### State Definitions
- `START_MENU`: Mission selection, save status, tutorial launch, progress wipe.
- `EXPLORE_ROAM`: 60 FPS interpolated probe movement, collision checking, proximity alerts.
- `PUZZLE_MODAL`: Active mini-game overlay trapping input until solved or exited.
- `LEVEL_HUB`: Interactive 10-sector overview, cleared sector badges, log viewer.
- `FIELD_GUIDE`: Cryptography handbook and cipher reference.
- `VICTORY_SCREEN`: Master reactor synchronization ending sequence.

---

## 3. Procedural Web Audio Engine (`audio.js`)

To keep the game 100% self-contained without needing external `.mp3` or `.wav` assets, all audio is generated procedurally using the browser's native **Web Audio API**:

```javascript
class CyberAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  // 1. Tactile Key Clatter / Footstep
  playStep() {
    this.beep(80, 0.03, 'triangle', 0.05);
  }

  // 2. Mechanical Relay Switch Toggle
  playRelayClick() {
    this.beep(800, 0.02, 'square', 0.1);
    setTimeout(() => this.beep(400, 0.02, 'square', 0.08), 20);
  }

  // 3. Radio Frequency Dial Tuning (Caesar / Morse)
  playFrequencyDial(shift) {
    const freq = 200 + (shift * 25);
    this.beep(freq, 0.06, 'sine', 0.08);
  }

  // 4. Sector / Terminal Solved Jingle
  playSuccess() {
    const notes = [440, 554, 659, 880];
    notes.forEach((freq, idx) => {
      setTimeout(() => this.beep(freq, 0.12, 'triangle', 0.15), idx * 80);
    });
  }

  // 5. Error / Collision Thud
  playError() {
    this.beep(120, 0.15, 'sawtooth', 0.12);
  }
}
```

---

## 4. Input & Event Orchestrator

The input engine captures three distinct input streams and maps them to unified game actions:
1. **Keyboard**:
   - Navigation: `W, A, S, D` and Arrow keys.
   - Actions: `E` (Interact), `Space` (Toggle/Interact), `L` (Level Hub), `H` (Field Guide), `M` (Start Menu), `Q` / `Escape` (Close/Quit).
2. **Mouse / Pointer**:
   - Click-to-move pathfinding or clicking adjacent tiles.
   - Direct button clicks on interactive modal elements (knobs, sliders, toggles, keys).
3. **Touch (Mobile)**:
   - On-screen touch D-Pad and action buttons.
   - Virtual on-screen cyber keyboard during puzzle modals.
