# Decision Documentation (ADRs) — Archon Cipher Protocol

This document records the key architectural and product decisions for **Archon Cipher Protocol (Linux Edition)**.

---

## ADR-001: Zero-Dependency Vanilla Stack & Single-File Bundle
- **Context:** Players should be able to open the game locally via `file://` on Linux, macOS, or Windows without installing Node.js, npm packages, or a web server.
- **Decision:** Keep the runtime 100% vanilla HTML5/CSS3/ES6+ JavaScript with procedural Web Audio (`js/audio.js`), and use `bundle.py` to compile all assets into a single portable `dist/index.html`.
- **Consequences:** Zero build-tool friction and offline reliability; all new CSS/JS files must be linked in `index.html` using relative paths so `bundle.py` can inline them.

## ADR-002: Locked `800x420` Virtual Canvas Resolution
- **Context:** Responsive CSS flex/grid containers can trigger feedback loops if canvas height is derived from `parent.clientHeight`.
- **Decision:** Derive canvas dimensions exclusively from `parent.clientWidth` multiplied by the fixed `420 / 800` aspect ratio in `TacticalEngine.resizeCanvas()`.
- **Consequences:** Crisp, predictable 2D deck rendering across desktop, laptop, and narrow viewports.

## ADR-003: Live, Non-Blocking, Progress-Contributing Tutorial
- **Context:** The original 4-slide `#tutorial-modal` blocked the entire viewport with a text wall and rewarded zero progress, causing early player drop-off.
- **Decision:** Replace `#tutorial-modal` with a compact `#tutorial-coachbar` at the top of `.main-workspace` that guides the player through 3 real actions in Sector 01:
  1. Fly & dock at Terminal `[A]`.
  2. Decrypt Terminal `[A]` (real `GameState` solve & `localStorage` save).
  3. Clear Terminal `[B]` & engage the `[T]` Transit Pod.
- **Consequences:** Players learn controls by playing in ~30 seconds, and every tutorial action advances their actual campaign.

## ADR-004: Engagement, Telemetry & Anti-Spoiler Polish
- **Context:** Several retention gaps were identified: `state.crtEnabled` and `css/crt.css` were unwired; there was no mission timer, hint counter, or Operator Rank; `index.html` spoiled the Sector 10 passkey (`4096-ARCHON`) in the Field Guide; and mobile/keyboard ergonomics lacked touch-to-fly, `M`-to-mute, `Esc`-to-undock, and spatial waypoint cues.
- **Decision:**
  - Wire `css/crt.css` + `#btn-crt` to `state.crtEnabled`.
  - Track `hintsUsed` and `elapsedSeconds` in `GameState`, compute `getOperatorRank()` (`S`/`A`/`B`), and display a Mission Debrief on Sector 10 completion.
  - Replace the Field Guide Sector 10 spoiler with the non-spoiler format `[2^12]-[AI_NAME]`.
  - Add `touchstart` canvas flight, a subtle directional waypoint chevron toward the nearest unsolved node, `M` to mute, and `Esc` to undock.
- **Consequences:** Stronger sense of progression and replayability without altering core cipher solutions or breaking existing saves.

## ADR-005: First-Time Player Onboarding & Tactile Puzzle Feedback
- **Context:** A first-time stranger review revealed immediate cognitive overload (8 header buttons, ticking timer at `00:00` before reading, "NO TERMINAL LINKED" sounding like an error), silent wrong-answer failures when audio is muted, and an instant-solve `INVERT` button in Sector 01 `[B]`.
- **Decision:**
  - Group utility actions (`EXPORT`, `IMPORT`, `DIAGNOSTICS`, `RESET`) under a `⚙ SYSTEM` dropdown in `index.html`.
  - Add a first-run `#start-briefing-modal` that explains the 3-step loop and gates the mission timer until the player clicks `LAUNCH MISSION ▶`.
  - Make standby terminal chips clickable (`[data-quick-dock]`) to fly and dock directly.
  - Add `PuzzleManager.showFeedbackError()` for visual red shake + inline guidance on wrong submissions, and replace S1B's instant-solve `INVERT` with a live character-match meter + optional `1ST WORD` helper.
- **Consequences:** Immediate clarity for new players, zero silent failures without audio, and genuine puzzle satisfaction in Sector 01.

## ADR-006: Offline Daily Cipher & Endless Procedural Sectors
- **Context:** Once Sector 10 is cleared, hardcoded sectors provide zero replayability, yet the project must remain 100% offline with zero backend.
- **Decision:** Introduce `js/procedural.js` using a deterministic 32-bit PRNG (`mulberry32`) seeded by `YYYYMMDD` for Daily Cipher mode and `100000 + level * 7919` for Endless Sectors, reusing existing cipher math (`caesarCipher`, `reverseCipher`, `evaluateWordleGuess`), `TacticalEngine.syncCustomMap()`, and `GameState` streak/level persistence.
- **Consequences:** Infinite replayability and a shared daily challenge across all players with zero server infrastructure and minimal bundle size growth.
