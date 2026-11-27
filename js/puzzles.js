/**
 * Cipher Protocol - Direct Interactive Terminal Mini-Games (Simplified & Robust)
 * Renders puzzle controls directly into Terminal Cards without modal layers.
 */

class PuzzleManager {
  constructor(audioEngine, stateManager, onSolveCallback) {
    this.audio = audioEngine;
    this.state = stateManager;
    this.onSolve = onSolveCallback;
  }

  renderTerminal(sectorNum, nodeType, container) {
    container.innerHTML = '';
    const isSolved = this.state.isNodeSolved(sectorNum, nodeType);

    // If already solved, display recovered log
    if (isSolved) {
      if (sectorNum === 10) {
        const rank = this.state.getOperatorRank ? this.state.getOperatorRank() : 'S';
        const timeStr = this.state.formatElapsedTime ? this.state.formatElapsedTime() : '00:00';
        const hintsCount = Array.isArray(this.state.hintsUsed) ? this.state.hintsUsed.length : 0;
        container.innerHTML = `
          <div class="solved-intel-banner" style="border-color:var(--neon-green);background:rgba(0,255,102,0.12);padding:24px;text-align:center;">
            <div style="font-size:22px;font-weight:900;color:var(--neon-green);letter-spacing:0.1em;margin-bottom:10px;">★ MISSION ACCOMPLISHED: STATION ARCHON SECURED ★</div>
            <p style="color:#fff;font-size:14px;line-height:1.6;margin-bottom:14px;">
              Master Override Passkey <code>4096-ARCHON</code> confirmed. The rogue AI core has been neutralized. All 10 orbital sectors are back under manual command.
            </p>
            <div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap;margin-bottom:16px;">
              <div style="padding:8px 14px;background:rgba(0,240,255,0.12);border:1px solid var(--neon-cyan);border-radius:4px;font-size:12px;">
                <span style="color:var(--text-muted);">OPERATOR RANK:</span> <strong style="color:var(--neon-amber);font-size:15px;">${rank}</strong>
              </div>
              <div style="padding:8px 14px;background:rgba(0,240,255,0.12);border:1px solid var(--neon-cyan);border-radius:4px;font-size:12px;">
                <span style="color:var(--text-muted);">MISSION TIME:</span> <strong style="color:var(--neon-cyan);">${timeStr}</strong>
              </div>
              <div style="padding:8px 14px;background:rgba(0,240,255,0.12);border:1px solid var(--neon-cyan);border-radius:4px;font-size:12px;">
                <span style="color:var(--text-muted);">HINTS USED:</span> <strong style="color:var(--neon-green);">${hintsCount}</strong>
              </div>
            </div>
            <div style="display:inline-block;padding:6px 14px;background:rgba(0,240,255,0.15);border:1px solid var(--neon-cyan);border-radius:4px;color:var(--neon-cyan);font-weight:bold;font-size:13px;">
              CIPHER PROTOCOL OVERRIDE COMPLETED 10 / 10
            </div>
          </div>
        `;
        return;
      }
      const logs = this.state.recoveredLogs.filter(l => l.includes(`SECTOR ${String(sectorNum).padStart(2, '0')} [${nodeType}]`));
      const logText = logs.length > 0 ? logs[0] : "DATA STREAM ARCHIVED";
      container.innerHTML = `
        <div class="solved-intel-banner">
          <strong>✔ TERMINAL DECRYPTED & ARCHIVED:</strong><br>
          ${logText}
        </div>
      `;
      return;
    }

    const puzzleMount = document.createElement('div');
    puzzleMount.className = 'puzzle-mount-slot';
    container.appendChild(puzzleMount);

    // Render interactive puzzle by sector & node into puzzleMount
    if (sectorNum === 1 && nodeType === 'A') this.renderS1A(puzzleMount);
    else if (sectorNum === 1 && nodeType === 'B') this.renderS1B(puzzleMount);
    else if (sectorNum === 2 && nodeType === 'A') this.renderS2A(puzzleMount);
    else if (sectorNum === 2 && nodeType === 'B') this.renderS2B(puzzleMount);
    else if (sectorNum === 3 && nodeType === 'A') this.renderS3A(puzzleMount);
    else if (sectorNum === 3 && nodeType === 'B') this.renderS3B(puzzleMount);
    else if (sectorNum === 4 && nodeType === 'A') this.renderS4A(puzzleMount);
    else if (sectorNum === 4 && nodeType === 'B') this.renderS4B(puzzleMount);
    else if (sectorNum === 5 && nodeType === 'A') this.renderS5A(puzzleMount);
    else if (sectorNum === 5 && nodeType === 'B') this.renderS5B(puzzleMount);
    else if (sectorNum === 6 && nodeType === 'A') this.renderS6A(puzzleMount);
    else if (sectorNum === 6 && nodeType === 'B') this.renderS6B(puzzleMount);
    else if (sectorNum === 7 && nodeType === 'A') this.renderS7A(puzzleMount);
    else if (sectorNum === 7 && nodeType === 'B') this.renderS7B(puzzleMount);
    else if (sectorNum === 8 && nodeType === 'A') this.renderS8A(puzzleMount);
    else if (sectorNum === 8 && nodeType === 'B') this.renderS8B(puzzleMount);
    else if (sectorNum === 9 && nodeType === 'A') this.renderS9A(puzzleMount);
    else if (sectorNum === 9 && nodeType === 'B') this.renderS9B(puzzleMount);
    else if (sectorNum === 10 && nodeType === 'C') this.renderS10(puzzleMount);

    // Attach Universal Tactical Intel Hint Drawer
    this.appendHintDrawer(container, sectorNum, nodeType);
  }

  getTerminalHint(sec, node) {
    const hints = {
      "1A": "Phase shift key is between 1 and 6. The first letter 'W' shifts backward by 4 positions to decode into 'S'.",
      "1B": "The transmission was captured in reverse temporal order. Read the characters backward from right to left.",
      "2A": "Station security failsafe designation (12 characters). First word begins with 'P'; second word is a numerical digit.",
      "2B": "5-bit binary bus representing integer 22. Bit weights are 16, 8, 4, 2, 1. Exactly 3 switches should be ON.",
      "3A": "Curved celestial trajectory of the station around Earth (5 letters). Begins with 'O' and ends with 'T'.",
      "3B": "Ancient Greek title for 'ruler' or 'master'; designation of the rogue station AI core. Unscramble C-R-O-A-N-H.",
      "4A": "The AI identity discovered in Sector 3 (6 letters). Starts with 'A' and ends with 'N'. Use color feedback to home in on letters.",
      "4B": "All vowels (A, E, I, O, U) were stripped. The first word is 'COOLING', referring to thermal management systems.",
      "5A": "ROT13 rotates each letter forward by 13 positions (A↔N, B↔O, C↔P, D↔Q). 'D' rotates to 'Q', 'H' to 'U', 'N' to 'A'.",
      "5B": "Calibrate the power level. Move the energy wattage slider to match the required grid resonance (100 MW).",
      "6A": "Defensive energy barrier protecting the station hull. Caesar shift is +6. 'Y' rotated back 6 steps is 'S'.",
      "6B": "System that turns aside or bends incoming radiation beams away from bulkheads. Starts with 'D'.",
      "7A": "Atbash is a reciprocal mirror cipher: A↔Z, B↔Y, C↔X. Decode 'HXRVMXV' by mirroring each letter in the alphabet.",
      "7B": "Detailed examination of station structural elements. Reverse the letter sequence of 'SISYLAN'.",
      "8A": "Designated lock point for railgun guidance. Caesar shift +7. 'A' in ciphertext corresponds to plaintext 'T'.",
      "8B": "Electromagnetic kinetic weapon battery. 7 letters; begins with 'R' and ends with 'N'.",
      "9A": "Pertaining to stars and astronomical navigation. 7 letters; contains a double 'L'.",
      "9B": "Process of plotting warp trajectories across star sectors. Symmetric ROT13: 'A'↔'N', 'N'↔'A'.",
      "10C": "Master passkey format: [POW_OF_TWO]-[AI_NAME]. 2^12 combined with the rogue AI designation from Sector 3."
    };
    return hints[`${sec}${node}`] || "Analyze the cipher pattern and station subsystem designation to decrypt the signal.";
  }

  appendHintDrawer(container, sectorNum, nodeType) {
    const hint = this.getTerminalHint(sectorNum, nodeType);
    const wrap = document.createElement('div');
    wrap.className = 'terminal-hint-container';
    wrap.innerHTML = `
      <button type="button" class="btn-hint-toggle" id="btn-toggle-hint">
        <span class="hint-bulb">💡</span> TACTICAL INTEL HINT
      </button>
      <div class="terminal-hint-drawer" id="term-hint-drawer" style="display:none;">
        <div class="hint-header">🔒 INTEL ADVISORY // SEC ${String(sectorNum).padStart(2, '0')}[${nodeType}]</div>
        <div class="hint-text">${hint}</div>
      </div>
    `;

    const btn = wrap.querySelector('#btn-toggle-hint');
    const drawer = wrap.querySelector('#term-hint-drawer');
    btn.onclick = () => {
      const isVisible = drawer.style.display !== 'none';
      if (!isVisible && this.state && this.state.recordHintUsed) {
        this.state.recordHintUsed(sectorNum, nodeType);
        if (window.updateTelemetryHUD) window.updateTelemetryHUD();
      }
      drawer.style.display = isVisible ? 'none' : 'block';
      btn.classList.toggle('active', !isVisible);
      btn.innerHTML = isVisible
        ? '<span class="hint-bulb">💡</span> TACTICAL INTEL HINT'
        : '<span class="hint-bulb">💡</span> HIDE INTEL HINT';
      if (this.audio) this.audio.playRelayClick();
    };

    container.appendChild(wrap);
  }

  showFeedbackError(container, message) {
    if (this.audio) this.audio.playError();
    let el = container.querySelector('.puzzle-feedback-error');
    if (!el) {
      el = document.createElement('div');
      el.className = 'puzzle-feedback-error';
      const area = container.querySelector('.puzzle-interactive-area') || container;
      area.appendChild(el);
    } else {
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
    }
    el.textContent = `✖ ${message}`;
  }

  triggerSolve(sectorNum, nodeType, log) {
    if (this.audio) {
      if (sectorNum === 10) this.audio.playVictoryFanfare();
      else this.audio.playSuccess();
    }
    this.state.solveNode(sectorNum, nodeType, log);
    if (this.onSolve) this.onSolve(sectorNum, nodeType);
  }

  // --- SECTOR 01 ---
  renderS1A(c) {
    const target = SECTOR_DATA[1].p1_plain;
    const enc = SECTOR_DATA[1].p1_enc;

    c.innerHTML = `
      <div class="puzzle-instruction">Carrier wave is phase-shifted. Drag dial to decrypt the stream into English:</div>
      <div class="puzzle-interactive-area">
        <div style="font-size:11px;color:var(--text-muted);width:100%;">ENCRYPTED CARRIER: <strong style="color:var(--neon-red);">${enc}</strong></div>
        <div class="stream-display-box" id="s1a-box">${caesarCipher(enc, 0)}</div>
        <div class="slider-control-row">
          <span style="font-size:11px;color:var(--text-muted);">SHIFT:</span>
          <input type="range" min="0" max="25" value="0" class="slider-cyber" id="s1a-range">
          <span id="s1a-val" style="font-weight:bold;color:var(--neon-cyan);min-width:30px;">0</span>
        </div>
        <button class="btn-cyber btn-cyber-accent" id="s1a-btn" style="width:100%;">LOCK IN FREQUENCY</button>
      </div>
    `;

    const slider = c.querySelector('#s1a-range');
    const val = c.querySelector('#s1a-val');
    const box = c.querySelector('#s1a-box');
    const btn = c.querySelector('#s1a-btn');

    slider.oninput = () => {
      const s = parseInt(slider.value, 10);
      val.textContent = s;
      const dec = caesarCipher(enc, -s);
      box.textContent = dec;
      if (this.audio) this.audio.playFrequencyDial(s);
      box.classList.toggle('locked', dec === target);
    };

    btn.onclick = () => {
      const s = parseInt(slider.value, 10);
      if (caesarCipher(enc, -s) === target) {
        this.triggerSolve(1, 'A', `SECTOR 01 [A]: Decrypted Caesar frequency (Shift ${s}): "${target}"`);
      } else {
        this.showFeedbackError(c, "Signal still scrambled — slide SHIFT until readable English locks in.");
      }
    };
  }

  renderS1B(c) {
    const target = SECTOR_DATA[1].p2_plain;
    const enc = SECTOR_DATA[1].p2_enc;
    const firstWord = target.split(' ')[0];

    c.innerHTML = `
      <div class="puzzle-instruction">Audio packet was recorded backward. Read it right-to-left and type the decoded directive:</div>
      <div class="puzzle-interactive-area">
        <div style="font-size:11px;color:var(--text-muted);width:100%;">RAW PACKET: <strong style="color:var(--neon-amber);letter-spacing:0.06em;">${enc}</strong></div>
        <div id="s1b-match-bar" style="font-size:11px;color:var(--text-muted);width:100%;">DECODED MATCH: <strong style="color:var(--neon-cyan);">0 / ${target.length}</strong> chars</div>
        <div style="display:flex;gap:8px;width:100%;">
          <input type="text" class="input-cyber" id="s1b-input" placeholder="READ RIGHT-TO-LEFT & TYPE...">
          <button class="btn-cyber" id="s1b-peek" title="Reveal the first word to get started">1ST WORD</button>
        </div>
        <button class="btn-cyber btn-cyber-accent" id="s1b-btn" style="width:100%;">TRANSMIT DIRECTIVE</button>
      </div>
    `;

    const inp = c.querySelector('#s1b-input');
    const matchBar = c.querySelector('#s1b-match-bar');

    const updateMatch = () => {
      const val = inp.value.toUpperCase();
      let matched = 0;
      while (matched < val.length && matched < target.length && val[matched] === target[matched]) {
        matched++;
      }
      const allPrefixOk = val.length > 0 && matched === val.length;
      inp.style.borderColor = val.length === 0 ? '' : allPrefixOk ? 'var(--neon-green)' : 'var(--neon-red)';
      matchBar.innerHTML = `DECODED MATCH: <strong style="color:${allPrefixOk ? 'var(--neon-green)' : 'var(--neon-amber)'};">${matched} / ${target.length}</strong> chars`;
    };

    inp.oninput = updateMatch;
    inp.onkeydown = (e) => {
      if (e.key === 'Enter') c.querySelector('#s1b-btn').click();
    };
    c.querySelector('#s1b-peek').onclick = () => {
      inp.value = `${firstWord} `;
      updateMatch();
      inp.focus();
      if (this.audio) this.audio.playRelayClick();
    };

    c.querySelector('#s1b-btn').onclick = () => {
      if (inp.value.trim().toUpperCase() === target) {
        this.triggerSolve(1, 'B', `SECTOR 01 [B]: Audio echo reversed: "${target}"`);
      } else {
        this.showFeedbackError(c, "Directive mismatch — read the amber packet from right to left.");
      }
    };
  }

  // --- SECTOR 02 ---
  renderS2A(c) {
    const target = SECTOR_DATA[2].p1_target; // "PROTOCOL ZERO"
    let guessed = new Set([' ']);
    let lives = 7;

    const render = () => {
      c.innerHTML = `
        <div class="puzzle-instruction">Deduce the security directive before the 7 energy shield cells deplete:</div>
        <div class="puzzle-interactive-area">
          <div style="display:flex;gap:6px;align-items:center;">
            <span style="font-size:11px;color:var(--text-muted);">SHIELD:</span>
            ${Array.from({length: 7}, (_, i) => `<div style="width:20px;height:10px;border-radius:2px;background:${i < lives ? 'var(--neon-amber)' : '#1e304a'};"></div>`).join('')}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;padding:10px 0;">
            ${target.split('').map(ch => ch === ' ' ? '<div style="width:12px;"></div>' : `<div style="width:28px;height:34px;background:#060a12;border-bottom:2px solid var(--neon-cyan);display:flex;align-items:center;justify-content:center;font-weight:bold;color:${guessed.has(ch) ? 'var(--neon-green)' : 'transparent'};">${ch}</div>`).join('')}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-width:320px;">
            ${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('').map(k => {
              const isUsed = guessed.has(k);
              return `<button class="btn-cyber" style="padding:4px 8px;font-size:11px;${isUsed ? 'opacity:0.3;cursor:not-allowed;' : ''}" data-k="${k}">${k}</button>`;
            }).join('')}
          </div>
          <button class="btn-cyber btn-cyber-danger" id="s2a-reset" style="margin-top:6px;">RESET SHIELD</button>
        </div>
      `;

      c.querySelector('#s2a-reset').onclick = () => {
        guessed = new Set([' ']);
        lives = 7;
        render();
      };

      c.querySelectorAll('[data-k]').forEach(btn => {
        btn.onclick = () => {
          const k = btn.dataset.k;
          if (guessed.has(k) || lives <= 0) return;
          guessed.add(k);
          if (target.includes(k)) {
            if (this.audio) this.audio.playStep();
          } else {
            lives--;
            if (this.audio) this.audio.playError();
          }

          if (target.split('').every(ch => guessed.has(ch))) {
            this.triggerSolve(2, 'A', `SECTOR 02 [A]: Decrypted firewall directive: "${target}"`);
            return;
          }
          render();
        };
      });
    };
    render();
  }

  renderS2B(c) {
    const target = SECTOR_DATA[2].p2_target; // [1, 0, 1, 1, 0]
    let state = [0, 0, 0, 0, 0];

    const render = () => {
      c.innerHTML = `
        <div class="puzzle-instruction">Toggle the 5 binary rocker relays to match target sequence <code>[1, 0, 1, 1, 0]</code>:</div>
        <div class="puzzle-interactive-area">
          <div style="display:flex;gap:12px;justify-content:center;padding:12px 0;">
            ${state.map((b, idx) => `
              <button class="btn-cyber ${b === 1 ? 'btn-cyber-accent' : ''}" style="width:48px;height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;" data-relay="${idx}">
                <div style="width:10px;height:10px;border-radius:50%;background:${b === 1 ? 'var(--neon-green)' : '#334e68'};"></div>
                <strong>${b}</strong>
              </button>
            `).join('')}
          </div>
          <div style="font-size:11px;color:var(--text-muted);">TARGET: <code style="color:var(--neon-cyan);">[${target.join(', ')}]</code></div>
          <button class="btn-cyber btn-cyber-accent" id="s2b-btn" style="width:100%;">ENGAGE POWER CIRCUIT</button>
        </div>
      `;

      c.querySelectorAll('[data-relay]').forEach(btn => {
        btn.onclick = () => {
          const idx = parseInt(btn.dataset.relay, 10);
          state[idx] = state[idx] === 1 ? 0 : 1;
          if (this.audio) this.audio.playRelayClick();
          render();
        };
      });

      c.querySelector('#s2b-btn').onclick = () => {
        if (state.every((b, i) => b === target[i])) {
          this.triggerSolve(2, 'B', `SECTOR 02 [B]: Synchronized binary relays: [${target.join(', ')}]`);
        } else {
          if (this.audio) this.audio.playError();
        }
      };
    };
    render();
  }

  // --- SECTOR 03 ---
  renderS3A(c) {
    const target = "ORBIT";
    const glyphs = ['★', '▲', '●', '■', '◆'];
    const alphabet = ['B', 'I', 'O', 'R', 'T'];
    let slotted = new Array(5).fill('');

    const render = () => {
      c.innerHTML = `
        <div class="puzzle-instruction">Map orbital glyphs (★=O, ▲=R, ●=B, ■=I, ◆=T) into word sockets:</div>
        <div class="puzzle-interactive-area">
          <div style="display:flex;gap:8px;font-size:20px;color:var(--neon-cyan);">
            ${glyphs.map(g => `<div style="width:40px;height:40px;border:1px solid var(--border-dim);display:flex;align-items:center;justify-content:center;background:#060a12;">${g}</div>`).join('')}
          </div>
          <div style="display:flex;gap:8px;">
            ${slotted.map(s => `<div style="width:40px;height:40px;border:1px solid var(--neon-cyan);display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:16px;">${s || '_'}</div>`).join('')}
          </div>
          <div style="display:flex;gap:6px;">
            ${alphabet.map(letter => `<button class="btn-cyber" data-l="${letter}">${letter}</button>`).join('')}
            <button class="btn-cyber" id="s3a-clr">CLEAR</button>
          </div>
          <button class="btn-cyber btn-cyber-accent" id="s3a-btn" style="width:100%;">DECRYPT GLYPHS</button>
        </div>
      `;

      c.querySelectorAll('[data-l]').forEach(btn => {
        btn.onclick = () => {
          const idx = slotted.indexOf('');
          if (idx !== -1) {
            slotted[idx] = btn.dataset.l;
            if (this.audio) this.audio.playStep();
            render();
          }
        };
      });

      c.querySelector('#s3a-clr').onclick = () => {
        slotted = new Array(5).fill('');
        render();
      };

      c.querySelector('#s3a-btn').onclick = () => {
        if (slotted.join('') === target) {
          this.triggerSolve(3, 'A', `SECTOR 03 [A]: Decoded glyph sequence: "${target}"`);
        } else {
          if (this.audio) this.audio.playError();
        }
      };
    };
    render();
  }

  renderS3B(c) {
    const target = "ARCHON";
    let tiles = ['C', 'R', 'O', 'A', 'N', 'H'];
    let selected = null;

    const render = () => {
      c.innerHTML = `
        <div class="puzzle-instruction">Station identity register scrambled. Click two tiles to swap positions to spell the station name:</div>
        <div class="puzzle-interactive-area">
          <div style="display:flex;gap:8px;padding:12px 0;">
            ${tiles.map((ch, idx) => `
              <button class="btn-cyber ${selected === idx ? 'active' : ''}" style="width:44px;height:48px;font-size:18px;" data-tile="${idx}">${ch}</button>
            `).join('')}
          </div>
          <div style="font-size:12px;color:var(--text-secondary);">WORD: <strong style="color:var(--neon-cyan);">${tiles.join('')}</strong></div>
          <button class="btn-cyber btn-cyber-accent" id="s3b-btn" style="width:100%;">COMMIT ANAGRAM</button>
        </div>
      `;

      c.querySelectorAll('[data-tile]').forEach(btn => {
        btn.onclick = () => {
          const idx = parseInt(btn.dataset.tile, 10);
          if (selected === null) {
            selected = idx;
            render();
          } else {
            const tmp = tiles[selected];
            tiles[selected] = tiles[idx];
            tiles[idx] = tmp;
            selected = null;
            if (this.audio) this.audio.playRelayClick();
            render();
          }
        };
      });

      c.querySelector('#s3b-btn').onclick = () => {
        if (tiles.join('') === target) {
          this.triggerSolve(3, 'B', `SECTOR 03 [B]: Memory anagram resolved: "${target}"`);
        } else {
          if (this.audio) this.audio.playError();
        }
      };
    };
    render();
  }

  // --- SECTOR 04 ---
  renderS4A(c) {
    const target = "ARCHON";
    let guesses = [];
    let current = "";

    const render = () => {
      c.innerHTML = `
        <div class="puzzle-instruction">Deduce the 6-letter AI access key (6 attempts). Green = Exact, Yellow = In word:</div>
        <div class="puzzle-interactive-area">
          <div style="display:flex;flex-direction:column;gap:4px;">
            ${Array.from({length: 6}, (_, r) => {
              const g = guesses[r];
              return `<div style="display:flex;gap:4px;">
                ${Array.from({length: 6}, (_, idx) => {
                  let ch = '';
                  let bg = '#060a12';
                  if (g) {
                    ch = g[idx].char;
                    bg = g[idx].status === 'GREEN' ? '#0c3822' : g[idx].status === 'YELLOW' ? '#3b2f0a' : '#1e304a';
                  } else if (r === guesses.length) {
                    ch = current[idx] || '';
                  }
                  return `<div style="width:34px;height:34px;border:1px solid var(--border-dim);background:${bg};display:flex;align-items:center;justify-content:center;font-weight:bold;">${ch}</div>`;
                }).join('')}
              </div>`;
            }).join('')}
          </div>
          <div style="display:flex;gap:8px;width:100%;margin-top:6px;">
            <input type="text" maxlength="6" class="input-cyber" id="s4a-inp" value="${current}" placeholder="TYPE 6 LETTERS..." style="text-align:center;">
            <button class="btn-cyber btn-cyber-accent" id="s4a-btn">GUESS</button>
          </div>
        </div>
      `;

      const inp = c.querySelector('#s4a-inp');
      inp.onkeydown = (e) => {
        if (e.key === 'Enter') c.querySelector('#s4a-btn').click();
      };
      inp.oninput = () => { current = inp.value.trim().toUpperCase(); };
      c.querySelector('#s4a-btn').onclick = () => {
        if (current.length !== 6) {
          if (this.audio) this.audio.playError();
          inp.style.borderColor = 'var(--neon-red)';
          setTimeout(() => { inp.style.borderColor = ''; }, 400);
          return;
        }
        const ev = evaluateWordleGuess(target, current);
        guesses.push(ev);
        const win = current === target;
        current = "";
        if (win) {
          this.triggerSolve(4, 'A', `SECTOR 04 [A]: Decrypted AI identity: "${target}"`);
          return;
        }
        if (guesses.length >= 6) {
          guesses = [];
          if (this.audio) this.audio.playError();
        }
        render();
      };
    };
    render();
  }

  renderS4B(c) {
    const target = "COOLING SYSTEMS FUNCTIONAL";
    const redacted = target.replace(/[AEIOU]/g, '_');

    c.innerHTML = `
      <div class="puzzle-instruction">Corrupted telemetry: all vowels stripped. Restore the complete phrase:</div>
      <div class="puzzle-interactive-area">
        <div class="stream-display-box" style="letter-spacing:0.15em;">${redacted}</div>
        <input type="text" class="input-cyber" id="s4b-inp" placeholder="RESTORE FULL PHRASE...">
        <button class="btn-cyber btn-cyber-accent" id="s4b-btn" style="width:100%;">RESTORE MEMORY</button>
      </div>
    `;

    const inp = c.querySelector('#s4b-inp');
    inp.onkeydown = (e) => {
      if (e.key === 'Enter') c.querySelector('#s4b-btn').click();
    };
    c.querySelector('#s4b-btn').onclick = () => {
      if (inp.value.trim().toUpperCase() === target) {
        this.triggerSolve(4, 'B', `SECTOR 04 [B]: Restored telemetry: "${target}"`);
      } else {
        if (this.audio) this.audio.playError();
      }
    };
  }

  // --- SECTOR 05 ---
  renderS5A(c) {
    const target = "QUANTUM LINK ACTIVE";
    const enc = SECTOR_DATA[5].p1_enc;

    c.innerHTML = `
      <div class="puzzle-instruction">Packet encoded via symmetric ROT13 (Shift 13). Rotate 13 positions in the alphabet to decipher:</div>
      <div class="puzzle-interactive-area">
        <div style="font-size:11px;color:var(--text-muted);width:100%;">ROT13 PACKET: <strong style="color:var(--neon-cyan);">${enc}</strong></div>
        <input type="text" class="input-cyber" id="s5a-inp" placeholder="TYPE DECODED PHRASE...">
        <button class="btn-cyber btn-cyber-accent" id="s5a-btn" style="width:100%;">VALIDATE CONDUIT</button>
      </div>
    `;

    const inp = c.querySelector('#s5a-inp');
    inp.onkeydown = (e) => {
      if (e.key === 'Enter') c.querySelector('#s5a-btn').click();
    };

    c.querySelector('#s5a-btn').onclick = () => {
      if (inp.value.trim().toUpperCase() === target) {
        this.triggerSolve(5, 'A', `SECTOR 05 [A]: Decoded ROT13 packet: "${target}"`);
      } else {
        if (this.audio) this.audio.playError();
        inp.style.borderColor = 'var(--neon-red)';
        setTimeout(() => { inp.style.borderColor = ''; }, 400);
      }
    };
  }

  renderS5B(c) {
    let mw = 75;
    const target = 100;

    const render = () => {
      c.innerHTML = `
        <div class="puzzle-instruction">Calibrate the sub-station power bus to exactly 100 MW:</div>
        <div class="puzzle-interactive-area">
          <div style="font-size:36px;font-weight:bold;color:${mw === target ? 'var(--neon-green)' : 'var(--neon-amber)'};">${mw} MW</div>
          <div class="slider-control-row">
            <input type="range" min="50" max="150" step="5" value="${mw}" class="slider-cyber" id="s5b-range">
          </div>
          <button class="btn-cyber btn-cyber-accent" id="s5b-btn" style="width:100%;">ENGAGE POWER BUS</button>
        </div>
      `;

      const range = c.querySelector('#s5b-range');
      range.oninput = () => {
        mw = parseInt(range.value, 10);
        if (this.audio) this.audio.playFrequencyDial(mw % 25);
        render();
      };

      c.querySelector('#s5b-btn').onclick = () => {
        if (mw === target) {
          this.triggerSolve(5, 'B', `SECTOR 05 [B]: Calibrated power bus to nominal 100 MW`);
        } else {
          if (this.audio) this.audio.playError();
        }
      };
    };
    render();
  }

  // --- SECTOR 06 ---
  renderS6A(c) {
    const target = "CORE";
    c.innerHTML = `
      <div class="puzzle-instruction">Translate Polybius (row, col) coordinates: <code>(1,3) (2,3) (3,1) (2,2)</code>:</div>
      <div class="puzzle-interactive-area">
        <table style="border-collapse:collapse;font-size:13px;text-align:center;">
          <tr><th></th><th style="padding:4px 10px;color:var(--neon-cyan);">1</th><th style="padding:4px 10px;color:var(--neon-cyan);">2</th><th style="padding:4px 10px;color:var(--neon-cyan);">3</th></tr>
          <tr><th style="padding:4px 10px;color:var(--neon-cyan);">1</th><td style="border:1px solid var(--border-dim);padding:6px 12px;">A</td><td style="border:1px solid var(--border-dim);padding:6px 12px;">B</td><td style="border:1px solid var(--neon-green);color:var(--neon-green);padding:6px 12px;font-weight:bold;">C</td></tr>
          <tr><th style="padding:4px 10px;color:var(--neon-cyan);">2</th><td style="border:1px solid var(--border-dim);padding:6px 12px;">D</td><td style="border:1px solid var(--neon-green);color:var(--neon-green);padding:6px 12px;font-weight:bold;">E</td><td style="border:1px solid var(--neon-green);color:var(--neon-green);padding:6px 12px;font-weight:bold;">O</td></tr>
          <tr><th style="padding:4px 10px;color:var(--neon-cyan);">3</th><td style="border:1px solid var(--neon-green);color:var(--neon-green);padding:6px 12px;font-weight:bold;">R</td><td style="border:1px solid var(--border-dim);padding:6px 12px;">S</td><td style="border:1px solid var(--border-dim);padding:6px 12px;">T</td></tr>
        </table>
        <input type="text" class="input-cyber" id="s6a-inp" placeholder="ENTER 4-LETTER WORD...">
        <button class="btn-cyber btn-cyber-accent" id="s6a-btn" style="width:100%;">AUTHENTICATE</button>
      </div>
    `;

    const inp = c.querySelector('#s6a-inp');
    inp.onkeydown = (e) => {
      if (e.key === 'Enter') c.querySelector('#s6a-btn').click();
    };
    c.querySelector('#s6a-btn').onclick = () => {
      if (inp.value.trim().toUpperCase() === target) {
        this.triggerSolve(6, 'A', `SECTOR 06 [A]: Polybius coordinate decrypted: "${target}"`);
      } else {
        if (this.audio) this.audio.playError();
      }
    };
  }

  renderS6B(c) {
    const target = [1, 1, 0, 0, 1];
    let state = [0, 0, 1, 1, 0];

    const render = () => {
      c.innerHTML = `
        <div class="puzzle-instruction">Invert logic gates to match target: <code>[1, 1, 0, 0, 1]</code>:</div>
        <div class="puzzle-interactive-area">
          <div style="display:flex;gap:10px;padding:12px 0;">
            ${state.map((b, i) => `
              <button class="btn-cyber ${b === 1 ? 'btn-cyber-accent' : ''}" style="width:44px;height:52px;" data-g="${i}">
                <div style="font-size:10px;color:var(--text-muted);">G${i+1}</div>
                <strong>${b}</strong>
              </button>
            `).join('')}
          </div>
          <button class="btn-cyber btn-cyber-accent" id="s6b-btn" style="width:100%;">SYNCHRONIZE GATES</button>
        </div>
      `;

      c.querySelectorAll('[data-g]').forEach(btn => {
        btn.onclick = () => {
          const idx = parseInt(btn.dataset.g, 10);
          state[idx] = state[idx] === 1 ? 0 : 1;
          if (this.audio) this.audio.playRelayClick();
          render();
        };
      });

      c.querySelector('#s6b-btn').onclick = () => {
        if (state.every((b, i) => b === target[i])) {
          this.triggerSolve(6, 'B', `SECTOR 06 [B]: Synchronized quantum logic inverter: [${target.join(', ')}]`);
        } else {
          if (this.audio) this.audio.playError();
        }
      };
    };
    render();
  }

  // --- SECTOR 07 ---
  renderS7A(c) {
    const target = "THE VOID IS SILENT";
    let words = ["SILENT", "THE", "IS", "VOID"];
    let sel = null;

    const render = () => {
      c.innerHTML = `
        <div class="puzzle-instruction">Reorder transposed phrase blocks:</div>
        <div class="puzzle-interactive-area">
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;padding:10px 0;">
            ${words.map((w, i) => `<button class="btn-cyber ${sel === i ? 'active' : ''}" data-w="${i}">${w}</button>`).join('')}
          </div>
          <div style="font-size:13px;color:var(--neon-green);font-weight:bold;">${words.join(' ')}</div>
          <button class="btn-cyber btn-cyber-accent" id="s7a-btn" style="width:100%;">COMMIT ARCHIVE</button>
        </div>
      `;

      c.querySelectorAll('[data-w]').forEach(btn => {
        btn.onclick = () => {
          const idx = parseInt(btn.dataset.w, 10);
          if (sel === null) {
            sel = idx;
            render();
          } else {
            const tmp = words[sel];
            words[sel] = words[idx];
            words[idx] = tmp;
            sel = null;
            if (this.audio) this.audio.playRelayClick();
            render();
          }
        };
      });

      c.querySelector('#s7a-btn').onclick = () => {
        if (words.join(' ') === target) {
          this.triggerSolve(7, 'A', `SECTOR 07 [A]: Reordered transposed memory: "${target}"`);
        } else {
          if (this.audio) this.audio.playError();
        }
      };
    };
    render();
  }

  renderS7B(c) {
    const target = "OVERRIDE SEQUENCE READY";
    const enc = SECTOR_DATA[7].p2_enc;

    c.innerHTML = `
      <div class="puzzle-instruction">Tune the Caesar cipher shift slider to decrypt archival record:</div>
      <div class="puzzle-interactive-area">
        <div class="stream-display-box" id="s7b-box">${caesarCipher(enc, 0)}</div>
        <div class="slider-control-row">
          <input type="range" min="0" max="25" value="0" class="slider-cyber" id="s7b-range">
          <span id="s7b-val" style="font-weight:bold;color:var(--neon-cyan);min-width:30px;">0</span>
        </div>
        <button class="btn-cyber btn-cyber-accent" id="s7b-btn" style="width:100%;">DECRYPT ARCHIVE</button>
      </div>
    `;

    const slider = c.querySelector('#s7b-range');
    const val = c.querySelector('#s7b-val');
    const box = c.querySelector('#s7b-box');

    slider.oninput = () => {
      const s = parseInt(slider.value, 10);
      val.textContent = s;
      const dec = caesarCipher(enc, -s);
      box.textContent = dec;
      if (this.audio) this.audio.playFrequencyDial(s);
      box.classList.toggle('locked', dec === target);
    };

    c.querySelector('#s7b-btn').onclick = () => {
      const s = parseInt(slider.value, 10);
      if (caesarCipher(enc, -s) === target) {
        this.triggerSolve(7, 'B', `SECTOR 07 [B]: Caesar analysis decrypted: "${target}"`);
      } else {
        if (this.audio) this.audio.playError();
      }
    };
  }

  // --- SECTOR 08 ---
  renderS8A(c) {
    const target = "SOS";
    c.innerHTML = `
      <div class="puzzle-instruction">Translate Morse distress pulse (··· ─── ···):</div>
      <div class="puzzle-interactive-area">
        <button class="btn-cyber" id="s8a-play">PLAY MORSE AUDIO</button>
        <input type="text" maxlength="3" class="input-cyber" id="s8a-inp" placeholder="3-LETTER SIGNAL...">
        <button class="btn-cyber btn-cyber-accent" id="s8a-btn" style="width:100%;">TRANSMIT</button>
      </div>
    `;

    c.querySelector('#s8a-play').onclick = () => {
      if (this.audio) {
        [0, 100, 200, 400, 600, 800, 1100, 1200, 1300].forEach((t, i) => {
          setTimeout(() => this.audio.beep(800, i >= 3 && i <= 5 ? 0.15 : 0.06, 'sine', 0.15), t);
        });
      }
    };

    const inp = c.querySelector('#s8a-inp');
    inp.onkeydown = (e) => {
      if (e.key === 'Enter') c.querySelector('#s8a-btn').click();
    };
    c.querySelector('#s8a-btn').onclick = () => {
      if (inp.value.trim().toUpperCase() === target) {
        this.triggerSolve(8, 'A', `SECTOR 08 [A]: Morse beacon decrypted: "${target}"`);
      } else {
        if (this.audio) this.audio.playError();
      }
    };
  }

  renderS8B(c) {
    const target = 32;
    c.innerHTML = `
      <div class="puzzle-instruction">Next number in progression: <code>2, 4, 8, 16, [ ? ]</code>:</div>
      <div class="puzzle-interactive-area">
        <input type="number" class="input-cyber" id="s8b-inp" placeholder="VALUE...">
        <button class="btn-cyber btn-cyber-accent" id="s8b-btn" style="width:100%;">LOCK HARMONIC</button>
      </div>
    `;

    const inp = c.querySelector('#s8b-inp');
    inp.onkeydown = (e) => {
      if (e.key === 'Enter') c.querySelector('#s8b-btn').click();
    };
    c.querySelector('#s8b-btn').onclick = () => {
      if (parseInt(inp.value, 10) === target) {
        this.triggerSolve(8, 'B', `SECTOR 08 [B]: Sequence solved: 2, 4, 8, 16 -> ${target}`);
      } else {
        if (this.audio) this.audio.playError();
      }
    };
  }

  // --- SECTOR 09 ---
  renderS9A(c) {
    const target = "STATION OVERRIDE";
    let guessed = new Set([' ']);
    let lives = 7;

    const render = () => {
      c.innerHTML = `
        <div class="puzzle-instruction">Master station directive hangman (${lives}/7 shield lives):</div>
        <div class="puzzle-interactive-area">
          <div style="display:flex;gap:6px;align-items:center;">
            <span style="font-size:11px;color:var(--text-muted);">SHIELD:</span>
            ${Array.from({length: 7}, (_, i) => `<div style="width:20px;height:10px;border-radius:2px;background:${i < lives ? 'var(--neon-red)' : '#1e304a'};"></div>`).join('')}
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;">
            ${target.split('').map(ch => ch === ' ' ? '<div style="width:12px;"></div>' : `<div style="width:24px;height:30px;background:#060a12;border-bottom:2px solid var(--neon-cyan);display:flex;align-items:center;justify-content:center;font-weight:bold;color:${guessed.has(ch) ? 'var(--neon-green)' : 'transparent'};">${ch}</div>`).join('')}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-width:320px;margin-top:8px;">
            ${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('').map(k => {
              const isUsed = guessed.has(k);
              return `<button class="btn-cyber" style="padding:4px 8px;font-size:10px;${isUsed ? 'opacity:0.3;cursor:not-allowed;' : ''}" data-k="${k}">${k}</button>`;
            }).join('')}
          </div>
          <button class="btn-cyber btn-cyber-danger" id="s9a-reset" style="margin-top:6px;">RESET SHIELD</button>
        </div>
      `;

      c.querySelector('#s9a-reset').onclick = () => {
        guessed = new Set([' ']);
        lives = 7;
        render();
      };

      c.querySelectorAll('[data-k]').forEach(btn => {
        btn.onclick = () => {
          const k = btn.dataset.k;
          if (guessed.has(k) || lives <= 0) return;
          guessed.add(k);
          if (target.includes(k)) {
            if (this.audio) this.audio.playStep();
          } else {
            lives--;
            if (this.audio) this.audio.playError();
          }
          if (target.split('').every(ch => guessed.has(ch))) {
            this.triggerSolve(9, 'A', `SECTOR 09 [A]: Master security directive decrypted: "${target}"`);
            return;
          }
          render();
        };
      });
    };
    render();
  }

  renderS9B(c) {
    const target = [1, 0, 1, 0, 1];
    let state = [0, 0, 0, 0, 0];

    const render = () => {
      c.innerHTML = `
        <div class="puzzle-instruction">Arm alternating cascade power pattern <code>[1, 0, 1, 0, 1]</code>:</div>
        <div class="puzzle-interactive-area">
          <div style="display:flex;gap:10px;padding:10px 0;">
            ${state.map((b, i) => `
              <button class="btn-cyber ${b === 1 ? 'btn-cyber-accent' : ''}" style="width:44px;height:52px;" data-casc="${i}">
                <div style="font-size:10px;color:var(--text-muted);">R${i+1}</div>
                <strong>${b}</strong>
              </button>
            `).join('')}
          </div>
          <button class="btn-cyber btn-cyber-accent" id="s9b-btn" style="width:100%;">ENGAGE CASCADE</button>
        </div>
      `;

      c.querySelectorAll('[data-casc]').forEach(btn => {
        btn.onclick = () => {
          const idx = parseInt(btn.dataset.casc, 10);
          state[idx] = state[idx] === 1 ? 0 : 1;
          if (this.audio) this.audio.playRelayClick();
          render();
        };
      });

      c.querySelector('#s9b-btn').onclick = () => {
        if (state.every((b, i) => b === target[i])) {
          this.triggerSolve(9, 'B', `SECTOR 09 [B]: Cascade power relay armed: [${target.join(', ')}]`);
        } else {
          if (this.audio) this.audio.playError();
        }
      };
    };
    render();
  }

  // --- SECTOR 10: MASTER REACTOR ---
  renderS10(c) {
    const uncleared = [];
    for (let s = 1; s <= 9; s++) {
      if (!this.state.isSectorCleared(s)) uncleared.push(s);
    }

    if (uncleared.length > 0) {
      c.innerHTML = `
        <div class="puzzle-instruction" style="border-color:var(--neon-red);color:var(--neon-red);">
          <strong>SECURITY LOCKOUT:</strong> Auxiliary sectors ${uncleared.map(s => String(s).padStart(2, '0')).join(', ')} are not yet fully cleared!
          Clear all 9 sectors to access the central reactor shutdown terminal.
        </div>
      `;
      return;
    }

    c.innerHTML = `
      <div class="puzzle-instruction" style="border-color:var(--neon-green);color:var(--neon-green);">
        <strong>ALL 9 AUXILIARY SECTORS CLEARED!</strong> Enter Master Override Passkey (synthesized from intel logs):
      </div>
      <div class="puzzle-interactive-area">
        <input type="text" class="input-cyber" id="s10-key" placeholder="XXXX-XXXXXX" style="font-size:18px;text-align:center;letter-spacing:0.2em;">
        <button class="btn-cyber btn-cyber-accent" id="s10-btn" style="width:100%;padding:14px;font-size:14px;">TRIGGER EMERGENCY SHUTDOWN</button>
      </div>
    `;

    const inp = c.querySelector('#s10-key');
    inp.onkeydown = (e) => {
      if (e.key === 'Enter') c.querySelector('#s10-btn').click();
    };
    c.querySelector('#s10-btn').onclick = () => {
      if (inp.value.trim().toUpperCase() === "4096-ARCHON") {
        this.triggerSolve(10, 'C', "SECTOR 10 [C]: MASTER REACTOR SHUTDOWN EXECUTED (4096-ARCHON)");
      } else {
        if (this.audio) this.audio.playError();
        inp.style.borderColor = 'var(--neon-red)';
        setTimeout(() => { inp.style.borderColor = ''; }, 600);
      }
    };
  }
}

// Global exposure
window.PuzzleManager = PuzzleManager;
