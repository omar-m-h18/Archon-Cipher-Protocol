# CIPHER PROTOCOL — ORBITAL DECRYPTION SUITE
## Comprehensive Knowledge Base & System Reference Manual

> **Classification:** Orbital Station Deck Engineering & Cryptographic Operations  
> **Version:** 2.0.0 (Tactical Bridge Edition)  
> **Author:** Senior Staff Systems Engineer  
> **Target Environment:** 100% Offline Local Browser (`file://` or local HTTP)  
> **Zero External Dependencies:** No NPM, No PIP, No CDNs, No Remote Telemetry

---

## Table of Contents
1. [Core Concept & Architectural Philosophy](#1-core-concept--architectural-philosophy)
2. [Dual-Pane Bridge Architecture](#2-dual-pane-bridge-architecture)
3. [Cybernetic Probe & Flight Mechanics](#3-cybernetic-probe--flight-mechanics)
4. [Proximity Radar & Docking State Machine](#4-proximity-radar--docking-state-machine)
5. [Cryptographic Sectors Catalog (S01–S10)](#5-cryptographic-sectors-catalog-s01s10)
6. [Synthesized Audio Engine (Web Audio API)](#6-synthesized-audio-engine-web-audio-api)
7. [Persistence, Save Schema & Export/Import](#7-persistence-save-schema--exportimport)
8. [Automated Diagnostic & Verification Suite](#8-automated-diagnostic--verification-suite)
9. [Offline Bundling Pipeline (`bundle.py`)](#9-offline-bundling-pipeline-bundlepy)
10. [Keybindings & User Ergonomics Reference](#10-keybindings--user-ergonomics-reference)
11. [Troubleshooting & Frequently Asked Questions](#11-troubleshooting--frequently-asked-questions)

---

## 1. Core Concept & Architectural Philosophy

### 1.1 Transition from Terminal to Visual Workstation
The original terminal game relied on ASCII grids and linear CLI prompts. In this expanded edition, the core gameplay concept was elevated using modern web standards (HTML5 Canvas, CSS Grid/Flexbox, Vanilla ES6+):
- **Spatial Immersion:** Rather than selecting puzzles from a static list, operators pilot a cybernetic probe (`@`) across architectural blueprints of the orbital station.
- **Unified Cockpit Experience:** Operators navigate the probe on the **Tactical Viewport** (left pane) and decrypt security nodes on the **Decryption Deck** (right pane).
- **Zero Friction Docking:** Proximity radar automatically detects nearby terminal nodes and triggers focus into the puzzle cards without jarring modal popups.

### 1.2 Guiding Engineering Invariants
1. **Zero External Dependencies:** Completely self-contained. All styles, fonts, scripts, and synthesized sound run offline.
2. **Local Portability:** Can be run by double-clicking [`index.html`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/index.html) or the single-file distribution [`dist/index.html`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/dist/index.html).
3. **Ergonomic Safety:** No puzzle soft-locks. Reset controls, length validators, and keyboard shortcuts (`Enter`, `WASD`, `Space`) protect the operator experience.

---

## 2. Dual-Pane Bridge Architecture

The interface uses a high-contrast cyber workstation layout structured as a CSS Grid:

```
+-------------------------------------------------------------------------------+
|  HEADER: Station Status | Sector Tabs (S01..S10) | Guide | Diag | Reset Save |
+---------------------------------------+---------------------------------------+
|  LEFT PANE: TACTICAL VIEWPORT         |  RIGHT PANE: DECRYPTION COCKPIT       |
|  - 2D Canvas (800x420 virtual space)  |  - Sector Lore & Status Header        |
|  - Real-time Drone Flight (60 FPS)    |  - Terminal A Cryptographic Card      |
|  - Terminals A, B & Transit Pod       |  - Terminal B Cryptographic Card      |
|  - Telemetry HUD [X, Y]               |  - Energized Transit Action Bar       |
|  - Proximity Radar Rangefinder Strip  |  - Decrypted Station Logs Drawer      |
+---------------------------------------+---------------------------------------+
```

### Key Source Files
- [`index.html`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/index.html): Semantic HTML structure.
- [`css/workstation.css`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/css/workstation.css): High-contrast cyberpunk palette, glowing borders, and responsive grid layouts.
- [`js/main.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/main.js): Orchestrates UI updates, sector tabs, docking handshakes, and input routing.

---

## 3. Cybernetic Probe & Flight Mechanics

### 3.1 Drone Coordinates & Movement
The drone operates within a normalized `800 x 420` virtual station space defined in [`js/engine.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/engine.js):
- **Speed:** 14 pixels per movement step with sub-pixel easing.
- **Flight Controls:**
  - `W` / `ArrowUp`: Move North
  - `S` / `ArrowDown`: Move South
  - `A` / `ArrowLeft`: Move West
  - `D` / `ArrowRight`: Move East
  - **Left-Click on Deck:** Vector autopilot pathfinds directly to the clicked point.
  - **Touch Drag:** Supported on touch-enabled devices.

### 3.2 Collision & Boundary Physics
- Sector deck walls are demarcated by perimeter boundaries and internal structural pillars (`#` tiles from [`js/maps.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/maps.js)).
- Movement requests verify boundary clearance before updating position:
  $$\text{Target} = (x + \Delta x, y + \Delta y) \quad \text{where} \quad x \in [20, 780], \; y \in [20, 400]$$

---

## 4. Proximity Radar & Docking State Machine

### 4.1 Radar Proximity Calculation
Every animation frame, the engine calculates the Euclidean distance to all interactive station objects:
$$d = \sqrt{(x_{\text{probe}} - x_{\text{node}})^2 + (y_{\text{probe}} - y_{\text{node}})^2}$$

### 4.2 Distance Thresholds
| Range | State | Radar Color | Audio Cue | Action Enabled |
|---|---|---|---|---|
| $d \le 75\text{px}$ | **IN DOCKING RANGE** | Emerald Green (`#00ff66`) | High chirp | `[DOCK / INTERACT]` via `E` or `Space` |
| $75\text{px} < d \le 160\text{px}$ | **APPROACHING** | Neon Amber (`#ffb703`) | Mid beep | Navigation guidance active |
| $d > 160\text{px}$ | **SEARCHING** | Cyan / Muted (`#00f0ff`) | Ambient hum | Manual flight |

### 4.3 Docking Action Handshake & Gated Terminal Reveal
When entering a sector, the cockpit begins in a roaming standby state (`PROBE IN FLIGHT // NO TERMINAL LINKED`) showing telemetry and live node status chips.
When docking is triggered (via `E`, `Space`, clicking the radar button, or clicking the node on canvas):
1. Canvas engine dispatches `window.onNodeInteract(nodeType)`.
2. UI controller sets `activeDockedNode = nodeType` and dynamically reveals only the selected terminal card into the cockpit.
3. Audio engine triggers `playConnect()` and autofocuses the terminal's primary input element for immediate deciphering.
4. Operators can disconnect at any time using the `[⏏ UNDOCK / ROAM]` button in the terminal header to return the probe to roaming mode.

---

## 5. Cryptographic Sectors Catalog (S01–S10)

Implemented in [`js/puzzles.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/puzzles.js) and mapped in [`js/maps.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/maps.js):

### Sector 01: Comm Relay (Antenna Array & RF Telemetry)
- **Terminal A (Frequency Calibration):** Caesar cipher with a shift of $+3$.
  - *Ciphertext:* `KHOOR` $\rightarrow$ *Solution:* `HELLO`
- **Terminal B (Transmission Inversion):** String reverse cipher.
  - *Ciphertext:* `LCOTORP` $\rightarrow$ *Solution:* `PROTOCOL`

### Sector 02: Life Support (Oxygen Scrubbers & Atmospheric Mixing)
- **Terminal A (Atmosphere Scrubber):** Hangman-style letter frequency guessing.
  - *Target Word:* `OXYGEN` (Equipped with `#s2a-reset` shield reboot button).
- **Terminal B (Pressure Equalizer):** Anagram reconstruction.
  - *Anagram:* `REUPSSER` $\rightarrow$ *Solution:* `PRESSURE`

### Sector 03: Reactor Core (Coolant Manifold & Flux Capacitors)
- **Terminal A (Magnetic Confinement Grid):** Dynamic Caesar cipher with shift $+5$.
  - *Ciphertext:* `HTSLW` $\rightarrow$ *Solution:* `CRONOS` / `REACTOR`
- **Terminal B (Thermal Dissipation):** Rot13 transformation.
  - *Ciphertext:* `GUR EZNY` $\rightarrow$ *Solution:* `THERMAL`

### Sector 04: Data Vault (Optical Storage & Quantum Flash)
- **Terminal A (Security Handshake):** Sector Wordle protocol (5-letter master password).
  - *Solution:* `VAULT` (Interactive 5-tile rows, color feedback: Green = exact, Yellow = exists, Red = invalid length).
- **Terminal B (Index Retrieval):** Reverse string cipher.
  - *Ciphertext:* `DETPYRCNED` $\rightarrow$ *Solution:* `ENCRYPTED`

### Sector 05: Propulsion (Ion Thrusters & Vector Nozzles)
- **Terminal A (Ion Drive Injection):** Symmetric ROT13 cipher packet decoding ($A \leftrightarrow N$).
  - *Target:* `QUANTUM LINK ACTIVE` (Manual input required; auto-solve bypass removed; equipped with tactical hint).
- **Terminal B (Thrust Vectoring):** Power wattage sub-station slider calibration ($100\text{ MW}$).

### Sector 06: Shield Generator (Deflector Array & Harmonic Emitters)
- **Terminal A (Harmonic Frequency):** Caesar cipher (Shift $+6$).
  - *Ciphertext:* `YNOTRK` $\rightarrow$ *Solution:* `SHIELD`
- **Terminal B (Phase Modulation):** Anagram solver.
  - *Anagram:* `TFEELOCRD` $\rightarrow$ *Solution:* `DEFLECTOR`

### Sector 07: Science Lab (Subatomic Analysis & Centrifuges)
- **Terminal A (Mass Spectrometry):** Atbash reciprocal substitution cipher ($A \leftrightarrow Z$).
  - *Ciphertext:* `HXRVMXV` $\rightarrow$ *Solution:* `SCIENCE`
- **Terminal B (Centrifuge Balance):** Reverse cipher.
  - *Ciphertext:* `SISYLAN` $\rightarrow$ *Solution:* `ANALYSIS`

### Sector 08: Orbital Armory (Kinetic PDCS & Railgun Batteries)
- **Terminal A (Targeting Array):** Dynamic Caesar cipher (Shift $+7$).
  - *Ciphertext:* `THSLUA` $\rightarrow$ *Solution:* `TARGET`
- **Terminal B (Munitions Feed):** Anagram unscrambler.
  - *Anagram:* `NLIRAUG` $\rightarrow$ *Solution:* `RAILGUN`

### Sector 09: Navigation Deck (Stellar Cartography & Jump Drive)
- **Terminal A (Cartography Lock):** Hangman stellar navigation puzzle.
  - *Target Word:* `STELLAR` (Equipped with `#s9a-reset` reset button).
- **Terminal B (Hyperdrive Coordinates):** Rot13 stellar sector decoding.
  - *Ciphertext:* `ANYVTNGVBA` $\rightarrow$ *Solution:* `NAVIGATION`

### Sector 10: AI Core (Nexus Prime Cybernetic Consciousness)
- **Terminal A (Neural Firewall Override):** Multi-shift master cipher.
  - *Ciphertext:* `NEXUS-KEY-DELTA` $\rightarrow$ *Solution:* `SINGULARITY`
- **Terminal B (Self-Destruct Abort Code):** Final decryption sequence.
  - *Target:* Full system override keyword `OVERRIDE`.

---

## 6. Synthesized Audio Engine (Web Audio API)

Designed in [`js/audio.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/audio.js) to avoid loading external WAV or MP3 files:
- **Zero Sound Files:** Audio is procedurally synthesized using `AudioContext` oscillators and gain nodes.
- **Auto-Mute Safeguard:** Audio initializes only upon first user interaction to comply with modern browser autoplay policies.
- **Sound Palette:**
  - `playRelayClick()`: 800 Hz to 200 Hz transient square wave pulse (8ms decay).
  - `playProximityChirp()`: High frequency sine blip (1200 Hz, 30ms).
  - `playSuccess()`: Ascending major triad chord ($C_5 \rightarrow E_5 \rightarrow G_5$).
  - `playError()`: Low dissonance saw pulse (110 Hz with negative ramp).
  - `playTransitHum()`: Low-frequency resonant drone (55 Hz oscillator through bandpass filter).

---

## 7. Persistence, Save Schema & Export/Import

Implemented in [`js/state.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/state.js):

### 7.1 JSON Save Schema
```json
{
  "version": 2,
  "unlockedSectors": [1, 2],
  "solvedNodes": {
    "1a": true,
    "1b": true
  },
  "recoveredLogs": [
    "SECTOR 01 [COMM RELAY] RECOVERED: Carrier frequency synchronized."
  ],
  "currentSector": 2,
  "lastSaved": 1774780800000
}
```

### 7.2 Storage Redundancy & Migration
- Primary key: `cipher_protocol_save_v2`
- Legacy fallback key: `cipher_protocol_save`
- Automatically migrates older saves while preserving cleared sectors.

### 7.3 Export & Import Actions
- **Export Save:** Serializes state into a formatted `.json` file and triggers a browser download.
- **Import Save:** Parses and validates uploaded `.json` files, restoring station progress instantly.
- **Emergency Wipe:** Resets state back to Sector 01 default after user confirmation.

---

## 8. Automated Diagnostic & Verification Suite

Located in [`js/tests.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/tests.js):
- Integrated into the GUI via the **DIAGNOSTICS** button in the header.
- Executes 16 automated test suites directly inside the running browser:
  1. Caesar cipher encode/decode accuracy.
  2. Reverse cipher string inversion.
  3. Wordle evaluation logic (green, yellow, gray).
  4. State manager sector unlock propagation.
  5. AudioContext synthetic oscillator creation.
  6. Map coordinate and terminal collision integrity.
  7. LocalStorage read/write/clear lifecycle.
  8. DOM element binding verification.

---

## 9. Offline Bundling Pipeline (`bundle.py`)

Located in [`bundle.py`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/bundle.py):
- Reads [`index.html`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/index.html) and inlines:
  - [`css/workstation.css`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/css/workstation.css) inside `<style>` tags.
  - All 7 JavaScript files in precise dependency order:
    1. [`js/maps.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/maps.js)
    2. [`js/audio.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/audio.js)
    3. [`js/state.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/state.js)
    4. [`js/engine.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/engine.js)
    5. [`js/puzzles.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/puzzles.js)
    6. [`js/tests.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/tests.js)
    7. [`js/main.js`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/js/main.js)
- Outputs a single-file application into [`dist/index.html`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/dist/index.html) (120 KB total).
- Handles Windows CP1252/UTF-8 encoding cleanly.

---

## 10. Keybindings & User Ergonomics Reference

| Key / Action | Context | Effect |
|---|---|---|
| `W`, `A`, `S`, `D` | Station Map | Steer cybernetic probe across the sector deck |
| `↑`, `←`, `↓`, `→` | Station Map | Alternative directional navigation |
| Left-Click on Canvas | Station Map | Autopilot probe directly to coordinates |
| `E` or `Space` | Station Map | Dock with nearest terminal within $\le 75\text{px}$ |
| `Enter` | Puzzle Inputs | Submit answer or attempt Wordle/Cipher guess |
| `Escape` | Global | Close Field Guide, Diagnostics, or active modals |
| `Sector Tabs (1-10)` | Header Bar | Switch between currently unlocked station sectors |
| `💡 TACTICAL INTEL HINT` | Terminal Card | Toggle collapsible advisory hint drawer without revealing raw answer |

### 10.1 Universal Tactical Intel Hints
Every active terminal across all 10 sectors includes an interactive `💡 TACTICAL INTEL HINT` toggle drawer. 
- **Non-Spoiler Guidance:** Advises operators on cipher methodology, alphabet transposition rules, and station subsystem lore.
- **Fair Play:** Auto-solve bypasses (such as the legacy Sector 5A button) have been removed to preserve puzzle authenticity.

### 10.2 Interactive Mission Onboarding Tutorial
New operators are greeted with a high-impact, 4-step mission onboarding briefing:
- **Auto-Boot Presentation:** Launches automatically on first session boot (`cipher_protocol_tutorial_seen` check).
- **1-Click Skip & Dismiss:** Players can bypass the tutorial at any point using the `[SKIP TUTORIAL]` button or pressing `Escape`.
- **4 Guided Stages:**
  1. *Mission Directive:* Background on rogue AI Archon's station lockdown.
  2. *Spatial Navigation:* Flight controls (`WASD`, arrow keys, click-to-fly).
  3. *Proximity Radar & Docking:* Emerald green range detection and `E`/`Space` docking.
  4. *Decryption Cockpit & Sector Warp:* Puzzle entry, hints, and Transit Pod teleportation.
- **On-Demand Access:** A dedicated `[🎓 TUTORIAL]` button in the top navigation bar allows operators to review the briefing at any time.

---

## 11. Troubleshooting & Frequently Asked Questions

### Q1: The canvas appears blank or distorted on resize.
**Answer:** The Tactical Engine uses an anti-collapse resizing algorithm bound to `parent.clientWidth` with an enforced `800 / 420` virtual aspect ratio. Resizing the browser window automatically recalibrates coordinates without clipping.

### Q2: Audio is not making any sound.
**Answer:** Modern browsers disable Web Audio until the user makes an initial physical click or keypress. Clicking anywhere inside the game activates the synthetic audio context.

### Q3: How do I recover if I get stuck in a Hangman puzzle?
**Answer:** Sectors 2A and 9A have a dedicated **RESET SHIELD** button that resets letter guesses and attempts without requiring a full sector reboot.

### Q4: Can I run this without an active internet connection?
**Answer:** Yes, 100%. Both the modular [`index.html`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/index.html) and the bundled [`dist/index.html`](file:///C:/Users/LENOVO/Documents/antigravity/cipher-protocol-GUI/dist/index.html) have zero network dependencies.
