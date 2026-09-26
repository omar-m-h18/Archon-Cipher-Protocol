# Cipher Protocol (Web GUI) - Functional Specification

This document details the functional mechanics, puzzle implementations, world map representations, and persistence requirements for the Web GUI version.

---

## 1. Core Systems & Game Loop

### 1.1 Viewport & 2D Tilemap Canvas
- **Resolution**: Crisp retro virtual resolution (e.g. 46 columns x 11 rows tile grid, rendered on a high-DPI responsive `<canvas>` element).
- **Smooth Interpolated Movement**: Unlike the terminal's instantaneous character stepping, the player avatar (`@` probe) smoothly lerps between tiles at 60 FPS while keeping discrete tile-based collision physics.
- **Dynamic Lighting & Proximity Glow**: Nearby interactive nodes (`[A]`, `[B]`, `[C]`, `[T]`) emit soft pulsating radial gradients onto adjacent floor tiles.
- **Particle System**: Walk dust sparks, terminal interaction wave ripples, and success confetti bursts on solve.

### 1.2 Dual-Pane Cyber Workstation UI
The main screen consists of two synchronized panes mimicking the original terminal layout:
1. **Left Pane: Tactical Viewport**:
   - 2D canvas displaying walls (`█`), walkable floor (`·`), terminals (`A`, `B`, `C`), transit pod (`T`), and the player avatar (`@`).
2. **Right Pane: Live Diagnostics HUD**:
   - **Sector Header**: Sector title, Roman or star badge rating, and lore overview.
   - **Node Ledger**: Visual status badges for terminals (`[A: ✔/🔒]`, `[B: ✔/🔒]`, `[T: POD]`).
   - **Live Proximity Radar**: Flashing visual alert when player enters a 2-tile radius of a terminal with interactive `[CONNECT]` button.
   - **Mission Completion Gauge**: Animated glowing progress bar showing total sectors cleared (0% to 100%).
   - **Coordinate Monitor**: Real-time `[X, Y]` coordinate readout.

---

## 2. Interactive Puzzle Mini-Games (GUI Redesign)

Each puzzle is upgraded from simple text inputs into rich, tactile, mouse- and keyboard-driven modal components:

### Sector 01: Comm Relay
- **Terminal [A] - Caesar Frequency Tuner**:
  - Interactive rotary knob or horizontal slider allowing players to spin through shift values `0..25`.
  - Real-time live decoded text updates with instant green lock-in glow when the correct shift is found.
- **Terminal [B] - Audio Echo Reversal**:
  - Audio waveform canvas visualization that plays backward retro audio chirps.
  - Interactive input field with instant mirror preview and one-click `[REVERSE]` helper button.

### Sector 02: Security Firewall
- **Terminal [A] - Cryptanalysis Directive (Hangman)**:
  - Visual keyboard layout (QWERTY) where used letters become disabled.
  - Glowing shield integrity bar with 7 segmented energy cells depleting on missed guesses.
- **Terminal [B] - Binary Power Relays**:
  - Tactile rocker toggle switches `[0 / 1]` with physical audio click sound on toggle.
  - Live circuit current line that illuminates once all 5 switches match target bit sequence.

### Sector 03: Data Vault
- **Terminal [A] - Glyph Substitution**:
  - Drag-and-drop or click-to-slot cipher symbols (`★`, `▲`, `●`, `■`, `◆`) into word sockets.
- **Terminal [B] - Memory Anagram**:
  - Draggable scramble letter tiles (`C-R-O-A-N-H`) that can be snapped into order to spell `ARCHON`.

### Sector 04: AI Nucleus
- **Terminal [A] - Cyber Wordle Matrix**:
  - 6-row animated tile grid with flip animations.
  - High-contrast color-coded tiles: Emerald Green (Correct), Neon Gold (Present), Dark Slate (Absent).
  - Built-in on-screen cyber keypad reflecting letter statuses.
- **Terminal [B] - Redaction Vowel Restoration**:
  - Text fill-in blanks highlighting missing vowel spaces with auto-tabbing between empty slots.

### Sector 05: Network Conduit
- **Terminal [A] - ROT13 Packet Decoder**:
  - Dual concentric alphabet wheel animation rotating 13 steps.
- **Terminal [B] - Power Balance Regulator**:
  - Vertical slider gauge with target wattage marker (75 MW -> 100 MW).

### Sector 06: Quantum Lattice
- **Terminal [A] - Polybius Matrix**:
  - Interactive 3x3 coordinate grid highlighting selected row/column intersections.
- **Terminal [B] - Bit Inverter**:
  - Logic gate diagram where clicking gates inverts bit streams.

### Sector 07: Memory Archives
- **Terminal [A] - Transposed Phrase Blocks**:
  - Reorderable word pills that can be dragged into correct grammatical syntax.
- **Terminal [B] - Advanced Caesar Cipher**:
  - Frequency analysis bar chart comparing letter counts to standard English frequency.

### Sector 08: Sub-Orbital Radar
- **Terminal [A] - Morse Code Beacon**:
  - Flashing optical light beacon alongside audio telegraph beeps (`··· ─── ···`).
- **Terminal [B] - Geometric Pattern Sequencer**:
  - Exponential curve graphic visualizing `2, 4, 8, 16 -> [32]`.

### Sector 09: Containment Shield
- **Terminal [A] - High-Security Master Hangman**:
  - 15-letter station directive deduction matrix with animated alarm klaxon.
- **Terminal [B] - Alternating Relay Cascade**:
  - Multi-state relay switches with visual circuit surge animations.

### Sector 10: Central Reactor (Final Boss)
- **Sector Barrier**: Prevents entry/interaction until Sectors 01 through 09 are verified cleared.
- **Terminal [C] - Master Reactor Core**:
  - Sci-fi reactor schematics with cooling core visual.
  - Archived code ledger displaying all retrieved secrets from previous sectors.
  - High-security keypad entry for `4096-ARCHON`.
  - Full-screen mission victory sequence with particle fireworks, synthesized victory theme, and mission stats breakdown.

---

## 3. Persistence & Save Management

### 3.1 `localStorage` Auto-Save
- State is automatically saved on every step, solve, and sector change under `cipher_protocol_save`.
- Data schema mirrors Python's `save_data.json`:
  ```json
  {
    "unlocked_sectors": [1, 2],
    "cleared_sectors": [1],
    "sector_solved_nodes": { "1": ["A", "B"] },
    "recovered_logs": ["SECTOR 01 [A]: ...", "SECTOR 01 [B]: ..."],
    "current_sector": 2,
    "game_won": false
  }
  ```

### 3.2 Backup, Export & Reset
- **Export Save**: Downloads `cipher_protocol_save.json` to player's device with 1 click.
- **Import Save**: Allows uploading a saved `.json` file to restore progress on any device.
- **Factory Reset**: Modal confirmation wiping `localStorage` and restarting from Sector 01.
