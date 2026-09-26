# Cipher Protocol (Web GUI) - UI / UX Design System

This document outlines the visual theme, design tokens, color palette, CRT shader overlays, responsive layouts, and accessibility guidelines for the Web GUI version.

---

## 1. Visual Theme: "Retro-Futuristic CRT Mainframe"

The visual direction preserves the immersive mystery of 1980s military sci-fi mainframes (think *Alien*, *WarGames*, *Fallout Pip-Boy*, and modern hacker terminals) while delivering smooth 60 FPS modern web responsiveness.

### 1.1 Color Palette & Design Tokens

```css
:root {
  /* Deep Backgrounds */
  --bg-void:        #06090e;  /* Deepest space black */
  --bg-surface:     #0d141e;  /* Card & workstation background */
  --bg-elevated:    #15202e;  /* Modal dialogue backdrop */
  
  /* Primary Phosphor Accents */
  --neon-green:     #00ff66;  /* Solved / Verified / Health */
  --neon-cyan:      #00e5ff;  /* Primary UI frame, labels, borders */
  --neon-amber:     #ffb000;  /* Warnings, player avatar, active dials */
  --neon-magenta:   #ff2a85;  /* Transit pods, special hints */
  --neon-red:       #ff3b30;  /* Locked nodes, alarms, obstructions */

  /* Neutral Monochromes */
  --text-primary:   #e2f1ff;  /* High readability white */
  --text-secondary: #8da4be;  /* Diagnostics labels, captions */
  --text-muted:     #435569;  /* Inactive states, decorative lines */
  --border-glow:    rgba(0, 229, 255, 0.4);
}
```

---

## 2. CRT & Mainframe Shader Overlays

To give the browser canvas the authentic feeling of sitting in front of a real hardware mainframe:

1. **Subtle Scanline Filter**:
   A repeating CSS linear-gradient overlay mimicking cathode-ray tube raster lines (`repeating-linear-gradient(0deg, rgba(0,0,0,0.15) 0px, transparent 1px, transparent 2px)`).
2. **Radial Vignette & Screen Curvature**:
   Soft dark radial falloff at the screen edges replicating curved glass CRT monitors.
3. **Bloom & Glow**:
   Text and borders use layered CSS `text-shadow` and `box-shadow` (`0 0 10px rgba(0, 229, 255, 0.5)`).
4. **Comfort / Accessibility Toggle**:
   A visible header toggle `[CRT FX: ON/OFF]` allowing users with eye strain or sensitivity to turn off scanlines, screen shake, and chromatic aberration with one click.

---

## 3. Typography

- **Primary Font Stack**:
  ```css
  font-family: 'JetBrains Mono', 'Fira Code', 'Courier New', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  ```
- All game elements use strict monospace sizing to guarantee that grid borders, radar tables, and word puzzles remain flawlessly aligned across all screen resolutions and browser window widths.

---

## 4. Responsive Layout Architecture

### Desktop & Laptop (Min width: 1024px)
```
+-----------------------------------------------------------------------+
|  ARCHON STATION // MAINFRAME OS                 [SOUND: ON] [CRT: ON] |
+-----------------------------------------+-----------------------------+
|  TACTICAL VIEWPORT (46 Cols Canvas)     |  MISSION COMPUTER HUD       |
|                                         |  - Sector Header            |
|  [###################################]  |  - Solved Checkpoints       |
|  [# [A] COMM_ALPHA  .... [B] ECHO_B #]  |  - Live Proximity Radar     |
|  [# ............   @    ...........#]  |  - Progress Bar (70%)       |
|  [#                                 #]  |  - Coordinates: [22, 05]    |
|  [#                 [T]             #]  |  - Action Buttons:          |
|  [###################################]  |    [E] CONNECT  [L] LEVELS  |
+-----------------------------------------+-----------------------------+
|  STATUS: TERMINAL [A] within scanner range! Press [E] to connect.     |
+-----------------------------------------------------------------------+
```

### Mobile & Tablet (Under 1024px)
- **Stacked View**: Tactical canvas on top, HUD and action buttons docked cleanly underneath.
- **Virtual On-Screen Touch Controls**:
  - Virtual translucent D-Pad (`▲`, `▼`, `◄`, `►`) in bottom-left corner for thumb movement.
  - Large tactile action buttons (`[E] INTERACT`, `[L] SECTORS`, `[H] GUIDE`) in bottom-right corner.

---

## 5. Modal Windows & Dialogues

- **Holographic Slide-In**: Modals transition with a quick 150ms CRT unroll animation.
- **Floating Close / Back Buttons**: In addition to keyboard shortcuts (`Escape`, `Q`), every modal features a prominent touch-friendly `[X] CLOSE` button in the top corner.
- **Tab Trapping**: Keyboard focus is trapped inside active modals to prevent background inputs while solving puzzles.
