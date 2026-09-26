# ARCHIVED CONCEPT: Direct Card-Deck Cyber Workstation
**Project:** Cipher Protocol (Web GUI)  
**Concept Category:** Pure Direct Dashboard / Card-Deck Architecture  
**Preservation Date:** 2026-09-26  
**Status:** Archived for Future Reference & Replication

---

## 1. Executive Summary

This architecture was developed as a fast, accessible, zero-navigation alternative to spatial terminal roguelikes. Instead of requiring the player to maneuver an avatar across a 2D grid of corridors, this concept organizes the entire orbital mainframe into a **direct, high-contrast, dual-terminal command deck**.

### Core Philosophy
- **Zero Friction**: No walking, collision clipping, or modal popups to hunt down.
- **Immediate Ergonomics**: Terminals `[A]` and `[B]` are rendered directly on screen with interactive widgets (sliders, inputs, binary rocker switches, letter chips) ready to operate instantly.
- **Instant Sector Switching**: A horizontal sector tab strip (`[SEC 01]` to `[SEC 10]`) allows 1-click teleportation to any unlocked or previously cleared sector with zero page reload.
- **Contextual Progression**: Solving both terminals automatically reveals a high-visibility **Transit Pod Action Bar** (`TELEPORT TO NEXT SECTOR ▶`), driving forward momentum.

---

## 2. Layout & Visual Structure

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ Ω CIPHER PROTOCOL — ORBITAL DECRYPTION SUITE     CLEARED: 0/10  🔊 💾 📁 📖 🧪 ↺│
├─────────────────────────────────────────────────────────────────────────────────┤
│ [✔ SEC 01] [▶ SEC 02] [🔒 SEC 03] [🔒 SEC 04] ...                   [🔒 SEC 10] │
├─────────────────────────────────────────────────────────────────────────────────┤
│ SECTOR 01: COMM RELAY // ANTENNA ARRAY & RF TELEMETRY       ★☆☆☆☆  [IN PROGRESS]│
│ Carrier frequency offline. Calibrate satellite wave receiver and reverse echo.  │
├─────────────────────────────────────────────────────────────────────────────────┤
│ ★ SECTOR 01 CLEARED! TRANSIT POD ENERGIZED.             [TELEPORT TO NEXT SEC ▶]│
├───────────────────────────────────────┬─────────────────────────────────────────┤
│ ┌─ TERMINAL [A] ────────────────────┐ │ ┌─ TERMINAL [B] ──────────────────────┐ │
│ │ RECEIVER ALPHA        [🔒 LOCKED] │ │ │ SIGNAL LAB BETA         [🔒 LOCKED] │ │
│ ├───────────────────────────────────┤ │ ├─────────────────────────────────────┤ │
│ │ Carrier wave phase-shifted.       │ │ │ Audio packet reversed in memory.    │ │
│ │ ENCRYPTED: WXEXMSR VIPEC...       │ │ │ RAW PACKET: DEGAGNE LOC...          │ │
│ │ ┌───────────────────────────────┐ │ │ │ ┌─────────────────────────────────┐ │ │
│ │ │ DECRYPTED STREAM PREVIEW      │ │ │ │ │ [INPUT DIRECTIVE...]   [INVERT] │ │ │
│ │ └───────────────────────────────┘ │ │ │ └─────────────────────────────────┘ │ │
│ │ [---●-------------------] SHIFT:4 │ │ │ [ TRANSMIT DIRECTIVE ]              │ │
│ │ [ LOCK IN FREQUENCY ]             │ │ │                                     │ │
│ └───────────────────────────────────┘ │ └─────────────────────────────────────┘ │
├───────────────────────────────────────┴─────────────────────────────────────────┤
│ RECOVERED STATION INTEL ARCHIVE (1)                                             │
│ ✔ SECTOR 01 [A]: Decrypted Caesar frequency (Shift 4): "STATION RELAY SILENCED"│
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Technical Implementation Details

### 3.1 CSS Styling System (`css/workstation.css`)
- **Theme Variables**: High-contrast cyber palette:
  - `--bg-void`: `#070b12`
  - `--bg-surface`: `#0d1522`
  - `--bg-panel`: `#131e30`
  - `--neon-cyan`: `#00f0ff`
  - `--neon-green`: `#00ff66`
  - `--neon-amber`: `#ffb703`
  - `--neon-red`: `#ff3344`
- **Responsive Terminal Bay Grid**:
  ```css
  .terminals-deck-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }
  @media (max-width: 850px) {
    .terminals-deck-grid {
      grid-template-columns: 1fr;
    }
  }
  ```
- **Fail-Safe Modals**: Handled via strict `display: none;` and `display: flex;` (`.simple-modal-backdrop.active`) to prevent any pointer-event blocking or ghost touch overlays.

### 3.2 State Management (`js/state.js`)
- Persisted to browser `localStorage` using keys `cipher_protocol_save` and `cipher_protocol_gui_save`.
- Normalized API:
  - `isSectorUnlocked(s)`
  - `isSectorCleared(s)`
  - `isNodeSolved(s, nodeId)`
  - `solveNode(s, nodeId, logEntry)`
  - `unlockSector(s)`
  - `wipe()`
  - `exportSaveFile()` / `importSaveJSON(str)`

### 3.3 Puzzle Manager (`js/puzzles.js`)
- Dedicated renderers (`renderS1A` through `renderS10`) dynamically mount HTML widgets directly into the `#term-a-body` and `#term-b-body` containers.
- Each interactive text input binds `Enter` key listeners for rapid keyboard submission.

---

## 4. Strengths & Trade-offs

| Dimension | Strengths | Trade-offs |
| :--- | :--- | :--- |
| **Speed & Accessibility** | Instant puzzle interaction; zero traversal downtime. | Lacks physical station atmosphere and spatial discovery. |
| **Cognitive Load** | Clean, visible, predictable; everything is on one screen. | Less immersive than guiding a drone avatar through corridors. |
| **Mobile UX** | Stacks vertically into neat cards on smartphones. | Feels more like a cryptographic diagnostic tool than an adventure. |
| **Maintenance** | Minimal moving parts; no collision math or camera tracking. | Does not replicate the roguelike feel of the original terminal game. |

---

## 5. Replication Recipe

To recreate this layout in any project:
1. Load `css/workstation.css` in the `<head>`.
2. Construct `<header class="workstation-header">`, `<nav class="sectors-nav-bar">`, and `<main class="main-workspace">`.
3. Inside `<main>`, define `<section class="terminals-deck-grid" id="terminals-deck-container">`.
4. In JavaScript, iterate over the current sector and mount Terminal A & Terminal B cards side-by-side using `element.appendChild()`.
5. Listen for solve events to update the sector nav tabs and conditionally display the `#transit-action-bar`.
