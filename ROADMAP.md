# Cipher Protocol (Web GUI) - Implementation Roadmap

This roadmap breaks down the construction of the Web GUI edition into 5 manageable, testable phases.

---

## 🗺️ Phased Milestones

### Phase 1: Engine Foundation & Tactical Canvas
- [ ] Set up HTML5 canvas viewport and responsive container.
- [ ] Port 2D sector layouts and collision matrices from `game.py`.
- [ ] Implement smooth 60 FPS interpolated player `@` probe movement.
- [ ] Render dark cyber walls (`█`), corridor floors (`·`), terminals (`[A]`, `[B]`), and transit pods (`[T]`).
- [ ] Build dual-pane CSS grid workstation frame (Viewport Left, Diagnostics HUD Right).

### Phase 2: Game State & Navigation Systems
- [ ] Implement `GameProgress` state manager with automatic `localStorage` synchronization.
- [ ] Add JSON save export and file import functionality for cross-device transfer.
- [ ] Build interactive **Start Menu** with Resume, Tutorial, Level Hub, and Reset actions.
- [ ] Build **Level Selector Hub** displaying clear status, badges, and recovered log archive.
- [ ] Implement **Cryptography Field Guide** modal reference.

### Phase 3: Interactive Puzzle Mini-Games (10 Sectors)
- [ ] **Sector 01**: Caesar interactive frequency dial knob + Audio echo reversal text tool.
- [ ] **Sector 02**: Hangman glyph deduction matrix with virtual keyboard + 5-bit binary toggle relays.
- [ ] **Sector 03**: Glyph symbol substitution matrix + Draggable anagram word builder (`ARCHON`).
- [ ] **Sector 04**: Cyber Wordle matrix with animated flip tiles + Redacted vowel fill-in fields.
- [ ] **Sector 05**: Concentric ROT13 rotating alphabet wheel + Power balance vertical wattage slider.
- [ ] **Sector 06**: Polybius 3x3 coordinate matrix + Logic gate bit inverter.
- [ ] **Sector 07**: Transposed sentence block reordering + Caesar frequency analysis chart.
- [ ] **Sector 08**: Flashing visual/audio Morse code beacon (`SOS`) + Exponential pattern sequencer (`32`).
- [ ] **Sector 09**: Advanced security hangman + Alternating power cascade relays.
- [ ] **Sector 10**: Central Reactor console, log archive verification, `4096-ARCHON` terminal, and victory fireworks.

### Phase 4: Web Audio Synthesizer & CRT Visual Polish
- [ ] Implement procedural `CyberAudioEngine` using browser `AudioContext` (footsteps, relay switches, tuning buzzes, victory fanfares).
- [ ] Add retro CRT scanline shader, bloom glow, and radial vignette CSS overlays.
- [ ] Add user toggle for CRT effects (comfort/accessibility mode).
- [ ] Add particle burst animations on terminal solves and player movement dust.

### Phase 5: Mobile Ergonomics & Zero-Friction Hosting
- [ ] Implement responsive viewport layout for tablets and smartphones.
- [ ] Add on-screen virtual touch D-Pad and action buttons for touchscreens.
- [ ] Create `bundle.py` script to compile all HTML, CSS, and JS into a single standalone `index.html`.
- [ ] Deploy live to **GitHub Pages** for instant 1-click browser play by friends.

---

## 🧪 Testing & Verification Strategy
- **Cross-Browser Verification**: Verified on Google Chrome, Mozilla Firefox, Apple Safari, and Microsoft Edge.
- **Mobile Touch Testing**: Verified on iOS Safari and Android Chrome touch devices.
- **Storage Fuzzing**: Test missing `localStorage` keys, corrupted JSON, and private/incognito browsing storage permissions.
- **Zero Network Asset Verification**: Ensure the game loads and functions 100% offline with zero network requests.
