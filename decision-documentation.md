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
